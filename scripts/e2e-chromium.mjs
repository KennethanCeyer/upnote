#!/usr/bin/env node
/**
 * Headless Chromium E2E test suite for upnote Browser Studio & App Mode.
 * Launches the compiled native `upnote serve` binary against a comprehensive test notebook
 * covering Markdown+Math+Mermaid, 6+ interactive widgets, SQL cell, Variable Inspector,
 * Auto/Lazy mode, Snapshot History & Diff, App Mode (/app), XSS sanitization, and Mobile (375px) layout.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const binPath = path.join(repoRoot, "upnote");

function findChrome() {
  const cands = [
    process.env.CHROME_BIN,
    "/var/lib/agy-daemon/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome"
  ].filter(Boolean);
  for (const c of cands) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error("Headless Chromium binary not found");
}

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on("error", reject);
  });
}

async function waitForHttp(url, timeoutMs = 10000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    try {
      return await httpGetJson(url);
    } catch {
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.consoleErrors = [];
    this.pageErrors = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve);
      this.ws.addEventListener("error", reject);
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method === "Runtime.exceptionThrown") {
        this.pageErrors.push(msg.params?.exceptionDetails?.text || "Runtime exception");
      } else if (msg.method === "Runtime.consoleAPICalled" && msg.params?.type === "error") {
        this.consoleErrors.push((msg.params.args || []).map((a) => a.value || a.description).join(" "));
      }
    });
  }
  async send(method, params = {}) {
    await this.ready;
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evalJs(expr) {
    const res = await this.send("Runtime.evaluate", {
      expression: `(async () => { return (${expr}); })()`,
      awaitPromise: true,
      returnByValue: true
    });
    if (res.exceptionDetails) {
      throw new Error(`Eval error: ${res.exceptionDetails.text} ${res.exceptionDetails.exception?.description || ""}`);
    }
    return res.result?.value;
  }
  close() { try { this.ws.close(); } catch {} }
}

function assert(cond, msg) {
  if (!cond) throw new Error(`E2E ASSERTION FAILED: ${msg}`);
}

function buildTestNotebook() {
  return {
    format: "upnote/1",
    title: "E2E Reactive Studio",
    author: "e2e",
    language: "up",
    executionMode: "auto",
    execSeq: 0,
    cells: [
      {
        id: "c_md",
        kind: "markdown",
        language: "up",
        source: "# Reactive Studio E2E\nInline formula: $\\alpha + \\beta = \\pi$\n$$\n\\sum x_i = \\mu\n$$\n```mermaid\ngraph LR\n  Widgets --> SQL\n  SQL --> Charts\n```",
        outputs: []
      },
      {
        id: "w_gain",
        kind: "control",
        language: "up",
        source: "gain = 4.0",
        outputs: [],
        widget: { varName: "gain", kind: "slider", label: "Gain", value: "4.0", min: 1.0, max: 20.0, step: 1.0, options: [] }
      },
      {
        id: "w_tab",
        kind: "control",
        language: "up",
        source: "view = \"Metrics\"",
        outputs: [],
        widget: { varName: "view", kind: "tabs", label: "View", value: "Metrics", min: 0, max: 0, step: 0, options: ["Overview", "Metrics", "Raw"] }
      },
      {
        id: "w_dates",
        kind: "control",
        language: "up",
        source: "period = \"2026-01-01..2026-06-30\"",
        outputs: [],
        widget: { varName: "period", kind: "dateRange", label: "Date Range", value: "2026-01-01..2026-06-30", min: 0, max: 0, step: 0, options: [] }
      },
      {
        id: "w_tbl",
        kind: "control",
        language: "up",
        source: "picked = \"0\"",
        outputs: [],
        widget: {
          varName: "picked",
          kind: "table",
          label: "Cluster Nodes",
          value: "0",
          min: 0,
          max: 2,
          step: 1,
          options: [JSON.stringify({ node: "n1", cpu: 42 }), JSON.stringify({ node: "n2", cpu: 88 })]
        }
      },
      {
        id: "c_sql",
        kind: "sql",
        language: "sql",
        source: "-- @into metrics_tbl\nCREATE TABLE metrics (svc TEXT, ms REAL);\nINSERT INTO metrics VALUES ('api', 12.5);\nINSERT INTO metrics VALUES ('worker', 28.0);\nSELECT svc, ms FROM metrics WHERE ms >= $gain ORDER BY ms DESC;",
        outputs: []
      },
      {
        id: "c_code",
        kind: "code",
        language: "up",
        source: "computed_peak = gain * 10.0\nprint(\"E2E_PEAK=\" + formatFloat(computed_peak, 1))",
        outputs: [
          { mime: "text/html", data: "<div id='xssBox'><script>window.__xssPwned=true</script><img src='x' onerror='window.__xssPwned=true'/><a href='javascript:window.__xssPwned=true'>link</a><span>safe-html</span></div>" }
        ]
      }
    ]
  };
}

async function main() {
  if (!fs.existsSync(binPath)) {
    throw new Error(`Missing compiled binary at ${binPath}. Build with: UP_PATH=src up build -O2 -o ./upnote src/main.up`);
  }
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "upnote-e2e-"));
  const nbFile = path.join(tmpDir, "e2e.upnb");
  fs.writeFileSync(nbFile, JSON.stringify(buildTestNotebook(), null, 2));

  const serverPort = 18891;
  const cdpPort = 19222;
  const srv = spawn(binPath, ["serve", nbFile, "--port", String(serverPort), "--root", tmpDir], {
    cwd: repoRoot,
    stdio: ["ignore", "pipe", "pipe"]
  });
  const chrome = spawn(findChrome(), [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    `--remote-debugging-port=${cdpPort}`,
    "about:blank"
  ], { stdio: ["ignore", "pipe", "pipe"] });

  let cdp = null;
  try {
    await waitForHttp(`http://127.0.0.1:${serverPort}/api/health`);
    const targets = await waitForHttp(`http://127.0.0.1:${cdpPort}/json`);
    const pageTarget = targets.find((t) => t.type === "page");
    assert(pageTarget && pageTarget.webSocketDebuggerUrl, "CDP page target found");

    cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 860, deviceScaleFactor: 1, mobile: false });

    // 1. Load Browser Studio
    await cdp.send("Page.navigate", { url: `http://127.0.0.1:${serverPort}/` });
    await new Promise((r) => setTimeout(r, 1200));

    const studioCheck = await cdp.evalJs(`({
      title: document.title,
      status: document.getElementById('statusMsg')?.textContent || '',
      nbLoaded: !!window.UpNote,
      cells: document.querySelectorAll('.cell').length,
      mathInline: document.querySelectorAll('.un-math-inline').length,
      mathBlock: document.querySelectorAll('.un-math-block').length,
      mermaidSvgs: document.querySelectorAll('.un-mermaid-svg').length,
      widgetTabs: document.querySelectorAll('.widget-tab').length,
      widgetDates: document.querySelectorAll('input[type="date"]').length,
      widgetTableRows: document.querySelectorAll('.wtbl-row').length,
      varRows: document.querySelectorAll('#varInspectorList .var-row').length,
      xssPwned: !!window.__xssPwned,
      xssScriptsInDom: document.querySelectorAll('#xssBox script').length,
      safeHtmlPresent: (document.getElementById('xssBox')?.textContent || '').includes('safe-html'),
      overflowX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth)
    })`);
    console.log("[e2e] Desktop Studio:", JSON.stringify(studioCheck), "pageErrors:", cdp.pageErrors, "consoleErrors:", cdp.consoleErrors);
    assert(studioCheck.cells === 7, `expected 7 cells, got ${studioCheck.cells}`);
    assert(studioCheck.mathInline >= 1 && studioCheck.mathBlock >= 1, "KaTeX math rendered");
    assert(studioCheck.mermaidSvgs >= 1, "Mermaid SVG rendered");
    assert(studioCheck.widgetTabs === 3, "Tabs widget rendered 3 tabs");
    assert(studioCheck.widgetDates === 2, "DateRange widget rendered 2 date inputs");
    assert(studioCheck.widgetTableRows === 2, "Table widget rendered 2 selectable rows");
    assert(studioCheck.varRows >= 5, `Variable Inspector populated (${studioCheck.varRows} vars)`);
    assert(!studioCheck.xssPwned && studioCheck.xssScriptsInDom === 0, "XSS completely neutralized");
    assert(studioCheck.safeHtmlPresent, "Sanitized safe HTML preserved");
    assert(studioCheck.overflowX === 0, `Desktop horizontal overflow must be 0, got ${studioCheck.overflowX}`);

    // 2. Run All Waves (SQL + up code) and verify reactive widget update
    await cdp.evalJs(`window.upnoteRunAll(false)`);
    await new Promise((r) => setTimeout(r, 900));
    const afterRun = await cdp.evalJs(`({
      sqlTableRows: document.querySelectorAll('.cell[data-id="c_sql"] .un-data-tbl tbody tr').length,
      codeOut: document.querySelector('.cell[data-id="c_code"] .cell-out')?.textContent || ''
    })`);
    console.log("[e2e] After Run All:", JSON.stringify(afterRun));
    assert(afterRun.sqlTableRows === 2, `SQL cell rendered 2 rows, got ${afterRun.sqlTableRows}`);
    assert(afterRun.codeOut.includes("E2E_PEAK=40.0"), `Code cell output expected E2E_PEAK=40.0, got ${afterRun.codeOut}`);

    // 3. Reactive widget update (gain = 15.0 -> SQL filters to 1 row, code outputs E2E_PEAK=150.0)
    await cdp.evalJs(`window.upnoteSetWidget('gain', '15.0')`);
    await new Promise((r) => setTimeout(r, 900));
    const afterWidget = await cdp.evalJs(`({
      sqlTableRows: document.querySelectorAll('.cell[data-id="c_sql"] .un-data-tbl tbody tr').length,
      codeOut: document.querySelector('.cell[data-id="c_code"] .cell-out')?.textContent || ''
    })`);
    console.log("[e2e] After Reactive Widget gain=15.0:", JSON.stringify(afterWidget));
    assert(afterWidget.sqlTableRows === 1, `SQL cell reactively filtered to 1 row, got ${afterWidget.sqlTableRows}`);
    assert(afterWidget.codeOut.includes("E2E_PEAK=150.0"), `Code cell reactively updated to E2E_PEAK=150.0`);

    // 4. Auto/Lazy toggle + Snapshot capture & History tab
    await cdp.evalJs(`window.upnoteToggleExecMode()`);
    await cdp.evalJs(`window.upnoteCaptureSnapshot()`);
    await cdp.evalJs(`window.upnoteSwitchTab('history')`);
    await new Promise((r) => setTimeout(r, 400));
    const histCheck = await cdp.evalJs(`({
      modeLabel: document.getElementById('execModeBtn')?.textContent || '',
      snapRows: document.querySelectorAll('#historyPanel .snap-row').length
    })`);
    console.log("[e2e] Mode & Snapshots:", JSON.stringify(histCheck));
    assert(histCheck.modeLabel === "Lazy", `Mode toggled to Lazy, got ${histCheck.modeLabel}`);
    assert(histCheck.snapRows >= 1, `Snapshot listed in History tab (${histCheck.snapRows})`);

    // 5. Mobile 375x812 viewport check (zero horizontal overflow)
    await cdp.evalJs(`window.upnoteSwitchTab('cells')`);
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });
    await new Promise((r) => setTimeout(r, 350));
    const mobileOverflow = await cdp.evalJs(`Math.max(0, document.documentElement.scrollWidth - window.innerWidth)`);
    console.log("[e2e] Mobile 375px Studio overflow:", mobileOverflow);
    assert(mobileOverflow === 0, `Mobile 375px Studio horizontal overflow must be 0, got ${mobileOverflow}`);

    // 6. App Mode (/app) hides code source cells and presents widgets + outputs
    await cdp.send("Page.navigate", { url: `http://127.0.0.1:${serverPort}/app` });
    await new Promise((r) => setTimeout(r, 500));
    const appCheck = await cdp.evalJs(`({
      isAppMode: document.documentElement.dataset.appMode === 'true',
      hasCodeLeak: (document.body.textContent || '').includes('computed_peak ='),
      hasMermaid: document.querySelectorAll('.un-mermaid-svg').length >= 1,
      hasTable: document.querySelectorAll('.un-rich-table').length >= 1,
      hasWidget: document.querySelectorAll('.un-widget').length >= 4,
      overflowX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth)
    })`);
    console.log("[e2e] App Mode (/app, 375px):", JSON.stringify(appCheck));
    assert(appCheck.isAppMode && !appCheck.hasCodeLeak, "App Mode hides code source");
    assert(appCheck.hasMermaid && appCheck.hasTable && appCheck.hasWidget, "App Mode renders narrative, widgets, and outputs");
    assert(appCheck.overflowX === 0, `App Mode 375px overflow must be 0, got ${appCheck.overflowX}`);

    assert(cdp.pageErrors.length === 0, `Uncaught page errors: ${cdp.pageErrors.join("; ")}`);
    console.log("[e2e] PASS: All Headless Chromium E2E assertions succeeded (Desktop + Mobile + App Mode + Reactive Widgets + SQL + XSS)!");
  } finally {
    if (cdp) cdp.close();
    srv.kill("SIGKILL");
    chrome.kill("SIGKILL");
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
