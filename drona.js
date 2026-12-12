// drona.js: 3 drone. D1/D2 patruleaza in zig-zag jumatatea stanga/dreapta, D3 asteapta in doc si preia
// sectorul cand una scade sub 25%. La o alerta 'cazut' zboara drona sectorului, sta deasupra, apoi far sau patrulare.
// Citeste: cfg, docuri, timp, alerte. Scrie: drone, docuri[].dronaId, acoperire, alerte[].dronaId/stare/tGasit, pasi.

const VITEZA_DRONA = 8;                 // m/s, viteza reala de patrulare
const DISTANTA_BENZI = 20;              // m intre benzi = latimea vazuta de camera termica
const MARGINE_SECTOR = 5;               // m de la marginea sectorului pana la capatul benzii
const BATERII_START = [100, 67, 95];    // % D1, D2, D3: pornire esalonata (AGENTS.md 7)
const DESCARCARE_PE_MIN = 0.4;          // % pe minut sim in zbor (reglat pentru demo; real: 54 min zbor)
const PRAG_INTOARCERE = 25;             // % sub care drona preda sectorul si se intoarce
const BATERIE_PLINA = 95;               // % pana unde incarca docul
const INCARCARE_PE_MIN = 80 / 27;       // % pe minut sim: 15 -> 95% in 27 min (DJI Dock 3)
const PRAG_PLECARE = 90;                // % minim ca o drona din doc sa preia un sector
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

function predaSector(drona) {
  Festival.log(drona.id + ' baterie ' + Math.round(drona.baterie) + '%, se intoarce la doc');
  drona.sector = null;
  drona.mod = 'intoarcere';
}

// Orice sector fara drona il ia cea mai incarcata drona din doc, de indata ce una e gata
function acoperaSectoareLibere() {
  SECTOARE.forEach(function (sector, i) {
    if (Festival.drone.some(function (d) { return d.sector === i; })) return;
    const gata = Festival.drone.filter(function (d) {
      return d.mod === 'doc' && d.sector === null && d.baterie >= PRAG_PLECARE;
    });
    if (!gata.length) return;
    gata.sort(function (a, b) { return b.baterie - a.baterie; });
    gata[0].sector = i;
    Festival.log(gata[0].id + ' preia sectorul');
    decoleaza(gata[0]); // in acelasi pas, ca acoperirea sa nu arate 100% cu drona inca in doc
  });
}

function actualizeazaBaterie(drona, dt) {
  const minuteSim = dt * Festival.timp.viteza / 60;
  // Docul nu scade bateria: D1 pleaca cu 100%, peste pragul de incarcare
  if (drona.mod === 'doc') drona.baterie = Math.max(drona.baterie, Math.min(BATERIE_PLINA, drona.baterie + INCARCARE_PE_MIN * minuteSim));
  else drona.baterie = Math.max(0, drona.baterie - DESCARCARE_PE_MIN * minuteSim);
}

// 1 daca punctul e in jumatatea de harta patrulata de drona, altfel 0
function inSector(drona, punct) {
  const s = SECTOARE[drona.sector];
  return s && punct.x >= s.x0 && punct.x < s.x1 ? 1 : 0;
}

// Alertele 'cazut' noi merg la drona care patruleaza acel sector (altfel la cea mai apropiata)
function trimiteDroneLaAlerte() {
  Festival.alerte.forEach(function (a) {
    if (a.tip !== 'cazut' || a.stare !== 'nou' || a.dronaId) return;
    const libere = Festival.drone.filter(function (d) { return d.mod === 'patrula' && d.baterie >= PRAG_INTOARCERE; });
    if (!libere.length) return;
    // Intai drona care patruleaza jumatatea in care e omul (demo: D3 la 14:00), apoi cea mai apropiata
    libere.sort(function (d1, d2) {
      return (inSector(d2, a) - inSector(d1, a)) || (Math.hypot(d1.x - a.x, d1.y - a.y) - Math.hypot(d2.x - a.x, d2.y - a.y));
    });
    const drona = libere[0];
    a.dronaId = drona.id;
    drona.alerta = a;
    drona.mod = 'spre-tinta';
    Festival.log(drona.id + ' zboara spre persoana');
  });
}

// spre-tinta -> asteapta (deasupra, card la operator) -> far daca e confirmat; inapoi la patrulare la fals / rezolvat
// Sub 25% drona lasa alerta: neconfirmata, o ia alta drona; confirmata, medicii sunt deja pe drum
function lasaAlerta(drona) {
  const a = drona.alerta;
  if (a.stare !== 'confirmat') {
    a.stare = 'nou';
    a.dronaId = null;
  }
  drona.alerta = null;
  predaSector(drona);
}

function urmeazaAlerta(drona, dt) {
  const a = drona.alerta;
  if (drona.baterie < PRAG_INTOARCERE) {
    lasaAlerta(drona);
    return;
  }
  if (drona.mod === 'spre-tinta' && zboaraSpre(drona, a, dt)) {
    drona.mod = 'asteapta';
    a.stare = 'verificare';
    a.tGasit = Festival.timp.min;
    Festival.log(drona.id + ' deasupra persoanei, asteapta operatorul');
  }
  if (a.stare === 'confirmat') drona.mod = 'far';
  if (a.stare === 'fals' || a.stare === 'rezolvat') {
    drona.alerta = null;
    drona.mod = 'patrula';
  }
}

function actualizeazaDrona(drona, dt) {
  actualizeazaBaterie(drona, dt);
  if (drona.mod === 'doc' && drona.sector !== null) {
    decoleaza(drona);
    return;
  }
  if (drona.mod === 'intoarcere') {
    const doc = Festival.docuri.find(function (d) { return d.dronaId === drona.id; });
    if (zboaraSpre(drona, doc, dt)) drona.mod = 'doc';
    return;
  }
  if (drona.alerta) {
    urmeazaAlerta(drona, dt);
    return;
  }
  if (drona.mod !== 'decolare' && drona.mod !== 'patrula') return;
  if (drona.baterie < PRAG_INTOARCERE) {
    predaSector(drona);
    return;
  }
  if (!zboaraSpre(drona, drona.traseu[drona.punctCurent], dt)) return;
  drona.mod = 'patrula';
  drona.punctCurent = (drona.punctCurent + 1) % drona.traseu.length;
}

// Acoperire = cate sectoare au drona lor in aer, din total
function calculeazaAcoperire() {
  const sectoareAcoperite = new Set();
  Festival.drone.forEach(function (d) {
    if (d.sector !== null && d.mod !== 'doc') sectoareAcoperite.add(d.sector);
  });
  Festival.acoperire = Math.round(sectoareAcoperite.size / SECTOARE.length * 100);
}

Festival.drone = Festival.docuri.map(function (doc, i) {
  doc.dronaId = 'D' + (i + 1);
  return {
    id: doc.dronaId, x: doc.x, y: doc.y, baterie: BATERII_START[i],
    sector: i < SECTOARE.length ? i : null, mod: 'doc', traseu: [], punctCurent: 0, alerta: null
  };
});
Festival.acoperire = 0;

Festival.pasi.push(function (dt) {
  trimiteDroneLaAlerte();
  Festival.drone.forEach(function (d) { actualizeazaDrona(d, dt); });
  acoperaSectoareLibere();
  calculeazaAcoperire();
});
