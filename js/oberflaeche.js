/* Film Stock Guide · Oberfläche (Stufe 3 nach dem Bauplan 21-Film-Stock-Guide-Aufbau.html)
   Zwei Bereiche unten in der Leiste: «Filme» und «Meine Rollen». Details als eigene Seiten,
   Eingaben als Blatt von unten. Die Daten und der Abgleich stehen unverändert in js/daten.js. */

/* ---------- Begriffe: nur für die Anzeige, die Werte in Daten und Tabelle bleiben ---------- */
const BEREICH_KEY = 'filmGuideBereich_v1';
const FILMTYP = {'Color Negative': 'Farbnegativ', 'B&W': 'Schwarzweiss', 'Slide': 'Dia'};
const PROZESS = {'B&W': 'Schwarzweiss'};
const FORMAT = {'Sheet': 'Planfilm', '4x5': '4×5', '8x10': '8×10'};
const FORMAT_REIHENFOLGE = ['135', '120', '4x5', '8x10', 'Sheet', 'Instax'];
const PREIS = {'Budget': 'günstig', 'Mittel': 'mittel', 'Premium': 'teuer'};
/* Filtergruppen im Blatt «Filter»: Werte wie bisher (gleiche Logik), angezeigt in den Begriffen */
const FILTERGRUPPEN = [
    {schluessel: 'korn', spec: 'grain', titel: 'Korn', werte: ['Fein', 'Sichtbar', 'Grob']},
    {schluessel: 'saettigung', spec: 'saturation', titel: 'Sättigung', werte: ['Hoch', 'Natürlich', 'Monochrom']},
    {schluessel: 'spielraum', spec: 'exposure', titel: 'Spielraum', werte: ['Gering', 'Hoch', 'Sehr hoch']},
    {schluessel: 'preis', spec: 'budget', titel: 'Preis', werte: ['Budget', 'Mittel', 'Premium']}
];
/* Nachtrag P7 (30.11.2026): Hinweis für schon Freigegebene auf einem neuen Gerät */
const SCHON_FREIGEGEBEN = 'Schon freigegeben? Trag deinen Namen und deine bisherige E-Mail-Adresse ein, dann laden deine Rollen.';
const STATUS_WEITER = {'In Kamera': 'Belichtet', 'Belichtet': 'Entwickelt'};
const STATUS_KNOPF = {'In Kamera': 'Als belichtet markieren', 'Belichtet': 'Als entwickelt markieren'};
const ABGLEICH_PROBLEM = ['Offline: lokaler Stand', 'Nicht synchronisiert', 'Kamera nicht synchronisiert', 'Objektiv nicht synchronisiert', 'Kameras lokal', 'Objektive lokal'];

const $ = id => document.getElementById(id);
const symbol = (name, gross = false) => `<svg class="hs-symbol${gross ? ' hs-symbol--20' : ''}" aria-hidden="true"><use href="#s-${name}"/></svg>`;

function wertAnzeige(spec, wert) {
    if (!wert) return '';
    if (spec === 'budget') return PREIS[wert] || wert.toLowerCase();
    return wert.toLowerCase();
}
function prozessAnzeige(prozess) { return PROZESS[prozess] || prozess || ''; }
function formatAnzeige(format) { return FORMAT[format] || format || ''; }
function datumAnzeige(wert) {
    const teile = parseRollDateParts(wert);
    if (!teile) return '';
    return `${String(teile.day).padStart(2, '0')}.${String(teile.month).padStart(2, '0')}.${teile.year}`;
}
function filmTitel(film) { return film ? `${film.brand} ${film.name}`.trim() : ''; }

/* ---------- Navigation: Seiten und Blätter auf dem Verlauf des Browsers ----------
   Zurück-Knopf des Browsers und Wischen vom linken Rand schliessen die oberste Ebene. */
const stapel = [];
let popWarten = [];
function navPush(eintrag) {
    stapel.push(eintrag);
    history.pushState({fsgTiefe: stapel.length}, '');
}
window.addEventListener('popstate', event => {
    const tiefe = event.state?.fsgTiefe || 0;
    while (stapel.length > tiefe) stapel.pop().schliessen();
    const warten = popWarten;
    popWarten = [];
    warten.forEach(r => r());
});
function navZurueck(anzahl = 1) {
    const n = Math.min(anzahl, stapel.length);
    if (n <= 0) return Promise.resolve();
    return new Promise(resolve => {
        popWarten.push(resolve);
        history.go(-n);
    });
}
function navZurBasis() { return navZurueck(stapel.length); }
function obersteEbene() { return stapel[stapel.length - 1] || null; }

/* Wischen vom linken Rand: nur in der App vom Homescreen, im Browser macht das Safari selbst */
(function wischenZurueck() {
    const eigenstaendig = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
    if (!eigenstaendig) return;
    let start = null;
    document.addEventListener('touchstart', e => {
        const t = e.touches[0];
        start = (t.clientX < 24 && obersteEbene()?.art === 'seite') ? {x: t.clientX, y: t.clientY} : null;
    }, {passive: true});
    document.addEventListener('touchend', e => {
        if (!start) return;
        const t = e.changedTouches[0];
        if (t.clientX - start.x > 70 && Math.abs(t.clientY - start.y) < 60) navZurueck();
        start = null;
    }, {passive: true});
})();

/* ---------- Blätter von unten ---------- */
function blattOeffnen(id, beimSchliessen) {
    const dialog = $(id);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    const inhalt = dialog.querySelector('.blatt__inhalt');
    if (inhalt) inhalt.scrollTop = 0;
    navPush({art: 'blatt', id, schliessen: () => { if (dialog.open) dialog.close(); if (beimSchliessen) beimSchliessen(); }});
}
function blattSchliessen() {
    if (obersteEbene()?.art === 'blatt') return navZurueck();
    return Promise.resolve();
}
document.querySelectorAll('dialog.blatt').forEach(dialog => {
    dialog.addEventListener('cancel', e => { e.preventDefault(); blattSchliessen(); });
    dialog.addEventListener('click', e => { if (e.target === dialog) blattSchliessen(); });
    /* nach unten wischen schliesst */
    let start = null;
    dialog.addEventListener('touchstart', e => {
        const griff = e.target.closest('.blatt__griff, .blatt__kopf');
        start = griff && !e.target.closest('button, input, select, textarea, a') ? e.touches[0].clientY : null;
    }, {passive: true});
    dialog.addEventListener('touchmove', e => {
        if (start === null) return;
        const dy = Math.max(0, e.touches[0].clientY - start);
        dialog.style.transform = dy ? `translateY(${dy}px)` : '';
    }, {passive: true});
    dialog.addEventListener('touchend', e => {
        if (start === null) return;
        const dy = e.changedTouches[0].clientY - start;
        dialog.style.transform = '';
        start = null;
        if (dy > 90) blattSchliessen();
    }, {passive: true});
});

/* ---------- Breite Anordnung (Stufe 5): iPad und Mac, Liste und Detail nebeneinander ----------
   Gleiche Grenze wie im CSS. Die iPhone-Fassung (schmal) bleibt unverändert. */
const BREIT = window.matchMedia('(min-width: 768px) and (min-height: 600px)');
const istBreit = () => BREIT.matches;

/* ---------- Kopf: scrollt mit und erscheint beim Zurückscrollen wieder ---------- */
let letzteScrollY = 0;
function sichtbarerKopf() {
    const ebene = document.querySelector('.seite:not([hidden])') || document.querySelector('.bereich:not([hidden])');
    return ebene ? ebene.querySelector('.kopf-halter') : null;
}
function kopfAktualisieren() {
    if (istBreit()) { letzteScrollY = window.scrollY; return; }
    const halter = sichtbarerKopf();
    const y = window.scrollY;
    if (halter) {
        const kopf = halter.firstElementChild;
        const oben = halter.offsetTop;
        if (y <= oben) kopf.classList.remove('kopf--schwebt', 'kopf--weg');
        else if (y < letzteScrollY - 3 && y > oben + halter.offsetHeight) { kopf.classList.add('kopf--schwebt'); kopf.classList.remove('kopf--weg'); }
        else if (y > letzteScrollY + 3 && kopf.classList.contains('kopf--schwebt')) kopf.classList.add('kopf--weg');
    }
    letzteScrollY = y;
}
window.addEventListener('scroll', kopfAktualisieren, {passive: true});
function kopfZuruecksetzen() {
    document.querySelectorAll('.kopf').forEach(k => k.classList.remove('kopf--schwebt', 'kopf--weg'));
    letzteScrollY = window.scrollY;
}

/* ---------- Bereiche ---------- */
let bereich = 'filme';
const scrollStand = {filme: 0, rollen: 0};

function bereichZeigen(name) {
    bereich = name === 'rollen' ? 'rollen' : 'filme';
    $('bereichFilme').hidden = bereich !== 'filme';
    $('bereichRollen').hidden = bereich !== 'rollen';
    document.querySelectorAll('button[data-bereich]').forEach(knopf => {
        if (knopf.dataset.bereich === bereich) knopf.setAttribute('aria-current', 'page');
        else knopf.removeAttribute('aria-current');
    });
    detailSpalteZeigen();
    try { localStorage.setItem(BEREICH_KEY, bereich); } catch { /* ohne Speicher öffnet die App bei «Filme» */ }
    kopfZuruecksetzen();
}

/* switchView bleibt als Name erhalten (Aufrufe aus dem Abgleich) */
function switchView(viewName) {
    bereichZeigen(viewName === 'guide' || viewName === 'filme' ? 'filme' : 'rollen');
    if (bereich === 'rollen' && hasUserProfile() && !hasApprovedAccess()) {
        fetchAccessStatusFromSync({silent: true});
    }
}

async function bereichWaehlen(name) {
    const ziel = name === 'rollen' ? 'rollen' : 'filme';
    if (stapel.length) {
        await navZurBasis();
        if (ziel === bereich) { window.scrollTo(0, 0); return; }
    } else if (ziel === bereich) {
        window.scrollTo({top: 0, behavior: 'smooth'});
        return;
    }
    scrollStand[bereich] = window.scrollY;
    switchView(ziel);
    window.scrollTo(0, scrollStand[ziel] || 0);
}

/* Seiten (Film, Rolle) liegen über der Liste des Bereichs */
function seiteOeffnen(id, zeichnen) {
    const vorher = document.querySelector('.seite:not([hidden])');
    const liste = document.querySelector('.bereich:not([hidden])');
    const ruecksprung = window.scrollY;
    if (vorher) vorher.hidden = true;
    if (liste) liste.hidden = true;
    const seite = $(id);
    zeichnen();
    seite.hidden = false;
    window.scrollTo(0, 0);
    kopfZuruecksetzen();
    navPush({
        art: 'seite', id,
        schliessen: () => {
            seite.hidden = true;
            if (vorher) vorher.hidden = false;
            else if (liste) liste.hidden = false;
            window.scrollTo(0, ruecksprung);
            kopfZuruecksetzen();
        }
    });
}

/* Detail neben der Liste: gewählter Film bzw. gewählte Rolle, sonst der erste Eintrag.
   Schmal ist die Spalte versteckt und öffnet sich als eigene Seite (seiteOeffnen). */
let gewaehlterFilmId = '';

function sichtbareFilmIds() {
    return [...document.querySelectorAll('#grid .film-zeile')].map(z => z.dataset.filmId);
}
function sichtbareRollIds() {
    return [...document.querySelectorAll('#rollsGrid .rollen-zeile')].map(z => z.dataset.rollId);
}

function detailSpalteZeigen() {
    if (!$('seiteFilm') || !$('seiteRolle')) return;
    const filmIds = sichtbareFilmIds();
    if (!filmIds.includes(gewaehlterFilmId)) gewaehlterFilmId = filmIds[0] || '';
    const rollIds = sichtbareRollIds();
    const breit = istBreit();
    if (!rollIds.includes(offeneRolleId) && (breit || $('seiteRolle').hidden)) offeneRolleId = rollIds[0] || '';
    /* Inhalte immer zeichnen, auch versteckt: gleiche Angaben in jeder Breite */
    const film = getFilmById(gewaehlterFilmId);
    if (film && (breit || $('seiteFilm').hidden)) filmSeiteZeichnen(film);
    if (offeneRolleId) rolleSeiteZeichnen();
    document.querySelectorAll('.film-zeile').forEach(z => z.toggleAttribute('aria-current', z.dataset.filmId === gewaehlterFilmId));
    document.querySelectorAll('.rollen-zeile').forEach(z => z.toggleAttribute('aria-current', z.dataset.rollId === offeneRolleId));
    document.querySelectorAll('.film-zeile[aria-current], .rollen-zeile[aria-current]').forEach(z => z.setAttribute('aria-current', 'true'));
    if (!breit) return;
    if (stapel.some(e => e.art === 'seite')) return;
    const zeigeFilm = bereich === 'filme' && Boolean(film);
    const zeigeRolle = bereich === 'rollen' && Boolean(offeneRolleId) && hasApprovedAccess();
    $('seiteFilm').hidden = !zeigeFilm;
    $('seiteRolle').hidden = !zeigeRolle;
    $('seiteFilm').classList.remove('gestapelt');
    $('inhalt').classList.toggle('ohne-detail', !zeigeFilm && !zeigeRolle);
}

function filmInSpalte(film) {
    if (bereich === 'rollen') {
        /* aus einer Rolle: Film in der Detailspalte darüber, «‹ Rolle» führt zurück */
        const rolle = $('seiteRolle');
        filmSeiteZeichnen(film);
        rolle.hidden = true;
        $('seiteFilm').querySelector('.zurueck-text').textContent = 'Rolle';
        $('seiteFilm').classList.add('gestapelt');
        $('seiteFilm').hidden = false;
        $('seiteFilm').scrollTop = 0;
        navPush({art: 'seite', id: 'seiteFilm', schliessen: () => {
            $('seiteFilm').hidden = true;
            $('seiteFilm').classList.remove('gestapelt');
            detailSpalteZeigen();
        }});
        return;
    }
    gewaehlterFilmId = film.id;
    detailSpalteZeigen();
    $('seiteFilm').scrollTop = 0;
}

/* Wechsel zwischen schmal und breit (iPad drehen, Fenster ändern) */
BREIT.addEventListener('change', async () => {
    if (stapel.some(e => e.art === 'seite') && !stapel.some(e => e.art === 'blatt')) await navZurBasis();
    if (!istBreit()) {
        if (!stapel.some(e => e.art === 'seite')) {
            $('seiteFilm').hidden = true;
            $('seiteRolle').hidden = true;
            $(bereich === 'rollen' ? 'bereichRollen' : 'bereichFilme').hidden = false;
        }
        $('inhalt').classList.remove('ohne-detail');
    }
    kopfZuruecksetzen();
    detailSpalteZeigen();
});

/* ---------- Abgleich: nur sichtbar bei einem Problem ---------- */
let abgleichMeldung = '';
let letzterAbgleich = null;

function setRollsSyncStatus(message) {
    abgleichMeldung = message || '';
    if (/synchronisiert$/i.test(abgleichMeldung) && !/nicht synchronisiert$/i.test(abgleichMeldung)) letzterAbgleich = Date.now();
    abgleichHinweisZeigen();
    if (profilAnsicht === 'uebersicht' && $('blattProfil').open) profilZeigen('uebersicht');
    /* am Computer: fehlende Scan-Ordner nach jedem Abgleich anlegen (js/scan-ordner.js) */
    if (abgleichMeldung === 'Synchronisiert' && typeof scanOrdnerNachAbgleich === 'function') scanOrdnerNachAbgleich();
}

function abgleichProblem() {
    if (ABGLEICH_PROBLEM.includes(abgleichMeldung)) return {text: 'Nur auf diesem Gerät gesichert.', erneut: true};
    if (ausruestungProfil?.fehler && abgleichMeldung === ausruestungProfil.fehler) return {text: 'Die Ausrüstung konnte nicht geladen werden. Lade die Seite neu.', erneut: false};
    return null;
}

function abgleichHinweisZeigen() {
    const hinweis = $('abgleichHinweis');
    if (!hinweis) return;
    const problem = hasUserProfile() && hasApprovedAccess() ? abgleichProblem() : null;
    hinweis.hidden = !problem;
    if (problem) {
        hinweis.querySelector('b').textContent = problem.text;
        hinweis.querySelector('button').hidden = !problem.erneut;
    }
}

function abgleichZeit() {
    if (abgleichProblem()) return 'Nur auf diesem Gerät gesichert';
    if (!letzterAbgleich) return 'Noch nicht abgeglichen';
    const minuten = Math.floor((Date.now() - letzterAbgleich) / 60000);
    if (minuten < 1) return 'Gerade eben';
    if (minuten < 60) return `Vor ${minuten} Min.`;
    const d = new Date(letzterAbgleich);
    return `Um ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function updateProfileSummary() {
    if ($('blattProfil')?.open && profilAnsicht === 'uebersicht') profilZeigen('uebersicht');
}

function requireUserProfile() {
    if (hasUserProfile()) return true;
    zugriffOeffnen();
    return false;
}

function requireApprovedAccess() {
    if (!requireUserProfile()) return false;
    if (hasApprovedAccess()) return true;
    profilOeffnen();
    return false;
}

/* ============================== Filme ============================== */
const filmFilter = {typ: '', format: '', korn: '', saettigung: '', spielraum: '', preis: ''};

function prepareData() {
    if (!filmsData || filmsData.length === 0) {
        $('grid').innerHTML = '<li class="leer"><p>Lade Filme …</p></li>';
        return;
    }

    filmsData.forEach(film => {
        if (!film.keywords) film.keywords = [];

        // 1. Alle Eigenschaften (z. B. "Premium", "Grob") suchbar machen
        if (film.specs) {
            Object.values(film.specs).forEach(val => {
                if (val) film.keywords.push(val);
            });
        }

        // 2. Synonyme
        if (film.specs.grain === "Sichtbar" || film.specs.grain === "Grob") {
            film.keywords.push("Grain", "Korn", "Stark");
        }
        if (film.specs.budget === "Budget") {
            film.keywords.push("Günstig", "Billig", "Cheap");
        }
        if (film.specs.budget === "Premium") {
            film.keywords.push("Teuer", "Pro", "Professional", "Profi");
        }

        if (!film.img) film.img = "";
    });

    filterGruppenZeichnen();
    executeSearch();
    renderRolls();
}

function formateDerFilme() {
    const alle = [...new Set(filmsData.flatMap(film => film.formats))];
    return [...FORMAT_REIHENFOLGE.filter(f => alle.includes(f)), ...alle.filter(f => !FORMAT_REIHENFOLGE.includes(f)).sort()];
}

/* Gleiche Logik wie bisher: Suche im selben Text, jeder Filter wie der heutige Einzelfilter.
   Mehrere Filter gelten zusammen (Schnittmenge der Einzeltreffer). */
function filmPasst(film, query) {
    const searchableText = [
        film.name,
        film.brand,
        film.shortDesc,
        film.process,
        film.type,
        film.keywords.join(" "),
        film.uses.join(" ")
    ].join(" ").toLowerCase();
    if (!searchableText.includes(query)) return false;
    if (filmFilter.typ && film.type !== filmFilter.typ) return false;
    if (filmFilter.format && !film.formats.includes(filmFilter.format)) return false;
    return FILTERGRUPPEN.every(g => !filmFilter[g.schluessel] || film.specs[g.spec] === filmFilter[g.schluessel]);
}

function gefilterteFilme() {
    const query = $('searchInput').value.toLowerCase().trim();
    return filmsData.filter(film => filmPasst(film, query));
}

function aktiveBlattFilter() {
    const liste = [];
    if (filmFilter.format) liste.push(formatAnzeige(filmFilter.format));
    FILTERGRUPPEN.forEach(g => {
        if (filmFilter[g.schluessel]) liste.push(`${g.titel} ${wertAnzeige(g.spec, filmFilter[g.schluessel])}`);
    });
    return liste;
}

function filmEigenschaft(film) {
    const aktiv = FILTERGRUPPEN.find(g => filmFilter[g.schluessel]);
    const gruppe = aktiv || FILTERGRUPPEN.find(g => g.spec === 'grain' && film.specs.grain) || FILTERGRUPPEN.find(g => g.spec === 'exposure');
    const wert = film.specs[gruppe.spec];
    return wert ? `${gruppe.titel} ${wertAnzeige(gruppe.spec, wert)}` : '';
}

/* Angaben einer Zeile: jede bleibt zusammen, umgebrochen wird nur zwischen den Angaben.
   Die ersten «frei» Angaben dürfen selbst umbrechen (z. B. ein langer Kameraname). */
function metaTeile(teile, frei = 0) {
    return teile.filter(Boolean).map((t, i) => `<span class="${i < frei ? 'teil-frei' : 'teil'}">${t}</span>`).join('<span class="trenner"> · </span>');
}

function packshot(film, klasse) {
    return film && film.img
        ? `<img class="${klasse}" src="${escapeHtml(film.img)}" alt="" loading="lazy">`
        : `<span class="${klasse} packshot-leer" aria-hidden="true">${symbol('film', true)}</span>`;
}

function executeSearch() {
    const treffer = gefilterteFilme();
    const grid = $('grid');
    if (treffer.length === 0) {
        grid.innerHTML = `<li class="leer"><p><b>Kein Film passt.</b></p><button type="button" class="hs-btn" data-aktion="alles-zuruecksetzen">Filter zurücksetzen</button></li>`;
    } else {
        grid.innerHTML = treffer.map(film => `
            <li>
                <button type="button" class="zeile film-zeile" data-film-id="${escapeHtml(film.id)}">
                    ${packshot(film, 'zeile__bild')}
                    <span class="zeile__text">
                        <span class="zeile__titel">${escapeHtml(filmTitel(film))}</span>
                        <span class="zeile__meta">${metaTeile([`<span class="zahl">ISO ${escapeHtml(String(film.iso))}</span>`, escapeHtml(prozessAnzeige(film.process)), escapeHtml(filmEigenschaft(film))])}</span>
                    </span>
                    ${symbol('weiter')}
                </button>
            </li>`).join('');
    }
    const blatt = aktiveBlattFilter();
    $('filterZeile').hidden = blatt.length === 0;
    $('filterZeileText').textContent = `${treffer.length} von ${filmsData.length} Filmen · ${blatt.join(', ')}`;
    $('filterKnopf').classList.toggle('filterknopf--aktiv', blatt.length > 0);
    $('filterKnopf').setAttribute('aria-label', blatt.length ? `Filter, aktiv: ${blatt.join(', ')}` : 'Filter');
    document.querySelectorAll('#filmtypSegment button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.typ === filmFilter.typ)));
    filterBlattAktualisieren(treffer.length);
    detailSpalteZeigen();
}

function filterGruppenZeichnen() {
    const gruppen = [{schluessel: 'format', titel: 'Format', werte: formateDerFilme(), anzeige: formatAnzeige}, ...FILTERGRUPPEN.map(g => ({...g, anzeige: w => wertAnzeige(g.spec, w)}))];
    $('filterGruppen').innerHTML = gruppen.map(g => `
        <fieldset class="gruppe">
            <legend class="hs-lbl">${escapeHtml(g.titel)}</legend>
            <div class="hs-chips">
                ${g.werte.map(w => `<button type="button" class="hs-chip" data-gruppe="${g.schluessel}" data-wert="${escapeHtml(w)}" aria-pressed="false">${escapeHtml(g.anzeige(w))}</button>`).join('')}
            </div>
        </fieldset>`).join('');
}

function filterBlattAktualisieren(anzahl) {
    document.querySelectorAll('#filterGruppen .hs-chip').forEach(c => c.setAttribute('aria-pressed', String(filmFilter[c.dataset.gruppe] === c.dataset.wert)));
    $('filterZeigen').textContent = anzahl === 1 ? '1 Film zeigen' : `${anzahl} Filme zeigen`;
}

function blattFilterZuruecksetzen() {
    filmFilter.format = '';
    FILTERGRUPPEN.forEach(g => { filmFilter[g.schluessel] = ''; });
    executeSearch();
}

function resetFilters() {
    $('searchInput').value = '';
    Object.keys(filmFilter).forEach(k => { filmFilter[k] = ''; });
    executeSearch();
}

/* ---------- Seite: ein Film ---------- */
function filmSeiteZeichnen(film) {
    const eigenschaften = [
        ['Korn', wertAnzeige('grain', film.specs.grain)],
        ['Spielraum', wertAnzeige('exposure', film.specs.exposure)],
        ['Sättigung', wertAnzeige('saturation', film.specs.saturation)],
        ['Preis', wertAnzeige('budget', film.specs.budget)],
        ['Farbton', wertAnzeige('tone', film.specs.tone)],
        ['Kontrast', wertAnzeige('contrast', film.specs.contrast)]
    ].filter(([, w]) => w);
    const abschnitt = (titel, text) => text ? `<section class="abschnitt"><h3 class="abschnitt__titel">${titel}</h3><p>${escapeHtml(text)}</p></section>` : '';
    $('filmInhalt').innerHTML = `
        <div class="packshot-gross">${packshot(film, 'packshot-gross__bild')}</div>
        <div class="detail">
            <header class="detail__kopf">
                <span class="hs-lbl">${escapeHtml(film.brand)}</span>
                <h1 class="detail__titel" id="filmTitel">${escapeHtml(film.name)}</h1>
                <p class="marken"><span class="iso">ISO ${escapeHtml(String(film.iso))}</span><span>${escapeHtml(prozessAnzeige(film.process))}</span><span>${escapeHtml(film.formats.map(formatAnzeige).join(' · '))}</span></p>
                ${film.shortDesc ? `<p class="detail__satz">${escapeHtml(film.shortDesc)}</p>` : ''}
            </header>
            ${film.tips.exposure ? `<p class="tipp"><b>Belichten.</b> ${escapeHtml(film.tips.exposure)}</p>` : ''}
            <section class="abschnitt">
                <h3 class="abschnitt__titel">Eigenschaften</h3>
                <dl class="raster">${eigenschaften.map(([l, w]) => `<div><dt class="hs-lbl">${l}</dt><dd>${escapeHtml(w)}</dd></div>`).join('')}</dl>
                ${film.specs.exposureNote ? `<p class="hinweis-text"><b>Spielraum.</b> ${escapeHtml(film.specs.exposureNote)}</p>` : ''}
            </section>
            ${abschnitt('Look', film.look.desc)}
            ${abschnitt('Entwickeln', film.tips.dev)}
            ${abschnitt('Scannen', film.tips.scanning)}
        </div>`;
    $('filmRolleAnlegen').dataset.filmId = film.id;
}

function openModal(film) {
    if (!film) return;
    if (istBreit()) return filmInSpalte(film);
    const vonRolle = obersteEbene()?.id === 'seiteRolle';
    if (!vonRolle) gewaehlterFilmId = film.id;
    $('seiteFilm').querySelector('.zurueck-text').textContent = vonRolle ? 'Rolle' : (bereich === 'rollen' ? 'Meine Rollen' : 'Filme');
    seiteOeffnen('seiteFilm', () => filmSeiteZeichnen(film));
}

function closeModal() {
    return navZurBasis();
}

/* ============================== Meine Rollen ============================== */
function setRollStatusFilter(status) {
    rollStatusFilter = status;
    document.querySelectorAll('#statusSegment button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.rollStatus === status)));
    renderRolls();
}

function setRollSortMode(mode) {
    rollSortMode = mode;
    $('sortierText').textContent = $('rollSortSelect').selectedOptions[0]?.textContent || 'Status';
    renderRolls();
}

function setRollSearchQuery(value) {
    rollSearchQuery = String(value || '').trim().toLowerCase();
    renderRolls();
}

/* Reihenfolge wie bisher */
function sortiereRollen(visibleRolls) {
    const statusRank = { "In Kamera": 1, "Belichtet": 2, "Entwickelt": 3 };
    return [...visibleRolls].sort((a, b) => {
        if (rollSortMode === 'date') {
            return compareRollDateDesc(a, b);
        }
        if (rollSortMode === 'camera') {
            return getRollCameraName(a).localeCompare(getRollCameraName(b));
        }
        if (rollSortMode === 'film') {
            return String(a.filmName || '').localeCompare(String(b.filmName || ''));
        }
        if (rollSortMode === 'format') {
            return String(getRollFormat(a) || '').localeCompare(String(getRollFormat(b) || ''));
        }

        const byStatus = (statusRank[a.status] || 9) - (statusRank[b.status] || 9);
        if (byStatus !== 0) return byStatus;
        return compareRollDateDesc(a, b);
    });
}

function rolleFilm(roll) {
    return getFilmById(roll.filmId) || getFilmByName(roll.filmName);
}

function rolleTitel(roll) {
    const film = rolleFilm(roll);
    return film ? filmTitel(film) : (String(roll.filmName || '').trim() || 'Film ohne Namen');
}

function rollZeile(roll) {
    const film = rolleFilm(roll);
    const meta = metaTeile([
        escapeHtml(getRollCameraName(roll)),
        `<span class="zahl">${escapeHtml(datumAnzeige(getRollDateValue(roll)) || 'Kein Datum')}</span>`,
        getRollRatedIso(roll) ? `<span class="zahl">ISO ${escapeHtml(getRollRatedIso(roll))}</span>` : ''
    ], 1);
    return `
        <li>
            <button type="button" class="zeile rollen-zeile" data-roll-id="${escapeHtml(roll.id)}">
                ${packshot(film, 'zeile__bild')}
                <span class="zeile__text">
                    <span class="zeile__titel">${escapeHtml(rolleTitel(roll))}</span>
                    <span class="zeile__meta">${meta}</span>
                </span>
                <span class="roll-id zahl">${escapeHtml(getRollCode(roll))}</span>
            </button>
        </li>`;
}

function rollenGruppe(titel, rollen) {
    return `<section class="gruppe-rollen"><h2 class="gruppe-rollen__titel">${escapeHtml(titel)} · <span class="zahl">${rollen.length}</span></h2><ul class="liste">${rollen.map(rollZeile).join('')}</ul></section>`;
}

function zugriffZustand() {
    const status = getAccessStatus();
    if (status === 'missing_profile') {
        return `<div class="leer leer--gross">
            <h2 class="leer__titel">Rollen führen</h2>
            <p>Halte fest, welcher Film in welcher Kamera steckt, vom Einlegen bis zum Entwickeln. Dafür braucht es eine Freigabe.</p>
            <button type="button" class="hs-btn hs-btn--haupt" data-aktion="zugriff-anfragen">Zugriff anfragen</button>
            <p class="hs-hilfe">${SCHON_FREIGEGEBEN}</p>
        </div>`;
    }
    if (status === 'pending') {
        return `<div class="leer leer--gross"><h2 class="leer__titel">Anfrage wartet</h2><p>Deine Anfrage ist eingegangen. Du kannst loslegen, sobald sie freigegeben ist.</p></div>`;
    }
    if (status === 'rejected') {
        return `<div class="leer leer--gross"><h2 class="leer__titel">Nicht freigegeben</h2><p>Deine Anfrage wurde nicht freigegeben. Bei Fragen schreib an <a href="mailto:mrmimagines@gmail.com">mrmimagines@gmail.com</a>.</p></div>`;
    }
    return `<div class="leer leer--gross">
        <h2 class="leer__titel">Freigabe nicht geprüft</h2>
        <p>Die Freigabe konnte nicht geprüft werden. Prüfe die Verbindung und frage den Zugriff erneut an.</p>
        <button type="button" class="hs-btn hs-btn--haupt" data-aktion="zugriff-anfragen">Zugriff anfragen</button>
    </div>`;
}

function rollenListeZeichnen() {
    const grid = $('rollsGrid');
    if (!grid) return;
    const freigegeben = hasUserProfile() && hasApprovedAccess();
    $('rollenWerkzeuge').hidden = !freigegeben || rollsData.length === 0;
    $('rolleAnlegenLeiste').hidden = !freigegeben;
    $('rolleAnlegenKopf').hidden = !freigegeben;
    $('profilKnopf').hidden = !hasUserProfile();
    $('bereichRollen').classList.toggle('mit-aktion', freigegeben);
    abgleichHinweisZeigen();

    if (!freigegeben) {
        grid.innerHTML = zugriffZustand();
        return;
    }

    if (rollsData.length === 0) {
        grid.innerHTML = `<div class="leer"><p><b>Noch keine Rollen.</b> Lege die erste Rolle unten mit «Rolle anlegen» an oder direkt aus einem Film.</p></div>`;
        return;
    }

    const visibleRolls = rollsData
        .filter(roll => rollStatusFilter === 'all' || roll.status === rollStatusFilter)
        .filter(rollMatchesSearch);

    if (visibleRolls.length === 0) {
        grid.innerHTML = `<div class="leer"><p><b>Keine Rolle passt.</b></p><button type="button" class="hs-btn" data-aktion="rollen-zuruecksetzen">Suche und Status zurücksetzen</button></div>`;
        return;
    }

    const gruppen = ['In Kamera', 'Belichtet', 'Entwickelt'];
    if (rollSearchQuery) {
        grid.innerHTML = gruppen.map(status => {
            const groupRolls = sortRollsForSearchGroup(status, visibleRolls.filter(roll => (roll.status || 'In Kamera') === status));
            return groupRolls.length ? rollenGruppe(status, groupRolls) : '';
        }).join('');
        return;
    }

    const sortiert = sortiereRollen(visibleRolls);
    if (rollSortMode === 'status') {
        const bekannt = sortiert.filter(r => gruppen.includes(r.status));
        const andere = sortiert.filter(r => !gruppen.includes(r.status));
        grid.innerHTML = gruppen.map(status => {
            const teil = bekannt.filter(r => r.status === status);
            return teil.length ? rollenGruppe(status, teil) : '';
        }).join('') + (andere.length ? rollenGruppe('Ohne Status', andere) : '');
        return;
    }
    grid.innerHTML = `<ul class="liste">${sortiert.map(rollZeile).join('')}</ul>`;
}

function renderRolls() {
    rollenListeZeichnen();
    detailSpalteZeigen();
    if (!$('seiteRolle').hidden && offeneRolleId) {
        if (rollsData.some(r => r.id === offeneRolleId)) rolleSeiteZeichnen();
    }
    if ($('blattProfil')?.open && ['uebersicht', 'kameras', 'objektive'].includes(profilAnsicht)) profilZeigen(profilAnsicht);
}

/* ---------- Seite: eine Rolle ---------- */
let offeneRolleId = '';

function rolleSeiteZeichnen() {
    const roll = rollsData.find(r => r.id === offeneRolleId);
    if (!roll) return;
    const film = rolleFilm(roll);
    const status = roll.status || 'In Kamera';
    const prozess = getRollProcess(roll) || (film ? film.process : '');
    const angaben = [
        ['Kamera', getRollCameraName(roll), true],
        ['Eingelegt am', datumAnzeige(getRollDateValue(roll))],
        ['Format', formatAnzeige(getRollFormat(roll))],
        ['ISO eingestellt', getRollRatedIso(roll)],
        ['Entwicklung', prozessAnzeige(prozess)]
    ];
    const notiz = getRollNote(roll);
    $('rolleInhalt').innerHTML = `
        <div class="packshot-gross">${packshot(film, 'packshot-gross__bild')}</div>
        <div class="detail">
            <header class="detail__kopf">
                <p class="detail__status"><span class="status-wort">${escapeHtml(status)}</span> · <span class="zahl">${escapeHtml(getRollCode(roll))}</span></p>
                ${typeof scanMeldungHtml === 'function' ? scanMeldungHtml(roll.id) : ''}
                <h1 class="detail__titel" id="rolleTitel">${escapeHtml(rolleTitel(roll))}</h1>
                ${film ? `<button type="button" class="textknopf film-ansehen" data-aktion="film-ansehen" data-film-id="${escapeHtml(film.id)}">Film ansehen ${symbol('weiter')}</button>` : ''}
            </header>
            <dl class="raster">
                ${angaben.map(([l, w, breit]) => `<div${breit ? ' class="raster__breit"' : ''}><dt class="hs-lbl">${l}</dt><dd${l === 'Eingelegt am' || l === 'ISO eingestellt' ? ' class="zahl"' : ''}>${escapeHtml(w || 'Nicht gesetzt')}</dd></div>`).join('')}
                <div class="raster__breit"><dt class="hs-lbl">Ordnername</dt><dd class="zahl ordnername">${escapeHtml(roll.name || 'Nicht gesetzt')}</dd></div>
            </dl>
            ${notiz ? `<section class="abschnitt"><h3 class="abschnitt__titel">Notiz</h3><p class="notiz">${escapeHtml(notiz)}</p></section>` : ''}
            <div class="detail__ende"><button type="button" class="hs-btn hs-btn--leise loeschen" data-aktion="rolle-loeschen">Rolle löschen</button></div>
        </div>`;
    const weiter = STATUS_WEITER[status];
    $('rolleStatusLeiste').hidden = !weiter;
    $('seiteRolle').classList.toggle('mit-aktion', Boolean(weiter));
    if (weiter) $('rolleStatusKnopf').textContent = STATUS_KNOPF[status];
}

function rolleOeffnen(rollId) {
    offeneRolleId = rollId;
    if (istBreit()) { detailSpalteZeigen(); $('seiteRolle').scrollTop = 0; return; }
    seiteOeffnen('seiteRolle', rolleSeiteZeichnen);
}

/* Nächster Status: dieselbe Änderung wie «Bearbeiten», Status weiter, «Rolle sichern» */
async function statusWeiterschalten() {
    const roll = rollsData.find(r => r.id === offeneRolleId);
    if (!roll || !requireApprovedAccess()) return;
    if (!ausruestungProfil?.bereit) {
        setRollsSyncStatus(ausruestungProfil?.fehler || 'Ausrüstung lädt …');
        return;
    }
    const werte = rollFormularWerte(rolleFilm(roll)?.id || roll.filmId, roll.id);
    const naechster = STATUS_WEITER[werte.status];
    if (!naechster) return;
    await rolleSpeichern({...werte.eingaben, status: naechster}, roll.id, {bleiben: true});
}

/* ============================== Rolle anlegen und bearbeiten ============================== */
const STANDARD_FORMATE = ['135', '120', 'Sheet', '4x5', '8x10', 'Instax'];

/* Was das Formular anzeigt, berechnet wie bisher in openRollForm */
function rollFormularWerte(filmId, rollId) {
    const existingRoll = rollId ? rollsData.find(roll => roll.id === rollId) : null;
    const fallbackFilmName = existingRoll ? getRollValue(existingRoll, ['filmName', 'Film']) : '';
    const film = getFilmById(filmId) || getFilmByName(fallbackFilmName) || null;
    const loadedAt = existingRoll ? formatDateForInputValue(getRollDateValue(existingRoll)) : formatTodayForInput();
    const existingCamera = existingRoll ? (getCameraById(existingRoll.cameraId) || getCameraByName(existingRoll.camera)) : null;
    const camera = existingRoll ? getRollCameraName(existingRoll) : '';
    const filmName = existingRoll ? existingRoll.filmName : (film ? film.name : '');
    const selectedFormat = existingRoll ? getRollFormat(existingRoll) : (film && film.formats.length === 1 ? normalizeRollFormat(film.formats[0]) : '');
    const ratedIso = existingRoll ? getRollRatedIso(existingRoll) : (film && film.iso ? String(film.iso) : '');
    const note = existingRoll ? getRollNote(existingRoll) : '';
    const process = existingRoll ? getRollProcess(existingRoll) : (film ? film.process : '');
    const rollName = existingRoll ? existingRoll.name : buildRollName(loadedAt, filmName, camera);
    const rollCode = existingRoll ? getRollCode(existingRoll) : generateNextRollCode(rollsData);
    const formatChoices = film
        ? [...new Set(film.formats.map(normalizeRollFormat).filter(Boolean))]
        : [...STANDARD_FORMATE];
    if (selectedFormat && !formatChoices.includes(selectedFormat)) formatChoices.push(selectedFormat);
    const selectedFilmValue = film ? film.id : (filmName ? '__custom__' : '');
    const selectedCameraValue = existingCamera ? existingCamera.id : (camera ? '__custom__' : '');
    const status = existingRoll && ['Belichtet', 'Entwickelt'].includes(existingRoll.status) ? existingRoll.status : 'In Kamera';
    return {
        existingRoll, film, formatChoices: formatChoices.length ? formatChoices : [...STANDARD_FORMATE],
        existingCamera, status,
        eingaben: {
            selectedFilmId: selectedFilmValue, selectedCameraId: selectedCameraValue,
            name: String(rollName || '').trim(), camera: String(camera || '').trim(), loadedAt,
            filmName: String(filmName || '').trim(), format: normalizeRollFormat(selectedFormat),
            ratedIso: zahlFeldWert(ratedIso), note: String(note || '').trim(), process: String(process || '').trim(),
            status, rollCode
        }
    };
}

/* Ein Zahlenfeld nimmt nur gültige Zahlen an (wie <input type="number">) */
function zahlFeldWert(wert) {
    const text = String(wert || '');
    return /^-?(\d+(\.\d+)?|\.\d+)([eE][-+]?\d+)?$/.test(text) ? text.trim() : '';
}

function openEmptyRollForm() {
    if (!requireApprovedAccess()) return;
    openRollForm('');
}

/* Einzeiliges Namensfeld, das bei langen Namen mitwächst; Enter sichert wie in einem Textfeld */
function einzeilig(id, wert, platzhalter, klasse = '') {
    return `<textarea class="hs-textarea einzeilig ${klasse}" id="${id}" rows="1" placeholder="${escapeHtml(platzhalter)}" autocomplete="off" autocapitalize="${klasse ? 'off' : 'sentences'}" spellcheck="false" enterkeyhint="done">${escapeHtml(String(wert || '').replace(/[\r\n]+/g, ' '))}</textarea>`;
}
function einzeiligAnpassen(wurzel = document) {
    wurzel.querySelectorAll('textarea.einzeilig').forEach(t => {
        if (/[\r\n]/.test(t.value)) t.value = t.value.replace(/[\r\n]+/g, ' ');
        if (!t.offsetParent) return;
        t.style.height = 'auto';
        t.style.height = `${Math.max(48, t.scrollHeight + 2)}px`;
    });
}
document.addEventListener('input', e => { if (e.target.matches?.('textarea.einzeilig')) einzeiligAnpassen(e.target.parentElement); });
document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches?.('textarea.einzeilig')) { e.preventDefault(); e.target.form?.requestSubmit(); }
});

function feld(id, label, inhalt, {versteckt = false, hilfe = ''} = {}) {
    return `<div class="hs-feld${versteckt ? ' hidden' : ''}" id="${id}Feld">
        <label for="${id}">${label}</label>
        ${inhalt}
        ${hilfe ? `<span class="hs-hilfe">${hilfe}</span>` : ''}
        <span class="hs-fehlertext" id="${id}Fehler" hidden></span>
    </div>`;
}

function setRollFormatChoices(formatChoices, selectedFormat = '') {
    const ziel = $('rollFormatWahl');
    if (!ziel) return;
    $('rollFormat').value = formatChoices.includes(selectedFormat) ? selectedFormat : '';
    ziel.innerHTML = formatChoices.map(f => `<button type="button" class="hs-chip" data-format="${escapeHtml(f)}" aria-pressed="${f === $('rollFormat').value}">${escapeHtml(formatAnzeige(f))}</button>`).join('');
}

function formatWaehlen(format) {
    $('rollFormat').value = format;
    document.querySelectorAll('#rollFormatWahl button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.format === format)));
    fehlerZeigen('rollFormat', '');
}

function handleRollFilmChoiceChange() {
    const filmSelect = $('rollFilmSelect');
    const customField = $('rollFilmNameFeld');
    const filmNameInput = $('rollFilmName');
    const isoInput = $('rollRatedIso');
    const processInput = $('rollProcess');
    if (!filmSelect || !customField || !filmNameInput) return;

    const isCustomFilm = filmSelect.value === '__custom__';
    const film = getFilmById(filmSelect.value);
    const customFieldWasHidden = customField.classList.contains('hidden');

    customField.classList.toggle('hidden', !isCustomFilm);
    requestAnimationFrame(() => einzeiligAnpassen(customField));

    if (film) {
        filmNameInput.value = film.name;
        if (isoInput) isoInput.value = film.iso ? String(film.iso) : '';
        if (processInput) processInput.value = film.process || '';
        const filmFormatChoices = [...new Set(film.formats.map(normalizeRollFormat).filter(Boolean))];
        setRollFormatChoices(filmFormatChoices.length ? filmFormatChoices : STANDARD_FORMATE, filmFormatChoices.length === 1 ? filmFormatChoices[0] : '');
    } else {
        if (isCustomFilm && customFieldWasHidden) {
            filmNameInput.value = '';
            if (isoInput) isoInput.value = '';
        }
        if (!isCustomFilm) filmNameInput.value = '';
        if (!isCustomFilm && isoInput) isoInput.value = '';
        if (processInput) processInput.value = '';
        setRollFormatChoices(STANDARD_FORMATE);
    }
    fehlerZeigen('rollFilmSelect', '');
    syncRollNameDefault();
    ordnerZeileAktualisieren();
}

function buildCameraOptions(selectedCameraId, selectedCameraName = '') {
    const options = camerasData
        .filter(camera => !hatFundusAusruestung() || camera.status === 'im-einsatz' || camera.id === selectedCameraId)
        .sort((a, b) => getCameraLabel(a).localeCompare(getCameraLabel(b)))
        .map(camera => `<option value="${escapeHtml(camera.id)}" ${camera.id === selectedCameraId ? 'selected' : ''}>${escapeHtml(getCameraLabel(camera))}</option>`)
        .join('');
    const selectedCamera = getCameraById(selectedCameraId) || getCameraByName(selectedCameraName);
    const customSelected = selectedCameraName && !selectedCamera;
    return `
        <option value="">Kamera wählen</option>
        ${options}
        ${hatFundusAusruestung()
            ? (customSelected ? `<option value="__custom__" selected>${escapeHtml(selectedCameraName)}</option>` : '')
            : `<option value="__custom__" ${customSelected ? 'selected' : ''}>Andere Kamera</option>`}
    `;
}

function handleRollCameraChoiceChange() {
    const cameraSelect = $('rollCameraSelect');
    const customField = $('rollCameraFeld');
    const cameraInput = $('rollCamera');
    if (!cameraSelect || !customField || !cameraInput) return;

    const isCustomCamera = cameraSelect.value === '__custom__';
    const selectedCamera = getCameraById(cameraSelect.value);
    const customFieldWasHidden = customField.classList.contains('hidden');

    customField.classList.toggle('hidden', !isCustomCamera || hatFundusAusruestung());
    requestAnimationFrame(() => einzeiligAnpassen(customField));

    if (selectedCamera) {
        cameraInput.value = getCameraLabel(selectedCamera);
        const vorgabe = normalizeRollFormat(selectedCamera.format);
        if (selectedCamera.format && !$('rollFormat').value && document.querySelector(`#rollFormatWahl button[data-format="${CSS.escape(vorgabe)}"]`)) {
            formatWaehlen(vorgabe);
        }
    } else if (isCustomCamera && customFieldWasHidden) {
        cameraInput.value = '';
    } else if (!isCustomCamera) {
        cameraInput.value = '';
    }
    fehlerZeigen('rollCameraSelect', '');
    syncRollNameDefault();
    ordnerZeileAktualisieren();
}

function ordnerZeileAktualisieren() {
    const text = $('ordnerZeileText');
    if (text) text.textContent = $('rollName').value || 'Ordnername fehlt';
}

let offenesRollFormular = '';

function openRollForm(filmId, rollId) {
    if (!requireApprovedAccess()) return;
    if (!ausruestungProfil?.bereit) {
        setRollsSyncStatus(ausruestungProfil?.fehler || 'Ausrüstung lädt …');
        return;
    }
    const w = rollFormularWerte(filmId, rollId);
    const e = w.eingaben;
    const filmOptions = [...filmsData]
        .sort((a, b) => getFilmLabel(a).localeCompare(getFilmLabel(b)))
        .map(item => `<option value="${escapeHtml(item.id)}" ${item.id === e.selectedFilmId ? 'selected' : ''}>${escapeHtml(getFilmLabel(item))}</option>`)
        .join('');
    const cameraOptions = buildCameraOptions(w.existingCamera ? w.existingCamera.id : '', e.camera);
    const eigeneKamera = e.selectedCameraId === '__custom__' && !hatFundusAusruestung();
    offenesRollFormular = rollId || '';
    rollNameWasEdited = Boolean(w.existingRoll);
    lastGeneratedRollName = w.existingRoll ? w.existingRoll.name : e.name;

    $('blattRolleTitel').textContent = w.existingRoll ? 'Rolle bearbeiten' : 'Neue Rolle';
    $('rollFormInhalt').innerHTML = `
        ${feld('rollFilmSelect', 'Film', `<div class="hs-input auswahl"><select id="rollFilmSelect">
            <option value="">Film wählen</option>
            ${filmOptions}
            <option value="__custom__" ${e.selectedFilmId === '__custom__' ? 'selected' : ''}>Anderer Film</option>
        </select></div>`)}
        ${feld('rollFilmName', 'Anderer Film', einzeilig('rollFilmName', w.existingRoll ? w.existingRoll.filmName : e.filmName, 'z. B. Kodak ColorPlus 200'), {versteckt: e.selectedFilmId !== '__custom__'})}
        ${feld('rollCameraSelect', 'Kamera', `<div class="hs-input auswahl"><select id="rollCameraSelect">${cameraOptions}</select></div>`)}
        ${feld('rollCamera', 'Andere Kamera', einzeilig('rollCamera', e.camera, 'z. B. Leica M6'), {versteckt: !eigeneKamera})}
        <div class="hs-feld" id="rollFormatFeld">
            <span class="feld-label" id="rollFormatLabel">Format</span>
            <div class="hs-chips formatwahl" id="rollFormatWahl" role="group" aria-labelledby="rollFormatLabel"></div>
            <input type="hidden" id="rollFormat" value="">
            <span class="hs-fehlertext" id="rollFormatFehler" hidden></span>
        </div>
        <div class="feld-paar">
            ${feld('rollRatedIso', 'ISO eingestellt', `<div class="hs-input hs-input--zahl"><input id="rollRatedIso" type="number" inputmode="numeric" value="${escapeHtml(e.ratedIso)}" placeholder="z. B. 200"></div>`)}
            ${feld('rollLoadedAt', 'Eingelegt am', `<div class="hs-input hs-input--zahl"><input id="rollLoadedAt" type="date" value="${escapeHtml(e.loadedAt)}"></div>`)}
        </div>
        ${feld('rollNote', 'Notiz', `<textarea class="hs-textarea" id="rollNote" rows="3" placeholder="Push/Pull, Motiv, Reise …">${escapeHtml(e.note)}</textarea>`)}
        ${w.existingRoll ? `<div class="hs-feld" id="rollStatusFeld">
            <span class="feld-label" id="rollStatusLabel">Status</span>
            <div class="hs-seg hs-seg--voll" id="rollStatusWahl" role="group" aria-labelledby="rollStatusLabel">
                ${['In Kamera', 'Belichtet', 'Entwickelt'].map(s => `<button type="button" data-status="${s}" aria-pressed="${s === w.status}">${s}</button>`).join('')}
            </div>
        </div>` : ''}
        <input type="hidden" id="rollStatus" value="${escapeHtml(w.status)}">
        <input type="hidden" id="rollCode" value="${escapeHtml(e.rollCode)}">
        <input type="hidden" id="rollProcess" value="${escapeHtml(e.process)}">
        <div class="ordner-zeile" id="ordnerZeile">
            <span class="ordner-zeile__text"><span class="zahl">${escapeHtml(e.rollCode)}</span> · Ordnername <span class="zahl" id="ordnerZeileText"></span></span>
            <button type="button" class="textknopf" data-aktion="ordnername-aendern" aria-controls="rollNameFeld" aria-expanded="false">ändern ${symbol('weiter')}</button>
        </div>
        ${feld('rollName', 'Ordnername', einzeilig('rollName', w.existingRoll ? w.existingRoll.name : e.name, '', 'zahl'), {versteckt: true, hilfe: 'Name des Scan-Ordners. Er entsteht aus Datum, Film und Kamera.'})}
    `;
    setRollFormatChoices(w.formatChoices, e.format);
    ordnerZeileAktualisieren();
    blattOeffnen('blattRolle', () => { offenesRollFormular = ''; });
    einzeiligAnpassen($('blattRolle'));
}

function fehlerZeigen(id, text) {
    const f = $(`${id}Fehler`);
    if (!f) return;
    f.textContent = text;
    f.hidden = !text;
    $(`${id}Feld`)?.classList.toggle('hs-feld--fehler', Boolean(text));
}

function rollFormularPruefen() {
    const fehler = [];
    const pruefe = (id, ok, text) => { fehlerZeigen(id, ok ? '' : text); if (!ok) fehler.push(id); };
    const film = $('rollFilmSelect').value;
    pruefe('rollFilmSelect', Boolean(film), 'Wähle einen Film.');
    pruefe('rollFilmName', film !== '__custom__' || Boolean($('rollFilmName').value.trim()), 'Trag den Namen des Films ein.');
    const kamera = $('rollCameraSelect').value;
    pruefe('rollCameraSelect', Boolean(kamera), 'Wähle eine Kamera.');
    pruefe('rollCamera', kamera !== '__custom__' || hatFundusAusruestung() || Boolean($('rollCamera').value.trim()), 'Trag den Namen der Kamera ein.');
    pruefe('rollFormat', Boolean($('rollFormat').value), 'Wähle ein Format.');
    pruefe('rollLoadedAt', Boolean($('rollLoadedAt').value), 'Trag das Datum ein, an dem du den Film eingelegt hast.');
    pruefe('rollName', Boolean($('rollName').value.trim()), 'Der Ordnername fehlt. Tippe auf «ändern» und trag ihn ein.');
    if (fehler.includes('rollName')) ordnernameAufklappen();
    if (fehler.length) $(`${fehler[0]}`)?.focus?.();
    return fehler.length === 0;
}

function ordnernameAufklappen() {
    $('rollNameFeld').classList.remove('hidden');
    requestAnimationFrame(() => einzeiligAnpassen($('rollNameFeld')));
    $('ordnerZeile').querySelector('button').setAttribute('aria-expanded', 'true');
    $('ordnerZeile').hidden = true;
}

async function saveRollFromForm(event) {
    event.preventDefault();
    if (!rollFormularPruefen()) return;
    const eingaben = {
        selectedFilmId: $('rollFilmSelect').value,
        selectedCameraId: $('rollCameraSelect').value,
        name: $('rollName').value.trim(),
        camera: $('rollCamera').value.trim(),
        loadedAt: $('rollLoadedAt').value,
        filmName: $('rollFilmName').value.trim(),
        format: normalizeRollFormat($('rollFormat').value),
        ratedIso: $('rollRatedIso').value.trim(),
        note: $('rollNote').value.trim(),
        process: $('rollProcess').value.trim(),
        status: $('rollStatus').value,
        rollCode: $('rollCode').value.trim()
    };
    await rolleSpeichern(eingaben, offenesRollFormular, {ausFormular: true});
}

/* Speichern wie bisher in saveRollFromForm, mit den Werten des Formulars */
async function rolleSpeichern(eingaben, rollId, {ausFormular = false, bleiben = false} = {}) {
    if (!ausruestungProfil?.bereit || ausruestungProfil.email !== userProfile?.email) return;

    const selectedFilmId = eingaben.selectedFilmId;
    const selectedFilm = selectedFilmId && selectedFilmId !== '__custom__' ? getFilmById(selectedFilmId) : null;
    const selectedCameraId = eingaben.selectedCameraId;
    const selectedCamera = selectedCameraId && selectedCameraId !== '__custom__' ? getCameraById(selectedCameraId) : null;
    const name = eingaben.name;
    let camera = selectedCamera ? getCameraLabel(selectedCamera) : eingaben.camera;
    let cameraId = selectedCamera ? selectedCamera.id : '';
    const loadedAt = eingaben.loadedAt;
    const filmName = eingaben.filmName;
    const format = eingaben.format;
    const ratedIso = eingaben.ratedIso;
    const note = eingaben.note;
    const process = eingaben.process;
    const status = eingaben.status;
    const existingRoll = rollId ? rollsData.find(item => item.id === rollId) : null;
    const rollCode = existingRoll ? getRollCode(existingRoll) : (eingaben.rollCode || generateNextRollCode(rollsData));
    let newCamera = null;

    if (hatFundusAusruestung()) {
        const alteKamera = existingRoll && (getCameraById(existingRoll.cameraId) || getCameraByName(existingRoll.camera));
        if (existingRoll && selectedCamera?.id === alteKamera?.id) {
            cameraId = existingRoll.cameraId ?? '';
            camera = existingRoll.camera ?? '';
        } else if (selectedCamera?.status !== 'im-einsatz') {
            if (ausFormular) fehlerZeigen('rollCameraSelect', 'Wähle eine Kamera aus Fundus.');
            return;
        }
    } else if (!cameraId && camera) {
        const matchingCamera = getCameraByName(camera);
        if (matchingCamera) {
            cameraId = matchingCamera.id;
            camera = getCameraLabel(matchingCamera);
        } else {
            newCamera = {
                id: `camera_${Date.now()}`,
                name: camera,
                format,
                note: '',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                userEmail: userProfile.email,
                userName: userProfile.name || ''
            };
            cameraId = newCamera.id;
            camerasData.push(newCamera);
            saveCameras();
        }
    }

    const roll = {
        id: rollId || `roll_${Date.now()}`,
        rollCode,
        filmId: selectedFilm ? selectedFilm.id : '',
        filmName: selectedFilm ? selectedFilm.name : filmName,
        name: name || buildRollName(loadedAt, filmName, camera),
        cameraId,
        camera,
        loadedAt,
        format,
        ratedIso,
        note,
        process,
        status,
        createdAt: existingRoll ? getRollValue(existingRoll, ['createdAt', 'created_at', 'Created at', 'created at']) : '',
        updatedAt: new Date().toISOString(),
        userEmail: userProfile.email,
        userName: userProfile.name || ''
    };

    if (rollId) {
        rollsData = rollsData.map(item => item.id === rollId ? roll : item);
    } else {
        roll.createdAt = roll.updatedAt;
        rollsData.unshift(roll);
    }

    saveRolls();
    /* am Computer: Scan-Ordner gleich anlegen, sobald die Rolle entwickelt ist (js/scan-ordner.js) */
    if (status === 'Entwickelt' && existingRoll?.status !== 'Entwickelt' && typeof scanOrdnerAutomatisch === 'function') scanOrdnerAutomatisch(roll);
    if (ausFormular) await blattSchliessen();
    if (!rollId) {
        await navZurBasis();
        offeneRolleId = roll.id;
        switchView('rollen');
        window.scrollTo(0, 0);
    } else if (!bleiben && $('seiteRolle').hidden) {
        switchView('rollen');
    }
    if (newCamera) await syncCameraMutation('upsertCamera', newCamera);
    await syncRollMutation('upsert', roll);
}

async function deleteRoll(rollId) {
    const roll = rollsData.find(item => item.id === rollId);
    if (!roll) return;
    rollsData = rollsData.filter(item => item.id !== rollId);
    saveRolls();
    await syncRollMutation('delete', { id: rollId });
}

async function rolleLoeschenFragen() {
    const roll = rollsData.find(r => r.id === offeneRolleId);
    if (!roll) return;
    const ja = await bestaetigen({
        titel: 'Rolle löschen?',
        text: `${getRollCode(roll)} · ${rolleTitel(roll)} wird gelöscht, auch in der Tabelle. Das lässt sich nicht rückgängig machen.`,
        knopf: 'Rolle löschen'
    });
    if (!ja) return;
    await navZurueck();
    await deleteRoll(roll.id);
}

/* ---------- Nachfrage ---------- */
let bestaetigenAntwort = null;
function bestaetigen({titel, text, knopf}) {
    $('blattBestaetigenTitel').textContent = titel;
    $('bestaetigenText').textContent = text;
    $('bestaetigenKnopf').textContent = knopf;
    return new Promise(resolve => {
        bestaetigenAntwort = resolve;
        blattOeffnen('blattBestaetigen', () => {
            if (bestaetigenAntwort) { const r = bestaetigenAntwort; bestaetigenAntwort = null; r(false); }
        });
    });
}
$('bestaetigenKnopf').addEventListener('click', async () => {
    const r = bestaetigenAntwort;
    bestaetigenAntwort = null;
    await blattSchliessen();
    if (r) r(true);
});

/* ============================== Profil, Kameras, Objektive ============================== */
let profilAnsicht = '';
let profilBearbeitetId = '';

function profilOeffnen() {
    profilZeigen('uebersicht');
    if (!$('blattProfil').open) blattOeffnen('blattProfil', () => { profilAnsicht = ''; });
}

function zugriffStatusWort() {
    const status = getAccessStatus();
    if (status === 'approved') return 'Freigegeben';
    if (status === 'pending') return 'Anfrage wartet';
    if (status === 'rejected') return 'Nicht freigegeben';
    return 'Nicht geprüft';
}

function kopfZeile(links, titel, rechts) {
    return `${links || '<span class="blatt__platz"></span>'}<h2 class="blatt__titel" id="blattProfilTitel">${escapeHtml(titel)}</h2>${rechts || '<span class="blatt__platz"></span>'}`;
}
const zurueckZu = (ziel, text) => `<button type="button" class="hs-btn hs-btn--leise" data-profil="${ziel}">${symbol('zurueck')}${escapeHtml(text)}</button>`;

function profilZeigen(ansicht, id = '') {
    profilAnsicht = ansicht;
    profilBearbeitetId = id;
    const kopf = $('profilKopf');
    const inhalt = $('profilInhalt');
    const aktion = $('profilAktion');
    aktion.innerHTML = '';
    const freigegeben = hasApprovedAccess();
    const fundus = hatFundusAusruestung();
    const bereit = ausruestungProfil?.bereit;

    if (ansicht === 'uebersicht') {
        kopf.innerHTML = kopfZeile('', 'Profil', '<button type="button" class="hs-btn hs-btn--leise" data-aktion="blatt-schliessen">Fertig</button>');
        const kameraWert = !bereit ? (ausruestungProfil?.fehler ? 'Nicht geladen' : 'Lädt …') : (fundus ? `${camerasData.length} aus Fundus` : String(camerasData.length));
        inhalt.innerHTML = `
            <ul class="zeilen">
                <li><button type="button" class="zeile zeile--blatt" data-aktion="profil-aendern">
                    <span class="zeile__text"><span class="zeile__titel">${escapeHtml(userProfile?.name || 'Ohne Namen')}</span><span class="zeile__meta">${escapeHtml(userProfile?.email || '')}</span></span>
                    <span class="status-wort">${zugriffStatusWort()}</span>${symbol('weiter')}
                </button></li>
                ${freigegeben ? `<li><div class="zeile zeile--blatt">
                    <span class="zeile__text"><span class="zeile__titel">Abgleich</span><span class="zeile__meta">${escapeHtml(abgleichZeit())}</span></span>
                    <button type="button" class="hs-btn" data-aktion="abgleichen">Jetzt abgleichen</button>
                </div></li>
                <li><button type="button" class="zeile zeile--blatt" data-profil="kameras" ${bereit ? '' : 'disabled'}>
                    <span class="zeile__text"><span class="zeile__titel">Kameras</span></span><span class="zeile__wert">${escapeHtml(kameraWert)}</span>${symbol('weiter')}
                </button></li>
                ${bereit && !fundus ? `<li><button type="button" class="zeile zeile--blatt" data-profil="objektive">
                    <span class="zeile__text"><span class="zeile__titel">Objektive</span></span><span class="zeile__wert">${lensesData.length}</span>${symbol('weiter')}
                </button></li>` : ''}
                ${typeof scanOrdnerZeile === 'function' ? scanOrdnerZeile() : ''}` : ''}
            </ul>
            <ul class="zeilen" id="profilRechtliches"></ul>`;
        rechtlichesZeilen();
        return;
    }

    if (ansicht === 'ordner') return scanOrdnerZeigen(kopf, inhalt, aktion);

    if (ansicht === 'kameras') {
        kopf.innerHTML = kopfZeile(zurueckZu('uebersicht', 'Profil'), 'Kameras', fundus ? '' : `<button type="button" class="hs-btn hs-btn--leise" data-profil="kamera">${symbol('plus')}Hinzufügen</button>`);
        const zeilen = camerasData.map(camera => {
            const meta = escapeHtml(kameraMeta(camera));
            return fundus
                ? `<li><div class="zeile zeile--blatt"><span class="zeile__text"><span class="zeile__titel">${escapeHtml(getCameraLabel(camera))}</span><span class="zeile__meta">${meta}</span></span></div></li>`
                : `<li><button type="button" class="zeile zeile--blatt" data-profil="kamera" data-id="${escapeHtml(camera.id)}"><span class="zeile__text"><span class="zeile__titel">${escapeHtml(getCameraLabel(camera))}</span><span class="zeile__meta">${meta}</span></span>${symbol('weiter')}</button></li>`;
        }).join('');
        inhalt.innerHTML = `
            ${fundus ? `<p class="blatt__hinweis">${escapeHtml(fundusHinweis)}</p>` : ''}
            ${zeilen ? `<ul class="zeilen">${zeilen}</ul>` : '<p class="blatt__hinweis"><b>Noch keine Kameras.</b> Tippe auf «Hinzufügen».</p>'}
            ${!fundus && zeilen ? '<p class="blatt__hinweis">Tippe auf eine Kamera, um sie zu bearbeiten oder zu löschen.</p>' : ''}`;
        return;
    }

    if (ansicht === 'objektive') {
        kopf.innerHTML = kopfZeile(zurueckZu('uebersicht', 'Profil'), 'Objektive', `<button type="button" class="hs-btn hs-btn--leise" data-profil="objektiv">${symbol('plus')}Hinzufügen</button>`);
        const zeilen = lensesData.map(lens => {
            const kameras = getLensCameraIds(lens.id).map(getCameraById).filter(Boolean).map(getCameraLabel);
            const meta = [getLensMeta(lens), kameras.length ? kameras.join(', ') : 'Keiner Kamera zugeordnet'].filter(Boolean).join(' · ');
            return `<li><button type="button" class="zeile zeile--blatt" data-profil="objektiv" data-id="${escapeHtml(lens.id)}"><span class="zeile__text"><span class="zeile__titel">${escapeHtml(getLensLabel(lens))}</span><span class="zeile__meta">${escapeHtml(meta)}</span></span>${symbol('weiter')}</button></li>`;
        }).join('');
        inhalt.innerHTML = zeilen
            ? `<ul class="zeilen">${zeilen}</ul><p class="blatt__hinweis">Ein Objektiv kann zu mehreren Kameras gehören. Tippe darauf, um es zu bearbeiten oder zu löschen.</p>`
            : '<p class="blatt__hinweis"><b>Noch keine Objektive.</b> Tippe auf «Hinzufügen».</p>';
        return;
    }

    if (ansicht === 'kamera') {
        const existingCamera = id ? getCameraById(id) : null;
        const cameraName = existingCamera ? getCameraLabel(existingCamera) : '';
        const format = existingCamera ? normalizeRollFormat(existingCamera.format) : '';
        const note = existingCamera ? existingCamera.note || '' : '';
        const selectedLensIds = new Set(existingCamera ? getCameraLensIds(existingCamera.id) : []);
        kopf.innerHTML = kopfZeile(zurueckZu('kameras', 'Kameras'), existingCamera ? 'Kamera' : 'Neue Kamera', '');
        inhalt.innerHTML = `
            ${feld('cameraName', 'Kamera', einzeilig('cameraName', cameraName, 'z. B. Leica M6'))}
            ${feld('cameraFormat', 'Format', `<div class="hs-input auswahl"><select id="cameraFormat">
                <option value="">Nicht festlegen</option>
                ${['135', '120', '4x5', '8x10', 'Instax'].map(f => `<option value="${f}" ${format === f ? 'selected' : ''}>${escapeHtml(formatAnzeige(f))}</option>`).join('')}
            </select></div>`, {hilfe: 'Wird beim Anlegen einer Rolle vorgeschlagen.'})}
            ${feld('cameraNote', 'Notiz', `<textarea class="hs-textarea" id="cameraNote" rows="3" placeholder="z. B. Belichtungsmesser ungenau">${escapeHtml(note)}</textarea>`)}
            <fieldset class="hs-feld">
                <legend class="feld-label">Objektive</legend>
                ${lensesData.length ? `<div class="haken-liste">${lensesData.map(lens => `
                    <label class="haken"><input type="checkbox" name="cameraLens" value="${escapeHtml(lens.id)}" ${selectedLensIds.has(lens.id) ? 'checked' : ''}><span>${escapeHtml(getLensLabel(lens))}</span></label>`).join('')}</div>`
                    : '<p class="hs-hilfe">Noch keine Objektive. Du kannst sie unter «Objektive» anlegen.</p>'}
            </fieldset>
            ${existingCamera ? '<div class="detail__ende"><button type="button" class="hs-btn hs-btn--leise loeschen" data-aktion="kamera-loeschen">Kamera löschen</button></div>' : ''}`;
        aktion.innerHTML = '<button type="submit" class="hs-btn hs-btn--haupt">Kamera sichern</button>';
        einzeiligAnpassen(inhalt);
        return;
    }

    if (ansicht === 'objektiv') {
        const existingLens = id ? getLensById(id) : null;
        const selectedCameraIds = new Set(existingLens ? getLensCameraIds(existingLens.id) : []);
        const v = k => escapeHtml(existingLens ? existingLens[k] : '');
        kopf.innerHTML = kopfZeile(zurueckZu('objektive', 'Objektive'), existingLens ? 'Objektiv' : 'Neues Objektiv', '');
        inhalt.innerHTML = `
            ${feld('lensBrand', 'Marke', `<div class="hs-input"><input id="lensBrand" type="text" value="${v('brand')}" placeholder="z. B. Nikon" autocomplete="off"></div>`)}
            ${feld('lensName', 'Name', einzeilig('lensName', existingLens ? existingLens.name : '', 'z. B. Nikkor 50mm f/1.8'))}
            <div class="feld-paar">
                ${feld('lensFocalLength', 'Brennweite', `<div class="hs-input"><input id="lensFocalLength" type="text" value="${v('focalLength')}" placeholder="z. B. 50mm" autocomplete="off"></div>`)}
                ${feld('lensMaxAperture', 'Lichtstärke', `<div class="hs-input"><input id="lensMaxAperture" type="text" value="${v('maxAperture')}" placeholder="z. B. f/1.8" autocomplete="off"></div>`)}
            </div>
            ${feld('lensMount', 'Anschluss', `<div class="hs-input"><input id="lensMount" type="text" value="${v('mount')}" placeholder="z. B. Nikon F, Leica M" autocomplete="off"></div>`)}
            ${feld('lensType', 'Art', `<div class="hs-input auswahl"><select id="lensType">
                <option value="">Nicht festlegen</option>
                ${[['Prime', 'Festbrennweite'], ['Zoom', 'Zoom'], ['Macro', 'Makro']].map(([wert, text]) => `<option value="${wert}" ${existingLens && existingLens.type === wert ? 'selected' : ''}>${text}</option>`).join('')}
            </select></div>`)}
            ${feld('lensCharacter', 'Charakter', `<div class="hs-input"><input id="lensCharacter" type="text" value="${v('character')}" placeholder="z. B. weich, kontrastreich" autocomplete="off"></div>`)}
            <fieldset class="hs-feld">
                <legend class="feld-label">Kameras</legend>
                ${camerasData.length ? `<div class="haken-liste">${camerasData.map(camera => `
                    <label class="haken"><input type="checkbox" name="lensCamera" value="${escapeHtml(camera.id)}" ${selectedCameraIds.has(camera.id) ? 'checked' : ''}><span>${escapeHtml(getCameraLabel(camera))}</span></label>`).join('')}</div>`
                    : '<p class="hs-hilfe">Noch keine Kameras angelegt.</p>'}
            </fieldset>
            ${feld('lensNote', 'Notiz', `<textarea class="hs-textarea" id="lensNote" rows="3" placeholder="z. B. Filtergewinde 52 mm">${v('note')}</textarea>`)}
            ${existingLens ? '<div class="detail__ende"><button type="button" class="hs-btn hs-btn--leise loeschen" data-aktion="objektiv-loeschen">Objektiv löschen</button></div>' : ''}`;
        aktion.innerHTML = '<button type="submit" class="hs-btn hs-btn--haupt">Objektiv sichern</button>';
        einzeiligAnpassen(inhalt);
    }
}

function kameraMeta(camera) {
    const anzahl = getCameraLensIds(camera.id).map(getLensById).filter(Boolean).length;
    return [
        formatAnzeige(normalizeRollFormat(camera.format)) || camera.format,
        hatFundusAusruestung() && camera.status === 'nicht-mehr-da' ? 'Nicht mehr da' : '',
        anzahl ? (anzahl === 1 ? '1 Objektiv' : `${anzahl} Objektive`) : '',
        camera.note
    ].filter(Boolean).join(' · ');
}

/* Rechtliches im Blatt «Profil»: rechtlichesZeilen() in js/texte.js */

/* Kamera und Objektiv sichern: Logik wie bisher */
async function saveCameraFromForm(event, cameraId) {
    event?.preventDefault?.();
    if (!darfAusruestungPflegen()) return;
    const existingCamera = cameraId ? getCameraById(cameraId) : null;
    const name = $('cameraName').value.trim();
    if (!name) { fehlerZeigen('cameraName', 'Trag den Namen der Kamera ein.'); $('cameraName').focus(); return; }
    const format = normalizeRollFormat($('cameraFormat').value);
    const note = $('cameraNote').value.trim();
    const previousLensIds = cameraId ? getCameraLensIds(cameraId) : [];
    const selectedLensIds = Array.from(document.querySelectorAll('input[name="cameraLens"]:checked')).map(input => input.value);
    const camera = {
        id: cameraId || `camera_${Date.now()}`,
        name,
        format,
        note,
        createdAt: existingCamera ? existingCamera.createdAt : '',
        updatedAt: new Date().toISOString(),
        userEmail: userProfile.email,
        userName: userProfile.name || ''
    };

    if (cameraId) {
        camerasData = camerasData.map(item => item.id === cameraId ? camera : item);
        rollsData = rollsData.map(roll => roll.cameraId === cameraId ? { ...roll, camera: name, updatedAt: new Date().toISOString() } : roll);
        cacheRolls();
    } else {
        camera.createdAt = camera.updatedAt;
        camerasData.push(camera);
    }

    setCameraLensMappings(camera.id, selectedLensIds);
    saveCameras();
    cacheCameraLenses();
    profilZeigen('kameras');
    await syncCameraMutation('upsertCamera', camera);
    await syncLensMappingsForCamera(camera.id, previousLensIds, selectedLensIds);
}

async function deleteCamera(cameraId) {
    if (!darfAusruestungPflegen()) return;
    const camera = getCameraById(cameraId);
    if (!camera) return;
    const ja = await bestaetigen({titel: 'Kamera löschen?', text: `${getCameraLabel(camera)} wird gelöscht. Rollen behalten den Kameranamen.`, knopf: 'Kamera löschen'});
    if (!ja) return;

    camerasData = camerasData.filter(item => item.id !== cameraId);
    cameraLensesData = cameraLensesData.filter(mapping => mapping.cameraId !== cameraId);
    rollsData = rollsData.map(roll => roll.cameraId === cameraId ? { ...roll, cameraId: '' } : roll);
    saveCameras();
    cacheCameraLenses();
    cacheRolls();
    profilZeigen('kameras');
    await syncCameraMutation('deleteCamera', { id: cameraId });
}

async function saveLensFromForm(event, lensId) {
    event?.preventDefault?.();
    if (!darfAusruestungPflegen()) return;
    const existingLens = lensId ? getLensById(lensId) : null;
    if (!$('lensName').value.trim()) { fehlerZeigen('lensName', 'Trag den Namen des Objektivs ein.'); $('lensName').focus(); return; }
    const selectedCameraIds = Array.from(document.querySelectorAll('input[name="lensCamera"]:checked')).map(input => input.value);
    const lens = {
        id: lensId || `lens_${Date.now()}`,
        brand: $('lensBrand').value.trim(),
        name: $('lensName').value.trim(),
        mount: $('lensMount').value.trim(),
        focalLength: $('lensFocalLength').value.trim(),
        maxAperture: $('lensMaxAperture').value.trim(),
        type: $('lensType').value,
        character: $('lensCharacter').value.trim(),
        note: $('lensNote').value.trim(),
        createdAt: existingLens ? existingLens.createdAt : '',
        updatedAt: new Date().toISOString(),
        userEmail: userProfile.email,
        userName: userProfile.name || ''
    };

    if (lensId) {
        lensesData = lensesData.map(item => item.id === lensId ? lens : item);
    } else {
        lens.createdAt = lens.updatedAt;
        lensesData.push(lens);
    }

    setLensCameraMappings(lens.id, selectedCameraIds);
    saveLenses();
    profilZeigen('objektive');
    await syncLensMutation('upsertLens', lens, selectedCameraIds);
}

async function deleteLens(lensId) {
    if (!darfAusruestungPflegen()) return;
    const lens = getLensById(lensId);
    if (!lens) return;
    const ja = await bestaetigen({titel: 'Objektiv löschen?', text: `${getLensLabel(lens)} wird gelöscht.`, knopf: 'Objektiv löschen'});
    if (!ja) return;

    lensesData = lensesData.filter(item => item.id !== lensId);
    cameraLensesData = cameraLensesData.filter(mapping => mapping.lensId !== lensId);
    saveLenses();
    profilZeigen('objektive');
    await syncLensMutation('deleteLens', { id: lensId });
}

/* ============================== Zugriff anfragen ============================== */
function zugriffOeffnen() {
    const name = userProfile ? userProfile.name : '';
    const email = userProfile ? userProfile.email : '';
    const accessInfo = userProfile ? userProfile.accessInfo : '';
    $('blattZugriffTitel').textContent = hasUserProfile() ? 'Profil ändern' : 'Zugriff anfragen';
    $('zugriffSenden').textContent = hasUserProfile() ? 'Profil sichern' : 'Anfrage senden';
    $('zugriffInhalt').innerHTML = `
        <p class="blatt__hinweis">Name, E-Mail und eine kurze Info reichen. Ein Passwort gibt es nicht, der Zugriff wird von Hand freigegeben.</p>
        ${hasUserProfile() ? '' : `<p class="blatt__hinweis">${SCHON_FREIGEGEBEN}</p>`}
        ${feld('profileName', 'Name', `<div class="hs-input"><input id="profileName" type="text" value="${escapeHtml(name)}" placeholder="Dein Name" autocomplete="name"></div>`)}
        ${feld('profileEmail', 'E-Mail', `<div class="hs-input"><input id="profileEmail" type="email" value="${escapeHtml(email)}" placeholder="name@beispiel.ch" autocomplete="email" autocapitalize="off" spellcheck="false"></div>`)}
        ${feld('profileAccessInfo', 'Kurzinfo', `<textarea class="hs-textarea" id="profileAccessInfo" rows="3" placeholder="Wer bist du, und wofür möchtest du den Film Stock Guide nutzen?">${escapeHtml(accessInfo)}</textarea>`)}`;
    blattOeffnen('blattZugriff');
}

async function saveProfileFromForm(event) {
    event.preventDefault();
    const name = $('profileName').value.trim();
    const email = $('profileEmail').value.trim();
    const accessInfo = $('profileAccessInfo').value.trim();
    let ok = true;
    const pruefe = (id, gut, text) => { fehlerZeigen(id, gut ? '' : text); if (!gut && ok) { ok = false; $(id).focus(); } };
    pruefe('profileName', Boolean(name), 'Trag deinen Namen ein.');
    pruefe('profileEmail', $('profileEmail').checkValidity() && Boolean(email), 'Trag eine gültige E-Mail-Adresse ein, zum Beispiel name@beispiel.ch.');
    pruefe('profileAccessInfo', Boolean(accessInfo), 'Schreib kurz, wer du bist und wofür du den Film Stock Guide nutzt.');
    if (!ok) return;
    const previousStatus = userProfile && normalizeEmail(userProfile.email) === normalizeEmail(email)
        ? userProfile.accessStatus
        : '';
    saveUserProfile({ name, email, accessInfo, accessStatus: previousStatus || 'pending' });
    ausruestungProfil = null;
    $('zugriffSenden').disabled = true;
    await requestAccessFromSync();
    $('zugriffSenden').disabled = false;
    await navZurBasis();
    bereichZeigen('rollen');
    loadProfileEquipment();
    loadRolls();
}

/* ============================== Bedienung ============================== */
document.addEventListener('click', async event => {
    const el = event.target.closest('[data-aktion], [data-bereich], [data-film-id], [data-roll-id], [data-profil], [data-typ], [data-gruppe], [data-format], [data-status], [data-roll-status]');
    if (!el || el.disabled) return;
    if (el.dataset.aktion === 'nach-oben') { event.preventDefault(); window.scrollTo({top: 0, behavior: 'smooth'}); return; }
    if (el.matches('[data-bereich]')) return bereichWaehlen(el.dataset.bereich);
    if (el.matches('[data-typ]')) { filmFilter.typ = el.dataset.typ; executeSearch(); return; }
    if (el.matches('[data-gruppe]')) {
        const g = el.dataset.gruppe;
        filmFilter[g] = filmFilter[g] === el.dataset.wert ? '' : el.dataset.wert;
        executeSearch();
        return;
    }
    if (el.matches('[data-format]')) return formatWaehlen(el.dataset.format);
    if (el.matches('[data-status]')) {
        $('rollStatus').value = el.dataset.status;
        document.querySelectorAll('#rollStatusWahl button').forEach(b => b.setAttribute('aria-pressed', String(b === el)));
        return;
    }
    if (el.matches('[data-roll-status]')) return setRollStatusFilter(el.dataset.rollStatus);
    if (el.matches('[data-profil]')) return profilZeigen(el.dataset.profil, el.dataset.id || '');
    if (el.matches('.film-zeile')) return openModal(getFilmById(el.dataset.filmId));
    if (el.matches('.rollen-zeile')) return rolleOeffnen(el.dataset.rollId);
    switch (el.dataset.aktion) {
        case 'zurueck': return navZurueck();
        case 'blatt-schliessen': return blattSchliessen();
        case 'filter-zuruecksetzen': return blattFilterZuruecksetzen();
        case 'alles-zuruecksetzen': return resetFilters();
        case 'rollen-zuruecksetzen':
            $('rollSearchInput').value = '';
            rollSearchQuery = '';
            return setRollStatusFilter('all');
        case 'film-ansehen': return openModal(getFilmById(el.dataset.filmId));
        case 'rolle-loeschen': return rolleLoeschenFragen();
        case 'abgleichen': return syncAllData();
        case 'zugriff-anfragen': return zugriffOeffnen();
        case 'profil-aendern': await blattSchliessen(); return zugriffOeffnen();
        case 'ordnername-aendern': ordnernameAufklappen(); $('rollName').focus(); return;
        case 'kamera-loeschen': return deleteCamera(profilBearbeitetId);
        case 'objektiv-loeschen': return deleteLens(profilBearbeitetId);
    }
});

$('searchInput').addEventListener('input', executeSearch);
$('filterKnopf').addEventListener('click', () => { executeSearch(); blattOeffnen('blattFilter'); });
$('filterZeigen').addEventListener('click', () => blattSchliessen());
$('rollSearchInput').addEventListener('input', e => setRollSearchQuery(e.target.value));
$('rollSortSelect').addEventListener('change', e => setRollSortMode(e.target.value));
$('rolleAnlegenKnopf').addEventListener('click', openEmptyRollForm);
$('rolleAnlegenKopf').addEventListener('click', openEmptyRollForm);
$('profilKnopf').addEventListener('click', profilOeffnen);
$('filmRolleAnlegen').addEventListener('click', e => openRollForm(e.currentTarget.dataset.filmId));
$('rolleBearbeitenKnopf').addEventListener('click', () => {
    const roll = rollsData.find(r => r.id === offeneRolleId);
    if (roll) openRollForm(rolleFilm(roll)?.id || roll.filmId, roll.id);
});
$('rolleStatusKnopf').addEventListener('click', statusWeiterschalten);
$('rollForm').addEventListener('submit', saveRollFromForm);
$('rollForm').addEventListener('change', e => {
    if (e.target.id === 'rollFilmSelect') handleRollFilmChoiceChange();
    if (e.target.id === 'rollCameraSelect') handleRollCameraChoiceChange();
    if (e.target.id === 'rollLoadedAt') { syncRollNameDefault(); ordnerZeileAktualisieren(); fehlerZeigen('rollLoadedAt', ''); }
});
$('rollForm').addEventListener('input', e => {
    if (e.target.id === 'rollFilmName' || e.target.id === 'rollCamera') { syncRollNameDefault(); ordnerZeileAktualisieren(); fehlerZeigen(e.target.id, ''); }
    if (e.target.id === 'rollName') { rollNameWasEdited = true; ordnerZeileAktualisieren(); fehlerZeigen('rollName', ''); }
});
$('profilForm').addEventListener('submit', e => {
    if (profilAnsicht === 'kamera') return saveCameraFromForm(e, profilBearbeitetId);
    if (profilAnsicht === 'objektiv') return saveLensFromForm(e, profilBearbeitetId);
    if (profilAnsicht === 'ordner') return scanOrdnerAktion(e);
    e.preventDefault();
});
$('zugriffForm').addEventListener('submit', saveProfileFromForm);

/* ============================== Start ============================== */
async function loadFilms() {
    prepareData();
    try {
        const response = await fetch('data/films.json', {cache: 'no-store'});
        if (!response.ok) throw new Error(`Filmdaten HTTP ${response.status}`);
        const {films} = await response.json();
        filmsData = films.map(mapFundusFilm);
        if (filmsData.length) prepareData();
        else {
            $('grid').innerHTML = '<li class="leer"><p>Noch keine Filme vorhanden.</p></li>';
            renderRolls();
        }
    } catch (error) {
        console.error("Fehler beim Laden der Filmdaten:", error);
        $('grid').innerHTML = '<li class="leer"><p><b>Die Filme konnten nicht geladen werden.</b> Prüfe die Verbindung und lade die Seite neu.</p></li>';
    }
}

history.replaceState({fsgTiefe: 0}, '');
let gemerkterBereich = 'filme';
try { gemerkterBereich = localStorage.getItem(BEREICH_KEY) === 'rollen' ? 'rollen' : 'filme'; } catch { /* ohne Speicher */ }
loadUserProfile();
bereichZeigen(gemerkterBereich);
if (hasUserProfile() && !hasApprovedAccess()) {
    fetchAccessStatusFromSync({ silent: true });
}
loadProfileEquipment();
loadRolls();
loadFilms();
