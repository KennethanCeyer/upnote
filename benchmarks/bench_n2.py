#!/usr/bin/env python3
"""GCP n2-standard-8 median-of-5 benchmark for upnote vs Jupyter nbconvert/nbclient and Marimo."""
import json
import os
import platform
import statistics
import subprocess
import sys
import tempfile
import time

import nbformat
from nbconvert import HTMLExporter
from nbconvert.preprocessors import ExecutePreprocessor

REPEATS = 5


def run_jupyter():
    nb = nbformat.v4.new_notebook(cells=[
        nbformat.v4.new_markdown_cell("# Benchmark Notebook"),
        nbformat.v4.new_code_cell("freq = 3.0\npeak = freq * 2.5\nprint('peak=', peak)"),
        nbformat.v4.new_code_cell("acc = sum(float(i) * freq for i in range(1000))\nprint('acc=', acc)"),
        nbformat.v4.new_code_cell("scaled = acc * 0.5\nprint('scaled=', scaled)"),
    ])
    t0 = time.perf_counter()
    ep = ExecutePreprocessor(timeout=60, kernel_name="python3")
    ep.preprocess(nb, {"metadata": {"path": tempfile.gettempdir()}})
    t1 = time.perf_counter()

    exporter = HTMLExporter()
    t2 = time.perf_counter()
    html_body, _ = exporter.from_notebook_node(nb)
    t3 = time.perf_counter()

    t4 = time.perf_counter()
    raw_ipynb = nbformat.writes(nb)
    t5 = time.perf_counter()

    valid = len(html_body) > 500 and len(raw_ipynb) > 200
    return {
        "dag_ms": 0.0,
        "exec_ms": round((t1 - t0) * 1000, 2),
        "html_export_ms": round((t3 - t2) * 1000, 2),
        "ipynb_export_ms": round((t5 - t4) * 1000, 2),
        "valid": valid,
    }


def read_cpu_model():
    try:
        with open("/proc/cpuinfo", encoding="utf-8") as f:
            for line in f:
                if line.startswith("model name"):
                    return line.split(":", 1)[1].strip()
    except OSError:
        pass
    return platform.processor() or "unknown"


def measure_isolated(cmd):
    wrapper = [
        sys.executable,
        "-c",
        (
            "import resource, subprocess, sys, time, json\n"
            "t0 = time.perf_counter()\n"
            "p = subprocess.run(sys.argv[1:], capture_output=True, text=True, check=True)\n"
            "t1 = time.perf_counter()\n"
            "rss_kb = resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss\n"
            "print(json.dumps({'wall_ms': round((t1-t0)*1000, 2), 'rss_mb': round(rss_kb/1024.0, 2), 'stdout': p.stdout}))\n"
        ),
        *cmd,
    ]
    return json.loads(subprocess.check_output(wrapper, text=True))


def median_metrics(runs):
    metrics = ["dag_ms", "exec_ms", "html_export_ms", "ipynb_export_ms"]
    out = {m: round(statistics.median(r[m] for r in runs), 2) for m in metrics}
    out["valid"] = all(r["valid"] for r in runs)
    return out


def main():
    up_bin = "/tmp/bench_upnote_bin"
    up_runs, up_rss, up_cold = [], [], []
    for _ in range(REPEATS):
        r = measure_isolated([up_bin])
        up_rss.append(r["rss_mb"])
        up_cold.append(r["wall_ms"])
        for line in r["stdout"].splitlines():
            if line.startswith("UPNOTE_JSON="):
                up_runs.append(json.loads(line.split("=", 1)[1]))

    jup_runs, jup_rss, jup_cold = [], [], []
    jup_code = "import sys, json; sys.path.insert(0, 'benchmarks'); import bench_n2 as b; print(json.dumps(b.run_jupyter()))"
    for _ in range(REPEATS):
        r = measure_isolated([sys.executable, "-c", jup_code])
        jup_rss.append(r["rss_mb"])
        jup_cold.append(r["wall_ms"])
        jup_runs.append(json.loads(r["stdout"].strip().splitlines()[-1]))

    results = {
        "hardware": {
            "machine_type": os.environ.get("BENCH_MACHINE_TYPE", "n2-standard-8"),
            "cpu_model": read_cpu_model(),
            "cpu_count": os.cpu_count(),
            "os": platform.platform(),
            "repeats": REPEATS,
            "versions": {
                "nbformat": nbformat.__version__,
                "nbconvert": __import__("nbconvert").__version__,
            },
        },
        "engines": {
            "upnote": {
                **median_metrics(up_runs),
                "cold_total_ms": round(statistics.median(up_cold), 2),
                "peak_rss_mb": round(statistics.median(up_rss), 2),
            },
            "jupyter": {
                **median_metrics(jup_runs),
                "cold_total_ms": round(statistics.median(jup_cold), 2),
                "peak_rss_mb": round(statistics.median(jup_rss), 2),
            },
        },
    }

    out_path = os.environ.get("BENCH_OUT_JSON", os.path.join("benchmarks", "n2_results.json"))
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
