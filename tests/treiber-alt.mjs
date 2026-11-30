/* Treiber für die Oberfläche des FilmGuide wie auf main 7e8cd5b (vor dem Umbau).
   Er bedient die alte Oberfläche so, wie sie es zulässt, und liefert die Ergebnisse,
   die der Funktionsvergleich als Referenz festhält. */

export const name = 'alt (main 7e8cd5b)';

const TYP_CHIP = {'Color Negative': 'Farbnegativ', 'B&W': 'Schwarzweiss', 'Slide': 'Diafilm'};
const SPEC_KEY = {korn: 'grain', saettigung: 'saturation', spielraum: 'exposure', preis: 'budget'};

export async function start(seite, url) {
  await seite.goto(url);
  await seite.waitForFunction(() => document.querySelectorAll('#grid .card').length > 0);
}

async function schliesseModal(seite) {
  await seite.evaluate(() => closeModal(null));
}

async function einzelFilter(seite, suche, art, wert) {
  await seite.evaluate(() => resetFilters());
  await seite.fill('#searchInput', suche || '');
  if (art === 'typ') await seite.locator('.filter-row button.chip', {hasText: new RegExp(`^${TYP_CHIP[wert]}$`)}).click();
  if (art === 'format') await seite.locator('#formatFilterChips button', {hasText: new RegExp(`^${wert}$`)}).click();
  if (SPEC_KEY[art]) {
    await seite.evaluate(([w, k]) => {
      const b = [...document.querySelectorAll('button.chip')].find(x => (x.getAttribute('onclick') || '') === `setFilter('${w}', this, 'spec', '${k}')`);
      b.click();
    }, [wert, SPEC_KEY[art]]);
  }
  return seite.evaluate(() => [...document.querySelectorAll('#grid .card')].map(c =>
    `${c.querySelector('.card-brand').textContent.trim()} ${c.querySelector('.card-name').childNodes[0].textContent.trim()}`));
}

/* Heute gilt immer nur ein Filter. Eine Kombination ist die Schnittmenge der Einzeltreffer
   (gleiche Suche), in der Reihenfolge der Liste. */
export async function filmeFiltern(seite, fall) {
  const teile = ['typ', 'format', 'korn', 'saettigung', 'spielraum', 'preis'].filter(k => fall[k]);
  if (!teile.length) return einzelFilter(seite, fall.suche, null, null);
  let ergebnis = null;
  for (const art of teile) {
    const treffer = await einzelFilter(seite, fall.suche, art, fall[art]);
    ergebnis = ergebnis ? ergebnis.filter(x => treffer.includes(x)) : treffer;
  }
  return ergebnis;
}

export async function filmDetailText(seite, filmId) {
  await seite.evaluate(id => openModal(getFilmById(id)), filmId);
  const text = await seite.locator('.modal-content').innerText();
  await schliesseModal(seite);
  return text;
}

async function zuRollen(seite) {
  await schliesseModal(seite);
  await seite.click('#rollsNavBtn');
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
  if (w.format) await seite.selectOption('#rollFormat', w.format);
  if (w.iso !== undefined) await seite.fill('#rollRatedIso', w.iso);
  if (w.datum) await seite.fill('#rollLoadedAt', w.datum);
  if (w.notiz !== undefined) await seite.fill('#rollNote', w.notiz);
  if (w.ordnername !== undefined) await seite.fill('#rollName', w.ordnername);
  if (w.status) await seite.selectOption('#rollStatus', w.status);
}

async function formularSenden(seite) {
  await seite.click('.modal-content form button[type=submit]');
}

async function neueRolleOeffnen(seite, ausFilm) {
  if (ausFilm) {
    await seite.evaluate(id => openModal(getFilmById(id)), ausFilm);
    await seite.locator('.modal-content button.primary-btn', {hasText: 'Rolle anlegen'}).click();
  } else {
    await zuRollen(seite);
    await seite.locator('.rolls-tools .primary-btn', {hasText: 'Rolle anlegen'}).click();
  }
  await seite.waitForSelector('#rollFilmSelect');
}

export async function rolleAnlegen(seite, w) {
  await neueRolleOeffnen(seite, w.ausFilm);
  await formularAusfuellen(seite, w);
  await formularSenden(seite);
}

async function bearbeitenOeffnen(seite, rollId) {
  await zuRollen(seite);
  await seite.evaluate(id => {
    const r = rollsData.find(x => x.id === id);
    const film = getFilmById(r.filmId) || getFilmByName(r.filmName);
    openRollForm(film ? film.id : r.filmId, r.id);
  }, rollId);
  await seite.waitForSelector('#rollFilmSelect');
}

export async function rolleBearbeiten(seite, rollId, w) {
  await bearbeitenOeffnen(seite, rollId);
  await formularAusfuellen(seite, w);
  await formularSenden(seite);
}

const NAECHSTER = {'In Kamera': 'Belichtet', 'Belichtet': 'Entwickelt'};
export async function statusWeiter(seite, rollId) {
  const status = await seite.evaluate(id => rollsData.find(x => x.id === id).status || 'In Kamera', rollId);
  await rolleBearbeiten(seite, rollId, {status: NAECHSTER[status]});
}

export async function rolleLoeschen(seite, rollId) {
  await zuRollen(seite);
  seite.once('dialog', d => d.accept());
  await seite.evaluate(id => deleteRoll(id), rollId);
}

export async function abgleichen(seite) {
  await zuRollen(seite);
  await seite.locator('.rolls-tools button', {hasText: 'Sync'}).click();
}

export async function kameraOptionen(seite, rollId) {
  if (rollId) await bearbeitenOeffnen(seite, rollId);
  else await neueRolleOeffnen(seite, null);
  const optionen = await seite.$$eval('#rollCameraSelect option', os => os.map(o => ({wert: o.value, text: o.textContent.trim(), gewaehlt: o.selected})));
  await schliesseModal(seite);
  return optionen;
}

export async function formatOptionen(seite, filmId) {
  await neueRolleOeffnen(seite, filmId);
  const optionen = await seite.$$eval('#rollFormat option', os => os.map(o => o.value).filter(Boolean));
  await schliesseModal(seite);
  return optionen;
}

async function kameraFormular(seite, w) {
  if (w.name !== undefined) await seite.fill('#cameraName', w.name);
  if (w.format !== undefined) await seite.selectOption('#cameraFormat', w.format);
  if (w.notiz !== undefined) await seite.fill('#cameraNote', w.notiz);
  if (w.objektive) {
    for (const box of await seite.$$('input[name="cameraLens"]')) {
      const soll = w.objektive.includes(await box.getAttribute('value'));
      if ((await box.isChecked()) !== soll) await box.click();
    }
  }
  await formularSenden(seite);
}

export async function kameraAnlegen(seite, w) {
  await zuRollen(seite);
  await seite.evaluate(() => openCamerasForm());
  await seite.locator('.modal-content button.primary-btn', {hasText: 'Kamera anlegen'}).click();
  await kameraFormular(seite, w);
}

export async function kameraBearbeiten(seite, id, w) {
  await zuRollen(seite);
  await seite.evaluate(id => { openCamerasForm(); openCameraForm(id); }, id);
  await kameraFormular(seite, w);
}

export async function kameraLoeschen(seite, id) {
  await zuRollen(seite);
  await seite.evaluate(() => openCamerasForm());
  seite.once('dialog', d => d.accept());
  await seite.evaluate(id => deleteCamera(id), id);
}

async function objektivFormular(seite, w) {
  const felder = {marke: '#lensBrand', name: '#lensName', anschluss: '#lensMount', brennweite: '#lensFocalLength', lichtstaerke: '#lensMaxAperture', charakter: '#lensCharacter', notiz: '#lensNote'};
  for (const [k, sel] of Object.entries(felder)) if (w[k] !== undefined) await seite.fill(sel, w[k]);
  if (w.typ !== undefined) await seite.selectOption('#lensType', w.typ);
  if (w.kameras) {
    for (const box of await seite.$$('input[name="lensCamera"]')) {
      const soll = w.kameras.includes(await box.getAttribute('value'));
      if ((await box.isChecked()) !== soll) await box.click();
    }
  }
  await formularSenden(seite);
}

export async function objektivAnlegen(seite, w) {
  await zuRollen(seite);
  await seite.evaluate(() => openLensesForm());
  await seite.locator('.modal-content button.primary-btn', {hasText: 'Objektiv anlegen'}).click();
  await objektivFormular(seite, w);
}

export async function objektivBearbeiten(seite, id, w) {
  await zuRollen(seite);
  await seite.evaluate(id => { openLensesForm(); openLensForm(id); }, id);
  await objektivFormular(seite, w);
}

export async function objektivLoeschen(seite, id) {
  await zuRollen(seite);
  await seite.evaluate(() => openLensesForm());
  seite.once('dialog', d => d.accept());
  await seite.evaluate(id => deleteLens(id), id);
}

export async function zugriffAnfragen(seite, w) {
  await zuRollen(seite);
  await seite.locator('#rollsGrid button.primary-btn', {hasText: 'Profil anlegen'}).click();
  await seite.fill('#profileName', w.name);
  await seite.fill('#profileEmail', w.email);
  await seite.fill('#profileAccessInfo', w.info);
  await formularSenden(seite);
}

/* Reihenfolge der Rollen in der Liste für Status, Sortierung und Suche */
export async function rollenListe(seite, {status = 'all', sortierung = 'status', suche = ''} = {}) {
  await zuRollen(seite);
  await seite.click(`.roll-filter-btn[data-roll-status="${status}"]`);
  await seite.selectOption('#rollSortSelect', sortierung);
  await seite.fill('#rollSearchInput', suche);
  return seite.$$eval('#rollsGrid .roll-card', karten => karten.map(k => {
    const m = (k.querySelector('.danger-btn')?.getAttribute('onclick') || '').match(/deleteRoll\('([^']+)'\)/);
    return m ? m[1] : '?';
  }));
}
