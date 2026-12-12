// telefon.js: apelul juriului, sunet si transmisie video/termica.
// Citeste window.FG.canal din comun.js; nu citeste/modifica Festival.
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
  document.getElementById('motiv').textContent = 'Persoana cazuta' + (a.incredere ? ', incredere ' + Math.round(a.incredere * 100) + '%' : '');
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
  alertaCurenta = null;
  arata('asteptare');
}

// Fara clip: o imagine termica desenata (pete calde = oameni, pata alungita = persoana culcata), cu cruce de vizare
function pornesteSimulareTermica() {
  const canvas = document.getElementById('termic');
  document.getElementById('video').hidden = true;
  canvas.hidden = false;
  document.getElementById('eticheta-live').textContent = 'LIVE · simulare termica';
  const ctx = canvas.getContext('2d');
  function cadru(t) {
    if (document.getElementById('live').hidden) return;
    ctx.fillStyle = '#10182a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 40; i++) {
      const x = (Math.sin(i * 12.9898) * 0.5 + 0.5) * canvas.width + Math.sin(t / 900 + i) * 6;
      const y = (Math.sin(i * 78.233) * 0.5 + 0.5) * canvas.height + Math.cos(t / 1100 + i) * 6;
      pata(ctx, x, y, 9, 9, 'rgba(255,170,60,0.8)');
    }
    pata(ctx, 320, 200, 30, 11, 'rgba(255,240,200,0.95)'); // persoana culcata, nemiscata
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.strokeRect(270, 165, 100, 70);
    requestAnimationFrame(cadru);
  }
  requestAnimationFrame(cadru);
}

function pata(ctx, x, y, rx, ry, culoare) {
  ctx.fillStyle = culoare;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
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
