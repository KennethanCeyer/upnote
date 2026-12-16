#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
PYTHON_BIN="${BENCH_PYTHON:-python3}"

UP_PATH=src up build -O3 -o /tmp/bench_upnote_bin benchmarks/bench_upnote.up
"$PYTHON_BIN" benchmarks/bench_n2.py
