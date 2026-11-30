/* Rollordner-Seite: merkt sich die eingetragene Adresse, ein Profil des Film Stock Guide hat Vorrang.
   Der lokale Dienst läuft im Test nicht; die Seite fällt auf ihre Vorgaben zurück. */
import {ladePlaywright, starteServer, neueSeite} from './hilfen.mjs';

const {chromium} = ladePlaywright();
const server = await starteServer();
const browser = await chromium.launch();
const befunde = [];
const url = server.url + 'roll-folders.html';

async function feld(seite) {
  await seite.waitForFunction(() => document.querySelector('#targetDir').value !== '');
  return seite.inputValue('#userEmail');
}

{
  const {kontext, seite} = await neueSeite(browser, {breite: 1280, hoehe: 800});
  await seite.route('**/api/**', r => r.fulfill({status: 404, body: '{}'}));
  await seite.goto(url);
  if (await feld(seite) !== '') befunde.push('ohne Profil und ohne gemerkte Adresse ist das Feld nicht leer');
  await seite.fill('#userEmail', 'rollen@example.invalid');
  await seite.locator('#userEmail').dispatchEvent('change');
  await seite.reload();
  if (await feld(seite) !== 'rollen@example.invalid') befunde.push('die eingetragene Adresse wird nach dem Neuladen nicht wieder eingesetzt');
  await seite.evaluate(() => localStorage.setItem('filmGuideUserProfile_v1', JSON.stringify({email: 'profil@example.invalid'})));
  await seite.reload();
  if (await feld(seite) !== 'profil@example.invalid') befunde.push('das Profil des Film Stock Guide hat keinen Vorrang');
  await seite.evaluate(() => localStorage.removeItem('filmGuideUserProfile_v1'));
  await seite.fill('#userEmail', 'vorschau@example.invalid');
  await seite.click('#previewBtn');
  await seite.reload();
  if (await feld(seite) !== 'vorschau@example.invalid') befunde.push('die Adresse wird beim Prüfen nicht gemerkt');
  await kontext.close();
}

await browser.close();
await server.schliessen();
if (befunde.length) {
  console.log('Rollordner-Seite nicht bestanden:\n' + befunde.map(b => '  - ' + b).join('\n'));
  process.exit(1);
}
console.log('Rollordner-Seite bestanden: Adresse gemerkt, Profil hat Vorrang.');
