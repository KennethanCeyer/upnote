import fs from "node:fs";
import path from "node:path";

const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const distDir = path.join(rootDir, "dist");

const failures = [];
function check(cond, msg) {
  if (!cond) failures.push(msg);
}

const requiredRoutes = [
  { route: "/", expectedNav: null },
  { route: "/docs", expectedNav: "Docs" },
  { route: "/docs/quick-start", expectedNav: "Docs" },
  { route: "/docs/browser-studio", expectedNav: "Docs" },
  { route: "/docs/reactive-dag", expectedNav: "Docs" },
  { route: "/docs/widgets-and-visualizers", expectedNav: "Docs" },
  { route: "/docs/extensions-sdk", expectedNav: "Docs" },
  { route: "/docs/cli-and-export", expectedNav: "Docs" },
  { route: "/extensions", expectedNav: "Extensions" },
  { route: "/benchmarks", expectedNav: "Benchmarks" },
  { route: "/playground", expectedNav: "Playground" },
  { route: "/reference", expectedNav: "Reference" },
];

for (const { route, expectedNav } of requiredRoutes) {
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

  // Header must include Search, GitHub, and Theme switcher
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

  // Footer must render brand, links, compact ecosystem directory, and current highlight on upnote
  const footerCopy = (html.match(/<div class="footer-copy">([\s\S]*?)<\/div>/) || [, ""])[1];
  check(footerCopy.includes("upnote"), `${route}: empty or missing brand in SiteFooter`);
  check(html.includes('class="footer-links"'), `${route}: missing footer-links in SiteFooter`);
  check(html.includes('class="wu-footer-eco"'), `${route}: missing ecosystem section in SiteFooter`);
  check(/wu-footer-eco-link is-current"[^>]*title="upnote"/.test(html), `${route}: upnote not highlighted as current in SiteFooter`);
  check(html.includes("Powered by"), `${route}: missing Powered by @wrapup attribution`);

  // No literal double-escaped HTML entities in rendered markup
  check(!html.includes("&amp;amp;") && !html.includes("&amp;lt;") && !html.includes("&amp;gt;"), `${route}: double-escaped HTML entity leaked into SSR output`);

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

console.log(`[verify-site] PASS (${requiredRoutes.length} routes verified, header/footer/nav/assets/CSS clean)`);
