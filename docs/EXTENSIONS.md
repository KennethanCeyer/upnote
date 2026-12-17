# Third-Party Extension Guide

`upnote` exposes a unified Studio Extension SDK (`window.UpNote.extensions`) backed by automatic workspace discovery in `upnote serve`. Third-party extensions use the exact same registration API as built-in `up`, `up.data`, `up.num`, and `up.plot` extensions and can contribute across three extension points:

1. **Source Code Syntax Highlighting**: register custom language tokenizers mapped directly to `UpLight` semantic CSS tokens.
2. **Output Widgets and MIME Renderers**: register custom interactive visualizers for any `UPNOTE_MIME:<mime>:<payload>` output.
3. **Workspace UI Contributions**: extend the top Menu Bar, icon-only Toolbar, per-cell action strip, left Sidebar panels, and bottom Status Bar.

## Quick Start with the CLI

Scaffold a working third-party extension inside your workspace:

```bash
upnote ext init acme-metrics --name "Acme Metrics Pack"
upnote ext list
```

This creates `.upnote/extensions/acme-metrics/` with:

```text
.upnote/extensions/acme-metrics/
├── extension.json   # Manifest declaring metadata, entry script, stylesheet, and contributions
├── index.js         # Extension activation script registering highlighters, widgets, and UI hooks
└── style.css        # Theme-adaptive CSS using upnote monochrome variables (--bg, --surf, --fg, --border)
```

Restart or click **Extensions -> Reload Workspace Extensions** inside `upnote serve` to activate immediately. A complete reference extension ships in [examples/extensions/metrics-pack](../examples/extensions/metrics-pack/index.js).

## Extension Discovery and Manifest Schema

When `upnote serve` starts, it scans:

1. `<workspace>/.upnote/extensions/*/extension.json` (workspace extensions)
2. `<workspace>/examples/extensions/*/extension.json` (bundled example extensions)

Discovered extensions are served over `GET /api/extensions` and their static assets over `GET /extensions/<id>/<file>` with strict path-traversal protection.

### `extension.json` Reference

```json
{
  "id": "acme.metrics-pack",
  "name": "Metrics and Outline Pack",
  "version": "1.0.0",
  "description": "SQL syntax highlighting, KPI metric cards, and workspace outline.",
  "author": "Acme Analytics",
  "entry": "index.js",
  "style": "style.css",
  "enabled": true,
  "contributes": {
    "languages": ["sql", "promql"],
    "mimeTypes": ["application/vnd.upnote.metric+json"],
    "uiSlots": ["menu", "toolbar", "cellAction", "sidebar", "statusBar"]
  }
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique dot-separated extension identifier (no `/`, `\`, or `..`) |
| `name` | `string` | Yes | Display name shown in the Extensions Manager tab |
| `version` | `string` | Yes | Semantic version string |
| `description` | `string` | No | Concise capability summary |
| `author` | `string` | No | Author or organization label |
| `entry` | `string` | Yes | Relative JavaScript file loaded by the Studio Extension Host |
| `style` | `string` | No | Optional relative CSS stylesheet injected before `entry` |
| `enabled` | `boolean` | No | Default activation state (defaults to `true`) |
| `contributes` | `object` | No | Declarative summary of `languages`, `mimeTypes`, and `uiSlots` |

## 1. Source Code Syntax Highlighting Extensions

Register a syntax highlighter with `ctx.registerSyntaxHighlighter(...)`. Registered language IDs automatically appear in each code cell's language selector, and every returned token maps directly to `@kennethanceyer/uplight` CSS variables so light and dark themes stay consistent without hardcoding colors.

```js
window.UpNote.extensions.register({
  id: "acme.sql-syntax",
  name: "SQL Syntax Pack",
  version: "1.0.0",
  activate(ctx) {
    ctx.registerSyntaxHighlighter({
      id: "sql",
      aliases: ["postgres", "sqlite"],
      tokenizeLine(line) {
        const keywords = new Set(["SELECT", "FROM", "WHERE", "GROUP", "BY", "ORDER", "LIMIT"]);
        const tokens = [];
        let i = 0;
        while (i < line.length) {
          if (line.slice(i, i + 2) === "--") {
            tokens.push({ text: line.slice(i), token: "cmt" });
            break;
          }
          if (/[A-Za-z_]/.test(line[i])) {
            let j = i + 1;
            while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
            const word = line.slice(i, j);
            tokens.push({
              text: word,
              token: keywords.has(word.toUpperCase()) ? "kw" : (line[j] === "(" ? "fn" : "")
            });
            i = j;
            continue;
          }
          tokens.push({ text: line[i], token: "" });
          i++;
        }
        return tokens;
      }
    });
  }
});
```

### UpLight Semantic Token Names

| Token Name | CSS Class | UpLight CSS Variable | Intended Usage |
| --- | --- | --- | --- |
| `"kw"` | `.tok-kw` | `--ul-syn-keyword` | Language keywords and control flow |
| `"type"` | `.tok-type` | `--ul-syn-type` | Types, classes, and structs |
| `"fn"` | `.tok-fn` | `--ul-syn-func` | Function and method calls |
| `"str"` | `.tok-str` | `--ul-syn-string` | String and character literals |
| `"num"` | `.tok-num` | `--ul-syn-number` | Numeric constants |
| `"prop"` | `.tok-prop` | `--ul-syn-property` | Object keys and field names |
| `"ann"` | `.tok-ann` | `--ul-syn-decorator` | Decorators and attributes |
| `"op"` | `.tok-op` | `--ul-syn-operator` | Operators and punctuation |
| `"cmt"` | `.tok-cmt` | `--ul-syn-comment` | Comments |
| `"tag"` | `.tok-tag` | `--ul-syn-tag` | Markup tags |
| `""` | (none) | `--ul-text-primary` | Plain identifiers and whitespace |

## 2. Output Widget and MIME Renderer Extensions

Any `up` code cell can emit structured rich outputs by writing a line prefixed with `UPNOTE_MIME:<mime>:<payload>`:

```up
print("UPNOTE_MIME:application/vnd.upnote.metric+json:{\"title\":\"Model KPIs\",\"metrics\":[{\"label\":\"Accuracy\",\"value\":\"96.4%\",\"delta\":\"+1.8%\"}]}")
```

Register a matching output renderer with `ctx.registerMimeRenderer(...)`. Higher `priority` values override lower-priority renderers for the same MIME type, allowing third-party extensions to customize or replace built-in visualizers cleanly.

```js
ctx.registerMimeRenderer({
  mime: "application/vnd.upnote.metric+json",
  priority: 50,
  render(rawData, host) {
    const payload = typeof rawData === "string" ? JSON.parse(rawData) : rawData;
    const cards = (payload.metrics || []).map((m) =>
      `<div class="ext-kpi-card">
        <div class="ext-kpi-lbl">${host.escapeHtml(m.label)}</div>
        <div class="ext-kpi-val">${host.escapeHtml(String(m.value))}</div>
      </div>`
    ).join("");
    return `<div class="ext-kpi-grid">${cards}</div>`;
  }
});
```

### Built-In Ecosystem MIME Schemas

| MIME Type | Ecosystem Package | Schema and Visualizer Behavior |
| --- | --- | --- |
| `application/vnd.up.table+json`, `application/vnd.up.data+json` | `up.data` | `{ columns: [{ name, dtype }], rows: [{ ... }] }`. Renders a searchable, sortable table with numeric magnitude bars and CSV download. |
| `application/vnd.up.tensor+json`, `application/vnd.up.num+json` | `up.num` | `{ title, dtype, shape, values, summary?, svg? }`. Renders a 2D monochrome heatmap grid (or 1D bar spectrum) with min/max/mean/L2 statistics. |
| `application/vnd.up.plot+json` | `up.plot` | `{ title, svg }` or `{ title, series: [{ name, values }] }`. Renders a theme-adaptive vector SVG figure with SVG download. |
| `application/vnd.up.audio+json`, `audio/*` | `up.audio` | `{ title, waveform?, audioDataUrl?, summary? }`. Inline audio player and Unicode amplitude waveform. |
| `application/vnd.up.image+json`, `image/*` | `up.image` | Inline raster preview or histogram SVG card. |
| `application/vnd.up.ml+json` | `up.ml` | Training curves, epoch metrics, and model summary card. |

## 3. UI Contribution Extensions

Extensions can contribute native controls into five Studio UI slots while staying aligned with the flat monochrome design system (use Remix Icon classes such as `ri-dashboard-3-line` and CSS variables `--bg`, `--surf`, `--surf2`, `--fg`, `--muted`, `--border`):

```js
activate(ctx) {
  // Top Menu Bar (Extensions dropdown)
  ctx.registerMenuItem({
    menu: "Extensions",
    label: "Insert KPI Cell",
    shortcut: "",
    run() {
      ctx.addCell("code", 'print("hello from extension")');
    }
  });

  // Icon-only Toolbar Action
  ctx.registerToolbarAction({
    id: "quick-kpi",
    icon: "ri-dashboard-3-line",
    title: "Insert KPI Metric Cell",
    run() {
      ctx.addCell("code", 'print("kpi")');
    }
  });

  // Per-Cell Action Strip Button
  ctx.registerCellAction({
    id: "copy-cell",
    icon: "ri-file-copy-line",
    title: "Copy cell source",
    run(cell) {
      navigator.clipboard.writeText(cell.source || "");
      ctx.setStatus(`Copied ${cell.id}`);
    }
  });

  // Left Sidebar Panel
  ctx.registerSidebarPanel({
    id: "outline",
    title: "Outline",
    icon: "ri-list-unordered",
    render(notebook, host) {
      const count = (notebook && notebook.cells) ? notebook.cells.length : 0;
      return `<div class="ext-outline-empty">${count} cells in notebook</div>`;
    }
  });

  // Bottom Status Bar Readout
  ctx.registerStatusBarItem({
    id: "line-counter",
    render(notebook) {
      const cells = (notebook && notebook.cells) || [];
      const lines = cells.reduce((acc, c) => acc + String(c.source || "").split("\n").length, 0);
      return `${lines} LOC`;
    }
  });
}
```

### Activation Context (`ctx`) Reference

| Method | Signature | Description |
| --- | --- | --- |
| `registerSyntaxHighlighter` | `(spec: { id, aliases?, tokenizeLine })` | Register a line tokenizer emitting `UpLight` semantic tokens |
| `registerMimeRenderer` | `(spec: { mime, mimes?, priority?, render })` | Register a rich output widget renderer |
| `registerMenuItem` | `(spec: { menu, label, icon?, shortcut?, run })` | Append a menu entry under the Extensions menu |
| `registerToolbarAction` | `(spec: { id, icon, title, run })` | Append an icon-only action to the top toolbar |
| `registerCellAction` | `(spec: { id, icon, title, run })` | Append an icon-only action to every cell header |
| `registerSidebarPanel` | `(spec: { id, title, icon?, render })` | Add a custom section to the left sidebar |
| `registerStatusBarItem` | `(spec: { id, render })` | Render a live readout in the bottom status bar |
| `addCell` | `(kind, source?, language?)` | Insert a new `code`, `markdown`, or `control` cell |
| `runCell` | `(cellId)` | Trigger reactive execution for a cell and its downstream DAG |
| `setStatus` | `(message)` | Update the header kernel status message |
| `getNotebook` | `() => Notebook` | Read the currently loaded notebook JSON object |
| `getTheme` | `() => "light" \| "dark"` | Read the active studio theme |
| `escapeHtml` | `(text) => string` | Escape untrusted text before returning HTML markup |

## Native Server-Side Widgets and `upterm` Bridge

In addition to browser Studio extensions, native `up` code can register custom reactive widget templates on `WidgetRegistry` (`src/widgets.up`):

```up
import { WidgetRegistry } from widgets

func registerCustomControls(reg: WidgetRegistry) {
    reg.defineWidget(
        "knob",
        "Rotary Gain",
        "0.5",
        "<div class=\"un-widget\" data-var=\"{{varName}}\"><label>{{label}}</label><input type=\"number\" step=\"0.05\" value=\"{{value}}\" onchange=\"upnoteSetWidget('{{varName}}', this.value)\" /></div>"
    )
}
```

When `TERM_PROGRAM=upterm`, `upnote render` and `upnote repl` emit `OSC 7770` for rich MIME outputs (`encodeUptermOutputOsc`) and `OSC 7771` for interactive controls (`encodeUptermWidgetOsc`), while listening for `OSC 7772` control events from `upterm` to re-run affected downstream DAG cells automatically.
