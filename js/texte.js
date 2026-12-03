/* Film Stock Guide · Fusszeile, «Über», Impressum und Datenschutz (Hausstil E54)
   Texte aus «Hausstil für Apps/23-Rechtstexte-Film-Stock-Guide.md», Stand 30.11.2026.
   Geprüft mit der Netzwerkaufzeichnung (tests/gestaltung.mjs): fremd angefragt wird nur script.google.com.
   Kommt ein Dienst dazu, Datenschutz anpassen und das Stand-Datum nachführen. */

const KONTAKT = 'mrmimagines@gmail.com';
const STAND = '3. Dezember 2026';
const JAHR = new Date().getFullYear();

const TEXTE = {
    ueber: {
        titel: 'Über Film Stock Guide',
        html: () => `
            <section class="text-abschnitt">
                <p>Der Film Stock Guide zeigt Analogfilme mit Tipps zum Belichten, Entwickeln und Scannen. Wer freigegeben ist, führt darin seine Filmrollen vom Einlegen bis zum Entwickeln.</p>
                <div class="saeulen">
                    <div><span class="hs-lbl">1 · Filme</span><p>Filme finden, eingrenzen und nachschlagen.</p></div>
                    <div><span class="hs-lbl">2 · Meine Rollen</span><p>Festhalten, welcher Film in welcher Kamera steckt.</p></div>
                </div>
            </section>
            <section class="text-abschnitt">
                <h3 class="abschnitt__titel">Hilfe</h3>
                <p>Frage oder Fehler · <a href="mailto:${KONTAKT}">Nachricht senden</a></p>
            </section>
            <section class="text-abschnitt">
                <h3 class="abschnitt__titel">Rechtliches</h3>
                <p class="hs-hinweis"><span><b>Angaben ohne Gewähr.</b> Die Angaben zu Filmen, Belichtung, Entwicklung und Scan beruhen auf Herstellerangaben und Erfahrung. Belichten und Entwickeln auf eigene Verantwortung.</span></p>
                <ul class="zeilen">
                    <li><a class="zeile zeile--blatt" href="#datenschutz" data-blatt="datenschutz"><span class="zeile__text"><span class="zeile__titel">Datenschutz</span></span>${symbol('weiter')}</a></li>
                    <li><a class="zeile zeile--blatt" href="#impressum" data-blatt="impressum"><span class="zeile__text"><span class="zeile__titel">Impressum</span></span>${symbol('weiter')}</a></li>
                </ul>
                <p><b>Schriften.</b> Inter, Outfit und IBM Plex Mono unter der SIL Open Font License 1.1 (<a href="fonts/OFL-inter.txt">Inter</a>, <a href="fonts/OFL-outfit.txt">Outfit</a>, <a href="fonts/OFL-ibm-plex-mono.txt">IBM Plex Mono</a>). <b>Symbole.</b> Lucide unter der <a href="lizenzen/lucide-isc.txt">ISC-Lizenz</a>.</p>
            </section>
            <section class="text-abschnitt">
                <h3 class="abschnitt__titel">Version</h3>
                <p>Beta · Stand ${STAND}</p>
                <p>© ${JAHR} MrM Imagines</p>
            </section>`
    },
    impressum: {
        titel: 'Impressum',
        html: () => `
            <section class="text-abschnitt">
                <h3 class="abschnitt__titel">Anbieter</h3>
                <p>MrM Imagines<br>Mani Winkler<br>Bahnhofstrasse 73<br>8965 Berikon, Schweiz<br>E-Mail: <a href="mailto:${KONTAKT}">${KONTAKT}</a></p>
            </section>
            <section class="text-abschnitt">
                <h3 class="abschnitt__titel">Verantwortlich für den Inhalt</h3>
                <p>Mani Winkler</p>
            </section>
            <section class="text-abschnitt">
                <h3 class="abschnitt__titel">Haftung</h3>
                <p>Die Angaben zu Filmen, Belichtung, Entwicklung und Scan beruhen auf Herstellerangaben und Erfahrung. Sie wurden sorgfältig zusammengestellt, aber ohne Gewähr. Belichten und Entwickeln auf eigene Verantwortung. Für Inhalte verlinkter Seiten sind deren Betreiber verantwortlich.</p>
            </section>
            <section class="text-abschnitt">
                <h3 class="abschnitt__titel">Urheberrecht</h3>
                <p>Texte, Gestaltung und Code des Film Stock Guide gehören MrM Imagines. Die Packshots sind eigene Darstellungen. Marken- und Produktnamen der Filme gehören ihren Herstellern. Für die Schriften Inter, Outfit und IBM Plex Mono gilt die SIL Open Font License (siehe <a href="#ueber" data-blatt="ueber">«Über Film Stock Guide»</a>).</p>
            </section>`
    },
    datenschutz: {
        titel: 'Datenschutz',
        html: () => `
            <p class="text-stand">Datenschutzerklärung für den Film Stock Guide · Stand: ${STAND}</p>
            <section class="text-abschnitt">
                <h3 class="abschnitt__titel">1 · Verantwortlich</h3>
                <p>MrM Imagines, Mani Winkler, Bahnhofstrasse 73, 8965 Berikon, Schweiz, <a href="mailto:${KONTAKT}">${KONTAKT}</a>.</p>
            </section>
            <section class="text-abschnitt">
                <h3 class="abschnitt__titel">2 · Worum es geht</h3>
                <p>Diese Erklärung gilt für den Film Stock Guide unter filmguide.mrmimagines.ch. Die App zeigt Analogfilme mit Tipps zum Belichten, Entwickeln und Scannen. Wer freigegeben ist, kann darin zusätzlich seine Filmrollen führen.</p>
            </section>
            <section class="text-abschnitt">
                <h3 class="abschnitt__titel">3 · Filme ansehen</h3>
                <p>Den Filmteil kannst du ohne Angaben nutzen. Die App wird über Vercel Inc. (USA) ausgeliefert. Beim Aufruf verarbeitet Vercel technische Zugriffsdaten wie IP-Adresse, Zeitpunkt, aufgerufene Adresse und Browser. Das dient der Auslieferung und der Sicherheit, die Daten werden kurzzeitig in Protokollen gespeichert. Filme, Bilder und Schriften liefert die App selbst aus, Dritte werden dabei nicht angefragt.</p>
            </section>
            <section class="text-abschnitt">
                <h3 class="abschnitt__titel">4 · Zugriff anfragen</h3>
                <p>Für «Meine Rollen» fragst du mit Name, E-Mail-Adresse und einer Kurzinfo Zugriff an. Ein Passwort gibt es nicht. Die Anfrage wird in einer Tabelle bei Google gespeichert (siehe Punkt 6). Der Betreiber erhält dazu eine Benachrichtigung per E-Mail und gibt den Zugriff von Hand frei.</p>
            </section>
            <section class="text-abschnitt">
                <h3 class="abschnitt__titel">5 · Rollen, Kameras und Objektive</h3>
                <p>Wenn du freigegeben bist, speichert die App deine Rollen, Kameras und Objektive. Zu einer Rolle gehören Film, Kamera, Format, ISO, Datum, Status, Notiz und Ordnername. Zu Kameras und Objektiven gehören die Angaben, die du einträgst. Alles wird mit deiner E-Mail-Adresse und deinem Namen verknüpft. Die Daten liegen in deinem Browser und werden mit der Tabelle bei Google abgeglichen, damit sie auf mehreren Geräten verfügbar sind.</p>
            </section>
            <section class="text-abschnitt">
                <h3 class="abschnitt__titel">6 · Google als Dienstleister</h3>
                <p>Für die Speicherung und den Abgleich nutzen wir Google Apps Script und Google Sheets von Google LLC (USA) bzw. Google Ireland Ltd. Google bearbeitet die Daten aus den Punkten 4 und 5 in unserem Auftrag. Beim Abgleich erhält Google technisch auch deine IP-Adresse. Google hat Server in den USA und anderen Ländern. Wir stützen uns auf die Standardvertragsklauseln von Google bzw. auf das Swiss-U.S. Data Privacy Framework, soweit Google dort zertifiziert ist.</p>
            </section>
            <section class="text-abschnitt">
                <h3 class="abschnitt__titel">7 · Speicherung im Browser, Cookies, Tracking</h3>
                <p>Profil, Rollen, Kameras und Objektive legt die App im Speicher deines Browsers ab (localStorage). Dort merkt sie sich auch, welchen Bereich du zuletzt offen hattest. Am Computer kannst du in Chrome oder Edge einen Ordner für Scans wählen: Die App merkt sich diesen Ordner und die Einstellung dazu nur auf diesem Gerät und legt darin Ordner für deine Rollen an, ohne Daten zu übertragen. Du kannst diese Daten über die Website-Daten deines Browsers löschen. Die App setzt keine Cookies und nutzt keine Statistik- oder Werbedienste.</p>
            </section>
            <section class="text-abschnitt">
                <h3 class="abschnitt__titel">8 · Aufbewahrung</h3>
                <p>Profil, Rollen und Ausrüstung bleiben gespeichert, solange du die App nutzt. Auf Wunsch löschen wir deine Anfrage, dein Profil und alle Einträge, die mit deiner E-Mail-Adresse verknüpft sind.</p>
            </section>
            <section class="text-abschnitt">
                <h3 class="abschnitt__titel">9 · Deine Rechte</h3>
                <p>Du kannst Auskunft über deine Daten verlangen, sie berichtigen oder löschen lassen, der Bearbeitung widersprechen und deine Daten in einem gängigen Format herausverlangen. Schreib dazu an <a href="mailto:${KONTAKT}">${KONTAKT}</a>. Du kannst dich auch beim Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) beschweren.</p>
            </section>
            <section class="text-abschnitt">
                <h3 class="abschnitt__titel">10 · Änderungen</h3>
                <p>Wir passen diese Erklärung an, wenn sich die App oder die eingesetzten Dienste ändern. Es gilt die Fassung mit dem oben genannten Stand.</p>
            </section>`
    }
};

function textBlattOeffnen(name) {
    const text = TEXTE[name];
    if (!text) return;
    $('blattTextTitel').textContent = text.titel;
    $('textInhalt').innerHTML = text.html();
    $('textInhalt').scrollTop = 0;
    if (!$('blattText').open) blattOeffnen('blattText');
}

/* Fusszeile am Ende beider Listen (vorlagen/4-fusszeile.md) */
function fussZeile() {
    return `
        <footer class="hs-fuss">
            <a class="hs-fuss__marke" href="#ueber" data-blatt="ueber"><img src="favicon.svg" alt=""><span>Film Stock Guide</span></a>
            <span class="hs-fuss__satz">Filme finden, Rollen führen</span>
            <span class="hs-fuss__raum"></span>
            <nav class="hs-fuss__links" aria-label="Fusszeile">
                <a href="#ueber" data-blatt="ueber">Über Film Stock Guide</a>
                <a href="mailto:${KONTAKT}">Kontakt</a>
                <a href="#datenschutz" data-blatt="datenschutz">Datenschutz</a>
                <a href="#impressum" data-blatt="impressum">Impressum</a>
            </nav>
            <span class="hs-fuss__stand">© ${JAHR} MrM Imagines</span>
        </footer>`;
}
$('fussFilme').innerHTML = fussZeile();
$('fussRollen').innerHTML = fussZeile();

/* Rechtliches im Blatt «Profil» */
function rechtlichesZeilen() {
    const ziel = $('profilRechtliches');
    if (!ziel) return;
    ziel.innerHTML = [['ueber', 'Über Film Stock Guide'], ['impressum', 'Impressum'], ['datenschutz', 'Datenschutz']]
        .map(([name, titel]) => `<li><a class="zeile zeile--blatt" href="#${name}" data-blatt="${name}"><span class="zeile__text"><span class="zeile__titel">${titel}</span></span>${symbol('weiter')}</a></li>`)
        .join('');
}

document.addEventListener('click', event => {
    const link = event.target.closest('[data-blatt]');
    if (!link) return;
    event.preventDefault();
    textBlattOeffnen(link.dataset.blatt);
});
