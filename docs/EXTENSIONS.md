# Architecture and Extension Guide

`upnote` follows a Clean Architecture split across document modeling (`src/model.up`), DAG scheduling (`src/dag.up`), kernel execution (`src/kernel.up`), authentication (`src/auth.up`), workspace file access (`src/files.up`), widget registry (`src/widgets.up`), rich visualizers (`src/visualizers.up`), console REPL (`src/repl.up`), and HTTP serving (`src/server.up`).

## Authoring Custom Controllable Widgets

Built-in widget builders (`sliderWidget`, `selectWidget`, `toggleWidget`, `buttonWidget`) cover standard controls. To add a custom interactive widget, register an HTML template on `WidgetRegistry` using `{{varName}}`, `{{label}}`, and `{{value}}` placeholders:

```up
import widgets
import model

func registerCustomControls(reg: WidgetRegistry) {
    reg.defineWidget(
        "knob",
        "Rotary Gain",
        "0.5",
        "<div class=\"un-widget\" data-var=\"{{varName}}\"><label>{{label}}</label><input type=\"number\" step=\"0.05\" value=\"{{value}}\" onchange=\"upnoteSetWidget('{{varName}}', this.value)\" /></div>"
    )
}
```

Any cell using `WidgetSpec("gain", "knob", "Gain", "0.5", 0.0, 1.0, 0.05, List<str>())` renders your custom control automatically in HTML exports and live web sessions, and sends reactive updates whenever `upnoteSetWidget(varName, value)` fires.

## Emitting Rich Ecosystem Visualizers from Any Cell

Cells emit rich outputs by printing a line prefixed with `UPNOTE_MIME:<mime>:<payload>`:

| MIME Type | Ecosystem Module | Expected Payload |
| --- | --- | --- |
| `application/vnd.up.plot+json` | `up.plot` | Output of `toUpnotePlotJson(fig)` or `show(fig)` |
| `application/vnd.up.table+json` | `up.data` | Output of `toUpnoteTableJson(df)` |
| `application/vnd.up.tensor+json` | `up.num` | JSON with `title`, `summary`, and optional `svg` heatmap |
| `application/vnd.up.audio+json` | `up.audio` | JSON with `title`, `summary`, and optional waveform `svg` |
| `application/vnd.up.image+json` | `up.image` | JSON with `title`, `summary`, and optional raster/histogram `svg` |
| `application/vnd.up.ml+json` | `up.ml` | JSON with `title`, `summary`, and optional training curve `svg` |
| `image/svg+xml`, `image/png`, `text/html` | Any | Raw inline vector SVG, base64 PNG, or HTML |

## Bidirectional `upterm` Integration (`OSC 7770` / `7771` / `7772`)

When `TERM_PROGRAM=upterm`, `upnote render` and `upnote repl` automatically emit:

- `OSC 7770;<json>\x07` for rich MIME outputs (`encodeUptermOutputOsc`)
- `OSC 7771;<json>\x07` for controllable widgets (`encodeUptermWidgetOsc`)

When a user adjusts a control inside `upterm`, `upterm` writes an `OSC 7772` event back to `upnote`'s stdin. `ReplSession.evalLine` parses it with `parseUptermEventLine`, updates the bound widget variable, and re-executes downstream DAG cells immediately.

## Adding Custom Syntax Highlighters

`src/visualizers.up` exposes `highlightUpHtml(code)` and `highlightUpAnsi(code, ansi)` with semantic token classes (`.tok-kw`, `.tok-fn`, `.tok-str`, `.tok-num`, `.tok-com`) aligned with `wrapup` Light and Dark theme tokens. Extend `isUpKeyword` or wrap a language dispatcher to highlight additional DSLs in both web cells and console output.
