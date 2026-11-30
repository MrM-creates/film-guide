# Gestaltungsprüfung · Film Stock Guide · 30.11.2026 · Stufe 3 und 4 am iPhone

Geprüft an: echte App, Worktree `fsg-hausstil-7fae97`, Branch `claude/fsg-hausstil-7fae97` ab `main` 7e8cd5b, lokaler Server. Kein Mockup (E49). Grundlage: Bauplan `21-Film-Stock-Guide-Aufbau.html`, Entscheide `21-…-Entscheide.md`, Skizze `19` (Stil), Rechtstexte `23`.

Werkzeug: `node tests/gestaltung.mjs` · 45 Zustände × 375, 390 und 430 px, Touch wie iPhone, Aussparungen nachgebildet (oben 50/47/59, unten 34 px), jeweils oben und am Seitenende. Messung `MESSUNG.md`, Screenshots `bilder/` (nur lokal, nicht im Git).

## Ergebnis

| Prüfung | Ergebnis |
|---|---|
| Handy-Regeln 1–12 (`handy-pruefung.js`), 135 Aufnahmen | bestanden, 0 nicht bestanden |
| Sichere Ränder (`hausstilSichereRaender`) | bestanden in allen Aufnahmen |
| Fest stehende Flächen | Leiste und Hauptaktion bei 390 × 844 mit Aussparung 87 + 65 px = 18 % (Bauplan: unter 20 %); bei 375 × 812 19 % |
| Netzwerkaufzeichnung aller Ansichten | fremd angefragt nur `script.google.com` (im Test abgefangen); Schriften, Bilder, Daten liefert die App selbst |
| Funktionsvergleich (`npm test`) | bestanden, 1 begründete Abweichung (`tests/referenz/abweichungen.json`) |
| Datenprüfung | bestanden gegen Fundus 8dd7028 (siehe Befund F1) |
| Kontraste (Stil) | Text 15,3 · Nebentext 7,1 · Bernstein 8,8 · Fehler 7,7 : 1 auf `#141210`; Hauptaktion `#1A1407` auf Bernstein 8,6 : 1 |

## Geprüfte Zustände

Filme: Liste, Kopf erscheint beim Zurückscrollen, Blatt «Filter» leer und mit Auswahl, Liste gefiltert, Filmtyp «Dia», «Kein Film passt», Film-Detail mit und ohne Profil, Fusszeile. Meine Rollen: Gast (Status, nach Datum, Suche, «Keine Rolle passt», Abgleich-Problem), Nutzer mit Kameras aus Fundus, ohne Profil, Anfrage wartet, Anfrage abgelehnt. Rolle: lange Notiz, freier Filmname ohne Packshot mit langem Kameranamen (Entwickelt, ohne Hauptaktion), Belichtet, Nachfrage vor dem Löschen. Blätter: Rolle anlegen (aus Film, frei mit anderem Film, anderer Kamera und offenem Ordnernamen, mit Fehlern, Nutzer), Rolle bearbeiten, Profil (Gast, Nutzer, wartet), Kameras und Objektive (Gast, Nutzer nur ansehen), Kamera mit langem Namen, neue Kamera, Objektiv, Profil ändern, Zugriff anfragen, Über, Impressum, Datenschutz.

## Kriterien (GESTALTUNG.md) an den Screenshots

| Kriterium | Befund | Bewertung |
|---|---|---|
| A1 gemeinsame Linie | Zeilen, Felder, Raster und Fusszeile beginnen am Rand 16 px; Beschriftungen über dem Feld | bestanden |
| A2 eine Gruppe pro Zeile | Werkzeuge: Suche, darunter Filmtyp und «Filter»; Rollen: Status, darunter Suche und Sortierung | bestanden |
| A3 Wahlknöpfe | Segmente gleich breit; Filterwerte als Chips mit Umbruch (Bauplan) | bestanden |
| A4 Aufklappendes | Ordnername öffnet unter der Zeile «ändern», Felder «Anderer Film/Kamera» direkt unter der Auswahl | bestanden |
| A5 Seitenrand | Fusszeile am Handy auf 16 px gesetzt (Basis hatte 12 px) | bestanden nach Behebung |
| A6 Abstände | Skala 4 · 8 · 12 · 16 · 24 · 32 | bestanden |
| B1 Schriftrollen | Titel Outfit, Text Inter, ISO, Roll-ID, Datum in IBM Plex Mono überall | bestanden |
| B2 Labels | Mono 11 px Versalien in Raster und Abschnitten, Feldlabels 14 px Text | bestanden |
| B3 Innenabstand | «Rolle/Kamera/Objektiv löschen» ohne Innenabstand | bestanden nach Behebung |
| B4 Einheiten | ISO ohne Einheit, Formate einheitlich (135, 120, 4×5, 8×10, Planfilm) | bestanden |
| C1 jede Angabe einmal | Packshot einmal; Status nur in der Statuszeile der Rolle; Filter nur in der Trefferzeile, nicht im Knopf | bestanden |
| C2 ein Begriff | Begriffe der Tabelle im Bauplan; Name überall «Film Stock Guide» | bestanden |
| C3 verständlich | Hinweise beginnen mit fettem Wort; Fehler nennen Lösung («Wähle ein Format.») | bestanden |
| C4 Daten des Nutzers | lange Kamera- und Filmnamen umbrechen statt kürzen; Namensfelder wachsen mit | bestanden nach Behebung |
| C5 nichts abgeschnitten | Angaben in Zeilen brachen mitten in «Korn sichtbar» oder «ISO 125» um | bestanden nach Behebung |
| C6 Zusammenfassung | Trefferzeile nennt nur Filter aus dem Blatt, nicht den Filmtyp aus dem Segment | bestanden |
| D1 Navigation | eine Ebene: Leiste unten; Segmente sind Filter, keine Navigation | bestanden |
| D2 Zustände | aktiv Bernstein gefüllt, wählbar umrandet, deaktiviert 45 % | bestanden |
| D3 eine Hauptaktion | Rollen: «Rolle anlegen»; Film: «Rolle anlegen»; Rolle: nächster Status; Blätter: eine Aktion unten; Filmliste ohne Hauptaktion | bestanden |
| D4 Platz | erste Filmzeile bei rund 22 % der Höhe (Bauplan 25 %) | bestanden |
| D5 Reihenfolge | Film-Detail: Belichten, Eigenschaften, Look, Entwickeln, Scannen; Formular: Film, Kamera, Format, ISO, Datum, Notiz | bestanden |
| E1–E3 Bausteine | `hs-btn`, `hs-seg`, `hs-chip`, `hs-feld`, `hs-hinweis`, `hs-fuss`, `hs-marke` aus `basis.css`; eigene: Leiste, Blatt, Zeile, Raster | bestanden |

## Nicht bestanden und behoben

1. Knöpfe «… löschen» ohne Innenabstand (Regel 12, B3).
2. Blätter meldeten verschobene Felder als abgeschnitten (`overflow: hidden` am Blatt); Blatt ohne Abschneiden, nur der Inhalt scrollt.
3. Langer Kameraname im Feld abgeschnitten (C4): Namensfelder (Kamera, Objektiv, anderer Film, andere Kamera, Ordnername) wachsen mit, Enter sichert.
4. Angaben in Zeilen brachen mitten im Wert um (C5).
5. Doppelter Fokusrahmen in Such- und Auswahlfeldern.
6. Blatt-Titel neben langem Zurück-Knopf aus der Mitte («Kamera bearbeiten» → «Kamera»).
7. Fusszeile am Handy mit 12 statt 16 px Rand (A5).
8. Suchtext im Feld bei 375 px abgeschnitten («Suchen: «warm», «C-41» …» wie in der Skizze).

## Entscheide innerhalb des Bauplans

- **Filter zusammen:** Mehrere Filter gelten zusammen, jeder wie der heutige Einzelfilter (Funktionsvergleich: Schnittmenge der heutigen Einzeltreffer). Pro Gruppe ein Wert, erneutes Tippen hebt ihn auf. Werte wie heute (Spielraum ohne «mittel»).
- **Zurücksetzen:** In der Trefferzeile und im Blatt setzt es die Filter des Blatts zurück, bei «Kein Film passt» auch Suche und Filmtyp.
- **Eigenschaft in der Zeile:** die erste aktive Filtergruppe, sonst das Korn.
- **Kurzbeschreibung** des Films steht neu unter dem Titel im Film-Detail (bisher nur auf der Karte der Liste, die es nicht mehr gibt).
- **Raster der Rolle:** Kamera über die ganze Breite (lange Namen), dann Eingelegt am, Format, ISO eingestellt, Entwicklung, Ordnername.
- **Roll-ID** bleibt fest (wie heute), «ändern ›» öffnet nur den Ordnernamen.
- **Blatt «Profil»:** «Fertig» oben rechts wie in der Skizze des Bauplans, keine Aktion unten. Die Profilzeile öffnet «Profil ändern» (gleiche Anfrage ans Apps Script wie bisher).
- **Status der Anfrage** als Wort: Freigegeben, Anfrage wartet, Nicht freigegeben, Nicht geprüft.
- **Film-Detail aus einer Rolle:** Zurück heisst «‹ Rolle».
- **Löschen** fragt in einem Blatt nach statt mit dem Browser-Dialog.
- **Statusleiste** am iPhone «black» statt «black-translucent»: Die App beginnt unter der Uhr, der Kopf braucht keinen eigenen Streifen.
- **Version** in «Über»: «Beta · Stand 30. November 2026».

## Offen und Hinweise

- **Erst am iPhone beurteilbar:** Wischen vom linken Rand (nur in der App vom Homescreen eingebaut, Safari macht es selbst), native Auswahl (Film, Kamera, Sortierung) und das Datumsfeld zeigen dort 30.11.2026 statt der englischen Schreibweise aus dem Testbrowser; ein langer Kameraname in der geschlossenen Auswahl wird vom System gekürzt.
- **Befund F1 (an «FilmGuide und Fundus»):** `npm run filme -- --check` scheitert am unveränderten Stand, weil Fundus seit 8dd7028 nur Doku-Commits bekommen hat; die Prüfung vergleicht den Commit mit. Der Test prüft darum gegen den Fundus-Stand der Kopie (leichter Klon im Temp-Ordner).
- **Befund F2 (an «FilmGuide und Fundus», unverändert übernommen):** Nach dem Speichern einer Rolle ersetzt die Antwort des Apps Script beim Nutzer die Kameras aus Fundus durch die alten Kameras aus der Tabelle, bis die Seite neu geladen wird. Die Kameraauswahl ist dann leer. Im Funktionsvergleich als Schritt «Kameraauswahl nach dem Speichern» festgehalten.
- Rechtstexte: keine Anpassung nötig, die Netzwerkaufzeichnung bestätigt Punkt 3 der Datenschutzerklärung.
- Der Breiten-Lauf gehört zu Stufe 5.

## Fehlerarten für die Kriterienliste (an die Hausstil-Sitzung)

- `hausstilSichereRaender` setzt die Aussparungen nur in `<style>`-Blöcken ein; Projekte mit eigener CSS-Datei (wie vorgesehen) werden nicht geprüft. Hier bettet `tests/gestaltung.mjs` die Stylesheets vor der Messung ein.
- Ein Blatt mit `overflow: hidden` lässt Regel 10 Felder melden, die nur im scrollenden Inhalt verschoben sind.
- Einzeilige Felder mit Daten des Nutzers (Kameraname) kürzen den Text unsichtbar; Regel 10 findet das, C4 nennt bisher nur Anzeigen, nicht Felder.
- Zeilen mit mehreren Angaben brechen mitten in einer Angabe um, ohne dass etwas abgeschnitten ist; Vorschlag für C5: «Eine Angabe (Wort und Wert) bricht nicht in sich um.»

## Nachtrag 30.11.2026 · P7 und Werte im Film-Detail

Auftrag der Hausstil-Sitzung (Nachtrag in `21-Film-Stock-Guide-Aufbau-Entscheide.md`), ausgelöst durch die Rückmeldung des Nutzers: Ein schon Freigegebener sieht auf einem neuen Gerät «Zugriff anfragen».

- **P7 ohne Profil:** Unter «Zugriff anfragen» steht der Nebentext «Schon freigegeben? Trag deinen Namen und deine bisherige E-Mail-Adresse ein, dann laden deine Rollen.» Derselbe Hinweis steht im Blatt «Zugriff anfragen» über den Feldern. Bei einer wartenden oder abgelehnten Anfrage und im Blatt «Profil ändern» erscheint er nicht. Knopf, Felder und Ablauf sind unverändert.
- **Film-Detail, Befund der Gegenprüfung (C2/B2):** Farbton und Kontrast standen gross geschrieben («Neutral», «Mittel»), die übrigen Eigenschaften klein. Jetzt sind alle Werte klein geschrieben wie in den Filtern, nur in der Anzeige.
- **Prüfung:** `npm test` bestanden (Funktionsvergleich unverändert mit 1 begründeter Abweichung). Gestaltungsprüfung für ohne Profil, Zugriff anfragen, Film-Detail mit und ohne Profil, Anfrage wartet, Anfrage abgelehnt, Profil ändern: 21 Aufnahmen bei 375, 390 und 430 px, 0 nicht bestanden, fremd angefragt nichts (`nachtrag-p7/MESSUNG.md`).
