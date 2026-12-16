# User Guide

This guide introduces `upnote` for data scientists and systems engineers who want reactive cell-by-cell notebooks in both a web UI and an interactive console.

## Two Interfaces, One Reactive Engine

`upnote` runs the same `.upnb` reactive DAG across 2 interactive interfaces:

1. **Web Notebook Studio (`upnote serve`)**: Launches a local HTTP server with a workspace file explorer sidebar, cell-by-cell code and markdown editors, live syntax highlighting, controllable widgets, rich visualizers for `up.plot`, `up.data`, `up.num`, `up.audio`, `up.image`, and `up.ml`, an embedded console drawer, and optional password/token authentication.
2. **Interactive Console REPL (`upnote repl` and `upnote render`)**: Provides cell-by-cell execution (`:add`, `:md`, `:runall`, `:widget`, `:ls`, `:dag`, `:sh`, `:save`) directly in your terminal. When opened inside `upterm`, `upnote` emits `OSC 7770` rich outputs and `OSC 7771` interactive controls while listening for `OSC 7772` user events so sliders and charts stay interactive inside the terminal pane.

## Password and Token Security

Protect local or remote notebook sessions with a salted SHA-256 password or static API bearer token:

```bash
upnote serve examples/01_signal_explorer.upnb --port 8888 --password "my-lab-secret"
```

When `--password` (or `UPNOTE_PASSWORD`) is set:

- Opening `/` presents a clean flat lock screen until the password is verified via `POST /api/login`.
- Every API endpoint (`/api/notebook`, `/api/run`, `/api/cell/*`, `/api/files*`, `/api/console`) enforces `401 Unauthorized` unless a valid `HttpOnly` `upnote_session` cookie or `Authorization: Bearer <token>` header is presented.
- Workspace file explorer routes validate every path against directory traversal (`..`, absolute prefixes).

## Exploring the 6 Ecosystem Gallery Notebooks

| Notebook | Ecosystem Library | What It Demonstrates |
| --- | --- | --- |
| [01_signal_explorer.upnb](../examples/01_signal_explorer.upnb) | `up.plot` | Interactive frequency and damping sliders driving harmonic waveform plots |
| [02_data_analytics.upnb](../examples/02_data_analytics.upnb) | `up.data` | Revenue threshold slider emitting structured `application/vnd.up.table+json` tables |
| [03_tensor_lab.upnb](../examples/03_tensor_lab.upnb) | `up.num` | Matrix scale slider inspecting 4x4 covariance tensor metadata and trace |
| [04_audio_synth.upnb](../examples/04_audio_synth.upnb) | `up.audio` | Pitch and oscillator controls emitting `application/vnd.up.audio+json` previews |
| [05_image_pipeline.upnb](../examples/05_image_pipeline.upnb) | `up.image` | Gaussian blur sigma slider emitting `application/vnd.up.image+json` inspection cards |
| [06_ml_training.upnb](../examples/06_ml_training.upnb) | `up.ml` | Learning rate slider tracking epoch convergence loss and accuracy |

Run any gallery notebook with timing telemetry:

```bash
upnote profile examples/06_ml_training.upnb
```
