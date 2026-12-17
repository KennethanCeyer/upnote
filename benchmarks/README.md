# upnote Benchmarks

Reproducible, output-verified head-to-head benchmark suite comparing `upnote` (`-O3`) against **Jupyter** (`jupyter_client` / `nbclient` / `nbconvert` / `ipykernel`) and **Marimo**.

## Hardware & Environment

- **Machine**: n2-standard-8 (Intel Ice Lake, 8 vCPU, 31.3 GB RAM)
- **OS & Kernel**: Ubuntu 24.04.5 LTS (x86_64) (kernel `7.0.0-1021-gcp`)
- **Tool Versions**: `upnote 0.2.0`, `up 0.2.0`, Python 3.12.3, jupyter_client 8.10.0, nbclient 0.11.0, nbconvert 7.18.0, ipykernel 7.4.0, marimo 0.26.1
- **Methodology**: Isolated ephemeral GCP n2-standard-8 (Intel Ice Lake) VM, OS page caches dropped before timing, auto-deleted upon completion.
- **Measured At**: 2026-12-17T02:31:19Z
- **CI Run**: [#49959477225](https://github.com/KennethanCeyer/up/actions/runs/49959477225)

## Verified Head-to-Head Results

| Benchmark | upnote (-O3) | Jupyter | Marimo | Notes |
| --- | ---: | ---: | ---: | --- |
| DAG Reactive Plan & Check (24 cells) | 2.1 ms | 25.6 ms | 797 ms | 24-cell diamond DAG; Python AST + Kahn sort for Jupyter |
| Cold Cell Execution (3 cells) | 37.1 ms | 1,459 ms | 683 ms | Full process & kernel boot; verified sum=460.4441 |
| Warm Cache Hit (unchanged notebook) | 2.3 ms | 8.4 ms | 145 ms | upnote SHA-256 fingerprint cache vs persistent Jupyter kernel & Marimo app.run() |
| Warm Dirty Cell Execution (live server/kernel) | 36.8 ms | 8.4 ms | 145 ms | upnote native recompile + exec vs Python ZMQ / in-process eval |
| 8-Cell Dependency Cascade (dirty branch only) | 106 ms | 63.8 ms | 172 ms | Mutating gain skips untouched 300k-iter offset branch in upnote; warm rerun for Jupyter/Marimo |
| 8-Cell Cascade (cold full rerun) | 121 ms | 1,514 ms | — | Fresh end-to-end execution of all 8 cells |
| 4-Way Parallel Compute Wave (warm peers) | 114 ms | 129 ms | 247 ms | upnote runs 4 branches concurrently via UpFlow (2.16x parallel speedup) |
| 4-Way Parallel Wave (cold Jupyter comparison) | 114 ms | 1,590 ms | — | Cold CLI execution across identical 6-cell diamond |
| Export Standalone HTML (24 cells) | 3.0 ms | 1,104 ms | 1,632 ms | Marimo export html bundles execution + static HTML generation |
| Export Jupyter .ipynb (24 cells) | 2.2 ms | — | — | nbformat v4.5 JSON with preserved outputs |
| Peak RSS Memory (CLI / Warm Server) | 2.59 MB (CLI) / 3.17 MB (server) | 61.34 MB | 49.66 MB | Kernel VmHWM / GNU time %M; upnote cold compile peaks at 63.39 MB |

## Reproduce

Run directly on an isolated ephemeral GCP `n2-standard-8` VM via GitHub Actions:

```bash
gh workflow run bench-n2-gcp.yml -R KennethanCeyer/up --ref main \
  -f ref=main -f suite=repo -f target_repo=upnote -f target_ref=main \
  -f bench_profile=data-plot
```

Or run locally (requires `up`, `python3`, and optionally `jupyter_client`, `nbclient`, `nbconvert`, `ipykernel`, `marimo`):

```bash
bash benchmarks/run_n2.sh
```
