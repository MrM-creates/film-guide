#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LABEL="ch.mrm.filmguide.roll-folder-sync"
PLIST_PATH="$HOME/Library/LaunchAgents/$LABEL.plist"
LOG_DIR="$HOME/Library/Logs/FilmGuide"
NODE_BIN="${NODE_BIN:-$(command -v node)}"
PORT="${PORT:-4173}"
HOST="${HOST:-127.0.0.1}"
UID_VALUE="$(id -u)"

if [[ -z "$NODE_BIN" ]]; then
  echo "Node wurde nicht gefunden. Installiere Node oder setze NODE_BIN."
  exit 1
fi

mkdir -p "$HOME/Library/LaunchAgents" "$LOG_DIR"

cat > "$PLIST_PATH" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>$NODE_BIN</string>
    <string>$ROOT_DIR/server/admin-server.mjs</string>
  </array>
  <key>WorkingDirectory</key>
  <string>$ROOT_DIR</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>HOST</key>
    <string>$HOST</string>
    <key>PORT</key>
    <string>$PORT</string>
  </dict>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <dict>
    <key>SuccessfulExit</key>
    <false/>
  </dict>
  <key>StandardOutPath</key>
  <string>$LOG_DIR/roll-folder-sync.out.log</string>
  <key>StandardErrorPath</key>
  <string>$LOG_DIR/roll-folder-sync.err.log</string>
</dict>
</plist>
PLIST

if launchctl print "gui/$UID_VALUE/$LABEL" >/dev/null 2>&1; then
  launchctl bootout "gui/$UID_VALUE/$LABEL" >/dev/null 2>&1 || true
fi

launchctl bootstrap "gui/$UID_VALUE" "$PLIST_PATH"
launchctl kickstart -k "gui/$UID_VALUE/$LABEL"

echo "Installiert: $PLIST_PATH"
echo "URL: http://$HOST:$PORT/roll-folders.html"

for attempt in {1..20}; do
  if curl -fsS "http://$HOST:$PORT/roll-folders.html" >/dev/null 2>&1; then
    echo "Status: erreichbar"
    exit 0
  fi
  sleep 0.5
done

echo "Status: nicht erreichbar"
echo "LaunchAgent:"
launchctl print "gui/$UID_VALUE/$LABEL" 2>&1 | sed -n '1,120p' || true
echo "Fehlerlog:"
tail -n 80 "$LOG_DIR/roll-folder-sync.err.log" 2>/dev/null || true
exit 1
