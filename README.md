<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="440" alt="upnote logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="440" alt="upnote logo" />
</p>

<p align="center">
  Reactive native notebooks for <a href="https://uplang.dev">up</a> with a web notebook studio, cell-by-cell console REPL, workspace file explorer, embedded console, password security, custom widgets, and <a href="https://upterm.uplang.dev">upterm</a> rich rendering.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/upnote/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/upnote/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="https://github.com/KennethanCeyer/upnote/releases"><img src="https://img.shields.io/github/v/release/KennethanCeyer/upnote?style=flat&label=release&labelColor=222222&color=555555" alt="Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/upnote?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://note.uplang.dev"><img src="https://img.shields.io/badge/docs-live-555555?style=flat&labelColor=222222" alt="Live Docs" /></a>
</p>

![upnote demo](./docs/assets/demo_dark.svg#gh-dark-mode-only)
![upnote demo](./docs/assets/demo_light.svg#gh-light-mode-only)

`upnote` provides a reactive notebook environment for the `up` ecosystem across both a web UI and an interactive console REPL. Author `.upnb` documents with markdown, controllable widgets, and syntax-highlighted `up` code cells; inspect rich visualizers for `up.plot`, `up.data`, `up.num`, `up.audio`, `up.image`, and `up.ml`; browse workspace files; run embedded console commands; and protect sessions with password or token authentication.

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

Create a notebook, run it with per-cell timing telemetry, inspect it in your terminal or `upterm`, or open the password-protected web workspace:

```bash
upnote init explore.upnb
upnote profile explore.upnb
upnote repl explore.upnb --cmd ":dag"
upnote serve explore.upnb --port 8888 --password "lab-secret"
```

## Capabilities

- **Web Studio and Cell-by-Cell Console REPL**: Edit, add, and execute cells interactively in the browser (`upnote serve`) or terminal (`upnote repl`) with syntax highlighting, workspace file explorer, and an embedded console drawer.
- **Password and Token Security**: Protect notebook execution, file browsing, and console endpoints with salted SHA-256 `--password` login cookies or `--token` bearer auth.
- **Ecosystem Visualizers and `upterm` Bridge**: First-class MIME visualizers for `up.plot`, `up.data`, `up.num`, `up.audio`, `up.image`, and `up.ml` in both web HTML and `upterm` `OSC 7770`/`7771`/`7772` bidirectional inline views.
- **Controllable and Custom Widgets**: Built-in sliders, dropdowns, toggles, and buttons plus `WidgetRegistry.defineWidget` for reusable custom controls.
- **6 Ecosystem Gallery Notebooks**: Runnable examples under `examples/01..06_*.upnb` covering plotting, DataFrames, tensors, audio synthesis, image filters, and ML convergence.

## Peer Comparison and Benchmarks

See [docs/COMPARISON.md](./docs/COMPARISON.md) for the feature comparison against Jupyter Notebook and Marimo plus the isolated Google Cloud `n2-standard-8` benchmark suite (`benchmarks/run_n2.sh`).

## Documentation

| Resource | Link |
| --- | --- |
| Live Website and Interactive Studio | [note.uplang.dev](https://note.uplang.dev) |
| User Guide | [docs/GUIDE.md](./docs/GUIDE.md) |
| Architecture and Extension Guide | [docs/EXTENSIONS.md](./docs/EXTENSIONS.md) |
| Peer Comparison and Benchmarks | [docs/COMPARISON.md](./docs/COMPARISON.md) |
| API Reference (100% Docstring Coverage) | [docs/REFERENCE.md](./docs/REFERENCE.md) |

## License

Apache-2.0. See [LICENSE](./LICENSE).
