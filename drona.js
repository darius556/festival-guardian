// drona.js: flota de 6 drone de patrulare + 2 rezerve in doc. Harta e taiata in 6 fasii verticale de arie egala (sectoare);
// fiecare drona zboara in zig-zag (benzi dus-intors) pe fasia ei. Sub 25% cea mai apropiata rezerva preia sectorul, iar drona se intoarce in doc.
// La o alerta 'cazut' drona sectorului zboara in linie dreapta la persoana; cei 2 vecini isi largesc fasiile si ii acopera sectorul pana revine.
// Citeste: cfg, docuri, timp, alerte. Scrie: drone, sectoare, acoperire, docuri (adauga K4..K8 + dronaId), alerte[].dronaId/stare/tGasit, pasi.

const NR_PATRULE = 6;                   // drone in aer, una pe sector
const NR_REZERVE = 2;                   // drone incarcate care asteapta in doc
const VITEZA_DRONA = 8;                 // m/s, viteza reala de patrulare (dispecerat.js o afiseaza in HUD)
const RAZA_CAMERA = 10;                 // m pe harta: raza petei vazute de camera termica de sus (30 m reali, scara 1:3)
const DISTANTA_BENZI = 2 * RAZA_CAMERA; // m: maximul dintre benzi ca petele camerei sa se atinga (nimic nescanat)
const LATIME_SECTOR = Festival.cfg.W / NR_PATRULE;                                  // m, fasii egale = arii egale
const T_SCANARE = durataCiclu(calculeazaBenzi({ x0: 0, x1: LATIME_SECTOR }));        // s de demo: o trecere completa peste sector
const CELULA_ACOPERIRE = 2;             // m, latura patratelelor in care tinem minte cand le-a vazut o camera
const BATERII_START = [100, 67, 100, 100, 100, 100, 95, 95]; // % D1..D8: doar D2 face rotatia in demo (~13:45)
const DESCARCARE_PE_METRU = 0.4 / 12;   // % pe metru zburat (= 0,4%/min sim la 12 m/min sim; real: 54 min zbor)
const PRAG_INTOARCERE = 25;             // % sub care drona preda sectorul si se intoarce
const BATERIE_PLINA = 95;               // % pana unde incarca docul
const INCARCARE_PE_MIN = 80 / 27;       // % pe minut sim: 15 -> 95% in 27 min (DJI Dock 3)
const PRAG_PLECARE = 90;                // % minim ca o drona din doc sa preia un sector
const PAS_DOCURI = 8;                   // m intre docuri, ca la K1-K3 din lume.js

// Benzi verticale de la marginea de jos (langa docuri) pana la cea de sus, ca si colturile sa intre sub camera. Ultimul punct se leaga de primul (ciclu inchis).
// Distanta reala dintre benzi = latime / nr benzi, adica cel mult DISTANTA_BENZI.
function calculeazaBenzi(sector) {
  const latime = sector.x1 - sector.x0;
  const nrBenzi = Math.ceil(latime / DISTANTA_BENZI);
  const sus = 0;
  const jos = Festival.cfg.H;
  const puncte = [];
  for (let k = 0; k < nrBenzi; k++) {
    const x = sector.x0 + latime * (k + 0.5) / nrBenzi;
    puncte.push({ x: x, y: k % 2 ? sus : jos }, { x: x, y: k % 2 ? jos : sus });
  }
  return puncte;
}

// Secunde de demo pentru un ciclu complet, la viteza de pe harta (VITEZA_DRONA x VITEZA_MISCARE)
function durataCiclu(puncte) {
  let metri = 0;
  puncte.forEach(function (p, i) {
    const urmator = puncte[(i + 1) % puncte.length];
    metri += Math.hypot(urmator.x - p.x, urmator.y - p.y);
  });
  return metri / (VITEZA_DRONA * Festival.cfg.VITEZA_MISCARE);
}

// lume.js are 3 docuri; fiecare drona are nevoie de unul: le adaugam pe acelasi rand, alternativ dreapta / stanga
function adaugaDocuri(total) {
  const rand = Festival.docuri;
  for (let k = rand.length; k < total; k++) {
    const xuri = rand.map(function (d) { return d.x; });
    const x = k % 2 ? Math.max.apply(null, xuri) + PAS_DOCURI : Math.min.apply(null, xuri) - PAS_DOCURI;
    rand.push({ id: 'K' + (k + 1), x: x, y: rand[0].y, dronaId: null });
  }
}

// Indexul punctului din traseu cel mai apropiat de drona
function punctApropiat(drona) {
  let celMai = 0;
  drona.traseu.forEach(function (p, i) {
    const q = drona.traseu[celMai];
    if (Math.hypot(p.x - drona.x, p.y - drona.y) < Math.hypot(q.x - drona.x, q.y - drona.y)) celMai = i;
  });
  return celMai;
}

// Fasia zburata = sectorul dronei (largita de largesteVecinii cand un vecin e la o alerta)
function seteazaFasie(drona, fasie) {
  drona.fasie = fasie;
  drona.traseu = calculeazaBenzi(fasie);
  drona.punctCurent = punctApropiat(drona);
}

function decoleaza(drona) {
  const sector = SECTOARE[drona.sector];
  seteazaFasie(drona, { x0: sector.x0, x1: sector.x1 });
  drona.mod = 'decolare'; // intra pe banda cea mai apropiata (seteazaFasie), ca sectorul sa fie scanat cat mai repede
  Festival.log(drona.id + ' decoleaza spre sectorul ' + (drona.sector + 1));
}

// Muta drona spre tinta si scade bateria pe metri zburati; intoarce true cand a ajuns
function zboaraSpre(drona, tinta, dt) {
  const dx = tinta.x - drona.x;
  const dy = tinta.y - drona.y;
  const distanta = Math.hypot(dx, dy);
  const pasMetri = Math.min(distanta, VITEZA_DRONA * Festival.cfg.VITEZA_MISCARE * dt);
  drona.baterie = Math.max(0, drona.baterie - pasMetri * DESCARCARE_PE_METRU);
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
  drona.sector = null; // sectorul liber il ia o rezerva in acoperaSectoareLibere
  drona.mod = 'intoarcere';
}

function mijlocSector(i) {
  return (SECTOARE[i].x0 + SECTOARE[i].x1) / 2;
}

// Sectorul unei drone plecate la o alerta il acopera vecinii: fiecare isi largeste fasia pana la mijlocul lui.
// Daca are un singur vecin liber (margine sau vecinul e si el ocupat), acela il ia intreg.
function largesteVecinii() {
  const ocupat = SECTOARE.map(function (s, i) { return Festival.drone.some(function (d) { return d.sector === i && d.alerta; }); });
  const liber = function (i) { return i >= 0 && i < NR_PATRULE && !ocupat[i]; };
  Festival.drone.forEach(function (d) {
    if (d.sector === null || d.alerta || (d.mod !== 'patrula' && d.mod !== 'decolare')) return;
    const i = d.sector;
    const fasie = { x0: SECTOARE[i].x0, x1: SECTOARE[i].x1 };
    if (i > 0 && ocupat[i - 1]) fasie.x0 = liber(i - 2) ? mijlocSector(i - 1) : SECTOARE[i - 1].x0;
    if (i < NR_PATRULE - 1 && ocupat[i + 1]) fasie.x1 = liber(i + 2) ? mijlocSector(i + 1) : SECTOARE[i + 1].x1;
    if (fasie.x0 !== d.fasie.x0 || fasie.x1 !== d.fasie.x1) seteazaFasie(d, fasie);
  });
}

// Orice sector fara drona (baterie slaba) il ia cea mai apropiata rezerva incarcata
function acoperaSectoareLibere() {
  SECTOARE.forEach(function (sector, i) {
    if (Festival.drone.some(function (d) { return d.sector === i; })) return;
    const gata = Festival.drone.filter(function (d) {
      return d.mod === 'doc' && d.sector === null && d.baterie >= PRAG_PLECARE;
    });
    if (!gata.length) return;
    const mijloc = (sector.x0 + sector.x1) / 2;
    gata.sort(function (a, b) { return Math.abs(a.x - mijloc) - Math.abs(b.x - mijloc); });
    gata[0].sector = i;
    Festival.log(gata[0].id + ' preia sectorul ' + (i + 1));
    decoleaza(gata[0]); // in acelasi pas, ca sectorul sa nu ramana fara drona
  });
}

// Docul incarca; zborul consuma in zboaraSpre (pe metru)
function incarcaInDoc(drona, dt) {
  const minuteSim = dt * Festival.timp.viteza / 60;
  drona.baterie = Math.max(drona.baterie, Math.min(BATERIE_PLINA, drona.baterie + INCARCARE_PE_MIN * minuteSim));
}

// 1 daca punctul e in sectorul patrulat de drona, altfel 0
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
    libere.sort(function (d1, d2) {
      return (inSector(d2, a) - inSector(d1, a)) || (Math.hypot(d1.x - a.x, d1.y - a.y) - Math.hypot(d2.x - a.x, d2.y - a.y));
    });
    const drona = libere[0];
    a.dronaId = drona.id;
    drona.alerta = a;
    drona.mod = 'spre-tinta'; // zboaraSpre merge in linie dreapta: drumul cel mai scurt
    Festival.log(drona.id + ' zboara spre persoana');
  });
}

// Sub 25% drona lasa alerta: neconfirmata, o ia alta drona; confirmata, medicii sunt deja pe drum
function lasaAlerta(drona) {
  const a = drona.alerta;
  if (a.stare !== 'confirmat') {
    a.stare = 'nou';
    a.dronaId = null;
  }
  drona.alerta = null;
  predaSector(drona); // o rezerva ia sectorul, vecinii revin la fasiile lor
}

// spre-tinta -> asteapta (deasupra, card la operator) -> far daca e confirmat; inapoi la patrulare la fals / rezolvat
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
    drona.alerta = null; // vecinii revin la fasiile lor in largesteVecinii
    drona.mod = 'patrula';
    drona.punctCurent = punctApropiat(drona);
    Festival.log(drona.id + ' revine in sectorul ' + (drona.sector + 1));
  }
}

function actualizeazaDrona(drona, dt) {
  if (drona.mod === 'doc') {
    incarcaInDoc(drona, dt);
    if (drona.sector !== null) decoleaza(drona);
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
  if (drona.baterie < PRAG_INTOARCERE) {
    predaSector(drona);
    return;
  }
  if (!zboaraSpre(drona, drona.traseu[drona.punctCurent], dt)) return;
  drona.mod = 'patrula';
  drona.punctCurent = (drona.punctCurent + 1) % drona.traseu.length;
}

// Tine minte, pe patratele de 2 m, ultima secunda in care le-a vazut o camera (orice drona in aer)
function marcheazaVazut(drona) {
  const C = CELULA_ACOPERIRE;
  const c0 = Math.max(0, Math.floor((drona.x - RAZA_CAMERA) / C));
  const c1 = Math.min(coloaneScanare - 1, Math.floor((drona.x + RAZA_CAMERA) / C));
  const r0 = Math.max(0, Math.floor((drona.y - RAZA_CAMERA) / C));
  const r1 = Math.min(randuriScanare - 1, Math.floor((drona.y + RAZA_CAMERA) / C));
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      if (Math.hypot((c + 0.5) * C - drona.x, (r + 0.5) * C - drona.y) <= RAZA_CAMERA) vazutLa[r * coloaneScanare + c] = ceasScanare;
    }
  }
}

// Acoperire = % din suprafata festivalului vazuta de o camera in ultimele T_SCANARE secunde
function calculeazaAcoperire(dt) {
  ceasScanare += dt;
  Festival.drone.forEach(function (d) { if (d.mod !== 'doc') marcheazaVazut(d); });
  let vazute = 0;
  vazutLa.forEach(function (t) { if (ceasScanare - t <= T_SCANARE) vazute++; });
  Festival.acoperire = Math.round(vazute / vazutLa.length * 100);
  SECTOARE.forEach(function (s, i) {
    const d = Festival.drone.find(function (x) { return x.sector === i; });
    s.dronaId = d ? d.id : null;
    s.acoperitDe = Festival.drone.filter(function (x) { // cine zboara acum peste sector (vecinii, cand drona lui e la o alerta)
      return x.fasie && !x.alerta && (x.mod === 'patrula' || x.mod === 'decolare') && x.fasie.x0 < s.x1 && x.fasie.x1 > s.x0;
    }).map(function (x) { return x.id; });
  });
}

const SECTOARE = [];
for (let i = 0; i < NR_PATRULE; i++) {
  SECTOARE.push({ id: 'S' + (i + 1), x0: i * LATIME_SECTOR, x1: (i + 1) * LATIME_SECTOR, dronaId: 'D' + (i + 1), acoperitDe: [] });
}
Festival.sectoare = SECTOARE; // decor.js citeste SECTOARE direct
Festival.tScanare = T_SCANARE;

const coloaneScanare = Math.ceil(Festival.cfg.W / CELULA_ACOPERIRE);
const randuriScanare = Math.ceil(Festival.cfg.H / CELULA_ACOPERIRE);
const vazutLa = new Array(coloaneScanare * randuriScanare).fill(-Infinity);
let ceasScanare = 0;

adaugaDocuri(NR_PATRULE + NR_REZERVE);
Festival.drone = Festival.docuri.map(function (doc, i) {
  doc.dronaId = 'D' + (i + 1);
  return {
    id: doc.dronaId, x: doc.x, y: doc.y, baterie: BATERII_START[i],
    sector: i < NR_PATRULE ? i : null, mod: 'doc', traseu: [], punctCurent: 0, alerta: null, fasie: null
  };
});
Festival.acoperire = 0;

Festival.pasi.push(function (dt) {
  trimiteDroneLaAlerte();
  Festival.drone.forEach(function (d) { actualizeazaDrona(d, dt); });
  acoperaSectoareLibere();
  largesteVecinii();
  calculeazaAcoperire(dt);
});
