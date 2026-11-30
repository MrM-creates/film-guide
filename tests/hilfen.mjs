/* Gemeinsame Hilfen für die Tests des Film Stock Guide.
   - kleiner Webserver für den Projektordner (ohne Abhängigkeiten)
   - Playwright aus dem Projekt oder aus Homebrew
   - nachgebildetes Apps Script: Aufrufe an script.google.com werden immer abgefangen,
     nie wirklich gesendet. So gelangt nichts in die echte Tabelle, und es geht keine Mail hinaus.
   - jede andere fremde Anfrage wird abgebrochen und aufgezeichnet. */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

export const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/* Prüfsumme des Fundus-Profils: Im Test gilt eine erfundene Adresse als «Nutzer». */
export const ECHTE_PRUEFSUMME = '0d4b616dee2f4698b3b502a1e7e5a1162eaf8848e13a8c0a184392c79c49f5dd';
export const NUTZER_ADRESSE = 'fundus@example.invalid';
export const GAST_ADRESSE = 'gast@example.invalid';
export const TEST_PRUEFSUMME = crypto.createHash('sha256').update(NUTZER_ADRESSE).digest('hex');

const require = createRequire(import.meta.url);
export function ladePlaywright() {
  for (const p of [path.join(wurzel, 'node_modules/playwright'), '/opt/homebrew/lib/node_modules/playwright', 'playwright']) {
    try { return require(p); } catch { /* weiter */ }
  }
  throw new Error('Playwright nicht gefunden. Installieren: npm i -D playwright && npx playwright install chromium');
}

const typen = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json'
};

/* Startet einen Server für den Projektordner. ersetzePruefsumme: im ausgelieferten Text die echte
   Prüfsumme durch die des Testprofils ersetzen (nur im Test, die Datei bleibt unverändert). */
/* htmlZusatz(url): Text, der in index.html vor dem ersten eigenen Skript eingesetzt wird (nur im Test) */
/* stileEinbetten: eigene Stylesheets in index.html als <style> einsetzen (nur im Test). Der Breiten-Lauf
   setzt die Aussparungen (env(safe-area-inset-*)) nur in <style>-Blöcken ein. */
function stileEinbetten(html) {
  return html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (m, href) => {
    const datei = path.join(wurzel, href);
    if (!fs.existsSync(datei)) return m;
    const ordner = path.posix.dirname(href);
    const css = fs.readFileSync(datei, 'utf8').replace(/url\(([^)'"]+)\)/g, (u, ziel) => /^(data:|https?:|\/)/.test(ziel) ? u : `url(${ordner}/${ziel})`);
    return `<style data-quelle="${href}">\n${css}\n</style>`;
  });
}

export function starteServer({ersetzePruefsumme = true, port = 0, host = '127.0.0.1', htmlZusatz = null} = {}) {
  const server = http.createServer((req, res) => {
    const pfad = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let datei = path.join(wurzel, pfad);
    if (!datei.startsWith(wurzel)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(datei) && fs.statSync(datei).isDirectory()) datei = path.join(datei, 'index.html');
    if (!fs.existsSync(datei)) { res.writeHead(404).end('nicht gefunden'); return; }
    const endung = path.extname(datei).toLowerCase();
    let inhalt = fs.readFileSync(datei);
    if (ersetzePruefsumme && (endung === '.html' || endung === '.js')) {
      inhalt = Buffer.from(inhalt.toString('utf8').split(ECHTE_PRUEFSUMME).join(TEST_PRUEFSUMME));
    }
    if (htmlZusatz && endung === '.html') {
      const zusatz = htmlZusatz(new URL(req.url, 'http://x'));
      if (zusatz) inhalt = Buffer.from(stileEinbetten(inhalt.toString('utf8').replace('<script src="js/', zusatz + '\n    <script src="js/')));
    }
    res.writeHead(200, {'content-type': typen[endung] || 'application/octet-stream', 'cache-control': 'no-store'});
    res.end(inhalt);
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      resolve({server, url: `http://${host}:${server.address().port}/`, schliessen: () => new Promise(r => server.close(r))});
    });
  });
}

/* ---------- Nachgebildetes Apps Script ---------- */
export class AppsScriptAttrappe {
  constructor() {
    this.zugriff = new Map();      // E-Mail → {accessStatus, requestedAt}
    this.daten = new Map();        // E-Mail → {rolls, cameras, lenses, cameraLenses}
    this.anfragen = [];            // alle Aufrufe in Reihenfolge
    this.offen = 0;
    this.fehlerModus = false;      // true: jede Anfrage scheitert (Netz weg)
  }
  profil(email, accessStatus, daten = {}) {
    this.zugriff.set(email, {accessStatus, requestedAt: '2026-11-01T08:00:00.000Z'});
    this.daten.set(email, {rolls: [], cameras: [], lenses: [], cameraLenses: [], ...structuredClone(daten)});
  }
  #d(email) {
    if (!this.daten.has(email)) this.daten.set(email, {rolls: [], cameras: [], lenses: [], cameraLenses: []});
    return this.daten.get(email);
  }
  #freigegeben(email) { return this.zugriff.get(email)?.accessStatus === 'approved'; }
  #zugriffAntwort(email) {
    const z = this.zugriff.get(email);
    return {accessStatus: z ? z.accessStatus : 'unknown', requestedAt: z ? z.requestedAt : ''};
  }
  antwort(methode, url, text) {
    const u = new URL(url);
    if (methode === 'GET') {
      const action = u.searchParams.get('action');
      const email = u.searchParams.get('userEmail') || '';
      const query = Object.fromEntries([...u.searchParams].filter(([k]) => k !== 'ts'));
      this.anfragen.push({methode, action, query});
      if (action === 'accessStatus') return this.#zugriffAntwort(email);
      if (!this.#freigegeben(email)) return {ok: false, ...this.#zugriffAntwort(email), rolls: [], cameras: [], lenses: [], cameraLenses: []};
      const d = this.#d(email);
      if (action === 'list') return {rolls: structuredClone(d.rolls)};
      if (action === 'listCameras') return {cameras: structuredClone(d.cameras)};
      if (action === 'listLenses') return {lenses: structuredClone(d.lenses), cameraLenses: structuredClone(d.cameraLenses)};
      return {ok: false, error: 'Unbekannte Aktion'};
    }
    const body = JSON.parse(text || '{}');
    this.anfragen.push({methode, action: body.action, body});
    const email = String(body.userEmail || body.roll?.userEmail || body.camera?.userEmail || body.lens?.userEmail || '').trim().toLowerCase();
    if (body.action === 'requestAccess') {
      const vorher = this.zugriff.get(email);
      const status = vorher && ['approved', 'rejected'].includes(vorher.accessStatus) ? vorher.accessStatus : 'pending';
      const requestedAt = vorher?.requestedAt || '2026-11-30T09:00:00.000Z';
      this.zugriff.set(email, {accessStatus: status, requestedAt});
      return {ok: true, accessStatus: status, requestedAt, notificationSent: false};
    }
    if (!this.#freigegeben(email)) return {ok: false, error: 'Error: Access not approved'};
    const d = this.#d(email);
    const ersetze = (liste, eintrag) => {
      const i = liste.findIndex(x => x.id === eintrag.id);
      if (i === -1) liste.push(eintrag); else liste[i] = eintrag;
    };
    const id = body.id;
    switch (body.action) {
      case 'upsert': ersetze(d.rolls, structuredClone(body.roll)); break;
      case 'delete': d.rolls = d.rolls.filter(r => r.id !== id); break;
      case 'upsertCamera': ersetze(d.cameras, structuredClone(body.camera)); break;
      case 'deleteCamera':
        d.cameras = d.cameras.filter(c => c.id !== id);
        d.cameraLenses = d.cameraLenses.filter(m => m.cameraId !== id);
        break;
      case 'upsertLens':
        ersetze(d.lenses, structuredClone(body.lens));
        d.cameraLenses = d.cameraLenses.filter(m => m.lensId !== body.lens.id)
          .concat((body.cameraIds || []).map(cameraId => ({id: `${cameraId}_${body.lens.id}`, cameraId, lensId: body.lens.id, userEmail: email})));
        break;
      case 'deleteLens':
        d.lenses = d.lenses.filter(l => l.id !== id);
        d.cameraLenses = d.cameraLenses.filter(m => m.lensId !== id);
        break;
      default: return {ok: false, error: 'Error: Unknown action'};
    }
    return {ok: true, rolls: structuredClone(d.rolls), cameras: structuredClone(d.cameras), lenses: structuredClone(d.lenses), cameraLenses: structuredClone(d.cameraLenses)};
  }
}

/* Öffnet einen Browser-Kontext wie ein iPhone (Touch, mobile Ansicht). Gibt Seite, Attrappe und
   die Liste fremder Anfragen zurück. */
export async function neueSeite(browser, {breite = 390, hoehe = 844, skala = 1, mobil = true, attrappe = new AppsScriptAttrappe(), localStorage = null, zeit = '2026-11-30T09:00:00+01:00'} = {}) {
  const kontext = await browser.newContext({
    viewport: {width: breite, height: hoehe}, deviceScaleFactor: skala, isMobile: mobil, hasTouch: mobil || breite <= 1024,
    locale: 'de-CH', timezoneId: 'Europe/Zurich', serviceWorkers: 'block'
  });
  const fremd = [];
  const lokal = [];
  await kontext.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.hostname === 'script.google.com') {
      attrappe.offen += 1;
      try {
        if (attrappe.fehlerModus) {
          attrappe.anfragen.push({methode: route.request().method(), fehler: true, url: url.pathname});
          await route.abort('internetdisconnected');
          return;
        }
        const daten = attrappe.antwort(route.request().method(), url.href, route.request().postData());
        await route.fulfill({status: 200, contentType: 'application/json', headers: {'access-control-allow-origin': '*'}, body: JSON.stringify(daten)});
      } finally {
        setTimeout(() => { attrappe.offen -= 1; }, 0);
      }
      return;
    }
    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') { lokal.push(url.pathname); await route.continue(); return; }
    if (url.protocol === 'data:' || url.protocol === 'blob:') { await route.continue(); return; }
    fremd.push(url.href);
    await route.abort('blockedbyclient');
  });
  if (localStorage) {
    await kontext.addInitScript(eintraege => {
      if (sessionStorage.getItem('__testVorbelegt')) return;
      sessionStorage.setItem('__testVorbelegt', '1');
      for (const [k, v] of Object.entries(eintraege)) window.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    }, localStorage);
  }
  const seite = await kontext.newPage();
  const fehler = [];
  seite.on('pageerror', e => fehler.push(String(e)));
  await seite.clock.setFixedTime(new Date(zeit));
  return {kontext, seite, attrappe, fremd, lokal, fehler};
}

/* Wartet, bis keine Anfrage an das Apps Script mehr offen ist und die Seite kurz ruhig war. */
export async function warteRuhe(seite, attrappe, ms = 200) {
  const ende = Date.now() + 8000;
  let ruhigSeit = Date.now();
  let anzahl = attrappe.anfragen.length;
  while (Date.now() < ende) {
    await seite.waitForTimeout(40);
    if (attrappe.offen > 0 || attrappe.anfragen.length !== anzahl) { ruhigSeit = Date.now(); anzahl = attrappe.anfragen.length; continue; }
    if (Date.now() - ruhigSeit >= ms) return;
  }
}

export const SCHLUESSEL = ['filmGuideRolls_v1', 'filmGuideCameras_v1', 'filmGuideLenses_v1', 'filmGuideCameraLenses_v1', 'filmGuideUserProfile_v1'];

export async function speicherStand(seite) {
  return seite.evaluate(schluessel => Object.fromEntries(schluessel.map(k => {
    const v = localStorage.getItem(k);
    try { return [k, v === null ? null : JSON.parse(v)]; } catch { return [k, v]; }
  })), SCHLUESSEL);
}

/* Vergleich mit lesbarem Unterschied */
export function unterschied(a, b, pfad = '') {
  if (JSON.stringify(a) === JSON.stringify(b)) return null;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null || Array.isArray(a) !== Array.isArray(b)) {
    return `${pfad || '(Wurzel)'}: erwartet ${JSON.stringify(a)?.slice(0, 300)}, erhalten ${JSON.stringify(b)?.slice(0, 300)}`;
  }
  const schluessel = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of schluessel) {
    const u = unterschied(a[k], b[k], pfad ? `${pfad}.${k}` : k);
    if (u) return u;
  }
  return null;
}
