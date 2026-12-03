/* Scan-Ordner in der App: gleiche Ordner wie der Rollordner-Dienst, nur am Computer.
   Der Ordner auf der SSD ist im Test nachgebildet (kein Zugriff aufs Dateisystem). */
import {ladePlaywright, starteServer, neueSeite, warteRuhe, AppsScriptAttrappe, GAST_ADRESSE} from './hilfen.mjs';
import {GAST_DATEN, profil} from './testdaten.mjs';

const ATTRAPPE_ORDNER = () => {
  function ordner(name) {
    const kinder = new Map();
    return {
      kind: 'directory', name, kinder,
      async queryPermission() { return 'granted'; },
      async requestPermission() { return 'granted'; },
      async *keys() { yield* kinder.keys(); },
      async getDirectoryHandle(n, opt = {}) {
        if (kinder.has(n)) {
          const k = kinder.get(n);
          if (k.kind !== 'directory') throw new DOMException('Datei', 'TypeMismatchError');
          return k;
        }
        if (!opt.create) throw new DOMException('fehlt', 'NotFoundError');
        const neu = ordner(n); kinder.set(n, neu); return neu;
      }
    };
  }
  const wurzel = ordner('analog photography');
  wurzel.kinder.set('26-09-14_Ektar_100_Mamiya_7_R001', ordner('26-09-14_Ektar_100_Mamiya_7_R001'));
  window.__scanWurzel = wurzel;
  window.showDirectoryPicker = async () => wurzel;
};

const {chromium} = ladePlaywright();
const server = await starteServer();
const browser = await chromium.launch();
const befunde = [];

{
  const attrappe = new AppsScriptAttrappe();
  attrappe.profil(GAST_ADRESSE, 'approved', GAST_DATEN);
  const {kontext, seite, fehler} = await neueSeite(browser, {breite: 1280, hoehe: 800, mobil: false, attrappe, localStorage: {filmGuideUserProfile_v1: profil(GAST_ADRESSE, 'Testgast', 'approved')}});
  await kontext.addInitScript(ATTRAPPE_ORDNER);
  await seite.goto(server.url);
  await warteRuhe(seite, attrappe);
  await seite.click('button[data-bereich="rollen"]:visible');
  await seite.click('#profilKnopf');
  await seite.click('[data-profil="ordner"]');
  await seite.click('#scanOrdnerKnopf');                     // Speicherort wählen
  await seite.waitForFunction(() => document.querySelector('#scanOrdnerKnopf')?.textContent === 'Ordner prüfen');
  await seite.click('#scanOrdnerKnopf');                     // prüfen
  await seite.waitForFunction(() => /Ordner anlegen|Erneut prüfen/.test(document.querySelector('#scanOrdnerKnopf')?.textContent || ''));
  const liste = await seite.$$eval('.ordner-liste li', l => l.map(x => x.textContent));
  if (JSON.stringify(liste) !== JSON.stringify(['26-08-02_Kodak_ColorPlus_200_Hasselblad_R005'])) befunde.push('Prüfen: erwartet 1 neuer Ordner mit Roll-ID, erhalten ' + JSON.stringify(liste));
  if (!(await seite.locator('#profilInhalt').innerText()).includes('1 neu, 1 vorhanden')) befunde.push('Prüfen: Zusammenfassung «1 neu, 1 vorhanden» fehlt');
  await seite.click('#scanOrdnerKnopf');                     // anlegen
  await seite.waitForFunction(() => document.querySelector('#scanOrdnerKnopf')?.textContent === 'Erneut prüfen');
  const ordner = await seite.evaluate(() => [...window.__scanWurzel.kinder.keys()].sort());
  if (JSON.stringify(ordner) !== JSON.stringify(['26-08-02_Kodak_ColorPlus_200_Hasselblad_R005', '26-09-14_Ektar_100_Mamiya_7_R001'])) befunde.push('Anlegen: ' + JSON.stringify(ordner));
  await seite.click('#scanRollId');                          // ohne Roll-ID
  await seite.click('#scanOrdnerKnopf');
  await seite.waitForFunction(() => document.querySelectorAll('.ordner-liste li').length === 2);
  const ohne = await seite.$$eval('.ordner-liste li', l => l.map(x => x.textContent).sort());
  if (JSON.stringify(ohne) !== JSON.stringify(['26-08-02_Kodak_ColorPlus_200_Hasselblad', '26-09-14_Ektar_100_Mamiya_7'])) befunde.push('Ohne Roll-ID: ' + JSON.stringify(ohne));
  const posts = attrappe.anfragen.filter(a => a.methode === 'POST').length;
  if (posts) befunde.push(`${posts} Änderung(en) ans Apps Script gesendet`);
  befunde.push(...fehler);
  await kontext.close();
}

{
  /* am iPhone nicht sichtbar */
  const attrappe = new AppsScriptAttrappe();
  attrappe.profil(GAST_ADRESSE, 'approved', GAST_DATEN);
  const {kontext, seite} = await neueSeite(browser, {attrappe, localStorage: {filmGuideUserProfile_v1: profil(GAST_ADRESSE, 'Testgast', 'approved')}});
  await kontext.addInitScript(ATTRAPPE_ORDNER);
  await seite.goto(server.url);
  await warteRuhe(seite, attrappe);
  await seite.click('.leiste [data-bereich="rollen"]');
  await seite.click('#profilKnopf');
  if (await seite.locator('[data-profil="ordner"]').count()) befunde.push('Am iPhone erscheint «Scan-Ordner»');
  await kontext.close();
}

await browser.close();
await server.schliessen();
if (befunde.length) {
  console.log('Scan-Ordner nicht bestanden:\n' + befunde.map(b => '  - ' + b).join('\n'));
  process.exit(1);
}
console.log('Scan-Ordner bestanden: gleiche Ordner wie der Rollordner-Dienst, vorhandene bleiben, am iPhone nicht sichtbar.');
