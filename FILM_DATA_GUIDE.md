# Neuer Film

1. Lege den Film in Fundus über ein Hersteller-Factsheet und den Vorschlag von Claude an. Prüfe die Angaben, ergänze den Packshot, wähle «Im FilmGuide zeigen» und klicke auf «Stand sichern».
2. Führe im FilmGuide `npm run filme` aus. Die Filmdaten und Packshots werden aus Fundus abgeholt.
3. Prüfe die Kopie mit `npm run filme -- --check` und kontrolliere den Film im Browser. Nach Freigabe kann Claude die erzeugten Dateien veröffentlichen.

Die Standardquelle ist `/Volumes/Interne SSD/Bildsammlung`. Mit `npm run filme -- --quelle /pfad/zur/bildsammlung` lässt sich ein anderer gesicherter Checkout lesen.


## Neue Kamera für das Fundus-Profil

Lege die analoge Kamera in Fundus an, wähle «Stand sichern» und führe im FilmGuide `npm run filme` aus. Im Rollenformular stehen die Kameras mit Status «im Einsatz» zur Wahl. Die Kameraangaben älterer Rollen werden über ihre bisherigen IDs oder Namen zugeordnet. Die Objektive des Fundus-Profils werden weiterhin in Fundus gepflegt.
