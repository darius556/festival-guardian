// telefon.js: apelul juriului, sunet si transmisie video/termica.
// Citeste window.FG.canal din comun.js si Festival.pornesteLivestream din camera.js (fara clip Veo: imagine termica / optica desenata).
// ?test=1 trimite alerta pe canalul local izolat, fara ntfy.

const FRECVENTE_SONERIE = [480, 620];                 // Hz, aceleasi doua tonuri ca in dispecerat.js
const PERIOADA_SONERIE_MS = 2000;                     // soneria se repeta la 2 s
const VOLUM = 0.15;                                   // 0..1
const VIBRATIE = [400, 200, 400];                     // ms, doar Android (iPhone nu permite vibratia din pagina)
const CU_TEST = new URLSearchParams(location.search).get('test') === '1';
const DRONA_TEST = 'D6';                              // alerta de proba, ca in scenariul demo-ului
const INCREDERE_TEST = 0.87;

let dezaboneaza = null;
let audio = null;
let sonerie = null;
let alertaCurenta = null;
let livestream = null;
const alerteVazute = {};

function arata(id) {
  ['start', 'asteptare', 'apel', 'live'].forEach(function (e) { document.getElementById(e).hidden = e !== id; });
  document.getElementById('test').hidden = !CU_TEST || id === 'apel' || id === 'live';
}

function ton(frecventa, start, durata) {
  const oscilator = audio.createOscillator();
  const volum = audio.createGain();
  oscilator.frequency.value = frecventa;
  volum.gain.value = VOLUM;
  oscilator.connect(volum);
  volum.connect(audio.destination);
  oscilator.start(audio.currentTime + start);
  oscilator.stop(audio.currentTime + start + durata);
}

function sunaOData() {
  if (audio) FRECVENTE_SONERIE.forEach(function (f, i) { ton(f, i * 0.25, 0.2); ton(f, 0.6 + i * 0.25, 0.2); });
  if (navigator.vibrate) navigator.vibrate(VIBRATIE);
}

function opresteSonerie() {
  clearInterval(sonerie);
  sonerie = null;
  if (navigator.vibrate) navigator.vibrate(0);
}

// Sunetul pe telefon porneste doar dintr-o atingere: aici cream AudioContext si dam un bip scurt de proba
function activeaza() {
  const Context = window.AudioContext || window.webkitAudioContext;
  audio = new Context();
  audio.resume();
  ton(FRECVENTE_SONERIE[1], 0, 0.12);
  const video = document.getElementById('video');
  video.play().then(function () { video.pause(); }).catch(function () {}); // iPhone: video deblocat din aceeasi atingere
  asculta();
  arata('asteptare');
}

function primesteAlerta(a) {
  if (!a || a.tip !== 'cazut' || alerteVazute[a.id] || alertaCurenta) return;
  alerteVazute[a.id] = true;
  alertaCurenta = a;
  document.getElementById('apelant').textContent = 'Drona ' + (a.dronaId || '');
  document.getElementById('motiv').textContent = 'Persoana cazuta, confirmata de operator';
  arataCoordonate(a);
  arata('apel');
  sunaOData();
  sonerie = setInterval(sunaOData, PERIOADA_SONERIE_MS);
}

// Mesajul poate fi obiectul alertei sau textul ei JSON
function citesteMesaj(date) {
  try { return typeof date === 'string' ? JSON.parse(date) : date; } catch (e) { return null; }
}

function seteazaStare(text, conectat) {
  document.getElementById('stare').textContent = text;
  document.getElementById('punct').className = 'punct' + (conectat ? '' : ' oprit');
}

function asculta() {
  if (dezaboneaza) return;
  dezaboneaza = window.FG.canal.subscribe(function (mesaj) {
    primesteAlerta(citesteMesaj(mesaj));
  }, function (stare) {
    const conectat = stare === 'conectat';
    const text = stare === 'test' ? 'Mod test local - fara dispecerat' :
      conectat ? 'Conectat, asteptam alerta' : 'Fara conexiune la distanta. Canal local activ; reincercam...';
    seteazaStare(text, conectat || stare === 'test');
  });
}

// Coordonatele dronei (lat, lng) pe ecranul de apel si, dupa Accepta, ca link spre harti
function arataCoordonate(a) {
  const are = typeof a.lat === 'number' && typeof a.lng === 'number';
  document.querySelectorAll('.coordonate').forEach(function (el) {
    el.hidden = !are;
    if (!are) return;
    el.textContent = 'Drona la ' + a.lat.toFixed(5) + ' N, ' + a.lng.toFixed(5) + ' E';
    if (el.tagName === 'A') el.href = 'https://www.google.com/maps?q=' + a.lat + ',' + a.lng;
  });
}

function accepta() {
  opresteSonerie();
  arata('live');
  document.getElementById('titlu-live').textContent = 'Transmisie live · Drona ' + alertaCurenta.dronaId;
  const video = document.getElementById('video');
  video.currentTime = 0;
  video.play().then(function () {
    document.getElementById('eticheta-live').textContent = 'Generat cu AI (Veo)';
  }).catch(pornesteSimulareTermica);
}

function inchide() {
  opresteSonerie();
  document.getElementById('video').pause();
  if (livestream) livestream.opreste();
  livestream = null;
  document.getElementById('termic').hidden = true;
  alertaCurenta = null;
  arata('asteptare');
}

// Fara clip: livestream-ul desenat din camera.js (Termic / Optic, HUD, zoom pe persoana), acelasi ca in cardul din dispecerat
function pornesteSimulareTermica() {
  const canvas = document.getElementById('termic');
  document.getElementById('video').hidden = true;
  canvas.hidden = false;
  document.getElementById('eticheta-live').textContent = 'LIVE · simulare';
  if (livestream) livestream.opreste();
  livestream = Festival.pornesteLivestream(canvas, { alerta: alertaCurenta });
}

document.getElementById('activeaza').addEventListener('click', activeaza);
document.getElementById('accepta').addEventListener('click', accepta);
document.getElementById('respinge').addEventListener('click', inchide);
document.getElementById('inchide').addEventListener('click', inchide);
document.getElementById('test').addEventListener('click', function () {
  asculta();
  window.FG.canal.publish({ id: 'test-' + Date.now(), tip: 'cazut', dronaId: DRONA_TEST, incredere: INCREDERE_TEST });
});
arata('start');
