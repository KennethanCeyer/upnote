# Library Comparison and Benchmarks

This page compares `upnote` against Jupyter Notebook and Marimo across reactivity, console/terminal integration, security, and reproducible benchmark methodology.

## Feature Comparison Matrix

| Capability | `upnote` | Jupyter Notebook | Marimo |
| --- | --- | --- | --- |
| Execution model | Reactive dependency DAG with topological waves | Manual out-of-order execution | Reactive dependency DAG |
| Language runtime | Native LLVM 18 `up` binary | Python `ipykernel` + ZeroMQ | Python runtime |
| Web notebook UI | Built-in flat Light/Dark studio + file explorer + embedded console | JupyterLab web app | Marimo web app |
| Interactive console REPL | Built-in cell-by-cell REPL (`upnote repl`) + `upterm` `OSC 7770`/`7771`/`7772` rich bridge | Separate `jupyter console` (text-only) | CLI run / edit web server |
| Controllable widgets | Built-in sliders, selects, toggles, buttons + `WidgetRegistry.defineWidget` custom HTML templates | `ipywidgets` extension | `mo.ui.*` controls |
| Ecosystem visualizers | Native `up.plot`, `up.data`, `up.num`, `up.audio`, `up.image`, `up.ml` MIME cards | Matplotlib / Pandas HTML reprs | Python library reprs |
| Authentication | Salted SHA-256 `--password`, `HttpOnly` cookie sessions, static `--token` | Token / password server config | Token auth |
| File format and export | Git-friendly JSON `.upnb` + HTML, Markdown, `.up` script, Jupyter `.ipynb` | `.ipynb` JSON | Pure `.py` script |

## Reproducible GCP `n2-standard-8` Benchmark Suite

Published latency and peak RSS figures are measured exclusively on an isolated ephemeral Google Cloud Compute Engine `n2-standard-8` VM (8 vCPU, 32 GB RAM) using median of 5 isolated process runs with output verification across `upnote` and Jupyter (`nbclient`/`nbconvert`):

1. Reactive DAG dependency analysis and wave scheduling
2. End-to-end multi-cell execution wall time
3. Standalone HTML export latency
4. Jupyter `.ipynb` export latency
5. Isolated cold start wall time and peak process RSS memory

Run the suite on an ephemeral GCP `n2-standard-8` runner:

```bash
gh workflow run bench-n2-gcp.yml -R KennethanCeyer/up --ref main \
  -f suite=repo \
  -f target_repo=upnote \
  -f bench_profile=data-plot \
  -f bench_script=benchmarks/run_n2.sh
```

See [benchmarks/run_n2.sh](../benchmarks/run_n2.sh), [benchmarks/bench_upnote.up](../benchmarks/bench_upnote.up), and [benchmarks/bench_n2.py](../benchmarks/bench_n2.py).
