# Filmdaten im FilmGuide

`npm run filme` erzeugt `data/films.json` aus `katalog/ausruestung.json` in Fundus. In der Kopie stehen `fundus_commit`, das Abholdatum `abgeholt_am` und die Liste `films`, sortiert nach Marke und Name. Die Liste enthält die in Fundus unter «Im FilmGuide zeigen» ausgewählten Filme.

| Fundus | FilmGuide |
|---|---|
| `filmguide_id` | `id`, feste Kennung für den Guide und die Rollen |
| `marke`, `name` | `brand`, `name` |
| `filmtyp` | `film_type` mit `Color Negative`, `B&W` oder `Slide` |
| `iso`, `prozess`, `formate` | `iso_box`, `process`, `formats` |
| `kurzbeschreibung`, `look`, `einsatz` | `short_description`, `look_description`, `use_cases` |
| `korn`, `saettigung`, `farbton`, `kontrast` | `grain`, `saturation`, `tone`, `contrast` |
| `belichtungsspielraum`, `belichtung_hinweis` | `exposure_latitude`, `exposure_note` |
| `tipp_belichtung`, `tipp_entwicklung`, `tipp_scan` | `tip_exposure`, `tip_development`, `tip_scan` |
| `preisstufe` | `price_level` |
| `bild` | `image`, relativer Pfad zu `img/filme/<id>.<endung>` |

Die Packshots werden byte-genau kopiert. Factsheets und Angaben zur Pflege bleiben in Fundus. Korrekturen machst du an der Quelle. Die Film-ID bleibt auch bei einem neuen Namen gleich. [Neuer Film](FILM_DATA_GUIDE.md)
