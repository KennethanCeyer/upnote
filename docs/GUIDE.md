# upnote User Guide

`upnote` combines a parallel reactive `up` kernel with a browser notebook studio and terminal renderer. This guide walks through launching the studio, organizing workspace files, running reactive cells, inspecting ecosystem visualizers, extending the studio with third-party extensions, and exporting reports.

## 1. Launch the Browser Studio

`upnote` targets the standalone `up` v0.3.0 toolchain (pinned in `upkg.toml`). Install a prebuilt binary or build from source with `up` v0.3.0, then create a starter notebook or open one of the bundled gallery notebooks:

```bash
upnote init analysis.upnb
upnote serve examples/02_data_analytics.upnb --port 8888
```

Open `http://127.0.0.1:8888` in your browser. The Studio ships compiled inside the native `upnote` binary with self-hosted `Gilroy` typography and `UpLight` syntax highlighting.

### Studio Layout

- **Title and Menu Bar**: click the notebook title in the top bar to rename it inline (`POST /api/notebook/meta`), or open **File**, **Edit**, **View**, **Run**, **Kernel**, and **Extensions** menus for full keyboard-accessible control.
- **Icon-Only Action Bar**: flat, borderless icons for saving (`Ctrl+S`), inserting Code, Markdown, or Control cells, running the selected cell (`Shift+Enter`), running all DAG waves, re-running fresh without cache, and clearing outputs.
- **Workspace Explorer**: expand and collapse folders, click the **New Notebook** or **New Folder** icons (at the Explorer header or directly on any subfolder) to create `.upnb` notebooks and nested folders, click any `.upnb` or `.ipynb` file to switch notebooks, and inspect live SSE kernel stream events.
- **Focused Cell Canvas**: crisp elevated cell cards sit on a contrasting monochrome backdrop in both Light and Dark themes, with a left execution gutter showing a clickable Play button and monotonic execution count (`[1]`, `[2]`, `[ ]`, `[*]`, `[!]`), plus elapsed runtime (`42 ms`, `1.24 s`), wave index, and per-cell language selector.
- **Embedded Console**: run REPL commands (`:dag`, `:profile`, `:cells`, `:widget var val`, `:ls`) or evaluate quick `up` snippets at the bottom of the workspace.

### Securing Remote Sessions

Protect shared or remote studio sessions with a password or static bearer token:

```bash
upnote serve analysis.upnb --port 8888 --password "team-secret"
upnote serve analysis.upnb --port 8888 --token "ci-api-token"
```

## 2. Writing Reactive Cells and Idiomatic `up`

`upnote` parses top-level variable, function, and type receiver declarations across all cells and constructs an acyclic dependency graph (`DagPlan`). Independent cells in the same wave compile and run in parallel through `UpFlow`, while unchanged cells reuse SHA-256 cached outputs.

```up
func [float].mean() -> float {
    total = 0.0
    for v in it { total += v }
    return total / float(len(it))
}

revenues = [248.0, 210.5, 189.2, 165.0]
print("mean=", formatFloat(revenues.mean(), 1))
```

Press `Shift+Enter` inside any code cell to save, run that cell plus its reactive downstream dependents, and advance focus to the next cell. Press `Ctrl+Enter` to run in place.

## 3. Visualizing `up.data`, `up.num`, and `up.plot`

Code cells emit rich outputs with the `UPNOTE_MIME:<mime>:<payload>` protocol:

- **`up.data` (`application/vnd.up.table+json`, `application/vnd.up.data+json`)**: interactive monochrome DataFrame table with live row search, column sorting, inline magnitude bars for numeric columns, shape metadata, and CSV download.
- **`up.num` (`application/vnd.up.tensor+json`, `application/vnd.up.num+json`)**: interactive 2D matrix heatmap grid or 1D vector spectrum chart with automatic `min`, `max`, `mean`, and `L2` statistics.
- **`up.plot` (`application/vnd.up.plot+json`, `image/svg+xml`)**: theme-adaptive vector SVG charts (either pre-rendered `svg` or declarative `series` arrays) with one-click SVG download.

## 4. Profiling and Inspecting the DAG

Switch to the **Profile** tab in the studio (or run `upnote profile <file.upnb>` in the CLI) to view wall time, parallel speedup, compile versus native execution latency, peak RSS, allocation counts, and hotspot cells. Switch to the **DAG** tab to inspect concurrent wave swimlanes and symbol dependency edges.

## 5. Third-Party Extensions

Scaffold and manage custom syntax highlighters, output MIME widgets, and UI slot contributions (Menu, Toolbar, Cell Action, Sidebar, Status Bar) using the CLI and the **Extensions** tab:

```bash
upnote ext init acme-pack --name "Acme Analytics Pack"
upnote ext list
```

See [docs/EXTENSIONS.md](./EXTENSIONS.md) for the complete `window.UpNote.extensions` API reference and manifest specification.

## 6. Exporting and Jupyter Interop

Convert notebooks between `.upnb` and Jupyter `.ipynb`, or export self-contained HTML, Markdown, and `.up` scripts:

```bash
upnote export examples/02_data_analytics.upnb --to html -o report.html
upnote export examples/02_data_analytics.upnb --to md -o report.md
upnote export examples/02_data_analytics.upnb --to up -o pipeline.up
upnote export examples/02_data_analytics.upnb --to ipynb -o analytics.ipynb
upnote import analytics.ipynb -o roundtrip.upnb
```
