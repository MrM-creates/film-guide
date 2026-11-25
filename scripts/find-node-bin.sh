#!/usr/bin/env bash
set -euo pipefail

if [[ -n "${NODE_BIN:-}" && -x "$NODE_BIN" ]]; then
  echo "$NODE_BIN"
  exit 0
fi

if command -v node >/dev/null 2>&1; then
  command -v node
  exit 0
fi

for candidate in \
  "/opt/homebrew/bin/node" \
  "/usr/local/bin/node" \
  "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node"
do
  if [[ -x "$candidate" ]]; then
    echo "$candidate"
    exit 0
  fi
done

echo "Node wurde nicht gefunden. Installiere Node.js oder setze NODE_BIN=/pfad/zu/node." >&2
exit 1
