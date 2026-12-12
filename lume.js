// lume.js: creeaza obiectul global Festival, generatorul aleator cu seed,
// ceasul zilei si bucla unica (10 pasi/s). Scrie: cfg, pasi, rand, timp, meteo, log.
// Asteapta butonul Start (care deblocheaza si sunetul in Safari).

const PASI_PE_SECUNDA = 10;     // pasi de simulare pe secunda reala
const VITEZA_MISCARE = 3;       // oameni, drone, medici: de 3x mai repede ca real
const VITEZA_ZI_START = 120;    // ceasul zilei: 120x (2 min sim pe secunda reala)
const MINUT_START = 720;        // 12:00
const MINUT_FINAL = 900;        // 15:00

// Harta in metri (200 x 120): dreptunghiuri {x, y, w, h}
const SCENA = { x: 70, y: 0, w: 60, h: 12 };
const GROAPA = { x: 80, y: 12, w: 40, h: 10 };        // fata scenei, se aglomereaza
const BAR_STANGA = { x: 10, y: 50, w: 10, h: 20 };
const BAR_DREAPTA = { x: 180, y: 50, w: 10, h: 20 };
const UMBRA = { x: 30, y: 95, w: 30, h: 15 };          // copertina cu umbra
const CORT_MEDICAL = { x: 170, y: 100, w: 20, h: 12 };
const DOCURI = [{ id: 'K1', x: 95, y: 112 }, { id: 'K2', x: 100, y: 112 }, { id: 'K3', x: 105, y: 112 }];
const TURNURI = [{ id: 'T1', x: 60, y: 30 }, { id: 'T2', x: 30, y: 60 }, { id: 'T3', x: 165, y: 75 }];
const CULOARE_HARTA = '#1a2027';
const CULOARE_ZONA_FIXA = '#2a333d';
const CULOARE_ETICHETA = '#8a96a3';

window.Festival = {
  cfg: { W: 200, H: 120, PX: 5, ZONA: 10, SEED: 42, OAMENI_PE_PUNCT: 10, VITEZA_MISCARE: VITEZA_MISCARE },
  pasi: [],
  timp: { min: MINUT_START, viteza: VITEZA_ZI_START, pauza: true },
  meteo: { temp: 28, umiditate: 45 },
  harta: { scena: SCENA, groapa: GROAPA, barStanga: BAR_STANGA, barDreapta: BAR_DREAPTA, umbra: UMBRA, cort: CORT_MEDICAL },
  oameni: [], zone: [], drone: [], medici: [], alerte: [],
  turnuri: TURNURI.map(function (t) { return { id: t.id, x: t.x, y: t.y, pornit: false }; }),
  docuri: DOCURI.map(function (d) { return { id: d.id, x: d.x, y: d.y, dronaId: null }; }),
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

// Desen provizoriu al hartii, pana cand dispecerat.js inlocuieste Festival.deseneaza
function deseneazaHartaProvizoriu() {
  const ctx = document.getElementById('harta').getContext('2d');
  const px = Festival.cfg.PX;
  const h = Festival.harta;
  ctx.fillStyle = CULOARE_HARTA;
  ctx.fillRect(0, 0, Festival.cfg.W * px, Festival.cfg.H * px);
  ctx.fillStyle = CULOARE_ZONA_FIXA;
  [h.scena, h.groapa, h.barStanga, h.barDreapta, h.umbra, h.cort].forEach(function (z) {
    ctx.fillRect(z.x * px, z.y * px, z.w * px, z.h * px);
  });
  ctx.fillStyle = CULOARE_ETICHETA;
  ctx.font = '14px system-ui';
  Festival.turnuri.concat(Festival.docuri).forEach(function (o) { ctx.fillText(o.id, o.x * px - 8, o.y * px + 5); });
  ctx.fillText(ceasText(), 10, 20);
}
Festival.deseneaza = deseneazaHartaProvizoriu;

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
Festival.deseneaza();
