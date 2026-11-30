import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';

const standardQuelle = '/Volumes/Interne SSD/Bildsammlung';
const ziel = fs.realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const katalog = 'katalog/ausruestung.json';
const filmBilder = 'img/filme';
const ausruestungsBilder = 'img/ausruestung';
const filmtypen = new Map([
  ['Farbnegativ', 'Color Negative'],
  ['Schwarzweiss', 'B&W'],
  ['Dia', 'Slide']
]);
const felder = {
  marke: 'brand',
  name: 'name',
  iso: 'iso_box',
  prozess: 'process',
  formate: 'formats',
  kurzbeschreibung: 'short_description',
  look: 'look_description',
  einsatz: 'use_cases',
  korn: 'grain',
  saettigung: 'saturation',
  farbton: 'tone',
  kontrast: 'contrast',
  belichtungsspielraum: 'exposure_latitude',
  belichtung_hinweis: 'exposure_note',
  tipp_belichtung: 'tip_exposure',
  tipp_entwicklung: 'tip_development',
  tipp_scan: 'tip_scan',
  preisstufe: 'price_level'
};

function gesicherterStand(quelle) {
  const git = (...args) => execFileSync('git', ['--no-optional-locks', ...args], {
    cwd: quelle, encoding: 'utf8'
  }).trim();
  if (fs.realpathSync(git('rev-parse', '--show-toplevel')) !== quelle) {
    throw Error('Wähle den Projektordner der Bildsammlung als Quelle.');
  }
  if (git('status', '--porcelain', '--untracked-files=all', '--', katalog, 'ausruestung/')) {
    throw Error('In Fundus gibt es ungesicherte Änderungen. Zuerst ‹Stand sichern›.');
  }
  return git('rev-parse', 'HEAD');
}

function lesen(root, rel) {
  const datei = path.join(root, rel);
  if (!fs.lstatSync(datei, {throwIfNoEntry: false})) return null;
  if (fs.realpathSync(datei) !== datei || !fs.lstatSync(datei).isFile()) {
    throw Error('Erwartet wird eine reguläre Datei in der Sammlung: ' + rel);
  }
  return fs.readFileSync(datei);
}

function schreiben(rel, inhalt) {
  const datei = path.join(ziel, rel);
  const ordner = path.dirname(datei);
  fs.mkdirSync(ordner, {recursive: true});
  if (fs.realpathSync(ordner) !== ordner) throw Error('Ungültiger Zielordner: ' + ordner);
  const temp = datei + '.' + randomUUID() + '.tmp';
  try {
    fs.writeFileSync(temp, inhalt, {flag: 'wx'});
    fs.renameSync(temp, datei);
  } finally {
    fs.rmSync(temp, {force: true});
  }
}

function bildUebernehmen(e, id, quelle, bildOrdner, bilder) {
  if (typeof e.bild !== 'string' || !/^ausruestung\/[a-z0-9-]+\.(jpg|jpeg|png)$/.test(e.bild)) {
    throw Error('Ungültiger Bildpfad bei ' + id + '.');
  }
  const bytes = lesen(quelle, e.bild);
  if (!bytes?.length) throw Error('Das Bild von ' + id + ' fehlt.');
  const image = bildOrdner + '/' + id + path.extname(e.bild);
  bilder.set(image, bytes);
  return image;
}

function filmeLesen(eintraege, quelle, bilder) {
  const ids = new Set();
  return eintraege.filter(e => e.art === 'film' && e.im_filmguide === true).map(e => {
    const id = e.filmguide_id;
    if (typeof id !== 'string' || !/^[a-z0-9]+(?:[_-][a-z0-9]+)*$/.test(id) || ids.has(id)) {
      throw Error('Fehlende, ungültige oder doppelte FilmGuide-ID bei ' + e.kennung + '.');
    }
    ids.add(id);
    const typ = filmtypen.get(e.filmtyp);
    if (e.filmtyp != null && !typ) throw Error('Unbekannter Filmtyp bei ' + id + '.');
    const image = bildUebernehmen(e, id, quelle, filmBilder, bilder);
    return {
      id,
      ...Object.fromEntries(Object.entries(felder).filter(([von]) => e[von] != null).map(([von, nach]) => [nach, e[von]])),
      film_type: typ ?? null,
      image
    };
  }).sort((a, b) => a.brand.localeCompare(b.brand, 'de-CH') ||
    a.name.localeCompare(b.name, 'de-CH') || a.id.localeCompare(b.id, 'de-CH'));
}

function ausruestungLesen(eintraege, quelle, bilder) {
  const kameraEintraege = eintraege.filter(e => e.art === 'kamera' && e.typ === 'analog');
  const ids = new Set();
  const felder = ['marke', 'name', 'format', 'status', 'notiz'];
  function ausruestung(e) {
    const id = e.kennung;
    if (typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || ids.has(id)) {
      throw Error('Fehlende, ungültige oder doppelte Ausrüstungskennung.');
    }
    ids.add(id);
    const anzeige = e.marke === e.name ? e.name : e.marke + ' ' + e.name;
    return {
      id, anzeige,
      ...Object.fromEntries(felder.filter(feld => e[feld] != null).map(feld => [feld, e[feld]])),
      ...(e.bild ? {image: bildUebernehmen(e, id, quelle, ausruestungsBilder, bilder)} : {})
    };
  }
  return {kameras: kameraEintraege.map(ausruestung)};
}

function datum(commit, bisher) {
  if (bisher) {
    try {
      const alt = JSON.parse(bisher);
      if (alt?.fundus_commit === commit && /^\d{4}-\d{2}-\d{2}$/.test(alt.abgeholt_am)) return alt.abgeholt_am;
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
    }
  }
  return new Date().toLocaleDateString('sv-SE', {timeZone: 'Europe/Zurich'});
}

function ueberzaehligeBilder(bildOrdner, bilder) {
  const ordner = path.join(ziel, bildOrdner);
  const stat = fs.lstatSync(ordner, {throwIfNoEntry: false});
  if (!stat) return [];
  if (!stat.isDirectory() || fs.realpathSync(ordner) !== ordner) {
    throw Error('Ungültiger Zielordner: ' + bildOrdner);
  }
  const extra = fs.readdirSync(ordner, {withFileTypes: true})
    .filter(e => !bilder.has(bildOrdner + '/' + e.name));
  if (extra.some(e => !e.isFile())) throw Error('Prüfe die unerwarteten Einträge in ' + bildOrdner + '.');
  return extra.map(e => bildOrdner + '/' + e.name);
}

function abholen(quelle, check) {
  const commit = gesicherterStand(quelle);
  const bilder = new Map();
  const {eintraege} = JSON.parse(lesen(quelle, katalog));
  const films = filmeLesen(eintraege, quelle, bilder);
  const ausruestung = ausruestungLesen(eintraege, quelle, bilder);
  const jsonAenderungen = [];
  for (const [rel, inhalt] of [['data/films.json', {films}], ['data/ausruestung.json', ausruestung]]) {
    const vorher = lesen(ziel, rel);
    const kopie = Buffer.from(JSON.stringify({fundus_commit: commit, abgeholt_am: datum(commit, vorher), ...inhalt}, null, 2) + '\n');
    if (!vorher?.equals(kopie)) jsonAenderungen.push([rel, kopie]);
  }
  const ueberzaehlig = [filmBilder, ausruestungsBilder].flatMap(ordner => ueberzaehligeBilder(ordner, bilder));
  const neu = [...bilder].filter(([rel, bytes]) => !lesen(ziel, rel)?.equals(bytes));
  if (gesicherterStand(quelle) !== commit) throw Error('Der Fundus-Stand hat sich während der Abholung geändert.');
  const abweichungen = [...[...neu, ...jsonAenderungen].map(([rel]) => rel), ...ueberzaehlig];
  if (check && abweichungen.length) {
    throw Error('Die Kopie weicht von Fundus ab: ' + abweichungen.join(', ') + '. Führe npm run filme aus.');
  }
  if (!check) {
    for (const [rel, bytes] of neu) schreiben(rel, bytes);
    for (const [rel, bytes] of jsonAenderungen) schreiben(rel, bytes);
    for (const rel of ueberzaehlig) fs.unlinkSync(path.join(ziel, rel));
  }
  console.log(films.length + ' Filme, ' + ausruestung.kameras.length + ' Kameras aus Fundus ' + commit.slice(0, 7) + ' · ' +
    (abweichungen.length ? abweichungen.length + (abweichungen.length === 1 ? ' Datei aktualisiert.' : ' Dateien aktualisiert.') : 'Kopie entspricht Fundus.'));
}

try {
  const {values} = parseArgs({options: {quelle: {type: 'string'}, check: {type: 'boolean'}}});
  abholen(fs.realpathSync(values.quelle ?? standardQuelle), values.check);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
