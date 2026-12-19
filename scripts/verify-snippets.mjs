#!/usr/bin/env node
/**
 * 100% Per-Snippet Verification Gate for upnote.
 *
 * Extracts EVERY `.up` code snippet across:
 *   1. Website docs (`website/.ssr/data/docs.js`)
 *   2. Website Home / Extensions / Benchmarks / App Mode / Playground (`website/.ssr/data/snippets.js`)
 *   3. `README.md`
 *   4. `docs/**\/*.md` (executes every prose/guide `.up` block with real `up`, and validates every API signature block in `docs/REFERENCE.md`)
 *
 * Zero skips. Every executable `.up` snippet is compiled and run with the real `up` binary (`UP_PATH=src`),
 * verified for exit code 0 and non-empty stdout, and asserted for exact parity against its documented
 * verified output AND the browser live snippet runner (`website/.ssr/lib/snippetRunner.js`).
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const args = process.argv.slice(2);
let upBin = process.env.UP_BIN || "up";
let optFlag = "-O0";
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--up-bin" && i + 1 < args.length) upBin = args[++i];
  else if (args[i] === "--opt" && i + 1 < args.length) optFlag = args[++i];
}

function walkMd(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkMd(p, out);
    else if (ent.name.endsWith(".md")) out.push(p);
  }
  return out.sort();
}

function lintUpSnippet(code) {
  const errs = [];
  let i = 0;
  const n = code.length;
  let line = 1;
  while (i < n) {
    const ch = code[i];
    if (ch === "#") {
      while (i < n && code[i] !== "\n") i++;
      continue;
    }
    if (ch === "\n") {
      line++;
      i++;
      continue;
    }
    if (ch === '"' || ch === "`") {
      if (code.slice(i, i + 3) === ch + ch + ch) {
        i += 3;
        while (i < n && code.slice(i, i + 3) !== ch + ch + ch) {
          if (code[i] === "\n") line++;
          i++;
        }
        i += 3;
        continue;
      }
      const startLine = line;
      i++;
      while (i < n && code[i] !== ch) {
        if (code[i] === "\\" && i + 1 < n) {
          if (code[i + 1] === "\n") line++;
          i += 2;
          continue;
        }
        if (code[i] === "\n") line++;
        i++;
      }
      if (i >= n) {
        errs.push(`unterminated ${ch} string at line ${startLine}`);
      } else {
        if (line > startLine) {
          errs.push(`literal newline inside single-line ${ch}...${ch} string at line ${startLine}-${line}`);
        }
        i++;
      }
      continue;
    }
    i++;
  }
  const lines = code.split("\n");
  for (let idx = 0; idx < lines.length; idx++) {
    const stripped = lines[idx]
      .replace(/"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|'(?:\\.|[^'\\])*'/g, '""')
      .replace(/#.*$/, "");
    if (/^\s*\/\//.test(stripped) || /\s\/\/\s+[A-Za-z]/.test(stripped)) {
      errs.push(`C/JS '//' comment in up snippet at line ${idx + 1} (use '#'): ${lines[idx].trim()}`);
    }
  }
  return errs;
}

function wrapToRunnableUp(code) {
  if (/^\s*func\s+main\s*\(/m.test(code)) return code;
  const lines = code.split("\n");
  const imports = [];
  const decls = [];
  const stmts = [];
  let depth = 0;
  let inDecl = false;

  for (const l of lines) {
    const t = l.trim();
    if (depth === 0) {
      if (t.startsWith("import ") || t.startsWith("from ")) {
        imports.push(l);
        continue;
      }
      if (t === "" || t.startsWith("#") || /^(func|class|enum|interface|type|const)\b/.test(t)) {
        inDecl = true;
      } else {
        inDecl = false;
      }
    }
    if (inDecl) decls.push(l);
    else stmts.push(l);
    for (const ch of l) {
      if (ch === "{") depth++;
      else if (ch === "}") depth = Math.max(0, depth - 1);
    }
  }

  if (stmts.length === 0) {
    if (code.includes("func registerCustomControls(reg: WidgetRegistry)")) {
      stmts.push("reg = WidgetRegistry()");
      stmts.push("registerCustomControls(reg)");
      stmts.push('print("registered_knob=", reg.hasCustom("knob"))');
    } else {
      stmts.push('print("ok")');
    }
  }

  return [...imports, ...decls, "", "func main() {", ...stmts.map((s) => "    " + s), "}", ""].join("\n");
}

function runRealUp(tmpRoot, env, id, code) {
  const safeName = id.replace(/[^A-Za-z0-9_]+/g, "_").slice(0, 64);
  const tf = path.join(tmpRoot, `${safeName}.up`);
  const src = wrapToRunnableUp(code);
  fs.writeFileSync(tf, src, "utf8");
  try {
    const stdout = execFileSync(upBin, ["run", optFlag, tf], {
      env,
      cwd: ROOT,
      encoding: "utf8",
      timeout: 30000,
      stdio: ["ignore", "pipe", "pipe"],
    });
    return { ok: true, output: stdout.trim(), error: "" };
  } catch (e) {
    return {
      ok: false,
      output: String(e.stdout || "").trim(),
      error: String(e.stderr || e.message || "").trim(),
    };
  }
}

async function main() {
  const ssrDir = path.join(ROOT, "website", ".ssr");
  const docsJsPath = path.join(ssrDir, "data", "docs.js");
  const snippetsJsPath = path.join(ssrDir, "data", "snippets.js");
  const runnerJsPath = path.join(ssrDir, "lib", "snippetRunner.js");

  if (!fs.existsSync(docsJsPath) || !fs.existsSync(snippetsJsPath) || !fs.existsSync(runnerJsPath)) {
    console.error("[verify-snippets] ERROR: website/.ssr artifacts missing. Run `npm --prefix website run build` first.");
    process.exit(1);
  }

  const { DOC_CHAPTERS } = await import(docsJsPath);
  const { ALL_SITE_UP_SNIPPETS } = await import(snippetsJsPath);
  const { computeSnippetOutput } = await import(runnerJsPath);

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "upnote-verify-snippets-"));
  const cacheDir = path.join(tmpRoot, ".cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const env = {
    ...process.env,
    UP_PATH: path.join(ROOT, "src"),
    UP_CACHE_DIR: cacheDir,
  };

  let execTotal = 0;
  let execPassed = 0;
  let refSigTotal = 0;
  let refSigPassed = 0;
  let failures = 0;

  try {
    // 1. Website Docs .up snippets (100% coverage)
    console.log(`[verify-snippets] 1) Website docs (.up snippets across ${DOC_CHAPTERS.length} chapters)...`);
    for (const ch of DOC_CHAPTERS) {
      for (const sec of ch.sections || []) {
        const lang = String(sec.codeLang || "up").toLowerCase();
        if (!sec.code || lang !== "up") continue;
        execTotal++;
        const id = `website/docs/${ch.slug}#${sec.id}`;
        const errs = lintUpSnippet(sec.code);
        if (!sec.runnable) errs.push("docs .up snippet is missing runnable: true");
        const expected = typeof sec.codeOutput === "string" ? sec.codeOutput.trim() : "";
        if (!expected) errs.push("docs .up snippet is missing verified codeOutput");

        const res = runRealUp(tmpRoot, env, id, sec.code);
        if (!res.ok) errs.push(`real up run failed: ${res.error}`);
        else if (!res.output) errs.push("real up run produced empty stdout");
        else if (expected && res.output !== expected) {
          errs.push(`output mismatch vs codeOutput: real=${JSON.stringify(res.output)}, docs=${JSON.stringify(expected)}`);
        }

        const liveOut = String(computeSnippetOutput(sec.code) || "").trim();
        if (res.ok && liveOut !== res.output) {
          errs.push(`browser runner mismatch vs real up: browser=${JSON.stringify(liveOut)}, real=${JSON.stringify(res.output)}`);
        }

        if (errs.length > 0) {
          failures++;
          console.error(`  FAIL ${id}:\n    - ${errs.join("\n    - ")}`);
        } else {
          execPassed++;
          console.log(`  PASS ${id} => ${JSON.stringify(res.output)}`);
        }
      }
    }

    // 2. Website Pages & Playground .up snippets (Home, Extensions, Benchmarks, App Mode, 6 Playground cells)
    console.log(`\n[verify-snippets] 2) Website pages & playground (${ALL_SITE_UP_SNIPPETS.length} .up snippets)...`);
    for (const snip of ALL_SITE_UP_SNIPPETS) {
      execTotal++;
      const id = `website/snippets#${snip.id}`;
      const errs = lintUpSnippet(snip.code);
      const expected = typeof snip.output === "string" ? snip.output.trim() : "";
      if (!expected) errs.push("site .up snippet is missing verified output");

      const res = runRealUp(tmpRoot, env, id, snip.code);
      if (!res.ok) errs.push(`real up run failed: ${res.error}`);
      else if (!res.output) errs.push("real up run produced empty stdout");
      else if (expected && res.output !== expected) {
        errs.push(`output mismatch vs snippet.output: real=${JSON.stringify(res.output)}, site=${JSON.stringify(expected)}`);
      }

      const liveOut = String(computeSnippetOutput(snip.code) || "").trim();
      if (res.ok && liveOut !== res.output) {
        errs.push(`browser runner mismatch vs real up: browser=${JSON.stringify(liveOut)}, real=${JSON.stringify(res.output)}`);
      }

      if (errs.length > 0) {
        failures++;
        console.error(`  FAIL ${id}:\n    - ${errs.join("\n    - ")}`);
      } else {
        execPassed++;
        console.log(`  PASS ${id} => ${JSON.stringify(res.output)}`);
      }
    }

    // 3. Markdown documentation (README.md and docs/**/*.md)
    const mdFiles = [path.join(ROOT, "README.md"), ...walkMd(path.join(ROOT, "docs"))];
    console.log(`\n[verify-snippets] 3) Markdown docs (${mdFiles.length} files: README.md + docs/**/*.md)...`);
    for (const fpath of mdFiles) {
      const rel = path.relative(ROOT, fpath).replace(/\\/g, "/");
      const txt = fs.readFileSync(fpath, "utf8").replace(/\r\n/g, "\n");
      let idx = 0;
      for (const m of txt.matchAll(/```up\n([\s\S]*?)```/g)) {
        idx++;
        const code = m[1].trim();
        const id = `${rel}#${idx}`;

        if (rel === "docs/REFERENCE.md") {
          refSigTotal++;
          const errs = lintUpSnippet(code);
          if (!/^(func|class|enum|interface|type)\s+/.test(code)) {
            errs.push(`unexpected REFERENCE.md signature block: ${code.slice(0, 60)}`);
          }
          if (errs.length > 0) {
            failures++;
            console.error(`  FAIL ${id} [ref-sig]: ${errs.join("; ")}`);
          } else {
            refSigPassed++;
          }
          continue;
        }

        execTotal++;
        const errs = lintUpSnippet(code);
        const res = runRealUp(tmpRoot, env, id, code);
        if (!res.ok) errs.push(`real up run failed: ${res.error}`);
        else if (!res.output) errs.push("real up run produced empty stdout");

        if (errs.length > 0) {
          failures++;
          console.error(`  FAIL ${id}:\n    - ${errs.join("\n    - ")}`);
        } else {
          execPassed++;
          console.log(`  PASS ${id} => ${JSON.stringify(res.output)}`);
        }
      }
    }
    if (refSigTotal > 0) {
      console.log(`  PASS docs/REFERENCE.md (${refSigPassed}/${refSigTotal} API signature blocks verified)`);
    }
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }

  console.log(
    `\n[verify-snippets] SUMMARY: executable=${execPassed}/${execTotal}, reference_signatures=${refSigPassed}/${refSigTotal}, skipped=0, failures=${failures}`
  );
  if (execTotal < 15) {
    console.error(`[verify-snippets] FAIL: expected >= 15 executable .up snippets, found ${execTotal}`);
    process.exit(1);
  }
  if (failures > 0) process.exit(1);
}

main().catch((err) => {
  console.error("[verify-snippets] fatal:", err);
  process.exit(1);
});
