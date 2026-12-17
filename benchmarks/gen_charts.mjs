#!/usr/bin/env node
/**
 * Generate verified Dark & Light benchmark SVG charts, benchmarks/README.md,
 * and website/src/data/benchmarks.upx directly from benchmarks/results.json
 * (zero hardcoded or synthetic numbers).
 */
import fs from "node:fs";
import path from "node:path";

const repoRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const resultsPath = path.join(repoRoot, "benchmarks", "results.json");
const readmePath = path.join(repoRoot, "benchmarks", "README.md");
const webDataPath = path.join(repoRoot, "website", "src", "data", "benchmarks.upx");

function esc(s) {
  return String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function fmtMs(v) {
  if (v == null || Number.isNaN(Number(v))) return "—";
  const n = Number(v);
  if (n < 10) return `${n.toFixed(1)} ms`;
  if (n < 100) return `${n.toFixed(1)} ms`;
  return `${Math.round(n).toLocaleString("en-US")} ms`;
}

function fmtRatio(otherMs, upMs) {
  if (!otherMs || !upMs || upMs <= 0) return "—";
  const r = otherMs / upMs;
  if (r >= 10) return `${Math.round(r)}x faster`;
  if (r >= 1.05) return `${r.toFixed(1)}x faster`;
  if (r >= 0.95) return "parity";
  return `${(1 / r).toFixed(1)}x slower`;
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
  const barCache = isDark ? "#34d399" : "#059669";
  const barJup = isDark ? "#71717a" : "#71717a";
  const barMar = isDark ? "#a78bfa" : "#7c3aed";

  const s = data.suites || {};
  const groups = [];

  if (s.dag_plan_24) {
    const items = [{ label: "upnote", val: s.dag_plan_24.upnote?.median_ms || 0, color: barUp }];
    if (s.dag_plan_24.jupyter_python_ast) items.push({ label: "Py AST", val: s.dag_plan_24.jupyter_python_ast.median_ms, color: barJup });
    if (s.dag_plan_24.marimo) items.push({ label: "Marimo", val: s.dag_plan_24.marimo.median_ms, color: barMar });
    groups.push({ title: "DAG Plan (24 cells)", items });
  }
  if (s.cold_exec) {
    const items = [{ label: "upnote", val: s.cold_exec.upnote?.median_ms || 0, color: barUp }];
    if (s.cold_exec.jupyter) items.push({ label: "Jupyter", val: s.cold_exec.jupyter.median_ms, color: barJup });
    if (s.cold_exec.marimo) items.push({ label: "Marimo", val: s.cold_exec.marimo.median_ms, color: barMar });
    groups.push({ title: "Cold Exec (3 cells)", items });
  }
  if (s.warm_exec) {
    const items = [];
    if (s.warm_exec.upnote_warm_server_cache) items.push({ label: "upnote (cache)", val: s.warm_exec.upnote_warm_server_cache.median_ms, color: barCache });
    else if (s.warm_exec.upnote_cache_hit) items.push({ label: "upnote (cache)", val: s.warm_exec.upnote_cache_hit.median_ms, color: barCache });
    if (s.warm_exec.jupyter_warm_kernel) items.push({ label: "Jupyter (warm)", val: s.warm_exec.jupyter_warm_kernel.median_ms, color: barJup });
    if (s.warm_exec.marimo_warm_app) items.push({ label: "Marimo (warm)", val: s.warm_exec.marimo_warm_app.median_ms, color: barMar });
    if (items.length > 0) groups.push({ title: "Warm Exec (3 cells)", items });
  }
  const casc = s.cascade_reactive || s.incremental_reactive;
  if (casc) {
    const items = [];
    const dirty = casc.upnote_dirty_cascade || casc.upnote_dirty_only;
    if (dirty) items.push({ label: "upnote (dirty)", val: dirty.median_ms, color: barUp });
    const jWarm = casc.jupyter_warm_full_rerun || casc.jupyter_full_rerun;
    if (jWarm) items.push({ label: "Jupyter (rerun)", val: jWarm.median_ms, color: barJup });
    if (casc.marimo_warm_app_run) items.push({ label: "Marimo (app)", val: casc.marimo_warm_app_run.median_ms, color: barMar });
    if (items.length > 0) groups.push({ title: "8-Cell Cascade", items });
  }
  if (s.parallel_4way) {
    const items = [{ label: "upnote (UpFlow)", val: s.parallel_4way.upnote_parallel_wave?.median_ms || 0, color: barUp }];
    const jPar = s.parallel_4way.jupyter_warm_sequential || s.parallel_4way.jupyter_sequential;
    if (jPar) items.push({ label: "Jupyter (seq)", val: jPar.median_ms, color: barJup });
    if (s.parallel_4way.marimo_warm_sequential) items.push({ label: "Marimo (seq)", val: s.parallel_4way.marimo_warm_sequential.median_ms, color: barMar });
    groups.push({ title: "4-Way Parallel Wave", items });
  }
  if (s.export) {
    const items = [{ label: "upnote", val: s.export.upnote_html?.median_ms || 0, color: barUp }];
    if (s.export.jupyter_html) items.push({ label: "Jupyter", val: s.export.jupyter_html.median_ms, color: barJup });
    if (s.export.marimo_html) items.push({ label: "Marimo", val: s.export.marimo_html.median_ms, color: barMar });
    groups.push({ title: "Export HTML (24 cells)", items });
  }

  let maxVal = 10;
  for (const g of groups) {
    for (const it of g.items) {
      if (it.val > maxVal) maxVal = it.val;
    }
  }
  const niceMax = Math.ceil((maxVal * 1.12) / 100) * 100 || 100;

  const width = 840;
  const height = 136 + groups.length * 64 + 34;
  const x0 = 188;
  const plotW = 530;
  const yTop = 94;
  const plotH = groups.length * 64;

  const env = data.environment || {};
  const runSuffix = env.runId ? ` · Run #${env.runId}` : "";
  const subtitle = env.machineType && env.machineType !== "local"
    ? `Isolated GCP ${env.machineType} (${env.cpuPlatform || env.cpu}, ${env.vcpus} vCPU)${runSuffix} · Median latency (ms, lower is faster)`
    : `Measured on ${env.os || "host"} (${env.vcpus || 1} vCPU) · Median latency (ms, lower is faster)`;

  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="upnote vs Jupyter and Marimo Benchmark Comparison">`);
  out.push(`<rect width="${width}" height="${height}" rx="10" fill="${bg}" stroke="${border}" stroke-width="1" />`);
  out.push(`<text x="28" y="34" fill="${fg}" font-family="'Plus Jakarta Sans', -apple-system, sans-serif" font-size="17" font-weight="700">upnote vs Jupyter &amp; Marimo — Reactive Notebook Benchmarks</text>`);
  out.push(`<text x="28" y="54" fill="${muted}" font-family="'Roboto Mono', ui-monospace, monospace" font-size="11">${esc(subtitle)}</text>`);

  // Legend
  out.push(`<rect x="28" y="68" width="10" height="10" rx="2" fill="${barUp}" /><text x="43" y="77" fill="${muted}" font-family="'Roboto Mono', monospace" font-size="10">upnote (-O3)</text>`);
  out.push(`<rect x="136" y="68" width="10" height="10" rx="2" fill="${barCache}" /><text x="151" y="77" fill="${muted}" font-family="'Roboto Mono', monospace" font-size="10">upnote (cached)</text>`);
  out.push(`<rect x="268" y="68" width="10" height="10" rx="2" fill="${barJup}" /><text x="283" y="77" fill="${muted}" font-family="'Roboto Mono', monospace" font-size="10">Jupyter</text>`);
  out.push(`<rect x="352" y="68" width="10" height="10" rx="2" fill="${barMar}" /><text x="367" y="77" fill="${muted}" font-family="'Roboto Mono', monospace" font-size="10">Marimo</text>`);

  out.push(`<rect x="${x0}" y="${yTop}" width="${plotW}" height="${plotH}" rx="4" fill="${panel}" stroke="${border}" stroke-width="1" />`);
  for (let t = 0; t <= 4; t++) {
    const gx = x0 + (plotW * t) / 4;
    const tv = Math.round((niceMax * t) / 4);
    out.push(`<line x1="${gx.toFixed(1)}" y1="${yTop}" x2="${gx.toFixed(1)}" y2="${yTop + plotH}" stroke="${grid}" stroke-width="1" />`);
    out.push(`<text x="${gx.toFixed(1)}" y="${yTop + plotH + 18}" text-anchor="middle" fill="${muted}" font-family="'Roboto Mono', monospace" font-size="10">${tv.toLocaleString("en-US")}</text>`);
  }

  const groupH = plotH / Math.max(1, groups.length);
  groups.forEach((g, gi) => {
    const gy = yTop + gi * groupH;
    if (gi > 0) {
      out.push(`<line x1="${x0}" y1="${gy.toFixed(1)}" x2="${x0 + plotW}" y2="${gy.toFixed(1)}" stroke="${grid}" stroke-width="1" />`);
    }
    out.push(`<text x="${x0 - 14}" y="${(gy + groupH / 2 + 4).toFixed(1)}" text-anchor="end" fill="${fg}" font-family="'Roboto Mono', monospace" font-size="11">${esc(g.title)}</text>`);
    const barGap = 4;
    const barH = Math.min(14, Math.floor((groupH - 14 - barGap * (g.items.length - 1)) / Math.max(1, g.items.length)));
    const blockH = g.items.length * barH + (g.items.length - 1) * barGap;
    const startY = gy + (groupH - blockH) / 2;
    g.items.forEach((it, ii) => {
      const by = startY + ii * (barH + barGap);
      const bw = Math.max(3, Math.min(plotW, (it.val / niceMax) * plotW));
      out.push(`<rect x="${x0}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${barH}" rx="2" fill="${it.color}" />`);
      out.push(`<text x="${(x0 + bw + 6).toFixed(1)}" y="${(by + barH - 2).toFixed(1)}" fill="${muted}" font-family="'Roboto Mono', monospace" font-size="10">${esc(fmtMs(it.val))}</text>`);
    });
  });

  out.push(`<text x="${(x0 + plotW / 2).toFixed(1)}" y="${height - 10}" text-anchor="middle" fill="${muted}" font-family="'Plus Jakarta Sans', sans-serif" font-size="11">Median Wall Latency (ms) — Warmup + Median of ≥5 Verified Runs</text>`);
  out.push(`</svg>`);
  return out.join("\n") + "\n";
}

function buildRows(data) {
  const s = data.suites || {};
  const rows = [];
  if (s.dag_plan_24) {
    rows.push({
      metric: "DAG Reactive Plan & Check (24 cells)",
      upnote: fmtMs(s.dag_plan_24.upnote?.median_ms),
      jupyter: fmtMs(s.dag_plan_24.jupyter_python_ast?.median_ms),
      marimo: fmtMs(s.dag_plan_24.marimo?.median_ms),
      notes: "24-cell diamond DAG; Python AST + Kahn sort for Jupyter",
    });
  }
  if (s.cold_exec) {
    const expSum = data.verification?.nb3_expected_sum;
    rows.push({
      metric: "Cold Cell Execution (3 cells)",
      upnote: fmtMs(s.cold_exec.upnote?.median_ms),
      jupyter: fmtMs(s.cold_exec.jupyter?.median_ms),
      marimo: fmtMs(s.cold_exec.marimo?.median_ms),
      notes: expSum !== undefined ? `Full process & kernel boot; verified sum=${expSum}` : "Full process & kernel boot; verified output parity",
    });
  }
  if (s.warm_exec) {
    rows.push({
      metric: "Warm Cache Hit (unchanged notebook)",
      upnote: fmtMs(s.warm_exec.upnote_warm_server_cache?.median_ms ?? s.warm_exec.upnote_cache_hit?.median_ms),
      jupyter: fmtMs(s.warm_exec.jupyter_warm_kernel?.median_ms),
      marimo: fmtMs(s.warm_exec.marimo_warm_app?.median_ms),
      notes: "upnote SHA-256 fingerprint cache vs persistent Jupyter kernel & Marimo app.run()",
    });
    if (s.warm_exec.upnote_warm_server_exec) {
      rows.push({
        metric: "Warm Dirty Cell Execution (live server/kernel)",
        upnote: fmtMs(s.warm_exec.upnote_warm_server_exec.median_ms),
        jupyter: fmtMs(s.warm_exec.jupyter_warm_kernel?.median_ms),
        marimo: fmtMs(s.warm_exec.marimo_warm_app?.median_ms),
        notes: "upnote native recompile + exec vs Python ZMQ / in-process eval",
      });
    }
  }
  const casc = s.cascade_reactive || s.incremental_reactive;
  if (casc) {
    const dirty = casc.upnote_dirty_cascade || casc.upnote_dirty_only;
    rows.push({
      metric: "8-Cell Dependency Cascade (dirty branch only)",
      upnote: fmtMs(dirty?.median_ms),
      jupyter: fmtMs(casc.jupyter_warm_full_rerun?.median_ms ?? casc.jupyter_full_rerun?.median_ms),
      marimo: fmtMs(casc.marimo_warm_app_run?.median_ms),
      notes: "Mutating gain skips untouched 300k-iter offset branch in upnote; warm rerun for Jupyter/Marimo",
    });
    if (casc.jupyter_cold_full_rerun) {
      rows.push({
        metric: "8-Cell Cascade (cold full rerun)",
        upnote: fmtMs(casc.upnote_full_fresh?.median_ms),
        jupyter: fmtMs(casc.jupyter_cold_full_rerun.median_ms),
        marimo: "—",
        notes: "Fresh end-to-end execution of all 8 cells",
      });
    }
  }
  if (s.parallel_4way) {
    const sp = s.parallel_4way.upnote_profile_snapshot?.parallelSpeedup;
    const spNote = sp ? `upnote runs 4 branches concurrently via UpFlow (${sp}x parallel speedup)` : "4x 250k sin branches + join";
    rows.push({
      metric: "4-Way Parallel Compute Wave (warm peers)",
      upnote: fmtMs(s.parallel_4way.upnote_parallel_wave?.median_ms),
      jupyter: fmtMs(s.parallel_4way.jupyter_warm_sequential?.median_ms ?? s.parallel_4way.jupyter_sequential?.median_ms),
      marimo: fmtMs(s.parallel_4way.marimo_warm_sequential?.median_ms),
      notes: spNote,
    });
    if (s.parallel_4way.jupyter_cold_sequential) {
      rows.push({
        metric: "4-Way Parallel Wave (cold Jupyter comparison)",
        upnote: fmtMs(s.parallel_4way.upnote_parallel_wave?.median_ms),
        jupyter: fmtMs(s.parallel_4way.jupyter_cold_sequential.median_ms),
        marimo: "—",
        notes: "Cold CLI execution across identical 6-cell diamond",
      });
    }
  }
  if (s.export) {
    rows.push({
      metric: "Export Standalone HTML (24 cells)",
      upnote: fmtMs(s.export.upnote_html?.median_ms),
      jupyter: fmtMs(s.export.jupyter_html?.median_ms),
      marimo: fmtMs(s.export.marimo_html?.median_ms),
      notes: "Marimo export html bundles execution + static HTML generation",
    });
    rows.push({
      metric: "Export Jupyter .ipynb (24 cells)",
      upnote: fmtMs(s.export.upnote_ipynb?.median_ms),
      jupyter: "—",
      marimo: "—",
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
      metric: "Peak RSS Memory (CLI / Warm Server)",
      upnote: upCli ? `${upCli} MB (CLI)` + (r.upnote_server_mb ? ` / ${r.upnote_server_mb} MB (server)` : "") : "—",
      jupyter: jWarm ? `${jWarm} MB (ipykernel)` : (jCold ? `${jCold} MB` : "—"),
      marimo: mCold ? `${mCold} MB` : "—",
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

Reproducible, output-verified head-to-head benchmark suite comparing \`upnote\` (\`-O3\`) against **Jupyter** (\`jupyter_client\` / \`nbclient\` / \`nbconvert\` / \`ipykernel\`) and **Marimo**.

## Hardware & Environment

- **Machine**: ${env.machineType || "local"} (${env.cpuPlatform || env.cpu || "unknown"}, ${env.vcpus || "?"} vCPU, ${env.memoryGb || "?"} GB RAM)
- **OS & Kernel**: ${env.os || "unknown"}${env.kernel ? ` (kernel \`${env.kernel}\`)` : ""}
- **Tool Versions**: \`${v.upnote || "upnote"}\`, \`${v.up || "up"}\`, Python ${v.python || "?"}, jupyter_client ${v.jupyter_client || "N/A"}, nbclient ${v.jupyter_nbclient || "N/A"}, nbconvert ${v.jupyter_nbconvert || "N/A"}, ipykernel ${v.ipykernel || "N/A"}, marimo ${v.marimo || "N/A"}
- **Methodology**: ${env.methodology || "Warmup + median of >=5 measured iterations with strict output verification."}
- **Measured At**: ${env.timestampUtc || "unknown"}
${runLine}

## Verified Head-to-Head Results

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
  return `// Auto-generated from benchmarks/results.json by benchmarks/gen_charts.mjs — do not edit manually.\nexport const BENCHMARK_DATA = ${JSON.stringify(payload, null, 2)}\n`;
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
  console.log("[gen-charts] updated Dark/Light SVG charts, benchmarks/README.md, and website/src/data/benchmarks.upx");
}

main();
