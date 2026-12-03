/* Film Stock Guide · Daten und Abgleich
   Unverändert aus dem FilmGuide (main 7e8cd5b) übernommen: Profil und Freigabe, Rollen, Kameras,
   Objektive, Aufrufe an das Apps Script, localStorage, Ordnername und Roll-ID.
   Abweichungen (je mit Kommentar): Knopf «Objektive» im Kopf entfällt (liegt im Blatt «Profil»),
   die Suche findet auch das Datum in der neuen Schreibweise 24.11.2026 (Begriffe aus Stufe 2),
   beim Fundus-Profil ersetzt die Antwort auf eine Rollenänderung die Kameras nicht mehr (Befund F2).
   Die Oberfläche steht in js/oberflaeche.js. */
const ROLLS_KEY = 'filmGuideRolls_v1';
const CAMERAS_KEY = 'filmGuideCameras_v1';
const LENSES_KEY = 'filmGuideLenses_v1';
const CAMERA_LENSES_KEY = 'filmGuideCameraLenses_v1';
const USER_PROFILE_KEY = 'filmGuideUserProfile_v1';
// Nach dem Deploy des Apps Scripts hier die Web-App-URL eintragen.
const ROLLS_API_URL = 'https://script.google.com/macros/s/AKfycbzLmb5a88O4PZCUvCRyzahGAxhl7hFwPs1EjyneIaaYUc6aUpghTl2Rg3tvns2ncb0ypg/exec';
let filmsData = [];
let rollsData = [];
let camerasData = [];
let lensesData = [];
let cameraLensesData = [];
let userProfile = null;
let rollStatusFilter = 'all';
let rollSortMode = 'status';
let rollSearchQuery = '';
let rollNameWasEdited = false;
let lastGeneratedRollName = '';

function hasRollsApi() {
    return Boolean(ROLLS_API_URL && ROLLS_API_URL.trim());
}

function normalizeSwissGermanText(value) {
    return String(value || '').replace(/\u00df/g, 'ss').trim();
}

function cacheRolls() {
    localStorage.setItem(ROLLS_KEY, JSON.stringify(rollsData));
}

function cacheCameras() {
    localStorage.setItem(CAMERAS_KEY, JSON.stringify(camerasData));
}

function cacheLenses() {
    localStorage.setItem(LENSES_KEY, JSON.stringify(lensesData));
}

function cacheCameraLenses() {
    localStorage.setItem(CAMERA_LENSES_KEY, JSON.stringify(cameraLensesData));
}

function normalizeEmail(value) {
    return String(value || '').trim().toLowerCase();
}

function normalizeAccessStatus(value) {
    const status = String(value || '').trim().toLowerCase();
    if (['approved', 'freigegeben', 'ja', 'yes'].includes(status)) return 'approved';
    if (['rejected', 'abgelehnt', 'nein', 'no'].includes(status)) return 'rejected';
    if (['pending', 'offen', 'wartet'].includes(status)) return 'pending';
    return status || 'unknown';
}

function getAccessStatus() {
    if (!hasUserProfile()) return 'missing_profile';
    if (!hasRollsApi()) return 'approved';
    return normalizeAccessStatus(userProfile.accessStatus);
}

function hasApprovedAccess() {
    return getAccessStatus() === 'approved';
}

function getAccessStatusText() {
    const status = getAccessStatus();
    if (status === 'approved') return 'Freigegeben';
    if (status === 'pending') return 'Freigabe offen';
    if (status === 'rejected') return 'Nicht freigegeben';
    if (status === 'missing_profile') return 'Kein Profil gesetzt';
    return 'Freigabe nicht geprüft';
}

function loadUserProfile() {
    const savedProfile = localStorage.getItem(USER_PROFILE_KEY);
    if (!savedProfile) {
        userProfile = null;
        updateProfileSummary();
        return;
    }

    try {
        const parsedProfile = JSON.parse(savedProfile);
        userProfile = {
            name: String(parsedProfile.name || '').trim(),
            email: normalizeEmail(parsedProfile.email),
            accessInfo: String(parsedProfile.accessInfo || '').trim(),
            accessStatus: normalizeAccessStatus(parsedProfile.accessStatus),
            accessRequestedAt: parsedProfile.accessRequestedAt || '',
            accessCheckedAt: parsedProfile.accessCheckedAt || ''
        };
    } catch (error) {
        console.error("Fehler beim Lesen des Profils", error);
        userProfile = null;
    }

    updateProfileSummary();
}

function saveUserProfile(profile) {
    userProfile = {
        name: String(profile.name || '').trim(),
        email: normalizeEmail(profile.email),
        accessInfo: String(profile.accessInfo || '').trim(),
        accessStatus: normalizeAccessStatus(profile.accessStatus || (hasRollsApi() ? 'pending' : 'approved')),
        accessRequestedAt: profile.accessRequestedAt || new Date().toISOString(),
        accessCheckedAt: profile.accessCheckedAt || ''
    };
    localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(userProfile));
    updateProfileSummary();
}

function updateUserAccessStatus(status, extra = {}) {
    if (!userProfile) return;
    userProfile = {
        ...userProfile,
        ...extra,
        accessStatus: normalizeAccessStatus(status),
        accessCheckedAt: new Date().toISOString()
    };
    localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(userProfile));
    updateProfileSummary();
}

function hasUserProfile() {
    return Boolean(userProfile && userProfile.email);
}

function attachCurrentUser(roll) {
    if (!hasUserProfile()) return roll;
    return {
        ...roll,
        userEmail: normalizeEmail(roll.userEmail || roll['User Email'] || userProfile.email),
        userName: roll.userName || roll['User Name'] || userProfile.name || ''
    };
}

function isCurrentUserRoll(roll) {
    if (!hasUserProfile()) return true;
    const rollEmail = normalizeEmail(roll.userEmail || roll['User Email'] || roll.email || roll.Mail);
    return !rollEmail || rollEmail === userProfile.email;
}

function attachCurrentUserCamera(camera) {
    if (!hasUserProfile()) return camera;
    return {
        ...camera,
        userEmail: normalizeEmail(camera.userEmail || camera['User Email'] || userProfile.email),
        userName: camera.userName || camera['User Name'] || userProfile.name || ''
    };
}

function isCurrentUserCamera(camera) {
    if (!hasUserProfile()) return true;
    const cameraEmail = normalizeEmail(camera.userEmail || camera['User Email'] || camera.email || camera.Mail);
    return !cameraEmail || cameraEmail === userProfile.email;
}

function attachCurrentUserLens(lens) {
    if (!hasUserProfile()) return lens;
    return {
        ...lens,
        userEmail: normalizeEmail(lens.userEmail || lens['User Email'] || userProfile.email),
        userName: lens.userName || lens['User Name'] || userProfile.name || ''
    };
}

function attachCurrentUserCameraLens(mapping) {
    if (!hasUserProfile()) return mapping;
    return {
        ...mapping,
        userEmail: normalizeEmail(mapping.userEmail || mapping['User Email'] || userProfile.email),
        userName: mapping.userName || mapping['User Name'] || userProfile.name || ''
    };
}

function isCurrentUserLens(lens) {
    if (!hasUserProfile()) return true;
    const lensEmail = normalizeEmail(lens.userEmail || lens['User Email'] || lens.email || lens.Mail);
    return !lensEmail || lensEmail === userProfile.email;
}

function isCurrentUserCameraLens(mapping) {
    if (!hasUserProfile()) return true;
    const mappingEmail = normalizeEmail(mapping.userEmail || mapping['User Email'] || mapping.email || mapping.Mail);
    return !mappingEmail || mappingEmail === userProfile.email;
}

function getRollCode(roll) {
    return getRollValue(roll, ['rollCode', 'Roll ID', 'Roll-ID', 'Rollen-ID']);
}

function getRollCodeNumber(roll) {
    const match = String(getRollCode(roll) || '').match(/^R(\d+)$/i);
    return match ? Number(match[1]) : 0;
}

function formatRollCode(number) {
    return `R${String(number).padStart(3, '0')}`;
}

function generateNextRollCode(existingRolls) {
    const highestNumber = existingRolls.reduce((highest, roll) => Math.max(highest, getRollCodeNumber(roll)), 0);
    return formatRollCode(highestNumber + 1);
}

function ensureUserRollCodes(rolls) {
    const usedCodes = new Set();
    const nextRolls = [...rolls]
        .sort((a, b) => getRollSortDateValue(a).localeCompare(getRollSortDateValue(b)) || String(a.id || '').localeCompare(String(b.id || '')));
    let nextNumber = nextRolls.reduce((highest, roll) => Math.max(highest, getRollCodeNumber(roll)), 0) + 1;

    nextRolls.forEach(roll => {
        const currentCode = getRollCode(roll);
        if (currentCode && !usedCodes.has(currentCode)) {
            roll.rollCode = currentCode;
            usedCodes.add(currentCode);
            return;
        }

        let nextCode = formatRollCode(nextNumber);
        while (usedCodes.has(nextCode)) {
            nextNumber += 1;
            nextCode = formatRollCode(nextNumber);
        }
        roll.rollCode = nextCode;
        usedCodes.add(nextCode);
        nextNumber += 1;
    });

    return rolls;
}

function normalizeRollFormat(value) {
    const rawFormat = String(value || '').trim();
    const compactFormat = rawFormat.toLowerCase().replace(/\s+/g, '');
    if (!compactFormat) return '';
    if (compactFormat === '35mm' || compactFormat === '35' || compactFormat === '135mm') return '135';
    if (compactFormat === 'kleinbild') return '135';
    if (compactFormat === '120mm' || compactFormat === 'mittelformat6×6') return '120';
    if (compactFormat === 'sheet') return 'Sheet';
    if (compactFormat.includes('4x5') || compactFormat.includes('4×5')) return '4x5';
    if (compactFormat.includes('8x10') || compactFormat.includes('8×10')) return '8x10';
    if (compactFormat.includes('instax')) return 'Instax';
    return rawFormat;
}

function mergeSyncedRolls(syncedRolls) {
    const mergedRolls = syncedRolls
        .filter(roll => roll && roll.id)
        .filter(isCurrentUserRoll)
        .map(serverRoll => {
            const localRoll = rollsData.find(item => item.id === serverRoll.id) || {};
            const mergedRoll = attachCurrentUser({ ...localRoll, ...serverRoll });

            ['format', 'ratedIso', 'note', 'process', 'rollCode', 'cameraId'].forEach(key => {
                if (!serverRoll[key] && localRoll[key]) {
                    mergedRoll[key] = localRoll[key];
                }
            });

            if (!serverRoll.loadedAt && localRoll.loadedAt) mergedRoll.loadedAt = localRoll.loadedAt;
            if (!serverRoll.createdAt && localRoll.createdAt) mergedRoll.createdAt = localRoll.createdAt;
            if (!serverRoll.updatedAt && localRoll.updatedAt) mergedRoll.updatedAt = localRoll.updatedAt;
            mergedRoll.format = normalizeRollFormat(mergedRoll.format);
            return mergedRoll;
        });
    return ensureUserRollCodes(mergedRolls);
}

function mergeSyncedCameras(syncedCameras) {
    return syncedCameras
        .filter(camera => camera && camera.id)
        .filter(isCurrentUserCamera)
        .map(serverCamera => {
            const localCamera = camerasData.find(item => item.id === serverCamera.id) || {};
            return attachCurrentUserCamera({ ...localCamera, ...serverCamera });
        })
        .sort((a, b) => getCameraLabel(a).localeCompare(getCameraLabel(b)));
}

function mergeSyncedLenses(syncedLenses) {
    return syncedLenses
        .filter(lens => lens && lens.id)
        .filter(isCurrentUserLens)
        .map(serverLens => {
            const localLens = lensesData.find(item => item.id === serverLens.id) || {};
            return attachCurrentUserLens({ ...localLens, ...serverLens });
        })
        .sort((a, b) => getLensLabel(a).localeCompare(getLensLabel(b)));
}

function mergeSyncedCameraLenses(syncedCameraLenses) {
    return syncedCameraLenses
        .filter(mapping => mapping && mapping.cameraId && mapping.lensId)
        .filter(isCurrentUserCameraLens)
        .map(attachCurrentUserCameraLens);
}

function loadRolls() {
    const savedRolls = localStorage.getItem(ROLLS_KEY);
    if (!savedRolls) {
        rollsData = [];
        renderRolls();
    } else {
        try {
            rollsData = JSON.parse(savedRolls)
                .filter(isCurrentUserRoll)
                .map(attachCurrentUser);
            ensureUserRollCodes(rollsData);
            cacheRolls();
        } catch (e) {
            console.error("Fehler beim Lesen der Rollen", e);
            rollsData = [];
        }

        renderRolls();
    }

    fetchRollsFromSync({ silent: true });
}

let ausruestungProfil = null;
const fundusProfilHash = '0d4b616dee2f4698b3b502a1e7e5a1162eaf8848e13a8c0a184392c79c49f5dd';
const fundusHinweis = 'Deine Kameras pflegst du in Fundus.';

function hatFundusAusruestung() {
    return ausruestungProfil?.art === 'fundus';
}

function darfAusruestungPflegen() {
    return ausruestungProfil?.art === 'eigen' && ausruestungProfil.email === userProfile?.email;
}

async function ausruestungLaden(pfad) {
    const antwort = await fetch(pfad, {cache: 'no-store'});
    if (!antwort.ok) throw new Error('Ausrüstung HTTP ' + antwort.status);
    return antwort.json();
}

async function loadProfileEquipment() {
    const stand = {email: userProfile?.email, art: 'laedt', bereit: false, zuordnung: null};
    ausruestungProfil = stand;
    camerasData = [];
    lensesData = [];
    cameraLensesData = [];
    try {
        const adresse = String(stand.email || '').toLowerCase().replace(/\s/g, '');
        const hash = adresse ? await crypto.subtle.digest('SHA-256', new TextEncoder().encode(adresse)) : null;
        if (ausruestungProfil !== stand || stand.email !== userProfile?.email) return;
        const hex = hash && Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
        if (hex === fundusProfilHash) {
            stand.art = 'fundus';
            const [ausruestung, zuordnung] = await Promise.all([
                ausruestungLaden('data/ausruestung.json'), ausruestungLaden('data/ausruestung-zuordnung.json')
            ]);
            if (ausruestungProfil !== stand || stand.email !== userProfile?.email) return;
            camerasData = ausruestung.kameras.map(k => ({
                ...k, name: k.anzeige, note: k.notiz
            }));
            stand.zuordnung = zuordnung;
        } else {
            stand.art = 'eigen';
                loadCameras();
            loadLenses();
        }
        stand.bereit = true;
    } catch (error) {
        if (ausruestungProfil !== stand || stand.email !== userProfile?.email) return;
        console.error('Fehler beim Laden der Ausrüstung', error);
        stand.fehler = 'Die Ausrüstung konnte nicht geladen werden. Lade die Seite neu.';
        setRollsSyncStatus(stand.fehler);
    }
    renderRolls();
}

function loadCameras() {
    const savedCameras = localStorage.getItem(CAMERAS_KEY);
    if (!savedCameras) {
        camerasData = [];
    } else {
        try {
            camerasData = JSON.parse(savedCameras)
                .filter(isCurrentUserCamera)
                .map(attachCurrentUserCamera)
                .sort((a, b) => getCameraLabel(a).localeCompare(getCameraLabel(b)));
            cacheCameras();
        } catch (error) {
            console.error("Fehler beim Lesen der Kameras", error);
            camerasData = [];
        }
    }

    fetchCamerasFromSync({ silent: true });
}

function loadLenses() {
    const savedLenses = localStorage.getItem(LENSES_KEY);
    if (!savedLenses) {
        lensesData = [];
    } else {
        try {
            lensesData = JSON.parse(savedLenses)
                .filter(isCurrentUserLens)
                .map(attachCurrentUserLens)
                .sort((a, b) => getLensLabel(a).localeCompare(getLensLabel(b)));
            cacheLenses();
        } catch (error) {
            console.error("Fehler beim Lesen der Objektive", error);
            lensesData = [];
        }
    }

    const savedCameraLenses = localStorage.getItem(CAMERA_LENSES_KEY);
    if (!savedCameraLenses) {
        cameraLensesData = [];
    } else {
        try {
            cameraLensesData = JSON.parse(savedCameraLenses)
                .filter(isCurrentUserCameraLens)
                .map(attachCurrentUserCameraLens);
            cacheCameraLenses();
        } catch (error) {
            console.error("Fehler beim Lesen der Objektivzuordnung", error);
            cameraLensesData = [];
        }
    }

    fetchLensesFromSync({ silent: true });
}

function saveRolls() {
    cacheRolls();
    renderRolls();
}

function saveCameras() {
    camerasData = camerasData.sort((a, b) => getCameraLabel(a).localeCompare(getCameraLabel(b)));
    cacheCameras();
    renderRolls();
}

function saveLenses() {
    lensesData = lensesData.sort((a, b) => getLensLabel(a).localeCompare(getLensLabel(b)));
    cacheLenses();
    cacheCameraLenses();
    renderRolls();
}

async function fetchRollsFromSync(options = {}) {
    if (!hasUserProfile()) {
        setRollsSyncStatus('Profil fehlt');
        return;
    }

    if (!hasRollsApi()) {
        setRollsSyncStatus('Lokal gespeichert');
        return;
    }

    if (!options.skipAccessCheck && !hasApprovedAccess()) {
        await fetchAccessStatusFromSync({ silent: true });
        if (!hasApprovedAccess()) {
            setRollsSyncStatus(getAccessStatusText());
            renderRolls();
            return;
        }
    }

    if (!options.silent) setRollsSyncStatus('Synchronisiere...');

    try {
        const response = await fetch(`${ROLLS_API_URL}?action=list&userEmail=${encodeURIComponent(userProfile.email)}&ts=${Date.now()}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const payload = await response.json();
        if (payload.ok === false && payload.accessStatus) {
            updateUserAccessStatus(payload.accessStatus);
            setRollsSyncStatus(getAccessStatusText());
            renderRolls();
            return;
        }
        const nextRolls = Array.isArray(payload) ? payload : (payload.rolls || []);
        rollsData = mergeSyncedRolls(nextRolls);
        cacheRolls();
        renderRolls();
        setRollsSyncStatus('Synchronisiert');
    } catch (error) {
        console.error("Fehler beim Synchronisieren der Rollen", error);
        setRollsSyncStatus('Offline: lokaler Stand');
    }
}

async function syncAllData() {
    if (!requireApprovedAccess()) return;
    await fetchCamerasFromSync();
    await fetchLensesFromSync();
    await fetchRollsFromSync();
}

async function requestAccessFromSync() {
    if (!hasUserProfile() || !hasRollsApi()) return;

    setRollsSyncStatus('Freigabe angefragt...');

    try {
        const response = await fetch(ROLLS_API_URL, {
            method: 'POST',
            body: JSON.stringify({
                action: 'requestAccess',
                userEmail: userProfile.email,
                userName: userProfile.name || '',
                accessInfo: userProfile.accessInfo || ''
            })
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const payload = await response.json();
        if (payload.ok === false) throw new Error(payload.error || 'Access request failed');
        updateUserAccessStatus(payload.accessStatus || 'pending', {
            accessRequestedAt: payload.requestedAt || userProfile.accessRequestedAt || new Date().toISOString()
        });
        setRollsSyncStatus(getAccessStatusText());
        renderRolls();
    } catch (error) {
        console.error("Fehler beim Anfragen der Freigabe", error);
        updateUserAccessStatus('unknown');
        setRollsSyncStatus('Freigabe nicht geprüft');
    }
}

async function fetchAccessStatusFromSync(options = {}) {
    if (!hasUserProfile() || !hasRollsApi()) return;

    try {
        const response = await fetch(`${ROLLS_API_URL}?action=accessStatus&userEmail=${encodeURIComponent(userProfile.email)}&ts=${Date.now()}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const payload = await response.json();
        updateUserAccessStatus(payload.accessStatus || 'unknown', {
            accessRequestedAt: payload.requestedAt || userProfile.accessRequestedAt || ''
        });
        if (!options.silent) setRollsSyncStatus(getAccessStatusText());
        renderRolls();
    } catch (error) {
        console.error("Fehler beim Prüfen der Freigabe", error);
        if (!options.silent) setRollsSyncStatus('Freigabe nicht geprüft');
    }
}

async function syncRollMutation(action, roll) {
    if (!requireApprovedAccess()) {
        setRollsSyncStatus('Profil fehlt');
        return;
    }

    if (!hasRollsApi()) {
        setRollsSyncStatus('Lokal gespeichert');
        return;
    }

    setRollsSyncStatus('Speichere...');

    try {
        const response = await fetch(ROLLS_API_URL, {
            method: 'POST',
            body: JSON.stringify({
                action,
                roll: roll ? attachCurrentUser(roll) : null,
                id: roll ? roll.id : '',
                userEmail: userProfile.email
            })
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const payload = await response.json();
        if (payload.ok === false) throw new Error(payload.error || 'Sync failed');
        if (payload.rolls) {
            rollsData = mergeSyncedRolls(payload.rolls);
            cacheRolls();
            renderRolls();
        }
        /* Befund F2: Beim Fundus-Profil bleiben die Kameras aus Fundus; die Antwort der Tabelle
           enthält nur alte Kameras von früher und würde sie bis zum Neuladen ersetzen. */
        if (Array.isArray(payload.cameras) && !hatFundusAusruestung()) {
            camerasData = mergeSyncedCameras(payload.cameras);
            cacheCameras();
        }
        setRollsSyncStatus('Synchronisiert');
    } catch (error) {
        console.error("Fehler beim Speichern der Rolle", error);
        setRollsSyncStatus('Nicht synchronisiert');
    }
}

async function fetchCamerasFromSync(options = {}) {
    if (!darfAusruestungPflegen()) return;
    const stand = ausruestungProfil;
    if (!hasUserProfile()) {
        setRollsSyncStatus('Profil fehlt');
        return;
    }

    if (!hasRollsApi()) {
        setRollsSyncStatus('Lokal gespeichert');
        return;
    }

    if (!options.skipAccessCheck && !hasApprovedAccess()) return;

    try {
        const response = await fetch(`${ROLLS_API_URL}?action=listCameras&userEmail=${encodeURIComponent(userProfile.email)}&ts=${Date.now()}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const payload = await response.json();
        if (ausruestungProfil !== stand || !darfAusruestungPflegen()) return;
        if (!Array.isArray(payload.cameras)) throw new Error('Camera sync not available');
        camerasData = mergeSyncedCameras(payload.cameras);
        cacheCameras();
        if (!options.silent) setRollsSyncStatus('Kameras synchronisiert');
    } catch (error) {
        console.error("Fehler beim Synchronisieren der Kameras", error);
        if (!options.silent) setRollsSyncStatus('Kameras lokal');
    }
}

async function fetchLensesFromSync(options = {}) {
    if (!darfAusruestungPflegen()) return;
    const stand = ausruestungProfil;
    if (!hasUserProfile()) {
        setRollsSyncStatus('Profil fehlt');
        return;
    }

    if (!hasRollsApi()) {
        setRollsSyncStatus('Lokal gespeichert');
        return;
    }

    if (!options.skipAccessCheck && !hasApprovedAccess()) return;

    try {
        const response = await fetch(`${ROLLS_API_URL}?action=listLenses&userEmail=${encodeURIComponent(userProfile.email)}&ts=${Date.now()}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const payload = await response.json();
        if (ausruestungProfil !== stand || !darfAusruestungPflegen()) return;
        if (!Array.isArray(payload.lenses)) throw new Error('Lens sync not available');
        lensesData = mergeSyncedLenses(payload.lenses);
        cameraLensesData = mergeSyncedCameraLenses(payload.cameraLenses || []);
        cacheLenses();
        cacheCameraLenses();
        if (!options.silent) setRollsSyncStatus('Objektive synchronisiert');
    } catch (error) {
        console.error("Fehler beim Synchronisieren der Objektive", error);
        if (!options.silent) setRollsSyncStatus('Objektive lokal');
    }
}

async function syncCameraMutation(action, camera) {
    if (!darfAusruestungPflegen()) return;
    if (!requireApprovedAccess()) {
        setRollsSyncStatus('Profil fehlt');
        return;
    }

    if (!hasRollsApi()) {
        setRollsSyncStatus('Lokal gespeichert');
        return;
    }

    setRollsSyncStatus('Speichere Kamera...');

    try {
        const response = await fetch(ROLLS_API_URL, {
            method: 'POST',
            body: JSON.stringify({
                action,
                camera: camera ? attachCurrentUserCamera(camera) : null,
                id: camera ? camera.id : '',
                userEmail: userProfile.email
            })
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const payload = await response.json();
        if (payload.ok === false) throw new Error(payload.error || 'Camera sync failed');
        if (Array.isArray(payload.cameras)) {
            camerasData = mergeSyncedCameras(payload.cameras);
            cacheCameras();
            renderRolls();
        }
        if (Array.isArray(payload.cameraLenses)) {
            cameraLensesData = mergeSyncedCameraLenses(payload.cameraLenses);
            cacheCameraLenses();
        }
        setRollsSyncStatus('Synchronisiert');
    } catch (error) {
        console.error("Fehler beim Speichern der Kamera", error);
        setRollsSyncStatus('Kamera nicht synchronisiert');
    }
}

async function syncLensMutation(action, lens, cameraIds = []) {
    if (!darfAusruestungPflegen()) return;
    if (!requireApprovedAccess()) {
        setRollsSyncStatus('Profil fehlt');
        return;
    }

    if (!hasRollsApi()) {
        setRollsSyncStatus('Lokal gespeichert');
        return;
    }

    setRollsSyncStatus('Speichere Objektiv...');

    try {
        const response = await fetch(ROLLS_API_URL, {
            method: 'POST',
            body: JSON.stringify({
                action,
                lens: lens ? attachCurrentUserLens(lens) : null,
                cameraIds,
                id: lens ? lens.id : '',
                userEmail: userProfile.email,
                userName: userProfile.name || ''
            })
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const payload = await response.json();
        if (payload.ok === false) throw new Error(payload.error || 'Lens sync failed');
        if (Array.isArray(payload.lenses)) {
            lensesData = mergeSyncedLenses(payload.lenses);
            cacheLenses();
        }
        if (Array.isArray(payload.cameraLenses)) {
            cameraLensesData = mergeSyncedCameraLenses(payload.cameraLenses);
            cacheCameraLenses();
        }
        setRollsSyncStatus('Synchronisiert');
    } catch (error) {
        console.error("Fehler beim Speichern des Objektivs", error);
        setRollsSyncStatus('Objektiv nicht synchronisiert');
    }
}

function escapeHtml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function getFilmById(filmId) {
    return filmsData.find(film => film.id === filmId);
}

function normalizeFilmName(value) {
    return String(value || '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ');
}

function getFilmLabel(film) {
    return film ? `${film.brand} ${film.name}`.trim() : '';
}

function getFilmByName(filmName) {
    const normalizedName = normalizeFilmName(filmName);
    if (!normalizedName) return null;
    return filmsData.find(film => {
        return normalizeFilmName(film.name) === normalizedName ||
            normalizeFilmName(getFilmLabel(film)) === normalizedName;
    }) || null;
}

function normalizeCameraName(value) {
    return String(value || '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ');
}

function getCameraLabel(camera) {
    if (!camera) return '';
    return String(camera.name || [camera.brand, camera.model].filter(Boolean).join(' ') || '').trim();
}

function getCameraById(cameraId) {
    const id = hatFundusAusruestung() ? ausruestungProfil.zuordnung?.kameraIds[cameraId] ?? cameraId : cameraId;
    return camerasData.find(camera => camera.id === id) || null;
}

function getCameraByName(cameraName) {
    const normalizedName = normalizeCameraName(cameraName);
    if (!normalizedName) return null;
    const zugeordnet = hatFundusAusruestung() && ausruestungProfil.zuordnung?.kameraNamen[normalizedName];
    if (zugeordnet) return getCameraById(zugeordnet);
    return camerasData.find(camera => normalizeCameraName(getCameraLabel(camera)) === normalizedName) || null;
}

function getRollCameraName(roll) {
    const camera = getCameraById(roll.cameraId) || getCameraByName(roll.camera);
    return camera ? getCameraLabel(camera) : String(roll.camera || '').trim();
}

function getCameraMeta(camera) {
    const lensLabels = getCameraLensLabels(camera.id);
    const lensSummary = lensLabels.slice(0, 3).join(', ') + (lensLabels.length > 3 ? ` +${lensLabels.length - 3}` : '');
    return [
        camera.format,
        hatFundusAusruestung() && camera.status === 'nicht-mehr-da' ? 'Nicht mehr da' : '',
        lensSummary,
        camera.note
    ].filter(Boolean).join(' · ');
}

function getLensLabel(lens) {
    if (!lens) return '';
    return [
        lens.brand,
        lens.name || lens.focalLength
    ].filter(Boolean).join(' ').trim();
}

function getLensById(lensId) {
    return lensesData.find(lens => lens.id === lensId) || null;
}

function getCameraLensIds(cameraId) {
    return cameraLensesData
        .filter(mapping => mapping.cameraId === cameraId)
        .map(mapping => mapping.lensId);
}

function getLensCameraIds(lensId) {
    return cameraLensesData
        .filter(mapping => mapping.lensId === lensId)
        .map(mapping => mapping.cameraId);
}

function getCameraLensLabels(cameraId) {
    return getCameraLensIds(cameraId)
        .map(getLensById)
        .filter(Boolean)
        .map(getLensLabel);
}

function getLensMeta(lens) {
    return [
        lens.focalLength,
        lens.maxAperture,
        lens.mount,
        lens.type,
        lens.character
    ].filter(Boolean).join(' · ');
}

function setLensCameraMappings(lensId, cameraIds) {
    const existingOtherMappings = cameraLensesData.filter(mapping => mapping.lensId !== lensId);
    const now = new Date().toISOString();
    const nextMappings = [...new Set(cameraIds || [])].filter(Boolean).map(cameraId => attachCurrentUserCameraLens({
        id: `${cameraId}_${lensId}`,
        cameraId,
        lensId,
        createdAt: now,
        updatedAt: now
    }));
    cameraLensesData = [...existingOtherMappings, ...nextMappings];
}

function setCameraLensMappings(cameraId, lensIds) {
    const existingOtherMappings = cameraLensesData.filter(mapping => mapping.cameraId !== cameraId);
    const now = new Date().toISOString();
    const nextMappings = [...new Set(lensIds || [])].filter(Boolean).map(lensId => attachCurrentUserCameraLens({
        id: `${cameraId}_${lensId}`,
        cameraId,
        lensId,
        createdAt: now,
        updatedAt: now
    }));
    cameraLensesData = [...existingOtherMappings, ...nextMappings];
}

async function syncLensMappingsForCamera(cameraId, previousLensIds, selectedLensIds) {
    if (!hasRollsApi()) return;
    const affectedLensIds = [...new Set([...(previousLensIds || []), ...(selectedLensIds || [])])].filter(Boolean);
    for (const lensId of affectedLensIds) {
        const lens = getLensById(lensId);
        if (lens) {
            await syncLensMutation('upsertLens', lens, getLensCameraIds(lensId));
        }
    }
}

function formatTodayForInput() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function isValidDatePart(year, month, day) {
    const fullYear = Number(year);
    const monthNumber = Number(month);
    const dayNumber = Number(day);
    return fullYear >= 1900 &&
        fullYear <= 2100 &&
        monthNumber >= 1 &&
        monthNumber <= 12 &&
        dayNumber >= 1 &&
        dayNumber <= 31;
}

function parseGoogleSheetsDateSerial(value) {
    const serial = Number(value);
    if (!Number.isFinite(serial) || serial < 20000 || serial > 80000) return null;

    const date = new Date(Date.UTC(1899, 11, 30) + Math.floor(serial) * 86400000);
    return {
        year: date.getUTCFullYear(),
        month: date.getUTCMonth() + 1,
        day: date.getUTCDate()
    };
}

function parseRollDateParts(dateValue) {
    if (!dateValue) return null;
    const rawDate = String(dateValue).trim();

    if (/^\d+(\.\d+)?$/.test(rawDate)) {
        return parseGoogleSheetsDateSerial(rawDate);
    }

    const isoMatch = rawDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (isoMatch && isValidDatePart(isoMatch[1], isoMatch[2], isoMatch[3])) {
        return {
            year: Number(isoMatch[1]),
            month: Number(isoMatch[2]),
            day: Number(isoMatch[3])
        };
    }

    const shortIsoMatch = rawDate.match(/^(\d{2})-(\d{1,2})-(\d{1,2})$/);
    if (shortIsoMatch && isValidDatePart(`20${shortIsoMatch[1]}`, shortIsoMatch[2], shortIsoMatch[3])) {
        return {
            year: Number(`20${shortIsoMatch[1]}`),
            month: Number(shortIsoMatch[2]),
            day: Number(shortIsoMatch[3])
        };
    }

    const swissMatch = rawDate.match(/^(\d{1,2})[./](\d{1,2})[./](\d{2,4})/);
    if (swissMatch) {
        const year = swissMatch[3].length === 2 ? `20${swissMatch[3]}` : swissMatch[3];
        if (isValidDatePart(year, swissMatch[2], swissMatch[1])) {
            return {
                year: Number(year),
                month: Number(swissMatch[2]),
                day: Number(swissMatch[1])
            };
        }
    }

    const parsedDate = new Date(rawDate);
    if (!Number.isNaN(parsedDate.getTime()) && isValidDatePart(parsedDate.getFullYear(), parsedDate.getMonth() + 1, parsedDate.getDate())) {
        return {
            year: parsedDate.getFullYear(),
            month: parsedDate.getMonth() + 1,
            day: parsedDate.getDate()
        };
    }

    return null;
}

function formatRollDateParts(parts, yearMode = 'short') {
    if (!parts) return '';
    const year = yearMode === 'full' ? String(parts.year) : String(parts.year).slice(-2);
    const month = String(parts.month).padStart(2, '0');
    const day = String(parts.day).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatDateForRollName(dateValue) {
    return formatRollDateParts(parseRollDateParts(dateValue), 'short');
}

function formatDateForDisplay(dateValue) {
    return formatRollDateParts(parseRollDateParts(dateValue), 'short') || 'Kein Datum';
}

function formatDateForInputValue(dateValue) {
    return formatRollDateParts(parseRollDateParts(dateValue), 'full') || formatTodayForInput();
}

function getRollDateValue(roll) {
    return roll.loadedAt ||
        roll.loaded_at ||
        roll['Loaded at'] ||
        roll['loaded at'] ||
        roll['Datum'] ||
        roll.createdAt ||
        roll.created_at ||
        roll['Created at'] ||
        roll['created at'] ||
        roll.updatedAt ||
        roll.updated_at ||
        roll['Updated at'] ||
        roll['updated at'];
}

function getRollValue(roll, keys) {
    for (const key of keys) {
        if (roll[key]) return roll[key];
    }
    return '';
}

function getRollFormat(roll) {
    return normalizeRollFormat(getRollValue(roll, ['format', 'Format']));
}

function getRollRatedIso(roll) {
    return getRollValue(roll, ['ratedIso', 'ratedISO', 'ISO eingestellt', 'ISO geratet', 'Rated ISO']);
}

function getRollNote(roll) {
    return getRollValue(roll, ['note', 'Notiz', 'notes']);
}

function getRollProcess(roll) {
    return getRollValue(roll, ['process', 'Prozess', 'Entwicklung']);
}

function rollNamePart(value, fallback) {
    const source = String(value || fallback || '').trim();
    return source
        .replace(/[^a-zA-Z0-9äöüÄÖÜ\u00df]+/g, '_')
        .replace(/^_+|_+$/g, '') || fallback;
}

function buildRollName(dateValue, filmName, cameraName) {
    const datePart = formatDateForRollName(dateValue) || formatDateForRollName(formatTodayForInput());
    const filmPart = rollNamePart(filmName, 'Film');
    const cameraPart = rollNamePart(cameraName, 'Kamera');
    return `${datePart}_${filmPart}_${cameraPart}`;
}

function getRollSearchText(roll) {
    const film = getFilmById(roll.filmId) || getFilmByName(roll.filmName);
    const cameraName = getRollCameraName(roll);
    return [
        getRollCode(roll),
        roll.name,
        roll.status,
        cameraName,
        roll.filmName,
        film ? film.brand : '',
        film ? film.name : '',
        film ? film.process : '',
        getRollDateValue(roll),
        formatDateForDisplay(getRollDateValue(roll)),
        datumAnzeige(getRollDateValue(roll)),
        formatRollDateParts(parseRollDateParts(getRollDateValue(roll)), 'full'),
        getRollFormat(roll),
        getRollRatedIso(roll),
        getRollProcess(roll),
        getRollNote(roll)
    ].join(' ').toLowerCase();
}

function rollMatchesSearch(roll) {
    if (!rollSearchQuery) return true;
    return getRollSearchText(roll).includes(rollSearchQuery);
}

function getRollSortDateValue(roll) {
    return formatRollDateParts(parseRollDateParts(getRollDateValue(roll)), 'full') || String(getRollDateValue(roll) || '');
}

function compareRollDateDesc(a, b) {
    return getRollSortDateValue(b).localeCompare(getRollSortDateValue(a));
}

function compareRollDateAsc(a, b) {
    return getRollSortDateValue(a).localeCompare(getRollSortDateValue(b));
}

function sortRollsForSearchGroup(status, rolls) {
    const sortedRolls = [...rolls];
    if (status === 'Belichtet') {
        return sortedRolls.sort(compareRollDateAsc);
    }
    if (status === 'Entwickelt') {
        return sortedRolls.sort(compareRollDateDesc);
    }
    return sortedRolls.sort((a, b) => getRollCameraName(a).localeCompare(getRollCameraName(b)) || compareRollDateDesc(a, b));
}

function syncRollNameDefault() {
    const rollNameInput = document.getElementById('rollName');
    const filmNameInput = document.getElementById('rollFilmName');
    const cameraInput = document.getElementById('rollCamera');
    const dateInput = document.getElementById('rollLoadedAt');
    if (!rollNameInput || !filmNameInput || !cameraInput || !dateInput) return;

    if (rollNameInput.value !== lastGeneratedRollName) {
        rollNameWasEdited = true;
    }

    const nextName = buildRollName(dateInput.value, filmNameInput.value, cameraInput.value);
    if (!rollNameWasEdited || rollNameInput.value === lastGeneratedRollName) {
        rollNameInput.value = nextName;
        rollNameWasEdited = false;
    }
    lastGeneratedRollName = nextName;
}

function mapFundusFilm(row) {
    const filmType = normalizeSwissGermanText(row.film_type);
    const process = normalizeSwissGermanText(row.process) ||
        (filmType === "B&W" ? "B&W" : (filmType === "Slide" ? "E-6" : "C-41"));

    return {
        id: normalizeSwissGermanText(row.id),
        brand: normalizeSwissGermanText(row.brand),
        name: normalizeSwissGermanText(row.name),
        img: row.image,
        iso: parseInt(row.iso_box, 10) || 0,
        type: filmType,
        formats: Array.isArray(row.formats) ? row.formats.map(s => normalizeRollFormat(s)).filter(Boolean) : [],
        process,
        shortDesc: normalizeSwissGermanText(row.short_description),
        specs: {
            grain: normalizeSwissGermanText(row.grain),
            exposure: normalizeSwissGermanText(row.exposure_latitude),
            exposureNote: normalizeSwissGermanText(row.exposure_note),
            saturation: normalizeSwissGermanText(row.saturation),
            tone: normalizeSwissGermanText(row.tone),
            contrast: normalizeSwissGermanText(row.contrast),
            budget: normalizeSwissGermanText(row.price_level)
        },
        uses: Array.isArray(row.use_cases) ? row.use_cases.map(s => normalizeSwissGermanText(s)).filter(Boolean) : [],
        keywords: [],
        look: {
            desc: normalizeSwissGermanText(row.look_description)
        },
        tips: {
            exposure: normalizeSwissGermanText(row.tip_exposure),
            scanning: normalizeSwissGermanText(row.tip_scan),
            dev: normalizeSwissGermanText(row.tip_development)
        }
    };
}
