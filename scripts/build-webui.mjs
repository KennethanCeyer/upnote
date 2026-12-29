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
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const webuiSrcDir = path.join(repoRoot, "webui", "src");
const cssPath = path.join(webuiSrcDir, "styles.css");
const distDir = path.join(repoRoot, "webui", "dist");
const distJs = path.join(distDir, "upnote-app.js");
const distCss = path.join(distDir, "upnote-app.css");
const distUpLightCss = path.join(distDir, "uplight.css");
const distFontsCss = path.join(distDir, "fonts.css");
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
  const isWin = process.platform === "win32";
  const binName = isWin ? "uptrans.exe" : "uptrans";
  const cands = [
    process.env.UPTRANS_BIN,
    path.join(os.homedir(), ".local", "bin", binName),
    isWin && process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, "up", "bin", binName) : null,
    isWin ? null : "/usr/local/bin/uptrans",
    binName
  ].filter(Boolean);
  for (const c of cands) {
    if (c === binName) return c;
    try {
      fs.accessSync(c, isWin ? fs.constants.F_OK : fs.constants.X_OK);
      return c;
    } catch {}
  }
  return binName;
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
    execFileSync(bin, ["emit-js", combinedUpPath, "-o", outJsPath, "--format", "script", "--no-sourcemap"], {
      cwd: repoRoot,
      stdio: "inherit"
    });
    const jsText = fs.readFileSync(outJsPath, "utf8").trim();
    if (jsText.includes(".innerHTML") || jsText.includes("window.confirm(") || jsText.includes("window.alert(")) {
      throw new Error("Security gate failed: compiled WebUI bundle contains forbidden .innerHTML, window.confirm, or window.alert");
    }
    const uplightCss = resolveUpLightCss();
    const appCss = fs.readFileSync(cssPath, "utf8").trim();
    hash.update("styles.css:" + appCss);
    hash.update("uplight.css:" + uplightCss);
    const fontsCss = buildGilroyFontsCss();
    const combinedCss = `${uplightCss}\n\n${appCss}`;
    const digest = hash.digest("hex").slice(0, 16);

    const distFiles = [
      { filePath: distJs, content: jsText + "\n" },
      { filePath: distCss, content: combinedCss + "\n" },
      { filePath: distUpLightCss, content: uplightCss + "\n" },
      { filePath: distFontsCss, content: fontsCss + "\n" }
    ];

    const upSrc = `# upnote: Embedded uptrans-compiled live webview JavaScript, UpLight CSS, and Gilroy font assets
# AUTO-GENERATED by scripts/build-webui.mjs — DO NOT EDIT BY HAND.
# Source modules: ${WEBUI_MODULES.join(", ")} + styles.css | manifest-sha256: ${digest}

## Return the uptrans-compiled live interactive notebook webview JavaScript bundle.
##
## @return Compiled JavaScript string served at /assets/upnote-app.js.
func liveWebUiJs() -> str {
    return @embed("../webui/dist/upnote-app.js")
}

## Return the flat monochrome stylesheet bundled with @kennethanceyer/uplight CSS variables.
##
## @return CSS string served at /assets/upnote-app.css.
func liveWebUiCss() -> str {
    return @embed("../webui/dist/upnote-app.css")
}

## Return the imported @kennethanceyer/uplight CSS custom properties for standalone exports.
##
## @return UpLight CSS variable definitions.
func liveUpLightCss() -> str {
    return @embed("../webui/dist/uplight.css")
}

## Return self-hosted Gilroy @font-face CSS definitions for offline webview and HTML exports.
##
## @return Embedded Gilroy @font-face stylesheet.
func liveFontsCss() -> str {
    return @embed("../webui/dist/fonts.css")
}
`;
    return { upSrc, distFiles, jsText, combinedCss, fontsCss, digest };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function main() {
  const { upSrc, distFiles, jsText, combinedCss, fontsCss, digest } = compileWebUiAssets();
  if (checkMode) {
    if (!fs.existsSync(outUp)) {
      console.error(`[build-webui] FAIL: missing ${outUp}`);
      process.exit(1);
    }
    const current = fs.readFileSync(outUp, "utf8");
    if (current !== upSrc) {
      console.error("[build-webui] FAIL: src/webui_assets.up is out of sync with webui/src/*.up or webui/src/styles.css.");
      console.error('Run "node scripts/build-webui.mjs" and commit the updated src/webui_assets.up and webui/dist/.');
      process.exit(1);
    }
    for (const df of distFiles) {
      if (!fs.existsSync(df.filePath) || fs.readFileSync(df.filePath, "utf8") !== df.content) {
        console.error(`[build-webui] FAIL: ${path.relative(repoRoot, df.filePath)} is out of sync.`);
        console.error('Run "node scripts/build-webui.mjs" and commit the updated webui/dist/ assets.');
        process.exit(1);
      }
    }
    console.log(`[build-webui] PASS: src/webui_assets.up and webui/dist/* are in sync (sha=${digest}, js=${jsText.length}B, css=${combinedCss.length}B, fonts=${fontsCss.length}B)`);
    return;
  }
  fs.mkdirSync(distDir, { recursive: true });
  for (const df of distFiles) {
    fs.writeFileSync(df.filePath, df.content, "utf8");
  }
  fs.writeFileSync(outUp, upSrc, "utf8");
  console.log(`[build-webui] wrote ${outUp} and webui/dist/* (sha=${digest}, js=${jsText.length}B, css=${combinedCss.length}B, fonts=${fontsCss.length}B)`);
}

main();
