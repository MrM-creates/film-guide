/* Attrappe des Apps Script im Browser, für den Breiten-Lauf (breiten-pruefung.mjs lädt die Seite ohne
   Abfangen). Der Testserver setzt sie nur ein, wenn die Adresse ?attrappe=<profil> trägt.
   Aufrufe an script.google.com beantwortet sie selbst, es geht nichts ins Netz. */
import {GAST_ADRESSE, NUTZER_ADRESSE} from './hilfen.mjs';
import {GAST_DATEN, NUTZER_DATEN, profil} from './testdaten.mjs';

export function attrappeSkript(art) {
  const profile = {
    gast: {profil: profil(GAST_ADRESSE, 'Testgast', 'approved'), daten: GAST_DATEN, status: 'approved'},
    nutzer: {profil: profil(NUTZER_ADRESSE, 'Testnutzer', 'approved'), daten: NUTZER_DATEN, status: 'approved'},
    wartet: {profil: profil(GAST_ADRESSE, 'Testgast', 'pending'), daten: {}, status: 'pending'},
    ohne: {profil: null, daten: {}, status: 'unknown'}
  };
  const p = profile[art];
  if (!p) return null;
  return `<script>
(function () {
  var p = ${JSON.stringify(p)};
  try {
    localStorage.clear();
    if (p.profil) localStorage.setItem('filmGuideUserProfile_v1', JSON.stringify(p.profil));
  } catch (e) {}
  var d = Object.assign({rolls: [], cameras: [], lenses: [], cameraLenses: []}, p.daten);
  var echt = window.fetch.bind(window);
  window.fetch = function (eingabe, optionen) {
    var url = String(eingabe && eingabe.url || eingabe);
    if (url.indexOf('script.google.com') === -1) return echt(eingabe, optionen);
    var a = new URL(url).searchParams.get('action');
    var antwort = {ok: true, accessStatus: p.status, requestedAt: ''};
    if (a === 'list') antwort = p.status === 'approved' ? {rolls: d.rolls} : {ok: false, accessStatus: p.status};
    if (a === 'listCameras') antwort = {cameras: d.cameras};
    if (a === 'listLenses') antwort = {lenses: d.lenses, cameraLenses: d.cameraLenses};
    if (optionen && optionen.method === 'POST') antwort = Object.assign({ok: true, accessStatus: p.status}, d);
    return Promise.resolve(new Response(JSON.stringify(antwort), {status: 200, headers: {'content-type': 'application/json'}}));
  };
})();
</script>`;
}
