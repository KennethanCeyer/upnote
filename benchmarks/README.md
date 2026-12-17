# upnote Benchmarks

Reproducible, output verified benchmark suite comparing `upnote` (`-O3`) against **Jupyter** (`jupyter_client`, `nbclient`, `nbconvert`, `ipykernel`) and **Marimo**.

## Hardware and Environment

- **Machine**: n2-standard-8 (Intel Ice Lake, 8 vCPU, 31.3 GB RAM)
- **OS and Kernel**: Ubuntu 24.04.5 LTS (x86_64) (kernel `7.0.0-1021-gcp`)
- **Tool Versions**: `upnote 0.2.0`, `up 0.3.0`, Python 3.12.3, jupyter_client 8.10.0, nbclient 0.11.0, nbconvert 7.18.0, ipykernel 7.4.0, marimo 0.26.1
- **Methodology**: Isolated ephemeral GCP n2-standard-8 (Intel Ice Lake) VM, OS page caches dropped before timing, auto-deleted upon completion.
- **Measured At**: 2026-12-17T16:12:15Z
- **CI Run**: [#50096823291](https://github.com/KennethanCeyer/up/actions/runs/50096823291)

## Verified Results

| Benchmark | upnote (-O3) | Jupyter | Marimo | Notes |
| --- | ---: | ---: | ---: | --- |
| DAG reactive plan and check (24 cells) | 1.8 ms | 24.8 ms | 725 ms | 24 cell diamond DAG; Python AST and Kahn sort for Jupyter |
| Cold cell execution (3 cells) | 35.5 ms | 1,400 ms | 635 ms | Full process and kernel boot; verified sum=460.4441 |
| Warm cache hit (unchanged notebook) | 0.3 ms | 7.2 ms | 143 ms | upnote SHA-256 fingerprint cache vs persistent Jupyter kernel and Marimo app.run() |
| Warm dirty cell execution (live server/kernel) | 1.7 ms | 7.2 ms | 143 ms | Parameterized native binary cache exec (0 compile) vs Python ZMQ and Marimo app.run() |
| 8 cell dependency cascade (dirty branch only) | 5.9 ms | 56.8 ms | 170 ms | Mutating gain skips untouched 300k iteration branch in upnote; warm rerun for Jupyter and Marimo |
| 8 cell cascade (cold full rerun) | 117 ms | 1,450 ms | - | Fresh end to end execution of all 8 cells |
| 4 way parallel compute wave (warm peers) | 109 ms | 120 ms | 240 ms | upnote runs 4 branches concurrently via UpFlow (2.13x parallel speedup) |
| 4 way parallel wave (cold Jupyter comparison) | 109 ms | 1,524 ms | - | Cold CLI execution across identical 6 cell diamond |
| Export standalone HTML (24 cells) | 3.6 ms | 1,030 ms | 1,513 ms | Marimo export html bundles execution and static HTML generation |
| Export Jupyter .ipynb (24 cells) | 1.9 ms | - | - | nbformat v4.5 JSON with preserved outputs |
| Peak RSS memory (CLI / warm server) | 2.85 MB (CLI) / 3.5 MB (server) | 61.15 MB | 49.67 MB | Kernel VmHWM / GNU time %M; upnote cold compile peaks at 63.91 MB |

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
