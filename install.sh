#!/bin/sh
# Prebuilt-first installer for upnote (falls back to building from source if needed)
set -eu

REPO="KennethanCeyer/upnote"
BIN_NAME="upnote"
INSTALL_DIR="${UPNOTE_INSTALL_DIR:-$HOME/.local/bin}"
VERSION="${UPNOTE_VERSION:-latest}"
FROM_SOURCE=0

for arg in "$@"; do
  case "$arg" in
    --from-source) FROM_SOURCE=1 ;;
  esac
done

OS="$(uname -s | tr '[:upper:]' '[:lower:]')"
ARCH="$(uname -m)"
case "$OS" in
  linux) OS_TAG="linux" ;;
  darwin) OS_TAG="macos" ;;
  *) echo "Unsupported OS: $OS" >&2; exit 1 ;;
esac
case "$ARCH" in
  x86_64|amd64) ARCH_TAG="x86_64" ;;
  arm64|aarch64) ARCH_TAG="arm64" ;;
  *) echo "Unsupported architecture: $ARCH" >&2; exit 1 ;;
esac

mkdir -p "$INSTALL_DIR"
ASSET="${BIN_NAME}-${OS_TAG}-${ARCH_TAG}"

if [ "$FROM_SOURCE" -eq 0 ]; then
  if [ "$VERSION" = "latest" ]; then
    BASE_URL="https://github.com/${REPO}/releases/latest/download"
  else
    BASE_URL="https://github.com/${REPO}/releases/download/${VERSION}"
  fi
  TMP_BIN="$(mktemp)"
  if curl -fsSL "${BASE_URL}/${ASSET}" -o "$TMP_BIN" 2>/dev/null; then
    chmod +x "$TMP_BIN"
    mv "$TMP_BIN" "${INSTALL_DIR}/${BIN_NAME}"
    echo "Installed ${BIN_NAME} to ${INSTALL_DIR}/${BIN_NAME}"
    "${INSTALL_DIR}/${BIN_NAME}" version || true
    exit 0
  fi
  rm -f "$TMP_BIN"
fi

echo "Prebuilt binary unavailable for ${OS_TAG}-${ARCH_TAG}; building from source with up..."
if ! command -v up >/dev/null 2>&1; then
  echo "error: 'up' compiler not found in PATH. Install up from https://uplang.dev first." >&2
  exit 1
fi
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT
git clone --depth 1 "https://github.com/${REPO}.git" "$TMP_DIR/upnote"
(cd "$TMP_DIR/upnote" && UP_PATH=src up build -O3 -o "${INSTALL_DIR}/${BIN_NAME}" src/main.up)
chmod +x "${INSTALL_DIR}/${BIN_NAME}"
echo "Built and installed ${BIN_NAME} to ${INSTALL_DIR}/${BIN_NAME}"
"${INSTALL_DIR}/${BIN_NAME}" version
