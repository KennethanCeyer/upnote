# upnote API Reference

Complete API reference for `upnote` covering 49 exported symbols across 7 modules.

## Modules

| Module | Source | Symbols | Description |
| --- | --- | ---: | --- |
| [CLI Entry Point](#main) | `src/main.up` | 1 | Native binary entry point forwarding OS arguments to runCli. |
| [Notebook Document Model](#model) | `src/model.up` | 20 | Notebook, Cell, CellOutput MIME records, interactive WidgetSpec controls, and .upnb/.ipynb codecs. |
| [Reactive Dependency DAG](#dag) | `src/dag.up` | 9 | Symbol extraction, cycle detection, Kahn parallel wave scheduling, and downstream invalidation. |
| [Native up Kernel](#kernel) | `src/kernel.up` | 7 | Cell evaluation with widget injection, session prelude accumulation, rich UPNOTE_MIME capture, and timing profiler. |
| [Notebook Exporters](#export) | `src/export.up` | 2 | Standalone Light/Dark HTML, GitHub Markdown, runnable .up scripts, and terminal rendering. |
| [Local HTTP Server](#server) | `src/server.up` | 7 | Lightweight TCP/HTTP notebook API server supporting live runs, widget updates, and HTML previews. |
| [CLI Commands](#cli) | `src/cli.up` | 3 | Subcommands for init, run, render, export, check, serve, and version. |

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
- `mime`: MIME type (for example "text/plain", "image/svg+xml", "application/vnd.up.table+json", "application/vnd.up.plot+json", "audio/wav", "video/mp4").
- `data`: Output content (plain text, HTML, SVG, JSON, or data URL).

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
- `kind`: Widget kind ("slider", "select", "checkbox", or "text").
- `label`: Human-readable UI label.
- `value`: Current serialized value.
- `minVal`: Numeric minimum (for slider).
- `maxVal`: Numeric maximum (for slider).
- `step`: Numeric step increment (for slider).
- `options`: Choice values (for select).

### `Cell`

```up
class Cell
```

Individual notebook cell (code, markdown, or interactive control).

Fields:
- `id: str`
- `kind: str`
- `source: str`
- `execCount: int`
- `durationMs: int`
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

### `Notebook`

```up
class Notebook
```

Reactive notebook document containing metadata, ordered cells, and execution profile.

Fields:
- `title: str`
- `author: str`
- `language: str`
- `cells: List<Cell>`

### `Notebook.init`

```up
func Notebook.init(title: str, author: str) -> Notebook
```

Construct a Notebook document.

Parameters:
- `title`: Notebook title.
- `author`: Author label.

### `Notebook.addCell`

```up
func Notebook.addCell(cell: Cell) -> Notebook
```

Append a cell to the notebook.

Parameters:
- `cell`: Cell instance to append.

Returns: This Notebook for chaining.

### `Notebook.findCell`

```up
func Notebook.findCell(id: str) -> int
```

Find the index of a cell by ID, or -1 if absent.

Parameters:
- `id`: Cell identifier.

Returns: Zero-based index or -1.

### `Notebook.setWidgetValue`

```up
func Notebook.setWidgetValue(varName: str, newValue: str) -> bool
```

Update the current value of a named widget control across the notebook.

Parameters:
- `varName`: Bound widget variable name.
- `newValue`: New serialized value string.

Returns: True if a matching widget was found and updated.

### `Notebook.toUpnbJson`

```up
func Notebook.toUpnbJson() -> str
```

Serialize the notebook into the native .upnb JSON format.

Returns: JSON string representing the full notebook document.

### `Notebook.toIpynbJson`

```up
func Notebook.toIpynbJson() -> str
```

Export the notebook as a Jupyter nbformat v4 (.ipynb) JSON document.

Returns: Valid .ipynb JSON string.

### `parseUpnbJson`

```up
func parseUpnbJson(text: str) -> Notebook
```

Parse a native .upnb JSON string into a Notebook instance.

Parameters:
- `text`: Raw .upnb JSON text.

Returns: Parsed Notebook document.

### `readNotebook`

```up
func readNotebook(path: str) -> Notebook
```

Read a .upnb notebook file from disk.

Parameters:
- `path`: Path to a .upnb file.

Returns: Parsed Notebook document.

### `writeNotebook`

```up
func writeNotebook(path: str, nb: Notebook) -> nil
```

Write a Notebook document to a .upnb file on disk.

Parameters:
- `path`: Destination .upnb file path.
- `nb`: Notebook to save.

### `createStarterNotebook`

```up
func createStarterNotebook(title: str) -> Notebook
```

Create a starter interactive notebook showcasing markdown, reactive slider controls, and live code.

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

### `extractCellDefs`

```up
func extractCellDefs(cell: Cell) -> List<str>
```

Extract top-level assigned variable names and function names defined by a cell.

Parameters:
- `cell`: Notebook Cell to inspect.

Returns: List of defined symbol names.

### `extractIdentifiers`

```up
func extractIdentifiers(src: str) -> List<str>
```

Extract all identifier tokens appearing in a code cell.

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

### `DagPlan.init`

```up
func DagPlan.init(hasCycle: bool, order: List<int>, waves: List<List<int>>, deps: List<List<int>>) -> DagPlan
```

Initialize a DagPlan.

Parameters:
- `hasCycle`: True when a circular cell dependency was detected.
- `order`: Topologically sorted cell indices.
- `waves`: Parallel execution waves (cells in the same wave are mutually independent).
- `deps`: Direct upstream dependency index list per cell.

### `buildNotebookDag`

```up
func buildNotebookDag(nb: Notebook) -> DagPlan
```

Build the reactive dependency graph and parallel wave plan for a Notebook.

Parameters:
- `nb`: Input Notebook.

Returns: DagPlan containing topological order, parallel waves, and cycle status.

### `reactiveDownstream`

```up
func reactiveDownstream(plan: DagPlan, startIdx: int) -> List<int>
```

Compute the ordered list of downstream cell indices affected when startIdx changes.

Parameters:
- `plan`: Precomputed DagPlan.
- `startIdx`: Index of the modified cell or widget.

Returns: Downstream cell indices in topological execution order.

<a id="kernel"></a>
## Native up Kernel

Cell evaluation with widget injection, session prelude accumulation, rich UPNOTE_MIME capture, and timing profiler.

### `widgetDeclLine`

```up
func widgetDeclLine(w: WidgetSpec) -> str
```

Format a widget control binding as a typed up variable declaration for kernel injection.

Parameters:
- `w`: WidgetSpec descriptor.

Returns: Single line of valid up code declaring the bound variable.

### `parseRichOutputs`

```up
func parseRichOutputs(rawOut: str) -> List<CellOutput>
```

Parse raw stdout lines from a cell execution into rich MIME CellOutput entries. Lines prefixed with "UPNOTE_MIME:<mime>:" emit structured outputs (SVG, HTML, table JSON, plot JSON, audio, video).

Parameters:
- `rawOut`: Combined stdout text captured from up run.

Returns: List of parsed CellOutput entries.

### `RunSummary`

```up
class RunSummary
```

Summary telemetry produced after running a Notebook through the kernel.

Fields:
- `cellsExecuted: int`
- `cellsFailed: int`
- `totalDurationMs: int`
- `waves: int`

### `RunSummary.init`

```up
func RunSummary.init(cellsExecuted: int, cellsFailed: int, totalDurationMs: int, waves: int) -> RunSummary
```

Construct a RunSummary record.

Parameters:
- `cellsExecuted`: Count of code/control cells run.
- `cellsFailed`: Count of cells that returned an error.
- `totalDurationMs`: Total wall-clock runtime in milliseconds.
- `waves`: Number of DAG execution waves scheduled.

### `resolveUpCompiler`

```up
func resolveUpCompiler() -> str
```

Resolve the up compiler executable path for notebook cell evaluation.

Returns: Path or command name for up.

### `executeCodeCell`

```up
func executeCodeCell(preludeImports: List<str>, preludeBody: List<str>, cell: Cell, runNum: int) -> bool
```

Execute a single cell inside an isolated temporary .up wrapper with accumulated session prelude.

Parameters:
- `preludeImports`: Import statements collected across upstream cells.
- `preludeBody`: Variable/helper statements from upstream cells and widgets.
- `cell`: Target Cell to execute and populate with outputs and timing.
- `runNum`: Monotonic execution counter.

Returns: True on success, false on compilation/runtime error.

### `runNotebook`

```up
func runNotebook(nb: Notebook) -> RunSummary
```

Execute all cells in a Notebook in reactive DAG order, recording rich outputs and profiling durations.

Parameters:
- `nb`: Notebook to execute in place.

Returns: RunSummary telemetry record.

<a id="export"></a>
## Notebook Exporters

Standalone Light/Dark HTML, GitHub Markdown, runnable .up scripts, and terminal rendering.

### `noteHtmlEscape`

```up
func noteHtmlEscape(s: str) -> str
```

Escape HTML special characters for safe DOM injection.

Parameters:
- `s`: Raw text string.

Returns: HTML-escaped string.

### `exportHtml`

```up
func exportHtml(nb: Notebook) -> str
```

Export a Notebook to a clean standalone interactive HTML document with Light/Dark theme support.

Parameters:
- `nb`: Notebook to export.

Returns: Complete HTML string.

<a id="server"></a>
## Local HTTP Server

Lightweight TCP/HTTP notebook API server supporting live runs, widget updates, and HTML previews.

### `NoteHttpResponse`

```up
class NoteHttpResponse
```

HTTP response tuple produced by the upnote request router.

Fields:
- `statusCode: int`
- `statusText: str`
- `contentType: str`
- `body: str`

### `NoteHttpResponse.init`

```up
func NoteHttpResponse.init(statusCode: int, statusText: str, contentType: str, body: str) -> NoteHttpResponse
```

Construct a NoteHttpResponse.

Parameters:
- `statusCode`: HTTP status code (200, 400, 404).
- `statusText`: HTTP reason phrase.
- `contentType`: MIME content type header value.
- `body`: Response payload string.

### `NoteHttpResponse.toWire`

```up
func NoteHttpResponse.toWire() -> str
```

Format this response as an HTTP/1.1 wire payload.

Returns: Complete HTTP/1.1 response string.

### `routeNoteRequest`

```up
func routeNoteRequest(nb: Notebook, method: str, path: str, body: str) -> NoteHttpResponse
```

Route an incoming HTTP method, path, and request body against an active Notebook.

Parameters:
- `nb`: Live Notebook instance.
- `method`: HTTP verb ("GET" or "POST").
- `path`: Request path (for example "/", "/api/health", "/api/notebook", "/api/run", "/api/widget").
- `body`: Request body string.

Returns: NoteHttpResponse ready to serialize.

### `handleRawHttp`

```up
func handleRawHttp(nb: Notebook, rawReq: str) -> str
```

Parse a raw HTTP/1.1 request buffer and dispatch it through routeNoteRequest.

Parameters:
- `nb`: Live Notebook instance.
- `rawReq`: Raw HTTP request text.

Returns: Formatted HTTP/1.1 wire response.

### `serveNotebook`

```up
func serveNotebook(nb: Notebook, port: int, maxRequests: int) -> int
```

Serve a Notebook over HTTP on 127.0.0.1:port for maxRequests requests (0 = serve indefinitely).

Parameters:
- `nb`: Live Notebook instance.
- `port`: TCP port to bind (0 selects an ephemeral OS port).
- `maxRequests`: Stop after serving this many requests (0 runs forever).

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

Subcommands for init, run, render, export, check, serve, and version.

### `upnoteVersion`

```up
func upnoteVersion() -> str
```

Return the current semantic version string of upnote.

Returns: Semantic version string (for example "0.1.0").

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
