/* Prüfung der Filmdaten: `npm run filme -- --check` gegen den Fundus-Stand, aus dem die Kopie stammt.
   Die Kopie in data/ hält den Fundus-Commit fest (fundus_commit). Geprüft wird gegen genau diesen Stand,
   damit spätere Commits in Fundus (z. B. nur Dokumente) den Test nicht rot machen. Dafür entsteht ein
   leichter Klon im Temp-Ordner (git clone --shared, nur katalog/ und ausruestung/), Fundus selbst
   wird nicht verändert. Danach als Hinweis die Prüfung gegen den aktuellen Fundus-Stand. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';
import {wurzel} from './hilfen.mjs';

const quelle = process.env.FUNDUS_QUELLE || '/Volumes/Interne SSD/Bildsammlung';
const commit = JSON.parse(fs.readFileSync(path.join(wurzel, 'data/films.json'), 'utf8')).fundus_commit;
const commitAusruestung = JSON.parse(fs.readFileSync(path.join(wurzel, 'data/ausruestung.json'), 'utf8')).fundus_commit;

if (!fs.existsSync(quelle)) {
  console.log(`Datenprüfung übersprungen: Fundus nicht gefunden (${quelle}).`);
  process.exit(0);
}
if (commit !== commitAusruestung) {
  console.log(`Datenprüfung nicht bestanden: data/films.json (${commit}) und data/ausruestung.json (${commitAusruestung}) stammen aus verschiedenen Fundus-Ständen.`);
  process.exit(1);
}

const klon = fs.mkdtempSync(path.join(os.tmpdir(), 'fsg-fundus-'));
try {
  const git = (...args) => execFileSync('git', args, {cwd: klon, stdio: 'pipe'});
  execFileSync('git', ['clone', '-q', '--shared', '--no-checkout', quelle, klon], {stdio: 'pipe'});
  git('sparse-checkout', 'set', '--no-cone', '/katalog/', '/ausruestung/');
  git('checkout', '-q', commit);
  const lauf = spawnSync(process.execPath, ['scripts/filme-aus-fundus.mjs', '--check', '--quelle', klon], {cwd: wurzel, encoding: 'utf8'});
  process.stdout.write(lauf.stdout);
  process.stderr.write(lauf.stderr);
  if (lauf.status !== 0) {
    console.log(`Datenprüfung nicht bestanden: Die Kopie weicht vom Fundus-Stand ${commit.slice(0, 7)} ab.`);
    process.exit(1);
  }
} finally {
  fs.rmSync(klon, {recursive: true, force: true});
}

const aktuell = spawnSync(process.execPath, ['scripts/filme-aus-fundus.mjs', '--check'], {cwd: wurzel, encoding: 'utf8'});
const hinweis = aktuell.status === 0 ? 'entspricht auch dem aktuellen Fundus-Stand' : `aktueller Fundus-Stand: ${(aktuell.stderr || aktuell.stdout).trim()}`;
console.log(`Datenprüfung bestanden: data/ entspricht Fundus ${commit.slice(0, 7)} (${hinweis}).`);
