/* Funktionsvergleich (E51): gleiche Eingaben, gleiche Ergebnisse vor und nach dem Umbau.
   Referenz ist der Stand main 7e8cd5b, festgehalten in tests/referenz/funktionsvergleich.json.
   Aufruf:  node tests/funktionsvergleich.mjs            vergleicht mit der Referenz
            node tests/funktionsvergleich.mjs --referenz schreibt die Referenz (nur am alten Stand)
   Aufrufe an script.google.com gehen an eine Attrappe (tests/hilfen.mjs), nie ins Netz.
   Verglichen werden:
   - Trefferlisten der Filmliste (Suche, Filmtyp, Filter und Kombinationen)
   - Tipps und Hinweise im Film-Detail (alle Angaben vorhanden)
   - Ordnernamen
   - pro Schritt: gesendete Änderungen ans Apps Script (Reihenfolge, Felder, Werte), abgerufene Listen,
     Einträge in localStorage und die angezeigte Kamera, Roll-ID, Datum und Status jeder Rolle
   - Kameraauswahl und Formate beim Anlegen
   - dass ausser script.google.com nichts Fremdes angefragt wird */
import fs from 'node:fs';
import path from 'node:path';
import {
  wurzel, ladePlaywright, starteServer, neueSeite, warteRuhe, speicherStand, unterschied,
  AppsScriptAttrappe, GAST_ADRESSE, NUTZER_ADRESSE
} from './hilfen.mjs';
import {GAST_DATEN, NUTZER_DATEN, FILMFAELLE, ROLLENFAELLE, ORDNERNAMEN, profil} from './testdaten.mjs';
import * as treiber from './treiber.mjs';
/* Die Referenz entstand mit tests/treiber-alt.mjs an main 7e8cd5b. */

const referenzPfad = path.join(wurzel, 'tests/referenz/funktionsvergleich.json');
const schreiben = process.argv.includes('--referenz');
const T0 = Date.parse('2026-11-30T09:00:00+01:00');
/* --breite=1280: derselbe Vergleich in der breiten Anordnung (iPad, Mac) */
const breiteArg = process.argv.find(a => a.startsWith('--breite='));
const GROESSE = breiteArg ? {breite: Number(breiteArg.slice(9)), hoehe: 800, mobil: false} : {};

const {chromium} = ladePlaywright();
const server = await starteServer();
const browser = await chromium.launch();
const ergebnis = {};
const fremdAlle = [];
const seitenfehler = [];

function abgeleitet(seite) {
  return seite.evaluate(() => (typeof rollsData === 'undefined' ? [] : rollsData).map(r => ({
    id: r.id,
    rollId: getRollCode(r),
    kamera: getRollCameraName(r),
    datum: formatRollDateParts(parseRollDateParts(getRollDateValue(r)), 'full'),
    status: r.status || 'In Kamera',
    ordnername: r.name
  })).sort((a, b) => a.id.localeCompare(b.id)));
}

async function neuLaden(seite) {
  await seite.reload();
  await seite.waitForFunction(() => typeof ausruestungProfil !== 'undefined' && ausruestungProfil?.bereit !== false);
}

/* Ein Szenario: Schritte nacheinander, nach jedem Schritt der festgehaltene Stand */
async function szenario(name, {attrappe, localStorage}, schritte) {
  const {kontext, seite, fremd, fehler} = await neueSeite(browser, {...GROESSE, attrappe, localStorage, zeit: new Date(T0).toISOString()});
  const protokoll = [];
  let gesehen = 0;
  let minute = 0;
  for (const [titel, aktion] of schritte) {
    minute += 1;
    await seite.clock.setFixedTime(new Date(T0 + minute * 60000));
    const wert = await aktion(seite, attrappe);
    await warteRuhe(seite, attrappe);
    const neu = attrappe.anfragen.slice(gesehen);
    gesehen = attrappe.anfragen.length;
    protokoll.push({
      schritt: titel,
      ...(wert !== undefined ? {wert} : {}),
      aenderungen: neu.filter(a => a.methode === 'POST').map(a => a.body ?? {fehler: true}),
      abrufe: [...new Set(neu.filter(a => a.methode === 'GET').map(a => `${a.action} ${a.query.userEmail || ''}`))].sort(),
      fehlgeschlagen: neu.filter(a => a.fehler).length,
      speicher: await speicherStand(seite),
      rollen: await abgeleitet(seite)
    });
  }
  fremdAlle.push(...fremd);
  seitenfehler.push(...fehler.map(f => `${name}: ${f}`));
  await kontext.close();
  ergebnis[name] = protokoll;
}

/* ---------- Filme ---------- */
{
  const {kontext, seite, fremd, fehler} = await neueSeite(browser, GROESSE);
  await treiber.start(seite, server.url);
  const filme = {};
  for (const fall of FILMFAELLE) filme[JSON.stringify(fall)] = await treiber.filmeFiltern(seite, fall);
  ergebnis.filme = filme;

  const daten = JSON.parse(fs.readFileSync(path.join(wurzel, 'data/films.json'), 'utf8')).films;
  const norm = s => String(s || '').replace(/ß/g, 'ss').replace(/\s+/g, ' ').trim();
  const details = {};
  for (const f of daten) {
    const text = norm(await treiber.filmDetailText(seite, f.id));
    const angaben = {
      belichten: f.tip_exposure, look: f.look_description, spielraumHinweis: f.exposure_note,
      entwickeln: f.tip_development, scannen: f.tip_scan
    };
    details[f.id] = Object.fromEntries(Object.entries(angaben).filter(([, v]) => norm(v)).map(([k, v]) => [k, text.includes(norm(v))]));
  }
  ergebnis.filmDetails = details;

  ergebnis.ordnernamen = await seite.evaluate(faelle => faelle.map(([d, f, k]) => buildRollName(d, f, k)), ORDNERNAMEN);
  ergebnis.rollIds = await seite.evaluate(() => [
    generateNextRollCode([]), generateNextRollCode([{rollCode: 'R009'}, {rollCode: 'R010'}]),
    generateNextRollCode([{rollCode: 'R999'}]), generateNextRollCode([{rollCode: 'x'}, {'Roll ID': 'R041'}])
  ]);
  fremdAlle.push(...fremd);
  seitenfehler.push(...fehler.map(f => `filme: ${f}`));
  await kontext.close();
}

/* ---------- Gast mit eigener Ausrüstung ---------- */
{
  const attrappe = new AppsScriptAttrappe();
  attrappe.profil(GAST_ADRESSE, 'approved', GAST_DATEN);
  await szenario('gast', {attrappe, localStorage: {filmGuideUserProfile_v1: profil(GAST_ADRESSE, 'Testgast', 'approved')}}, [
    ['Start', s => treiber.start(s, server.url)],
    ['Rollenliste', async s => {
      const listen = {};
      for (const fall of ROLLENFAELLE) listen[JSON.stringify(fall)] = await treiber.rollenListe(s, fall);
      await treiber.rollenListe(s, {});
      return listen;
    }],
    ['Kameraauswahl beim Anlegen', s => treiber.kameraOptionen(s)],
    ['Formate des Films', s => treiber.formatOptionen(s, 'fujifilm_velvia_50')],
    ['Rolle aus Film anlegen', s => treiber.rolleAnlegen(s, {ausFilm: 'kodak_portra_400', kamera: 'cam_g1', format: '120', notiz: 'Herbstlicht am See'})],
    ['Rolle mit anderem Film und anderer Kamera', s => treiber.rolleAnlegen(s, {andererFilm: 'Kodak ColorPlus 200', andereKamera: 'Olympus XA', format: '135', iso: '200', datum: '2026-11-28'})],
    ['Rolle mit eigenem Ordnernamen', s => treiber.rolleAnlegen(s, {ausFilm: 'ilford_hp5_plus', kamera: 'cam_g2', format: '135', iso: '1600', ordnername: 'Mein_Ordner_HP5'})],
    ['Rolle bearbeiten', s => treiber.rolleBearbeiten(s, 'roll_g4', {notiz: 'Nur noch Herbstlicht', iso: '320'})],
    ['Status weiter (In Kamera)', s => treiber.statusWeiter(s, 'roll_g3')],
    ['Status weiter (Belichtet)', s => treiber.statusWeiter(s, 'roll_g3')],
    ['Status weiter (zweite Rolle)', s => treiber.statusWeiter(s, 'roll_g2')],
    ['Status zurückstellen', s => treiber.rolleBearbeiten(s, 'roll_g2', {status: 'In Kamera'})],
    ['Rolle löschen', s => treiber.rolleLoeschen(s, 'roll_g1')],
    ['Kamera anlegen', s => treiber.kameraAnlegen(s, {name: 'Leica M6', format: '135', notiz: 'Lieblingskamera', objektive: ['lens_g2']})],
    ['Kamera bearbeiten', s => treiber.kameraBearbeiten(s, 'cam_g2', {name: 'Nikon FM2n', objektive: []})],
    ['Kamera löschen', s => treiber.kameraLoeschen(s, 'cam_g3')],
    ['Objektiv anlegen', s => treiber.objektivAnlegen(s, {marke: 'Voigtländer', name: 'Nokton 40mm f/1.4', anschluss: 'Leica M', brennweite: '40mm', lichtstaerke: 'f/1.4', typ: 'Prime', charakter: 'weich', notiz: '', kameras: ['cam_g1']})],
    ['Objektiv bearbeiten', s => treiber.objektivBearbeiten(s, 'lens_g1', {charakter: 'sehr scharf', kameras: ['cam_g1', 'cam_g2']})],
    ['Objektiv löschen', s => treiber.objektivLoeschen(s, 'lens_g2')],
    ['Jetzt abgleichen', s => treiber.abgleichen(s)],
    ['Ohne Netz bearbeiten', (s, a) => { a.fehlerModus = true; return treiber.rolleBearbeiten(s, 'roll_g4', {notiz: 'Offline geändert'}); }],
    ['Erneut abgleichen', (s, a) => { a.fehlerModus = false; return treiber.abgleichen(s); }]
  ]);
}

/* ---------- Nutzer mit Kameras aus Fundus ---------- */
{
  const attrappe = new AppsScriptAttrappe();
  attrappe.profil(NUTZER_ADRESSE, 'approved', NUTZER_DATEN);
  await szenario('nutzer', {attrappe, localStorage: {filmGuideUserProfile_v1: profil(NUTZER_ADRESSE, 'Testnutzer', 'approved')}}, [
    ['Start', s => treiber.start(s, server.url)],
    ['Kameraauswahl beim Anlegen', s => treiber.kameraOptionen(s)],
    ['Kameraauswahl einer Rolle mit alter Kamera', s => treiber.kameraOptionen(s, 'roll_n3')],
    ['Rolle aus Film anlegen', s => treiber.rolleAnlegen(s, {ausFilm: 'kodak_portra_400', kamera: 'nikon-f3', format: '135', notiz: 'Erste Rolle'})],
    /* Auf main 7e8cd5b ersetzte die Antwort auf eine Änderung die Kameras aus Fundus durch die alten aus
       der Tabelle, bis die Seite neu geladen wurde (Befund F2). Behoben am 3.12.2026, die Abweichungen
       stehen einzeln in tests/referenz/abweichungen.json. */
    ['Kameraauswahl nach dem Speichern', s => treiber.kameraOptionen(s)],
    ['Rolle bearbeiten, Kamera bleibt', s => treiber.rolleBearbeiten(s, 'roll_n1', {notiz: 'Neue Notiz'})],
    ['Neu laden', s => neuLaden(s)],
    ['Rolle bearbeiten, andere Kamera', s => treiber.rolleBearbeiten(s, 'roll_n2', {kamera: 'nikon-fe2'})],
    ['Status weiter', s => treiber.statusWeiter(s, 'roll_n1')],
    ['Rolle löschen', s => treiber.rolleLoeschen(s, 'roll_n3')],
    ['Jetzt abgleichen', s => treiber.abgleichen(s)]
  ]);
}

/* ---------- Ohne Freigabe: Zugriff anfragen, wartend, abgelehnt ---------- */
{
  const attrappe = new AppsScriptAttrappe();
  await szenario('zugriff', {attrappe, localStorage: null}, [
    ['Start ohne Profil', s => treiber.start(s, server.url)],
    ['Zugriff anfragen', s => treiber.zugriffAnfragen(s, {name: 'Neue Testperson', email: 'Neu@Example.invalid ', info: 'Ich fotografiere analog.'})],
    ['Neu laden, Anfrage wartet', s => neuLaden(s)],
    ['Neu laden, Anfrage abgelehnt', async (s, a) => {
      a.zugriff.set('neu@example.invalid', {accessStatus: 'rejected', requestedAt: '2026-11-30T09:00:00.000Z'});
      await neuLaden(s);
    }],
    ['Neu laden, freigegeben', async (s, a) => {
      a.zugriff.set('neu@example.invalid', {accessStatus: 'approved', requestedAt: '2026-11-30T09:00:00.000Z'});
      await neuLaden(s);
    }]
  ]);
}

await browser.close();
await server.schliessen();

ergebnis.fremdeAnfragen = [...new Set(fremdAlle)].sort();

if (schreiben) {
  fs.mkdirSync(path.dirname(referenzPfad), {recursive: true});
  fs.writeFileSync(referenzPfad, JSON.stringify({stand: treiber.name, ergebnis}, null, 2) + '\n');
  console.log(`Referenz geschrieben: ${path.relative(wurzel, referenzPfad)} (${treiber.name})`);
  if (seitenfehler.length) console.log('Fehler in der Seite:\n' + seitenfehler.join('\n'));
  process.exit(0);
}

const referenz = JSON.parse(fs.readFileSync(referenzPfad, 'utf8')).ergebnis;
/* Bewusste Abweichungen (tests/referenz/abweichungen.json) in die Erwartung übernehmen */
const abweichungen = JSON.parse(fs.readFileSync(path.join(wurzel, 'tests/referenz/abweichungen.json'), 'utf8')).abweichungen;
for (const a of abweichungen) {
  let ziel = referenz[a.teil];
  if (a.schritt) ziel = ziel.find(x => x.schritt === a.schritt);
  const pfad = [...a.pfad];
  const letzter = pfad.pop();
  for (const k of pfad) ziel = ziel[k];
  ziel[letzter] = a.erwartet;
}
const befunde = [];
for (const teil of Object.keys(referenz)) {
  if (Array.isArray(referenz[teil]) && referenz[teil][0]?.schritt) {
    referenz[teil].forEach((soll, i) => {
      const ist = ergebnis[teil]?.[i];
      const u = unterschied(soll, ist);
      if (u) befunde.push(`${teil} · ${soll.schritt}: ${u}`);
    });
  } else {
    const u = unterschied(referenz[teil], ergebnis[teil]);
    if (u) befunde.push(`${teil}: ${u}`);
  }
}
if (seitenfehler.length) befunde.push(...seitenfehler.map(f => `Fehler in der Seite · ${f}`));

const anzahl = Object.keys(referenz).length;
if (befunde.length) {
  console.log(`Funktionsvergleich nicht bestanden${breiteArg ? ` bei ${GROESSE.breite} px` : ''} (${treiber.name}), ${befunde.length} Abweichung(en):`);
  for (const b of befunde) console.log('  - ' + b);
  process.exit(1);
}
console.log(`Funktionsvergleich bestanden${breiteArg ? ` bei ${GROESSE.breite} px` : ''}: ${anzahl} Teile gleich wie main 7e8cd5b, ${abweichungen.length} begründete Abweichung(en) (${treiber.name}). Fremd angefragt: ${ergebnis.fremdeAnfragen.length ? ergebnis.fremdeAnfragen.join(', ') : 'nichts ausser script.google.com'}.`);
