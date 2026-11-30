# Film Stock Guide: App-Symbol

Stand: 30.11.2026 · Hausstil 1.1, Entscheide E34–E38, E42–E44

| | |
|---|---|
| Motiv | Patrone · Patrone mit Filmzunge nach einer Bildvorlage des Nutzers, ersetzt am 30.11.2026 den schrägen Filmstreifen aus Runde 5 (E42), weil er neben dem Namen schief wirkte. |
| Fläche | `#B87910` (Bernstein) |
| Motiv-Farbe | `#F7F3EA` (Creme) |
| Stil | flaches Motiv in Creme auf kräftiger Farbfläche, kein Text, kein Foto |
| Herkunft | Vektor, gezeichnet von Claude im 100er-Raster, erzeugt mit `symbole_erzeugen.py` im Ordner «Hausstil für Apps/symbole» |

## Dateien

| Datei | Grösse | Wofür |
|---|---|---|
| `favicon.svg` | Vektor, gerundet | Browser-Tab, Kopfzeile (24 px, am Handy 22 px) |
| `favicon-32.png` | 32 × 32 | ältere Browser |
| `apple-touch-icon.png` | 180 × 180, vollflächig | Homescreen iPhone und iPad |
| `icon-192.png`, `icon-512.png` | gerundet | Manifest, Chrome-App im Dock |
| `icon-maskable-512.png` | 512 × 512, vollflächig | Android, Motiv auf 80 % |
| `icon.svg` | Vektor, vollflächig | Vorlage für weitere Grössen |

## Einbau

1. Dateien ins Wurzelverzeichnis der App kopieren (dort, wo `index.html` liegt).
2. Zeilen aus `head.html` in den `<head>` übernehmen.
3. `icons` aus `manifest-icons.json` ins `manifest.webmanifest` übernehmen (oder die Datei neu anlegen).
4. Kopfzeile links: `<a class="hs-marke" href="./"><img src="favicon.svg" alt="">Film Stock Guide</a>`.
5. Chrome-App neu installieren, damit das Dock das neue Symbol zeigt.

## Im Film Stock Guide

Quelle: Fundus `marke/film-stock-guide/` (E32, E57), gleiche Dateien wie in «Hausstil für Apps/symbole/film-stock-guide». Eingebaut am 30.11.2026: Dateien im Wurzelordner, verwendet in `index.html` (Tab, Homescreen, Kopfzeile), `js/texte.js` (Fusszeile) und `manifest.webmanifest`. Am 30.11.2026 durch die Patrone ersetzt (E57); nach dem Ersetzen die App am iPhone neu zum Home-Bildschirm hinzufügen.
