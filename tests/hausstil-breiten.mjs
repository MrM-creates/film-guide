/* npm run test:hausstil · Breiten-Lauf des Hausstils (320–1440 px, Gerätegrössen hoch und quer).
   Startet den Testserver mit der Attrappe im Browser und ruft breiten-pruefung.mjs pro Profil auf.
   Ergebnis in docs/hausstil-pruefung/<datum>/breiten/<profil>/BERICHT.md. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {starteServer, wurzel} from './hilfen.mjs';
import {attrappeSkript} from './attrappe-browser.mjs';

const skript = path.join(os.homedir(), '.claude/skills/hausstil/pruefung/breiten-pruefung.mjs');
const konfig = JSON.parse(fs.readFileSync(path.join(wurzel, 'tests/hausstil-breiten.json'), 'utf8'));
const heute = new Date().toLocaleDateString('sv-SE', {timeZone: 'Europe/Zurich'});
const aus = path.resolve(process.argv[2] || path.join(wurzel, 'docs/hausstil-pruefung', heute, 'breiten'));
const server = await starteServer({htmlZusatz: url => attrappeSkript(url.searchParams.get('attrappe'))});
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fsg-breiten-'));
let fehler = 0;
for (const g of konfig.gruppen) {
  const datei = path.join(tmp, `${g.profil}.json`);
  fs.writeFileSync(datei, JSON.stringify({optionen: konfig.optionen, zustaende: g.zustaende}));
  const code = await new Promise(r => {
    const p = spawn(process.execPath, [skript, `${server.url}?attrappe=${g.profil}`, datei, path.join(aus, g.profil)], {stdio: ['ignore', 'pipe', 'inherit']});
    let letzte = '';
    p.stdout.on('data', b => { letzte = String(b).trim().split('\n').pop(); });
    p.on('close', c => { console.log(`${g.profil}: ${letzte}`); r(c); });
  });
  if (code !== 0) fehler += 1;
}
fs.rmSync(tmp, {recursive: true, force: true});
await server.schliessen();
console.log(fehler ? `Breiten-Lauf NICHT BESTANDEN (${fehler} Profil(e)).` : 'Breiten-Lauf BESTANDEN für alle Profile.');
process.exit(fehler ? 1 : 0);
