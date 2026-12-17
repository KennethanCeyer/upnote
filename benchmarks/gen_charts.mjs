#!/usr/bin/env node
/**
 * Generate verified Dark & Light benchmark SVG charts and benchmarks/README.md
 * directly from benchmarks/results.json (zero hardcoded or synthetic numbers).
 */
import fs from "node:fs";
import path from "node:path";

const repoRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const resultsPath = path.join(repoRoot, "benchmarks", "results.json");
const readmePath = path.join(repoRoot, "benchmarks", "README.md");

function esc(s) {
  return String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function fmtMs(v) {
  if (v == null || Number.isNaN(Number(v))) return "N/A";
  const n = Number(v);
  if (n < 10) return `${n.toFixed(1)} ms`;
  return `${Math.round(n)} ms`;
}

function buildSvg(data, theme) {
  const isDark = theme === "dark";
  const bg = isDark ? "#000000" : "#ffffff";
  const panel = isDark ? "#0c0c0e" : "#fafafa";
  const border = isDark ? "#26262a" : "#e4e4e7";
  const fg = isDark ? "#ffffff" : "#101216";
  const muted = isDark ? "#8e8e93" : "#6e6e73";
  const grid = isDark ? "#1c1c20" : "#ededf0";
  const barUp = isDark ? "#38bdf8" : "#0284c7";
  const barJup = isDark ? "#71717a" : "#71717a";
  const barMar = isDark ? "#a78bfa" : "#7c3aed";

  const s = data.suites || {};
  const groups = [];

  if (s.dag_plan_24) {
    const items = [{ label: "upnote", val: s.dag_plan_24.upnote?.median_ms || 0, color: barUp }];
    if (s.dag_plan_24.jupyter_python_ast) items.push({ label: "Jupyter/Py AST", val: s.dag_plan_24.jupyter_python_ast.median_ms, color: barJup });
    if (s.dag_plan_24.marimo) items.push({ label: "Marimo", val: s.dag_plan_24.marimo.median_ms, color: barMar });
    groups.push({ title: "DAG Plan (24 cells)", items });
  }
  if (s.cold_exec) {
    const items = [{ label: "upnote", val: s.cold_exec.upnote?.median_ms || 0, color: barUp }];
    if (s.cold_exec.jupyter) items.push({ label: "Jupyter", val: s.cold_exec.jupyter.median_ms, color: barJup });
    if (s.cold_exec.marimo) items.push({ label: "Marimo", val: s.cold_exec.marimo.median_ms, color: barMar });
    groups.push({ title: "Cold Notebook Exec", items });
  }
  if (s.incremental_reactive) {
    const items = [
      { label: "upnote (cache hit)", val: s.incremental_reactive.upnote_cache_hit?.median_ms || 0, color: "#34d399" },
      { label: "upnote (dirty cell)", val: s.incremental_reactive.upnote_dirty_only?.median_ms || 0, color: barUp },
    ];
    if (s.incremental_reactive.jupyter_full_rerun) items.push({ label: "Jupyter (full rerun)", val: s.incremental_reactive.jupyter_full_rerun.median_ms, color: barJup });
    groups.push({ title: "Reactive Re-exec", items });
  }
  if (s.export) {
    const items = [{ label: "upnote", val: s.export.upnote_html?.median_ms || 0, color: barUp }];
    if (s.export.jupyter_html) items.push({ label: "Jupyter nbconvert", val: s.export.jupyter_html.median_ms, color: barJup });
    if (s.export.marimo_html) items.push({ label: "Marimo", val: s.export.marimo_html.median_ms, color: barMar });
    groups.push({ title: "Export HTML", items });
  }

  let maxVal = 10;
  for (const g of groups) {
    for (const it of g.items) {
      if (it.val > maxVal) maxVal = it.val;
    }
  }
  const niceMax = Math.ceil((maxVal * 1.15) / 100) * 100 || 100;

  const width = 800;
  const height = 430;
  const x0 = 175;
  const plotW = 565;
  const yTop = 86;
  const plotH = 278;

  const env = data.environment || {};
  const subtitle = env.machineType && env.machineType !== "local"
    ? `Measured on isolated GCP ${env.machineType} (${env.cpuPlatform || env.cpu}, ${env.vcpus} vCPU) · Median latency (ms, lower is faster)`
    : `Measured on ${env.os || "host"} (${env.vcpus || 1} vCPU) · Median latency (ms, lower is faster)`;

  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="upnote Benchmark Comparison">`);
  out.push(`<rect width="${width}" height="${height}" rx="8" fill="${bg}" stroke="${border}" stroke-width="1" />`);
  out.push(`<text x="28" y="34" fill="${fg}" font-family="'Plus Jakarta Sans', -apple-system, sans-serif" font-size="17" font-weight="700">upnote Reactive Notebook Performance</text>`);
  out.push(`<text x="28" y="54" fill="${muted}" font-family="'Roboto Mono', ui-monospace, monospace" font-size="11">${esc(subtitle)}</text>`);

  // Legend
  out.push(`<rect x="28" y="64" width="10" height="10" rx="2" fill="${barUp}" /><text x="43" y="73" fill="${muted}" font-family="'Roboto Mono', monospace" font-size="10">upnote</text>`);
  out.push(`<rect x="108" y="64" width="10" height="10" rx="2" fill="#34d399" /><text x="123" y="73" fill="${muted}" font-family="'Roboto Mono', monospace" font-size="10">upnote (cached)</text>`);
  out.push(`<rect x="242" y="64" width="10" height="10" rx="2" fill="${barJup}" /><text x="257" y="73" fill="${muted}" font-family="'Roboto Mono', monospace" font-size="10">Jupyter</text>`);
  out.push(`<rect x="330" y="64" width="10" height="10" rx="2" fill="${barMar}" /><text x="345" y="73" fill="${muted}" font-family="'Roboto Mono', monospace" font-size="10">Marimo</text>`);

  out.push(`<rect x="${x0}" y="${yTop}" width="${plotW}" height="${plotH}" fill="${panel}" stroke="${border}" stroke-width="1" />`);
  for (let t = 0; t <= 4; t++) {
    const gx = x0 + (plotW * t) / 4;
    const tv = Math.round((niceMax * t) / 4);
    out.push(`<line x1="${gx.toFixed(1)}" y1="${yTop}" x2="${gx.toFixed(1)}" y2="${yTop + plotH}" stroke="${grid}" stroke-width="1" />`);
    out.push(`<text x="${gx.toFixed(1)}" y="${yTop + plotH + 18}" text-anchor="middle" fill="${muted}" font-family="'Roboto Mono', monospace" font-size="10">${tv}</text>`);
  }

  const groupH = plotH / Math.max(1, groups.length);
  groups.forEach((g, gi) => {
    const gy = yTop + gi * groupH;
    out.push(`<text x="${x0 - 12}" y="${(gy + groupH / 2 + 4).toFixed(1)}" text-anchor="end" fill="${fg}" font-family="'Roboto Mono', monospace" font-size="11">${esc(g.title)}</text>`);
    const barGap = 4;
    const barH = Math.min(17, Math.floor((groupH - 16 - barGap * (g.items.length - 1)) / Math.max(1, g.items.length)));
    const blockH = g.items.length * barH + (g.items.length - 1) * barGap;
    const startY = gy + (groupH - blockH) / 2;
    g.items.forEach((it, ii) => {
      const by = startY + ii * (barH + barGap);
      const bw = Math.max(2, (it.val / niceMax) * plotW);
      out.push(`<rect x="${x0}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${barH}" rx="2" fill="${it.color}" />`);
      out.push(`<text x="${(x0 + bw + 6).toFixed(1)}" y="${(by + barH - 3).toFixed(1)}" fill="${muted}" font-family="'Roboto Mono', monospace" font-size="10">${esc(fmtMs(it.val))}</text>`);
    });
  });

  out.push(`<text x="${(x0 + plotW / 2).toFixed(1)}" y="${height - 14}" text-anchor="middle" fill="${muted}" font-family="'Plus Jakarta Sans', sans-serif" font-size="11">Median Wall Latency (ms)</text>`);
  out.push(`</svg>`);
  return out.join("\n") + "\n";
}

function buildReadme(data) {
  const env = data.environment || {};
  const v = data.versions || {};
  const s = data.suites || {};
  const rows = [];
  if (s.cold_exec) {
    rows.push(`| Cold Notebook Exec (3 cells) | ${fmtMs(s.cold_exec.upnote?.median_ms)} | ${fmtMs(s.cold_exec.jupyter?.median_ms)} | ${fmtMs(s.cold_exec.marimo?.median_ms)} |`);
  }
  if (s.dag_plan_24) {
    rows.push(`| DAG Plan & Validation (24 cells) | ${fmtMs(s.dag_plan_24.upnote?.median_ms)} | ${fmtMs(s.dag_plan_24.jupyter_python_ast?.median_ms)} | ${fmtMs(s.dag_plan_24.marimo?.median_ms)} |`);
  }
  if (s.incremental_reactive) {
    rows.push(`| Reactive Dirty-Cell Re-exec | ${fmtMs(s.incremental_reactive.upnote_dirty_only?.median_ms)} | ${fmtMs(s.incremental_reactive.jupyter_full_rerun?.median_ms)} | — |`);
    rows.push(`| Unchanged Notebook Cache Hit | ${fmtMs(s.incremental_reactive.upnote_cache_hit?.median_ms)} | ${fmtMs(s.incremental_reactive.jupyter_full_rerun?.median_ms)} | — |`);
  }
  if (s.parallel_4way) {
    rows.push(`| 4-Way Parallel Compute Wave | ${fmtMs(s.parallel_4way.upnote_parallel_wave?.median_ms)} | ${fmtMs(s.parallel_4way.jupyter_sequential?.median_ms)} | — |`);
  }
  if (s.export) {
    rows.push(`| Export HTML | ${fmtMs(s.export.upnote_html?.median_ms)} | ${fmtMs(s.export.jupyter_html?.median_ms)} | ${fmtMs(s.export.marimo_html?.median_ms)} |`);
    rows.push(`| Export Jupyter .ipynb | ${fmtMs(s.export.upnote_ipynb?.median_ms)} | — | — |`);
  }
  if (s.rss_memory) {
    const uRss = s.rss_memory.upnote_mb ? `${s.rss_memory.upnote_mb} MB (cold compile) / ${s.rss_memory.upnote_dag_mb} MB (CLI)` : "N/A";
    const jRss = s.rss_memory.jupyter_mb ? `${s.rss_memory.jupyter_mb} MB` : "N/A";
    const mRss = s.rss_memory.marimo_mb ? `${s.rss_memory.marimo_mb} MB` : "N/A";
    rows.push(`| Peak RSS Memory | ${uRss} | ${jRss} | ${mRss} |`);
  }

  return `# upnote Benchmarks

Reproducible end-to-end benchmark harness comparing \`upnote\` against Jupyter (\`nbclient\`/\`nbconvert\`/\`ipykernel\`) and Marimo.

## Hardware & Environment

- **Machine**: ${env.machineType || "local"} (${env.cpuPlatform || env.cpu || "unknown"}, ${env.vcpus || "?"} vCPU, ${env.memoryGb || "?"} GB RAM)
- **OS**: ${env.os || "unknown"}
- **Tool Versions**: \`${v.upnote || "upnote"}\`, \`${v.up || "up"}\`, Python ${v.python || "?"}, nbconvert ${v.jupyter_nbconvert || "N/A"}, marimo ${v.marimo || "N/A"}
- **Methodology**: ${env.methodology || "Median of measured iterations after warmup."}
- **Measured At**: ${env.timestampUtc || "unknown"}

## Verified Results

| Benchmark | upnote | Jupyter | Marimo |
| --- | ---: | ---: | ---: |
${rows.join("\n")}

## Reproduce

Run directly on an isolated GCP \`n2-standard-8\` VM via GitHub Actions:

\`\`\`bash
gh workflow run bench-n2-gcp.yml -R KennethanCeyer/up \\
  -f suite=repo -f target_repo=upnote -f target_ref=main \\
  -f bench_profile=data-plot -f bench_script=benchmarks/run_n2.sh
\`\`\`

Or run locally:

\`\`\`bash
bash benchmarks/run_n2.sh
\`\`\`
`;
}

function main() {
  if (!fs.existsSync(resultsPath)) {
    console.error(`[gen-charts] missing ${resultsPath}`);
    process.exit(1);
  }
  const data = JSON.parse(fs.readFileSync(resultsPath, "utf8"));
  const darkSvg = buildSvg(data, "dark");
  const lightSvg = buildSvg(data, "light");

  const targets = [
    [path.join(repoRoot, "docs", "assets", "bench_dark.svg"), darkSvg],
    [path.join(repoRoot, "docs", "assets", "bench_light.svg"), lightSvg],
    [path.join(repoRoot, "website", "public", "assets", "bench_dark.svg"), darkSvg],
    [path.join(repoRoot, "website", "public", "assets", "bench_light.svg"), lightSvg],
  ];
  for (const [dest, content] of targets) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, content, "utf8");
  }
  fs.writeFileSync(readmePath, buildReadme(data), "utf8");
  console.log("[gen-charts] updated Dark/Light SVG charts and benchmarks/README.md");
}

main();
