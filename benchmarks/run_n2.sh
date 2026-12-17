#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
cd "$REPO_ROOT"

UP_BIN="${UP_BIN:-up}"
UPNOTE_BIN="/tmp/upnote-bench-bin"

echo "[run_n2] building upnote (-O3)..."
UP_PATH=src "$UP_BIN" build -O3 --no-cache -o "$UPNOTE_BIN" src/main.up
chmod +x "$UPNOTE_BIN"
"$UPNOTE_BIN" version

PY_BIN="python3"
if [ -n "${BENCH_VENV:-}" ] && [ -x "${BENCH_VENV}/bin/python" ]; then
  PY_BIN="${BENCH_VENV}/bin/python"
fi

echo "[run_n2] executing benchmark suite with ${PY_BIN}..."
"$PY_BIN" benchmarks/bench_upnote.py --upnote "$UPNOTE_BIN" --out benchmarks/results.json --runs 5

echo "[run_n2] regenerating Dark/Light SVG charts and benchmarks/README.md..."
node benchmarks/gen_charts.mjs
rm -f "$UPNOTE_BIN"
