/* Vorschau im WLAN, nur lokal: node scripts/vorschau.mjs [port]
   Liefert den Projektordner unverändert aus (echte Daten, echtes Apps Script). */
import os from 'node:os';
import {starteServer} from '../tests/hilfen.mjs';

const port = Number(process.argv[2] || 4180);
await starteServer({ersetzePruefsumme: false, port, host: '0.0.0.0'});
const adressen = Object.values(os.networkInterfaces()).flat().filter(a => a && a.family === 'IPv4' && !a.internal).map(a => a.address);
console.log(`Film Stock Guide läuft: ${adressen.map(a => `http://${a}:${port}/`).join(', ') || `http://127.0.0.1:${port}/`}`);
