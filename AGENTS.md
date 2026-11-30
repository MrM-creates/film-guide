# FilmGuide · Regeln für alle Agenten

## Sprache

Schweizer Schreibweise in allen Texten. Verwende ss statt ß.

## Gestaltung

Gestaltung nach Skill [Hausstil](/Users/MrM/.claude/skills/hausstil/SKILL.md), Familie Produkt mit eigener Marke «Film Stock Guide», Kopie in `hausstil/` (siehe `hausstil/LIESMICH.md`). Die Oberfläche ist dunkel, mit Bernstein aus dem App-Symbol als einzigem Akzent und Packshots als Bilder. Eigene Bausteine stehen in `css/film-stock-guide.css`, die Kopie in `hausstil/` bleibt unverändert. Hauptgerät ist das iPhone hochkant (E56); ab 768 × 600 px (iPad, Mac) stehen Liste und Detail nebeneinander, die iPhone-Fassung bleibt darunter unverändert. Grundlage sind der Bauplan `21-Film-Stock-Guide-Aufbau.html` und die Skizze `19-Film-Stock-Guide-Skizze.html` im Ordner «Hausstil für Apps». Für Nutzerinnen und Nutzer heisst die App überall «Film Stock Guide», «FilmGuide» bleibt nur intern für Ordner und Code.

Vor jeder Änderung an der Oberfläche: `npm test` (Datenprüfung, Funktionsvergleich bei 390 und 1280 px mit Referenz in `tests/referenz/`, Breiten-Lauf des Hausstils) und `npm run test:gestaltung` (Gestaltungsprüfung iPhone, iPad und Mac). Aufrufe an `script.google.com` werden in den Tests immer abgefangen.

## Filmdaten

Fundus ist die einzige Quelle der Filme und Packshots. `npm run filme` holt eine Kopie aus Fundus. `data/films.json` und `img/filme/` sind erzeugte Dateien. Neue Filme und Korrekturen werden in Fundus gepflegt.

## Kameras

Die analogen Kameras des Fundus-Profils werden in Fundus gepflegt. `npm run filme` erzeugt dafür `data/ausruestung.json` und `img/ausruestung/` zusammen mit der Filmkopie. Kamera-IDs bestehender Rollen werden über `data/ausruestung-zuordnung.json` aufgelöst. Für dieses Profil gibt es in FilmGuide keine Objektivverwaltung. Andere Profile pflegen ihre Ausrüstung weiterhin in der App.

## Supabase

Supabase ist eine historische Quelle und darf nur gelesen werden. Zugangsschlüssel gehören nicht ins Projekt.
