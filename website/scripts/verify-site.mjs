import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(rootDir, "src");
const distDir = path.join(rootDir, "dist");

const failures = [];
function check(cond, msg) {
  if (!cond) failures.push(msg);
}

function walkFiles(dir, exts) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(p, exts));
    } else if (exts.some((ext) => p.endsWith(ext))) {
      out.push(p);
    }
  }
  return out;
}

const RAW_ENTITY_RE = /&(amp|lt|gt|quot|apos|nbsp|mdash|ndash|hellip|copy|reg|trade|#[0-9]+|#x[0-9a-fA-F]+);/g;
const DOUBLE_ESCAPED_ENTITY_RE = /&amp;(amp|lt|gt|quot|apos|nbsp|mdash|ndash|hellip|copy|reg|trade|#[0-9]+|#x[0-9a-fA-F]+);/g;
const LITERAL_JS_ENTITY_RE = /["'][^"'\n]{0,120}&(?:amp|lt|gt|quot|apos|nbsp|mdash|ndash|hellip|copy|reg|trade|#[0-9]+|#x[0-9a-fA-F]+);[^"'\n]{0,120}["']/g;

// 1. Source guard: zero raw HTML entities inside website/src/**/*.upx
const upxSources = walkFiles(srcDir, [".upx"]);
check(upxSources.length > 0, "Missing .upx sources under website/src");
for (const fp of upxSources) {
  const rel = path.relative(rootDir, fp);
  const src = fs.readFileSync(fp, "utf8");
  const hits = [...src.matchAll(RAW_ENTITY_RE)].map((m) => m[0]);
  check(
    hits.length === 0,
    `${rel}: contains raw HTML entities in .upx source (${hits.slice(0, 5).join(", ")}); use UTF-8 or JS string expressions instead`
  );
  check(
    !/<pre[^>]*className=["']code-card["']/.test(src),
    `${rel}: uses raw <pre className="code-card">; upgrade to <CodeBlock> with Run + output`
  );
}

// 1b. Strictly monochrome bench SVGs (zero off-palette purple #500968)
const benchSvgPaths = [
  path.join(rootDir, "public", "assets", "bench_dark.svg"),
  path.join(rootDir, "public", "assets", "bench_light.svg"),
  path.resolve(rootDir, "..", "docs", "assets", "bench_dark.svg"),
  path.resolve(rootDir, "..", "docs", "assets", "bench_light.svg"),
];
const ALLOWED_BENCH_HEX = new Set([
  "#000000", "#101216", "#18181b", "#262626", "#52525b",
  "#71717a", "#a1a1aa", "#eaeaea", "#f0f0f2", "#ffffff",
]);
for (const sp of benchSvgPaths) {
  check(fs.existsSync(sp), `Missing benchmark SVG: ${sp}`);
  if (!fs.existsSync(sp)) continue;
  const svgText = fs.readFileSync(sp, "utf8");
  const hexes = [...svgText.matchAll(/#[0-9a-fA-F]{3,8}/g)].map((m) => m[0].toLowerCase());
  const bad = hexes.filter((h) => !ALLOWED_BENCH_HEX.has(h));
  check(bad.length === 0, `${path.relative(path.resolve(rootDir, ".."), sp)}: contains non-monochrome hex (${[...new Set(bad)].join(", ")})`);
}

const docSlugs = [
  "quick-start",
  "browser-studio",
  "markdown-and-math",
  "reactive-dag",
  "caching-and-invalidation",
  "parallel-kernel",
  "profiling-and-diagnostics",
  "interactive-widgets",
  "data-and-plot-visualizers",
  "sql-cells",
  "upterm-terminal-cells",
  "extensions-sdk",
  "cli-headless-runs",
  "jupyter-interop",
  "publishing-and-app-mode",
  "comparison",
];

const requiredRoutes = [
  { route: "/", expectedNav: null },
  { route: "/docs", expectedNav: "Docs", isDocChapter: true },
  ...docSlugs.map((slug) => ({ route: `/docs/${slug}`, expectedNav: "Docs", isDocChapter: true })),
  { route: "/extensions", expectedNav: "Extensions" },
  { route: "/benchmarks", expectedNav: "Benchmarks" },
  { route: "/playground", expectedNav: "Playground" },
  { route: "/reference", expectedNav: "Reference" },
];

for (const { route, expectedNav, isDocChapter } of requiredRoutes) {
  const htmlPath =
    route === "/"
      ? path.join(distDir, "index.html")
      : path.join(distDir, route.replace(/^\/+/, ""), "index.html");
  check(fs.existsSync(htmlPath), `Missing pre-rendered route: ${route}`);
  if (!fs.existsSync(htmlPath)) continue;

  const html = fs.readFileSync(htmlPath, "utf8");
  // Header brand must render both mark and "upnote"
  const brandMatch = html.match(/<a[^>]*class="brand-link"[^>]*>([\s\S]*?)<\/a>/);
  check(Boolean(brandMatch && brandMatch[1].includes("upnote")), `${route}: missing brand text in SiteHeader`);
  check(Boolean(brandMatch && brandMatch[1].includes("brand-mark")), `${route}: missing brand mark in SiteHeader`);

  // Header must include Skip-to-Content, Search, GitHub, and Theme switcher
  check(html.includes('class="wu-skip-link'), `${route}: missing Skip-to-Content link`);
  const mainIdMatches = html.match(/id="main-content"/g) || [];
  check(mainIdMatches.length === 1, `${route}: expected exactly 1 #main-content landmark, found ${mainIdMatches.length}`);
  check(html.includes('class="search-trigger"'), `${route}: missing Cmd+K search trigger`);
  check(html.includes('aria-label="GitHub repository"'), `${route}: missing GitHub button in SiteHeader`);
  check(/Switch to (dark|light) theme/i.test(html), `${route}: missing ThemeSwitcher button in SiteHeader`);

  // Active nav indicator must match the route
  if (expectedNav) {
    const activeMatch = html.match(/<a[^>]*class="nav-link is-active[^"]*"[^>]*>([\s\S]*?)<\/a>/);
    const activeText = activeMatch ? activeMatch[1].replace(/<[^>]+>/g, "").trim() : "";
    check(
      activeText === expectedNav,
      `${route}: expected active nav "${expectedNav}", got "${activeText}"`
    );
  }

  // Docs chapters must include Sidebar search, Right ToC, Prev/Next pager, and Related Guides
  if (isDocChapter) {
    check(html.includes('class="docs-search-input"'), `${route}: missing sidebar search input`);
    check(html.includes('class="docs-toc"'), `${route}: missing right-hand Table of Contents`);
    check(html.includes('class="docs-pager"'), `${route}: missing Prev/Next chapter pager`);
    check(html.includes('class="doc-related-grid"'), `${route}: missing Related Guides cards`);
  }

  // Footer must render brand, links, compact ecosystem directory, and current highlight on upnote
  const footerCopy = (html.match(/<div class="footer-copy">([\s\S]*?)<\/div>/) || [, ""])[1];
  check(footerCopy.includes("upnote"), `${route}: empty or missing brand in SiteFooter`);
  check(html.includes('class="footer-links"'), `${route}: missing footer-links in SiteFooter`);
  check(html.includes('class="wu-footer-eco"'), `${route}: missing ecosystem section in SiteFooter`);
  check(/wu-footer-eco-link is-current"[^>]*title="upnote"/.test(html), `${route}: upnote not highlighted as current in SiteFooter`);
  check(html.includes("Powered by"), `${route}: missing Powered by @wrapup attribution`);

  // Interactive monochrome BenchmarkChart replaces static bench_*.svg on website routes
  check(
    !/src="\/assets\/bench_(?:light|dark)\.svg"/.test(html),
    `${route}: still embeds static bench_*.svg; use interactive <BenchmarkChart /> instead`
  );
  if (route === "/" || route === "/benchmarks" || route === "/docs/comparison") {
    check(html.includes('data-testid="wu-benchmark-chart"'), `${route}: missing interactive <BenchmarkChart />`);
    check(html.includes('class="chart-track"'), `${route}: missing monochrome .chart-track bars`);
  }

  // Runnable snippets with Run button and verified .code-output
  if (
    route === "/" ||
    route === "/benchmarks" ||
    route === "/extensions" ||
    route === "/playground" ||
    route === "/docs/reactive-dag" ||
    route === "/docs/parallel-kernel" ||
    route === "/docs/interactive-widgets" ||
    route === "/docs/data-and-plot-visualizers" ||
    route === "/docs/sql-cells" ||
    route === "/docs/extensions-sdk"
  ) {
    check(html.includes("code-run-btn"), `${route}: missing Run button (.code-run-btn) on runnable snippet`);
    check(html.includes("code-output-verified"), `${route}: missing verified execution output (.code-output-verified)`);
  }

  // No literal double-escaped HTML entities or broken [object Object] renderings in SSR markup
  const dblHits = [...html.matchAll(DOUBLE_ESCAPED_ENTITY_RE)].map((m) => m[0]);
  check(
    dblHits.length === 0,
    `${route}: double-escaped HTML entity leaked into SSR output (${dblHits.slice(0, 5).join(", ")})`
  );
  const textOnly = html.replace(/<[^>]+>/g, "");
  check(!textOnly.includes("[object Object]"), `${route}: rendered literal "[object Object]" in SSR HTML`);

  // Verify every referenced local asset exists
  const refs = [
    ...html.matchAll(/(?:src|href)="(\/[^"?#]+)"/g),
  ].map((m) => m[1]);
  for (const ref of refs) {
    if (ref === "/" || requiredRoutes.some((r) => r.route === ref)) continue;
    if (ref.startsWith("/docs/")) continue;
    const fp = path.join(distDir, ref.replace(/^\/+/, ""));
    check(fs.existsSync(fp), `${route}: broken local asset reference ${ref}`);
  }
}

// Verify zero literal HTML entities in built JS bundles (outside HTML escaping tables)
const jsFiles = walkFiles(path.join(distDir, "assets"), [".js"]);
check(jsFiles.length > 0, "Missing bundled JS in dist/assets");
for (const fp of jsFiles) {
  const rel = path.relative(distDir, fp);
  const js = fs.readFileSync(fp, "utf8");
  const hits = [...js.matchAll(LITERAL_JS_ENTITY_RE)]
    .map((m) => m[0])
    .filter((s) => !/^["']&(?:amp|lt|gt|quot|#39|apos);["']$/.test(s));
  check(
    hits.length === 0,
    `${rel}: contains literal HTML entity in JS string (${hits.slice(0, 5).join(", ")})`
  );
}

// Verify zero box-shadow / drop-shadow in built CSS
const cssFiles = fs
  .readdirSync(path.join(distDir, "assets"))
  .filter((f) => f.endsWith(".css"));
check(cssFiles.length > 0, "Missing bundled CSS in dist/assets");
for (const f of cssFiles) {
  const css = fs.readFileSync(path.join(distDir, "assets", f), "utf8");
  const shadowHits = css.match(/box-shadow\s*:\s*(?!none\b)[^;}\n]+/gi) || [];
  check(shadowHits.length === 0, `CSS ${f} contains non-none box-shadow: ${shadowHits.slice(0, 3).join("; ")}`);
}

if (failures.length > 0) {
  console.error(`[verify-site] FAILED (${failures.length} issues):`);
  for (const f of failures) console.error("  -", f);
  process.exit(1);
}

console.log(`[verify-site] PASS (${requiredRoutes.length} routes, ${upxSources.length} .upx sources, ${jsFiles.length} JS bundles, ${cssFiles.length} CSS bundles clean — 0 raw/double-escaped entities)`);
