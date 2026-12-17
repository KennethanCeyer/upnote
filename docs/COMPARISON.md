# Library Comparison and Benchmarks

This page compares `upnote` against Jupyter Notebook and Marimo across reactivity, console/terminal integration, security, and reproducible benchmark methodology.

## Feature Comparison Matrix

| Capability | `upnote` | Jupyter Notebook | Marimo |
| --- | --- | --- | --- |
| Execution model | Parallel reactive DAG (`UpFlow` waves) + SHA-256 cell cache | Manual out-of-order execution | Reactive dependency DAG |
| Language runtime | Native LLVM 18 `up` binary (`-O3`) | Python `ipykernel` + ZeroMQ | Python runtime |
| Web notebook UI | Built-in `uptrans`-compiled Light/Dark studio + SSE + file explorer + console | JupyterLab web app | Marimo web app |
| Interactive console REPL | Built-in cell-by-cell REPL (`upnote repl`) + `upterm` `OSC 7770`/`7771`/`7772` bridge | Separate `jupyter console` | CLI run / edit web server |
| Controllable widgets | `slider`, `range`, `select`, `checkbox`, `text`, `button` + custom templates | `ipywidgets` extension | `mo.ui.*` controls |
| Ecosystem visualizers | Native `up.plot`, `up.data`, `up.num`, `up.audio`, `up.image`, `up.ml` MIME cards | Matplotlib / Pandas HTML reprs | Python library reprs |
| Authentication | Salted SHA-256 `--password`, `HttpOnly` cookie sessions, static `--token` | Token / password server config | Token auth |
| File format and export | Git-friendly JSON `.upnb` + HTML, Markdown, `.up` script, Jupyter `.ipynb` | `.ipynb` JSON | Pure `.py` script |

## Reproducible GCP `n2-standard-8` Benchmark Suite

Published latency and peak RSS figures are measured exclusively on an isolated ephemeral Google Cloud Compute Engine `n2-standard-8` VM (Intel Ice Lake, 8 vCPU, 31.3 GB RAM) with warmup + median of at least 5 verified iterations across `upnote` (`-O3`), **Jupyter** (`jupyter_client` / `nbclient` / `nbconvert` / `ipykernel`), and **Marimo**:

1. Reactive DAG scheduling & validation (24-cell diamond DAG)
2. Cold cell execution (3-cell notebook, full process & kernel boot)
3. Warm cell execution (persistent `jupyter_client` kernel, warm Marimo `app.run()`, warm `upnote` server & cache)
4. Multi-cell dependency cascade (8-cell two-branch reactive DAG: dirty-only vs full rerun)
5. 4-way parallel compute wave (`UpFlow` concurrent branches vs sequential Python)
6. Static HTML and Jupyter `.ipynb` export (24-cell notebook)
7. Peak RSS memory (Linux kernel `ru_maxrss` / `VmHWM`)

Run the suite on an ephemeral GCP `n2-standard-8` runner:

```bash
gh workflow run bench-n2-gcp.yml -R KennethanCeyer/up --ref main \
  -f ref=main -f suite=repo -f target_repo=upnote -f target_ref=main \
  -f bench_profile=data-plot
```

See [benchmarks/README.md](../benchmarks/README.md), [benchmarks/run_n2.sh](../benchmarks/run_n2.sh), [benchmarks/bench_upnote.py](../benchmarks/bench_upnote.py), and [benchmarks/gen_charts.mjs](../benchmarks/gen_charts.mjs).
