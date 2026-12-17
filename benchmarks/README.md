# upnote Benchmarks

Reproducible, output-verified head-to-head benchmark suite comparing `upnote` (`-O3`) against **Jupyter** (`jupyter_client` / `nbclient` / `nbconvert` / `ipykernel`) and **Marimo**.

## Hardware & Environment

- **Machine**: n2-standard-8 (Intel Ice Lake, 8 vCPU, 31.3 GB RAM)
- **OS & Kernel**: Ubuntu 24.04.5 LTS (x86_64) (kernel `7.0.0-1021-gcp`)
- **Tool Versions**: `upnote 0.2.0`, `up 0.2.0`, Python 3.12.3, jupyter_client N/A, nbclient 0.11.0, nbconvert 7.18.0, ipykernel 7.4.0, marimo 0.26.1
- **Methodology**: Isolated ephemeral GCP n2-standard-8 (Intel Ice Lake) VM, OS page caches dropped before timing, auto-deleted upon completion.
- **Measured At**: 2026-12-17T00:21:59Z
- **CI Run**: [#49937953105](https://github.com/KennethanCeyer/up/actions/runs/49937953105)

## Verified Head-to-Head Results

| Benchmark | upnote (-O3) | Jupyter | Marimo | Notes |
| --- | ---: | ---: | ---: | --- |
| DAG Reactive Plan & Check (24 cells) | 1.8 ms | 23.4 ms | 743 ms | 24-cell diamond DAG; Python AST + Kahn sort for Jupyter |
| Cold Cell Execution (3 cells) | 35.1 ms | 1,438 ms | 1,529 ms | Full process & kernel boot; verified sum=151.3164 |
| 8-Cell Dependency Cascade (dirty branch only) | 35.0 ms | 1,429 ms | — | Mutating gain skips untouched 300k-iter offset branch in upnote; warm rerun for Jupyter/Marimo |
| 4-Way Parallel Compute Wave (warm peers) | 110 ms | 1,564 ms | — | upnote runs 4 branches concurrently via UpFlow (2.14x parallel speedup) |
| Export Standalone HTML (24 cells) | 2.2 ms | 942 ms | 1,482 ms | Marimo export html bundles execution + static HTML generation |
| Export Jupyter .ipynb (24 cells) | 1.7 ms | — | — | nbformat v4.5 JSON with preserved outputs |
| Peak RSS Memory (CLI / Warm Server) | 2.55 MB (CLI) | 61.22 MB | 61.68 MB | Kernel VmHWM / GNU time %M; upnote cold compile peaks at 63.62 MB |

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
