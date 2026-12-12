// drona.js: flota de 6 drone de patrulare + 2 rezerve in doc. Harta e taiata in 6 fasii verticale de arie egala (sectoare);
// fiecare drona zboara in zig-zag (benzi dus-intors) pe fasia ei. Sub 30% o rezerva (peste 60%) o schimba din zbor, pe acelasi traseu.
// La o alerta 'cazut' drona sectorului zboara in linie dreapta la persoana si o rezerva ii preia sectorul de unde a ramas; dupa alerta il reia din zbor.
// Daca nu mai e nicio rezerva, vecinii isi largesc fasiile peste sectorul gol.
// Festival.flota = statistici pentru raportul organizatorului (zboruri, km, schimburi de baterie, acoperire medie / minima).
// Siguranta zborului: cu vant > 12 m/s sau ploaie toate dronele stau la sol (Festival.vreme, test: ?vant=13 sau ?ploaie=1).
// Geofence: verificarea si farul plutesc la >= 5 m de scena si de turnuri; altitudini: patrulare 40 m, verificare 15 m, far 8 m (drone[].altitudine).
// Rezerva de intoarcere: drona pastreaza mereu bateria pana la doc + 15%; la far, o rezerva preia farul inainte ca drona sa plece.
// Incredere detectie 0-1 din distanta si altitudine (alerte[].incredere); sub 0,6 alerta e 'de verificat' in loc de 'nou'.
// Citeste: cfg, harta, turnuri, docuri, timp, alerte. Scrie: vreme, eveniment (daca lipseste), drone[].status, drone, sectoare, acoperire, flota, docuri (adauga K4..K8 + dronaId), alerte[].dronaId/stare/tGasit, pasi.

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
const PRAG_PLECARE = 60;                // % peste care o drona din doc (sau in drum spre doc) poate prelua un sector
const PRAG_SCHIMB = 30;                 // % la care pleaca o rezerva sa schimbe drona din zbor (ajunge inainte de 25%)
const DISTANTA_PREDARE = 5;             // m: cat de aproape trebuie sa ajunga rezerva ca sa preia sectorul din zbor
const PAS_DOCURI = 8;                   // m intre docuri, ca la K1-K3 din lume.js

// Siguranta zborului (fiecare valoare are motivul real langa ea)
const PARAMETRI_URL = new URLSearchParams(location.search);
const VANT_MAXIM = 12;                  // m/s: limita DJI Dock 3 cu Matrice 4D/4TD pentru zbor, decolare si aterizare (specificatii DJI)
const VANT_IMPLICIT = 4;                // m/s: vant slab de vara, cand pagina nu are ?vant=
const OPRIRE_LA_PLOAIE = true;          // Matrice 4TD e IP55 si poate zbura in ploaie, dar picaturile si apa pe lentila orbesc camera termica: regula noastra, la sol
const TEXT_LA_SOL = 'La sol - vant/ploaie';
const DISTANTA_GEOFENCE = 5;            // m reali: nu stam pe loc deasupra structurii scenei (truss, lumini, pirotehnie) si a turnurilor de ceata (jetul de apa); marja noastra
const ALT_PATRULA = 40;                 // m: patrulare, aceeasi valoare ca in HUD-ul din dispecerat.js
const ALT_MIN_MULTIME = 15;             // m: cel mai jos peste multime (verificare). In UE (Reg. 2019/947) zborul peste aglomerari de oameni cere autorizare AACR in categoria specifica; 15 m e regula noastra
const REZERVA_INTOARCERE = 15;          // %: peste bateria necesara drumului pana la doc (vant din fata, aterizare reluata); marja noastra
const DESCARCARE_PLUTIRE_PE_MIN = 0.4;  // % pe minut sim in plutire: un multirotor consuma pe loc cam cat in zbor (nu are aripi care sa-l poarte)
const MARJA_SCHIMB_FAR = 5;             // % peste minim la care pleaca inlocuitorul farului, ca sa ajunga inainte ca drona sa fie nevoita sa plece
// Increderea detectiei: cu cat camera e mai departe (distanta pe oblic = orizontal + altitudine), cu atat omul acopera mai putini
// pixeli din cei 640x512 ai camerei termice, deci AI-ul e mai putin sigur (ideea criteriilor Johnson). Pragurile sunt regula noastra.
const INCREDERE_MAXIMA = 0.95;          // nicio detectie automata nu e sigura 100%: decide operatorul
const INCREDERE_MINIMA = 0.3;           // sub atat nu mai e detectie, e zgomot
const DISTANTA_SIGURA = 40;             // m reali pe oblic: drept deasupra, de la altitudinea de patrulare
const DISTANTA_MAXIMA = 100;            // m reali pe oblic unde increderea ajunge la minim
const PRAG_INCREDERE = 0.6;             // sub el alerta e 'de verificat' (drona merge sa vada, dar fara alarma la operator)
const ALT_FAR = 8;                      // m: farul coboara langa pacient ca medicii sa-l vada; doar in punctul permis de geofence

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

// Drona ia sectorul i. Daca alta l-a lasat, zboara intai unde a ramas aceea si continua aceeasi ordine a benzilor
// (asa nu se rupe ritmul de scanare); altfel intra pe banda cea mai apropiata.
function iaSector(drona, i) {
  const sector = SECTOARE[i];
  drona.sector = i;
  drona.fasie = { x0: sector.x0, x1: sector.x1 };
  drona.traseu = calculeazaBenzi(drona.fasie);
  drona.punctCurent = sector.preluare ? sector.preluare.punct : punctApropiat(drona);
  drona.intrare = sector.preluare;
  sector.preluare = null;
  drona.mod = 'decolare';
}

// Fasia largita de largesteVecinii (doar cand nu mai e nicio rezerva)
function seteazaFasie(drona, fasie) {
  drona.fasie = fasie;
  drona.traseu = calculeazaBenzi(fasie);
  drona.punctCurent = punctApropiat(drona);
}

// Muta drona spre tinta si scade bateria pe metri zburati; intoarce true cand a ajuns
function zboaraSpre(drona, tinta, dt) {
  const dx = tinta.x - drona.x;
  const dy = tinta.y - drona.y;
  const distanta = Math.hypot(dx, dy);
  const pasMetri = Math.min(distanta, VITEZA_DRONA * Festival.cfg.VITEZA_MISCARE * dt);
  drona.baterie = Math.max(0, drona.baterie - pasMetri * DESCARCARE_PE_METRU);
  metriZburati += pasMetri;
  if (distanta <= pasMetri) {
    drona.x = tinta.x;
    drona.y = tinta.y;
    return true;
  }
  drona.x += dx / distanta * pasMetri;
  drona.y += dy / distanta * pasMetri;
  return false;
}

// Drona lasa sectorul; tine minte unde a ramas, ca rezerva sa continue de acolo
function elibereazaSector(drona) {
  SECTOARE[drona.sector].preluare = { x: drona.x, y: drona.y, punct: drona.punctCurent };
  drona.sector = null;
}

function predaSector(drona) {
  schimburiBaterie++;
  Festival.log(drona.id + ' baterie ' + Math.round(drona.baterie) + '%, se intoarce la doc');
  elibereazaSector(drona);
  drona.mod = 'intoarcere';
}

function mijlocSector(i) {
  return (SECTOARE[i].x0 + SECTOARE[i].x1) / 2;
}

// Rezerva = drona fara sector si fara treaba (in doc sau in drum spre doc), cu baterie peste PRAG_PLECARE
function esteRezerva(d) {
  return d.sector === null && !d.alerta && !d.inlocuieste && (d.mod === 'doc' || d.mod === 'intoarcere') && d.baterie > PRAG_PLECARE;
}

function ceaMaiApropiataRezerva(punct) {
  const rezerve = Festival.drone.filter(esteRezerva);
  rezerve.sort(function (a, b) { return Math.hypot(a.x - punct.x, a.y - punct.y) - Math.hypot(b.x - punct.x, b.y - punct.y); });
  return rezerve[0] || null;
}

// Orice sector ramas fara drona il ia imediat (in acelasi pas, deci sub 30 s sim) cea mai apropiata rezerva
function acoperaSectoareLibere() {
  SECTOARE.forEach(function (sector, i) {
    if (Festival.drone.some(function (d) { return d.sector === i; })) return;
    const rezerva = ceaMaiApropiataRezerva(sector.preluare || { x: mijlocSector(i), y: Festival.cfg.H });
    if (!rezerva) return; // nicio rezerva: vecinii isi largesc fasiile (largesteVecinii)
    iaSector(rezerva, i);
    Festival.log(rezerva.id + ' preia sectorul ' + (i + 1));
  });
}

// Plan de rezerva cand toate rezervele sunt ocupate: vecinii sectorului gol isi largesc fasiile pana la mijlocul lui
// (un singur vecin liber: il ia intreg), apoi revin cand sectorul are iar drona.
function largesteVecinii() {
  const gol = SECTOARE.map(function (s, i) { return !Festival.drone.some(function (d) { return d.sector === i; }); });
  const plin = function (i) { return i >= 0 && i < NR_PATRULE && !gol[i]; };
  Festival.drone.forEach(function (d) {
    if (d.sector === null || !d.fasie || d.inlocuieste || d.intrare || d.mod !== 'patrula') return; // review P0 #8: garda pe fasie
    const i = d.sector;
    const fasie = { x0: SECTOARE[i].x0, x1: SECTOARE[i].x1 };
    if (i > 0 && gol[i - 1]) fasie.x0 = plin(i - 2) ? mijlocSector(i - 1) : SECTOARE[i - 1].x0;
    if (i < NR_PATRULE - 1 && gol[i + 1]) fasie.x1 = plin(i + 2) ? mijlocSector(i + 1) : SECTOARE[i + 1].x1;
    if (fasie.x0 !== d.fasie.x0 || fasie.x1 !== d.fasie.x1) seteazaFasie(d, fasie);
  });
}

// Drona porneste dupa 'titular' ca sa ii ia sectorul din zbor (schimb de baterie sau revenire dupa o alerta)
function pornesteSchimb(drona, titular) {
  drona.inlocuieste = titular;
  drona.traseu = titular.traseu; // dispecerat.js deseneaza directia spre traseu[punctCurent]
  drona.punctCurent = titular.punctCurent;
  drona.mod = 'decolare';
}

// Sub PRAG_SCHIMB pleaca o rezerva spre drona si o schimba din zbor: sectorul nu ramane nicio clipa fara camera
function cheamaSchimb(drona) {
  if (Festival.drone.some(function (d) { return d.inlocuieste === drona; })) return;
  const rezerva = ceaMaiApropiataRezerva(drona);
  if (!rezerva) return;
  pornesteSchimb(rezerva, drona);
  Festival.log(rezerva.id + ' pleaca sa o schimbe pe ' + drona.id + ' (baterie ' + Math.round(drona.baterie) + '%)');
}

// O ajunge din urma pe titular si ii preia sectorul exact din punctul in care e, pe acelasi traseu
function urmeazaSchimb(drona, dt) {
  const titular = drona.inlocuieste;
  if (titular.sector === null) { // titularul a plecat intre timp: sectorul liber il imparte acoperaSectoareLibere
    drona.inlocuieste = null;
    drona.mod = 'intoarcere';
    return;
  }
  zboaraSpre(drona, titular, dt);
  if (Math.hypot(titular.x - drona.x, titular.y - drona.y) > DISTANTA_PREDARE) return;
  if (titular.baterie < PRAG_SCHIMB) schimburiBaterie++; // altfel e o drona care revine dupa o alerta
  drona.sector = titular.sector;
  drona.fasie = titular.fasie;
  drona.traseu = titular.traseu;
  drona.punctCurent = titular.punctCurent;
  drona.inlocuieste = null;
  drona.mod = 'patrula';
  titular.sector = null;
  titular.mod = 'intoarcere';
  Festival.log(drona.id + ' preia sectorul ' + (drona.sector + 1) + ' din zbor, ' + titular.id + ' se intoarce la doc');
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

// Alertele 'cazut' noi merg la drona care patruleaza acel sector (altfel la cea mai apropiata).
// Drona lasa sectorul (o rezerva il preia imediat) si zboara in linie dreapta, drumul cel mai scurt.
// Increderea scade liniar cu distanta pe oblic de la cea mai apropiata drona in aer (camera ei a vazut persoana)
function incredereDetectie(punct) {
  let distanta = Infinity;
  Festival.drone.forEach(function (d) {
    if (d.mod === 'doc') return;
    const orizontal = Math.hypot(d.x - punct.x, d.y - punct.y) * Festival.cfg.SCARA;
    distanta = Math.min(distanta, Math.hypot(orizontal, d.altitudine || ALT_PATRULA));
  });
  const f = (distanta - DISTANTA_SIGURA) / (DISTANTA_MAXIMA - DISTANTA_SIGURA);
  const v = INCREDERE_MAXIMA - Math.min(1, Math.max(0, f)) * (INCREDERE_MAXIMA - INCREDERE_MINIMA);
  return Math.round(v * 100) / 100;
}

function stareFaraDrona(a) {
  return a.incredere < PRAG_INCREDERE ? 'de verificat' : 'nou';
}

// Alerta noua de la risc.js: ii punem increderea reala; sub 0,6 devine 'de verificat'
function evalueazaAlerteNoi() {
  Festival.alerte.forEach(function (a) {
    if (a.tip !== 'cazut' || a.stare !== 'nou' || a.incredereDetectie !== undefined) return;
    a.incredere = a.incredereDetectie = incredereDetectie(a);
    a.stare = stareFaraDrona(a);
    if (a.stare === 'de verificat') Festival.log('Detectie nesigura (' + Math.round(a.incredere * 100) + '%), drona merge sa verifice');
  });
}

function trimiteDroneLaAlerte() {
  Festival.alerte.forEach(function (a) {
    if (a.tip !== 'cazut' || (a.stare !== 'nou' && a.stare !== 'de verificat') || a.dronaId) return;
    const libere = Festival.drone.filter(function (d) { return d.mod === 'patrula' && d.sector !== null && d.baterie >= PRAG_INTOARCERE; });
    if (!libere.length) return;
    libere.sort(function (d1, d2) {
      return (inSector(d2, a) - inSector(d1, a)) || (Math.hypot(d1.x - a.x, d1.y - a.y) - Math.hypot(d2.x - a.x, d2.y - a.y));
    });
    const drona = libere[0];
    a.dronaId = drona.id;
    drona.alerta = a;
    drona.sectorAcasa = drona.sector;
    elibereazaSector(drona);
    drona.mod = 'spre-tinta';
    Festival.log(drona.id + ' zboara spre persoana');
  });
}

// Sub 25% drona lasa alerta: neconfirmata, o ia alta drona; confirmata, medicii sunt deja pe drum
function lasaAlerta(drona) {
  const inlocuitor = Festival.drone.find(function (d) { return d.schimbaFar === drona; });
  if (inlocuitor) { // alerta merge la inlocuitorul care e deja in drum, nu se reseteaza
    drona.alerta.dronaId = inlocuitor.id;
    drona.alerta = null;
  }
  elibereazaAlerta(drona);
  drona.mod = 'intoarcere';
  Festival.log(drona.id + ' baterie ' + Math.round(drona.baterie) + '%, se intoarce la doc');
}

// Dupa alerta drona isi reia sectorul din zbor de la rezerva care l-a tinut (sau direct, daca e liber); cu baterie putina, merge la doc
function revinoDupaAlerta(drona) {
  const i = drona.sectorAcasa;
  drona.alerta = null;
  drona.sectorAcasa = null;
  const titular = Festival.drone.find(function (d) { return i !== null && d.sector === i; });
  if (i === null || drona.baterie < PRAG_SCHIMB) drona.mod = 'intoarcere'; // inlocuitorul unui far nu are sector propriu
  else if (titular) pornesteSchimb(drona, titular);
  else iaSector(drona, i);
  Festival.log(drona.id + (drona.mod === 'intoarcere' ? ' se intoarce la doc' : ' revine in sectorul ' + (i + 1)));
}

// spre-tinta -> asteapta (deasupra, card la operator) -> far daca e confirmat; la fals / rezolvat revine in sector
function urmeazaAlerta(drona, dt) {
  const a = drona.alerta;
  if (drona.schimbaFar) {
    preiaFarul(drona, dt);
    return;
  }
  const minim = bateriePentruDoc(drona);
  if (drona.baterie < minim) { // regula de siguranta: drona pleaca oricum, cu sau fara inlocuitor
    lasaAlerta(drona);
    return;
  }
  const plutire = drona.mod === 'asteapta' || drona.mod === 'far';
  if (plutire) consumaPlutire(drona, dt);
  if (plutire && drona.baterie < minim + MARJA_SCHIMB_FAR) cheamaInlocuitorFar(drona);
  if (drona.mod === 'spre-tinta' && zboaraSpre(drona, punctPermis(a), dt)) {
    drona.mod = 'asteapta';
    a.stare = 'verificare';
    a.incredere = Math.max(a.incredere, incredereDetectie(a)); // de aproape, la 15 m, operatorul vede imaginea mai clara
    a.tGasit = Festival.timp.min;
    Festival.log(drona.id + ' deasupra persoanei, asteapta operatorul');
  }
  if (a.stare === 'confirmat') drona.mod = 'far';
  if (a.stare === 'fals' || a.stare === 'rezolvat') revinoDupaAlerta(drona);
}

function patruleaza(drona, dt) {
  if (drona.baterie < Math.max(PRAG_INTOARCERE, bateriePentruDoc(drona))) {
    predaSector(drona); // schimbul din zbor n-a reusit la timp
    return;
  }
  if (drona.baterie < PRAG_SCHIMB) cheamaSchimb(drona);
  if (drona.intrare) {
    if (zboaraSpre(drona, drona.intrare, dt)) drona.intrare = null;
    return;
  }
  if (!zboaraSpre(drona, drona.traseu[drona.punctCurent], dt)) return;
  drona.mod = 'patrula';
  drona.punctCurent = (drona.punctCurent + 1) % drona.traseu.length;
}

// Alerta ramane fara drona: neconfirmata, o ia alta drona; confirmata, medicii sunt deja pe drum
function elibereazaAlerta(drona) {
  const a = drona.alerta;
  if (a && a.stare !== 'confirmat') {
    a.stare = stareFaraDrona(a);
    a.dronaId = null;
  }
  drona.alerta = null;
  drona.sectorAcasa = null;
}

// Vant peste limita sau ploaie: toate dronele aterizeaza, nimeni nu decoleaza. Evenimentul pleaca o singura data la schimbare.
function zborPermis() {
  const v = Festival.vreme;
  const rea = v.vantMs > VANT_MAXIM || (v.ploaie && OPRIRE_LA_PLOAIE);
  if (rea !== laSolPentruVreme) {
    laSolPentruVreme = rea;
    Festival.eveniment(rea ? 'Drone la sol: ' + (v.ploaie ? 'ploaie' : 'vant ' + v.vantMs + ' m/s') : 'Drone in aer: vremea permite zborul');
    Festival.drone.forEach(function (d) { d.status = rea ? TEXT_LA_SOL : ''; });
  }
  return !rea;
}

function aterizeazaToate() {
  Festival.drone.forEach(function (d) {
    if (d.alerta) elibereazaAlerta(d);
    if (d.sector !== null && d.mod !== 'doc') elibereazaSector(d);
    d.sector = null;
    d.inlocuieste = null;
    d.intrare = null;
    if (d.mod !== 'doc') d.mod = 'intoarcere';
  });
}

// Daca punctul e in zona interzisa, il mutam pe marginea ei (cel mai apropiat punct permis)
function iesiDinScena(p, marja) {
  const s = Festival.harta.scena;
  if (p.x < s.x - marja || p.x > s.x + s.w + marja || p.y > s.y + s.h + marja) return p;
  const variante = [{ x: s.x - marja, y: p.y }, { x: s.x + s.w + marja, y: p.y }, { x: p.x, y: s.y + s.h + marja }];
  variante.sort(function (a, b) { return Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y); });
  return variante[0];
}

function iesiDinTurn(p, turn, marja) {
  const d = Math.hypot(p.x - turn.x, p.y - turn.y);
  if (d >= marja) return p;
  if (d === 0) return { x: turn.x, y: turn.y + marja };
  return { x: turn.x + (p.x - turn.x) / d * marja, y: turn.y + (p.y - turn.y) / d * marja };
}

// Geofence: punctul de plutire (verificare / far) cel mai apropiat de persoana, la >= 5 m reali de scena si de turnuri
function punctPermis(p) {
  const marja = DISTANTA_GEOFENCE / Festival.cfg.SCARA;
  let q = { x: p.x, y: p.y };
  for (let k = 0; k < 3; k++) { // de 3 ori: iesirea dintr-o zona poate intra in alta
    q = iesiDinScena(q, marja);
    Festival.turnuri.forEach(function (t) { q = iesiDinTurn(q, t, marja); });
  }
  return q;
}

// Bateria minima ca drona sa ajunga la docul ei, plus REZERVA_INTOARCERE
function bateriePentruDoc(drona) {
  const doc = Festival.docuri.find(function (d) { return d.dronaId === drona.id; });
  return Math.hypot(drona.x - doc.x, drona.y - doc.y) * DESCARCARE_PE_METRU + REZERVA_INTOARCERE;
}

function consumaPlutire(drona, dt) {
  drona.baterie = Math.max(0, drona.baterie - DESCARCARE_PLUTIRE_PE_MIN * dt * Festival.timp.viteza / 60);
}

// Farul ar cobori bateria sub minimul de intoarcere: o rezerva pleaca spre pacient si preia farul cand ajunge
function cheamaInlocuitorFar(drona) {
  if (Festival.drone.some(function (d) { return d.schimbaFar === drona; })) return;
  const rezerva = ceaMaiApropiataRezerva(drona);
  if (!rezerva) return;
  rezerva.alerta = drona.alerta;
  rezerva.schimbaFar = drona;
  rezerva.mod = 'spre-tinta';
  Festival.log(rezerva.id + ' pleaca sa preia farul de la ' + drona.id + ' (baterie ' + Math.round(drona.baterie) + '%)');
}

// Inlocuitorul ajunge deasupra pacientului si abia atunci pleaca drona veche: pacientul nu ramane nicio clipa fara drona
function preiaFarul(drona, dt) {
  const a = drona.alerta;
  if (a.stare === 'fals' || a.stare === 'rezolvat') {
    drona.alerta = null;
    drona.schimbaFar = null;
    drona.mod = 'intoarcere';
    return;
  }
  if (!zboaraSpre(drona, punctPermis(a), dt)) return;
  const veche = drona.schimbaFar;
  if (veche.alerta === a) {
    veche.alerta = null;
    veche.sectorAcasa = null;
    veche.mod = 'intoarcere';
  }
  drona.schimbaFar = null;
  drona.mod = a.stare === 'confirmat' ? 'far' : 'asteapta';
  a.dronaId = drona.id;
  Festival.log(drona.id + ' a preluat farul, ' + veche.id + ' se intoarce la doc');
}

function altitudineDrona(drona) {
  if (drona.mod === 'doc') return 0;
  if (drona.mod === 'far') return ALT_FAR;
  return drona.mod === 'asteapta' ? ALT_MIN_MULTIME : ALT_PATRULA;
}

function actualizeazaDrona(drona, dt) {
  if (drona.mod === 'doc') {
    incarcaInDoc(drona, dt);
    if (drona.sector === null) return;
    iaSector(drona, drona.sector); // pornirea zilei: D1..D6 decoleaza spre sectoarele lor
    Festival.log(drona.id + ' decoleaza spre sectorul ' + (drona.sector + 1));
    return;
  }
  if (drona.inlocuieste) urmeazaSchimb(drona, dt);
  else if (drona.mod === 'intoarcere') {
    const doc = Festival.docuri.find(function (d) { return d.dronaId === drona.id; });
    if (zboaraSpre(drona, doc, dt)) drona.mod = 'doc';
  } else if (drona.alerta) urmeazaAlerta(drona, dt);
  else patruleaza(drona, dt);
  drona.altitudine = altitudineDrona(drona);
}

// Statistici pentru raport. Acoperirea se numara de la primul 100% (inainte flota inca decoleaza).
function actualizeazaFlota() {
  Festival.drone.forEach(function (d) {
    if (d.inDoc && d.mod !== 'doc') zboruri++;
    d.inDoc = d.mod === 'doc';
  });
  if (Festival.acoperire >= 100) acoperireNumarata = true;
  if (acoperireNumarata) {
    sumaAcoperire += Festival.acoperire;
    pasiAcoperire++;
    acoperireMinima = Math.min(acoperireMinima, Festival.acoperire);
  }
  Festival.flota = {
    zboruri: zboruri,
    km: Math.round(metriZburati * Festival.cfg.SCARA / 100) / 10, // km reali (harta e la scara 1:3)
    schimburiBaterie: schimburiBaterie,
    acoperireMedie: pasiAcoperire ? Math.round(sumaAcoperire / pasiAcoperire * 10) / 10 : 0,
    acoperireMin: pasiAcoperire ? acoperireMinima : 0
  };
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
    s.acoperitDe = Festival.drone.filter(function (x) { // cine zboara acum peste sector (si vecinii, cand fasiile sunt largite)
      return x.sector !== null && (x.mod === 'patrula' || x.mod === 'decolare') && x.fasie.x0 < s.x1 && x.fasie.x1 > s.x0;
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
let metriZburati = 0;
let zboruri = 0;
let schimburiBaterie = 0;
let acoperireNumarata = false;
let sumaAcoperire = 0;
let pasiAcoperire = 0;
let acoperireMinima = 100;

adaugaDocuri(NR_PATRULE + NR_REZERVE);
Festival.drone = Festival.docuri.map(function (doc, i) {
  doc.dronaId = 'D' + (i + 1);
  return {
    id: doc.dronaId, x: doc.x, y: doc.y, baterie: BATERII_START[i],
    sector: i < NR_PATRULE ? i : null, mod: 'doc', traseu: [], punctCurent: 0, alerta: null, fasie: null, sectorAcasa: null, inlocuieste: null, intrare: null, inDoc: true, status: '', altitudine: 0, schimbaFar: null
  };
});
Festival.acoperire = 0;
Festival.vreme = { vantMs: Number(PARAMETRI_URL.get('vant')) || VANT_IMPLICIT, ploaie: PARAMETRI_URL.get('ploaie') === '1' };
if (!Festival.eveniment) Festival.eveniment = function (text) { Festival.log(text); }; // dispecerat.js il poate inlocui (ex. trimite si pe telefon)
let laSolPentruVreme = false;
actualizeazaFlota();

Festival.pasi.push(function (dt) {
  const zbor = zborPermis();
  evalueazaAlerteNoi(); // si cu dronele la sol: fara camera in aer, increderea e minima
  if (zbor) trimiteDroneLaAlerte();
  else aterizeazaToate();
  Festival.drone.forEach(function (d) { actualizeazaDrona(d, dt); });
  if (zbor) {
    acoperaSectoareLibere();
    largesteVecinii();
  }
  calculeazaAcoperire(dt);
  actualizeazaFlota();
});
