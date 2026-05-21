#!/usr/bin/env bash
set -euo pipefail

LABEL="ch.mrm.filmguide.roll-folder-sync"
PLIST_PATH="$HOME/Library/LaunchAgents/$LABEL.plist"
UID_VALUE="$(id -u)"

if launchctl print "gui/$UID_VALUE/$LABEL" >/dev/null 2>&1; then
  launchctl bootout "gui/$UID_VALUE/$LABEL" >/dev/null 2>&1 || true
fi

rm -f "$PLIST_PATH"

echo "Entfernt: $LABEL"
