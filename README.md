<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="440" alt="upnote logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="440" alt="upnote logo" />
</p>

<p align="center">
  Reactive native notebooks for <a href="https://uplang.dev">up</a> with parallel DAG wave execution, per-cell profiling, a live <a href="https://uptrans.uplang.dev">uptrans</a> webview, interactive widgets, and <a href="https://upterm.uplang.dev">upterm</a> terminal rendering.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/upnote/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/upnote/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="https://github.com/KennethanCeyer/upnote/releases"><img src="https://img.shields.io/github/v/release/KennethanCeyer/upnote?style=flat&label=release&labelColor=222222&color=555555" alt="Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/upnote?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://note.uplang.dev"><img src="https://img.shields.io/badge/docs-live-555555?style=flat&labelColor=222222" alt="Live Docs" /></a>
</p>

![upnote demo](./docs/assets/demo_dark.svg#gh-dark-mode-only)
![upnote demo](./docs/assets/demo_light.svg#gh-light-mode-only)

`upnote` is a reactive notebook environment built for the `up` ecosystem. Write `.upnb` notebooks combining Markdown, interactive controls (`slider`, `range`, `select`, `checkbox`, `text`, `button`), and native `up` code cells. Independent cells in the same DAG wave execute in parallel via `UpFlow`, unchanged cells resolve from SHA-256 content-hash caches, and editing a control re-runs only affected downstream cells.

## Installation

### macOS & Linux

```bash
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/upnote/main/install.sh | sh
```

### Windows (PowerShell)

```powershell
irm https://raw.githubusercontent.com/KennethanCeyer/upnote/main/install.ps1 | iex
```

<details>
<summary>Build from source</summary>

```bash
git clone https://github.com/KennethanCeyer/upnote.git
cd upnote
UP_PATH=src up build -O3 -o upnote src/main.up
```

</details>

## Quick Start

Create a notebook, run it in parallel DAG waves with per-cell profiling, inspect inline charts and tables in your terminal, or open the live browser studio:

```bash
upnote init explore.upnb
upnote run explore.upnb --save --profile
upnote render explore.upnb --profile
upnote serve explore.upnb --port 8888
```

Protect remote or shared sessions with a password or static bearer token:

```bash
upnote serve explore.upnb --port 8888 --password "team-secret"
```

Convert between `.upnb` and Jupyter `.ipynb` in either direction, or export standalone HTML, Markdown, and `.up` scripts:

```bash
upnote export explore.upnb --to html -o explore.html
upnote export explore.upnb --to ipynb -o explore.ipynb
upnote import explore.ipynb -o roundtrip.upnb
```

## Key Features

- **Parallel Reactive Kernel & Caching**: Extracts cell symbols into a dependency DAG, detects cycles (`upnote check`), runs independent wave cells concurrently with `UpFlow`, and skips unchanged cells via SHA-256 fingerprinting.
- **Per-Cell Profiling & Timeline**: Separates compile time, native execution time, CPU time, peak RSS, and allocation counts per cell across `upnote profile`, `upnote run --profile`, HTML exports, and the live webview profile tab.
- **Live Interactive Webview (`uptrans`)**: `upnote serve` delivers a self-contained web workspace compiled from `.up` via `uptrans` with inline cell editing, reordering, reactive widgets, sortable `up.data` tables, `up.plot` SVG charts, inline audio/image/video playback, SSE event streaming, workspace file explorer, and an embedded REPL console.
- **Terminal & `upterm` Visualizers**: Renders `up.plot` charts, `up.data` tables, images, audio waveforms, and profiling timelines directly in your terminal using `upterm` OSC 7770/7771/7772, Kitty Graphics, iTerm2 OSC 1337, Sixel, or Unicode Braille and box-drawing fallbacks.
- **Bidirectional Jupyter `.ipynb` Support**: Import and export `nbformat` v4.5 notebooks while preserving code, Markdown, rich MIME outputs, and widget metadata.

## Example Gallery

| Notebook | Ecosystem Focus | Highlights |
| --- | --- | --- |
| [01_signal_explorer.upnb](./examples/01_signal_explorer.upnb) | `up.plot` | Damped harmonic curve, parallel energy wave, slider & select controls |
| [02_data_analytics.upnb](./examples/02_data_analytics.upnb) | `up.data` | Regional revenue table with `range` band filter and checkbox toggle |
| [03_tensor_lab.upnb](./examples/03_tensor_lab.upnb) | `up.num` | Parallel trace and Frobenius norm calculation with tensor summary card |
| [04_audio_synth.upnb](./examples/04_audio_synth.upnb) | `up.audio` | Pure-`up` RIFF/WAV synthesis, playable `audio/wav`, waveform bars, trigger button |
| [05_image_pipeline.upnb](./examples/05_image_pipeline.upnb) | `up.image` | Procedural RGBA8 PNG encoder, palette selector, inline raster preview |
| [06_ml_training.upnb](./examples/06_ml_training.upnb) | `up.ml` | Learning rate & optimizer controls, loss curve SVG, epoch metrics table |

Run any example directly:

```bash
upnote run examples/06_ml_training.upnb --render --profile
```

## Performance

Measured on an isolated ephemeral Google Cloud `n2-standard-8` VM (Intel Ice Lake, 8 vCPU, 31.3 GB RAM, Ubuntu 24.04.5 LTS; [CI Run #49959477225](https://github.com/KennethanCeyer/up/actions/runs/49959477225)) with warmup and median of at least 5 verified iterations across `upnote 0.2.0` (`-O3`), **Jupyter** (`jupyter_client 8.10.0`, `nbclient 0.11.0`, `nbconvert 7.18.0`, `ipykernel 7.4.0`), and **Marimo** (`0.26.1`):

<p align="center">
  <img src="./docs/assets/bench_dark.svg#gh-dark-mode-only" width="760" alt="upnote performance comparison" />
  <img src="./docs/assets/bench_light.svg#gh-light-mode-only" width="760" alt="upnote performance comparison" />
</p>

| Benchmark | `upnote` (`-O3`) | Jupyter | Marimo |
| --- | ---: | ---: | ---: |
| DAG Reactive Plan & Check (24 cells) | **2.1 ms** | 25.6 ms | 797 ms |
| Cold Cell Execution (3 cells) | **37.1 ms** | 1,459 ms | 683 ms |
| Warm Cache Hit (unchanged notebook) | **2.3 ms** | 8.4 ms (warm kernel) | 145 ms (warm `app.run()`) |
| 8-Cell Cascade (cold full / dirty) | **106 ms** (dirty) / **121 ms** (full) | 63.8 ms (warm) / 1,514 ms (cold) | 172 ms (warm) |
| 4-Way Parallel Compute Wave | **114 ms** (2.16x UpFlow speedup) | 129 ms (warm) / 1,590 ms (cold) | 247 ms (warm) |
| Export Standalone HTML (24 cells) | **3.0 ms** | 1,104 ms | 1,632 ms |
| Peak RSS Memory (CLI / Server) | **2.59 MB** / **3.17 MB** | 61.34 MB | 49.66 MB |

Full raw JSON, methodology, and reproduction commands live in [benchmarks/README.md](./benchmarks/README.md) and the live [Benchmarks](https://note.uplang.dev/benchmarks) page.

## Documentation

| Resource | Link |
| --- | --- |
| Live Website & Interactive Playground | [note.uplang.dev](https://note.uplang.dev) |
| Benchmarks & Reproduction Guide | [benchmarks/README.md](./benchmarks/README.md) |
| API Reference (100% Coverage) | [docs/REFERENCE.md](./docs/REFERENCE.md) |
| Ecosystem Packages | [up.data](https://github.com/KennethanCeyer/up.data), [up.plot](https://github.com/KennethanCeyer/up.plot), [up.image](https://github.com/KennethanCeyer/up.image), [up.audio](https://github.com/KennethanCeyer/up.audio), [up.ml](https://github.com/KennethanCeyer/up.ml) |

## License

Apache-2.0. See [LICENSE](./LICENSE).
