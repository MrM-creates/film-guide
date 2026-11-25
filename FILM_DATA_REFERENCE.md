# FilmGuide Film Data Reference

Diese Datei beschreibt alle Daten, die FilmGuide fuer Filme anlegt, bearbeitet oder aus Factsheets vorschlaegt. Sie trennt technische Fakten, kuratierte Interpretationen, redaktionelle Texte, Medien und Workflow-Daten.

## Grundprinzip

Ein Film-Datensatz besteht nicht nur aus Herstellerdaten. FilmGuide speichert drei Ebenen:

1. **Fakten**: belegbare Angaben wie Marke, Name, Filmtyp, Prozess, ISO, Formate.
2. **Interpretationen**: kuratierte Einordnungen wie Korn, Saettigung, Farbton, Kontrast, Einsatzgebiete, Preisniveau und Belichtungsspielraum.
3. **Redaktionelle Texte**: kurze, nutzerfreundliche Beschreibungen und praktische Tipps fuer Belichtung, Entwicklung und Scan.

Factsheets werden als Quelle gespeichert. Daraus kann ein Proposal entstehen. Ein Proposal ist ein Entwurf, nicht automatisch ein freigegebener Film.

## Haupttabelle: `filmguide_films`

| Feld | Typ | Kategorie | Inhalt | Quelle / Entstehung |
| --- | --- | --- | --- | --- |
| `id` | `text` | System | Eindeutige Film-ID, meist Slug aus Marke, Name und ISO. Beispiel: `harman_phoenix_200`. | Automatisch vorgeschlagen, manuell editierbar. |
| `brand` | `text` | Fakt | Hersteller oder Marke. Beispiel: `Harman`, `Kodak`, `Fujifilm`. | Factsheet, Dateiname, manuelle Eingabe. |
| `name` | `text` | Fakt | Filmname ohne Marke. Beispiel: `Phoenix 200`, `Portra 400`. | Factsheet, Dateiname, manuelle Eingabe. |
| `film_type` | `text` | Fakt / Klassifikation | Filmtyp. Erlaubt: `Color Negative`, `B&W`, `Slide`. | Factsheet oder Interpretation aus Prozess/Produkttext. |
| `process` | `text` | Fakt | Entwicklungsprozess. Erlaubt: `C-41`, `B&W`, `E-6`, `ECN-2`. | Factsheet oder aus Filmtyp abgeleitet. |
| `iso_box` | `integer` | Fakt | Box-Speed / nominelle ISO. Beispiel: `200`, `400`. | Factsheet, Filmname, manuelle Eingabe. |
| `formats` | `text[]` | Fakt | Erhaeltliche Formate. Erlaubt: `135`, `120`, `Sheet`, `4x5`, `8x10`, `Instax`. | Factsheet, bekannte Filmlisten, manuelle Auswahl. |
| `use_cases` | `text[]` | Interpretation | Geeignete Einsatzgebiete. Erlaubt: `Portrait`, `Street`, `Travel`, `Landscape`, `Studio`, `Sunny`, `Low Light`, `Night`, `Reportage`, `Wedding`, `Snapshot`, `Action`, `Experimental`, `Neon`. | Kuratierte Interpretation aus Look, ISO und Factsheet. |
| `grain` | `text` | Interpretation | Korn-Eindruck. Erlaubt: leer, `Fein`, `Sichtbar`, `Grob`. | Factsheet-Begriffe oder redaktionelle Einordnung. |
| `saturation` | `text` | Interpretation | Farbdichte. Erlaubt: leer, `Natuerlich`, `Hoch`, `Mittel`, `Monochrom`. | Factsheet-Begriffe oder redaktionelle Einordnung. |
| `tone` | `text` | Interpretation | Farbton / Grundstimmung. Erlaubt: leer, `Warm`, `Neutral`, `Kuehl`, `Variabel`. | Interpretation aus Beispielbildern, Factsheet oder kuratorischer Bewertung. |
| `contrast` | `text` | Interpretation | Kontrastwirkung. Erlaubt: leer, `Weich`, `Mittel`, `Hoch`. | Factsheet oder redaktionelle Einordnung. |
| `look_description` | `text` | Redaktion | Beschreibung von Farbe, Kontrast, Korn, Stimmung und Scan-Wirkung. | LLM-Vorschlag, lokaler Fallback oder manuelle Redaktion. |
| `price_level` | `text` | Interpretation | Preisniveau. Erlaubt: leer, `Budget`, `Mittel`, `Premium`. | Kuratierte Einordnung, keine harte Preisgarantie. |
| `exposure_latitude` | `text` | Interpretation | Praktischer Belichtungsspielraum. Erlaubt: leer, `Gering`, `Mittel`, `Hoch`, `Sehr hoch`. | Interpretation; bei Diafilm und experimentellen Filmen besonders pruefen. |
| `exposure_note` | `text` | Redaktion / Review | Hinweis zur Belichtungstoleranz, Push/Pull oder Unsicherheit. | Factsheet plus Redaktion. |
| `short_description` | `text` | Redaktion | Kurzer Nutzen- und Charaktertext fuer den Film. Soll nicht mit Marke/Filmname beginnen, weil diese im UI bereits sichtbar sind. | LLM-Vorschlag, lokaler Fallback oder manuelle Redaktion. |
| `tip_exposure` | `text` | Redaktion | Praktischer Belichtungstipp fuer Nutzer. | Factsheet plus Interpretation. |
| `tip_development` | `text` | Redaktion | Entwicklungshinweis, z. B. Standardprozess, Push/Pull nur bewusst. | Factsheet plus Interpretation. |
| `tip_scan` | `text` | Redaktion | Scan-Hinweis, z. B. Neutralstart, Schatten, Farbstimmung, Scanner-Workflow. | Factsheet plus Interpretation. |
| `image_url` | `text` | Medien | Oeffentliche Bild-URL, falls extern oder aus Storage abgeleitet. | Upload oder manuelle Pflege. |
| `image_path` | `text` | Medien | Storage-Pfad im Bucket `filmguide-packshots`. | Upload. |
| `review_needed` | `boolean` | Workflow | Markiert Filme, die noch redaktionell geprueft werden muessen. | Automatisch bei Vorschlaegen, manuell editierbar. |
| `notes` | `text` | Intern | Interne Notiz, Quelle, Warnung oder Arbeitsstand. | Manuell oder aus Proposal gesetzt. |
| `active` | `boolean` | Workflow | Steuert, ob der Film im Guide angezeigt wird. | Manuell. |
| `created_at` | `timestamptz` | System | Erstellzeitpunkt. | Datenbank. |
| `updated_at` | `timestamptz` | System | Letzte Aktualisierung. | Datenbank-Trigger. |

## Factsheet-Quellen: `filmguide_factsheet_sources`

Diese Tabelle speichert Quellen, aus denen Filmvorschlaege entstehen.

| Feld | Typ | Inhalt |
| --- | --- | --- |
| `id` | `uuid` | Eindeutige Quellen-ID. |
| `film_id` | `text` | Optionaler Bezug zu `filmguide_films.id`. Bei neuen Proposals oft zunaechst `null`. |
| `source_type` | `text` | Quelle: `pdf`, `url`, `text`, `repo`. |
| `source_name` | `text` | Anzeigename der Quelle. Beispiel: `HARMAN_Phoenix_200.pdf`. |
| `source_url` | `text` | URL, falls die Quelle aus dem Web stammt. |
| `storage_path` | `text` | Privater Storage-Pfad im Bucket `filmguide-factsheets`, wenn Datei hochgeladen wurde. |
| `extracted_text` | `text` | Der extrahierte maschinenlesbare Text. Bei PDFs alle Seiten, nicht nur Auszuege. |
| `extraction_status` | `text` | `ready`, `failed` oder `pending`. |
| `created_at` | `timestamptz` | Erstellzeitpunkt. |
| `updated_at` | `timestamptz` | Letzte Aktualisierung. |

Wichtig: OCR ist aktuell nicht integriert. Bild-PDFs ohne eingebetteten Text liefern daher wenig oder keinen Text.

## Proposal-Entwuerfe: `filmguide_film_proposals`

Diese Tabelle speichert Vorschlaege, bevor sie als Film uebernommen oder manuell korrigiert werden.

| Feld | Typ | Inhalt |
| --- | --- | --- |
| `id` | `uuid` | Eindeutige Proposal-ID. |
| `factsheet_source_id` | `uuid` | Bezug zur Factsheet-Quelle. |
| `proposed_data` | `jsonb` | Voller vorgeschlagener Film-Datensatz im Format von `filmguide_films`. |
| `field_sources` | `jsonb` | Herkunft/Qualitaet einzelner Felder. Werte koennen z. B. `factsheet`, `inferred`, `interpreted`, `missing` sein. |
| `field_sources._proposal.provider` | `jsonb` | Metadatum: `openai` oder `local`. Wird im JSON abgelegt. |
| `field_sources._proposal.model` | `jsonb` | Genutztes LLM-Modell, falls vorhanden. |
| `field_sources._proposal.confidence` | `jsonb` | Numerische Konfidenz des Vorschlags, falls vorhanden. |
| `field_sources._proposal.warnings` | `jsonb` | Warnungen aus LLM oder lokalem Fallback. |
| `status` | `text` | `draft`, `approved`, `rejected`. |
| `created_at` | `timestamptz` | Erstellzeitpunkt. |
| `approved_at` | `timestamptz` | Zeitpunkt der Freigabe, falls verwendet. |

## Medien

### Packshots

Packshots werden im Storage-Bucket `filmguide-packshots` gespeichert. Der Bucket ist oeffentlich lesbar.

Erlaubte Dateitypen:

- `image/jpeg`
- `image/png`
- `image/webp`
- `image/avif`

Maximale Dateigroesse: 20 MB.

### Factsheets

Factsheets werden im privaten Storage-Bucket `filmguide-factsheets` gespeichert.

Erlaubte Dateitypen:

- `application/pdf`
- `text/plain`

Maximale Dateigroesse: 20 MB.

## LLM- und Fallback-Logik

Beim Erstellen eines Vorschlags passiert Folgendes:

1. Eine Quelle wird gelesen: PDF, URL, Text oder gespeicherte Quelle.
2. Der vollstaendige maschinenlesbare Text wird extrahiert.
3. Die App erstellt lokal einen Basisvorschlag.
4. Wenn `OPENAI_API_KEY` verfuegbar ist, werden `sourceName`, `factsheetText` und `localProposal` an das LLM gesendet.
5. Wenn das LLM nicht verfuegbar ist, nutzt die App den lokalen Vorschlag.
6. Im UI wird dann sichtbar angezeigt: `Lokaler Vorschlag`.
7. Zusaetzlich erscheint eine Warnung: `LLM nicht verfuegbar. Es wurde ein technischer Basisvorschlag erstellt. Bitte Beschreibungstexte besonders pruefen.`

Der lokale Fallback soll technische Basisdaten liefern. Redaktionelle Texte aus dem lokalen Fallback sind als Entwurf zu verstehen.

## Copy-Regeln fuer Beschreibungstexte

Diese Regeln gelten fuer LLM-Vorschlaege und lokale Fallback-Texte:

- `short_description` und `look_description` sollen nicht mit Marke oder Filmname beginnen.
- Marke und Filmname sind im UI bereits sichtbar.
- Technische Feldwerte wie ISO, Prozess oder Filmtyp sollen nur wiederholt werden, wenn sie fuer die Nutzerentscheidung relevant sind.
- Keine falsche Vereinfachung: Experimentelle Filme, enge Belichtungstoleranz oder starke Scan-Abhaengigkeit duerfen nicht als unkompliziert beschrieben werden.
- Texte sollen kurz, praktisch und bildorientiert sein.
- Interne technische Unsicherheiten gehoeren in `review_needed`, `notes`, `exposure_note` oder Proposal-Warnungen.

## Beispiel: Harman Phoenix 200

Ein guter Proposal-Text fuer Harman Phoenix 200 vermeidet die Wiederholung des Filmnamens und nennt den experimentellen Charakter:

**Kurzbeschreibung**

Ein experimenteller C-41-Farbfilm fuer kraeftige Farben, sichtbares Korn und Motive mit klarer Lichtfuehrung. Am besten passt er zu gleichmaessigem Licht und bewusster Belichtung.

**Look**

Der Look ist kontrastreich, koernig und deutlich analog. Farben koennen punchy wirken, Halation und Scanner-Workflow praegen das Ergebnis staerker als bei klassischen Farbnegativfilmen.

## Was ist Fakt, was ist Interpretation?

### Harte Fakten

- Marke
- Name
- ISO Box
- Filmtyp, wenn eindeutig im Factsheet
- Prozess
- Formate, wenn belegt
- Factsheet-Quelle
- Packshot-Datei

### Kuratierte Interpretationen

- Korn
- Saettigung
- Farbton
- Kontrast
- Einsatzgebiete
- Preisniveau
- praktischer Belichtungsspielraum

### Redaktionelle Texte

- Kurzbeschreibung
- Look-Beschreibung
- Belichtungstipp
- Entwicklungstipp
- Scan-Tipp
- Belichtungshinweis
- interne Notizen

## Review-Hinweise

Ein Film sollte `review_needed = true` bleiben, wenn:

- Quelle nur lokal/regelnbasiert interpretiert wurde.
- Factsheet-Begriffe widerspruechlich sind.
- Scanner-Workflow mit Filmtyp verwechselt werden koennte.
- Push/Pull-Angaben als Belichtungsspielraum missverstanden werden koennten.
- LLM nicht verfuegbar war.
- Beschreibungstexte stark redaktionell interpretiert sind.
