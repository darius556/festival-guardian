// drona.js: flota de 3 drone. D1 si D2 decoleaza la Start si patruleaza in benzi (zig-zag)
// jumatatea stanga / dreapta a hartii; D3 asteapta incarcata in doc.
// Citeste: cfg, docuri. Scrie: drone, docuri[].dronaId, acoperire (%), pasi.

const VITEZA_DRONA = 8;                 // m/s, viteza reala de patrulare
const DISTANTA_BENZI = 20;              // m intre benzi = latimea vazuta de camera termica
const MARGINE_SECTOR = 5;               // m de la marginea sectorului pana la capatul benzii
const BATERII_START = [100, 67, 95];    // % D1, D2, D3: pornire esalonata (AGENTS.md 7)
const SECTOARE = [{ x0: 0, x1: 100 }, { x0: 100, x1: 200 }]; // jumatatea stanga, jumatatea dreapta

// Benzile incep jos, langa docuri, si urca: dus-intors pe fiecare banda
function calculeazaBenzi(sector) {
  const stanga = sector.x0 + MARGINE_SECTOR;
  const dreapta = sector.x1 - MARGINE_SECTOR;
  const puncte = [];
  let spreDreapta = true;
  for (let y = Festival.cfg.H - DISTANTA_BENZI / 2; y > 0; y -= DISTANTA_BENZI) {
    puncte.push({ x: spreDreapta ? stanga : dreapta, y: y }, { x: spreDreapta ? dreapta : stanga, y: y });
    spreDreapta = !spreDreapta;
  }
  // Inapoi pe acelasi drum, ca bucla sa nu sara de sus jos
  return puncte.concat(puncte.slice(1, -1).reverse());
}

function decoleaza(drona) {
  drona.traseu = calculeazaBenzi(SECTOARE[drona.sector]);
  drona.punctCurent = 0;
  drona.mod = 'decolare';
  Festival.log(drona.id + ' decoleaza');
}

// Muta drona spre tinta; intoarce true cand a ajuns
function zboaraSpre(drona, tinta, dt) {
  const dx = tinta.x - drona.x;
  const dy = tinta.y - drona.y;
  const distanta = Math.hypot(dx, dy);
  const pasMetri = VITEZA_DRONA * Festival.cfg.VITEZA_MISCARE * dt;
  if (distanta <= pasMetri) {
    drona.x = tinta.x;
    drona.y = tinta.y;
    return true;
  }
  drona.x += dx / distanta * pasMetri;
  drona.y += dy / distanta * pasMetri;
  return false;
}

function actualizeazaDrona(drona, dt) {
  if (drona.mod === 'doc' && drona.sector !== null) {
    decoleaza(drona);
    return;
  }
  if (drona.mod !== 'decolare' && drona.mod !== 'patrula') return;
  if (!zboaraSpre(drona, drona.traseu[drona.punctCurent], dt)) return;
  drona.mod = 'patrula';
  drona.punctCurent = (drona.punctCurent + 1) % drona.traseu.length;
}

// Acoperire = cate sectoare au o drona in aer, din totalul sectoarelor
function calculeazaAcoperire() {
  const sectoareAcoperite = new Set();
  Festival.drone.forEach(function (d) {
    if (d.mod === 'decolare' || d.mod === 'patrula') sectoareAcoperite.add(d.sector);
  });
  Festival.acoperire = Math.round(sectoareAcoperite.size / SECTOARE.length * 100);
}

Festival.drone = Festival.docuri.map(function (doc, i) {
  doc.dronaId = 'D' + (i + 1);
  return {
    id: doc.dronaId, x: doc.x, y: doc.y, baterie: BATERII_START[i],
    sector: i < SECTOARE.length ? i : null, mod: 'doc', traseu: [], punctCurent: 0
  };
});
Festival.acoperire = 0;

Festival.pasi.push(function (dt) {
  Festival.drone.forEach(function (d) { actualizeazaDrona(d, dt); });
  calculeazaAcoperire();
});
