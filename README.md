<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="440" alt="upnote logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="440" alt="upnote logo" />
</p>

<p align="center">
  Reactive native notebooks for <a href="https://uplang.dev">up</a> with DAG cell scheduling, interactive widgets, rich charts, tables, media outputs, and <a href="https://upterm.uplang.dev">upterm</a> rendering.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/upnote/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/upnote/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="https://github.com/KennethanCeyer/upnote/releases"><img src="https://img.shields.io/github/v/release/KennethanCeyer/upnote?style=flat&label=release&labelColor=222222&color=555555" alt="Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/upnote?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://note.uplang.dev"><img src="https://img.shields.io/badge/docs-live-555555?style=flat&labelColor=222222" alt="Live Docs" /></a>
</p>

![upnote demo](./docs/assets/demo_dark.svg#gh-dark-mode-only)
![upnote demo](./docs/assets/demo_light.svg#gh-light-mode-only)

`upnote` brings reactive notebook exploration to the `up` ecosystem. Author `.upnb` documents with markdown, interactive controls (`slider`, `select`, `checkbox`, `text`), and native `up` code cells. `upnote` analyzes cell dependencies into topological waves, executes code natively with millisecond timing telemetry, captures rich MIME outputs (SVG, PNG, HTML, audio, video, `up.data` tables, `up.plot` charts), and exports cleanly to HTML, Markdown, runnable `.up` scripts, or Jupyter `.ipynb`.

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

Create a starter notebook, execute it reactively, inspect outputs in your terminal, and export a standalone HTML report:

```bash
upnote init explore.upnb
upnote run explore.upnb --save
upnote render explore.upnb
upnote export explore.upnb --to html -o explore.html
```

Or launch the built-in local HTTP notebook server:

```bash
upnote serve explore.upnb --port 8888
```

## Key Features

- **Reactive Dependency DAG**: Automatic symbol extraction, cycle detection (`upnote check`), parallel wave planning, and minimal downstream re-execution when a control changes.
- **Interactive Controls**: Bind `slider`, `select`, `checkbox`, and `text` widgets directly to typed `up` variables injected into downstream cells.
- **Rich Multimedia & Ecosystem Outputs**: First-class `UPNOTE_MIME:` capture for `image/svg+xml`, `image/png`, `text/html`, `audio/wav`, `video/mp4`, `application/vnd.up.table+json` (`up.data`), and `application/vnd.up.plot+json` (`up.plot`).
- **Multi-Format Export**: Export any `.upnb` notebook to interactive Light/Dark HTML, GitHub-Flavored Markdown, standalone `.up` source, or Jupyter `nbformat` v4 `.ipynb`.

## Performance

<p align="center">
  <img src="./docs/assets/bench_dark.svg#gh-dark-mode-only" width="760" alt="upnote performance comparison" />
  <img src="./docs/assets/bench_light.svg#gh-light-mode-only" width="760" alt="upnote performance comparison" />
</p>

## Documentation

| Resource | Link |
| --- | --- |
| Live Website & Interactive Playground | [note.uplang.dev](https://note.uplang.dev) |
| Sample Notebook | [examples/signal_explorer.upnb](./examples/signal_explorer.upnb) |
| API Reference (100% Coverage) | [docs/REFERENCE.md](./docs/REFERENCE.md) |
| DataFrames & Plotting | [up.data](https://github.com/KennethanCeyer/up.data) &middot; [up.plot](https://github.com/KennethanCeyer/up.plot) |

## License

Apache-2.0. See [LICENSE](./LICENSE).
