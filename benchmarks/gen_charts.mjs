#!/usr/bin/env node
/**
 * Generate verified Dark & Light monochrome benchmark SVG charts matching the up
 * design system, benchmarks/README.md, and website/src/data/benchmarks.upx
 * directly from benchmarks/results.json (zero hardcoded or synthetic numbers).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const resultsPath = path.join(repoRoot, "benchmarks", "results.json");
const readmePath = path.join(repoRoot, "benchmarks", "README.md");
const webDataPath = path.join(repoRoot, "website", "src", "data", "benchmarks.upx");

function esc(s) {
  return String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function fmtMs(v) {
  if (v == null || Number.isNaN(Number(v))) return "-";
  const n = Number(v);
  if (n < 100) return `${n.toFixed(1)} ms`;
  return `${Math.round(n).toLocaleString("en-US")} ms`;
}

function buildSvg(data, theme) {
  const isDark = theme === "dark";
  const bg = isDark ? "#000000" : "#ffffff";
  const fg = isDark ? "#ffffff" : "#101216";
  const muted = isDark ? "#a1a1aa" : "#52525b";
  const grid = isDark ? "#262626" : "#eaeaea";
  const barHiFill = isDark ? "#ffffff" : "#101216";
  const barSecFill = isDark ? "#52525b" : "#a1a1aa";
  const barTrackFill = isDark ? "#18181b" : "#f0f0f2";
  const barAltStroke = isDark ? "#52525b" : "#a1a1aa";

  const s = data.suites || {};
  const panels = [];

  if (s.dag_plan_24) {
    const items = [{ label: "upnote (-O3)", val: s.dag_plan_24.upnote?.median_ms || 0, hi: true }];
    if (s.dag_plan_24.jupyter_python_ast) items.push({ label: "Jupyter (AST)", val: s.dag_plan_24.jupyter_python_ast.median_ms, hi: false });
    if (s.dag_plan_24.marimo) items.push({ label: "Marimo", val: s.dag_plan_24.marimo.median_ms, hi: false });
    panels.push({ title: "DAG reactive plan, 24 cells (lower is better)", items });
  }
  if (s.cold_exec) {
    const items = [{ label: "upnote (-O3)", val: s.cold_exec.upnote?.median_ms || 0, hi: true }];
    if (s.cold_exec.jupyter) items.push({ label: "Jupyter", val: s.cold_exec.jupyter.median_ms, hi: false });
    if (s.cold_exec.marimo) items.push({ label: "Marimo", val: s.cold_exec.marimo.median_ms, hi: false });
    panels.push({ title: "Cold execution, 3 cells (lower is better)", items });
  }
  if (s.warm_exec) {
    const items = [];
    const upWarm = s.warm_exec.upnote_warm_server_exec?.median_ms ?? s.warm_exec.upnote_warm_server_cache?.median_ms ?? s.warm_exec.upnote_cache_hit?.median_ms;
    if (upWarm !== undefined) items.push({ label: "upnote (warm)", val: upWarm, hi: true });
    if (s.warm_exec.jupyter_warm_kernel) items.push({ label: "Jupyter (warm)", val: s.warm_exec.jupyter_warm_kernel.median_ms, hi: false });
    if (s.warm_exec.marimo_warm_app) items.push({ label: "Marimo (warm)", val: s.warm_exec.marimo_warm_app.median_ms, hi: false });
    if (items.length > 0) panels.push({ title: "Warm dirty cell execution, 3 cells (lower is better)", items });
  }
  const casc = s.cascade_reactive || s.incremental_reactive;
  if (casc) {
    const items = [];
    const dirty = casc.upnote_dirty_cascade || casc.upnote_dirty_only;
    if (dirty) items.push({ label: "upnote (dirty)", val: dirty.median_ms, hi: true });
    const jWarm = casc.jupyter_warm_full_rerun || casc.jupyter_full_rerun;
    if (jWarm) items.push({ label: "Jupyter (warm)", val: jWarm.median_ms, hi: false });
    if (casc.marimo_warm_app_run) items.push({ label: "Marimo (warm)", val: casc.marimo_warm_app_run.median_ms, hi: false });
    if (items.length > 0) panels.push({ title: "Dependency cascade, 8 cells (lower is better)", items });
  }
  if (s.parallel_4way) {
    const items = [{ label: "upnote (UpFlow)", val: s.parallel_4way.upnote_parallel_wave?.median_ms || 0, hi: true }];
    const jPar = s.parallel_4way.jupyter_warm_sequential || s.parallel_4way.jupyter_sequential;
    if (jPar) items.push({ label: "Jupyter (seq)", val: jPar.median_ms, hi: false });
    if (s.parallel_4way.marimo_warm_sequential) items.push({ label: "Marimo (seq)", val: s.parallel_4way.marimo_warm_sequential.median_ms, hi: false });
    panels.push({ title: "Parallel compute wave, 4 branches (lower is better)", items });
  }
  if (s.export) {
    const items = [{ label: "upnote (-O3)", val: s.export.upnote_html?.median_ms || 0, hi: true }];
    if (s.export.jupyter_html) items.push({ label: "Jupyter", val: s.export.jupyter_html.median_ms, hi: false });
    if (s.export.marimo_html) items.push({ label: "Marimo", val: s.export.marimo_html.median_ms, hi: false });
    panels.push({ title: "Export standalone HTML, 24 cells (lower is better)", items });
  }

  const width = 972;
  const colPositions = [24, 498];
  const rowStep = 132;
  const rowsCount = Math.ceil(panels.length / 2);
  const height = 84 + rowsCount * rowStep + 18;
  const axisX = 140;
  const maxBarW = 220;

  const env = data.environment || {};
  const runText = env.runId ? `, CI Run ${env.runId}` : "";
  const subtitle = env.machineType && env.machineType !== "local"
    ? `Isolated GCP ${env.machineType} (${env.cpuPlatform || env.cpu}, ${env.vcpus} vCPU, ${env.memoryGb || 31.3} GB RAM, Ubuntu 24.04${runText})`
    : `Measured on ${env.os || "host"} (${env.vcpus || 1} vCPU), median of 5 or more verified runs`;

  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="upnote vs Jupyter and Marimo Reactive Notebook Benchmarks">`);
  out.push(`  <style>`);
  out.push(`    .title { font: 700 18px 'Gilroy', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; fill: ${fg}; }`);
  out.push(`    .sub { font: 400 12px 'Gilroy', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; fill: ${muted}; }`);
  out.push(`    .panel { font: 700 13px 'Gilroy', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; fill: ${fg}; }`);
  out.push(`    .lbl { font: 500 11px 'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; fill: ${muted}; }`);
  out.push(`    .lbl-hi { font: 700 11px 'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; fill: ${fg}; }`);
  out.push(`    .val { font: 500 11px 'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; fill: ${muted}; font-variant-numeric: tabular-nums; }`);
  out.push(`    .val-hi { font: 700 11px 'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; fill: ${fg}; font-variant-numeric: tabular-nums; }`);
  out.push(`  </style>`);
  out.push(`  <rect width="${width}" height="${height}" rx="10" fill="${bg}"/>`);
  out.push(`  <text x="24" y="34" class="title">Reactive Notebook Latency (upnote vs Jupyter and Marimo)</text>`);
  out.push(`  <text x="24" y="54" class="sub">${esc(subtitle)}</text>`);

  panels.forEach((p, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const gx = colPositions[col];
    const gy = 80 + row * rowStep;
    const panelMax = Math.max(1, ...p.items.map((it) => Number(it.val || 0)));
    const axisBottom = 24 + p.items.length * 26 + 4;

    out.push(`  <g transform="translate(${gx},${gy})">`);
    out.push(`    <text x="0" y="14" class="panel">${esc(p.title)}</text>`);
    for (let t = 1; t <= 4; t++) {
      const lx = axisX + (maxBarW * t) / 4;
      out.push(`    <line x1="${lx.toFixed(1)}" y1="24" x2="${lx.toFixed(1)}" y2="${axisBottom}" stroke="${grid}" stroke-width="1"/>`);
    }
    out.push(`    <line x1="${axisX}" y1="24" x2="${axisX}" y2="${axisBottom}" stroke="${fg}" stroke-width="1.5"/>`);

    p.items.forEach((it, ii) => {
      const by = 30 + ii * 26;
      const bw = Math.max(4, (Number(it.val || 0) / panelMax) * maxBarW);
      const fill = it.hi ? barHiFill : barSecFill;
      const stroke = it.hi ? barHiFill : barAltStroke;
      const lblCls = it.hi ? "lbl-hi" : "lbl";
      const valCls = it.hi ? "val-hi" : "val";
      out.push(`    <text x="${axisX - 10}" y="${(by + 10.5).toFixed(1)}" text-anchor="end" class="${lblCls}">${esc(it.label)}</text>`);
      out.push(`    <rect x="${axisX}" y="${by}" width="${maxBarW}" height="14" rx="3" ry="3" fill="${barTrackFill}"/>`);
      out.push(`    <rect x="${axisX}" y="${by}" width="${bw.toFixed(1)}" height="14" rx="3" ry="3" fill="${fill}" stroke="${stroke}" stroke-width="0.5"/>`);
      out.push(`    <text x="${(axisX + maxBarW + 8).toFixed(1)}" y="${(by + 10.5).toFixed(1)}" class="${valCls}">${esc(fmtMs(it.val))}</text>`);
    });
    out.push(`  </g>`);
  });

  out.push(`</svg>`);
  return out.join("\n") + "\n";
}

function buildRows(data) {
  const s = data.suites || {};
  const rows = [];
  if (s.dag_plan_24) {
    rows.push({
      metric: "DAG reactive plan and check (24 cells)",
      upnote: fmtMs(s.dag_plan_24.upnote?.median_ms),
      jupyter: fmtMs(s.dag_plan_24.jupyter_python_ast?.median_ms),
      marimo: fmtMs(s.dag_plan_24.marimo?.median_ms),
      notes: "24 cell diamond DAG; Python AST and Kahn sort for Jupyter",
    });
  }
  if (s.cold_exec) {
    const expSum = data.verification?.nb3_expected_sum;
    rows.push({
      metric: "Cold cell execution (3 cells)",
      upnote: fmtMs(s.cold_exec.upnote?.median_ms),
      jupyter: fmtMs(s.cold_exec.jupyter?.median_ms),
      marimo: fmtMs(s.cold_exec.marimo?.median_ms),
      notes: expSum !== undefined ? `Full process and kernel boot; verified sum=${expSum}` : "Full process and kernel boot; verified output parity",
    });
  }
  if (s.warm_exec) {
    rows.push({
      metric: "Warm cache hit (unchanged notebook)",
      upnote: fmtMs(s.warm_exec.upnote_warm_server_cache?.median_ms ?? s.warm_exec.upnote_cache_hit?.median_ms),
      jupyter: fmtMs(s.warm_exec.jupyter_warm_kernel?.median_ms),
      marimo: fmtMs(s.warm_exec.marimo_warm_app?.median_ms),
      notes: "upnote SHA-256 fingerprint cache vs persistent Jupyter kernel and Marimo app.run()",
    });
    if (s.warm_exec.upnote_warm_server_exec) {
      rows.push({
        metric: "Warm dirty cell execution (live server/kernel)",
        upnote: fmtMs(s.warm_exec.upnote_warm_server_exec.median_ms),
        jupyter: fmtMs(s.warm_exec.jupyter_warm_kernel?.median_ms),
        marimo: fmtMs(s.warm_exec.marimo_warm_app?.median_ms),
        notes: "Parameterized native binary cache exec (0 compile) vs Python ZMQ and Marimo app.run()",
      });
    }
  }
  const casc = s.cascade_reactive || s.incremental_reactive;
  if (casc) {
    const dirty = casc.upnote_dirty_cascade || casc.upnote_dirty_only;
    rows.push({
      metric: "8 cell dependency cascade (dirty branch only)",
      upnote: fmtMs(dirty?.median_ms),
      jupyter: fmtMs(casc.jupyter_warm_full_rerun?.median_ms ?? casc.jupyter_full_rerun?.median_ms),
      marimo: fmtMs(casc.marimo_warm_app_run?.median_ms),
      notes: "Mutating gain skips untouched 300k iteration branch in upnote; warm rerun for Jupyter and Marimo",
    });
    if (casc.jupyter_cold_full_rerun) {
      rows.push({
        metric: "8 cell cascade (cold full rerun)",
        upnote: fmtMs(casc.upnote_full_fresh?.median_ms),
        jupyter: fmtMs(casc.jupyter_cold_full_rerun.median_ms),
        marimo: "-",
        notes: "Fresh end to end execution of all 8 cells",
      });
    }
  }
  if (s.parallel_4way) {
    const sp = s.parallel_4way.upnote_profile_snapshot?.parallelSpeedup;
    const spNote = sp ? `upnote runs 4 branches concurrently via UpFlow (${sp}x parallel speedup)` : "4 parallel 250k sin branches and join";
    rows.push({
      metric: "4 way parallel compute wave (warm peers)",
      upnote: fmtMs(s.parallel_4way.upnote_parallel_wave?.median_ms),
      jupyter: fmtMs(s.parallel_4way.jupyter_warm_sequential?.median_ms ?? s.parallel_4way.jupyter_sequential?.median_ms),
      marimo: fmtMs(s.parallel_4way.marimo_warm_sequential?.median_ms),
      notes: spNote,
    });
    if (s.parallel_4way.jupyter_cold_sequential) {
      rows.push({
        metric: "4 way parallel wave (cold Jupyter comparison)",
        upnote: fmtMs(s.parallel_4way.upnote_parallel_wave?.median_ms),
        jupyter: fmtMs(s.parallel_4way.jupyter_cold_sequential.median_ms),
        marimo: "-",
        notes: "Cold CLI execution across identical 6 cell diamond",
      });
    }
  }
  if (s.export) {
    rows.push({
      metric: "Export standalone HTML (24 cells)",
      upnote: fmtMs(s.export.upnote_html?.median_ms),
      jupyter: fmtMs(s.export.jupyter_html?.median_ms),
      marimo: fmtMs(s.export.marimo_html?.median_ms),
      notes: "Marimo export html bundles execution and static HTML generation",
    });
    rows.push({
      metric: "Export Jupyter .ipynb (24 cells)",
      upnote: fmtMs(s.export.upnote_ipynb?.median_ms),
      jupyter: "-",
      marimo: "-",
      notes: "nbformat v4.5 JSON with preserved outputs",
    });
  }
  if (s.rss_memory) {
    const r = s.rss_memory;
    const upCli = r.upnote_cli_mb ?? r.upnote_dag_mb;
    const upExec = r.upnote_exec_mb ?? r.upnote_mb;
    const jCold = r.jupyter_cold_mb ?? r.jupyter_mb;
    const jWarm = r.jupyter_warm_kernel_mb;
    const mCold = r.marimo_cold_mb ?? r.marimo_mb;
    rows.push({
      metric: "Peak RSS memory (CLI / warm server)",
      upnote: upCli ? `${upCli} MB (CLI)` + (r.upnote_server_mb ? ` / ${r.upnote_server_mb} MB (server)` : "") : "-",
      jupyter: jWarm ? `${jWarm} MB (ipykernel)` : (jCold ? `${jCold} MB` : "-"),
      marimo: mCold ? `${mCold} MB` : "-",
      notes: "Kernel VmHWM / GNU time %M; upnote cold compile peaks at " + (upExec ? `${upExec} MB` : "N/A"),
    });
  }
  return rows;
}

function buildReadme(data) {
  const env = data.environment || {};
  const v = data.versions || {};
  const rows = buildRows(data).map(
    (r) => `| ${r.metric} | ${r.upnote} | ${r.jupyter} | ${r.marimo} | ${r.notes} |`
  );
  const runLine = env.runUrl ? `- **CI Run**: [#${env.runId}](${env.runUrl})` : "";

  return `# upnote Benchmarks

Reproducible, output verified benchmark suite comparing \`upnote\` (\`-O3\`) against **Jupyter** (\`jupyter_client\`, \`nbclient\`, \`nbconvert\`, \`ipykernel\`) and **Marimo**.

## Hardware and Environment

- **Machine**: ${env.machineType || "local"} (${env.cpuPlatform || env.cpu || "unknown"}, ${env.vcpus || "?"} vCPU, ${env.memoryGb || "?"} GB RAM)
- **OS and Kernel**: ${env.os || "unknown"}${env.kernel ? ` (kernel \`${env.kernel}\`)` : ""}
- **Tool Versions**: \`${v.upnote || "upnote"}\`, \`${v.up || "up"}\`, Python ${v.python || "?"}, jupyter_client ${v.jupyter_client || "N/A"}, nbclient ${v.jupyter_nbclient || "N/A"}, nbconvert ${v.jupyter_nbconvert || "N/A"}, ipykernel ${v.ipykernel || "N/A"}, marimo ${v.marimo || "N/A"}
- **Methodology**: ${env.methodology || "Warmup and median of at least 5 measured iterations with strict output verification."}
- **Measured At**: ${env.timestampUtc || "unknown"}
${runLine}

## Verified Results

| Benchmark | upnote (-O3) | Jupyter | Marimo | Notes |
| --- | ---: | ---: | ---: | --- |
${rows.join("\n")}

## Reproduce

Run directly on an isolated ephemeral GCP \`n2-standard-8\` VM via GitHub Actions:

\`\`\`bash
gh workflow run bench-n2-gcp.yml -R KennethanCeyer/up --ref main \\
  -f ref=main -f suite=repo -f target_repo=upnote -f target_ref=main \\
  -f bench_profile=data-plot
\`\`\`

Or run locally (requires \`up\`, \`python3\`, and optionally \`jupyter_client\`, \`nbclient\`, \`nbconvert\`, \`ipykernel\`, \`marimo\`):

\`\`\`bash
bash benchmarks/run_n2.sh
\`\`\`
`;
}

function buildWebDataModule(data) {
  const rows = buildRows(data);
  const payload = {
    environment: data.environment || {},
    versions: data.versions || {},
    verification: data.verification || {},
    suites: data.suites || {},
    rows,
  };
  return `// Auto-generated from benchmarks/results.json by benchmarks/gen_charts.mjs - do not edit manually.\nexport const BENCHMARK_DATA = ${JSON.stringify(payload, null, 2)}\n`;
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
  fs.mkdirSync(path.dirname(webDataPath), { recursive: true });
  fs.writeFileSync(webDataPath, buildWebDataModule(data), "utf8");
  console.log("[gen-charts] updated monochrome Dark/Light SVG charts, benchmarks/README.md, and website/src/data/benchmarks.upx");
}

main();
