#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
NODE_BIN="$("$ROOT_DIR/scripts/find-node-bin.sh")"
URL="http://127.0.0.1:4173/roll-folders.html"

if command -v curl >/dev/null 2>&1 && curl -fsS "$URL" >/dev/null 2>&1; then
  echo "FilmGuide Rollordner laeuft schon."
  echo "Oeffne: $URL"
  command -v open >/dev/null 2>&1 && open "$URL"
  exit 0
fi

cd "$ROOT_DIR"
echo "FilmGuide Rollordner startet..."
echo "Adresse: $URL"
echo

"$NODE_BIN" server/rollordner-server.mjs &
SERVER_PID=$!

for attempt in {1..30}; do
  if command -v curl >/dev/null 2>&1 && curl -fsS "$URL" >/dev/null 2>&1; then
    command -v open >/dev/null 2>&1 && open "$URL"
    wait "$SERVER_PID"
    exit $?
  fi
  sleep 0.5
done

echo "FilmGuide konnte nicht gestartet werden."
wait "$SERVER_PID"
