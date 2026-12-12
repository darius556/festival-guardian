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
const DOCURI = [{ id: 'K1', x: 92, y: 100 }, { id: 'K2', x: 100, y: 100 }, { id: 'K3', x: 108, y: 100 }]; // deasupra bannerului de jos
// Turnuri de ceata unde le-a desenat Darius (T2 acopera barul din stanga)
const NR_TURNURI = 10;           // tunuri de ceata; risc.js le alege locul (acoperire maxima)
const NR_PUNCTE = 1500;          // fiecare punct ~67 de oameni: 100.000 in total (festival real); SCARA: 1 m pe harta = 3 m reali
const NR_PUNCTE_GROAPA = 75;     // impachetati in fata scenei, nu pleaca
const VITEZA_OM = 0.6;           // m/s mers lejer (real)
const SANSA_SCHIMBA_DIRECTIA = 0.02; // pe pas
const TEMP_START = 28;           // grade C la 12:00
const TEMP_FINAL = 36;           // grade C la 15:00
// Scenariul demo (AGENTS.md 8b): momente fortate la ore fixe, ca povestea sa iasa mereu la fel
const LOC_FALS = { x: 40, y: 40 };                         // doarme pe patura, in soare, pe culoarul lui D1
const LOC_UMBRA = { x: 45, y: 102 };                       // odihna la umbra: nu trebuie alerta
const LOC_CAZUT = { x: 172, y: 62 };                       // langa barul din dreapta, pe culoarul lui D3
const ZONA_BAR_STANGA = { x: 21, y: 61, w: 8, h: 8 };      // patratul de langa bar, in raza T2
const ZONA_GROAPA_STRANSA = { x: 91, y: 11, w: 8, h: 8 };  // un singur patrat in fata scenei
const NR_LA_BAR = 28;            // puncte: ~2 oameni/m2 pe 30 x 30 m (plus trecatorii: sub 3, se poate pulveriza)
const NR_GROAPA_STRANSA = 88;    // puncte: ~6,5 oameni/m2, strivire, prea dens pentru ceata
const NR_ECHIPAJE = 2;           // echipaje SMURD in cortul medical
const VITEZA_MEDIC = 4;          // m/s pe harta (harta e la scara 1:3), ~7 min sim de la cort la pacient
const DISTANTA_AJUNS = 2;        // m: de aici medicul e "la pacient"
const CULORI_RISC = { verde: 'rgba(60,160,90,0.18)', galben: 'rgba(220,170,40,0.30)', rosu: 'rgba(210,60,50,0.40)' };
const CULOARE_OM = '#c8d0d8';
const CULOARE_HARTA = '#1a2027';
const CULOARE_ZONA_FIXA = '#2a333d';
const CULOARE_ETICHETA = '#8a96a3';

window.Festival = {
  cfg: { W: 200, H: 120, PX: 5, ZONA: 10, SEED: 42, OAMENI_PE_PUNCT: 100000 / 1500, SCARA: 3, VITEZA_MISCARE: VITEZA_MISCARE },
  pasi: [],
  timp: { min: MINUT_START, viteza: VITEZA_ZI_START, pauza: true },
  meteo: { temp: 28, umiditate: 45 },
  harta: { scena: SCENA, groapa: GROAPA, barStanga: BAR_STANGA, barDreapta: BAR_DREAPTA, umbra: UMBRA, cort: CORT_MEDICAL },
  oameni: [], zone: [], drone: [], alerte: [],
  medici: [],
  turnuri: Array.from({ length: NR_TURNURI }, function (_, i) { return { id: 'T' + (i + 1), x: 0, y: 0, pornit: false }; }),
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

function punctInZona(z) {
  return { x: z.x + Festival.rand() * z.w, y: z.y + Festival.rand() * z.h };
}

function creeazaOameni() {
  const toata = { x: 0, y: Festival.harta.scena.h, w: Festival.cfg.W, h: Festival.cfg.H - Festival.harta.scena.h };
  for (let i = 0; i < NR_PUNCTE; i++) {
    const zona = i < NR_PUNCTE_GROAPA ? Festival.harta.groapa : toata;
    const p = punctInZona(zona);
    Festival.oameni.push({ id: i, x: p.x, y: p.y, vx: 0, vy: 0, culcat: false, stat: 0, tip: 'normal', zonaFixa: i < NR_PUNCTE_GROAPA ? zona : null });
  }
}

// Mers la intamplare; cine are zonaFixa ramane in ea
function mutaOm(om, dt) {
  if (om.culcat) { om.stat += dt * Festival.timp.viteza; return; } // secunde sim
  if (Festival.rand() < SANSA_SCHIMBA_DIRECTIA) {
    const unghi = Festival.rand() * 2 * Math.PI;
    om.vx = Math.cos(unghi) * VITEZA_OM;
    om.vy = Math.sin(unghi) * VITEZA_OM;
  }
  const lim = om.zonaFixa || { x: 0, y: Festival.harta.scena.h, w: Festival.cfg.W, h: Festival.cfg.H - Festival.harta.scena.h };
  om.x = Math.min(lim.x + lim.w, Math.max(lim.x, om.x + om.vx * dt * VITEZA_MISCARE));
  om.y = Math.min(lim.y + lim.h, Math.max(lim.y, om.y + om.vy * dt * VITEZA_MISCARE));
}

function pasLume(dt) {
  const progres = (Festival.timp.min - MINUT_START) / (MINUT_FINAL - MINUT_START);
  Festival.meteo.temp = TEMP_START + (TEMP_FINAL - TEMP_START) * progres;
  ruleazaScenariu();
  Festival.oameni.forEach(function (om) { mutaOm(om, dt); });
  trimiteMedici();
  Festival.medici.forEach(function (m) { mutaMedic(m, dt); });
}

function culcaOm(id, tip, loc) {
  const om = Festival.oameni[id];
  om.x = loc.x; om.y = loc.y; om.vx = 0; om.vy = 0;
  om.culcat = true; om.stat = 0; om.tip = tip;
}

function stransInZona(deLa, cati, zona) {
  Festival.oameni.slice(deLa, deLa + cati).forEach(function (om) {
    const p = punctInZona(zona);
    om.x = p.x; om.y = p.y; om.zonaFixa = zona;
  });
}

const SCENARIU = [
  { min: 750, fa: function () { culcaOm(100, 'fals', LOC_FALS); culcaOm(101, 'umbra', LOC_UMBRA); } },
  { min: 780, fa: function () { stransInZona(110, NR_LA_BAR, ZONA_BAR_STANGA); } },
  { min: 810, fa: function () { stransInZona(0, NR_GROAPA_STRANSA, ZONA_GROAPA_STRANSA); } },
  { min: 825, fa: function () { Festival.oameni[101].culcat = false; } }, // cel de la umbra se ridica, nu da alerta
  { min: 840, fa: function () { culcaOm(102, 'cazut', LOC_CAZUT); } }
];

function ruleazaScenariu() {
  SCENARIU.forEach(function (moment) {
    if (!moment.facut && Festival.timp.min >= moment.min) { moment.fa(); moment.facut = true; }
  });
}

function creeazaMedici() {
  const c = Festival.harta.cort;
  for (let i = 0; i < NR_ECHIPAJE; i++) {
    Festival.medici.push({ id: 'Echipaj SMURD ' + (i + 1), x: c.x + c.w / 2, y: c.y + c.h / 2, tinta: null });
  }
}

function minuteDeLa(t) {
  return Math.round(Festival.timp.min - t);
}

// Alerta confirmata de operator -> cel mai apropiat echipaj liber pleaca spre ea
function trimiteMedici() {
  Festival.alerte.forEach(function (a) {
    if (a.stare !== 'confirmat' || Festival.medici.some(function (m) { return m.tinta === a; })) return;
    const liberi = Festival.medici.filter(function (m) { return !m.tinta; });
    if (!liberi.length) return;
    liberi.sort(function (m1, m2) { return Math.hypot(m1.x - a.x, m1.y - a.y) - Math.hypot(m2.x - a.x, m2.y - a.y); });
    liberi[0].tinta = a;
    Festival.log(liberi[0].id + ' pleaca spre pacient');
  });
}

function mutaMedic(m, dt) {
  if (!m.tinta) return;
  const dx = m.tinta.x - m.x;
  const dy = m.tinta.y - m.y;
  const d = Math.hypot(dx, dy);
  const pas = Math.min(d, VITEZA_MEDIC * dt * VITEZA_MISCARE * Festival.timp.viteza / VITEZA_ZI_START); // review P0 #8: ~7 min sim la orice viteza (calibrat la x120)
  if (d > 0) { m.x += dx / d * pas; m.y += dy / d * pas; }
  if (d - pas > DISTANTA_AJUNS) return;
  const a = m.tinta;
  a.stare = 'rezolvat';
  a.tAjuns = Festival.timp.min;
  const tGasit = a.tGasit || a.tNou;
  Festival.log('Rezolvat: gasit in ' + Math.round(tGasit - a.tNou) + ' min, medici in ' + minuteDeLa(a.tConfirmat || tGasit) + ' min');
  m.tinta = null;
}

creeazaOameni();
creeazaMedici();
Festival.pasi.push(pasLume);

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
  Festival.zone.forEach(function (rand, r) {
    rand.forEach(function (z, c) {
      ctx.fillStyle = CULORI_RISC[z.culoare];
      ctx.fillRect(c * Festival.cfg.ZONA * px, r * Festival.cfg.ZONA * px, Festival.cfg.ZONA * px, Festival.cfg.ZONA * px);
    });
  });
  ctx.fillStyle = CULOARE_OM;
  Festival.oameni.forEach(function (om) { ctx.fillRect(om.x * px - 1, om.y * px - 1, 2, 2); });
  ctx.fillStyle = CULOARE_ETICHETA;
  Festival.turnuri.forEach(function (t) { if (t.pornit) ctx.fillText(t.id + ' ceata', t.x * px - 8, t.y * px + 20); });
  ctx.font = '14px system-ui';
  Festival.turnuri.concat(Festival.docuri).forEach(function (o) { ctx.fillText(o.id, o.x * px - 8, o.y * px + 5); });
  ctx.fillText(ceasText() + '  ' + Festival.meteo.temp.toFixed(1) + ' C', 10, 20);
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
