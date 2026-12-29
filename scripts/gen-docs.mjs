#!/usr/bin/env node
/**
 * Automated docstring extractor and 100% coverage checker for upnote.
 *
 * Parses all `src/*.up` modules and generates:
 *   - docs/REFERENCE.md
 *   - website/src/data/reference.upx
 *
 * Usage:
 *   node scripts/gen-docs.mjs          # regenerate docs and verify 100% coverage
 *   node scripts/gen-docs.mjs --check  # fail if any symbol lacks a docstring or outputs drift
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(repoRoot, "src");
const refMdPath = path.join(repoRoot, "docs", "REFERENCE.md");
const refUpxPath = path.join(repoRoot, "website", "src", "data", "reference.upx");
const checkMode = process.argv.includes("--check");

const MODULE_META = [
  {
    "id": "main",
    "file": "main.up",
    "title": "CLI Entry Point",
    "summary": "Native binary entry point forwarding OS arguments to runCli."
  },
  {
    "id": "model",
    "file": "model.up",
    "title": "Notebook Document Model",
    "summary": "Notebook, Cell, CellOutput MIME records, interactive WidgetSpec controls, and compact/pretty .upnb codecs."
  },
  {
    "id": "ipynb",
    "file": "ipynb.up",
    "title": "Jupyter .ipynb Codec",
    "summary": "Bidirectional Jupyter nbformat v4.5 (.ipynb) serializer, importer, and notebook file readers."
  },
  {
    "id": "dag_scope",
    "file": "dag_scope.up",
    "title": "Scope-Aware AST Analyzer",
    "summary": "Lexical tokenizer and scope-aware static def/ref analyzer for closures, loops, shadowing, classes, imports, destructuring, and SQL parameters."
  },
  {
    "id": "dag",
    "file": "dag.up",
    "title": "Reactive Dependency DAG & Variable Inspector",
    "summary": "Scope-aware dependency graph, cycle and multi-def detection, Kahn parallel wave scheduling, fingerprinting, and variable inspector."
  },
  {
    "id": "sql_table",
    "file": "sql_table.up",
    "title": "SQL Table & Parameter Codec",
    "summary": "In-memory relational SqlTable, up.data JSON bridge, and reactive $var/:var SQL parameter interpolator."
  },
  {
    "id": "sql_engine",
    "file": "sql_engine.up",
    "title": "Native SQL Query Engine",
    "summary": "Zero-dependency reactive SQL cell executor supporting SELECT, WHERE, JOIN, GROUP BY aggregates, ORDER BY, LIMIT, and DDL/DML."
  },
  {
    "id": "history",
    "file": "history.up",
    "title": "Autosave & Snapshot History",
    "summary": "Point-in-time notebook snapshots, cell-level diff calculation, and version restore."
  },
  {
    "id": "kernel_cache",
    "file": "kernel_cache.up",
    "title": "Kernel Binary Cache & Codegen",
    "summary": "Content-addressed native cell binary cache, parameterized widget codegen, and stdout/telemetry parsers."
  },
  {
    "id": "kernel",
    "file": "kernel.up",
    "title": "Native up Kernel",
    "summary": "UpFlow parallel wave execution, SQL cell evaluation, Auto/Lazy reactive modes, timeout enforcement, and cooperative cancellation."
  },
  {
    "id": "profiler",
    "file": "profiler.up",
    "title": "Execution Profiler & Timeline",
    "summary": "Per-cell wall, compile, exec, CPU, peak RSS, and allocation telemetry with parallel speedup analysis and Gantt timelines."
  },
  {
    "id": "terminal",
    "file": "terminal.up",
    "title": "Terminal & upterm Visualizers",
    "summary": "Inline Kitty, iTerm2/OSC 1337, Sixel, upterm OSC 7770/7771, Unicode Braille charts, audio waveforms, and box-drawing tables."
  },
  {
    "id": "export",
    "file": "export.up",
    "title": "Notebook Exporters",
    "summary": "Standalone Light/Dark HTML with profiling panel, GitHub Markdown, runnable .up scripts, and upterm/terminal rendering."
  },
  {
    "id": "webui_assets",
    "file": "webui_assets.up",
    "title": "Live Webview Assets (uptrans)",
    "summary": "Embedded JavaScript and CSS assets compiled from webui/src/app.up via uptrans for self-contained live notebook serving."
  },
  {
    "id": "auth",
    "file": "auth.up",
    "title": "Security & Authentication",
    "summary": "Salted SHA-256 password verification, session cookies, and static bearer tokens."
  },
  {
    "id": "files",
    "file": "files.up",
    "title": "Workspace File Explorer",
    "summary": "Path-traversal-safe directory listing, folder and notebook creation, renaming, deletion, and file persistence for notebook workspaces."
  },
  {
    "id": "extensions",
    "file": "extensions.up",
    "title": "Third-Party Extension Host",
    "summary": "Workspace extension discovery, manifest validation, static asset serving, and CLI scaffolding."
  },
  {
    "id": "widgets",
    "file": "widgets.up",
    "title": "Controllable & Custom Widgets",
    "summary": "Widget builders, custom HTML widget registration, and upterm OSC 7771/7772 bidirectional events."
  },
  {
    "id": "visualizers",
    "file": "visualizers.up",
    "title": "Ecosystem Visualizers & Syntax Highlighting",
    "summary": "Rich HTML and upterm OSC 7770 visualizers for up.plot, up.data, up.num, up.audio, up.image, and up.ml plus up syntax highlighters."
  },
  {
    "id": "repl",
    "file": "repl.up",
    "title": "Interactive Console REPL",
    "summary": "Cell-by-cell console REPL, embedded command execution, and reactive upterm event handling."
  },
  {
    "id": "server_html",
    "file": "server_html.up",
    "title": "Server Context & Studio HTML Shell",
    "summary": "HTTP response types, server runtime session context, and accessible Studio HTML shell builders."
  },
  {
    "id": "server_routes",
    "file": "server_routes.up",
    "title": "Modular REST & Export Route Handlers",
    "summary": "Decomposed HTTP route handlers for Auth, Notebook, Cells, Files, Exports, Snapshots, Extensions, and Kernel APIs."
  },
  {
    "id": "server",
    "file": "server.up",
    "title": "Interactive HTTP Server",
    "summary": "CSRF/Auth-guarded HTTP dispatcher, blocking TCP accept loop, and Studio/App Mode server entry points."
  },
  {
    "id": "cli",
    "file": "cli.up",
    "title": "CLI Commands",
    "summary": "Subcommands for init, run, profile, repl, render, export, check, serve, and version."
  }
];

function parseDocLines(rawLines) {
  const lines = rawLines.map((l) => l.replace(/^\s*## ?/, ""));
  const summaryParts = [];
  const params = [];
  let returns = "";
  const exampleLines = [];
  let inExample = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (inExample) {
      exampleLines.push(line.replace(/^  /, ""));
      continue;
    }
    if (trimmed === "Example:" || trimmed === "Examples:") {
      inExample = true;
      continue;
    }
    if (trimmed.startsWith("@param ")) {
      const rest = trimmed.slice(7).trim();
      const sp = rest.indexOf(" ");
      if (sp > 0) {
        params.push({ name: rest.slice(0, sp), desc: rest.slice(sp + 1).trim() });
      } else {
        params.push({ name: rest, desc: "" });
      }
      continue;
    }
    if (trimmed.startsWith("@return ")) {
      returns = trimmed.slice(8).trim();
      continue;
    }
    if (trimmed.length > 0) {
      summaryParts.push(trimmed);
    }
  }

  return {
    summary: summaryParts.join(" "),
    params,
    returns,
    example: exampleLines.join("\n").trim()
  };
}

function parseFuncHeader(raw, isMethod) {
  const prefix = isMethod ? /^\s+(?:pub\s+)?func\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/ : /^(?:pub\s+)?func\s+((?:\[*[A-Za-z_][A-Za-z0-9_]*\]*\.)?[A-Za-z_][A-Za-z0-9_.]*)\s*\(/;
  const m = raw.match(prefix);
  if (!m) return null;
  const name = m[1];
  const openIdx = raw.indexOf("(", m.index + m[0].length - 1);
  let depth = 0;
  let closeIdx = -1;
  for (let k = openIdx; k < raw.length; k++) {
    if (raw[k] === "(") depth += 1;
    else if (raw[k] === ")") {
      depth -= 1;
      if (depth === 0) {
        closeIdx = k;
        break;
      }
    }
  }
  if (closeIdx < 0) return null;
  const paramStr = raw.slice(openIdx + 1, closeIdx).trim();
  const rest = raw.slice(closeIdx + 1);
  const retMatch = rest.match(/^\s*->\s*([^\s{=]+)/);
  const retType = retMatch ? retMatch[1].trim() : null;
  return { name, paramStr, retType };
}

function parseModule(meta) {
  const filePath = path.join(srcDir, meta.file);
  const text = fs.readFileSync(filePath, "utf8");
  const lines = text.split(/\r?\n/);

  const symbols = [];
  const missing = [];
  let docBuffer = [];
  let currentClass = null;
  let braceDepth = 0;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();
    const lineNum = i + 1;

    if (trimmed.startsWith("##")) {
      docBuffer.push(raw);
      continue;
    }

    if (trimmed === "" || trimmed.startsWith("#")) {
      if (trimmed === "") {
        docBuffer = [];
      }
      continue;
    }

    // Top-level declarations (braceDepth === 0)
    if (braceDepth === 0) {
      const classMatch = raw.match(/^(?:pub\s+)?(class|struct|enum)\s+([A-Za-z_][A-Za-z0-9_]*)\b/);
      if (classMatch) {
        const kind = classMatch[1];
        const name = classMatch[2];
        const hasDoc = docBuffer.length > 0;
        const parsed = parseDocLines(docBuffer);
        if (!hasDoc || !parsed.summary) {
          missing.push(`${meta.file}:${lineNum} ${kind} ${name}`);
        }
        const sym = {
          id: `${meta.id}-${name.toLowerCase()}`,
          module: meta.id,
          moduleTitle: meta.title,
          file: `src/${meta.file}`,
          line: lineNum,
          kind,
          name,
          signature: `${kind} ${name}`,
          summary: parsed.summary,
          params: parsed.params,
          returns: parsed.returns,
          example: parsed.example,
          fields: [],
          methods: []
        };
        symbols.push(sym);
        currentClass = sym;
        docBuffer = [];
      } else {
        const constMatch = raw.match(/^(?:pub\s+)?const\s+([A-Za-z_][A-Za-z0-9_]*)\s*:\s*([^=]+)=\s*(.+)$/);
        if (constMatch) {
          const name = constMatch[1];
          const typeName = constMatch[2].trim();
          const val = constMatch[3].trim();
          const hasDoc = docBuffer.length > 0;
          const parsed = parseDocLines(docBuffer);
          if (!hasDoc || !parsed.summary) {
            missing.push(`${meta.file}:${lineNum} const ${name}`);
          }
          symbols.push({
            id: `${meta.id}-${name.toLowerCase()}`,
            module: meta.id,
            moduleTitle: meta.title,
            file: `src/${meta.file}`,
            line: lineNum,
            kind: "const",
            name,
            signature: `const ${name}: ${typeName} = ${val}`,
            summary: parsed.summary,
            params: parsed.params,
            returns: parsed.returns,
            example: parsed.example
          });
          docBuffer = [];
        } else {
          const funcMatch = parseFuncHeader(raw, false);
          if (funcMatch) {
            const name = funcMatch.name;
            const paramStr = funcMatch.paramStr;
            const retType = funcMatch.retType ? funcMatch.retType : "nil";
            const isReceiver = name.includes(".");
            const hasDoc = docBuffer.length > 0;
            const parsed = parseDocLines(docBuffer);
            if (!hasDoc || !parsed.summary) {
              missing.push(`${meta.file}:${lineNum} func ${name}`);
            }
            symbols.push({
              id: `${meta.id}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
              module: meta.id,
              moduleTitle: meta.title,
              file: `src/${meta.file}`,
              line: lineNum,
              kind: isReceiver ? "method" : "func",
              name,
              signature: `func ${name}(${paramStr}) -> ${retType}`,
              summary: parsed.summary,
              params: parsed.params,
              returns: parsed.returns,
              example: parsed.example
            });
            docBuffer = [];
          } else {
            docBuffer = [];
          }
        }
      }
    } else if (braceDepth === 1 && currentClass) {
      // Inside a class body: capture fields and methods
      const methodMatch = parseFuncHeader(raw, true);
      if (methodMatch) {
        const mName = methodMatch.name;
        const paramStr = methodMatch.paramStr;
        const retType = methodMatch.retType ? methodMatch.retType : (mName === "init" ? currentClass.name : "nil");
        const fullName = `${currentClass.name}.${mName}`;
        const hasDoc = docBuffer.length > 0;
        const parsed = parseDocLines(docBuffer);
        if (!hasDoc || !parsed.summary) {
          missing.push(`${meta.file}:${lineNum} method ${fullName}`);
        }
        const mSym = {
          id: `${meta.id}-${fullName.toLowerCase().replaceAll(".", "-")}`,
          module: meta.id,
          moduleTitle: meta.title,
          file: `src/${meta.file}`,
          line: lineNum,
          kind: "method",
          owner: currentClass.name,
          name: fullName,
          shortName: mName,
          signature: `func ${fullName}(${paramStr}) -> ${retType}`,
          summary: parsed.summary,
          params: parsed.params,
          returns: parsed.returns,
          example: parsed.example
        };
        currentClass.methods.push(mSym);
        symbols.push(mSym);
        docBuffer = [];
      } else {
        const fieldMatch = raw.match(/^\s+([A-Za-z_][A-Za-z0-9_]*)\s*:\s*([A-Za-z0-9_<>, ]+)$/);
        if (fieldMatch && !trimmed.startsWith("func ")) {
          currentClass.fields.push({ name: fieldMatch[1], type: fieldMatch[2].trim() });
        }
        docBuffer = [];
      }
    } else {
      docBuffer = [];
    }

    // Track brace depth (strip strings and comments first)
    const stripped = raw.replace(/"(?:\\.|[^"\\])*"/g, "").replace(/#.*$/, "");
    for (const ch of stripped) {
      if (ch === "{") braceDepth += 1;
      else if (ch === "}") {
        braceDepth -= 1;
        if (braceDepth <= 0) {
          braceDepth = 0;
          currentClass = null;
        }
      }
    }
  }

  return {
    ...meta,
    symbols,
    missing
  };
}

function generateMarkdown(modules, stats) {
  const out = [];
  out.push("# upnote API Reference");
  out.push("");
  out.push(
    `Complete API reference for \`upnote\` covering ${stats.totalSymbols} exported symbols across ${stats.moduleCount} modules.`
  );
  out.push("");
  out.push("## Modules");
  out.push("");
  out.push("| Module | Source | Symbols | Description |");
  out.push("| --- | --- | ---: | --- |");
  for (const m of modules) {
    out.push(`| [${m.title}](#${m.id}) | \`src/${m.file}\` | ${m.symbols.length} | ${m.summary} |`);
  }
  out.push("");

  for (const m of modules) {
    out.push(`<a id="${m.id}"></a>`);
    out.push(`## ${m.title}`);
    out.push("");
    out.push(m.summary);
    out.push("");
    for (const sym of m.symbols) {
      out.push(`### \`${sym.name}\``);
      out.push("");
      out.push("```up");
      out.push(sym.signature);
      out.push("```");
      out.push("");
      out.push(sym.summary);
      out.push("");
      if (sym.fields && sym.fields.length > 0) {
        out.push("Fields:");
        for (const f of sym.fields) {
          out.push(`- \`${f.name}: ${f.type}\``);
        }
        out.push("");
      }
      if (sym.params.length > 0) {
        out.push("Parameters:");
        for (const p of sym.params) {
          out.push(`- \`${p.name}\`: ${p.desc}`);
        }
        out.push("");
      }
      if (sym.returns) {
        out.push(`Returns: ${sym.returns}`);
        out.push("");
      }
      if (sym.example) {
        out.push("```up");
        out.push(sym.example);
        out.push("```");
        out.push("");
      }
    }
  }

  return out.join("\n").trimEnd() + "\n";
}

function generateUpxData(modules, stats) {
  const modSummary = modules.map((m) => ({
    id: m.id,
    file: `src/${m.file}`,
    title: m.title,
    summary: m.summary,
    count: m.symbols.length
  }));

  const items = [];
  for (const m of modules) {
    for (const s of m.symbols) {
      items.push({
        id: s.id,
        module: s.module,
        moduleTitle: s.moduleTitle,
        file: s.file,
        line: s.line,
        kind: s.kind,
        name: s.name,
        signature: s.signature,
        summary: s.summary,
        params: s.params,
        returns: s.returns,
        example: s.example,
        fields: s.fields || []
      });
    }
  }

  return [
    "// AUTO-GENERATED by scripts/gen-docs.mjs from src/**/*.up docstrings. Do not edit by hand.",
    "",
    `export const REFERENCE_STATS = ${JSON.stringify(stats, null, 4)}`,
    "",
    `export const REFERENCE_MODULES = ${JSON.stringify(modSummary, null, 4)}`,
    "",
    `export const REFERENCE_ITEMS = ${JSON.stringify(items, null, 4)}`,
    ""
  ].join("\n");
}

function main() {
  // Verify every .up file in src/ is accounted for
  const actualFiles = fs
    .readdirSync(srcDir)
    .filter((f) => f.endsWith(".up"))
    .sort();
  const knownFiles = MODULE_META.map((m) => m.file).sort();
  for (const f of actualFiles) {
    if (!knownFiles.includes(f)) {
      console.error(`[gen-docs] error: src/${f} is not registered in MODULE_META`);
      process.exit(1);
    }
  }

  const modules = MODULE_META.map(parseModule);
  const allMissing = modules.flatMap((m) => m.missing);
  const totalSymbols = modules.reduce((acc, m) => acc + m.symbols.length, 0);
  const documentedSymbols = totalSymbols - allMissing.length;
  const coveragePct = totalSymbols === 0 ? 100 : Math.round((documentedSymbols / totalSymbols) * 1000) / 10;

  const stats = {
    moduleCount: modules.length,
    totalSymbols,
    documentedSymbols,
    coveragePct
  };

  if (allMissing.length > 0) {
    console.error(`[gen-docs] FAILED: ${allMissing.length} symbol(s) missing docstrings (${coveragePct}% coverage):`);
    for (const item of allMissing) {
      console.error(`  - ${item}`);
    }
    process.exit(1);
  }

  const mdContent = generateMarkdown(modules, stats);
  const upxContent = generateUpxData(modules, stats);

  if (checkMode) {
    let drift = false;
    if (!fs.existsSync(refMdPath) || fs.readFileSync(refMdPath, "utf8") !== mdContent) {
      console.error("[gen-docs] FAILED: docs/REFERENCE.md is out of sync with src/**/*.up");
      drift = true;
    }
    if (!fs.existsSync(refUpxPath) || fs.readFileSync(refUpxPath, "utf8") !== upxContent) {
      console.error("[gen-docs] FAILED: website/src/data/reference.upx is out of sync with src/**/*.up");
      drift = true;
    }
    if (drift) {
      console.error("[gen-docs] Run `node scripts/gen-docs.mjs` to regenerate reference files.");
      process.exit(1);
    }
    console.log(
      `[gen-docs] PASS: ${totalSymbols}/${totalSymbols} symbols documented (100% coverage) across ${modules.length} modules; REFERENCE.md and reference.upx are in sync.`
    );
    return;
  }

  fs.mkdirSync(path.dirname(refMdPath), { recursive: true });
  fs.mkdirSync(path.dirname(refUpxPath), { recursive: true });
  fs.writeFileSync(refMdPath, mdContent, "utf8");
  fs.writeFileSync(refUpxPath, upxContent, "utf8");
  console.log(
    `[gen-docs] Generated docs/REFERENCE.md and website/src/data/reference.upx (${totalSymbols} symbols, 100% docstring coverage).`
  );
}

main();
