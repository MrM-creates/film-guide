/* Vorschau im WLAN, nur lokal: npm run vorschau [-- port]
   Liefert den Projektordner unverändert aus (echte Daten, echtes Apps Script).
   Standard-Port 4190. Belegt sind 4173 (Rollordner-Dienst) und 4180 (Fundus). */
import net from 'node:net';
import os from 'node:os';
import {starteServer} from '../tests/hilfen.mjs';

const RESERVIERT = {4173: 'den Rollordner-Dienst', 4180: 'Fundus'};
const port = Number(process.argv[2] || 4190);

function belegt(p, host) {
  return new Promise(resolve => {
    const s = net.connect({port: p, host});
    s.once('connect', () => { s.destroy(); resolve(true); });
    s.once('error', () => resolve(false));
  });
}

function abbrechen(text) {
  console.error(`Die Vorschau startet nicht: ${text}`);
  process.exit(1);
}

if (RESERVIERT[port]) abbrechen(`Port ${port} ist für ${RESERVIERT[port]} reserviert. Starte ohne Angabe (Port 4190) oder wähle einen anderen Port, z. B. npm run vorschau -- 4191.`);
if (await belegt(port, '127.0.0.1')) abbrechen(`Port ${port} ist schon belegt, vielleicht läuft die Vorschau bereits. Beende das andere Programm oder wähle einen anderen Port, z. B. npm run vorschau -- ${port + 1}.`);

try {
  await starteServer({ersetzePruefsumme: false, port, host: '0.0.0.0'});
} catch (fehler) {
  abbrechen(fehler.code === 'EADDRINUSE'
    ? `Port ${port} ist schon belegt. Beende das andere Programm oder wähle einen anderen Port, z. B. npm run vorschau -- ${port + 1}.`
    : String(fehler.message || fehler));
}
const adressen = Object.values(os.networkInterfaces()).flat().filter(a => a && a.family === 'IPv4' && !a.internal).map(a => a.address);
console.log(`Film Stock Guide läuft: ${adressen.map(a => `http://${a}:${port}/`).join(', ') || `http://127.0.0.1:${port}/`}`);
console.log('Beenden mit Ctrl-C.');
