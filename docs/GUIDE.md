# User Guide

This guide walks through the `upnote` browser studio, reactive DAG cell execution, interactive controls, per-cell profiling, and terminal integration.

## Launching the Browser Studio

Start a local server for any `.upnb` notebook:

```bash
upnote serve examples/02_data_analytics.upnb --port 8888
```

Open `http://127.0.0.1:8888` in your browser. The studio interface is organized into 4 regions:

1. **Top bar**: Switches between the **Notebook**, **Profile**, and **DAG** views, adds Code, Markdown, or Control cells, runs all waves (cached or fresh), exports standalone HTML or Jupyter `.ipynb`, and toggles Light and Dark themes.
2. **Workspace sidebar**: Lists files in the working directory and streams live kernel execution events over Server-Sent Events (`/api/events`).
3. **Notebook canvas**: Displays rendered Markdown cells, interactive widget controls, and `UpLight` syntax-highlighted `up` code cells with line numbers. Click any code cell to edit in place and press `Shift+Enter` to run that cell and its downstream dependents.
4. **Embedded console**: Runs interactive REPL commands (`:dag`, `:profile`, `:cells`, `:widget var val`, `:ls`, `:help`) or evaluates `up` expressions against the active notebook.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/studio_analytics_dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./assets/studio_analytics_light.png">
    <img src="./assets/studio_analytics_light.png" alt="upnote Browser Studio Data Analytics Interface" width="840">
  </picture>
</p>

## Writing Reactive Cells with Up Receivers

`upnote` analyzes top-level variable assignments, functions, classes, and type receiver extensions (`func [float].mean() -> float`) to build a dependency graph automatically:

```up
func [float].sumAll() -> float {
    total = 0.0
    for v in it { total += v }
    return total
}

func [float].mean() -> float {
    if len(it) == 0 { return 0.0 }
    return it.sumAll() / float(len(it))
}
```

When a downstream cell invokes `revenues.mean()`, the DAG planner automatically connects it to the cell that defined `mean`, executes independent sibling cells concurrently via `UpFlow`, and skips unchanged cells through SHA-256 content-hash caching.

## Machine Learning Training and Profiling

Launch the neural training example to tune hyperparameters interactively:

```bash
upnote serve examples/06_ml_training.upnb --port 8888
```

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/studio_ml_dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./assets/studio_ml_light.png">
    <img src="./assets/studio_ml_light.png" alt="upnote Browser Studio Neural Training Monitor" width="840">
  </picture>
</p>

Open the **Profile** tab to compare compile latency, native execution time, CPU time, peak RSS memory, and allocation counts for every cell:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/studio_profile_dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./assets/studio_profile_light.png">
    <img src="./assets/studio_profile_light.png" alt="upnote Browser Studio Profiler View" width="840">
  </picture>
</p>

## Password and Token Security

Protect local or shared sessions with a salted SHA-256 password or static bearer token:

```bash
upnote serve examples/06_ml_training.upnb --port 8888 --password "my-lab-secret"
```

When `--password` (or `UPNOTE_PASSWORD`) is set:

- Opening `/` presents a lock screen until the password is verified through `POST /api/login`.
- Every API route (`/api/notebook`, `/api/run`, `/api/cell/*`, `/api/files*`, `/api/console`) requires a valid `HttpOnly` `upnote_session` cookie or `Authorization: Bearer <token>` header.
- Workspace file explorer endpoints validate paths against directory traversal.

## Terminal and upterm Integration

Run or inspect notebooks directly in the terminal when working over SSH or inside `upterm`:

```bash
upnote run examples/06_ml_training.upnb --render --profile
upnote repl examples/02_data_analytics.upnb
```

Inside `upterm`, `upnote` emits `OSC 7770` rich outputs and `OSC 7771` interactive controls while listening for `OSC 7772` user events. Outside `upterm`, `upnote` falls back automatically to Kitty Graphics, iTerm2 `OSC 1337`, Sixel, or Unicode Braille charts and aligned tables.
