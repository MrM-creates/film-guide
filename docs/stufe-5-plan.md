# Film Stock Guide · Stufe 5 · Plan für iPad und Mac

Stand 30.11.2026. Ausgangslage ist die iPhone-Fassung, die der Nutzer am 30.11.2026 freigegeben hat (Branch `claude/fsg-hausstil-7fae97`, a13b698). Sie bleibt unverändert: Alles Neue steht in CSS unter `@media (min-width: 768px) and (min-height: 600px)`. iPhone hoch und quer behalten die freigegebene Anordnung.

## Aufbau ab 768 px

- **Kopf fest oben** mit Symbol und «Film Stock Guide», daneben die Bereiche «Filme · Meine Rollen» als Navigation (aktiv mit Bernstein-Linie, wie in der Skizze 19). Die Leiste unten entfällt. Rechts im Kopf «Profil» (nur bei «Meine Rollen»).
- **Liste und Detail nebeneinander:** links die Liste mit denselben Zeilen wie am iPhone, rechts das Detail als Spalte (iPad 360 px, Mac 420 px). Der gewählte Film bzw. die gewählte Rolle ist in der Liste markiert. Ohne Wahl zeigt die Spalte den ersten Treffer. Die Detailseite mit «‹ Filme» gibt es hier nicht.
- **Hauptaktion:** im Film-Detail «Rolle anlegen» unten in der Detailspalte, bei einer Rolle der nächste Status. In «Meine Rollen» steht «Rolle anlegen» oben rechts im Kopf, nach der Grammatik.
- **Filter:** am Mac (ab 1024 px) als Gruppen über der Liste wie in der Skizze, Werte mit Umbruch. Am iPad hoch (768 bis 1023 px) bleibt das Blatt «Filter», nur mittig statt über die ganze Breite.
- **Blätter** (Rolle anlegen, Profil, Zugriff, Über, Impressum, Datenschutz): mittig, höchstens 520 px breit. Am iPad mit Touch weiterhin von unten.
- **Fusszeile:** eine Zeile über die ganze Breite am Seitenende (`hs-fuss` aus `basis.css`).

## Prüfung

- Breiten-Lauf `breiten-pruefung.mjs` mit `tests/hausstil-breiten.json`: alle Zustände der iPhone-Prüfung, 320 bis 1440 px und alle Gerätegrössen hoch und quer. Er muss «BESTANDEN» melden und kommt als `npm run test:hausstil` in `npm test`.
- Gestaltungsprüfung pro Gerätegrösse: iPad 768 × 1024 und quer 1024 × 768, Mac 1280 × 800 und 1440 × 900. Dazu die iPhone-Aufnahmen erneut: Sie müssen gleich bleiben.
- Funktionsvergleich grün, auch am Mac (Treiber mit Spalten-Ansicht).

## Fragen an die Hausstil-Sitzung

1. Liste am Mac als **Zeilen** (Empfehlung: gleicher Baustein wie am iPhone, mehr Filme sichtbar) oder als **Karten mit grossen Packshots** wie in der Skizze 19?
2. Passt der Filter als Gruppen über der Liste am Mac und als Blatt am iPad hoch?
