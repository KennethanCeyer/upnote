// Reference third-party upnote Studio extension:
// Demonstrates all three extension mechanisms:
//   1. Source code syntax highlighting (UpLight semantic tokens)
//   2. Custom MIME output widget rendering
//   3. UI contributions (menu, toolbar, cell actions, sidebar panel, status bar)
(function () {
  if (!window.UpNote || !window.UpNote.extensions) return;

  const SQL_KEYWORDS = new Set([
    "SELECT", "FROM", "WHERE", "GROUP", "BY", "ORDER", "LIMIT", "OFFSET",
    "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE", "CREATE", "TABLE",
    "JOIN", "LEFT", "RIGHT", "INNER", "OUTER", "ON", "AS", "AND", "OR", "NOT",
    "IN", "IS", "NULL", "CASE", "WHEN", "THEN", "ELSE", "END", "DISTINCT",
    "HAVING", "UNION", "ALL", "ASC", "DESC", "WITH"
  ]);

  const SQL_TYPES = new Set([
    "INT", "INTEGER", "BIGINT", "FLOAT", "DOUBLE", "DECIMAL", "NUMERIC",
    "VARCHAR", "TEXT", "BOOLEAN", "DATE", "TIMESTAMP", "JSON", "JSONB"
  ]);

  window.UpNote.extensions.register({
    id: "upnote.example-metrics-pack",
    name: "Metrics & Outline Pack",
    version: "1.0.0",
    author: "upnote community",
    source: "example",
    description: "SQL/PromQL syntax highlighting, KPI metric card output widget, Notebook Outline sidebar, and Copy Cell action.",
    activate(ctx) {
      // 1. Source Code Syntax Highlighting Extension (mapped directly to UpLight tokens)
      ctx.registerSyntaxHighlighter({
        id: "sql",
        aliases: ["postgres", "sqlite", "promql"],
        tokenizeLine(line) {
          const out = [];
          let i = 0;
          const n = line.length;
          while (i < n) {
            if (line[i] === "-" && line[i + 1] === "-") {
              out.push({ text: line.slice(i), token: "cmt" });
              break;
            }
            const ch = line[i];
            if (ch === "'" || ch === '"') {
              let j = i + 1;
              while (j < n) {
                if (line[j] === "\\" && j + 1 < n) { j += 2; continue; }
                if (line[j] === ch) { j += 1; break; }
                j += 1;
              }
              out.push({ text: line.slice(i, j), token: "str" });
              i = j;
              continue;
            }
            if (ch >= "0" && ch <= "9") {
              let j = i + 1;
              while (j < n && ((line[j] >= "0" && line[j] <= "9") || line[j] === ".")) j++;
              out.push({ text: line.slice(i, j), token: "num" });
              i = j;
              continue;
            }
            if ((ch >= "A" && ch <= "Z") || (ch >= "a" && ch <= "z") || ch === "_") {
              let j = i + 1;
              while (j < n && /[A-Za-z0-9_]/.test(line[j])) j++;
              const word = line.slice(i, j);
              const upper = word.toUpperCase();
              let tok = "";
              if (SQL_KEYWORDS.has(upper)) tok = "kw";
              else if (SQL_TYPES.has(upper)) tok = "type";
              else if (line[j] === "(") tok = "fn";
              out.push({ text: word, token: tok });
              i = j;
              continue;
            }
            if ("=<>!+-*/().,;".includes(ch)) {
              out.push({ text: ch, token: "op" });
              i += 1;
              continue;
            }
            out.push({ text: ch, token: "" });
            i += 1;
          }
          return out;
        }
      });

      // 2. Output Widget / MIME Renderer Extension
      ctx.registerMimeRenderer({
        mime: "application/vnd.upnote.metric+json",
        priority: 50,
        render(rawData, host) {
          const payload = typeof rawData === "string" ? JSON.parse(rawData) : rawData;
          const items = Array.isArray(payload.metrics) ? payload.metrics : [payload];
          const title = payload.title
            ? `<div class="ext-kpi-hdr">${host.escapeHtml(payload.title)}</div>`
            : "";
          const cards = items.map((m) => {
            const pts = Array.isArray(m.sparkline) ? m.sparkline : [];
            let sparkSvg = "";
            if (pts.length > 1) {
              const mn = Math.min(...pts);
              const mx = Math.max(...pts);
              const span = mx - mn || 1;
              const poly = pts.map((v, idx) => {
                const x = (idx / (pts.length - 1)) * 120;
                const y = 24 - ((v - mn) / span) * 20;
                return `${x.toFixed(1)},${y.toFixed(1)}`;
              }).join(" ");
              sparkSvg = `<svg class="ext-kpi-spark" viewBox="0 0 120 26" width="120" height="26"><polyline fill="none" stroke="currentColor" stroke-width="1.6" points="${poly}" /></svg>`;
            }
            return `<div class="ext-kpi-card">
              <div class="ext-kpi-lbl">${host.escapeHtml(m.label || "Metric")}</div>
              <div class="ext-kpi-val">${host.escapeHtml(String(m.value != null ? m.value : "-"))}</div>
              ${m.delta ? `<div class="ext-kpi-delta">${host.escapeHtml(m.delta)}</div>` : ""}
              ${sparkSvg}
            </div>`;
          }).join("");
          return `<div class="ext-kpi-wrap">${title}<div class="ext-kpi-grid">${cards}</div></div>`;
        }
      });

      // 3. UI Contributions (Menu, Toolbar, Cell Action, Sidebar Panel, Status Bar)
      ctx.registerMenuItem({
        menu: "Extensions",
        label: "Insert KPI Metric Cell",
        run() {
          ctx.addCell(
            "code",
            'print("UPNOTE_MIME:application/vnd.upnote.metric+json:{\\"title\\":\\"Kernel Summary\\",\\"metrics\\":[{\\"label\\":\\"Throughput\\",\\"value\\":\\"48.2k/s\\",\\"delta\\":\\"+14.2%\\",\\"sparkline\\":[24,29,31,38,44,48]},{\\"label\\":\\"P99 Latency\\",\\"value\\":\\"2.1 ms\\",\\"delta\\":\\"-18.0%\\",\\"sparkline\\":[4.2,3.8,3.1,2.6,2.3,2.1]}]}")'
          );
        }
      });

      ctx.registerToolbarAction({
        id: "insert-kpi-cell",
        icon: "ri-dashboard-3-line",
        title: "Insert KPI Metric Cell (Metrics Pack)",
        run() {
          ctx.addCell(
            "code",
            'print("UPNOTE_MIME:application/vnd.upnote.metric+json:{\\"title\\":\\"Live KPIs\\",\\"metrics\\":[{\\"label\\":\\"Accuracy\\",\\"value\\":\\"96.4%\\",\\"delta\\":\\"+1.8%\\",\\"sparkline\\":[88,91,93,95,96,96.4]},{\\"label\\":\\"Loss\\",\\"value\\":\\"0.114\\",\\"delta\\":\\"-0.042\\",\\"sparkline\\":[0.62,0.41,0.28,0.19,0.14,0.114]}]}")'
          );
        }
      });

      ctx.registerCellAction({
        id: "copy-cell-source",
        icon: "ri-file-copy-line",
        title: "Copy cell source",
        run(cell) {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(cell.source || "").catch(() => {});
          }
          ctx.setStatus(`Copied ${cell.id} source`);
        }
      });

      ctx.registerSidebarPanel({
        id: "outline",
        title: "Outline",
        icon: "ri-list-unordered",
        render(nb, host) {
          const cells = (nb && nb.cells) || [];
          const headings = [];
          for (let i = 0; i < cells.length; i++) {
            const c = cells[i];
            if (c.kind === "markdown") {
              const lines = String(c.source || "").split("\n");
              for (let j = 0; j < lines.length; j++) {
                const ln = lines[j].trim();
                if (ln.startsWith("#")) {
                  headings.push({ id: c.id, text: ln.replace(/^#+\s*/, ""), kind: "md" });
                  break;
                }
              }
            } else if (c.kind === "code") {
              const first = String(c.source || "").split("\n")[0].trim().slice(0, 32);
              headings.push({ id: c.id, text: `[${c.execCount > 0 ? c.execCount : " "}] ${first || c.id}`, kind: "code" });
            }
          }
          if (headings.length === 0) {
            return `<div class="ext-outline-empty">No sections yet</div>`;
          }
          return `<div class="ext-outline-list">${headings.map((h) =>
            `<button type="button" class="ext-outline-item" onclick="window.upnoteFocusCell('${host.escapeHtml(h.id)}')">${host.escapeHtml(h.text)}</button>`
          ).join("")}</div>`;
        }
      });

      ctx.registerStatusBarItem({
        id: "line-counter",
        render(nb) {
          const cells = (nb && nb.cells) || [];
          let lines = 0;
          for (let i = 0; i < cells.length; i++) {
            if (cells[i].kind === "code") {
              lines += String(cells[i].source || "").split("\n").length;
            }
          }
          return `${lines} LOC`;
        }
      });
    }
  });
})();
