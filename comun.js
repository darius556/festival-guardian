// comun.js: canal unic pentru telefon, echipaj si ecran; fara biblioteci.
// Scrie window.FG.canal: subscribe(mesaj, stare), publish(mesaj), close().
// Nu citeste/modifica Festival. ?test=1 izoleaza reteaua si taburile de productie.
(function () {
  'use strict';
  const TOPIC = 'festival-guardian-hs26-k7q9'; // acelasi canal ca dashboard-ul
  const URL_NTFY = 'https://ntfy.envs.net/' + TOPIC; // server ntfy public; ntfy.sh nu mai raspundea din reteaua noastra
  const CANAL_LOCAL = 'festival-guardian'; // compatibil cu BroadcastChannel din dashboard
  const TEST = new URLSearchParams(location.search).get('test') === '1';
  const PAUZA_INITIALA = 1000; // ms; reconectare si retry POST
  const PAUZA_MAXIMA = 30000; // ms; limita backoff SSE
  const TIMEOUT_POST = 6000; // ms pentru o incercare de publicare
  const INCERCARI_POST = 3; // doar erori temporare sau de retea
  const FEREASTRA_ECOU = 30000; // ms; acelasi mesaj primit local si prin SSE
  const MAX_MESAJE = 128; // limita memorie pentru duplicate

  // Integrare: incarcare inaintea scriptului paginii; subscribe intoarce dezabonarea.
  // Stari: conectare/conectat/reconectare/local/test. publish intoarce {transport}.
  // 'local' confirma doar trimiterea intre taburi de aceeasi origine, nu receptia.
  // Dashboard: SUBIECT_ECHIPAJ = SUBIECT_NTFY; payload-urile raman neschimbate.
  const abonati = new Set();
  const iduri = new Set();
  const recente = new Map();
  let sursa = null;
  let local = null;
  let timer = null;
  let pauza = PAUZA_INITIALA;
  let ultimulId = '';
  let stare = TEST ? 'test' : 'conectare';

  window.FG = window.FG || {};
  if (window.FG.canal) return;

  function anunta(valoare) {
    stare = valoare;
    abonati.forEach(function (a) { if (a.stare) a.stare(valoare); });
  }

  function primeste(mesaj, transport, id) {
    if (typeof mesaj !== 'string' && (!mesaj || typeof mesaj !== 'object')) return;
    if (id && iduri.has(id)) return;
    if (id) {
      iduri.add(id);
      if (iduri.size > MAX_MESAJE) iduri.delete(iduri.values().next().value);
    }
    const cheie = typeof mesaj === 'string' ? mesaj : JSON.stringify(mesaj);
    const anterior = recente.get(cheie);
    if (anterior && anterior.transport !== transport && Date.now() - anterior.timp < FEREASTRA_ECOU) return;
    recente.delete(cheie);
    recente.set(cheie, { transport: transport, timp: Date.now() });
    if (recente.size > MAX_MESAJE) recente.delete(recente.keys().next().value);
    abonati.forEach(function (a) { a.mesaj(mesaj); });
  }

  function deschideLocal() {
    if (local || !window.BroadcastChannel) return;
    try {
      local = new BroadcastChannel(CANAL_LOCAL + (TEST ? '-test' : ''));
      local.onmessage = function (e) { primeste(e.data, 'local'); };
    } catch (_) { local = null; }
  }

  function citesteEveniment(e) {
    try {
      const pachet = JSON.parse(e.data);
      if (!pachet || pachet.event !== 'message') return;
      ultimulId = pachet.id || ultimulId;
      primeste(pachet.message, 'ntfy', pachet.id);
    } catch (_) { /* Ignora keepalive si datele invalide. */ }
  }

  function reconecteaza() {
    if (sursa) sursa.close();
    sursa = null;
    anunta('reconectare');
    clearTimeout(timer);
    timer = setTimeout(conecteaza, pauza);
    pauza = Math.min(pauza * 2, PAUZA_MAXIMA);
  }

  function conecteaza() {
    timer = null;
    if (!abonati.size || TEST || sursa) return;
    if (!window.EventSource) { anunta('local'); return; }
    const reluare = ultimulId ? '?since=' + encodeURIComponent(ultimulId) : '';
    try { sursa = new EventSource(URL_NTFY + '/sse' + reluare); }
    catch (_) { reconecteaza(); return; }
    sursa.onopen = function () { pauza = PAUZA_INITIALA; anunta('conectat'); };
    sursa.onmessage = citesteEveniment;
    sursa.onerror = reconecteaza; // inchide SSE: o singura bucla de reconectare
  }

  function opreste() {
    clearTimeout(timer);
    timer = null;
    if (sursa) sursa.close();
    if (local) local.close();
    sursa = local = null;
    pauza = PAUZA_INITIALA;
  }

  function subscribe(mesaj, laStare) {
    const abonat = { mesaj: mesaj, stare: laStare };
    abonati.add(abonat);
    deschideLocal();
    if (laStare) laStare(stare);
    if (!sursa && !timer) conecteaza();
    return function () {
      abonati.delete(abonat);
      if (!abonati.size) opreste();
    };
  }

  async function trimitePost(mesaj) {
    const control = new AbortController();
    const timeout = setTimeout(function () { control.abort(); }, TIMEOUT_POST);
    try {
      const raspuns = await fetch(URL_NTFY, { method: 'POST', body: mesaj, signal: control.signal });
      if (!raspuns.ok) {
        const eroare = new Error('Publicare esuata: ' + raspuns.status);
        eroare.permanenta = raspuns.status < 500 && raspuns.status !== 429 && raspuns.status !== 408;
        throw eroare;
      }
    } finally { clearTimeout(timeout); }
  }

  function publicaLocal(mesaj) {
    deschideLocal();
    if (!local) return false;
    try { local.postMessage(mesaj); return true; }
    catch (_) { return false; }
  }

  async function publish(mesaj) {
    const text = typeof mesaj === 'string' ? mesaj : JSON.stringify(mesaj);
    const livratLocal = publicaLocal(text); // o singura data, indiferent de retry
    if (TEST) { primeste(text, 'local'); return { transport: 'test' }; }
    let eroare;
    for (let i = 0; i < INCERCARI_POST; i++) {
      try { await trimitePost(text); return { transport: 'ntfy' }; }
      catch (e) {
        eroare = e;
        if (e.permanenta) throw e;
        if (i + 1 < INCERCARI_POST) await new Promise(function (gata) {
          setTimeout(gata, PAUZA_INITIALA * Math.pow(2, i));
        });
      }
    }
    if (livratLocal) return { transport: 'local' }; // nu confirma livrarea la distanta
    throw eroare;
  }

  function close() {
    abonati.clear();
    opreste();
    iduri.clear();
    recente.clear();
    ultimulId = '';
  }

  window.FG.canal = { topic: TOPIC, subscribe: subscribe, publish: publish, close: close };
  window.addEventListener('pagehide', opreste);
  window.addEventListener('pageshow', function () {
    if (abonati.size) { deschideLocal(); conecteaza(); }
  });
}());
