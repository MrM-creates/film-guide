# FilmGuide Ordner-Sync

Lokaler Helfer fuer Scan-Ordner auf dem Mac mini.

**Einfacher am Computer:** Im Film Stock Guide in Chrome oder Edge unter «Meine Rollen › Profil › Scan-Ordner» den Ordner auf der Foto-SSD wählen und einmal «Ordner prüfen», dann «Ordner anlegen». Danach entstehen die Ordner von selbst: beim Markieren als entwickelt am Computer und für Rollen vom iPhone beim nächsten Öffnen der App am Computer. Das geht auf jedem Mac ohne Installation, auch unterwegs. Gleiche Regeln wie dieser Dienst: ein Ordner pro entwickelter Rolle, Ordnername mit Roll-ID, vorhandene Ordner bleiben.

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

## Auf dem MacBook (unterwegs)

Der Dienst läuft auf jedem Mac, an dem die Foto-SSD hängt, auch ausserhalb des Heimnetzes. Er braucht Internet (die entwickelten Rollen kommen aus der Tabelle) und die angeschlossene SSD.

Einmal einrichten (Node und Git müssen installiert sein, prüfen mit `node -v`, sonst `brew install node`):

```bash
git clone https://github.com/MrM-creates/film-guide.git ~/FilmGuide
cd ~/FilmGuide && npm run rolls:agent:install
```

Danach am MacBook öffnen:

```text
http://127.0.0.1:4173/roll-folders.html
```

- Das Ziel `/Volumes/Fotos/analog photography` passt, solange die SSD am MacBook «Fotos» heisst. Sonst einmal mit «Ordner wählen» setzen.
- Die E-Mail-Adresse beim ersten Mal eintragen, die Seite merkt sich sie.
- Neuen Stand holen: `cd ~/FilmGuide && git pull`. Ändert sich der Dienst selbst, danach `npm run rolls:agent:install` erneut ausführen.

## Logs

```text
~/Library/Logs/FilmGuide/roll-folder-sync.out.log
~/Library/Logs/FilmGuide/roll-folder-sync.err.log
```

## CLI

Vorschau:

```bash
npm run rolls:create-folders -- --email "DEINE-PROFIL-ADRESSE" --dry-run
```

Ordner erstellen:

```bash
npm run rolls:create-folders -- --email "DEINE-PROFIL-ADRESSE"
```
