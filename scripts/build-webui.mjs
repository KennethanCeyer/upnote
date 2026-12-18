#!/usr/bin/env node
/**
 * Compile the modular live notebook webview (webui/src/*.up) using uptrans,
 * verify zero raw innerHTML/window.confirm/window.alert security regressions,
 * import UpLight CSS variables directly from @kennethanceyer/uplight,
 * self-host canonical Gilroy webfonts, and embed everything into
 * src/webui_assets.up with a SHA-256 integrity manifest.
 *
 * Pass `--check` to verify src/webui_assets.up is strictly in sync with
 * all webui/src/*.up modules, webui/src/styles.css, and @kennethanceyer/uplight.
 */
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const repoRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const webuiSrcDir = path.join(repoRoot, "webui", "src");
const cssPath = path.join(webuiSrcDir, "styles.css");
const distDir = path.join(repoRoot, "webui", "dist");
const distJs = path.join(distDir, "upnote-app.js");
const outUp = path.join(repoRoot, "src", "webui_assets.up");
const checkMode = process.argv.includes("--check");

// Deterministic compilation order for modular WebUI sources (each <= 700L)
const WEBUI_MODULES = [
  "dom_utils.up",
  "transport.up",
  "widgets.up",
  "cell_view.up",
  "explorer.up",
  "inspector.up",
  "app.up"
];

function resolveUptrans() {
  const cands = [
    process.env.UPTRANS_BIN,
    path.join(os.homedir(), ".local", "bin", "uptrans"),
    "/usr/local/bin/uptrans",
    "uptrans"
  ].filter(Boolean);
  for (const c of cands) {
    if (c === "uptrans") return c;
    try {
      fs.accessSync(c, fs.constants.X_OK);
      return c;
    } catch {}
  }
  return "uptrans";
}

function resolveUpLightCss() {
  const cands = [
    path.join(repoRoot, "website", "node_modules", "@kennethanceyer", "uplight", "themes", "css", "uplight.css"),
    path.resolve(repoRoot, "..", "uplight", "themes", "css", "uplight.css")
  ];
  for (const p of cands) {
    if (fs.existsSync(p)) {
      return fs.readFileSync(p, "utf8").trim();
    }
  }
  throw new Error("Could not locate @kennethanceyer/uplight CSS. Run npm install in website/.");
}

function buildGilroyFontsCss() {
  const fontsDir = path.join(repoRoot, "website", "public", "fonts");
  const specs = [
    { file: "Gilroy-Regular.woff", weight: "400" },
    { file: "Gilroy-Medium.woff", weight: "500 600" },
    { file: "Gilroy-Bold.woff", weight: "700 800" }
  ];
  const rules = [];
  for (const s of specs) {
    const fp = path.join(fontsDir, s.file);
    if (!fs.existsSync(fp)) continue;
    const b64 = fs.readFileSync(fp).toString("base64");
    rules.push(`@font-face {
  font-family: 'Gilroy';
  src: url('data:font/woff;base64,${b64}') format('woff');
  font-weight: ${s.weight};
  font-style: normal;
  font-display: swap;
}`);
  }
  return rules.join("\n\n");
}

function escapeUpTriple(raw) {
  return raw.replaceAll("\\", "\\\\").replaceAll("\"\"\"", "\\\"\\\"\\\"");
}

function verifyAllModulesAccountedFor() {
  const diskFiles = fs.readdirSync(webuiSrcDir).filter((f) => f.endsWith(".up")).sort();
  const listed = [...WEBUI_MODULES].sort();
  if (JSON.stringify(diskFiles) !== JSON.stringify(listed)) {
    throw new Error(`WEBUI_MODULES mismatch. On disk: ${diskFiles.join(", ")} vs manifest: ${listed.join(", ")}`);
  }
}

function compileWebUiAssets() {
  verifyAllModulesAccountedFor();
  const bin = resolveUptrans();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "upnote-webui-build-"));
  const hash = crypto.createHash("sha256");
  try {
    console.log(`[build-webui] compiling ${WEBUI_MODULES.length} webui/src/*.up modules via ${bin}${checkMode ? " (--check)" : ""}`);
    const combinedUpChunks = [];
    for (const mod of WEBUI_MODULES) {
      const modPath = path.join(webuiSrcDir, mod);
      const src = fs.readFileSync(modPath, "utf8");
      hash.update(mod + ":" + src);
      combinedUpChunks.push(`# --- module: webui/src/${mod} ---\n${src}`);
    }
    const combinedUpPath = path.join(tmpDir, "upnote-studio.up");
    const outJsPath = path.join(tmpDir, "upnote-app.js");
    fs.writeFileSync(combinedUpPath, combinedUpChunks.join("\n\n"), "utf8");
    execFileSync(bin, ["emit-js", combinedUpPath, "-o", outJsPath, "--no-sourcemap", "--no-check"], {
      cwd: repoRoot,
      stdio: "inherit"
    });
    const rawJs = fs.readFileSync(outJsPath, "utf8").trim();
    const jsText = rawJs.replace(/^export\s+(?=(?:async\s+)?function\b)/gm, "");
    if (jsText.includes(".innerHTML") || jsText.includes("window.confirm(") || jsText.includes("window.alert(")) {
      throw new Error("Security gate failed: compiled WebUI bundle contains forbidden .innerHTML, window.confirm, or window.alert");
    }
    if (!checkMode) {
      fs.mkdirSync(distDir, { recursive: true });
      fs.writeFileSync(distJs, jsText + "\n", "utf8");
    }
    const uplightCss = resolveUpLightCss();
    const appCss = fs.readFileSync(cssPath, "utf8").trim();
    hash.update("styles.css:" + appCss);
    hash.update("uplight.css:" + uplightCss);
    const fontsCss = buildGilroyFontsCss();
    const combinedCss = `${uplightCss}\n\n${appCss}`;
    const digest = hash.digest("hex").slice(0, 16);

    const upSrc = `# upnote: Embedded uptrans-compiled live webview JavaScript, UpLight CSS, and Gilroy font assets
# AUTO-GENERATED by scripts/build-webui.mjs — DO NOT EDIT BY HAND.
# Source modules: ${WEBUI_MODULES.join(", ")} + styles.css | manifest-sha256: ${digest}

## Return the uptrans-compiled live interactive notebook webview JavaScript bundle.
##
## @return Compiled JavaScript string served at /assets/upnote-app.js.
func liveWebUiJs() -> str {
    return """
${escapeUpTriple(jsText)}
"""
}

## Return the flat monochrome stylesheet bundled with @kennethanceyer/uplight CSS variables.
##
## @return CSS string served at /assets/upnote-app.css.
func liveWebUiCss() -> str {
    return """
${escapeUpTriple(combinedCss)}
"""
}

## Return the imported @kennethanceyer/uplight CSS custom properties for standalone exports.
##
## @return UpLight CSS variable definitions.
func liveUpLightCss() -> str {
    return """
${escapeUpTriple(uplightCss)}
"""
}

## Return self-hosted Gilroy @font-face CSS definitions for offline webview and HTML exports.
##
## @return Embedded Gilroy @font-face stylesheet.
func liveFontsCss() -> str {
    return """
${escapeUpTriple(fontsCss)}
"""
}
`;
    return { upSrc, jsText, combinedCss, fontsCss, digest };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function main() {
  const { upSrc, jsText, combinedCss, fontsCss, digest } = compileWebUiAssets();
  if (checkMode) {
    if (!fs.existsSync(outUp)) {
      console.error(`[build-webui] FAIL: missing ${outUp}`);
      process.exit(1);
    }
    const current = fs.readFileSync(outUp, "utf8");
    if (current !== upSrc) {
      console.error("[build-webui] FAIL: src/webui_assets.up is out of sync with webui/src/*.up or webui/src/styles.css.");
      console.error('Run "node scripts/build-webui.mjs" and commit the updated src/webui_assets.up.');
      process.exit(1);
    }
    console.log(`[build-webui] PASS: src/webui_assets.up is in sync (sha=${digest}, js=${jsText.length}B, css=${combinedCss.length}B, fonts=${fontsCss.length}B)`);
    return;
  }
  fs.writeFileSync(outUp, upSrc, "utf8");
  console.log(`[build-webui] wrote ${outUp} (sha=${digest}, js=${jsText.length}B, css=${combinedCss.length}B, fonts=${fontsCss.length}B)`);
}

main();
