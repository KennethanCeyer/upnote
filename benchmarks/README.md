# upnote Benchmarks

Reproducible end-to-end benchmark harness comparing `upnote` against Jupyter (`nbclient`/`nbconvert`/`ipykernel`) and Marimo.

## Hardware & Environment

- **Machine**: n2-standard-8 (Intel Ice Lake, 8 vCPU, 31.3 GB RAM)
- **OS**: Ubuntu 24.04.5 LTS (x86_64)
- **Tool Versions**: `upnote 0.2.0`, `up 0.2.0`, Python 3.12.3, nbconvert 7.18.0, marimo 0.26.1
- **Methodology**: Isolated ephemeral GCP n2-standard-8 (Intel Ice Lake) VM, OS page caches dropped before timing, auto-deleted upon completion.
- **Measured At**: 2026-12-17T00:21:59Z

## Verified Results

| Benchmark | upnote | Jupyter | Marimo |
| --- | ---: | ---: | ---: |
| Cold Notebook Exec (3 cells) | 35 ms | 1438 ms | 1529 ms |
| DAG Plan & Validation (24 cells) | 1.8 ms | 23 ms | 743 ms |
| Reactive Dirty-Cell Re-exec | 35 ms | 1429 ms | — |
| Unchanged Notebook Cache Hit | 1.7 ms | 1429 ms | — |
| 4-Way Parallel Compute Wave | 110 ms | 1564 ms | — |
| Export HTML | 2.2 ms | 942 ms | 1482 ms |
| Export Jupyter .ipynb | 1.7 ms | — | — |
| Peak RSS Memory | 63.62 MB (cold compile) / 2.55 MB (CLI) | 61.22 MB | 61.68 MB |

## Reproduce

Run directly on an isolated GCP `n2-standard-8` VM via GitHub Actions:

```bash
gh workflow run bench-n2-gcp.yml -R KennethanCeyer/up \
  -f suite=repo -f target_repo=upnote -f target_ref=main \
  -f bench_profile=data-plot -f bench_script=benchmarks/run_n2.sh
```

Or run locally:

```bash
bash benchmarks/run_n2.sh
```
