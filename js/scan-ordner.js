/* Film Stock Guide · Scan-Ordner
   Legt auf der Foto-SSD für jede entwickelte Rolle einen Ordner an, wie der Rollordner-Dienst
   (tools/create-developed-roll-folders.mjs): Ordnername der Rolle, mit angehängter Roll-ID,
   vorhandene Ordner bleiben, gelöscht wird nichts.
   Nur am Computer in Chrome oder Edge (File System Access API). Speicherort und Einstellung
   gelten pro Gerät; der gewählte Ordner bleibt im Browser (IndexedDB), nichts geht ins Netz. */

const SCAN_KEY = 'filmGuideScanOrdner_v1';
const SCAN_STATUS = 'Entwickelt';
const scanOrdner = {griff: null, geladen: false, plan: null, ergebnis: null, fehler: '', laeuft: false, meldung: null};

/* Sobald eine Rolle als entwickelt markiert wird: ihren Ordner gleich anlegen, wenn am Computer
   ein Speicherort gewählt ist. Die Meldung steht danach in der Rolle. */
async function scanOrdnerAutomatisch(roll) {
    if (!scanOrdnerMoeglich() || !String(roll.name || '').trim()) return;
    const griff = await scanGriffLaden();
    if (!griff) return;
    const name = scanOrdnerName(roll, scanEinstellungen().rollId);
    const melden = (art, text) => {
        scanOrdner.meldung = {rollId: roll.id, art, text};
        if (typeof rolleSeiteZeichnen === 'function' && offeneRolleId === roll.id) rolleSeiteZeichnen();
    };
    try {
        if (!await scanZugriff(griff)) return melden('warn', 'Scan-Ordner nicht angelegt: Chrome hat den Zugriff auf den Speicherort nicht erlaubt. Lege ihn unter «Profil › Scan-Ordner» an.');
        try {
            await griff.getDirectoryHandle(name);
            return melden('info', `Schon vorhanden: ${name}`);
        } catch (fehler) {
            if (fehler?.name !== 'NotFoundError') throw fehler;
        }
        await griff.getDirectoryHandle(name, {create: true});
        melden('info', `Angelegt in «${griff.name}»: ${name}`);
    } catch {
        melden('warn', `Scan-Ordner nicht angelegt: «${griff.name}» ist nicht erreichbar. Schliesse die Foto-SSD an und lege ihn unter «Profil › Scan-Ordner» an.`);
    }
}

function scanMeldungHtml(rollId) {
    const m = scanOrdner.meldung;
    if (!m || m.rollId !== rollId) return '';
    return `<p class="hs-hinweis${m.art === 'warn' ? ' hs-hinweis--warn' : ''} scan-meldung"><span><b>${m.art === 'warn' ? 'Hinweis.' : 'Scan-Ordner.'}</b> ${escapeHtml(m.text)}</span></p>`;
}

function scanOrdnerMoeglich() {
    return typeof window.showDirectoryPicker === 'function' && !window.matchMedia('(pointer: coarse)').matches;
}

function scanEinstellungen() {
    try { return {rollId: true, ...JSON.parse(localStorage.getItem(SCAN_KEY) || '{}')}; } catch { return {rollId: true}; }
}
function scanEinstellungenSichern(werte) {
    try { localStorage.setItem(SCAN_KEY, JSON.stringify({...scanEinstellungen(), ...werte})); } catch { /* ohne Speicher gilt die Vorgabe */ }
}

/* gewählter Ordner: im Browser gemerkt (IndexedDB), sonst nur für diese Sitzung */
function scanDb() {
    return new Promise((resolve, reject) => {
        const anfrage = indexedDB.open('filmGuide', 1);
        anfrage.onupgradeneeded = () => anfrage.result.createObjectStore('griffe');
        anfrage.onsuccess = () => resolve(anfrage.result);
        anfrage.onerror = () => reject(anfrage.error);
    });
}
async function scanGriffLaden() {
    if (scanOrdner.geladen) return scanOrdner.griff;
    scanOrdner.geladen = true;
    try {
        const db = await scanDb();
        scanOrdner.griff = await new Promise(resolve => {
            const a = db.transaction('griffe').objectStore('griffe').get('scanOrdner');
            a.onsuccess = () => resolve(a.result || null);
            a.onerror = () => resolve(null);
        });
    } catch { /* ohne IndexedDB: Ordner pro Sitzung wählen */ }
    return scanOrdner.griff;
}
async function scanGriffSichern(griff) {
    scanOrdner.griff = griff;
    try {
        const db = await scanDb();
        await new Promise((resolve, reject) => {
            const t = db.transaction('griffe', 'readwrite');
            t.objectStore('griffe').put(griff, 'scanOrdner');
            t.oncomplete = resolve;
            t.onerror = () => reject(t.error);
        });
    } catch { /* bleibt für diese Sitzung gewählt */ }
}

/* Ordnername wie beim Rollordner-Dienst; Schrägstriche werden zu Bindestrichen */
function scanOrdnerName(roll, mitRollId) {
    const name = String(roll.name || '').trim();
    const code = String(getRollCode(roll) || '').trim();
    const ordner = mitRollId && code && !name.endsWith(`_${code}`) ? `${name}_${code}` : name;
    return ordner.trim().replace(/[/\\]/g, '-').replace(/\0/g, '');
}

function scanOrdnerZeile() {
    if (!scanOrdnerMoeglich()) return '';
    if (!scanOrdner.geladen) scanGriffLaden().then(() => { if (profilAnsicht === 'uebersicht' && $('blattProfil').open) profilZeigen('uebersicht'); });
    return `<li data-hs-nur-desktop><button type="button" class="zeile zeile--blatt" data-profil="ordner">
        <span class="zeile__text"><span class="zeile__titel">Scan-Ordner</span></span>
        <span class="zeile__wert">${escapeHtml(scanOrdner.griff ? scanOrdner.griff.name : 'Einrichten')}</span>${symbol('weiter')}
    </button></li>`;
}

function scanOrdnerZeigen(kopf, inhalt, aktion) {
    if (!scanOrdner.geladen) scanGriffLaden().then(() => { if (profilAnsicht === 'ordner') profilZeigen('ordner'); });
    const e = scanEinstellungen();
    const griff = scanOrdner.griff;
    const plan = scanOrdner.plan;
    const beispiel = rollsData.find(r => String(r.name || '').trim());
    kopf.innerHTML = kopfZeile(zurueckZu('uebersicht', 'Profil'), 'Scan-Ordner', '');
    let ergebnis = '';
    if (scanOrdner.fehler) {
        ergebnis = `<p class="hs-hinweis hs-hinweis--fehler"><span><b>Fehler.</b> ${escapeHtml(scanOrdner.fehler)}</span></p>`;
    } else if (scanOrdner.ergebnis) {
        ergebnis = `<p class="hs-hinweis"><span><b>Fertig.</b> ${scanOrdner.ergebnis.angelegt === 1 ? '1 Ordner' : `${scanOrdner.ergebnis.angelegt} Ordner`} angelegt in «${escapeHtml(griff?.name || '')}».</span></p>`;
    } else if (plan) {
        const teile = [`${plan.neu.length} neu`, `${plan.vorhanden} vorhanden`];
        if (plan.uebersprungen.length) teile.push(`${plan.uebersprungen.length} übersprungen`);
        ergebnis = `
            <section class="abschnitt">
                <h3 class="abschnitt__titel">Geprüft · ${plan.rollen} entwickelte Rollen</h3>
                <p><b>${escapeHtml(teile.join(', '))}.</b>${plan.neu.length ? ' Diese Ordner entstehen:' : ' Alle Ordner sind schon da.'}</p>
                ${plan.neu.length ? `<ul class="ordner-liste">${plan.neu.map(n => `<li class="zahl">${escapeHtml(n)}</li>`).join('')}</ul>` : ''}
                ${plan.uebersprungen.length ? `<p class="hs-hilfe">Übersprungen: ${escapeHtml(plan.uebersprungen.join(', '))}. Dort liegt schon eine Datei mit diesem Namen.</p>` : ''}
            </section>`;
    }
    inhalt.innerHTML = `
        <p class="blatt__hinweis">Markierst du an diesem Computer eine Rolle als entwickelt, entsteht ihr Ordner auf der Foto-SSD von selbst, benannt nach ihrem Ordnernamen. Für Rollen, die du am iPhone weitergeschaltet hast, tippe hier auf «Ordner prüfen». Vorhandene Ordner bleiben, gelöscht wird nichts.</p>
        <ul class="zeilen">
            <li><div class="zeile zeile--blatt">
                <span class="zeile__text"><span class="zeile__titel">Speicherort</span><span class="zeile__meta">${escapeHtml(griff ? griff.name : 'Noch nicht gewählt')}</span></span>
                ${griff ? '<button type="button" class="hs-btn" data-aktion="ordner-waehlen">Ändern</button>' : ''}
            </div></li>
        </ul>
        <div class="haken-liste">
            <label class="haken"><input type="checkbox" id="scanRollId" ${e.rollId ? 'checked' : ''}><span>Roll-ID an den Ordnernamen anhängen</span></label>
        </div>
        ${beispiel ? `<p class="hs-hilfe">Beispiel: <span class="zahl">${escapeHtml(scanOrdnerName(beispiel, e.rollId))}</span></p>` : ''}
        <p class="hs-hilfe">Gilt nur auf diesem Gerät. Am Mac mini und am MacBook wählst du den Ordner je einmal.</p>
        ${ergebnis}`;
    let knopf;
    if (!griff) knopf = 'Speicherort wählen';
    else if (plan && plan.neu.length && !scanOrdner.ergebnis) knopf = plan.neu.length === 1 ? '1 Ordner anlegen' : `${plan.neu.length} Ordner anlegen`;
    else if (plan || scanOrdner.ergebnis) knopf = 'Erneut prüfen';
    else knopf = 'Ordner prüfen';
    aktion.innerHTML = `<button type="submit" class="hs-btn hs-btn--haupt" id="scanOrdnerKnopf" ${scanOrdner.laeuft ? 'disabled' : ''}>${escapeHtml(knopf)}</button>`;
}

function scanNeuZeichnen() { if (profilAnsicht === 'ordner') profilZeigen('ordner'); }

async function scanOrdnerWaehlen() {
    try {
        const griff = await window.showDirectoryPicker({id: 'scan-ordner', mode: 'readwrite', startIn: scanOrdner.griff || 'documents'});
        await scanGriffSichern(griff);
        Object.assign(scanOrdner, {plan: null, ergebnis: null, fehler: ''});
    } catch (fehler) {
        if (fehler?.name !== 'AbortError') scanOrdner.fehler = 'Der Ordner konnte nicht gewählt werden. Versuche es erneut oder wähle einen anderen Ordner.';
    }
    scanNeuZeichnen();
}

async function scanZugriff(griff) {
    const art = {mode: 'readwrite'};
    if ((await griff.queryPermission?.(art)) === 'granted') return true;
    return (await griff.requestPermission?.(art)) === 'granted';
}

async function scanOrdnerPruefen() {
    const griff = scanOrdner.griff;
    if (!await scanZugriff(griff)) throw new Error('Der Film Stock Guide darf in diesem Ordner nichts anlegen. Erlaube den Zugriff, wenn Chrome danach fragt.');
    try {
        for await (const _ of griff.keys()) break;
    } catch {
        throw new Error(`Der Ordner «${griff.name}» ist nicht erreichbar. Schliesse die Foto-SSD an oder wähle den Speicherort neu.`);
    }
    if (hasRollsApi()) await fetchRollsFromSync({silent: true});
    const mitRollId = scanEinstellungen().rollId;
    const rollen = rollsData.filter(r => String(r.status || '').trim() === SCAN_STATUS && String(r.name || '').trim());
    const plan = {rollen: rollen.length, neu: [], vorhanden: 0, uebersprungen: []};
    const gesehen = new Set();
    for (const roll of rollen) {
        const name = scanOrdnerName(roll, mitRollId);
        if (!name || gesehen.has(name)) continue;
        gesehen.add(name);
        try {
            await griff.getDirectoryHandle(name);
            plan.vorhanden += 1;
        } catch (fehler) {
            if (fehler?.name === 'NotFoundError') plan.neu.push(name);
            else if (fehler?.name === 'TypeMismatchError') plan.uebersprungen.push(name);
            else throw new Error(`«${name}» konnte nicht geprüft werden. Prüfe, ob die Foto-SSD angeschlossen ist.`);
        }
    }
    return plan;
}

async function scanOrdnerAnlegen(plan) {
    let angelegt = 0;
    for (const name of plan.neu) {
        try {
            await scanOrdner.griff.getDirectoryHandle(name, {create: true});
            angelegt += 1;
        } catch {
            throw new Error(`Der Ordner «${name}» konnte nicht angelegt werden (${angelegt} angelegt). Prüfe, ob die Foto-SSD angeschlossen ist und genug Platz hat.`);
        }
    }
    return {angelegt};
}

async function scanOrdnerAktion(event) {
    event?.preventDefault?.();
    if (scanOrdner.laeuft) return;
    if (!scanOrdner.griff) return scanOrdnerWaehlen();
    scanOrdner.laeuft = true;
    scanOrdner.fehler = '';
    scanNeuZeichnen();
    try {
        if (scanOrdner.plan && scanOrdner.plan.neu.length && !scanOrdner.ergebnis) {
            scanOrdner.ergebnis = await scanOrdnerAnlegen(scanOrdner.plan);
        } else {
            scanOrdner.ergebnis = null;
            scanOrdner.plan = await scanOrdnerPruefen();
        }
    } catch (fehler) {
        scanOrdner.fehler = fehler?.message || 'Unbekannter Fehler. Versuche es erneut.';
    }
    scanOrdner.laeuft = false;
    scanNeuZeichnen();
}

document.addEventListener('click', event => {
    if (event.target.closest('[data-aktion="ordner-waehlen"]')) scanOrdnerWaehlen();
});
document.addEventListener('change', event => {
    if (event.target.id !== 'scanRollId') return;
    scanEinstellungenSichern({rollId: event.target.checked});
    Object.assign(scanOrdner, {plan: null, ergebnis: null, fehler: ''});
    scanNeuZeichnen();
});
