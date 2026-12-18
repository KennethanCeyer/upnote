# upnote API Reference

Complete API reference for `upnote` covering 225 exported symbols across 16 modules.

## Modules

| Module | Source | Symbols | Description |
| --- | --- | ---: | --- |
| [CLI Entry Point](#main) | `src/main.up` | 1 | Native binary entry point forwarding OS arguments to runCli. |
| [Notebook Document Model](#model) | `src/model.up` | 43 | Notebook, Cell, CellOutput MIME records, interactive WidgetSpec controls, and .upnb/.ipynb codecs. |
| [Reactive Dependency DAG](#dag) | `src/dag.up` | 17 | Symbol extraction, cycle detection, Kahn parallel wave scheduling, and downstream invalidation. |
| [Native up Kernel](#kernel) | `src/kernel.up` | 39 | Cell evaluation with widget injection, session prelude accumulation, rich UPNOTE_MIME capture, and timing profiler. |
| [Execution Profiler & Timeline](#profiler) | `src/profiler.up` | 11 | Per-cell wall, compile, exec, CPU, peak RSS, and allocation telemetry with parallel speedup analysis and Gantt timelines. |
| [Terminal & upterm Visualizers](#terminal) | `src/terminal.up` | 14 | Inline Kitty, iTerm2/OSC 1337, Sixel, upterm OSC 7770/7771, Unicode Braille charts, audio waveforms, and box-drawing tables. |
| [Notebook Exporters](#export) | `src/export.up` | 5 | Standalone Light/Dark HTML with profiling panel, GitHub Markdown, runnable .up scripts, and upterm/terminal rendering. |
| [Live Webview Assets (uptrans)](#webui_assets) | `src/webui_assets.up` | 4 | Embedded JavaScript and CSS assets compiled from webui/src/app.up via uptrans for self-contained live notebook serving. |
| [Security & Authentication](#auth) | `src/auth.up` | 10 | Salted SHA-256 password verification, session cookies, and static bearer tokens. |
| [Workspace File Explorer](#files) | `src/files.up` | 14 | Path-traversal-safe directory listing, folder and notebook creation, renaming, deletion, and file persistence for notebook workspaces. |
| [Third-Party Extension Host](#extensions) | `src/extensions.up` | 14 | Workspace extension discovery, manifest validation, static asset serving, and CLI scaffolding. |
| [Controllable & Custom Widgets](#widgets) | `src/widgets.up` | 17 | Widget builders, custom HTML widget registration, and upterm OSC 7771/7772 bidirectional events. |
| [Ecosystem Visualizers & Syntax Highlighting](#visualizers) | `src/visualizers.up` | 9 | Rich HTML and upterm OSC 7770 visualizers for up.plot, up.data, up.num, up.audio, up.image, and up.ml plus up syntax highlighters. |
| [Interactive Console REPL](#repl) | `src/repl.up` | 4 | Cell-by-cell console REPL, embedded command execution, and reactive upterm event handling. |
| [Interactive HTTP Server](#server) | `src/server.up` | 20 | Authenticated local web notebook workspace with file explorer, cell CRUD, embedded console, and REST API. |
| [CLI Commands](#cli) | `src/cli.up` | 3 | Subcommands for init, run, profile, repl, render, export, check, serve, and version. |

<a id="main"></a>
## CLI Entry Point

Native binary entry point forwarding OS arguments to runCli.

### `main`

```up
func main() -> nil
```

Executable main entry point forwarding OS arguments to runCli.

<a id="model"></a>
## Notebook Document Model

Notebook, Cell, CellOutput MIME records, interactive WidgetSpec controls, and .upnb/.ipynb codecs.

### `str.jsonEscape`

```up
func str.jsonEscape() -> str
```

Escape this string for safe JSON serialization via a type receiver extension.

Returns: JSON-escaped inner text.

### `str.htmlEscape`

```up
func str.htmlEscape() -> str
```

Escape HTML special characters for safe DOM injection via a type receiver extension.

Returns: HTML-escaped text.

### `str.sliceBytes`

```up
func str.sliceBytes(off: int, n: int) -> str
```

Extract an owned byte slice from this string using zero-copy readN.

Parameters:
- `off`: Start byte offset.
- `n`: Byte count.

Returns: Owned substring.

### `int.isIdentStart`

```up
func int.isIdentStart() -> bool
```

Check whether this ASCII byte can start an up identifier.

Returns: True for [A-Za-z_].

### `int.isIdentChar`

```up
func int.isIdentChar() -> bool
```

Check whether this ASCII byte can continue an up identifier.

Returns: True for [A-Za-z0-9_].

### `str.isUpKeyword`

```up
func str.isUpKeyword() -> bool
```

Check whether this identifier token is a reserved up language keyword.

Returns: True when reserved keyword.

### `noteJsonEscape`

```up
func noteJsonEscape(s: str) -> str
```

Escape a string for safe JSON serialization.

Parameters:
- `s`: Raw text string.

Returns: JSON-escaped inner text.

### `CellOutput`

```up
class CellOutput
```

Rich MIME output attached to an executed notebook cell.

Fields:
- `mime: str`
- `data: str`

### `CellOutput.init`

```up
func CellOutput.init(mime: str, data: str) -> CellOutput
```

Create a CellOutput payload.

Parameters:
- `mime`: MIME type (for example "text/plain", "image/svg+xml", "image/png", "image/webp", "application/vnd.up.table+json", "application/vnd.up.plot+json", "audio/wav", "audio/ogg", "video/mp4", "video/webm").
- `data`: Output content (plain text, HTML, SVG, JSON, base64 payload, or data URL).

### `WidgetSpec`

```up
class WidgetSpec
```

Interactive widget control bound to a reactive notebook variable.

Fields:
- `varName: str`
- `kind: str`
- `label: str`
- `value: str`
- `minVal: float`
- `maxVal: float`
- `step: float`
- `options: List<str>`

### `WidgetSpec.init`

```up
func WidgetSpec.init(varName: str, kind: str, label: str, value: str, minVal: float, maxVal: float, step: float, options: List<str>) -> WidgetSpec
```

Create a WidgetSpec control binding.

Parameters:
- `varName`: Bound up variable identifier injected into downstream cells.
- `kind`: Widget kind ("slider", "range", "select", "checkbox", "text", or "button").
- `label`: Human-readable UI label.
- `value`: Current serialized value (for range use "lo..hi"; for button use click count integer string).
- `minVal`: Numeric minimum (for slider/range).
- `maxVal`: Numeric maximum (for slider/range).
- `step`: Numeric step increment (for slider/range).
- `options`: Choice values (for select).

### `Cell`

```up
class Cell
```

Individual notebook cell (code, markdown, or interactive control) with per-cell profiling telemetry.

Fields:
- `id: str`
- `kind: str`
- `language: str`
- `source: str`
- `execCount: int`
- `durationMs: int`
- `wallUs: int`
- `compileUs: int`
- `execUs: int`
- `cpuUs: int`
- `peakRssBytes: int`
- `allocCount: int`
- `waveIndex: int`
- `cacheHit: bool`
- `contentHash: str`
- `status: str`
- `outputs: List<CellOutput>`
- `widget: WidgetSpec`
- `hasWidget: bool`

### `Cell.init`

```up
func Cell.init(id: str, kind: str, source: str) -> Cell
```

Construct a notebook Cell.

Parameters:
- `id`: Stable cell identifier (for example "c1").
- `kind`: Cell kind: "code", "markdown", or "control".
- `source`: Cell body source text.

### `Cell.withWidget`

```up
func Cell.withWidget(spec: WidgetSpec) -> Cell
```

Attach an interactive widget specification to this cell.

Parameters:
- `spec`: WidgetSpec control descriptor.

Returns: This Cell for chaining.

### `Cell.addOutput`

```up
func Cell.addOutput(mime: str, data: str) -> Cell
```

Append a MIME output payload to this cell.

Parameters:
- `mime`: MIME type string.
- `data`: Output payload text.

Returns: This Cell for chaining.

### `Cell.invalidateCache`

```up
func Cell.invalidateCache() -> Cell
```

Clear cached execution state and reset profiling counters on this cell.

Returns: This Cell for chaining.

### `Notebook`

```up
class Notebook
```

Reactive notebook document containing metadata, ordered cells, and execution profile state.

Fields:
- `title: str`
- `author: str`
- `language: str`
- `execSeq: int`
- `cells: List<Cell>`

### `Notebook.init`

```up
func Notebook.init(title: str, author: str) -> Notebook
```

Construct a Notebook document.

Parameters:
- `title`: Notebook title.
- `author`: Author label.

### `Notebook.nextExecCount`

```up
func Notebook.nextExecCount() -> int
```

Advance and return the session-wide monotonic cell execution index.

Returns: Next 1-based execution count integer.

### `Notebook.clearOutputs`

```up
func Notebook.clearOutputs() -> nil
```

Clear outputs, reset execution counters, and invalidate cache hashes across all cells.

### `Notebook.addCell`

```up
func Notebook.addCell(cell: Cell) -> Notebook
```

Append a cell to the notebook.

Parameters:
- `cell`: Cell instance to append.

Returns: This Notebook for chaining.

### `Notebook.insertCell`

```up
func Notebook.insertCell(index: int, cell: Cell) -> Notebook
```

Insert a cell at a zero-based position (clamped to valid bounds).

Parameters:
- `index`: Target insertion index.
- `cell`: Cell instance to insert.

Returns: This Notebook for chaining.

### `Notebook.removeCell`

```up
func Notebook.removeCell(id: str) -> bool
```

Remove a cell by its ID.

Parameters:
- `id`: Cell identifier to remove.

Returns: True if a cell was removed.

### `Notebook.moveCell`

```up
func Notebook.moveCell(id: str, targetIdx: int) -> bool
```

Move an existing cell to a new zero-based index.

Parameters:
- `id`: Cell identifier to move.
- `targetIdx`: Destination zero-based index.

Returns: True if the cell was found and repositioned.

### `Notebook.updateCellSource`

```up
func Notebook.updateCellSource(id: str, newSource: str) -> bool
```

Update the source text of a cell by ID and mark its cache stale.

Parameters:
- `id`: Target cell identifier.
- `newSource`: New cell source body.

Returns: True if the cell was found and updated.

### `Notebook.nextCellId`

```up
func Notebook.nextCellId() -> str
```

Generate a unique cell ID not currently present in the notebook.

Returns: Fresh cell identifier such as "c4".

### `Notebook.findCell`

```up
func Notebook.findCell(id: str) -> int
```

Find the index of a cell by ID, or -1 if absent.

Parameters:
- `id`: Cell identifier.

Returns: Zero-based index or -1.

### `Notebook.findWidgetCell`

```up
func Notebook.findWidgetCell(varName: str) -> int
```

Find the index of the cell owning a named widget, or -1 if absent.

Parameters:
- `varName`: Bound widget variable name.

Returns: Zero-based cell index or -1.

### `Notebook.setWidgetValue`

```up
func Notebook.setWidgetValue(varName: str, newValue: str) -> bool
```

Update the current value of a named widget control across the notebook.

Parameters:
- `varName`: Bound widget variable name.
- `newValue`: New serialized value string (or "click" for button widgets to increment).

Returns: True if a matching widget was found and updated.

### `Notebook.toUpnbJson`

```up
func Notebook.toUpnbJson() -> str
```

Serialize the notebook into the native .upnb JSON format with full profiling telemetry.

Returns: JSON string representing the full notebook document.

### `Notebook.toIpynbJson`

```up
func Notebook.toIpynbJson() -> str
```

Export the notebook as a Jupyter nbformat v4.5 (.ipynb) JSON document preserving widgets, MIME outputs, and profiling metadata.

Returns: Valid .ipynb JSON string.

### `joinJsonLines`

```up
func joinJsonLines(val: Json) -> str
```

Extract a joined source string from a JSON field that may be either a string or an array of lines.

Parameters:
- `val`: Parsed JSON value for cell source or stream text.

Returns: Joined text string.

### `parseWidgetJson`

```up
func parseWidgetJson(jw: Json) -> WidgetSpec
```

Parse a widget specification object from JSON.

Parameters:
- `jw`: JSON object describing a WidgetSpec.

Returns: Parsed WidgetSpec.

### `parseUpnbJson`

```up
func parseUpnbJson(text: str) -> Notebook
```

Parse a native .upnb JSON string into a Notebook instance.

Parameters:
- `text`: Raw .upnb JSON text.

Returns: Parsed Notebook document.

### `recoverUpnbJson`

```up
func recoverUpnbJson(text: str) -> Notebook
```

Recover a Notebook from a potentially corrupted or partially damaged .upnb JSON string. Attempts strict parsing first, then tries extracting the outermost JSON object envelope, and falls back to a safe diagnostic notebook instead of crashing on unparseable content.

Parameters:
- `text`: Raw .upnb file text (possibly truncated or wrapped with trailing bytes).

Returns: Parsed or safely recovered Notebook document.

### `parseIpynbJson`

```up
func parseIpynbJson(text: str) -> Notebook
```

Import a Jupyter nbformat v4 (.ipynb) JSON document into a native Notebook instance.

Parameters:
- `text`: Raw .ipynb JSON text.

Returns: Converted Notebook document preserving cells, widgets, and rich MIME outputs.

### `readNotebook`

```up
func readNotebook(path: str) -> Notebook
```

Read a .upnb (or .ipynb) notebook file from disk.

Parameters:
- `path`: Path to a .upnb or .ipynb file.

Returns: Parsed Notebook document.

### `readNotebookRecover`

```up
func readNotebookRecover(path: str) -> Notebook
```

Read a .upnb or .ipynb file from disk with automatic corruption recovery for damaged .upnb documents.

Parameters:
- `path`: Path to a .upnb or .ipynb file.

Returns: Parsed or recovered Notebook document.

### `writeNotebook`

```up
func writeNotebook(path: str, nb: Notebook) -> nil
```

Write a Notebook document to a .upnb file on disk.

Parameters:
- `path`: Destination .upnb file path.
- `nb`: Notebook to save.

### `Cell.isExecutable`

```up
func Cell.isExecutable() -> bool
```

Check whether this Cell executes native up code.

Returns: True when cell kind is "code".

### `Cell.isReactiveControl`

```up
func Cell.isReactiveControl() -> bool
```

Check whether this Cell exposes a reactive widget control.

Returns: True when cell is a bound widget control.

### `[Cell].findIndexById`

```up
func [Cell].findIndexById(id: str) -> int
```

Find the index of a Cell matching the given identifier within a Cell list.

Parameters:
- `id`: Target cell identifier.

Returns: Zero-based index or -1 when absent.

### `createStarterNotebook`

```up
func createStarterNotebook(title: str) -> Notebook
```

Create a starter interactive notebook showcasing markdown, reactive slider controls, and parallel live code waves.

Parameters:
- `title`: Notebook title.

Returns: Ready-to-run Notebook instance.

<a id="dag"></a>
## Reactive Dependency DAG

Symbol extraction, cycle detection, Kahn parallel wave scheduling, and downstream invalidation.

### `dagIsIdentStart`

```up
func dagIsIdentStart(b: int) -> bool
```

Check whether an ASCII byte can start an identifier.

Parameters:
- `b`: Byte code.

Returns: True for [A-Za-z_].

### `dagIsIdentChar`

```up
func dagIsIdentChar(b: int) -> bool
```

Check whether an ASCII byte can continue an identifier.

Parameters:
- `b`: Byte code.

Returns: True for [A-Za-z0-9_].

### `dagSubstr`

```up
func dagSubstr(s: str, off: int, n: int) -> str
```

Extract an owned substring using zero-copy readN into a StrBuf.

Parameters:
- `s`: Source string.
- `off`: Start byte offset.
- `n`: Byte count.

Returns: Owned substring.

### `dagExtractDeclAfter`

```up
func dagExtractDeclAfter(line: str, prefix: str) -> str
```

Extract the declared symbol name following a keyword prefix, supporting type receiver extensions such as "func [float].mean()".

Parameters:
- `line`: Trimmed source line.
- `prefix`: Keyword prefix including trailing space.

Returns: Declared identifier or receiver method name, or empty string if absent.

### `Cell.definedSymbols`

```up
func Cell.definedSymbols() -> List<str>
```

Extract top-level assigned variable, function, type, and widget names defined by this Cell.

Returns: List of defined symbol names.

### `extractCellDefs`

```up
func extractCellDefs(cell: Cell) -> List<str>
```

Extract top-level assigned variable, function, type, and widget names defined by a cell.

Parameters:
- `cell`: Notebook Cell to inspect.

Returns: List of defined symbol names.

### `extractIdentifiers`

```up
func extractIdentifiers(src: str) -> List<str>
```

Extract all identifier tokens appearing in a code cell, skipping string literals and comments.

Parameters:
- `src`: Source code text.

Returns: Unique list of identifier tokens.

### `DagPlan`

```up
class DagPlan
```

Reactive DAG execution plan grouping cells into parallel topological waves.

Fields:
- `hasCycle: bool`
- `order: List<int>`
- `waves: List<List<int>>`
- `deps: List<List<int>>`
- `defs: List<List<str>>`

### `DagPlan.init`

```up
func DagPlan.init(hasCycle: bool, order: List<int>, waves: List<List<int>>, deps: List<List<int>>, defs: List<List<str>>) -> DagPlan
```

Initialize a DagPlan.

Parameters:
- `hasCycle`: True when a circular cell dependency was detected.
- `order`: Topologically sorted cell indices.
- `waves`: Parallel execution waves (cells in the same wave are mutually independent).
- `deps`: Direct upstream dependency index list per cell.
- `defs`: Defined symbols per cell.

### `buildNotebookDag`

```up
func buildNotebookDag(nb: Notebook) -> DagPlan
```

Build the reactive dependency graph and parallel wave plan for a Notebook.

Parameters:
- `nb`: Input Notebook.

Returns: DagPlan containing topological order, parallel waves, dependencies, and cycle status.

### `reactiveDownstream`

```up
func reactiveDownstream(plan: DagPlan, startIdx: int) -> List<int>
```

Compute the ordered list of downstream cell indices affected when startIdx changes.

Parameters:
- `plan`: Precomputed DagPlan.
- `startIdx`: Index of the modified cell or widget.

Returns: Downstream cell indices in topological execution order (including startIdx).

### `transitiveUpstream`

```up
func transitiveUpstream(plan: DagPlan, targetIdx: int) -> List<int>
```

Compute all transitive upstream dependencies of targetIdx in topological execution order.

Parameters:
- `plan`: Precomputed DagPlan.
- `targetIdx`: Target cell index.

Returns: Ordered list of upstream cell indices required before targetIdx.

### `buildSubDagWaves`

```up
func buildSubDagWaves(plan: DagPlan, dirtyIndices: List<int>) -> List<List<int>>
```

Filter a DagPlan's parallel waves down to only the specified dirty cell indices.

Parameters:
- `plan`: Full Notebook DagPlan.
- `dirtyIndices`: Cell indices that require re-execution.

Returns: Compact list of parallel waves containing only dirty cells.

### `computeCellFingerprints`

```up
func computeCellFingerprints(nb: Notebook, plan: DagPlan) -> List<str>
```

Compute deterministic SHA-256 content fingerprints for every cell incorporating upstream dependency hashes.

Parameters:
- `nb`: Notebook to fingerprint.
- `plan`: Precomputed DagPlan for nb.

Returns: List of hex SHA-256 fingerprint strings indexed by cell position.

### `Notebook.planDag`

```up
func Notebook.planDag() -> DagPlan
```

Build the reactive dependency graph and parallel wave plan directly on this Notebook.

Returns: DagPlan containing topological order, parallel waves, dependencies, and cycle status.

### `DagPlan.toJsonFor`

```up
func DagPlan.toJsonFor(nb: Notebook) -> str
```

Serialize this DagPlan for a Notebook as JSON.

Parameters:
- `nb`: Input Notebook.

Returns: JSON string describing waves, edges, definitions, and cycle status.

### `dagToJson`

```up
func dagToJson(nb: Notebook, plan: DagPlan) -> str
```

Serialize a DagPlan for a Notebook as JSON for live webview inspection and API responses.

Parameters:
- `nb`: Input Notebook.
- `plan`: Computed DagPlan.

Returns: JSON string describing waves, edges, definitions, and cycle status.

<a id="kernel"></a>
## Native up Kernel

Cell evaluation with widget injection, session prelude accumulation, rich UPNOTE_MIME capture, and timing profiler.

### `KernelEvent`

```up
class KernelEvent
```

Structured execution lifecycle event emitted by the kernel for SSE streaming and console telemetry.

Fields:
- `seq: int`
- `kind: str`
- `cellId: str`
- `waveIndex: int`
- `durationUs: int`
- `detail: str`

### `KernelEvent.init`

```up
func KernelEvent.init(seq: int, kind: str, cellId: str, waveIndex: int, durationUs: int, detail: str) -> KernelEvent
```

Construct a KernelEvent record.

Parameters:
- `seq`: Monotonic event sequence number.
- `kind`: Event kind ("wave_start", "cell_start", "cell_cached", "cell_done", "cell_error", "widget_update").
- `cellId`: Associated cell ID (empty for wave-level events).
- `waveIndex`: Zero-based DAG wave index.
- `durationUs`: Measured duration in microseconds.
- `detail`: Short human-readable summary.

### `KernelEvent.toJson`

```up
func KernelEvent.toJson() -> str
```

Serialize this event as a JSON object string.

Returns: JSON representation of the KernelEvent.

### `hexEncodeArg`

```up
func hexEncodeArg(s: str) -> str
```

Hex-encode a UTF-8 string into lowercase ASCII hex digits for shell-safe cross-platform widget argument transport.

Parameters:
- `s`: Raw string value.

Returns: Lowercase hexadecimal string containing only [0-9a-f].

### `widgetDeclLine`

```up
func widgetDeclLine(w: WidgetSpec) -> str
```

Format a widget control binding as typed up variable declaration(s) for static export and direct injection.

Parameters:
- `w`: WidgetSpec descriptor.

Returns: One or more lines of valid up code declaring the bound variable(s).

### `widgetParamDeclLine`

```up
func widgetParamDeclLine(w: WidgetSpec) -> str
```

Format a widget control binding as a value-invariant parameterized declaration reading UPW:<varName>=<hex> args at runtime. Because the generated source does not embed mutable widget values, compiled native binaries can be reused across widget updates.

Parameters:
- `w`: WidgetSpec descriptor.

Returns: One or more lines of valid up code binding the widget variable(s) from runtime args.

### `resolveBinCacheDir`

```up
func resolveBinCacheDir() -> str
```

Resolve the directory used for persistent content-addressed native cell binary caching.

Returns: Path to the binary cache directory.

### `binCacheKey`

```up
func binCacheKey(upBin: str, src: str) -> str
```

Compute a content-addressed SHA-256 cache key for a compiled parameterized cell binary.

Parameters:
- `upBin`: Compiler path or identifier.
- `src`: Complete generated .up source code for the cell.

Returns: 32-character hex cache key.

### `binCacheStatsJson`

```up
func binCacheStatsJson() -> str
```

Return JSON statistics about the native cell binary cache (directory, entry count, and total bytes).

Returns: JSON object string describing current cache occupancy.

### `clearBinCache`

```up
func clearBinCache() -> int
```

Remove all cached native cell binaries from the binary cache directory.

Returns: Number of cached binary files removed.

### `parseRichOutputs`

```up
func parseRichOutputs(rawOut: str) -> List<CellOutput>
```

Parse raw stdout lines from a cell execution into rich MIME CellOutput entries, stripping hidden UPNOTE_PROF markers.

Parameters:
- `rawOut`: Combined stdout text captured from cell execution.

Returns: List of parsed CellOutput entries.

### `CellProfMarker`

```up
class CellProfMarker
```

Parsed internal profiling marker extracted from an instrumented cell binary.

Fields:
- `found: bool`
- `execUs: int`
- `cpuUs: int`
- `peakRssBytes: int`
- `allocCount: int`

### `CellProfMarker.init`

```up
func CellProfMarker.init(found: bool, execUs: int, cpuUs: int, peakRssBytes: int, allocCount: int) -> CellProfMarker
```

Construct a CellProfMarker.

Parameters:
- `found`: True when a UPNOTE_PROF line was found.
- `execUs`: In-process execution duration in microseconds.
- `cpuUs`: In-process CPU time in microseconds.
- `peakRssBytes`: Resident set size in bytes at end of cell execution.
- `allocCount`: Runtime heap allocation delta during execution.

### `parseProfMarker`

```up
func parseProfMarker(rawOut: str) -> CellProfMarker
```

Extract the UPNOTE_PROF telemetry marker from raw cell stdout.

Parameters:
- `rawOut`: Raw captured output string.

Returns: Parsed CellProfMarker record.

### `RunSummary`

```up
class RunSummary
```

Summary telemetry produced after running a Notebook through the parallel reactive kernel.

Fields:
- `cellsExecuted: int`
- `cellsCached: int`
- `cellsFailed: int`
- `totalDurationMs: int`
- `totalWallUs: int`
- `waves: int`
- `parallelSpeedup: float`
- `peakRssBytes: int`
- `events: List<KernelEvent>`

### `RunSummary.init`

```up
func RunSummary.init(cellsExecuted: int, cellsCached: int, cellsFailed: int, totalDurationMs: int, totalWallUs: int, waves: int, parallelSpeedup: float, peakRssBytes: int, events: List<KernelEvent>) -> RunSummary
```

Construct a RunSummary record.

Parameters:
- `cellsExecuted`: Count of code/control cells freshly evaluated.
- `cellsCached`: Count of cells satisfied from content-hash cache.
- `cellsFailed`: Count of cells that returned an error.
- `totalDurationMs`: Total wall-clock runtime in milliseconds.
- `totalWallUs`: Total wall-clock runtime in microseconds.
- `waves`: Number of DAG execution waves scheduled.
- `parallelSpeedup`: Parallel wave speedup factor (sumCellUs / totalWallUs).
- `peakRssBytes`: Maximum resident set size observed across executed cells.
- `events`: Structured execution lifecycle events.

### `resolveUpCompiler`

```up
func resolveUpCompiler() -> str
```

Resolve the up compiler executable path for notebook cell evaluation.

Returns: Path or command name for up.

### `buildCellSource`

```up
func buildCellSource(preludeImports: List<str>, preludeTopDecls: List<str>, preludeBody: List<str>, cell: Cell) -> str
```

Build the complete instrumented .up source file for a single code cell and its exact upstream prelude.

Parameters:
- `preludeImports`: Import lines collected from transitive upstream cells.
- `preludeTopDecls`: Top-level func/class/struct/enum/const declarations from upstream cells.
- `preludeBody`: Variable and widget statements from upstream cells.
- `cell`: Target Cell to evaluate.

Returns: Complete compilable .up source string with lightweight UPNOTE_PROF instrumentation and runtime widget arg decoding.

### `requestKernelInterrupt`

```up
func requestKernelInterrupt(cancelFile: str) -> bool
```

Request cooperative cancellation of an active notebook kernel run using a marker file path.

Parameters:
- `cancelFile`: Path to the kernel interrupt flag file.

Returns: True when the cancel marker file was written.

### `clearKernelInterrupt`

```up
func clearKernelInterrupt(cancelFile: str) -> nil
```

Clear any pending kernel interrupt flag before starting a new execution wave.

Parameters:
- `cancelFile`: Path to the kernel interrupt flag file.

### `isKernelInterrupted`

```up
func isKernelInterrupted(cancelFile: str) -> bool
```

Check whether a kernel interrupt has been requested for the given marker file path.

Parameters:
- `cancelFile`: Path to the kernel interrupt flag file.

Returns: True when execution should be cancelled.

### `kernelExecWorkerTimeout`

```up
func kernelExecWorkerTimeout(upBin: str, srcPath: str, binPath: str, outPath: str, argStr: str, useBinCache: bool, timeoutMs: int) -> str
```

Sendable worker function with optional compiled binary caching, runtime widget arguments, and per-cell timeout enforcement.

Parameters:
- `upBin`: Path to up compiler executable.
- `srcPath`: Temporary .up source path (empty when binary is already cached).
- `binPath`: Target or cached compiled executable path.
- `outPath`: Temporary combined stdout/stderr capture path.
- `argStr`: Optional space-prefixed CLI arguments (e.g. UPW_var=hex pairs).
- `useBinCache`: When true, reuse existing binPath or atomically publish newly built binary to binPath.
- `timeoutMs`: Maximum runtime in milliseconds for the compiled cell (0 disables timeout).

Returns: Compact telemetry string "rc|compileUs|execWallUs|totalWallUs|binHit".

### `kernelExecWorkerCached`

```up
func kernelExecWorkerCached(upBin: str, srcPath: str, binPath: str, outPath: str, argStr: str, useBinCache: bool) -> str
```

Sendable worker function with optional compiled binary caching and runtime widget arguments.

Parameters:
- `upBin`: Path to up compiler executable.
- `srcPath`: Temporary .up source path (empty when binary is already cached).
- `binPath`: Target or cached compiled executable path.
- `outPath`: Temporary combined stdout/stderr capture path.
- `argStr`: Optional space-prefixed CLI arguments (e.g. UPW_var=hex pairs).
- `useBinCache`: When true, reuse existing binPath or atomically publish newly built binary to binPath.

Returns: Compact telemetry string "rc|compileUs|execWallUs|totalWallUs|binHit".

### `kernelExecWorker`

```up
func kernelExecWorker(upBin: str, srcPath: str, binPath: str, outPath: str) -> str
```

Sendable worker function executed concurrently on UpFlow threads to compile and run one isolated cell. Returns a compact pipe-delimited telemetry header "rc|compileUs|execWallUs|totalWallUs".

Parameters:
- `upBin`: Path to up compiler executable.
- `srcPath`: Temporary .up source path.
- `binPath`: Temporary compiled executable path.
- `outPath`: Temporary combined stdout/stderr capture path.

Returns: Compact telemetry string "rc|compileUs|execWallUs|totalWallUs".

### `applyWorkerResult`

```up
func applyWorkerResult(cell: Cell, workerRes: str, outPath: str, runNum: int, waveIdx: int, fingerprint: str) -> bool
```

Apply worker execution results and parsed UPNOTE_PROF telemetry onto a target Cell.

Parameters:
- `cell`: Target Cell to update in place.
- `workerRes`: Pipe-delimited result string from kernelExecWorker or kernelExecWorkerCached.
- `outPath`: Path to temporary captured stdout/stderr file.
- `runNum`: Monotonic execution counter.
- `waveIdx`: Zero-based DAG wave index.
- `fingerprint`: Computed SHA-256 content fingerprint.

Returns: True on success, false on compilation or runtime error.

### `collectUpstreamPreludeMode`

```up
func collectUpstreamPreludeMode(cell: Cell, imports: List<str>, topDecls: List<str>, body: List<str>, parameterized: bool) -> nil
```

Collect imports, top-level declarations, and non-print body lines from an upstream cell with optional widget parameterization.

Parameters:
- `cell`: Upstream Cell instance.
- `imports`: Accumulator for import statements.
- `topDecls`: Accumulator for top-level func/class/struct/enum definitions.
- `body`: Accumulator for variable and widget binding statements.
- `parameterized`: When true, emit value-invariant widget declarations reading runtime UPW args.

### `collectUpstreamPrelude`

```up
func collectUpstreamPrelude(cell: Cell, imports: List<str>, topDecls: List<str>, body: List<str>) -> nil
```

Collect imports, top-level declarations, and non-print body lines from a cell for downstream preludes.

Parameters:
- `cell`: Upstream Cell instance.
- `imports`: Accumulator for import statements.
- `topDecls`: Accumulator for top-level func/class/struct/enum definitions.
- `body`: Accumulator for variable and widget binding statements.

### `buildWidgetArgString`

```up
func buildWidgetArgString(nb: Notebook, ups: List<int>) -> str
```

Build the shell-safe runtime widget argument string for all control cells in an upstream dependency list.

Parameters:
- `nb`: Notebook containing the cells.
- `ups`: Transitive upstream cell indices.

Returns: Leading-space argument string of " UPW:<var>=<hex>" pairs (empty when no upstream widgets).

### `executeCodeCell`

```up
func executeCodeCell(preludeImports: List<str>, preludeBody: List<str>, cell: Cell, runNum: int) -> bool
```

Execute a single cell inside an isolated temporary native binary with the provided session prelude.

Parameters:
- `preludeImports`: Import statements collected across upstream cells.
- `preludeBody`: Variable/helper statements from upstream cells and widgets.
- `cell`: Target Cell to execute and populate with outputs and profiling telemetry.
- `runNum`: Monotonic execution counter.

Returns: True on success, false on compilation/runtime error.

### `runNotebookWavesOptions`

```up
func runNotebookWavesOptions(nb: Notebook, plan: DagPlan, targetWaves: List<List<int>>, forceResult: bool, useBinCache: bool, timeoutMs: int, cancelFile: str) -> RunSummary
```

Execute specified parallel DAG waves of a Notebook with explicit control over result caching and native binary caching.

Parameters:
- `nb`: Notebook to execute in place.
- `plan`: Precomputed DagPlan for nb.
- `targetWaves`: Ordered list of parallel waves (cell index lists) to run.
- `forceResult`: When true, bypass per-cell result content-hash cache and evaluate every targeted cell.
- `useBinCache`: When true, compile parameterized native binaries and reuse cached binaries across widget/reactive runs.
- `timeoutMs`: Per-cell runtime timeout in milliseconds (0 disables timeout).
- `cancelFile`: Optional path to a cooperative interrupt marker file checked before each wave.

Returns: RunSummary telemetry including parallel speedup, peak RSS, and stream events.

### `runNotebookWavesCached`

```up
func runNotebookWavesCached(nb: Notebook, plan: DagPlan, targetWaves: List<List<int>>, forceResult: bool, useBinCache: bool) -> RunSummary
```

Execute specified parallel DAG waves of a Notebook with configurable result and native binary caching.

Parameters:
- `nb`: Notebook to execute in place.
- `plan`: Precomputed DagPlan for nb.
- `targetWaves`: Ordered list of parallel waves (cell index lists) to run.
- `forceResult`: When true, bypass per-cell result content-hash cache and evaluate every targeted cell.
- `useBinCache`: When true, compile parameterized native binaries and reuse cached binaries across widget/reactive runs.

Returns: RunSummary telemetry including parallel speedup, peak RSS, and stream events.

### `runNotebookWithOptions`

```up
func runNotebookWithOptions(nb: Notebook, timeoutMs: int, cancelFile: str) -> RunSummary
```

Execute all cells in a Notebook in parallel reactive DAG waves with optional per-cell timeout and cooperative cancellation.

Parameters:
- `nb`: Notebook to execute in place.
- `timeoutMs`: Maximum runtime in milliseconds per cell (0 disables timeout).
- `cancelFile`: Optional path to a cooperative interrupt flag file.

Returns: RunSummary telemetry record.

### `runNotebookWaves`

```up
func runNotebookWaves(nb: Notebook, plan: DagPlan, targetWaves: List<List<int>>, force: bool) -> RunSummary
```

Execute specified parallel DAG waves of a Notebook with UpFlow concurrency and content-hash caching.

Parameters:
- `nb`: Notebook to execute in place.
- `plan`: Precomputed DagPlan for nb.
- `targetWaves`: Ordered list of parallel waves (cell index lists) to run.
- `force`: When true, bypass both content-hash result cache and compiled native binary cache.

Returns: RunSummary telemetry including parallel speedup, peak RSS, and stream events.

### `runNotebook`

```up
func runNotebook(nb: Notebook) -> RunSummary
```

Execute all cells in a Notebook in parallel reactive DAG waves, reusing cached outputs and compiled native binaries.

Parameters:
- `nb`: Notebook to execute in place.

Returns: RunSummary telemetry record.

### `runNotebookFresh`

```up
func runNotebookFresh(nb: Notebook) -> RunSummary
```

Force fresh compilation and execution of all cells in a Notebook, bypassing both result cache and native binary cache.

Parameters:
- `nb`: Notebook to execute in place.

Returns: RunSummary telemetry record.

### `runReactiveFromCell`

```up
func runReactiveFromCell(nb: Notebook, cellId: str) -> RunSummary
```

Execute only a modified cell and its affected reactive downstream cells in parallel DAG waves, reusing parameterized native binaries.

Parameters:
- `nb`: Notebook to update in place.
- `cellId`: Identifier of the modified cell.

Returns: RunSummary telemetry record covering the incremental reactive re-run.

### `runReactiveWidget`

```up
func runReactiveWidget(nb: Notebook, varName: str, newValue: str) -> RunSummary
```

Update a reactive widget value and incrementally re-execute only its dependent downstream cells.

Parameters:
- `nb`: Notebook to update in place.
- `varName`: Bound widget variable name.
- `newValue`: New serialized widget value.

Returns: RunSummary telemetry record for the incremental reactive run.

### `runReactiveWidgets`

```up
func runReactiveWidgets(nb: Notebook, varNames: List<str>, newValues: List<str>) -> RunSummary
```

Atomically apply multiple widget updates and execute the union of all affected reactive downstream cells in a single DAG pass.

Parameters:
- `nb`: Notebook to update in place.
- `varNames`: Ordered list of widget variable names to update.
- `newValues`: Corresponding serialized widget values.

Returns: RunSummary telemetry record for the batched reactive run.

### `runSingleCell`

```up
func runSingleCell(nb: Notebook, cellId: str) -> RunSummary
```

Execute a single cell along with its required upstream prelude (without touching unrelated cells).

Parameters:
- `nb`: Notebook containing the cell.
- `cellId`: Identifier of the single cell to run.

Returns: RunSummary telemetry record for that cell.

<a id="profiler"></a>
## Execution Profiler & Timeline

Per-cell wall, compile, exec, CPU, peak RSS, and allocation telemetry with parallel speedup analysis and Gantt timelines.

### `CellProfile`

```up
class CellProfile
```

Per-cell execution profile record capturing timing breakdown and memory footprint.

Fields:
- `cellId: str`
- `kind: str`
- `waveIndex: int`
- `status: str`
- `cacheHit: bool`
- `wallUs: int`
- `compileUs: int`
- `execUs: int`
- `cpuUs: int`
- `peakRssBytes: int`
- `allocCount: int`

### `CellProfile.init`

```up
func CellProfile.init(cellId: str, kind: str, waveIndex: int, status: str, cacheHit: bool, wallUs: int, compileUs: int, execUs: int, cpuUs: int, peakRssBytes: int, allocCount: int) -> CellProfile
```

Construct a CellProfile snapshot from timing and memory measurements.

Parameters:
- `cellId`: Stable cell identifier.
- `kind`: Cell kind ("code", "control", or "markdown").
- `waveIndex`: Zero-based DAG execution wave index.
- `status`: Cell execution status ("ok", "error", "idle", or "stale").
- `cacheHit`: True when outputs were reused from content-hash cache.
- `wallUs`: Total wall-clock time in microseconds.
- `compileUs`: Native compilation time in microseconds.
- `execUs`: Isolated native execution time in microseconds.
- `cpuUs`: Measured CPU time in microseconds.
- `peakRssBytes`: Peak resident set size in bytes.
- `allocCount`: Runtime heap allocation delta during execution.

### `NotebookProfile`

```up
class NotebookProfile
```

Aggregate notebook execution profile across all DAG waves and cells.

Fields:
- `title: str`
- `totalWallUs: int`
- `sumCellWallUs: int`
- `totalCompileUs: int`
- `totalExecUs: int`
- `totalCpuUs: int`
- `peakRssBytes: int`
- `totalAllocs: int`
- `executedCells: int`
- `cachedCells: int`
- `failedCells: int`
- `waveCount: int`
- `parallelSpeedup: float`
- `hotspotCellId: str`
- `hotspotWallUs: int`
- `cells: List<CellProfile>`

### `NotebookProfile.init`

```up
func NotebookProfile.init(title: str) -> NotebookProfile
```

Construct a NotebookProfile aggregate record.

Parameters:
- `title`: Notebook title.

### `formatDurationUs`

```up
func formatDurationUs(us: int) -> str
```

Format a microsecond duration as a compact human-readable string (us or ms).

Parameters:
- `us`: Duration in microseconds.

Returns: Compact formatted string such as "420us" or "18.4ms".

### `formatMemoryBytes`

```up
func formatMemoryBytes(byteCount: int) -> str
```

Format a byte count as a compact KB or MB string.

Parameters:
- `byteCount`: Memory size in bytes.

Returns: Formatted string such as "0 B", "512 KB", or "3.42 MB".

### `profRepeat`

```up
func profRepeat(glyph: str, count: int) -> str
```

Repeat a UTF-8 glyph string count times for bar rendering.

Parameters:
- `glyph`: String to repeat.
- `count`: Repetition count.

Returns: Repeated string.

### `profPadRight`

```up
func profPadRight(text: str, width: int) -> str
```

Pad a label string with trailing spaces to reach a target width.

Parameters:
- `text`: Input text.
- `width`: Minimum character width.

Returns: Right-padded string.

### `buildNotebookProfile`

```up
func buildNotebookProfile(nb: Notebook, plan: DagPlan, totalWallUs: int) -> NotebookProfile
```

Build an aggregate NotebookProfile from an executed Notebook, its DagPlan, and wall-clock runtime.

Parameters:
- `nb`: Executed Notebook containing per-cell profiling counters.
- `plan`: Computed DagPlan for nb.
- `totalWallUs`: End-to-end wall-clock runtime in microseconds (0 uses sum of wave maxima).

Returns: Populated NotebookProfile with speedup, hotspot, and per-cell breakdown.

### `profileToJson`

```up
func profileToJson(prof: NotebookProfile) -> str
```

Serialize a NotebookProfile to JSON for CLI --json, REST /api/profile, and HTML/webview profile panels.

Parameters:
- `prof`: NotebookProfile to serialize.

Returns: Valid JSON string.

### `renderProfileTimeline`

```up
func renderProfileTimeline(prof: NotebookProfile, ansi: bool) -> str
```

Render a crisp terminal profiling timeline with compile/exec bar segments, wave index, RSS, and speedup metrics.

Parameters:
- `prof`: NotebookProfile to format.
- `ansi`: Enable ANSI escape styling when true, plain text when false.

Returns: Multi-line profiling timeline report.

<a id="terminal"></a>
## Terminal & upterm Visualizers

Inline Kitty, iTerm2/OSC 1337, Sixel, upterm OSC 7770/7771, Unicode Braille charts, audio waveforms, and box-drawing tables.

### `detectTerminalProtocol`

```up
func detectTerminalProtocol(requested: str) -> str
```

Detect the best inline graphics protocol for the active terminal environment.

Parameters:
- `requested`: Explicit override ("auto", "upterm", "kitty", "iterm2", "sixel", or "unicode").

Returns: Resolved protocol name.

### `stripDataUrlPrefix`

```up
func stripDataUrlPrefix(raw: str) -> str
```

Strip an optional "data:<mime>;base64," prefix from an inline media payload.

Parameters:
- `raw`: Raw base64 string or RFC 2397 data URL.

Returns: Pure base64 string.

### `encodeKittyBase64`

```up
func encodeKittyBase64(b64Png: str) -> str
```

Encode a base64 PNG string into chunked Kitty Graphics Protocol escape sequences.

Parameters:
- `b64Png`: Base64-encoded PNG image payload.

Returns: Kitty Graphics escape sequence string.

### `encodeIterm2Osc1337`

```up
func encodeIterm2Osc1337(name: str, mime: str, b64Data: str) -> str
```

Encode a base64 media payload as an iTerm2 / upterm OSC 1337 inline file sequence.

Parameters:
- `name`: Display filename for the inline attachment.
- `mime`: MIME type string (for example "image/png" or "audio/wav").
- `b64Data`: Base64-encoded binary content or data URL.

Returns: OSC 1337 escape sequence string.

### `encodeSixelWaveform`

```up
func encodeSixelWaveform(values: List<float>, width: int) -> str
```

Encode a 1D normalized series into a compact 2-color Sixel DCS waveform image.

Parameters:
- `values`: Numeric sample values to plot.
- `width`: Target horizontal width in Sixel columns.

Returns: Sixel DCS escape sequence string.

### `renderBrailleChart`

```up
func renderBrailleChart(ys: List<float>, cols: int, rows: int) -> str
```

Render a high-resolution Unicode Braille line/spark chart (2x4 sub-pixel dots per character cell).

Parameters:
- `ys`: Numeric Y series values.
- `cols`: Terminal width in character columns.
- `rows`: Terminal height in character rows.

Returns: Multi-line Unicode Braille plot string with min/max axis labels.

### `renderAudioWaveformBars`

```up
func renderAudioWaveformBars(amplitudes: List<float>, width: int) -> str
```

Render normalized amplitude samples as a single-line Unicode vertical block waveform (▁▂▃▄▅▆▇█).

Parameters:
- `amplitudes`: Sample amplitudes (arbitrary range; normalized to peak).
- `width`: Number of horizontal bars to render.

Returns: Unicode block waveform string.

### `termExtractFloatList`

```up
func termExtractFloatList(obj: Json, key: str) -> List<float>
```

Extract numeric series values from a JSON array field inside an object.

Parameters:
- `obj`: Parsed JSON object.
- `key`: Field name containing a numeric array.

Returns: List of float values (empty if absent).

### `renderTerminalTableJson`

```up
func renderTerminalTableJson(rawJson: str, maxRows: int, ansi: bool) -> str
```

Render an application/vnd.up.table+json payload as an aligned Unicode box-drawing table for terminal display.

Parameters:
- `rawJson`: Raw JSON string conforming to up.data's toUpnoteTableJson schema.
- `maxRows`: Maximum rows to print before showing a truncation footer.
- `ansi`: Enable ANSI styling when true.

Returns: Multi-line Unicode table string.

### `renderTerminalPlotJson`

```up
func renderTerminalPlotJson(rawJson: str, protocol: str, ansi: bool) -> str
```

Render an application/vnd.up.plot+json output for terminal or upterm display (OSC 7770, Kitty/iTerm2/Sixel, or Unicode Braille).

Parameters:
- `rawJson`: Raw plot JSON string.
- `protocol`: Resolved terminal protocol ("upterm", "kitty", "iterm2", "sixel", or "unicode").
- `ansi`: Enable ANSI styling when true.

Returns: Rendered terminal plot string.

### `renderTerminalImageOutput`

```up
func renderTerminalImageOutput(mime: str, data: str, protocol: str) -> str
```

Render an image MIME output (image/png, image/webp, image/svg+xml) using the negotiated terminal graphics protocol.

Parameters:
- `mime`: Image MIME type.
- `data`: Raw SVG markup, base64 payload, or data URL.
- `protocol`: Resolved terminal protocol.

Returns: Rendered terminal image sequence or Unicode block preview.

### `renderTerminalAudioOutput`

```up
func renderTerminalAudioOutput(mime: str, data: str, protocol: str) -> str
```

Render an audio MIME output (audio/wav, audio/ogg, application/vnd.up.audio+json) with inline OSC 1337/7770 and Unicode block waveform.

Parameters:
- `mime`: Audio MIME type.
- `data`: Base64/data URL or structured JSON audio metadata.
- `protocol`: Resolved terminal protocol.

Returns: Rendered terminal audio visualization.

### `renderTerminalCellOutput`

```up
func renderTerminalCellOutput(out: CellOutput, protocol: str, ansi: bool) -> str
```

Render a single CellOutput into terminal output using the resolved protocol and ecosystem renderers.

Parameters:
- `out`: CellOutput MIME record.
- `protocol`: Resolved terminal protocol.
- `ansi`: Enable ANSI colors when true.

Returns: Formatted multi-line terminal output string.

### `renderRichTerminalNotebook`

```up
func renderRichTerminalNotebook(nb: Notebook, requestedProtocol: str, ansi: bool, showProfile: bool) -> str
```

Render a full Notebook in the terminal with syntax highlighting, inline charts/tables/media, upterm bridges, and optional profiling timeline.

Parameters:
- `nb`: Notebook to render.
- `requestedProtocol`: Graphics protocol ("auto", "upterm", "kitty", "iterm2", "sixel", or "unicode").
- `ansi`: Enable ANSI styling when true, plain output when false.
- `showProfile`: Include the profiling Gantt timeline footer when true.

Returns: Complete multi-line terminal rendering.

<a id="export"></a>
## Notebook Exporters

Standalone Light/Dark HTML with profiling panel, GitHub Markdown, runnable .up scripts, and upterm/terminal rendering.

### `noteHtmlEscape`

```up
func noteHtmlEscape(s: str) -> str
```

Escape HTML special characters for safe DOM injection.

Parameters:
- `s`: Raw text string.

Returns: HTML-escaped string.

### `Notebook.toHtml`

```up
func Notebook.toHtml() -> str
```

Export this Notebook to a standalone Light/Dark HTML report with UpLight syntax colors and Gilroy typography.

Returns: Complete HTML document string.

### `Notebook.toMarkdown`

```up
func Notebook.toMarkdown() -> str
```

Export this Notebook to GitHub-Flavored Markdown.

Returns: Markdown document string.

### `Notebook.toUpScript`

```up
func Notebook.toUpScript() -> str
```

Export this Notebook to a standalone runnable .up script.

Returns: Runnable .up source string.

### `exportHtml`

```up
func exportHtml(nb: Notebook) -> str
```

Export a Notebook to a clean standalone Light/Dark HTML report with UpLight syntax highlighting and rich ecosystem visualizers.

Parameters:
- `nb`: Notebook to export.

Returns: Complete HTML document string.

<a id="webui_assets"></a>
## Live Webview Assets (uptrans)

Embedded JavaScript and CSS assets compiled from webui/src/app.up via uptrans for self-contained live notebook serving.

### `liveWebUiJs`

```up
func liveWebUiJs() -> str
```

Return the uptrans-compiled live interactive notebook webview JavaScript bundle.

Returns: Compiled JavaScript string served at /assets/upnote-app.js.

### `liveWebUiCss`

```up
func liveWebUiCss() -> str
```

Return the flat monochrome stylesheet bundled with @kennethanceyer/uplight CSS variables.

Returns: CSS string served at /assets/upnote-app.css.

### `liveUpLightCss`

```up
func liveUpLightCss() -> str
```

Return the imported @kennethanceyer/uplight CSS custom properties for standalone exports.

Returns: UpLight CSS variable definitions.

### `liveFontsCss`

```up
func liveFontsCss() -> str
```

Return self-hosted Gilroy @font-face CSS definitions for offline webview and HTML exports.

Returns: Embedded Gilroy @font-face stylesheet.

<a id="auth"></a>
## Security & Authentication

Salted SHA-256 password verification, session cookies, and static bearer tokens.

### `AuthConfig`

```up
class AuthConfig
```

Authentication policy protecting an active upnote server or remote console session.

Fields:
- `enabled: bool`
- `passwordSalt: str`
- `passwordHash: str`
- `apiToken: str`
- `activeSessions: Map<str, bool>`

### `AuthConfig.init`

```up
func AuthConfig.init(password: str, token: str) -> AuthConfig
```

Initialize an AuthConfig (disabled by default when password and token are both empty).

Parameters:
- `password`: Plaintext password to hash and require (empty disables password auth).
- `token`: Static bearer token to accept (empty disables static token auth).

### `AuthConfig.verifyPassword`

```up
func AuthConfig.verifyPassword(candidate: str) -> bool
```

Verify a candidate plaintext password against the stored salted SHA-256 digest.

Parameters:
- `candidate`: Plaintext password submitted by a user.

Returns: True when authentication is disabled or the password matches.

### `AuthConfig.login`

```up
func AuthConfig.login(candidate: str) -> str
```

Authenticate a password and issue a signed session cookie token on success.

Parameters:
- `candidate`: Submitted plaintext password.

Returns: Session token string on success, or empty string on failure.

### `AuthConfig.logout`

```up
func AuthConfig.logout(token: str) -> nil
```

Revoke an active session token.

Parameters:
- `token`: Session token to invalidate.

### `AuthConfig.isAuthorized`

```up
func AuthConfig.isAuthorized(token: str) -> bool
```

Check whether an incoming bearer token or session cookie is authorized.

Parameters:
- `token`: Candidate bearer or cookie token string.

Returns: True if auth is disabled or the token is valid.

### `hashPasswordWithSalt`

```up
func hashPasswordWithSalt(password: str, salt: str) -> str
```

Compute a salted SHA-256 hex digest for password verification.

Parameters:
- `password`: Plaintext password.
- `salt`: Salt string.

Returns: Lowercase hex SHA-256 digest.

### `constantTimeEqual`

```up
func constantTimeEqual(a: str, b: str) -> bool
```

Compare two strings in constant time to avoid timing side channels during token verification.

Parameters:
- `a`: First string.
- `b`: Second string.

Returns: True when both strings have identical length and byte content.

### `authTail`

```up
func authTail(s: str, off: int) -> str
```

Copy the suffix of s starting at byte offset off using zero-copy readN.

Parameters:
- `s`: Source string.
- `off`: Zero-based starting byte offset.

Returns: Owned suffix string.

### `extractAuthToken`

```up
func extractAuthToken(rawHeaders: str) -> str
```

Extract an authentication token from HTTP headers (Authorization Bearer or upnote_session Cookie).

Parameters:
- `rawHeaders`: Raw HTTP header block above the blank line.

Returns: Extracted token string or empty string when absent.

<a id="files"></a>
## Workspace File Explorer

Path-traversal-safe directory listing, folder and notebook creation, renaming, deletion, and file persistence for notebook workspaces.

### `WorkspaceFileEntry`

```up
class WorkspaceFileEntry
```

Metadata record for a single file or directory in the notebook workspace explorer.

Fields:
- `name: str`
- `relPath: str`
- `isDir: bool`
- `sizeBytes: int`

### `WorkspaceFileEntry.init`

```up
func WorkspaceFileEntry.init(name: str, relPath: str, isDir: bool, sizeBytes: int) -> WorkspaceFileEntry
```

Construct a WorkspaceFileEntry.

Parameters:
- `name`: Base file or directory name.
- `relPath`: Workspace-relative POSIX path.
- `isDir`: True when entry is a directory.
- `sizeBytes`: File size in bytes (0 for directories).

### `WorkspaceFileEntry.toJson`

```up
func WorkspaceFileEntry.toJson() -> str
```

Serialize this file entry as a JSON object string.

Returns: JSON representation.

### `isSafeWorkspaceRelPath`

```up
func isSafeWorkspaceRelPath(relPath: str) -> bool
```

Validate that a workspace-relative path contains no traversal segments or absolute prefixes.

Parameters:
- `relPath`: Candidate relative path.

Returns: True when the path stays safely inside the workspace root.

### `str.isLexAfter`

```up
func str.isLexAfter(other: str) -> bool
```

Compare two strings lexicographically by byte value (case-insensitive).

Parameters:
- `other`: Comparison string.

Returns: True when this string sorts after other.

### `[WorkspaceFileEntry].sortExplorer`

```up
func [WorkspaceFileEntry].sortExplorer() -> List<WorkspaceFileEntry>
```

Sort WorkspaceFileEntry items with directories first, then lexicographically by name.

Returns: Sorted entry list.

### `listWorkspaceEntries`

```up
func listWorkspaceEntries(rootDir: str, relDir: str) -> List<WorkspaceFileEntry>
```

List files and directories under rootDir/relDir, ignoring hidden dot-directories.

Parameters:
- `rootDir`: Absolute or relative workspace root directory.
- `relDir`: Relative subdirectory inside rootDir (empty for root).

Returns: Ordered list of WorkspaceFileEntry records (directories first).

### `listWorkspaceJson`

```up
func listWorkspaceJson(rootDir: str, relDir: str) -> str
```

Serialize a directory listing as a JSON payload for the web file explorer sidebar.

Parameters:
- `rootDir`: Workspace root directory.
- `relDir`: Relative subdirectory path.

Returns: JSON response string containing entries array.

### `readWorkspaceFile`

```up
func readWorkspaceFile(rootDir: str, relPath: str) -> str
```

Read a text file inside rootDir with path-traversal enforcement.

Parameters:
- `rootDir`: Workspace root directory.
- `relPath`: Relative path to read.

Returns: File contents string.

### `writeWorkspaceFile`

```up
func writeWorkspaceFile(rootDir: str, relPath: str, content: str) -> nil
```

Write a text file inside rootDir with path-traversal enforcement, creating parent folders when needed.

Parameters:
- `rootDir`: Workspace root directory.
- `relPath`: Relative path to write.
- `content`: UTF-8 file content.

### `createWorkspaceDir`

```up
func createWorkspaceDir(rootDir: str, relPath: str) -> nil
```

Create a subdirectory inside rootDir with path-traversal enforcement.

Parameters:
- `rootDir`: Workspace root directory.
- `relPath`: Relative folder path to create.

### `createWorkspaceNotebook`

```up
func createWorkspaceNotebook(rootDir: str, relPath: str, title: str) -> str
```

Create a starter .upnb notebook inside rootDir and return its workspace-relative path.

Parameters:
- `rootDir`: Workspace root directory.
- `relPath`: Desired relative file path (.upnb appended automatically if missing).
- `title`: Human-readable notebook title.

Returns: Normalized workspace-relative path of the created notebook.

### `deleteWorkspaceEntry`

```up
func deleteWorkspaceEntry(rootDir: str, relPath: str) -> bool
```

Delete a file or empty directory inside rootDir with path-traversal enforcement.

Parameters:
- `rootDir`: Workspace root directory.
- `relPath`: Relative path to delete.

Returns: True when removal succeeded.

### `renameWorkspaceEntry`

```up
func renameWorkspaceEntry(rootDir: str, oldRel: str, newRel: str) -> bool
```

Rename or move a file or directory inside rootDir with path-traversal enforcement.

Parameters:
- `rootDir`: Workspace root directory.
- `oldRel`: Existing workspace-relative path.
- `newRel`: Target workspace-relative path.

Returns: True when rename succeeded.

<a id="extensions"></a>
## Third-Party Extension Host

Workspace extension discovery, manifest validation, static asset serving, and CLI scaffolding.

### `ExtensionManifest`

```up
class ExtensionManifest
```

Parsed extension.json manifest describing a third-party upnote studio extension.

Fields:
- `id: str`
- `name: str`
- `version: str`
- `description: str`
- `author: str`
- `entry: str`
- `style: str`
- `source: str`
- `enabled: bool`
- `languages: List<str>`
- `mimeTypes: List<str>`
- `uiSlots: List<str>`

### `ExtensionManifest.init`

```up
func ExtensionManifest.init(id: str, name: str, version: str, description: str, author: str, entry: str, style: str, source: str) -> ExtensionManifest
```

Construct an ExtensionManifest record.

Parameters:
- `id`: Unique extension identifier (for example "acme.metrics-pack").
- `name`: Human-readable extension display name.
- `version`: Semantic version string.
- `description`: Short summary of extension capabilities.
- `author`: Author or organization name.
- `entry`: Relative JavaScript entry file path (for example "index.js").
- `style`: Optional relative CSS file path (empty when unused).
- `source`: Discovery scope ("workspace" or "example").

### `ExtensionManifest.toJson`

```up
func ExtensionManifest.toJson() -> str
```

Serialize this ExtensionManifest to a JSON object string.

Returns: JSON representation consumed by the studio Extension Host.

### `isSafeExtensionId`

```up
func isSafeExtensionId(extId: str) -> bool
```

Check whether an extension identifier segment is safe for filesystem lookup.

Parameters:
- `extId`: Candidate extension directory or manifest ID.

Returns: True when free of path separators and traversal markers.

### `readJsonStrArray`

```up
func readJsonStrArray(obj: Json, key: str) -> List<str>
```

Extract a list of strings from a JSON array field inside an object.

Parameters:
- `obj`: Parent JSON object.
- `key`: Field name containing a JSON string array.

Returns: Extracted list of strings (empty when absent).

### `parseExtensionManifest`

```up
func parseExtensionManifest(rawJson: str, fallbackId: str, source: str) -> ExtensionManifest
```

Parse an extension.json manifest payload into an ExtensionManifest instance.

Parameters:
- `rawJson`: Raw UTF-8 JSON content of extension.json.
- `fallbackId`: Directory name used when manifest omits id.
- `source`: Discovery source label ("workspace" or "example").

Returns: Parsed ExtensionManifest record.

### `scanExtensionDir`

```up
func scanExtensionDir(baseDir: str, source: str, seen: Map<str, bool>, acc: List<ExtensionManifest>) -> nil
```

Scan a single extensions base directory for valid extension.json subdirectories.

Parameters:
- `baseDir`: Directory containing extension folders.
- `source`: Source label ("workspace" or "example").
- `seen`: Deduplication map keyed by extension ID.
- `acc`: Output list accumulating discovered manifests.

### `discoverWorkspaceExtensions`

```up
func discoverWorkspaceExtensions(rootDir: str) -> List<ExtensionManifest>
```

Discover all workspace (.upnote/extensions) and bundled example (examples/extensions) third-party extensions.

Parameters:
- `rootDir`: Workspace root directory.

Returns: List of ExtensionManifest descriptors.

### `extensionsToJson`

```up
func extensionsToJson(exts: List<ExtensionManifest>) -> str
```

Serialize a list of ExtensionManifest records into a JSON API payload.

Parameters:
- `exts`: Discovered ExtensionManifest list.

Returns: JSON string containing the extensions array.

### `readExtensionAsset`

```up
func readExtensionAsset(rootDir: str, extId: str, assetRel: str) -> str
```

Resolve and read a static asset file belonging to a discovered third-party extension.

Parameters:
- `rootDir`: Workspace root directory.
- `extId`: Extension identifier or directory name.
- `assetRel`: Relative asset path inside the extension folder (for example "index.js").

Returns: Asset UTF-8 text content.

### `scaffoldExtension`

```up
func scaffoldExtension(rootDir: str, extId: str, displayName: str) -> str
```

Scaffold a complete third-party upnote extension under <rootDir>/.upnote/extensions/<extId>/ demonstrating syntax highlighting, custom MIME output widgets, and UI contributions.

Parameters:
- `rootDir`: Workspace root directory.
- `extId`: Safe extension folder and identifier slug.
- `displayName`: Human-readable extension title.

Returns: Path to the newly created extension directory.

### `findExtensionDir`

```up
func findExtensionDir(rootDir: str, extId: str) -> str
```

Resolve the folder path of a discovered extension by directory name or manifest id.

Parameters:
- `rootDir`: Workspace root directory.
- `extId`: Extension folder name or manifest ID.

Returns: Absolute/relative directory path to the extension folder, or empty string when not found.

### `validateExtensionManifest`

```up
func validateExtensionManifest(rootDir: str, extId: str) -> List<str>
```

Validate an extension's manifest and referenced entry/style assets, returning a list of issue messages (empty when valid).

Parameters:
- `rootDir`: Workspace root directory.
- `extId`: Extension identifier or directory name.

Returns: List of human-readable diagnostic strings (empty list means valid).

### `toggleExtensionEnabled`

```up
func toggleExtensionEnabled(rootDir: str, extId: str, enabled: bool) -> bool
```

Persist the enabled/disabled toggle for a workspace extension inside its extension.json manifest.

Parameters:
- `rootDir`: Workspace root directory.
- `extId`: Extension identifier or directory name.
- `enabled`: New enabled boolean state.

Returns: True when updated and written, false when extension was not found.

<a id="widgets"></a>
## Controllable & Custom Widgets

Widget builders, custom HTML widget registration, and upterm OSC 7771/7772 bidirectional events.

### `CustomWidgetDef`

```up
class CustomWidgetDef
```

Descriptor for a user-registered custom widget template usable in web UI and upterm.

Fields:
- `kind: str`
- `title: str`
- `defaultValue: str`
- `htmlTemplate: str`

### `CustomWidgetDef.init`

```up
func CustomWidgetDef.init(kind: str, title: str, defaultValue: str, htmlTemplate: str) -> CustomWidgetDef
```

Construct a CustomWidgetDef.

Parameters:
- `kind`: Unique custom widget kind identifier (for example "knob" or "matrix-editor").
- `title`: Human-readable widget display name.
- `defaultValue`: Default serialized value.
- `htmlTemplate`: HTML template string supporting {{varName}}, {{label}}, and {{value}} placeholders.

### `CustomWidgetDef.render`

```up
func CustomWidgetDef.render(spec: WidgetSpec) -> str
```

Render this custom widget definition into HTML for a concrete WidgetSpec instance.

Parameters:
- `spec`: Live WidgetSpec binding.

Returns: Rendered HTML fragment.

### `WidgetRegistry`

```up
class WidgetRegistry
```

Registry holding custom widget definitions alongside built-in slider, select, checkbox, toggle, text, number, and button controls.

Fields:
- `customDefs: Map<str, CustomWidgetDef>`

### `WidgetRegistry.init`

```up
func WidgetRegistry.init() -> WidgetRegistry
```

Initialize an empty WidgetRegistry.

### `WidgetRegistry.defineWidget`

```up
func WidgetRegistry.defineWidget(kind: str, title: str, defaultValue: str, htmlTemplate: str) -> nil
```

Register a reusable custom widget type.

Parameters:
- `kind`: Custom widget kind tag.
- `title`: Human-readable display title.
- `defaultValue`: Default serialized value.
- `htmlTemplate`: HTML markup template using {{varName}}, {{label}}, {{value}}.

### `WidgetRegistry.hasCustom`

```up
func WidgetRegistry.hasCustom(kind: str) -> bool
```

Check whether a custom widget kind is registered.

Parameters:
- `kind`: Widget kind tag.

Returns: True if defined in the registry.

### `WidgetRegistry.renderWidgetHtml`

```up
func WidgetRegistry.renderWidgetHtml(spec: WidgetSpec) -> str
```

Render a WidgetSpec using a registered custom template when available, or a built-in interactive HTML control.

Parameters:
- `spec`: WidgetSpec instance.

Returns: HTML control string.

### `sliderWidget`

```up
func sliderWidget(varName: str, label: str, minVal: float, maxVal: float, stepVal: float, initial: float) -> WidgetSpec
```

Create a numeric slider WidgetSpec bound to varName.

Parameters:
- `varName`: Target up variable name.
- `label`: Visible UI label.
- `minVal`: Minimum slider value.
- `maxVal`: Maximum slider value.
- `stepVal`: Step increment.
- `initial`: Initial numeric value.

Returns: Configured WidgetSpec.

### `rangeWidget`

```up
func rangeWidget(varName: str, label: str, minVal: float, maxVal: float, stepVal: float, initialLo: float, initialHi: float) -> WidgetSpec
```

Create a dual-bound range WidgetSpec bound to varName (injects varName_min, varName_max, and varName).

Parameters:
- `varName`: Target up variable name.
- `label`: Visible UI label.
- `minVal`: Minimum allowed bound.
- `maxVal`: Maximum allowed bound.
- `stepVal`: Step increment.
- `initialLo`: Initial lower bound.
- `initialHi`: Initial upper bound.

Returns: Configured WidgetSpec.

### `selectWidget`

```up
func selectWidget(varName: str, label: str, options: List<str>, initial: str) -> WidgetSpec
```

Create a dropdown select WidgetSpec bound to varName.

Parameters:
- `varName`: Target up variable name.
- `label`: Visible UI label.
- `options`: Allowed string options.
- `initial`: Initial selected option.

Returns: Configured WidgetSpec.

### `toggleWidget`

```up
func toggleWidget(varName: str, label: str, initial: bool) -> WidgetSpec
```

Create a boolean toggle/checkbox WidgetSpec bound to varName.

Parameters:
- `varName`: Target up variable name.
- `label`: Visible UI label.
- `initial`: Initial boolean state.

Returns: Configured WidgetSpec.

### `buttonWidget`

```up
func buttonWidget(varName: str, label: str) -> WidgetSpec
```

Create an action button WidgetSpec bound to varName.

Parameters:
- `varName`: Target up variable name.
- `label`: Button caption.

Returns: Configured WidgetSpec.

### `encodeUptermWidgetOsc`

```up
func encodeUptermWidgetOsc(cellId: str, spec: WidgetSpec) -> str
```

Encode a WidgetSpec as an upterm OSC 7771 escape sequence for web-grade inline terminal controls.

Parameters:
- `cellId`: Owning notebook cell ID.
- `spec`: WidgetSpec to expose in upterm.

Returns: OSC 7771 framed escape sequence.

### `UptermEvent`

```up
class UptermEvent
```

Parsed incoming interaction event sent back from upterm via OSC 7772.

Fields:
- `valid: bool`
- `eventType: str`
- `targetId: str`
- `value: str`
- `cellId: str`

### `UptermEvent.init`

```up
func UptermEvent.init(valid: bool, eventType: str, targetId: str, value: str, cellId: str) -> UptermEvent
```

Construct an UptermEvent.

Parameters:
- `valid`: True if the input line was a valid OSC 7772 frame.
- `eventType`: Event verb (for example "widget_change").
- `targetId`: Widget variable name or cell ID.
- `value`: New serialized value.
- `cellId`: Optional cell ID.

### `parseUptermEventLine`

```up
func parseUptermEventLine(line: str) -> UptermEvent
```

Parse an incoming stdin line from upterm for an OSC 7772 interactive widget event.

Parameters:
- `line`: Raw line read from stdin.

Returns: Parsed UptermEvent (valid == false for ordinary user input).

<a id="visualizers"></a>
## Ecosystem Visualizers & Syntax Highlighting

Rich HTML and upterm OSC 7770 visualizers for up.plot, up.data, up.num, up.audio, up.image, and up.ml plus up syntax highlighters.

### `visEscapeHtml`

```up
func visEscapeHtml(s: str) -> str
```

Escape HTML special characters for visualizer markup.

Parameters:
- `s`: Raw text.

Returns: HTML-escaped string.

### `isUpKeyword`

```up
func isUpKeyword(tok: str) -> bool
```

Check whether an identifier is a reserved keyword in up.

Parameters:
- `tok`: Identifier token.

Returns: True when keyword.

### `visIsIdent`

```up
func visIsIdent(b: int) -> bool
```

Check whether a byte belongs to an ASCII identifier.

Parameters:
- `b`: ASCII byte code.

Returns: True when letter, digit, or underscore.

### `str.highlightUpHtml`

```up
func str.highlightUpHtml() -> str
```

Highlight this up source code string into UpLight semantic HTML spans.

Returns: Highlighted HTML inner markup.

### `str.highlightUpAnsi`

```up
func str.highlightUpAnsi(ansi: bool) -> str
```

Highlight this up source code string with ANSI color codes for terminal rendering.

Parameters:
- `ansi`: Enable ANSI escape sequences when true.

Returns: Highlighted terminal string.

### `highlightUpHtml`

```up
func highlightUpHtml(code: str) -> str
```

Highlight up source code into semantic HTML spans for web notebook cells.

Parameters:
- `code`: Source code string.

Returns: Highlighted HTML inner markup.

### `highlightUpAnsi`

```up
func highlightUpAnsi(code: str, ansi: bool) -> str
```

Highlight up source code with semantic ANSI color codes for console REPL and terminal rendering.

Parameters:
- `code`: Source code string.
- `ansi`: Enable ANSI escape sequences when true.

Returns: Highlighted terminal string.

### `renderCellOutputHtml`

```up
func renderCellOutputHtml(out: CellOutput) -> str
```

Render any rich CellOutput (up.plot, up.data, up.num, up.audio, up.image, up.ml, SVG, PNG, HTML, text) into web-grade HTML.

Parameters:
- `out`: CellOutput MIME record.

Returns: Rendered HTML fragment string.

### `encodeUptermOutputOsc`

```up
func encodeUptermOutputOsc(out: CellOutput) -> str
```

Encode a CellOutput as an upterm OSC 7770 rich-output escape sequence for inline terminal rendering.

Parameters:
- `out`: CellOutput MIME record.

Returns: OSC 7770 framed escape string.

<a id="repl"></a>
## Interactive Console REPL

Cell-by-cell console REPL, embedded command execution, and reactive upterm event handling.

### `ReplSession`

```up
class ReplSession
```

Stateful interactive notebook REPL session supporting cell-by-cell authoring, execution, file browsing, and upterm widget sync.

Fields:
- `notebook: Notebook`
- `filePath: str`
- `rootDir: str`
- `activeCellIdx: int`
- `uptermMode: bool`

### `ReplSession.init`

```up
func ReplSession.init(nb: Notebook, filePath: str, rootDir: str) -> ReplSession
```

Initialize a ReplSession bound to a Notebook and workspace directory.

Parameters:
- `nb`: Active Notebook instance.
- `filePath`: Target .upnb path for :save.
- `rootDir`: Workspace root for :ls and :open.

### `ReplSession.evalLine`

```up
func ReplSession.evalLine(rawLine: str) -> str
```

Execute a single REPL command or inline up code snippet and return formatted output.

Parameters:
- `rawLine`: User input line (colon command, OSC 7772 upterm event, or up code to append and run).

Returns: Formatted response string for console display.

### `execEmbeddedConsole`

```up
func execEmbeddedConsole(cmd: str) -> str
```

Execute a short command for the embedded notebook console and capture stdout/stderr safely.

Parameters:
- `cmd`: Shell command string.

Returns: Captured command output.

<a id="server"></a>
## Interactive HTTP Server

Authenticated local web notebook workspace with file explorer, cell CRUD, embedded console, and REST API.

### `NoteHttpResponse`

```up
class NoteHttpResponse
```

HTTP response tuple produced by the upnote request router.

Fields:
- `statusCode: int`
- `statusText: str`
- `contentType: str`
- `extraHeaders: str`
- `body: str`

### `NoteHttpResponse.init`

```up
func NoteHttpResponse.init(statusCode: int, statusText: str, contentType: str, body: str) -> NoteHttpResponse
```

Construct a NoteHttpResponse.

Parameters:
- `statusCode`: HTTP status code (200, 400, 401, 404).
- `statusText`: HTTP reason phrase.
- `contentType`: MIME content type header value.
- `body`: Response payload string.

### `NoteHttpResponse.withHeader`

```up
func NoteHttpResponse.withHeader(line: str) -> NoteHttpResponse
```

Attach an additional HTTP response header line (for example Set-Cookie or Cache-Control).

Parameters:
- `line`: Header line without trailing CRLF.

Returns: This NoteHttpResponse for chaining.

### `NoteHttpResponse.toWire`

```up
func NoteHttpResponse.toWire() -> str
```

Format this response as an HTTP/1.1 wire payload.

Returns: Complete HTTP/1.1 response string.

### `NoteServerContext`

```up
class NoteServerContext
```

Server runtime context holding the active Notebook, active workspace path, workspace root, auth policy, widget registry, and streaming event log.

Fields:
- `nb: Notebook`
- `activePath: str`
- `rootDir: str`
- `auth: AuthConfig`
- `widgets: WidgetRegistry`
- `lastWallUs: int`
- `eventSeq: int`
- `eventLog: List<KernelEvent>`
- `cancelFile: str`

### `NoteServerContext.init`

```up
func NoteServerContext.init(nb: Notebook, rootDir: str, auth: AuthConfig) -> NoteServerContext
```

Initialize a NoteServerContext.

Parameters:
- `nb`: Live Notebook instance.
- `rootDir`: Workspace directory root for the file explorer.
- `auth`: Authentication configuration (password and/or bearer token).

### `NoteServerContext.recordEvents`

```up
func NoteServerContext.recordEvents(evs: List<KernelEvent>) -> nil
```

Append kernel execution events into the bounded server SSE stream ring buffer.

Parameters:
- `evs`: List of KernelEvent items from a kernel run.

### `eventsToJsonArray`

```up
func eventsToJsonArray(evs: List<KernelEvent>) -> str
```

Serialize a list of KernelEvent items into a JSON array string.

Parameters:
- `evs`: List of KernelEvent records.

Returns: JSON array string.

### `decodeSimpleQuery`

```up
func decodeSimpleQuery(raw: str) -> str
```

Decode minimal percent-encoded query path characters (%2F, %20) for workspace directory requests.

Parameters:
- `raw`: Raw query value string.

Returns: Decoded path string.

### `extensionAssetContentType`

```up
func extensionAssetContentType(assetPath: str) -> str
```

Resolve HTTP Content-Type for a third-party extension asset file.

Parameters:
- `assetPath`: Extension-relative file path.

Returns: MIME Content-Type header string.

### `renderLiveNotebookAppHtml`

```up
func renderLiveNotebookAppHtml(ctx: NoteServerContext) -> str
```

Build the HTML shell for the uptrans-compiled live interactive Notebook Studio webview served at "/".

Parameters:
- `ctx`: Active NoteServerContext.

Returns: Complete HTML shell loading Gilroy fonts, UpLight CSS, and /assets/upnote-app.js.

### `routeNoteContext`

```up
func routeNoteContext(ctx: NoteServerContext, method: str, reqPath: str, rawHeaders: str, body: str) -> NoteHttpResponse
```

Route an incoming HTTP request with authentication, uptrans live webview assets, SSE stream, profiling, DAG, file explorer CRUD, extensions host, cell CRUD, console REPL, and reactive widgets.

Parameters:
- `ctx`: Active NoteServerContext.
- `method`: HTTP verb ("GET" or "POST").
- `reqPath`: Request path (for example "/", "/assets/upnote-app.js", "/api/notebook", "/api/extensions").
- `rawHeaders`: Raw HTTP header block for bearer/cookie extraction.
- `body`: Request body string.

Returns: NoteHttpResponse ready to serialize.

### `routeNoteRequest`

```up
func routeNoteRequest(nb: Notebook, method: str, path: str, body: str) -> NoteHttpResponse
```

Route an unauthenticated HTTP method, path, and body against a Notebook (compatibility wrapper).

Parameters:
- `nb`: Live Notebook instance.
- `method`: HTTP verb ("GET" or "POST").
- `path`: Request path.
- `body`: Request body string.

Returns: NoteHttpResponse ready to serialize.

### `handleRawHttpContext`

```up
func handleRawHttpContext(ctx: NoteServerContext, rawReq: str) -> str
```

Parse a raw HTTP/1.1 request buffer and dispatch it through routeNoteContext.

Parameters:
- `ctx`: Active NoteServerContext.
- `rawReq`: Raw HTTP request text.

Returns: Formatted HTTP/1.1 wire response.

### `handleRawHttp`

```up
func handleRawHttp(nb: Notebook, rawReq: str) -> str
```

Parse a raw HTTP/1.1 request buffer for an unauthenticated Notebook (compatibility wrapper).

Parameters:
- `nb`: Live Notebook instance.
- `rawReq`: Raw HTTP request text.

Returns: Formatted HTTP/1.1 wire response.

### `parseHttpContentLength`

```up
func parseHttpContentLength(headers: str) -> int
```

Extract the integer Content-Length header from an HTTP header block, or 0 when absent.

Parameters:
- `headers`: Raw HTTP header block before CRLFCRLF.

Returns: Declared Content-Length in bytes.

### `serveNotebookSession`

```up
func serveNotebookSession(nb: Notebook, activePath: str, rootDir: str, port: int, password: str, token: str, maxRequests: int) -> int
```

Serve a Notebook over HTTP with active file path tracking, optional password/token authentication, and workspace explorer.

Parameters:
- `nb`: Live Notebook instance.
- `activePath`: Workspace-relative path of the initially opened notebook.
- `rootDir`: Workspace directory root.
- `port`: TCP port to bind (0 selects an ephemeral OS port).
- `password`: Optional workspace password.
- `token`: Optional static API bearer token.
- `maxRequests`: Stop after serving this many requests (0 runs forever).

Returns: Bound port number.

### `serveNotebookSecure`

```up
func serveNotebookSecure(nb: Notebook, rootDir: str, port: int, password: str, token: str, maxRequests: int) -> int
```

Serve a Notebook over HTTP with optional password/token authentication and workspace explorer.

Parameters:
- `nb`: Live Notebook instance.
- `rootDir`: Workspace directory root.
- `port`: TCP port to bind (0 selects an ephemeral OS port).
- `password`: Optional workspace password.
- `token`: Optional static API bearer token.
- `maxRequests`: Stop after serving this many requests (0 runs forever).

Returns: Bound port number.

### `serveNotebook`

```up
func serveNotebook(nb: Notebook, port: int, maxRequests: int) -> int
```

Serve a Notebook over HTTP on 127.0.0.1:port for maxRequests requests (0 = serve indefinitely).

Parameters:
- `nb`: Live Notebook instance.
- `port`: TCP port to bind (0 selects an ephemeral OS port).
- `maxRequests`: Stop after serving this many requests (0 = serve indefinitely).

Returns: Bound port number.

### `serveNotebookFile`

```up
func serveNotebookFile(path: str, port: int, maxRequests: int) -> int
```

Load a .upnb file from disk and serve it over HTTP on 127.0.0.1:port.

Parameters:
- `path`: Path to a .upnb notebook file.
- `port`: TCP port to bind.
- `maxRequests`: Stop after serving this many requests (0 runs forever).

Returns: Bound port number.

<a id="cli"></a>
## CLI Commands

Subcommands for init, run, profile, repl, render, export, check, serve, and version.

### `upnoteVersion`

```up
func upnoteVersion() -> str
```

Return the current semantic version string of upnote.

Returns: Semantic version string (for example "0.2.0").

### `upnoteHelpText`

```up
func upnoteHelpText() -> str
```

Return concise CLI usage help text.

Returns: Multi-line help string.

### `runCli`

```up
func runCli(args: List<str>) -> int
```

Execute a CLI invocation given argv (excluding program name) and return an exit status code.

Parameters:
- `args`: Command-line arguments list.

Returns: Process exit code (0 on success, non-zero on error).
