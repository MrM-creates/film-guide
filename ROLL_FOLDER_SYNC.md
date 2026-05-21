# FilmGuide Ordner-Sync

Lokaler Helfer fuer Scan-Ordner auf dem Mac mini.

## UI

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
npm run rolls:agent:install
```

Entfernen:

```bash
npm run rolls:agent:uninstall
```

Der LaunchAgent startet den lokalen Server beim Login automatisch und startet ihn nach Absturz neu.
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
