# Neuer Film

1. Lege den Film in Fundus über ein Hersteller-Factsheet und den Vorschlag von Claude an. Prüfe die Angaben, ergänze den Packshot, wähle «Im FilmGuide zeigen» und klicke auf «Stand sichern».
2. Führe im FilmGuide `npm run filme` aus. Die Filmdaten und Packshots werden aus Fundus abgeholt.
3. Prüfe die Kopie mit `npm run filme -- --check` und kontrolliere den Film im Browser. Nach Freigabe kann Claude die erzeugten Dateien veröffentlichen.

Die Standardquelle ist `/Volumes/Interne SSD/Bildsammlung`. Mit `npm run filme -- --quelle /pfad/zur/bildsammlung` lässt sich ein anderer gesicherter Checkout lesen.
