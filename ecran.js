// ecran.js: comanda ecranul LED 16:9 de langa scena.
// Asculta acelasi topic ntfy.sh si BroadcastChannel ca telefon.html si schimba afisajul pe "caldura:<zona>" sau "culoar".
// Revine automat la starea normala dupa 20 s; accepta ?test=caldura si ?test=culoar pentru demo fara dashboard.

const CANAL = 'festival-guardian';                                    // aceeasi constanta ca in telefon.html
const URL_NTFY = 'https://ntfy.sh/festival-guardian-hs26-k7q9/sse';   // acelasi topic ntfy ca in telefon.html
const DURATA_ALERTA_MS = 20000;                                       // ms: dupa 20 s ecranul revine la normal
const ZONA_IMPLICITA = 'BAR 1';
const DIRECTII_ZONA = {
  'bar 1': { text: 'APA SI UMBRA · SPRE SUD (60 M)', unghi: 90 },
  'bar stanga': { text: 'APA SI UMBRA · SPRE SUD (60 M)', unghi: 90 },
  'bar 2': { text: 'APA SI UMBRA · SPRE VEST', unghi: 180 },
  'bar dreapta': { text: 'APA SI UMBRA · SPRE VEST', unghi: 180 },
  'fata scenei': { text: 'APA SI UMBRA · SPRE SUD-VEST', unghi: 135 }
};
const DIRECTIE_IMPLICITA = { text: 'APA SI UMBRA · SPRE ZONA UMBRA', unghi: 0 };

let timerRevenire = null;

function arataMod(mod) {
  document.body.className = 'mod-' + mod;
  document.getElementById('stare-normal').hidden = mod !== 'normal';
  document.getElementById('stare-caldura').hidden = mod !== 'caldura';
  document.getElementById('stare-culoar').hidden = mod !== 'culoar';
}

function pornesteBaraTimp(idProgres) {
  const el = document.getElementById(idProgres);
  el.classList.remove('activ');
  void el.offsetWidth;
  el.classList.add('activ');
}

function programeazaRevenire() {
  clearTimeout(timerRevenire);
  timerRevenire = setTimeout(function () { arataMod('normal'); }, DURATA_ALERTA_MS);
}

function directiePentruZona(zona) {
  const cheie = zona.toLowerCase();
  const potrivire = Object.keys(DIRECTII_ZONA).find(function (k) { return cheie.indexOf(k) >= 0; });
  return potrivire ? DIRECTII_ZONA[potrivire] : DIRECTIE_IMPLICITA;
}

function arataCaldura(zonaBruta) {
  const zona = (zonaBruta || ZONA_IMPLICITA).trim().toUpperCase() || ZONA_IMPLICITA;
  const dir = directiePentruZona(zona);
  document.getElementById('titlu-caldura').textContent = 'ZONA ' + zona + ' - CALDURA MARE';
  document.getElementById('directie-caldura').textContent = dir.text;
  document.getElementById('sageata-caldura').style.transform = 'rotate(' + dir.unghi + 'deg)';
  arataMod('caldura');
  pornesteBaraTimp('progres-caldura');
  programeazaRevenire();
}

function arataCuloar() {
  arataMod('culoar');
  pornesteBaraTimp('progres-culoar');
  programeazaRevenire();
}

function proceseazaMesaj(text) {
  if (typeof text !== 'string') return;
  const curat = text.trim();
  const mic = curat.toLowerCase();
  if (mic === 'caldura' || mic.indexOf('caldura:') === 0) {
    arataCaldura(curat.slice('caldura:'.length));
    return;
  }
  if (mic === 'culoar' || mic.indexOf('culoar:') === 0) {
    arataCuloar();
    return;
  }
  if (mic.indexOf('temp:') === 0) {
    const val = curat.slice('temp:'.length).trim();
    if (val) document.getElementById('temperatura').textContent = val + ' C';
  }
}

function seteazaConexiune(text, conectat) {
  document.getElementById('text-conexiune').textContent = text;
  document.getElementById('punct-conexiune').className = 'punct' + (conectat ? '' : ' oprit');
}

function asculta() {
  if (window.BroadcastChannel) {
    new BroadcastChannel(CANAL).onmessage = function (e) { proceseazaMesaj(e.data); };
  }
  if (!window.EventSource) {
    seteazaConexiune('Mod local', false);
    return;
  }
  const sursa = new EventSource(URL_NTFY);
  sursa.onopen = function () { seteazaConexiune('Conectat', true); };
  sursa.onerror = function () { seteazaConexiune('Reincercare conexiune', false); };
  sursa.onmessage = function (e) {
    try {
      const pachet = JSON.parse(e.data);
      if (pachet && pachet.event === 'message') proceseazaMesaj(pachet.message);
    } catch (err) {
      proceseazaMesaj(e.data);
    }
  };
}

function actualizeazaCeas() {
  const acum = new Date();
  const hh = String(acum.getHours()).padStart(2, '0');
  const mm = String(acum.getMinutes()).padStart(2, '0');
  document.getElementById('ceas').textContent = hh + ':' + mm;
}

function verificaParametriTest() {
  const params = new URLSearchParams(location.search);
  const test = (params.get('test') || '').toLowerCase();
  if (test === 'caldura') arataCaldura(params.get('zona') || ZONA_IMPLICITA);
  else if (test === 'culoar') arataCuloar();
}

function comutaFullscreen() {
  const el = document.documentElement;
  if (document.fullscreenElement || document.webkitFullscreenElement) {
    if (document.exitFullscreen) document.exitFullscreen();
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    return;
  }
  if (el.requestFullscreen) el.requestFullscreen();
  else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
}

document.addEventListener('keydown', function (e) {
  if (e.key === '1') { clearTimeout(timerRevenire); arataMod('normal'); }
  if (e.key === '2') arataCaldura(ZONA_IMPLICITA);
  if (e.key === '3') arataCuloar();
  if (e.key === 'f' || e.key === 'F') comutaFullscreen();
});

actualizeazaCeas();
setInterval(actualizeazaCeas, 10000);
asculta();
verificaParametriTest();

// Cele 2 linii de fetch pe care dashboard-ul trebuie sa le trimita spre ecranul scenei (acelasi topic ntfy):
// fetch('https://ntfy.sh/festival-guardian-hs26-k7q9', { method: 'POST', body: 'caldura:Bar 1' });
// fetch('https://ntfy.sh/festival-guardian-hs26-k7q9', { method: 'POST', body: 'culoar' });
