/* Gestaltungsprüfung am iPhone (Hausstil, pruefung/GESTALTUNG.md und handy-pruefung.js).
   Nimmt jeden Bildschirm und jedes Blatt bei 375, 390 und 430 px auf (Touch, nachgebildete Aussparungen),
   misst die Handy-Regeln 1–12 und die sicheren Ränder und zeichnet alle fremden Anfragen auf.
   Aufruf: node tests/gestaltung.mjs [ausgabeordner]   (Standard docs/hausstil-pruefung/<datum>)
   Ergebnis: messung.json, MESSUNG.md und bilder/ im Ausgabeordner. Endet mit Code 1 bei «nicht bestanden». */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {ladePlaywright, starteServer, neueSeite, warteRuhe, AppsScriptAttrappe, GAST_ADRESSE, NUTZER_ADRESSE, wurzel} from './hilfen.mjs';
import {GAST_DATEN, NUTZER_DATEN, profil} from './testdaten.mjs';

const heute = new Date().toLocaleDateString('sv-SE', {timeZone: 'Europe/Zurich'});
const ausArg = process.argv.slice(2).find(a => !a.startsWith('--'));
const aus = path.resolve(ausArg || path.join(wurzel, 'docs/hausstil-pruefung', heute));
fs.mkdirSync(path.join(aus, 'bilder'), {recursive: true});
const pruefSkript = path.join(os.homedir(), '.claude/skills/hausstil/pruefung/handy-pruefung.js');

const BREIT = process.argv.includes('--breit');
const GERAETE = BREIT ? [
  {name: 'ipad', breite: 768, hoehe: 1024, ins: {top: 24, bottom: 20}, mobil: false},
  {name: 'ipad-quer', breite: 1024, hoehe: 768, ins: {top: 24, bottom: 20}, mobil: false},
  {name: 'mac', breite: 1280, hoehe: 800, ins: {}, mobil: false},
  {name: 'mac-gross', breite: 1440, hoehe: 900, ins: {}, mobil: false}
] : [
  {name: '375', breite: 375, hoehe: 812, ins: {top: 50, bottom: 34}},
  {name: '390', breite: 390, hoehe: 844, ins: {top: 47, bottom: 34}},
  {name: '430', breite: 430, hoehe: 932, ins: {top: 59, bottom: 34}}
];

const gastLS = {filmGuideUserProfile_v1: profil(GAST_ADRESSE, 'Testgast', 'approved')};
const nutzerLS = {filmGuideUserProfile_v1: profil(NUTZER_ADRESSE, 'Testnutzer', 'approved')};
const blattAktion = 'dialog[open] .blatt__aktion .hs-btn--haupt';

async function zuRollen(s) { await s.locator('button[data-bereich="rollen"]:visible').first().click(); }
async function film(s, id) { await s.click(`.film-zeile[data-film-id="${id}"]`); }
async function rolle(s, id) { await zuRollen(s); await s.click(`.rollen-zeile[data-roll-id="${id}"]`); }
async function profilBlatt(s) { await zuRollen(s); await s.click('#profilKnopf'); }

/* Zustände: name, Profil (gast, nutzer, ohne, wartet, abgelehnt), Hauptaktion, Schritte */
const ZUSTAENDE = [
  {name: 'filme', profil: 'gast', schritte: async () => {}},
  {name: 'filme-kopf-erscheint', profil: 'gast', schritte: async s => { await s.mouse.wheel(0, 900); await s.waitForTimeout(150); await s.mouse.wheel(0, -300); await s.waitForTimeout(250); }, nurOben: true},
  {name: 'filter-blatt', profil: 'gast', haupt: blattAktion, schritte: async s => { await s.click('#filterKnopf'); }},
  {name: 'filter-blatt-gewaehlt', profil: 'gast', haupt: blattAktion, schritte: async s => { await s.click('#filterKnopf'); await s.click('[data-gruppe="format"][data-wert="120"]'); await s.click('[data-gruppe="korn"][data-wert="Fein"]'); }},
  {name: 'filme-gefiltert', profil: 'gast', schritte: async s => { await s.click('#filterKnopf'); await s.click('[data-gruppe="format"][data-wert="120"]'); await s.click('[data-gruppe="korn"][data-wert="Fein"]'); await s.click('#filterZeigen'); }},
  {name: 'filme-filmtyp-dia', profil: 'gast', schritte: async s => { await s.click('#filmtypSegment [data-typ="Slide"]'); }},
  {name: 'filme-leer', profil: 'gast', schritte: async s => { await s.fill('#searchInput', 'xyz'); }},
  {name: 'film-detail', profil: 'gast', haupt: '#filmRolleAnlegen', schritte: async s => { await film(s, 'fujifilm_provia_100f'); }},
  {name: 'film-detail-ohne-profil', profil: 'ohne', haupt: '#filmRolleAnlegen', schritte: async s => { await film(s, 'harman_phoenix_200'); }},
  {name: 'rollen', profil: 'gast', haupt: '#rolleAnlegenKnopf', schritte: async s => { await zuRollen(s); }},
  {name: 'rollen-nach-datum', profil: 'gast', haupt: '#rolleAnlegenKnopf', schritte: async s => { await zuRollen(s); await s.selectOption('#rollSortSelect', 'date'); }},
  {name: 'rollen-suche', profil: 'gast', haupt: '#rolleAnlegenKnopf', schritte: async s => { await zuRollen(s); await s.fill('#rollSearchInput', 'nikon'); }},
  {name: 'rollen-leer', profil: 'gast', haupt: '#rolleAnlegenKnopf', schritte: async s => { await zuRollen(s); await s.click('[data-roll-status="Belichtet"]'); await s.fill('#rollSearchInput', 'xyz'); }},
  {name: 'rollen-abgleich-problem', profil: 'gast', haupt: '#rolleAnlegenKnopf', fehler: true, schritte: async s => { await zuRollen(s); }},
  {name: 'rolle-lange-notiz', profil: 'gast', haupt: '#rolleStatusKnopf', schritte: async s => { await rolle(s, 'roll_g4'); }},
  {name: 'rolle-freier-film', profil: 'gast', schritte: async s => { await rolle(s, 'roll_g5'); }},
  {name: 'rolle-belichtet', profil: 'gast', haupt: '#rolleStatusKnopf', schritte: async s => { await rolle(s, 'roll_g2'); }},
  {name: 'rolle-loeschen-nachfrage', profil: 'gast', haupt: '#bestaetigenKnopf', schritte: async s => { await rolle(s, 'roll_g2'); await s.click('[data-aktion="rolle-loeschen"]'); }},
  {name: 'rolle-anlegen', profil: 'gast', haupt: blattAktion, schritte: async s => { await film(s, 'kodak_portra_400'); await s.click('#filmRolleAnlegen'); }},
  {name: 'rolle-anlegen-frei', profil: 'gast', haupt: blattAktion, schritte: async s => { await zuRollen(s); await s.click('#rolleAnlegenKnopf:visible, #rolleAnlegenKopf:visible'); await s.selectOption('#rollFilmSelect', '__custom__'); await s.selectOption('#rollCameraSelect', '__custom__'); await s.click('[data-aktion="ordnername-aendern"]'); }},
  {name: 'rolle-anlegen-fehler', profil: 'gast', haupt: blattAktion, schritte: async s => { await zuRollen(s); await s.click('#rolleAnlegenKnopf:visible, #rolleAnlegenKopf:visible'); await s.click('#rolleSichern'); }},
  {name: 'rolle-bearbeiten', profil: 'gast', haupt: blattAktion, schritte: async s => { await rolle(s, 'roll_g5'); await s.click('#rolleBearbeitenKnopf'); }},
  {name: 'profil-gast', profil: 'gast', schritte: async s => { await profilBlatt(s); }},
  {name: 'kameras-gast', profil: 'gast', schritte: async s => { await profilBlatt(s); await s.click('[data-profil="kameras"]'); }},
  {name: 'kamera-bearbeiten-langer-name', profil: 'gast', haupt: blattAktion, schritte: async s => { await profilBlatt(s); await s.click('[data-profil="kameras"]'); await s.click('[data-profil="kamera"][data-id="cam_g3"]'); }},
  {name: 'kamera-neu', profil: 'gast', haupt: blattAktion, schritte: async s => { await profilBlatt(s); await s.click('[data-profil="kameras"]'); await s.click('#profilKopf [data-profil="kamera"]'); }},
  {name: 'objektive-gast', profil: 'gast', schritte: async s => { await profilBlatt(s); await s.click('[data-profil="objektive"]'); }},
  {name: 'objektiv-bearbeiten', profil: 'gast', haupt: blattAktion, schritte: async s => { await profilBlatt(s); await s.click('[data-profil="objektive"]'); await s.click('[data-profil="objektiv"][data-id="lens_g1"]'); }},
  {name: 'scan-ordner', profil: 'gast', nurBreit: true, nurMac: true, schritte: async s => { await profilBlatt(s); await s.click('[data-profil="ordner"]'); }},
  {name: 'profil-aendern', profil: 'gast', haupt: blattAktion, schritte: async s => { await profilBlatt(s); await s.click('[data-aktion="profil-aendern"]'); }},
  {name: 'rollen-nutzer', profil: 'nutzer', haupt: '#rolleAnlegenKnopf', schritte: async s => { await zuRollen(s); }},
  {name: 'profil-nutzer', profil: 'nutzer', schritte: async s => { await profilBlatt(s); }},
  {name: 'kameras-nutzer', profil: 'nutzer', schritte: async s => { await profilBlatt(s); await s.click('[data-profil="kameras"]'); }},
  {name: 'rolle-anlegen-nutzer', profil: 'nutzer', haupt: blattAktion, schritte: async s => { await zuRollen(s); await s.click('#rolleAnlegenKnopf:visible, #rolleAnlegenKopf:visible'); }},
  {name: 'rollen-ohne-profil', profil: 'ohne', schritte: async s => { await zuRollen(s); }},
  {name: 'zugriff-anfragen', profil: 'ohne', haupt: blattAktion, schritte: async s => { await zuRollen(s); await s.click('[data-aktion="zugriff-anfragen"]'); }},
  {name: 'rollen-anfrage-wartet', profil: 'wartet', schritte: async s => { await zuRollen(s); }},
  {name: 'rollen-anfrage-abgelehnt', profil: 'abgelehnt', schritte: async s => { await zuRollen(s); }},
  {name: 'profil-anfrage-wartet', profil: 'wartet', schritte: async s => { await zuRollen(s); await s.click('#profilKnopf'); }}
];

const extra = [];
for (const datei of ['ueber', 'impressum', 'datenschutz']) {
  if (fs.existsSync(path.join(wurzel, 'js/texte.js'))) {
    extra.push({name: `blatt-${datei}`, profil: 'gast', schritte: async s => { await profilBlatt(s); await s.click(`#profilInhalt [data-blatt="${datei}"]`); }});
    extra.push({name: `fusszeile-${datei}`, profil: 'ohne', schritte: async s => { await s.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await s.click(`#fussFilme [data-blatt="${datei}"]`); }});
  }
}
if (extra.length) ZUSTAENDE.push({name: 'filme-fusszeile', profil: 'gast', schritte: async s => { await s.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await s.waitForTimeout(150); }, nurUnten: true}, ...extra);

function attrappeFuer(art) {
  const a = new AppsScriptAttrappe();
  if (art === 'gast') a.profil(GAST_ADRESSE, 'approved', GAST_DATEN);
  if (art === 'nutzer') a.profil(NUTZER_ADRESSE, 'approved', NUTZER_DATEN);
  if (art === 'wartet') a.profil(GAST_ADRESSE, 'pending');
  if (art === 'abgelehnt') a.profil(GAST_ADRESSE, 'rejected');
  return a;
}
function speicherFuer(art) {
  if (art === 'gast') return gastLS;
  if (art === 'nutzer') return nutzerLS;
  if (art === 'wartet') return {filmGuideUserProfile_v1: profil(GAST_ADRESSE, 'Testgast', 'pending')};
  if (art === 'abgelehnt') return {filmGuideUserProfile_v1: profil(GAST_ADRESSE, 'Testgast', 'rejected')};
  return null;
}

/* Verlinkte Stylesheets als <style> einsetzen, damit hausstilSichereRaender die Aussparungen einsetzen kann */
async function stileEinbetten(seite) {
  await seite.evaluate(async () => {
    for (const link of [...document.querySelectorAll('link[rel=stylesheet]')]) {
      const basis = new URL(link.href);
      const text = (await (await fetch(link.href)).text()).replace(/url\(([^)]+)\)/g, (m, u) => `url(${new URL(u.replace(/['"]/g, ''), basis).href})`);
      const st = document.createElement('style');
      st.textContent = text;
      link.replaceWith(st);
    }
  });
}

/* --nur name1,name2: nur diese Zustände (z. B. für einen Nachtrag) */
const nurArg = process.argv.find(a => a.startsWith('--nur='));
if (nurArg) {
  const nur = nurArg.slice(6).split(',');
  ZUSTAENDE.splice(0, ZUSTAENDE.length, ...ZUSTAENDE.filter(z => nur.includes(z.name)));
}

const {chromium} = ladePlaywright();
const server = await starteServer();
const browser = await chromium.launch();
const ergebnisse = [];
const fremd = new Set();
const seitenFehler = [];

ZUSTAENDE.splice(0, ZUSTAENDE.length, ...ZUSTAENDE.filter(z => BREIT ? z.name !== 'filme-kopf-erscheint' : !z.nurBreit));
for (const z of ZUSTAENDE) {
  for (const g of GERAETE) {
    if (z.nurMac && g.breite <= 1024) continue; /* nur am Computer mit Maus (Scan-Ordner) */
    const attrappe = attrappeFuer(z.profil);
    const {kontext, seite, fremd: f, fehler} = await neueSeite(browser, {breite: g.breite, hoehe: g.hoehe, skala: BREIT ? 1 : 2, mobil: g.mobil ?? true, attrappe, localStorage: speicherFuer(z.profil)});
    attrappe.fehlerModus = Boolean(z.fehler);
    await seite.goto(server.url);
    await seite.waitForFunction(() => document.querySelectorAll('#grid .film-zeile').length > 0);
    await warteRuhe(seite, attrappe);
    await z.schritte(seite);
    await seite.waitForTimeout(350);
    await warteRuhe(seite, attrappe);
    await seite.addScriptTag({path: pruefSkript});
    const haupt = BREIT && z.haupt === '#rolleAnlegenKnopf' ? '#rolleAnlegenKopf' : z.haupt;
    const opt = haupt ? {hauptaktion: haupt} : {};
    const basis = `${z.name}-${g.name}`;
    const messungen = [];
    if (!z.nurUnten) {
      await seite.screenshot({path: path.join(aus, 'bilder', `${basis}-oben.png`)});
      messungen.push(['oben', await seite.evaluate(o => hausstilHandyPruefung(o), opt)]);
    }
    if (!z.nurOben) {
      await seite.evaluate(() => {
        window.scrollTo(0, document.documentElement.scrollHeight);
        document.querySelectorAll('dialog[open] .blatt__inhalt').forEach(b => { b.scrollTop = b.scrollHeight; });
      });
      await seite.waitForTimeout(200);
      await seite.screenshot({path: path.join(aus, 'bilder', `${basis}-unten.png`)});
      messungen.push(['unten', await seite.evaluate(o => hausstilHandyPruefung(o), opt)]);
    }
    await stileEinbetten(seite);
    const raender = await seite.evaluate(ins => hausstilSichereRaender(ins), g.ins);
    ergebnisse.push({zustand: z.name, geraet: g.name, messungen, raender});
    f.forEach(x => fremd.add(x));
    seitenFehler.push(...fehler.map(x => `${basis}: ${x}`));
    await kontext.close();
  }
}
await browser.close();
await server.schliessen();

/* Bericht der Messung */
const regeln = [...new Set(ergebnisse.flatMap(e => e.messungen.flatMap(([, m]) => m.ergebnisse.map(r => r.regel))))];
const nichtBestanden = [];
const zeilen = [`# Messung · Gestaltungsprüfung ${BREIT ? 'iPad und Mac' : 'iPhone'}`, '', `Gemessen am ${heute} an der echten App (Branch, lokaler Server), ${ZUSTAENDE.length} Zustände × ${GERAETE.length} Grössen, Touch, Aussparungen nachgebildet.`, '',
  `Fremde Anfragen: ${fremd.size ? [...fremd].join(', ') : 'keine (script.google.com abgefangen)'}`, `Fehler in der Seite: ${seitenFehler.length ? seitenFehler.join('; ') : 'keine'}`, '',
  '| Zustand | Grösse | ' + regeln.map((r, i) => `R${i + 1}`).join(' | ') + ' | Ränder |', '|' + ' --- |'.repeat(regeln.length + 3)];
for (const e of ergebnisse) {
  const zellen = regeln.map(r => {
    const st = e.messungen.map(([, m]) => m.ergebnisse.find(x => x.regel === r)?.status).filter(Boolean);
    if (st.includes('nicht bestanden')) return 'nein';
    if (st.includes('bestanden')) return 'ja';
    return '–';
  });
  const rand = e.raender.status === true ? 'ja' : e.raender.status === false ? 'nein' : '–';
  zeilen.push(`| ${e.zustand} | ${e.geraet} | ${zellen.join(' | ')} | ${rand} |`);
  for (const [lage, m] of e.messungen) for (const r of m.ergebnisse) if (r.status === 'nicht bestanden') nichtBestanden.push(`${e.zustand} ${e.geraet} ${lage}: ${r.regel} · ${r.details}`);
  if (e.raender.status === false) nichtBestanden.push(`${e.zustand} ${e.geraet}: Sichere Ränder · ${e.raender.details}`);
}
zeilen.push('', 'Regeln: ' + regeln.map((r, i) => `R${i + 1} ${r}`).join(' · '), '', 'ja = bestanden, nein = nicht bestanden, – = nicht geprüft (Regel trifft nicht zu)', '');
const fixiert = ergebnisse.flatMap(e => e.messungen.map(([lage, m]) => [e.zustand, e.geraet, lage, m.ergebnisse.find(r => r.regel.startsWith('Fixierte'))?.details || '']));
zeilen.push('## Fixierte Flächen', '', ...fixiert.filter(([z, g, l]) => l === 'oben' && g === '390').map(([z, g, l, d]) => `- ${z}: ${d}`), '');
zeilen.push('## Nicht bestanden', '', ...(nichtBestanden.length ? nichtBestanden.map(x => '- ' + x) : ['keine']), '');
fs.writeFileSync(path.join(aus, 'MESSUNG.md'), zeilen.join('\n'));
fs.writeFileSync(path.join(aus, 'messung.json'), JSON.stringify({ergebnisse, fremd: [...fremd], seitenFehler}, null, 2));
console.log(`${ergebnisse.length} Aufnahmen, ${nichtBestanden.length} nicht bestanden, fremde Anfragen: ${fremd.size}. Bericht: ${path.relative(wurzel, path.join(aus, 'MESSUNG.md'))}`);
if (nichtBestanden.length) { console.log(nichtBestanden.slice(0, 40).join('\n')); process.exit(1); }
