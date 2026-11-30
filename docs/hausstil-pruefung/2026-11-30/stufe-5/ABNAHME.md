# Abnahme Film Stock Guide · 30.11.2026 · Stufe 5 (iPad und Mac)

Geprüft an: echte App, Branch `claude/fsg-hausstil-7fae97` (ab `main` 7e8cd5b), lokaler Server. Ausgang ist die iPhone-Fassung, die der Nutzer am 30.11.2026 freigegeben hat. Plan `docs/stufe-5-plan.md` mit den Antworten der Hausstil-Sitzung (Liste schmal mit Zeilen, Detail mit der übrigen Breite, Filter überall als Blatt).

Breiten-Lauf (`npm run test:hausstil`): **BESTANDEN**, 990 Läufe (Gast 12 Zustände, Nutzer 1, ohne Profil 2; 320–1440 px in 20-px-Schritten und alle Gerätegrössen hoch und quer, je oben und am Ende, Vergleich mit 1280 px). Berichte unter `breiten/<profil>/BERICHT.md`.

Gestaltungsprüfung (`node tests/gestaltung.mjs --breit`): 44 Zustände × iPad 768 × 1024, iPad quer 1024 × 768, Mac 1280 × 800 und 1440 × 900 = 176 Aufnahmen, 0 nicht bestanden, fremd angefragt nichts. Messung `MESSUNG.md`, Screenshots `bilder/` (nur lokal).

| Regel | iPhone | iPad | iPad quer | Mac |
|---|---|---|---|---|
| Kein seitliches Scrollen | bestanden | bestanden | bestanden | bestanden |
| Tippflächen ≥ 44 px | bestanden | bestanden | bestanden | nicht geprüft (Maus) |
| Felder ≥ 16 px Schrift | bestanden | bestanden | bestanden | nicht geprüft (Maus) |
| Fixierte Fläche | bestanden (18 %) | bestanden (nichts fixiert) | bestanden | bestanden |
| Hauptaktion erreichbar | bestanden | bestanden | bestanden | bestanden |
| Sichere Ränder | bestanden | bestanden | bestanden | – |
| Alles da wie am Desktop | bestanden | bestanden | bestanden | Referenz |
| Nichts abgeschnitten, keine Überlappung | bestanden | bestanden | bestanden | bestanden |
| Innenabstand ≥ 6 px | bestanden | bestanden | bestanden | bestanden |
| Gestaltungsprüfung (GESTALTUNG.md) | bestanden | bestanden | bestanden | bestanden |

Funktionsvergleich: bestanden bei 390 und bei 1280 px, je mit der einen begründeten Abweichung (Suche nach 24.11.2026). Datenprüfung bestanden.

iPhone unverändert: Alle 135 iPhone-Aufnahmen neu gemacht und Bild für Bild mit dem freigegebenen Stand verglichen. Abweichungen gibt es nur in den Ansichten des Nachtrags P7 (gewollt) und als Zufallsunterschiede: Schwebezustand eines Knopfs unter dem Mauszeiger, 16 px andere Scrolllage im Blatt nach dem Fokus, Glättung der Packshots.

## Aufbau ab 768 × 600 px

- Kopf mit Symbol, «Film Stock Guide» und den Bereichen «Filme · Meine Rollen» (aktiv mit Bernstein-Linie); in «Meine Rollen» rechts «Profil» und «Rolle anlegen». Keine Leiste unten.
- Liste links, iPad hoch flexibel neben 360 px Detail, ab 1024 px Liste 420–540 px und das Detail mit der übrigen Breite (Inhalt höchstens 720 px). Die gewählte Zeile ist markiert, ohne Wahl ist der erste Treffer gewählt.
- Beide Spalten scrollen für sich, Kopf und Fusszeile stehen im Fluss. So ist nichts über dem Inhalt fixiert, und die Detailspalte zählt nicht als feste Fläche.
- Hauptaktion unten in der Detailspalte: «Rolle anlegen» im Film. In «Meine Rollen» ist «Rolle anlegen» oben rechts die Hauptaktion, der nächste Status in der Spalte darum als Zweitaktion (Bernstein-Rahmen), damit nie zwei gleich starke Hauptknöpfe stehen.
- Film aus einer Rolle («Film ansehen») erscheint in der Detailspalte mit «‹ Rolle».
- Blätter mittig, höchstens 520 px; Filter überall über den Knopf «Filter», Trefferzeile wie am iPhone.
- Fusszeile über die ganze Breite, ab etwa 1000 px in einer Zeile, am iPad hoch in zwei.
- Drehen am iPad: Eine offene Seite wird zur Spalte, die Wahl bleibt; offene Blätter bleiben offen.

## Nicht bestanden und behoben

1. Breiten-Lauf meldete die Aussparungen als belegt: Er setzt `env(safe-area-inset-*)` nur in `<style>`-Blöcken ein. Der Testserver bettet die eigenen Stylesheets für den Lauf ein (die App bleibt unverändert).
2. Die Animation der Blätter startete beim Wechsel der Breite neu und verkleinerte sie kurz (Tippflächen 43 px): eine Animation für alle Breiten, ohne Skalieren.
3. iPhone quer: Im Blatt «Profil» schrumpften die Zeilenlisten und schnitten Einträge ab (Flex-Elemente ohne `flex-shrink: 0`). Behoben, gilt auch am iPhone.
4. Nach dem Drehen ging die Filmwahl verloren (Auswahl am iPhone wurde nicht gemerkt).
5. Bei 320 px waren die Segmente schmaler als 44 px: unter 360 px etwas kleinere Schrift, Filterknopf ohne Symbol.

## Offen

- Am echten iPad und Mac anschauen (Nutzer).
- Push und Veröffentlichung erst nach ausdrücklicher Bestätigung des Nutzers.
- Fehlerart für die Kriterienliste: Animationen, die beim Wechsel einer Media-Query neu starten, verfälschen Messungen und wirken beim Drehen unruhig.
