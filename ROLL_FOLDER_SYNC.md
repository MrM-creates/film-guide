# FilmGuide Ordner-Sync

Lokaler Helfer fuer Scan-Ordner auf dem Mac mini.

## UI

Einfach:

```text
FilmGuide Rollordner starten.command doppelklicken
```

Dann oeffnen:

```text
http://127.0.0.1:4173/roll-folders.html
```

Terminal:

```bash
scripts/start-roll-folder-sync.sh
```

Oeffnen:

```text
http://127.0.0.1:4173/roll-folders.html
```

Default-Ziel:

```text
/Volumes/Fotos/analog photography
```

## Automatischer Start

Installieren:

```bash
scripts/install-roll-folder-sync-agent.sh
```

Entfernen:

```bash
scripts/uninstall-roll-folder-sync-agent.sh
```

Der LaunchAgent startet den lokalen Rollordner-Dienst beim Login automatisch und startet ihn nach einem Absturz neu. Wenn der LaunchAgent vor Auftrag 14 installiert wurde, installiere ihn nach der Übernahme erneut, damit er den neuen Dienst startet.
Das Install-Skript prueft nach dem Start, ob die lokale URL wirklich erreichbar ist. Wenn nicht, gibt es den LaunchAgent-Status und das Fehlerlog aus.

## Logs

```text
~/Library/Logs/FilmGuide/roll-folder-sync.out.log
~/Library/Logs/FilmGuide/roll-folder-sync.err.log
```

## CLI

Vorschau:

```bash
npm run rolls:create-folders -- --email "maniwinkler@icloud.com" --dry-run
```

Ordner erstellen:

```bash
npm run rolls:create-folders -- --email "maniwinkler@icloud.com"
```
