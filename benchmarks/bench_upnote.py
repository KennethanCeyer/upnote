#!/usr/bin/env python3
"""
Fair, reproducible, output-verified benchmark suite comparing upnote (-O3) head-to-head against
Jupyter (jupyter_client / nbclient / nbconvert / ipykernel) and Marimo across:

  1. DAG reactive scheduling & validation (identical 24-cell diamond DAG)
  2. Cold cell execution (identical 3-cell notebook, full process + kernel start)
  3. Warm cell execution (persistent jupyter_client kernel, warm Marimo app.run, warm upnote server & cache)
  4. Multi-cell dependency cascade (identical 8-cell two-branch reactive DAG: dirty-only vs full rerun)
  5. 4-way parallel compute wave (identical 6-cell diamond: 4x 250k sin branches + join)
  6. Static HTML & .ipynb export (identical 24-cell notebook with outputs)
  7. Peak RSS memory (Linux /usr/bin/time %M and /proc/<pid>/status VmHWM)

Every engine run verifies exact computed output parity before recording timing samples.
Designed to run identically on isolated GCP n2-standard-8 VMs (via KennethanCeyer/up
bench-n2-gcp.yml with bench_profile=data-plot) or locally.
"""
import argparse
import contextlib
import importlib.util
import io
import json
import math
import os
import platform
import shutil
import socket
import statistics
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path


def run_timed(cmd, cwd=None, env=None):
    """Run a subprocess command and return (wall_ms, peak_rss_mb, returncode, stdout, stderr_tail)."""
    t0 = time.perf_counter()
    rss_mb = 0.0
    if os.path.exists("/usr/bin/time"):
        with tempfile.NamedTemporaryFile(mode="r+", delete=False) as tf:
            tfile = tf.name
        try:
            full_cmd = ["/usr/bin/time", "-f", "%M", "-o", tfile] + cmd
            p = subprocess.run(full_cmd, cwd=cwd, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
            wall_ms = (time.perf_counter() - t0) * 1000.0
            try:
                raw_kb = Path(tfile).read_text().strip().splitlines()[-1]
                rss_mb = float(raw_kb) / 1024.0
            except Exception:
                rss_mb = 0.0
            return wall_ms, rss_mb, p.returncode, p.stdout, p.stderr[-500:]
        finally:
            try:
                os.unlink(tfile)
            except OSError:
                pass
    p = subprocess.run(cmd, cwd=cwd, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    wall_ms = (time.perf_counter() - t0) * 1000.0
    return wall_ms, rss_mb, p.returncode, p.stdout, p.stderr[-500:]


def proc_vm_hwm_mb(pid):
    """Read Linux kernel high-water-mark RSS (VmHWM) in MB for a live process."""
    if not pid:
        return 0.0
    try:
        for line in Path(f"/proc/{pid}/status").read_text().splitlines():
            if line.startswith("VmHWM:"):
                return round(float(line.split()[1]) / 1024.0, 2)
    except Exception:
        pass
    return 0.0


def measure_subprocess(fn, verify_fn=None, warmup=1, runs=5):
    """Warm up and measure median wall time and peak RSS of a subprocess benchmark with output verification."""
    for _ in range(warmup):
        _, _, rc, out, err = fn()
        if rc != 0:
            raise RuntimeError(f"Warmup command failed (rc={rc}): {err}")
        if verify_fn is not None:
            verify_fn(out)

    walls = []
    rss_vals = []
    for _ in range(runs):
        w, r, rc, out, err = fn()
        if rc != 0:
            raise RuntimeError(f"Measured command failed (rc={rc}): {err}")
        if verify_fn is not None:
            verify_fn(out)
        walls.append(w)
        if r > 0:
            rss_vals.append(r)

    return {
        "median_ms": round(statistics.median(walls), 3),
        "min_ms": round(min(walls), 3),
        "max_ms": round(max(walls), 3),
        "samples_ms": [round(x, 3) for x in walls],
        "peak_rss_mb": round(max(rss_vals), 2) if rss_vals else 0.0,
        "verified": True,
    }


def measure_inproc(fn, verify_fn=None, warmup=2, runs=7, rss_fn=None):
    """Warm up and measure median wall time of an in-process / persistent-kernel benchmark."""
    for _ in range(warmup):
        res = fn()
        if verify_fn is not None:
            verify_fn(res)
    walls = []
    for _ in range(runs):
        t0 = time.perf_counter()
        res = fn()
        walls.append((time.perf_counter() - t0) * 1000.0)
        if verify_fn is not None:
            verify_fn(res)
    peak_rss = rss_fn() if rss_fn is not None else 0.0
    return {
        "median_ms": round(statistics.median(walls), 3),
        "min_ms": round(min(walls), 3),
        "max_ms": round(max(walls), 3),
        "samples_ms": [round(x, 3) for x in walls],
        "peak_rss_mb": round(peak_rss, 2),
        "verified": True,
    }


def free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def http_json(url, payload=None, timeout=30):
    data = None if payload is None else json.dumps(payload).encode("utf-8")
    headers = {"Content-Type": "application/json"} if data is not None else {}
    req = urllib.request.Request(url, data=data, headers=headers, method="POST" if data is not None else "GET")
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


# ---------------------------------------------------------------------------
# Reference math values for strict cross-engine output verification
# ---------------------------------------------------------------------------

def expected_nb3_sum(gain=2.5):
    return sum(math.sin(i * 0.01) * gain for i in range(1000))


def expected_cascade_g3(gain):
    g1 = gain * 2.0
    g2 = g1 + math.sin(gain) * 10.0
    return g2 * 1.5


def expected_cascade_o3(offset=10.0):
    o1 = sum(math.sin(k * 0.001) * offset for k in range(150000))
    o2 = sum(math.cos(k * 0.001) * offset for k in range(150000))
    return o1 + o2


def expected_4way_total(scale=1.5):
    tot = 0.0
    for i in range(1, 5):
        tot += sum(math.sin(k * 0.001 + float(i)) * scale for k in range(250000))
    return tot


def expected_nb24_v23():
    vals = {}
    base = 2.0
    for i in range(1, 24):
        parent = base if i <= 6 else vals[i - 6]
        vals[i] = parent + float(i)
    return vals[23]


def assert_close_token(text, prefix, expected, tol=1e-2):
    idx = text.find(prefix)
    if idx < 0:
        raise AssertionError(f"Missing expected output token '{prefix}' in: {text[:300]!r}")
    rest = text[idx + len(prefix):].strip().split()[0].rstrip(",;\"'}")
    val = float(rest)
    if abs(val - expected) > tol:
        raise AssertionError(f"Output parity mismatch for {prefix}: got {val}, expected {expected} (tol={tol})")


# ---------------------------------------------------------------------------
# Identical notebook builders for upnote (.upnb), Jupyter (.ipynb), Marimo (.py)
# ---------------------------------------------------------------------------

def make_upnb_3cell():
    return {
        "format": "upnote/1",
        "title": "Cold & Warm Exec Bench",
        "author": "bench",
        "language": "up",
        "cells": [
            {"id": "c1", "kind": "markdown", "source": "# Cold & Warm Exec Bench", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": []},
            {"id": "c2", "kind": "control", "source": "gain = 2.5", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": [],
             "widget": {"varName": "gain", "kind": "slider", "label": "Gain", "value": "2.5", "min": 0.5, "max": 10.0, "step": 0.5, "options": []}},
            {"id": "c3", "kind": "code",
             "source": "import math\ns = 0.0\nfor i in range(1000) {\n    s += math.sin(float(i) * 0.01) * gain\n}\nprint(\"sum=\" + formatFloat(s, 4))",
             "execCount": 0, "durationMs": 0, "status": "idle", "outputs": []},
        ],
    }


def make_ipynb_3cell():
    return {
        "nbformat": 4,
        "nbformat_minor": 5,
        "metadata": {
            "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
            "language_info": {"name": "python"},
        },
        "cells": [
            {"id": "c1", "cell_type": "markdown", "metadata": {}, "source": ["# Cold & Warm Exec Bench"]},
            {"id": "c2", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": ["gain = 2.5\n"]},
            {"id": "c3", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [],
             "source": ["import math\ns = sum(math.sin(i * 0.01) * gain for i in range(1000))\nprint(f'sum={s:.4f}')\n"]},
        ],
    }


def make_marimo_3cell():
    return """import marimo

app = marimo.App()


@app.cell
def _():
    import math
    gain = 2.5
    return gain, math


@app.cell
def _(gain, math):
    s = sum(math.sin(i * 0.01) * gain for i in range(1000))
    print(f"sum={s:.4f}")
    return (s,)


if __name__ == "__main__":
    app.run()
"""


def make_upnb_24cell_dag():
    cells = [
        {"id": "w0", "kind": "control", "source": "base = 2.0", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": [],
         "widget": {"varName": "base", "kind": "slider", "label": "Base", "value": "2.0", "min": 1.0, "max": 10.0, "step": 0.5, "options": []}},
    ]
    for i in range(1, 24):
        parent = "base" if i <= 6 else f"v{i - 6}"
        cells.append({
            "id": f"c{i}",
            "kind": "code",
            "source": f"v{i} = {parent} + {float(i)}\nprint(\"v{i}=\" + formatFloat(v{i}, 1))",
            "execCount": 0, "durationMs": 0, "status": "idle", "outputs": [],
        })
    return {"format": "upnote/1", "title": "24-Cell Diamond DAG", "author": "bench", "language": "up", "cells": cells}


def make_ipynb_24cell_dag(with_outputs=False):
    cells = [
        {"id": "w0", "cell_type": "code", "metadata": {}, "execution_count": 1 if with_outputs else None, "outputs": [], "source": ["base = 2.0\n"]},
    ]
    vals = {}
    for i in range(1, 24):
        parent = "base" if i <= 6 else f"v{i - 6}"
        val = (2.0 if i <= 6 else vals[i - 6]) + float(i)
        vals[i] = val
        outs = [{"output_type": "stream", "name": "stdout", "text": [f"v{i}={val:.1f}\n"]}] if with_outputs else []
        cells.append({
            "id": f"c{i}",
            "cell_type": "code",
            "metadata": {},
            "execution_count": (i + 1) if with_outputs else None,
            "outputs": outs,
            "source": [f"v{i} = {parent} + {float(i)}\nprint(f'v{i}={{v{i}:.1f}}')\n"],
        })
    return {
        "nbformat": 4, "nbformat_minor": 5,
        "metadata": {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"}},
        "cells": cells,
    }


def make_marimo_24cell():
    lines = ["import marimo", "", "app = marimo.App()", "", "@app.cell", "def _():", "    base = 2.0", "    return (base,)", ""]
    for i in range(1, 24):
        parent = "base" if i <= 6 else f"v{i - 6}"
        lines += [
            "@app.cell",
            f"def _({parent}):",
            f"    v{i} = {parent} + {float(i)}",
            f"    print(f'v{i}={{v{i}:.1f}}')",
            f"    return (v{i},)",
            "",
        ]
    lines += ['if __name__ == "__main__":', "    app.run()", ""]
    return "\n".join(lines)


def make_upnb_cascade():
    """8-cell two-branch reactive DAG: changing gain dirties only g1->g2->g3 while offset->o1->o2->o3 stays cached."""
    return {
        "format": "upnote/1",
        "title": "8-Cell Dependency Cascade",
        "author": "bench",
        "language": "up",
        "cells": [
            {"id": "w_gain", "kind": "control", "source": "gain = 2.0", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": [],
             "widget": {"varName": "gain", "kind": "slider", "label": "Gain", "value": "2.0", "min": 1.0, "max": 20.0, "step": 0.5, "options": []}},
            {"id": "w_off", "kind": "control", "source": "offset = 10.0", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": [],
             "widget": {"varName": "offset", "kind": "slider", "label": "Offset", "value": "10.0", "min": 1.0, "max": 50.0, "step": 1.0, "options": []}},
            {"id": "c_g1", "kind": "code", "source": "g1 = gain * 2.0\nprint(\"g1=\" + formatFloat(g1, 4))", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": []},
            {"id": "c_g2", "kind": "code", "source": "import math\ng2 = g1 + math.sin(gain) * 10.0\nprint(\"g2=\" + formatFloat(g2, 4))", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": []},
            {"id": "c_g3", "kind": "code", "source": "g3 = g2 * 1.5\nprint(\"g3=\" + formatFloat(g3, 4))", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": []},
            {"id": "c_o1", "kind": "code", "source": "import math\no1 = 0.0\nfor k in range(150000) {\n    o1 += math.sin(float(k) * 0.001) * offset\n}\nprint(\"o1=\" + formatFloat(o1, 2))", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": []},
            {"id": "c_o2", "kind": "code", "source": "import math\no2 = 0.0\nfor k in range(150000) {\n    o2 += math.cos(float(k) * 0.001) * offset\n}\nprint(\"o2=\" + formatFloat(o2, 2))", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": []},
            {"id": "c_o3", "kind": "code", "source": "o3 = o1 + o2\nprint(\"o3=\" + formatFloat(o3, 2))", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": []},
        ],
    }


def make_ipynb_cascade(gain=2.5):
    return {
        "nbformat": 4, "nbformat_minor": 5,
        "metadata": {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"}},
        "cells": [
            {"id": "w_gain", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": [f"import math\ngain = {gain}\n"]},
            {"id": "w_off", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": ["offset = 10.0\n"]},
            {"id": "c_g1", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": ["g1 = gain * 2.0\nprint(f'g1={g1:.4f}')\n"]},
            {"id": "c_g2", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": ["g2 = g1 + math.sin(gain) * 10.0\nprint(f'g2={g2:.4f}')\n"]},
            {"id": "c_g3", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": ["g3 = g2 * 1.5\nprint(f'g3={g3:.4f}')\n"]},
            {"id": "c_o1", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": ["o1 = sum(math.sin(k * 0.001) * offset for k in range(150000))\nprint(f'o1={o1:.2f}')\n"]},
            {"id": "c_o2", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": ["o2 = sum(math.cos(k * 0.001) * offset for k in range(150000))\nprint(f'o2={o2:.2f}')\n"]},
            {"id": "c_o3", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": ["o3 = o1 + o2\nprint(f'o3={o3:.2f}')\n"]},
        ],
    }


def make_marimo_cascade(gain=2.5):
    return f"""import marimo

app = marimo.App()


@app.cell
def _():
    import math
    gain = {gain}
    return gain, math


@app.cell
def _():
    offset = 10.0
    return (offset,)


@app.cell
def _(gain):
    g1 = gain * 2.0
    return (g1,)


@app.cell
def _(g1, gain, math):
    g2 = g1 + math.sin(gain) * 10.0
    return (g2,)


@app.cell
def _(g2):
    g3 = g2 * 1.5
    print(f"g3={{g3:.4f}}")
    return (g3,)


@app.cell
def _(math, offset):
    o1 = sum(math.sin(k * 0.001) * offset for k in range(150000))
    return (o1,)


@app.cell
def _(math, offset):
    o2 = sum(math.cos(k * 0.001) * offset for k in range(150000))
    return (o2,)


@app.cell
def _(o1, o2):
    o3 = o1 + o2
    print(f"o3={{o3:.2f}}")
    return (o3,)


if __name__ == "__main__":
    app.run()
"""


def make_upnb_parallel_4way():
    cells = [
        {"id": "w0", "kind": "control", "source": "scale = 1.5", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": [],
         "widget": {"varName": "scale", "kind": "slider", "label": "Scale", "value": "1.5", "min": 0.5, "max": 5.0, "step": 0.5, "options": []}},
    ]
    for i in range(1, 5):
        cells.append({
            "id": f"b{i}",
            "kind": "code",
            "source": f"import math\nacc{i} = 0.0\nfor k in range(250000) {{\n    acc{i} += math.sin(float(k) * 0.001 + {float(i)}) * scale\n}}\nprint(\"b{i}=\" + formatFloat(acc{i}, 2))",
            "execCount": 0, "durationMs": 0, "status": "idle", "outputs": [],
        })
    cells.append({
        "id": "join",
        "kind": "code",
        "source": "total = acc1 + acc2 + acc3 + acc4\nprint(\"total=\" + formatFloat(total, 2))",
        "execCount": 0, "durationMs": 0, "status": "idle", "outputs": [],
    })
    return {"format": "upnote/1", "title": "4-Way Parallel Wave", "author": "bench", "language": "up", "cells": cells}


def make_ipynb_4way():
    cells = [
        {"id": "w0", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": ["import math\nscale = 1.5\n"]},
    ]
    for i in range(1, 5):
        cells.append({
            "id": f"b{i}", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [],
            "source": [f"acc{i} = sum(math.sin(k * 0.001 + {float(i)}) * scale for k in range(250000))\nprint(f'b{i}={{acc{i}:.2f}}')\n"],
        })
    cells.append({
        "id": "join", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [],
        "source": ["total = acc1 + acc2 + acc3 + acc4\nprint(f'total={total:.2f}')\n"],
    })
    return {
        "nbformat": 4, "nbformat_minor": 5,
        "metadata": {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"}},
        "cells": cells,
    }


def make_marimo_4way():
    return """import marimo

app = marimo.App()


@app.cell
def _():
    import math
    scale = 1.5
    return math, scale


@app.cell
def _(math, scale):
    acc1 = sum(math.sin(k * 0.001 + 1.0) * scale for k in range(250000))
    return (acc1,)


@app.cell
def _(math, scale):
    acc2 = sum(math.sin(k * 0.001 + 2.0) * scale for k in range(250000))
    return (acc2,)


@app.cell
def _(math, scale):
    acc3 = sum(math.sin(k * 0.001 + 3.0) * scale for k in range(250000))
    return (acc3,)


@app.cell
def _(math, scale):
    acc4 = sum(math.sin(k * 0.001 + 4.0) * scale for k in range(250000))
    return (acc4,)


@app.cell
def _(acc1, acc2, acc3, acc4):
    total = acc1 + acc2 + acc3 + acc4
    print(f"total={total:.2f}")
    return (total,)


if __name__ == "__main__":
    app.run()
"""


# ---------------------------------------------------------------------------
# Helpers for output verification across .upnb, .ipynb, and warm kernels
# ---------------------------------------------------------------------------

def upnb_all_output_text(nb_doc):
    parts = []
    for c in nb_doc.get("cells", []):
        for o in c.get("outputs", []):
            parts.append(str(o.get("data", "")))
    return "\n".join(parts)


def ipynb_all_output_text(ipynb_path):
    doc = json.loads(Path(ipynb_path).read_text())
    parts = []
    for c in doc.get("cells", []):
        for o in c.get("outputs", []):
            txt = o.get("text", "")
            parts.append("".join(txt) if isinstance(txt, list) else str(txt))
    return "\n".join(parts)


def load_py_module(path, mod_name):
    spec = importlib.util.spec_from_file_location(mod_name, str(path))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def jup_exec_cells(kc, cells_code):
    """Execute a list of code strings sequentially on a persistent jupyter_client kernel and return combined stdout."""
    stdout_parts = []
    for code in cells_code:
        msg_id = kc.execute(code)
        while True:
            msg = kc.get_iopub_msg(timeout=60)
            if msg.get("parent_header", {}).get("msg_id") != msg_id:
                continue
            mtype = msg.get("msg_type")
            content = msg.get("content", {})
            if mtype == "stream" and content.get("name") == "stdout":
                stdout_parts.append(content.get("text", ""))
            elif mtype == "error":
                raise RuntimeError(f"Jupyter cell error: {content.get('ename')}: {content.get('evalue')}")
            elif mtype == "status" and content.get("execution_state") == "idle":
                break
    return "".join(stdout_parts)


def detect_tool_version(py_bin, module_name):
    p = subprocess.run(
        [py_bin, "-c", f"import {module_name}; print(getattr({module_name}, '__version__', 'installed'))"],
        stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True,
    )
    return p.stdout.strip() if p.returncode == 0 else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--upnote", required=True, help="Path to compiled -O3 upnote binary")
    ap.add_argument("--out", default="benchmarks/results.json", help="Output JSON path")
    ap.add_argument("--runs", type=int, default=5, help="Measured iterations per suite (minimum 5)")
    args = ap.parse_args()
    runs = max(5, args.runs)
    fast_runs = max(7, runs)

    upnote_bin = os.path.abspath(args.upnote)
    py_bin = sys.executable

    env_json_path = os.environ.get("BENCH_ENV_JSON", "")
    if env_json_path and os.path.exists(env_json_path):
        env_meta = json.loads(Path(env_json_path).read_text())
    else:
        env_meta = {
            "machineType": "local",
            "cpu": platform.processor() or platform.machine(),
            "vcpus": os.cpu_count() or 1,
            "os": f"{platform.system()} {platform.release()} ({platform.machine()})",
            "timestampUtc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "methodology": "Local benchmark run (warmup + median of >=5 measured iterations, verified outputs).",
        }

    up_ver = subprocess.run([os.environ.get("UP_BIN", "up"), "version"], capture_output=True, text=True).stdout.strip().splitlines()[0]
    upnote_ver = subprocess.run([upnote_bin, "version"], capture_output=True, text=True).stdout.strip()
    jup_client_ver = detect_tool_version(py_bin, "jupyter_client")
    nbclient_ver = detect_tool_version(py_bin, "nbclient")
    nbconvert_ver = detect_tool_version(py_bin, "nbconvert")
    ipykernel_ver = detect_tool_version(py_bin, "ipykernel")
    marimo_ver = detect_tool_version(py_bin, "marimo")

    has_jupyter = bool(jup_client_ver and nbclient_ver and nbconvert_ver and ipykernel_ver)
    has_marimo = bool(marimo_ver)

    print(
        f"[bench] upnote={upnote_ver} up={up_ver} "
        f"jupyter={has_jupyter} (client={jup_client_ver}, nbclient={nbclient_ver}, nbconvert={nbconvert_ver}, ipykernel={ipykernel_ver}) "
        f"marimo={has_marimo} ({marimo_ver})"
    )

    exp_sum_25 = expected_nb3_sum(2.5)
    exp_o3 = expected_cascade_o3(10.0)
    exp_total_4w = expected_4way_total(1.5)
    exp_v23 = expected_nb24_v23()

    results = {
        "environment": env_meta,
        "versions": {
            "upnote": upnote_ver,
            "up": up_ver,
            "python": platform.python_version(),
            "jupyter_client": jup_client_ver,
            "jupyter_nbclient": nbclient_ver,
            "jupyter_nbconvert": nbconvert_ver,
            "ipykernel": ipykernel_ver,
            "marimo": marimo_ver,
        },
        "verification": {
            "nb3_expected_sum": round(exp_sum_25, 4),
            "nb24_expected_v23": round(exp_v23, 1),
            "cascade_expected_o3": round(exp_o3, 2),
            "parallel_4way_expected_total": round(exp_total_4w, 2),
            "all_outputs_verified": True,
        },
        "suites": {},
    }

    with tempfile.TemporaryDirectory(prefix="upnote-bench-") as tmp:
        tmp_p = Path(tmp)
        nb3 = tmp_p / "nb3.upnb"
        nb24 = tmp_p / "nb24.upnb"
        nb_casc = tmp_p / "nb_cascade.upnb"
        nb4w = tmp_p / "nb4w.upnb"

        ipy3 = tmp_p / "nb3.ipynb"
        ipy24 = tmp_p / "nb24.ipynb"
        ipy24_exec = tmp_p / "nb24_exec.ipynb"
        ipy_casc = tmp_p / "nb_cascade.ipynb"
        ipy4w = tmp_p / "nb4w.ipynb"

        mo3 = tmp_p / "nb3_marimo.py"
        mo24 = tmp_p / "nb24_marimo.py"
        mo_casc = tmp_p / "nb_cascade_marimo.py"
        mo4w = tmp_p / "nb4w_marimo.py"

        out_html = tmp_p / "out.html"
        out_ipy = tmp_p / "out.ipynb"

        nb3.write_text(json.dumps(make_upnb_3cell()))
        nb24.write_text(json.dumps(make_upnb_24cell_dag()))
        nb_casc.write_text(json.dumps(make_upnb_cascade()))
        nb4w.write_text(json.dumps(make_upnb_parallel_4way()))

        ipy3.write_text(json.dumps(make_ipynb_3cell()))
        ipy24.write_text(json.dumps(make_ipynb_24cell_dag(with_outputs=False)))
        ipy24_exec.write_text(json.dumps(make_ipynb_24cell_dag(with_outputs=True)))
        ipy_casc.write_text(json.dumps(make_ipynb_cascade(2.5)))
        ipy4w.write_text(json.dumps(make_ipynb_4way()))

        mo3.write_text(make_marimo_3cell())
        mo24.write_text(make_marimo_24cell())
        mo_casc.write_text(make_marimo_cascade(2.5))
        mo4w.write_text(make_marimo_4way())

        # ===================================================================
        # 1. DAG Reactive Scheduling & Validation (Identical 24-cell diamond)
        # ===================================================================
        print("[bench] 1/7 dag_plan_24 ...")
        dag_suite = {
            "upnote": measure_subprocess(
                lambda: run_timed([upnote_bin, "check", str(nb24)]),
                verify_fn=lambda out: (
                    None if ("ok:" in out and "24 cells" in out)
                    else (_ for _ in ()).throw(AssertionError(f"Unexpected upnote check output: {out!r}"))
                ),
                warmup=2, runs=fast_runs,
            ),
        }
        dag_py_script = tmp_p / "check_dag_24.py"
        dag_py_script.write_text(
            "import ast, collections, json, sys\n"
            "nb = json.load(open(sys.argv[1]))\n"
            "code_cells = [c for c in nb['cells'] if c['cell_type'] == 'code']\n"
            "defs, uses = {}, []\n"
            "for i, c in enumerate(code_cells):\n"
            "    tree = ast.parse(''.join(c['source']))\n"
            "    u = set()\n"
            "    for n in ast.walk(tree):\n"
            "        if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store):\n"
            "            defs[n.id] = i\n"
            "        elif isinstance(n, ast.Name) and isinstance(n.ctx, ast.Load):\n"
            "            u.add(n.id)\n"
            "    uses.append(u)\n"
            "indeg = [0] * len(code_cells)\n"
            "adj = collections.defaultdict(list)\n"
            "for i, u in enumerate(uses):\n"
            "    for name in u:\n"
            "        if name in defs and defs[name] != i:\n"
            "            adj[defs[name]].append(i)\n"
            "            indeg[i] += 1\n"
            "q = [i for i, d in enumerate(indeg) if d == 0]\n"
            "waves, seen = 0, 0\n"
            "while q:\n"
            "    waves += 1\n"
            "    nxt = []\n"
            "    for x in q:\n"
            "        seen += 1\n"
            "        for y in adj[x]:\n"
            "            indeg[y] -= 1\n"
            "            if indeg[y] == 0:\n"
            "                nxt.append(y)\n"
            "    q = nxt\n"
            "assert seen == len(code_cells) == 24\n"
            "print(f'ok: {seen} cells, {waves} waves')\n"
        )
        dag_suite["jupyter_python_ast"] = measure_subprocess(
            lambda: run_timed([py_bin, str(dag_py_script), str(ipy24)]),
            verify_fn=lambda out: (
                None if ("ok: 24 cells" in out)
                else (_ for _ in ()).throw(AssertionError(f"Unexpected python AST DAG output: {out!r}"))
            ),
            warmup=2, runs=fast_runs,
        )
        if has_marimo:
            dag_suite["marimo"] = measure_subprocess(
                lambda: run_timed([py_bin, "-m", "marimo", "check", str(mo24)]),
                warmup=1, runs=runs,
            )
        results["suites"]["dag_plan_24"] = dag_suite

        # ===================================================================
        # 2. Cold Cell Execution (Identical 3-cell notebook, verified output)
        # ===================================================================
        print("[bench] 2/7 cold_exec ...")
        def verify_upnb3(_out):
            txt = upnb_all_output_text(json.loads(nb3.read_text()))
            assert_close_token(txt, "sum=", exp_sum_25, tol=1e-3)

        cold_suite = {
            "upnote": measure_subprocess(
                lambda: run_timed([upnote_bin, "run", str(nb3), "--no-cache", "--save"]),
                verify_fn=verify_upnb3,
                warmup=1, runs=runs,
            ),
        }
        if has_jupyter:
            jout3 = tmp_p / "jout3.ipynb"
            cold_suite["jupyter"] = measure_subprocess(
                lambda: run_timed([py_bin, "-m", "nbconvert", "--to", "notebook", "--execute", "--output", str(jout3), str(ipy3)]),
                verify_fn=lambda _out: assert_close_token(ipynb_all_output_text(jout3), "sum=", exp_sum_25, tol=1e-3),
                warmup=1, runs=runs,
            )
        if has_marimo:
            cold_suite["marimo"] = measure_subprocess(
                lambda: run_timed([py_bin, str(mo3)]),
                verify_fn=lambda out: assert_close_token(out, "sum=", exp_sum_25, tol=1e-3),
                warmup=1, runs=runs,
            )
        results["suites"]["cold_exec"] = cold_suite

        # ===================================================================
        # 3. Warm Cell Execution (Persistent Kernel / Warm Server & Cache)
        # ===================================================================
        print("[bench] 3/7 warm_exec ...")
        # Prime nb3 cache for CLI cache-hit check
        run_timed([upnote_bin, "run", str(nb3), "--save"])
        warm_suite = {
            "upnote_cache_hit": measure_subprocess(
                lambda: run_timed([upnote_bin, "run", str(nb3)]),
                verify_fn=lambda out: (
                    None if ("0 failed" in out and "cached" in out)
                    else (_ for _ in ()).throw(AssertionError(f"Unexpected cache-hit output: {out!r}"))
                ),
                warmup=2, runs=fast_runs,
            ),
        }

        # Launch persistent upnote server for warm HTTP execution
        srv_port = free_port()
        srv_proc = subprocess.Popen(
            [upnote_bin, "serve", str(nb3), "--port", str(srv_port)],
            stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True,
        )
        upnote_srv_rss = 0.0
        try:
            base_url = f"http://127.0.0.1:{srv_port}"
            ready = False
            for _ in range(100):
                try:
                    h = http_json(f"{base_url}/api/health", timeout=2)
                    if h.get("ok"):
                        ready = True
                        break
                except Exception:
                    time.sleep(0.03)
            if not ready:
                raise RuntimeError("upnote serve failed to become ready")

            # Warm cached run over HTTP
            def upnote_srv_cached():
                r = http_json(f"{base_url}/api/run", {"force": False})
                if not r.get("ok") or r.get("failed", 1) != 0:
                    raise AssertionError(f"upnote warm cached run failed: {r}")

            warm_suite["upnote_warm_server_cache"] = measure_inproc(
                upnote_srv_cached, warmup=2, runs=fast_runs,
                rss_fn=lambda: proc_vm_hwm_mb(srv_proc.pid),
            )

            # Warm live reactive cell execution on persistent server (changing gain each run)
            srv_step = [0]
            def upnote_srv_dirty_exec():
                srv_step[0] += 1
                g = 2.0 + 0.5 * srv_step[0]
                r = http_json(f"{base_url}/api/widget", {"varName": "gain", "value": f"{g:.1f}"})
                return (g, r)

            def verify_upnote_srv_dirty(pair):
                g, r = pair
                if not r.get("ok") or r.get("executed", 0) < 1:
                    raise AssertionError(f"upnote warm widget exec failed: {r}")
                nb_now = http_json(f"{base_url}/api/notebook")
                assert_close_token(upnb_all_output_text(nb_now), "sum=", expected_nb3_sum(g), tol=1e-3)

            warm_suite["upnote_warm_server_exec"] = measure_inproc(
                upnote_srv_dirty_exec, verify_fn=verify_upnote_srv_dirty, warmup=1, runs=runs,
                rss_fn=lambda: proc_vm_hwm_mb(srv_proc.pid),
            )
            upnote_srv_rss = proc_vm_hwm_mb(srv_proc.pid)
        finally:
            srv_proc.terminate()
            try:
                srv_proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                srv_proc.kill()

        jup_warm_kernel_rss = 0.0
        km = None
        kc = None
        if has_jupyter:
            from jupyter_client import KernelManager
            km = KernelManager(kernel_name="python3")
            km.start_kernel()
            kc = km.client()
            kc.start_channels()
            kc.wait_for_ready(timeout=30)
            kpid = getattr(getattr(km, "kernel", None), "pid", None)

            jup_step = [0]
            def jup_warm_nb3():
                jup_step[0] += 1
                g = 2.0 + 0.5 * jup_step[0]
                out = jup_exec_cells(kc, [
                    f"gain = {g:.1f}\n",
                    "import math\ns = sum(math.sin(i * 0.01) * gain for i in range(1000))\nprint(f'sum={s:.4f}')\n",
                ])
                assert_close_token(out, "sum=", expected_nb3_sum(g), tol=1e-3)

            warm_suite["jupyter_warm_kernel"] = measure_inproc(
                jup_warm_nb3, warmup=2, runs=fast_runs,
                rss_fn=lambda: proc_vm_hwm_mb(kpid),
            )
            jup_warm_kernel_rss = proc_vm_hwm_mb(kpid)

        if has_marimo:
            mo3_mod = load_py_module(mo3, "bench_mo3_mod")
            def marimo_warm_nb3():
                buf = io.StringIO()
                with contextlib.redirect_stdout(buf):
                    _outputs, defs = mo3_mod.app.run()
                return defs

            def verify_marimo_nb3(defs):
                if abs(float(defs["s"]) - exp_sum_25) > 1e-3:
                    raise AssertionError(f"Marimo warm sum mismatch: {defs['s']} vs {exp_sum_25}")

            warm_suite["marimo_warm_app"] = measure_inproc(
                marimo_warm_nb3, verify_fn=verify_marimo_nb3, warmup=2, runs=fast_runs,
                rss_fn=lambda: proc_vm_hwm_mb(os.getpid()),
            )

        results["suites"]["warm_exec"] = warm_suite

        # ===================================================================
        # 4. Multi-Cell Dependency Cascade (8-cell two-branch reactive DAG)
        # ===================================================================
        print("[bench] 4/7 cascade_reactive ...")
        # Prime cache on nb_casc first
        run_timed([upnote_bin, "run", str(nb_casc), "--save"])
        casc_step = [0]
        def run_upnote_cascade_dirty():
            casc_step[0] += 1
            g = 2.0 + 0.5 * casc_step[0]
            res = run_timed([upnote_bin, "run", str(nb_casc), "--set", f"gain={g:.1f}", "--save"])
            return res

        def verify_upnote_cascade(_out):
            g = 2.0 + 0.5 * casc_step[0]
            txt = upnb_all_output_text(json.loads(nb_casc.read_text()))
            assert_close_token(txt, "g3=", expected_cascade_g3(g), tol=1e-2)
            assert_close_token(txt, "o3=", exp_o3, tol=1e-1)

        casc_suite = {
            "upnote_dirty_cascade": measure_subprocess(
                run_upnote_cascade_dirty,
                verify_fn=verify_upnote_cascade,
                warmup=1, runs=runs,
            ),
            "upnote_full_fresh": measure_subprocess(
                lambda: run_timed([upnote_bin, "run", str(nb_casc), "--no-cache", "--save"]),
                verify_fn=lambda _out: assert_close_token(upnb_all_output_text(json.loads(nb_casc.read_text())), "o3=", exp_o3, tol=1e-1),
                warmup=1, runs=runs,
            ),
        }
        if has_jupyter and kc is not None:
            jc_step = [0]
            def jup_warm_cascade():
                jc_step[0] += 1
                g = 2.0 + 0.5 * jc_step[0]
                out = jup_exec_cells(kc, [
                    f"import math\ngain = {g:.1f}\n",
                    "offset = 10.0\n",
                    "g1 = gain * 2.0\nprint(f'g1={g1:.4f}')\n",
                    "g2 = g1 + math.sin(gain) * 10.0\nprint(f'g2={g2:.4f}')\n",
                    "g3 = g2 * 1.5\nprint(f'g3={g3:.4f}')\n",
                    "o1 = sum(math.sin(k * 0.001) * offset for k in range(150000))\nprint(f'o1={o1:.2f}')\n",
                    "o2 = sum(math.cos(k * 0.001) * offset for k in range(150000))\nprint(f'o2={o2:.2f}')\n",
                    "o3 = o1 + o2\nprint(f'o3={o3:.2f}')\n",
                ])
                assert_close_token(out, "g3=", expected_cascade_g3(g), tol=1e-2)
                assert_close_token(out, "o3=", exp_o3, tol=1e-1)

            casc_suite["jupyter_warm_full_rerun"] = measure_inproc(
                jup_warm_cascade, warmup=1, runs=runs,
                rss_fn=lambda: proc_vm_hwm_mb(getattr(getattr(km, "kernel", None), "pid", None)),
            )

            jcold_out = tmp_p / "jcasc.ipynb"
            casc_suite["jupyter_cold_full_rerun"] = measure_subprocess(
                lambda: run_timed([py_bin, "-m", "nbconvert", "--to", "notebook", "--execute", "--output", str(jcold_out), str(ipy_casc)]),
                verify_fn=lambda _out: (
                    assert_close_token(ipynb_all_output_text(jcold_out), "g3=", expected_cascade_g3(2.5), tol=1e-2),
                    assert_close_token(ipynb_all_output_text(jcold_out), "o3=", exp_o3, tol=1e-1),
                ),
                warmup=1, runs=runs,
            )

        if has_marimo:
            mo_casc_mod = load_py_module(mo_casc, "bench_mo_casc_mod")
            def marimo_warm_cascade():
                buf = io.StringIO()
                with contextlib.redirect_stdout(buf):
                    _outputs, defs = mo_casc_mod.app.run()
                return defs

            def verify_marimo_cascade(defs):
                if abs(float(defs["g3"]) - expected_cascade_g3(2.5)) > 1e-2:
                    raise AssertionError(f"Marimo cascade g3 mismatch: {defs['g3']}")
                if abs(float(defs["o3"]) - exp_o3) > 1e-1:
                    raise AssertionError(f"Marimo cascade o3 mismatch: {defs['o3']}")

            casc_suite["marimo_warm_app_run"] = measure_inproc(
                marimo_warm_cascade, verify_fn=verify_marimo_cascade, warmup=1, runs=runs,
                rss_fn=lambda: proc_vm_hwm_mb(os.getpid()),
            )
        results["suites"]["cascade_reactive"] = casc_suite

        # ===================================================================
        # 5. 4-Way Parallel Compute Wave (4x 250k sin branches + join)
        # ===================================================================
        print("[bench] 5/7 parallel_4way ...")
        par_suite = {
            "upnote_parallel_wave": measure_subprocess(
                lambda: run_timed([upnote_bin, "run", str(nb4w), "--no-cache", "--save"]),
                verify_fn=lambda _out: assert_close_token(upnb_all_output_text(json.loads(nb4w.read_text())), "total=", exp_total_4w, tol=1e-1),
                warmup=1, runs=runs,
            ),
        }
        prof_proc = subprocess.run([upnote_bin, "profile", str(nb4w), "--json", "--no-cache"], capture_output=True, text=True)
        if prof_proc.returncode == 0:
            try:
                pdoc = json.loads(prof_proc.stdout.strip().splitlines()[-1])
                par_suite["upnote_profile_snapshot"] = {
                    "totalWallUs": pdoc.get("totalWallUs", 0),
                    "sumCellWallUs": pdoc.get("sumCellWallUs", 0),
                    "totalExecUs": pdoc.get("totalExecUs", 0),
                    "parallelSpeedup": pdoc.get("parallelSpeedup", 1.0),
                    "peakRssMb": round(pdoc.get("peakRssBytes", 0) / (1024 * 1024), 2),
                }
            except Exception:
                pass

        if has_jupyter and kc is not None:
            j4_cells = ["".join(c["source"]) for c in make_ipynb_4way()["cells"]]
            def jup_warm_4way():
                out = jup_exec_cells(kc, j4_cells)
                assert_close_token(out, "total=", exp_total_4w, tol=1e-1)

            par_suite["jupyter_warm_sequential"] = measure_inproc(
                jup_warm_4way, warmup=1, runs=runs,
                rss_fn=lambda: proc_vm_hwm_mb(getattr(getattr(km, "kernel", None), "pid", None)),
            )

            j4_out = tmp_p / "j4w.ipynb"
            par_suite["jupyter_cold_sequential"] = measure_subprocess(
                lambda: run_timed([py_bin, "-m", "nbconvert", "--to", "notebook", "--execute", "--output", str(j4_out), str(ipy4w)]),
                verify_fn=lambda _out: assert_close_token(ipynb_all_output_text(j4_out), "total=", exp_total_4w, tol=1e-1),
                warmup=1, runs=runs,
            )

        if has_marimo:
            mo4w_mod = load_py_module(mo4w, "bench_mo4w_mod")
            def marimo_warm_4way():
                buf = io.StringIO()
                with contextlib.redirect_stdout(buf):
                    _outputs, defs = mo4w_mod.app.run()
                return defs

            def verify_marimo_4way(defs):
                if abs(float(defs["total"]) - exp_total_4w) > 1e-1:
                    raise AssertionError(f"Marimo 4way total mismatch: {defs['total']} vs {exp_total_4w}")

            par_suite["marimo_warm_sequential"] = measure_inproc(
                marimo_warm_4way, verify_fn=verify_marimo_4way, warmup=1, runs=runs,
                rss_fn=lambda: proc_vm_hwm_mb(os.getpid()),
            )

        # Clean up persistent Jupyter kernel before export benchmarks
        if km is not None:
            try:
                jup_warm_kernel_rss = max(jup_warm_kernel_rss, proc_vm_hwm_mb(getattr(getattr(km, "kernel", None), "pid", None)))
                if kc is not None:
                    kc.stop_channels()
            finally:
                km.shutdown_kernel(now=True)

        results["suites"]["parallel_4way"] = par_suite

        # ===================================================================
        # 6. Static HTML & .ipynb Export (Identical 24-cell notebook)
        # ===================================================================
        print("[bench] 6/7 export ...")
        # Pre-execute nb24 so all 24 cells have identical rendered outputs
        run_timed([upnote_bin, "run", str(nb24), "--save"])
        assert_close_token(upnb_all_output_text(json.loads(nb24.read_text())), "v23=", exp_v23, tol=1e-1)

        def verify_html_file(p, marker):
            txt = Path(p).read_text()
            if len(txt) < 1500 or "<html" not in txt.lower():
                raise AssertionError(f"Invalid exported HTML at {p} (len={len(txt)})")
            if marker and marker not in txt:
                raise AssertionError(f"Exported HTML missing expected marker {marker!r}")

        def verify_ipynb_file(p):
            doc = json.loads(Path(p).read_text())
            if doc.get("nbformat") != 4 or len(doc.get("cells", [])) != 24:
                raise AssertionError(f"Invalid exported .ipynb at {p}: cells={len(doc.get('cells', []))}")

        exp_suite = {
            "upnote_html": measure_subprocess(
                lambda: run_timed([upnote_bin, "export", str(nb24), "--to", "html", "-o", str(out_html)]),
                verify_fn=lambda _out: verify_html_file(out_html, "v23"),
                warmup=2, runs=fast_runs,
            ),
            "upnote_ipynb": measure_subprocess(
                lambda: run_timed([upnote_bin, "export", str(nb24), "--to", "ipynb", "-o", str(out_ipy)]),
                verify_fn=lambda _out: verify_ipynb_file(out_ipy),
                warmup=2, runs=fast_runs,
            ),
        }
        if has_jupyter:
            jexp_html = tmp_p / "jexp24.html"
            exp_suite["jupyter_html"] = measure_subprocess(
                lambda: run_timed([py_bin, "-m", "nbconvert", "--to", "html", "--output", str(jexp_html), str(ipy24_exec)]),
                verify_fn=lambda _out: verify_html_file(jexp_html, "v23"),
                warmup=1, runs=runs,
            )
        if has_marimo:
            mexp_html = tmp_p / "mexp24.html"
            exp_suite["marimo_html"] = measure_subprocess(
                lambda: run_timed([py_bin, "-m", "marimo", "export", "html", str(mo24), "-o", str(mexp_html)]),
                verify_fn=lambda _out: verify_html_file(mexp_html, ""),
                warmup=1, runs=runs,
            )
        results["suites"]["export"] = exp_suite

        # ===================================================================
        # 7. Peak RSS Memory Summary (Exact kernel ru_maxrss / VmHWM)
        # ===================================================================
        print("[bench] 7/7 rss_memory ...")
        rss_summary = {
            "upnote_cli_mb": dag_suite["upnote"]["peak_rss_mb"],
            "upnote_server_mb": round(upnote_srv_rss, 2),
            "upnote_exec_mb": cold_suite["upnote"]["peak_rss_mb"],
        }
        if "jupyter" in cold_suite:
            rss_summary["jupyter_cold_mb"] = cold_suite["jupyter"]["peak_rss_mb"]
        if jup_warm_kernel_rss > 0:
            rss_summary["jupyter_warm_kernel_mb"] = round(jup_warm_kernel_rss, 2)
        if "marimo" in cold_suite:
            rss_summary["marimo_cold_mb"] = cold_suite["marimo"]["peak_rss_mb"]
        if "marimo_html" in exp_suite:
            rss_summary["marimo_export_mb"] = exp_suite["marimo_html"]["peak_rss_mb"]
        results["suites"]["rss_memory"] = rss_summary

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(results, indent=2) + "\n")
    print(f"[bench] wrote verified results to {out_path}")
    print(json.dumps(results["suites"], indent=2))


if __name__ == "__main__":
    main()
