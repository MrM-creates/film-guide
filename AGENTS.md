# FilmGuide · Regeln für alle Agenten

## Sprache

Schweizer Schreibweise in allen Texten. Verwende ss statt ß.

## Gestaltung

Es gilt der Skill [Hausstil](/Users/MrM/.codex/skills/hausstil/SKILL.md). Die Richtung nach E56 ist die Familie Produkt mit eigener Marke «Film Stock Guide». Die Oberfläche bleibt dunkel, mit Bernstein aus dem App-Symbol und Packshots als Bilder. Die Hausstil-Sitzung führt die Umstellung in einem eigenen Auftrag zuerst am iPhone durch. Grundlage sind der [Umstellungsplan](/Volumes/Interne%20SSD/Hausstil%20für%20Apps/05-Umstellungsplan.md) und die Skizze `19-Film-Stock-Guide-Skizze.html` im selben Ordner.

## Filmdaten

Fundus ist die einzige Quelle der Filme und Packshots. `npm run filme` holt eine Kopie aus Fundus. `data/films.json` und `img/filme/` sind erzeugte Dateien. Neue Filme und Korrekturen werden in Fundus gepflegt.

## Supabase

Supabase ist eine historische Quelle und darf nur gelesen werden. Zugangsschlüssel gehören nicht ins Projekt.
