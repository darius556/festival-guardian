// lume.js: creeaza obiectul global Festival, generatorul aleator cu seed,
// ceasul zilei si bucla unica (10 pasi/s). Scrie: cfg, pasi, rand, timp, meteo, log.
// Asteapta butonul Start (care deblocheaza si sunetul in Safari).

const PASI_PE_SECUNDA = 10;     // pasi de simulare pe secunda reala
const VITEZA_MISCARE = 3;       // oameni, drone, medici: de 3x mai repede ca real
const VITEZA_ZI_START = 120;    // ceasul zilei: 120x (2 min sim pe secunda reala)
const MINUT_START = 720;        // 12:00
const MINUT_FINAL = 900;        // 15:00

window.Festival = {
  cfg: { W: 200, H: 120, PX: 5, ZONA: 10, SEED: 42, OAMENI_PE_PUNCT: 10, VITEZA_MISCARE: VITEZA_MISCARE },
  pasi: [],
  deseneaza: function () {},
  timp: { min: MINUT_START, viteza: VITEZA_ZI_START, pauza: true },
  meteo: { temp: 28, umiditate: 45 },
  oameni: [], zone: [], turnuri: [], docuri: [], drone: [], medici: [], alerte: [],
  jurnal: [],
  log: function (mesaj) { Festival.jurnal.push(ceasText() + ' ' + mesaj); }
};

// Generator aleator cu seed (mulberry32): aceeasi demonstratie de fiecare data
let stareRand = Festival.cfg.SEED;
Festival.rand = function () {
  stareRand = (stareRand + 0x6D2B79F5) | 0;
  let t = Math.imul(stareRand ^ (stareRand >>> 15), 1 | stareRand);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

function ceasText() {
  const m = Math.floor(Festival.timp.min);
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}

// Un pas: dt = secunde reale; ceasul zilei avanseaza cu viteza (VITEZA_ZI)
function pas() {
  const t = Festival.timp;
  if (!t.pauza && t.min < MINUT_FINAL) {
    const dt = 1 / PASI_PE_SECUNDA;
    t.min = Math.min(MINUT_FINAL, t.min + dt * t.viteza / 60);
    Festival.pasi.forEach(function (f) { f(dt); });
  }
  Festival.deseneaza();
}

function porneste() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (AudioCtx) Festival.audio = new AudioCtx();
  document.getElementById('start').remove();
  Festival.timp.pauza = false;
  Festival.log('Simulare pornita');
  setInterval(pas, 1000 / PASI_PE_SECUNDA);
}

document.getElementById('start').addEventListener('click', porneste);
