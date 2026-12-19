<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="440" alt="upnote logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="440" alt="upnote logo" />
</p>

<p align="center">
  Reactive notebooks for <a href="https://uplang.dev">up</a> with a browser studio, parallel DAG wave execution, interactive controls, ecosystem visualizers, third-party extensions, and <a href="https://upterm.uplang.dev">upterm</a> terminal rendering.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/upnote/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/upnote/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="https://github.com/KennethanCeyer/upnote/releases"><img src="https://img.shields.io/github/v/release/KennethanCeyer/upnote?style=flat&label=release&labelColor=222222&color=555555" alt="Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/upnote?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://note.uplang.dev"><img src="https://img.shields.io/badge/docs-live-555555?style=flat&labelColor=222222" alt="Live Docs" /></a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/studio_analytics_dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/studio_analytics_light.png">
    <img src="./docs/assets/studio_analytics_light.png" alt="upnote Browser Studio running Regional Revenue Analytics" width="880">
  </picture>
</p>

`upnote` pairs a reactive `up` kernel with a self-contained browser studio. Start a local server with `upnote serve`, open the studio in your browser, manage workspace folders and `.upnb` notebooks in the Explorer, rename notebooks inline, and run code cells with monotonic execution indices (`[1]`, `[2]`, `[*]`) and per-cell latency readouts. Independent cells in the same DAG wave run in parallel through `UpFlow`, unchanged cells resolve from SHA-256 content caches, and `up.data`, `up.num`, `up.plot`, and third-party extension widgets render inline.

## Install

### macOS and Linux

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

Run a notebook from your terminal or launch the browser studio on port 8888:

![upnote CLI demo](./docs/assets/demo_dark.svg#gh-dark-mode-only)
![upnote CLI demo](./docs/assets/demo_light.svg#gh-light-mode-only)

```bash
upnote init explore.upnb
upnote serve examples/02_data_analytics.upnb --port 8888
```

Open `http://127.0.0.1:8888` in your browser. Click any cell's gutter play button or press `Shift+Enter` to run it and its reactive downstream cells, create folders and notebooks from the Explorer header, or use the top Menu Bar (`File`, `Edit`, `View`, `Run`, `Kernel`, `Extensions`) and icon-only toolbar.

Write idiomatic reactive `up` cells with receiver extensions and emit rich ecosystem visualizers:

```up
func [float].mean() -> float {
    total = 0.0
    for v in it { total += v }
    return total / float(len(it))
}

revenues = [248.0, 210.5, 189.2, 165.0]
print("mean=", formatFloat(revenues.mean(), 1))
```

Protect remote or shared sessions with a password or static bearer token:

```bash
upnote serve explore.upnb --port 8888 --password "team-secret"
```

## Browser Notebook Studio

The studio served by `upnote serve` compiles from `.up` to JavaScript via `uptrans` and ships embedded inside the executable with self-hosted `Gilroy` typography, `UpLight` syntax highlighting, and clear canvas-to-cell contrast in both Light and Dark themes.

### Tensor and Matrix Lab (`up.num`)

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/studio_tensor_dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/studio_tensor_light.png">
    <img src="./docs/assets/studio_tensor_light.png" alt="upnote Browser Studio running Tensor and Matrix Lab" width="880">
  </picture>
</p>

In [examples/03_tensor_lab.upnb](./examples/03_tensor_lab.upnb), `up.num` payloads (`application/vnd.up.tensor+json` and `application/vnd.up.num+json`) render as interactive monochrome matrix heatmaps and 1D singular value spectra with automatic `min`, `max`, `mean`, and `L2` statistics.

### Neural Training Monitor (`up.ml` and `up.plot`)

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/studio_ml_dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/studio_ml_light.png">
    <img src="./docs/assets/studio_ml_light.png" alt="upnote Browser Studio running Neural Training Monitor" width="880">
  </picture>
</p>

In [examples/06_ml_training.upnb](./examples/06_ml_training.upnb), reactive learning rate and optimizer controls drive parallel convergence curves and sortable `up.data` epoch tables with one-click SVG and CSV export.

### Profiling and Parallel DAG Waves

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/studio_profile_dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/studio_profile_light.png">
    <img src="./docs/assets/studio_profile_light.png" alt="upnote Browser Studio Profiler Tab" width="880">
  </picture>
</p>

Switch to the **Profile** or **DAG** view to inspect compile time versus execution time, peak RSS memory, allocation counts, cache hits, and concurrent wave swimlanes.

## Third-Party Extensions

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/studio_extensions_dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/studio_extensions_light.png">
    <img src="./docs/assets/studio_extensions_light.png" alt="upnote Browser Studio Extensions Manager" width="880">
  </picture>
</p>

`upnote` supports third-party extensions discovered automatically from `.upnote/extensions/<id>/extension.json` through the `window.UpNote.extensions` SDK across three extension points:

1. **Syntax Highlighters**: register custom language tokenizers mapped directly to `UpLight` semantic tokens (`registerSyntaxHighlighter`).
2. **Output Widgets and MIME Renderers**: render any custom `UPNOTE_MIME:<mime>:<payload>` output with priority override (`registerMimeRenderer`).
3. **UI Contributions**: add entries to the Extensions menu, icon-only toolbar, per-cell action bar, left sidebar panels, and bottom status bar (`registerMenuItem`, `registerToolbarAction`, `registerCellAction`, `registerSidebarPanel`, `registerStatusBarItem`).

Scaffold a working extension in seconds:

```bash
upnote ext init acme-metrics --name "Acme Metrics Pack"
upnote ext list
```

See [docs/EXTENSIONS.md](./docs/EXTENSIONS.md) and the bundled reference extension in [examples/extensions/metrics-pack](./examples/extensions/metrics-pack/index.js) for full API documentation.

## Example Notebooks

| Notebook | Focus | Highlights |
| --- | --- | --- |
| [01_signal_explorer.upnb](./examples/01_signal_explorer.upnb) | `up.plot` | Damped harmonic curve, receiver statistics, slider and select controls |
| [02_data_analytics.upnb](./examples/02_data_analytics.upnb) | `up.data` | Regional revenue filtering, receiver aggregations, sortable table and bar chart |
| [03_tensor_lab.upnb](./examples/03_tensor_lab.upnb) | `up.num` | 4x4 covariance matrix heatmap, singular value spectrum, Frobenius norm |
| [04_audio_synth.upnb](./examples/04_audio_synth.upnb) | `up.audio` | RIFF/WAV synthesis, inline audio playback, waveform preview |
| [05_image_pipeline.upnb](./examples/05_image_pipeline.upnb) | `up.image` | Procedural RGBA8 PNG encoder, palette selector, inline raster preview |
| [06_ml_training.upnb](./examples/06_ml_training.upnb) | `up.ml` | Learning rate and optimizer controls, convergence curve, epoch metrics table |

Convert between `.upnb` and Jupyter `.ipynb`, or export standalone HTML, Markdown, and `.up` scripts:

```bash
upnote export examples/06_ml_training.upnb --to html -o training.html
upnote export examples/06_ml_training.upnb --to ipynb -o training.ipynb
upnote import training.ipynb -o roundtrip.upnb
```

## Benchmarks

Measured on an isolated Google Cloud `n2-standard-8` VM (Intel Ice Lake, 8 vCPU, 31.3 GB RAM, Ubuntu 24.04.5 LTS; [CI Run #50096823291](https://github.com/KennethanCeyer/up/actions/runs/50096823291)) using warmup and median of at least 5 verified runs across `upnote 0.2.0` (`-O3`, `up 0.3.0`), **Jupyter** (`jupyter_client 8.10.0`, `nbclient 0.11.0`, `nbconvert 7.18.0`, `ipykernel 7.4.0`), and **Marimo** (`0.26.1`):

<p align="center">
  <img src="./docs/assets/bench_dark.svg#gh-dark-mode-only" width="880" alt="upnote performance comparison" />
  <img src="./docs/assets/bench_light.svg#gh-light-mode-only" width="880" alt="upnote performance comparison" />
</p>

| Benchmark | `upnote` (`-O3`) | Jupyter | Marimo |
| --- | ---: | ---: | ---: |
| DAG reactive plan and check (24 cells) | **1.8 ms** | 24.8 ms | 725 ms |
| Cold cell execution (3 cells) | **35.5 ms** | 1,400 ms | 635 ms |
| Warm cache hit (server / CLI) | **0.3 ms** / **1.5 ms** | 7.2 ms (warm kernel) | 143 ms (warm `app.run()`) |
| Warm dirty cell execution (live server/kernel) | **1.7 ms** | 7.2 ms (warm ZMQ) | 143 ms (warm `app.run()`) |
| 8 cell dependency cascade (dirty / full) | **5.9 ms** / **117 ms** | 56.8 ms (warm) / 1,450 ms (cold) | 170 ms (warm) |
| 4 way parallel compute wave | **109 ms** (2.13x UpFlow speedup) | 120 ms (warm) / 1,524 ms (cold) | 240 ms (warm) |
| Export standalone HTML (24 cells) | **3.6 ms** | 1,030 ms | 1,513 ms |
| Export Jupyter `.ipynb` (24 cells) | **1.9 ms** | — | — |
| Peak RSS memory (CLI / server / dirty cascade) | **2.85 MB** / **3.50 MB** / **3.30 MB** | 61.15 MB | 49.67 MB |

Full raw JSON, methodology, and reproduction commands live in [benchmarks/README.md](./benchmarks/README.md) and the live [Benchmarks](https://note.uplang.dev/benchmarks) page.

## Documentation

| Resource | Link |
| --- | --- |
| Live Website and Playground | [note.uplang.dev](https://note.uplang.dev) |
| Browser Studio and CLI User Guide | [docs/GUIDE.md](./docs/GUIDE.md) |
| Third-Party Extension Guide | [docs/EXTENSIONS.md](./docs/EXTENSIONS.md) |
| Benchmarks and Reproduction | [benchmarks/README.md](./benchmarks/README.md) |
| API Reference (100% Coverage) | [docs/REFERENCE.md](./docs/REFERENCE.md) |

## License

Apache-2.0. See [LICENSE](./LICENSE).
