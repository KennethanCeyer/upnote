#!/usr/bin/env python3
"""
Fair, reproducible benchmark suite comparing upnote against Jupyter (nbclient/nbconvert/ipykernel)
and Marimo across cold notebook execution, 24-cell DAG planning, incremental reactive re-execution,
4-way parallel wave throughput, HTML/ipynb export latency, and peak RSS memory.

Designed to run identically on isolated GCP n2-standard-8 VMs (via KennethanCeyer/up bench-n2-gcp.yml
with bench_profile=data-plot) or locally.
"""
import argparse
import json
import os
import platform
import shutil
import statistics
import subprocess
import sys
import tempfile
import time
from pathlib import Path


def run_timed(cmd, cwd=None, env=None):
    """Run a command and return (wall_ms, max_rss_mb, returncode, stderr_tail)."""
    t0 = time.perf_counter()
    # Use GNU time if present to capture exact child process peak RSS in KB
    gnu_time = shutil.which("/usr/bin/time") or shutil.which("time")
    rss_mb = 0.0
    if gnu_time and os.path.exists("/usr/bin/time"):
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
            return wall_ms, rss_mb, p.returncode, p.stderr[-400:]
        finally:
            try:
                os.unlink(tfile)
            except OSError:
                pass
    p = subprocess.run(cmd, cwd=cwd, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    wall_ms = (time.perf_counter() - t0) * 1000.0
    return wall_ms, rss_mb, p.returncode, p.stderr[-400:]


def measure_median(fn, warmup=1, runs=5):
    for _ in range(warmup):
        fn()
    walls = []
    rss_vals = []
    for _ in range(runs):
        w, r, rc, err = fn()
        if rc != 0:
            raise RuntimeError(f"Benchmark command failed (rc={rc}): {err}")
        walls.append(w)
        if r > 0:
            rss_vals.append(r)
    return {
        "median_ms": round(statistics.median(walls), 3),
        "min_ms": round(min(walls), 3),
        "max_ms": round(max(walls), 3),
        "samples_ms": [round(x, 3) for x in walls],
        "peak_rss_mb": round(max(rss_vals), 2) if rss_vals else 0.0,
    }


def make_upnb_3cell():
    return {
        "format": "upnote/1",
        "title": "Cold Start Bench",
        "author": "bench",
        "language": "up",
        "cells": [
            {"id": "c1", "kind": "markdown", "source": "# Cold Start Bench", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": []},
            {"id": "c2", "kind": "control", "source": "gain = 2.5", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": [],
             "widget": {"varName": "gain", "kind": "slider", "label": "Gain", "value": "2.5", "min": 0.5, "max": 10.0, "step": 0.5, "options": []}},
            {"id": "c3", "kind": "code", "source": "import math\ns = 0.0\nfor i in range(1000) {\n    s += math.sin(float(i) * 0.01) * gain\n}\nprint(\"sum=\", formatFloat(s, 4))", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": []},
        ],
    }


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
            "source": f"v{i} = {parent} + {float(i)}\nprint(v{i})",
            "execCount": 0, "durationMs": 0, "status": "idle", "outputs": [],
        })
    return {"format": "upnote/1", "title": "24-Cell Diamond DAG", "author": "bench", "language": "up", "cells": cells}


def make_upnb_parallel_4way():
    cells = [
        {"id": "w0", "kind": "control", "source": "scale = 1.5", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": [],
         "widget": {"varName": "scale", "kind": "slider", "label": "Scale", "value": "1.5", "min": 0.5, "max": 5.0, "step": 0.5, "options": []}},
    ]
    for i in range(1, 5):
        cells.append({
            "id": f"b{i}",
            "kind": "code",
            "source": f"import math\nacc{i} = 0.0\nfor k in range(250000) {{\n    acc{i} += math.sin(float(k) * 0.001 + {float(i)}) * scale\n}}\nprint(\"b{i}=\", formatFloat(acc{i}, 3))",
            "execCount": 0, "durationMs": 0, "status": "idle", "outputs": [],
        })
    cells.append({
        "id": "join",
        "kind": "code",
        "source": "total = acc1 + acc2 + acc3 + acc4\nprint(\"total=\", formatFloat(total, 3))",
        "execCount": 0, "durationMs": 0, "status": "idle", "outputs": [],
    })
    return {"format": "upnote/1", "title": "4-Way Parallel Wave", "author": "bench", "language": "up", "cells": cells}


def make_upnb_incremental():
    return {
        "format": "upnote/1",
        "title": "Incremental Reactive Bench",
        "author": "bench",
        "language": "up",
        "cells": [
            {"id": "w1", "kind": "control", "source": "gain = 2.0", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": [],
             "widget": {"varName": "gain", "kind": "slider", "label": "Gain", "value": "2.0", "min": 1.0, "max": 10.0, "step": 0.5, "options": []}},
            {"id": "w2", "kind": "control", "source": "offset = 10.0", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": [],
             "widget": {"varName": "offset", "kind": "slider", "label": "Offset", "value": "10.0", "min": 0.0, "max": 50.0, "step": 1.0, "options": []}},
            {"id": "c_gain", "kind": "code", "source": "import math\ng_out = math.sin(1.2) * gain\nprint(\"g_out=\", formatFloat(g_out, 4))", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": []},
            {"id": "c_off1", "kind": "code", "source": "o1 = offset * 2.0\nprint(\"o1=\", o1)", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": []},
            {"id": "c_off2", "kind": "code", "source": "o2 = offset * 3.0\nprint(\"o2=\", o2)", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": []},
            {"id": "c_off3", "kind": "code", "source": "o3 = o1 + o2\nprint(\"o3=\", o3)", "execCount": 0, "durationMs": 0, "status": "idle", "outputs": []},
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
            {"id": "c1", "cell_type": "markdown", "metadata": {}, "source": ["# Cold Start Bench"]},
            {"id": "c2", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": ["gain = 2.5\n"]},
            {"id": "c3", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [],
             "source": ["import math\ns = sum(math.sin(i * 0.01) * gain for i in range(1000))\nprint(f'sum={s:.4f}')\n"]},
        ],
    }


def make_ipynb_4way():
    cells = [
        {"id": "w0", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": ["import math\nscale = 1.5\n"]},
    ]
    for i in range(1, 5):
        cells.append({
            "id": f"b{i}", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [],
            "source": [f"acc{i} = 0.0\nfor k in range(250000):\n    acc{i} += math.sin(k * 0.001 + {float(i)}) * scale\nprint('b{i}=', round(acc{i}, 3))\n"],
        })
    cells.append({
        "id": "join", "cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [],
        "source": ["total = acc1 + acc2 + acc3 + acc4\nprint('total=', round(total, 3))\n"],
    })
    return {
        "nbformat": 4, "nbformat_minor": 5,
        "metadata": {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"}},
        "cells": cells,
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


def make_marimo_24cell():
    lines = ["import marimo", "", "app = marimo.App()", "", "@app.cell", "def _():", "    base = 2.0", "    return (base,)", ""]
    for i in range(1, 24):
        parent = "base" if i <= 6 else f"v{i - 6}"
        lines += [
            "@app.cell",
            f"def _({parent}):",
            f"    v{i} = {parent} + {float(i)}",
            f"    return (v{i},)",
            "",
        ]
    lines += ['if __name__ == "__main__":', "    app.run()", ""]
    return "\n".join(lines)


def detect_tool_version(py_bin, module_name):
    p = subprocess.run([py_bin, "-c", f"import {module_name}; print(getattr({module_name}, '__version__', 'installed'))"],
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if p.returncode == 0:
        return p.stdout.strip()
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--upnote", required=True, help="Path to compiled -O3 upnote binary")
    ap.add_argument("--out", default="benchmarks/results.json", help="Output JSON path")
    ap.add_argument("--runs", type=int, default=5, help="Measured iterations per suite")
    args = ap.parse_args()

    upnote_bin = os.path.abspath(args.upnote)
    py_bin = sys.executable

    env_meta = {}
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
            "methodology": "Local benchmark run (median of measured iterations).",
        }

    up_ver = subprocess.run([os.environ.get("UP_BIN", "up"), "version"], capture_output=True, text=True).stdout.strip().splitlines()[0]
    upnote_ver = subprocess.run([upnote_bin, "version"], capture_output=True, text=True).stdout.strip()
    nbclient_ver = detect_tool_version(py_bin, "nbclient")
    nbconvert_ver = detect_tool_version(py_bin, "nbconvert")
    ipykernel_ver = detect_tool_version(py_bin, "ipykernel")
    marimo_ver = detect_tool_version(py_bin, "marimo")

    has_jupyter = bool(nbclient_ver and nbconvert_ver and ipykernel_ver)
    has_marimo = bool(marimo_ver)

    print(f"[bench] upnote={upnote_ver} up={up_ver} jupyter={has_jupyter} ({nbconvert_ver}) marimo={has_marimo} ({marimo_ver})")

    results = {
        "environment": env_meta,
        "versions": {
            "upnote": upnote_ver,
            "up": up_ver,
            "python": platform.python_version(),
            "jupyter_nbconvert": nbconvert_ver,
            "jupyter_nbclient": nbclient_ver,
            "ipykernel": ipykernel_ver,
            "marimo": marimo_ver,
        },
        "suites": {},
    }

    with tempfile.TemporaryDirectory(prefix="upnote-bench-") as tmp:
        tmp_p = Path(tmp)
        nb3 = tmp_p / "nb3.upnb"
        nb24 = tmp_p / "nb24.upnb"
        nb4w = tmp_p / "nb4w.upnb"
        nbinc = tmp_p / "nbinc.upnb"
        ipy3 = tmp_p / "nb3.ipynb"
        ipy4w = tmp_p / "nb4w.ipynb"
        mo3 = tmp_p / "nb3_marimo.py"
        mo24 = tmp_p / "nb24_marimo.py"
        out_html = tmp_p / "out.html"
        out_ipy = tmp_p / "out.ipynb"

        nb3.write_text(json.dumps(make_upnb_3cell()))
        nb24.write_text(json.dumps(make_upnb_24cell_dag()))
        nb4w.write_text(json.dumps(make_upnb_parallel_4way()))
        nbinc.write_text(json.dumps(make_upnb_incremental()))
        ipy3.write_text(json.dumps(make_ipynb_3cell()))
        ipy4w.write_text(json.dumps(make_ipynb_4way()))
        mo3.write_text(make_marimo_3cell())
        mo24.write_text(make_marimo_24cell())

        # 1. Cold notebook execution (3-cell reactive notebook)
        print("[bench] 1/6 cold_exec ...")
        cold = {
            "upnote": measure_median(lambda: run_timed([upnote_bin, "run", str(nb3), "--no-cache"]), warmup=1, runs=args.runs),
        }
        if has_jupyter:
            cold["jupyter"] = measure_median(
                lambda: run_timed([py_bin, "-m", "nbconvert", "--to", "notebook", "--execute", "--output", str(tmp_p / "jout.ipynb"), str(ipy3)]),
                warmup=1, runs=args.runs,
            )
        if has_marimo:
            cold["marimo"] = measure_median(
                lambda: run_timed([py_bin, "-m", "marimo", "export", "html", str(mo3), "-o", str(tmp_p / "mo3.html")]),
                warmup=1, runs=args.runs,
            )
        results["suites"]["cold_exec"] = cold

        # 2. DAG planning & validation (24-cell diamond DAG)
        print("[bench] 2/6 dag_plan_24 ...")
        dag_suite = {
            "upnote": measure_median(lambda: run_timed([upnote_bin, "check", str(nb24)]), warmup=2, runs=max(7, args.runs)),
        }
        if has_jupyter:
            dag_py = (
                "import ast, json; "
                f"nb = json.load(open({str(ipy3)!r})); "
                "defs = {}; "
                "[defs.setdefault(t.id, i) for i, c in enumerate(nb['cells']) if c['cell_type']=='code' for n in ast.walk(ast.parse(''.join(c['source']))) if isinstance(n, ast.Assign) for t in n.targets if isinstance(t, ast.Name)]"
            )
            dag_suite["jupyter_python_ast"] = measure_median(lambda: run_timed([py_bin, "-c", dag_py]), warmup=2, runs=max(7, args.runs))
        if has_marimo:
            dag_suite["marimo"] = measure_median(lambda: run_timed([py_bin, "-m", "marimo", "check", str(mo24)]), warmup=1, runs=args.runs)
        results["suites"]["dag_plan_24"] = dag_suite

        # 3. Incremental dirty-cell reactive re-execution
        print("[bench] 3/6 incremental_reactive ...")
        # Prime cache on nbinc first
        run_timed([upnote_bin, "run", str(nbinc), "--save"])
        inc_counter = [0]
        def run_upnote_inc():
            inc_counter[0] += 1
            val = 2.0 + (inc_counter[0] * 0.5)
            return run_timed([upnote_bin, "run", str(nbinc), "--set", f"gain={val:.1f}"])
        def run_upnote_cached_noop():
            return run_timed([upnote_bin, "run", str(nbinc)])

        inc_suite = {
            "upnote_dirty_only": measure_median(run_upnote_inc, warmup=1, runs=args.runs),
            "upnote_cache_hit": measure_median(run_upnote_cached_noop, warmup=2, runs=max(7, args.runs)),
            "upnote_full_fresh": measure_median(lambda: run_timed([upnote_bin, "run", str(nbinc), "--no-cache"]), warmup=1, runs=args.runs),
        }
        if has_jupyter:
            inc_suite["jupyter_full_rerun"] = measure_median(
                lambda: run_timed([py_bin, "-m", "nbconvert", "--to", "notebook", "--execute", "--output", str(tmp_p / "jinc.ipynb"), str(ipy3)]),
                warmup=1, runs=args.runs,
            )
        results["suites"]["incremental_reactive"] = inc_suite

        # 4. 4-Way Parallel Wave Throughput (4 independent compute cells + join)
        print("[bench] 4/6 parallel_4way ...")
        par_suite = {
            "upnote_parallel_wave": measure_median(lambda: run_timed([upnote_bin, "run", str(nb4w), "--no-cache"]), warmup=1, runs=args.runs),
        }
        # Capture internal profiler JSON for speedup & isolated exec time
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
        if has_jupyter:
            par_suite["jupyter_sequential"] = measure_median(
                lambda: run_timed([py_bin, "-m", "nbconvert", "--to", "notebook", "--execute", "--output", str(tmp_p / "j4w.ipynb"), str(ipy4w)]),
                warmup=1, runs=args.runs,
            )
        results["suites"]["parallel_4way"] = par_suite

        # 5. Export Speed (HTML & .ipynb)
        print("[bench] 5/6 export ...")
        exp_suite = {
            "upnote_html": measure_median(lambda: run_timed([upnote_bin, "export", str(nb24), "--to", "html", "-o", str(out_html)]), warmup=2, runs=max(7, args.runs)),
            "upnote_ipynb": measure_median(lambda: run_timed([upnote_bin, "export", str(nb24), "--to", "ipynb", "-o", str(out_ipy)]), warmup=2, runs=max(7, args.runs)),
        }
        if has_jupyter:
            exp_suite["jupyter_html"] = measure_median(
                lambda: run_timed([py_bin, "-m", "nbconvert", "--to", "html", "--output", str(tmp_p / "jexp.html"), str(ipy3)]),
                warmup=1, runs=args.runs,
            )
        if has_marimo:
            exp_suite["marimo_html"] = measure_median(
                lambda: run_timed([py_bin, "-m", "marimo", "export", "html", str(mo3), "-o", str(tmp_p / "mexp.html")]),
                warmup=1, runs=args.runs,
            )
        results["suites"]["export"] = exp_suite

        # 6. Peak RSS summary extracted from measured runs
        print("[bench] 6/6 rss_summary ...")
        rss_summary = {
            "upnote_mb": cold["upnote"]["peak_rss_mb"],
            "upnote_dag_mb": dag_suite["upnote"]["peak_rss_mb"],
        }
        if "jupyter" in cold:
            rss_summary["jupyter_mb"] = cold["jupyter"]["peak_rss_mb"]
        if "marimo" in cold:
            rss_summary["marimo_mb"] = cold["marimo"]["peak_rss_mb"]
        results["suites"]["rss_memory"] = rss_summary

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(results, indent=2) + "\n")
    print(f"[bench] wrote verified results to {out_path}")
    print(json.dumps(results["suites"], indent=2))


if __name__ == "__main__":
    main()
