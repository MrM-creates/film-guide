/* Treiber für den Film Stock Guide nach dem Hausstil-Umbau (Stufe 3 und 4).
   Bedient die Oberfläche wie am iPhone: Leiste, Seiten, Blätter. Liefert dieselben Ergebnisse
   wie tests/treiber-alt.mjs für die Referenz. */

export const name = 'Film Stock Guide (Hausstil)';

const GRUPPE = {format: 'format', korn: 'korn', saettigung: 'saettigung', spielraum: 'spielraum', preis: 'preis'};

export async function start(seite, url) {
  await seite.goto(url);
  await seite.waitForFunction(() => document.querySelectorAll('#grid .film-zeile').length > 0);
}

/* zurück zur Liste des Bereichs, alle Seiten und Blätter zu */
async function zurBasis(seite) {
  await seite.evaluate(() => navZurBasis());
  await seite.waitForFunction(() => stapel.length === 0 && !document.querySelector('dialog[open]'));
}

async function zuBereich(seite, name) {
  await zurBasis(seite);
  const knopf = seite.locator(`button[data-bereich="${name}"]:visible`).first();
  if (await knopf.getAttribute('aria-current') !== 'page') await knopf.click();
}

/* breite Anordnung (iPad, Mac): Detail steht neben der Liste */
const breit = seite => seite.evaluate(() => istBreit());

export async function filmeFiltern(seite, fall) {
  await zuBereich(seite, 'filme');
  /* Ausgangslage: keine Suche, kein Filter */
  if (await seite.locator('[data-aktion="filter-zuruecksetzen"]:visible').count()) await seite.click('#filterZeile [data-aktion="filter-zuruecksetzen"]');
  await seite.click('#filmtypSegment [data-typ=""]');
  await seite.fill('#searchInput', fall.suche || '');
  if (fall.typ) await seite.click(`#filmtypSegment [data-typ="${fall.typ}"]`);
  const blatt = Object.keys(GRUPPE).filter(k => fall[k]);
  if (blatt.length) {
    await seite.click('#filterKnopf');
    for (const k of blatt) await seite.click(`#filterGruppen [data-gruppe="${GRUPPE[k]}"][data-wert="${fall[k]}"]`);
    await seite.click('#filterZeigen');
    await seite.waitForFunction(() => !document.querySelector('dialog[open]'));
  }
  const treffer = await seite.$$eval('#grid .film-zeile .zeile__titel', t => t.map(x => x.textContent.trim()));
  if (blatt.length) await seite.click('#filterZeile [data-aktion="filter-zuruecksetzen"]');
  return treffer;
}

export async function filmDetailText(seite, filmId) {
  await zuBereich(seite, 'filme');
  await seite.fill('#searchInput', '');
  await seite.click('#filmtypSegment [data-typ=""]');
  await seite.click(`.film-zeile[data-film-id="${filmId}"]`);
  const text = await seite.locator('#filmInhalt').innerText();
  if (await breit(seite)) return text;
  await seite.click('#seiteFilm [data-aktion="zurueck"]');
  await seite.waitForFunction(() => document.querySelector('#seiteFilm').hidden);
  return text;
}

async function formularAusfuellen(seite, w) {
  if (w.film) await seite.selectOption('#rollFilmSelect', w.film);
  if (w.andererFilm !== undefined) {
    await seite.selectOption('#rollFilmSelect', '__custom__');
    await seite.fill('#rollFilmName', w.andererFilm);
  }
  if (w.kamera) await seite.selectOption('#rollCameraSelect', w.kamera);
  if (w.andereKamera !== undefined) {
    await seite.selectOption('#rollCameraSelect', '__custom__');
    await seite.fill('#rollCamera', w.andereKamera);
  }
  if (w.format) await seite.click(`#rollFormatWahl [data-format="${w.format}"]`);
  if (w.iso !== undefined) await seite.fill('#rollRatedIso', w.iso);
  if (w.datum) await seite.fill('#rollLoadedAt', w.datum);
  if (w.notiz !== undefined) await seite.fill('#rollNote', w.notiz);
  if (w.ordnername !== undefined) {
    await seite.click('[data-aktion="ordnername-aendern"]');
    await seite.fill('#rollName', w.ordnername);
  }
  if (w.status) await seite.click(`#rollStatusWahl [data-status="${w.status}"]`);
}

async function formularSenden(seite) {
  await seite.click('#rolleSichern');
  await seite.waitForFunction(() => !document.querySelector('#blattRolle').open);
}

async function neueRolleOeffnen(seite, ausFilm) {
  if (ausFilm) {
    await zuBereich(seite, 'filme');
    await seite.fill('#searchInput', '');
    await seite.click('#filmtypSegment [data-typ=""]');
    await seite.click(`.film-zeile[data-film-id="${ausFilm}"]`);
    await seite.click('#filmRolleAnlegen');
  } else {
    await zuBereich(seite, 'rollen');
    await seite.click('#rolleAnlegenKnopf:visible, #rolleAnlegenKopf:visible');
  }
  await seite.waitForSelector('#blattRolle[open] #rollFilmSelect');
}

export async function rolleAnlegen(seite, w) {
  await neueRolleOeffnen(seite, w.ausFilm);
  await formularAusfuellen(seite, w);
  await formularSenden(seite);
}

async function rolleOeffnen(seite, rollId) {
  await zuBereich(seite, 'rollen');
  await seite.fill('#rollSearchInput', '');
  await seite.click('#statusSegment [data-roll-status="all"]');
  await seite.click(`.rollen-zeile[data-roll-id="${rollId}"]`);
  await seite.waitForSelector('#seiteRolle:not([hidden])');
}

export async function rolleBearbeiten(seite, rollId, w) {
  await rolleOeffnen(seite, rollId);
  await seite.click('#rolleBearbeitenKnopf');
  await seite.waitForSelector('#blattRolle[open] #rollFilmSelect');
  await formularAusfuellen(seite, w);
  await formularSenden(seite);
}

export async function statusWeiter(seite, rollId) {
  await rolleOeffnen(seite, rollId);
  await seite.click('#rolleStatusKnopf');
}

export async function rolleLoeschen(seite, rollId) {
  await rolleOeffnen(seite, rollId);
  await seite.click('#rolleInhalt [data-aktion="rolle-loeschen"]');
  await seite.click('#bestaetigenKnopf');
}

export async function abgleichen(seite) {
  await zuBereich(seite, 'rollen');
  const hinweis = seite.locator('#abgleichHinweis:not([hidden]) [data-aktion="abgleichen"]');
  if (await hinweis.count()) { await hinweis.click(); return; }
  await seite.click('#profilKnopf');
  await seite.click('#profilInhalt [data-aktion="abgleichen"]');
}

export async function kameraOptionen(seite, rollId) {
  if (rollId) {
    await rolleOeffnen(seite, rollId);
    await seite.click('#rolleBearbeitenKnopf');
    await seite.waitForSelector('#blattRolle[open] #rollFilmSelect');
  } else await neueRolleOeffnen(seite, null);
  /* Die freie Eingabe heisst neu «Andere Kamera» (Begriffe, Stufe 2) */
  const optionen = await seite.$$eval('#rollCameraSelect option', os => os.map(o => ({wert: o.value, text: o.value === '__custom__' && o.textContent.trim() === 'Andere Kamera' ? 'Andere Kamera eintragen' : o.textContent.trim(), gewaehlt: o.selected})));
  await zurBasis(seite);
  return optionen;
}

export async function formatOptionen(seite, filmId) {
  await neueRolleOeffnen(seite, filmId);
  const optionen = await seite.$$eval('#rollFormatWahl [data-format]', bs => bs.map(b => b.dataset.format));
  await zurBasis(seite);
  return optionen;
}

async function profilAnsicht(seite, ziel) {
  await zuBereich(seite, 'rollen');
  await seite.click('#profilKnopf');
  await seite.click(`#profilInhalt [data-profil="${ziel}"]`);
}

async function haken(seite, name, ids) {
  for (const box of await seite.$$(`input[name="${name}"]`)) {
    const soll = ids.includes(await box.getAttribute('value'));
    if ((await box.isChecked()) !== soll) await box.click();
  }
}

async function kameraFormular(seite, w) {
  if (w.name !== undefined) await seite.fill('#cameraName', w.name);
  if (w.format !== undefined) await seite.selectOption('#cameraFormat', w.format);
  if (w.notiz !== undefined) await seite.fill('#cameraNote', w.notiz);
  if (w.objektive) await haken(seite, 'cameraLens', w.objektive);
  await seite.click('#profilAktion button[type=submit]');
}

export async function kameraAnlegen(seite, w) {
  await profilAnsicht(seite, 'kameras');
  await seite.click('#profilKopf [data-profil="kamera"]');
  await kameraFormular(seite, w);
}

export async function kameraBearbeiten(seite, id, w) {
  await profilAnsicht(seite, 'kameras');
  await seite.click(`#profilInhalt [data-profil="kamera"][data-id="${id}"]`);
  await kameraFormular(seite, w);
}

export async function kameraLoeschen(seite, id) {
  await profilAnsicht(seite, 'kameras');
  await seite.click(`#profilInhalt [data-profil="kamera"][data-id="${id}"]`);
  await seite.click('#profilInhalt [data-aktion="kamera-loeschen"]');
  await seite.click('#bestaetigenKnopf');
}

async function objektivFormular(seite, w) {
  const felder = {marke: '#lensBrand', name: '#lensName', anschluss: '#lensMount', brennweite: '#lensFocalLength', lichtstaerke: '#lensMaxAperture', charakter: '#lensCharacter', notiz: '#lensNote'};
  for (const [k, sel] of Object.entries(felder)) if (w[k] !== undefined) await seite.fill(sel, w[k]);
  if (w.typ !== undefined) await seite.selectOption('#lensType', w.typ);
  if (w.kameras) await haken(seite, 'lensCamera', w.kameras);
  await seite.click('#profilAktion button[type=submit]');
}

export async function objektivAnlegen(seite, w) {
  await profilAnsicht(seite, 'objektive');
  await seite.click('#profilKopf [data-profil="objektiv"]');
  await objektivFormular(seite, w);
}

export async function objektivBearbeiten(seite, id, w) {
  await profilAnsicht(seite, 'objektive');
  await seite.click(`#profilInhalt [data-profil="objektiv"][data-id="${id}"]`);
  await objektivFormular(seite, w);
}

export async function objektivLoeschen(seite, id) {
  await profilAnsicht(seite, 'objektive');
  await seite.click(`#profilInhalt [data-profil="objektiv"][data-id="${id}"]`);
  await seite.click('#profilInhalt [data-aktion="objektiv-loeschen"]');
  await seite.click('#bestaetigenKnopf');
}

export async function zugriffAnfragen(seite, w) {
  await zuBereich(seite, 'rollen');
  await seite.click('#rollsGrid [data-aktion="zugriff-anfragen"]');
  await seite.fill('#profileName', w.name);
  await seite.fill('#profileEmail', w.email);
  await seite.fill('#profileAccessInfo', w.info);
  await seite.click('#zugriffSenden');
}

export async function rollenListe(seite, {status = 'all', sortierung = 'status', suche = ''} = {}) {
  await zuBereich(seite, 'rollen');
  await seite.click(`#statusSegment [data-roll-status="${status}"]`);
  await seite.selectOption('#rollSortSelect', sortierung);
  await seite.fill('#rollSearchInput', suche);
  return seite.$$eval('#rollsGrid .rollen-zeile', z => z.map(x => x.dataset.rollId));
}
