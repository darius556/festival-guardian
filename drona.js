// drona.js: 6 drone patruleaza in zig-zag cate o fasie verticala (sector), doar peste multimea din ea; 2 rezerve asteapta in doc si le schimba din zbor;
// la o persoana cazuta drona zboara la ea, o rezerva ii tine sectorul. Siguranta: vant/ploaie la sol, geofence, rezerva de baterie pana la doc.
// Citeste: cfg, harta, zonePublice, zone, oameni, turnuri, docuri, timp, alerte. Scrie: drone, sectoare, acoperire, flota, vreme, eveniment (daca lipseste),
// docuri (K4..K8 + dronaId), alerte[].dronaId/stare/incredere/tGasit, pasi.

const NR_PATRULE = 6;                   // drone in aer, una pe sector: 6 fasii de ~100 m reali, cat scaneaza o drona intr-un ciclu scurt
const NR_REZERVE = 2;                   // drone incarcate in doc: acopera o alerta si o schimbare de baterie in acelasi timp (regula noastra)
const VITEZA_DRONA = 8;                 // m/s reali la patrulare, aleasa de noi sub viteza maxima a dronei (dispecerat.js o afiseaza in HUD)
const RAZA_CAMERA = 10;                 // m pe harta (30 m reali, scara 1:3): raza petei vazute de camera termica; aproximare a noastra
const DISTANTA_BENZI = 2 * RAZA_CAMERA; // m: cel mult atat intre benzi, ca petele camerei sa se atinga (nimic nescanat)
const MARGINE_INTERIOARA = 6;           // m pe harta: benzile raman atat in interiorul gardului, intorc la marginea sectorului, nu in colturile hartii
const DISTANTA_GEOFENCE = 5;            // m reali: nu stam pe loc deasupra scenei (truss, lumini, pirotehnie) si a turnurilor de ceata (jetul de apa); marja noastra
const ACOPERISURI = ['scena', 'cort'];  // Festival.harta: nu zburam benzi peste acoperisul scenei si al cortului medical
const DENSITATE_MULTIME = 0.5;          // oameni/m2: o celula risc.js peste prag e multime, chiar in afara zonelor de public (Darius)
const MINUTE_REPLANIFICARE = 10;        // min sim: la atat isi recalculeaza dronele zona de multime din sector
const LATIME_SECTOR = Festival.cfg.W / NR_PATRULE;                           // m, fasii egale = arii egale
const T_SCANARE = durataCiclu(benziInZona({ x0: LATIME_SECTOR, x1: 2 * LATIME_SECTOR, y0: 0, y1: Festival.cfg.H })); // s de demo: cel mai lung ciclu posibil (o fasie intreaga, fara acoperis)
const CELULA_ACOPERIRE = 2;             // m: latura patratelelor in care tinem minte cand le-a vazut o camera (precizia masuratorii)
const BATERII_START = [100, 67, 100, 100, 100, 100, 95, 95]; // % D1..D8: D2 pleaca mai descarcata ca demo-ul sa arate o rotatie (~13:35)
const DESCARCARE_PE_MIN = 0.4;          // % pe minut sim, in zbor sau in plutire: valoare de demo (ziua e comprimata); real: 54 min zbor (DJI Matrice 4TD)
const METRI_PE_MIN_SIM = 12;            // m de harta zburati intr-un minut sim la x120 (8 m/s x 3 x 60 s / 120)
const DESCARCARE_PE_METRU = DESCARCARE_PE_MIN / METRI_PE_MIN_SIM; // % pe metru de harta zburat
const PRAG_INTOARCERE = 25;             // %: sub el drona preda sectorul si se intoarce (regula noastra, peste avertizarea de baterie a dronei)
const PRAG_SCHIMB = 30;                 // %: pleaca o rezerva sa schimbe drona din zbor, ca sa ajunga inainte de PRAG_INTOARCERE
const PRAG_PLECARE = 60;                // %: peste el o drona din doc (sau in drum spre doc) poate prelua un sector
const BATERIE_PLINA = 95;               // %: pana aici incarca docul (DJI Dock 3: 15 -> 95% in 27 min)
const BATERIE_INCEPUT_INCARCARE = 15;   // %: capatul de jos al masuratorii DJI de mai sus
const MINUTE_INCARCARE = 27;            // min: DJI Dock 3, 15 -> 95%
const INCARCARE_PE_MIN = (BATERIE_PLINA - BATERIE_INCEPUT_INCARCARE) / MINUTE_INCARCARE; // % pe minut sim in doc
const DISTANTA_PREDARE = 5;             // m pe harta: cat de aproape ajunge rezerva ca sa preia sectorul din zbor (regula noastra)
const PAS_DOCURI = 8;                   // m intre docuri, ca la K1-K3 din lume.js
const VANT_MAXIM = 12;                  // m/s: limita DJI Dock 3 cu Matrice 4D/4TD pentru zbor, decolare si aterizare (specificatii DJI)
const VANT_IMPLICIT = 4;                // m/s: vant slab de vara, cand pagina nu are ?vant=
const OPRIRE_LA_PLOAIE = true;          // Matrice 4TD e IP55 si poate zbura in ploaie, dar apa pe lentila orbeste camera termica: regula noastra, la sol
const TEXT_LA_SOL = 'La sol - vant/ploaie';
const TRECERI_GEOFENCE = 3;             // de cate ori mutam punctul: iesirea dintr-o zona interzisa poate intra in alta
const ALT_PATRULA = 40;                 // m: patrulare, aceeasi valoare ca in HUD-ul din dispecerat.js
const ALT_MIN_MULTIME = 15;             // m: cel mai jos peste multime (verificare). In UE (Reg. 2019/947) zborul peste aglomerari cere autorizare in categoria specifica; 15 m e regula noastra
const ALT_FAR = 8;                      // m: farul coboara langa pacient ca medicii sa-l vada; doar in punctul permis de geofence
const REZERVA_INTOARCERE = 15;          // %: peste bateria necesara drumului pana la doc (vant din fata, aterizare reluata); marja noastra
const MARJA_SCHIMB_FAR = 5;             // %: peste minim pleaca inlocuitorul farului, ca sa ajunga inainte ca drona sa fie nevoita sa plece
// Increderea detectiei: cu cat camera e mai departe (pe oblic = orizontal + altitudine), cu atat omul acopera mai putini pixeli
// din cei 640x512 ai camerei termice, deci AI-ul e mai putin sigur (ideea criteriilor Johnson). Pragurile sunt regula noastra.
const INCREDERE_MAXIMA = 0.95;          // nicio detectie automata nu e sigura 100%: decide operatorul
const INCREDERE_MINIMA = 0.3;           // sub atat nu mai e detectie, e zgomot
const DISTANTA_SIGURA = 40;             // m reali pe oblic: drept deasupra, de la altitudinea de patrulare
const DISTANTA_MAXIMA = 100;            // m reali pe oblic unde increderea ajunge la minim
const PRAG_INCREDERE = 0.6;             // sub el alerta e 'de verificat' (drona merge sa vada, dar fara alarma la operator)
const SECUNDE_PE_MINUT = 60;
const METRI_PE_KM = 1000;

// ---------- Traseu: benzi in zig-zag pe o fasie ----------

// Acoperisurile (scena, cort) largite cu marja de geofence, in m harta
function zoneAcoperis() {
  const marja = DISTANTA_GEOFENCE / Festival.cfg.SCARA;
  return ACOPERISURI.map(function (nume) {
    const z = Festival.harta[nume];
    return { x0: z.x - marja, x1: z.x + z.w + marja, y0: z.y - marja, y1: z.y + z.h + marja };
  });
}

// Capetele unei benzi la x: in interiorul gardului (MARGINE_INTERIOARA); o banda care ar trece peste un acoperis
// se opreste inaintea lui (acoperis in jumatatea de sus -> incepe sub el, in jumatatea de jos -> se termina deasupra lui).
function capeteBanda(x) {
  const capete = { sus: MARGINE_INTERIOARA, jos: Festival.cfg.H - MARGINE_INTERIOARA };
  zoneAcoperis().forEach(function (a) {
    if (x < a.x0 || x > a.x1) return;
    if (a.y0 + a.y1 < Festival.cfg.H) capete.sus = Math.max(capete.sus, a.y1);
    else capete.jos = Math.min(capete.jos, a.y0);
  });
  return capete;
}

// Dreptunghiurile unde e multimea: zonele de public din lume.js + celulele risc.js peste DENSITATE_MULTIME
function dreptunghiuriMultime() {
  const z = Festival.cfg.ZONA, lista = (Festival.zonePublice || []).map(function (p) { return { x0: p.x, x1: p.x + p.w, y0: p.y, y1: p.y + p.h }; });
  (Festival.zone || []).forEach(function (rand, r) {
    rand.forEach(function (zona, c) { if (zona.densitate > DENSITATE_MULTIME) lista.push({ x0: c * z, x1: (c + 1) * z, y0: r * z, y1: (r + 1) * z }); });
  });
  return lista;
}

// Cel mai mic dreptunghi din fasie care cuprinde toata multimea din ea; fasie fara multime -> fasia intreaga
function zonaMultimii(fasie) {
  const zona = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  dreptunghiuriMultime().forEach(function (d) {
    const x0 = Math.max(d.x0, fasie.x0), x1 = Math.min(d.x1, fasie.x1);
    if (x0 >= x1) return;
    zona.x0 = Math.min(zona.x0, x0); zona.x1 = Math.max(zona.x1, x1);
    zona.y0 = Math.min(zona.y0, d.y0); zona.y1 = Math.max(zona.y1, d.y1);
  });
  return zona.x0 < zona.x1 ? zona : { x0: fasie.x0, x1: fasie.x1, y0: 0, y1: Festival.cfg.H };
}

// Benzi verticale peste zona, in interiorul gardului si ocolind acoperisurile; intorc la marginea zonei, nu in colturile hartii.
// Ultimul punct se leaga de primul (ciclu inchis). Distanta reala dintre benzi = latime / nr benzi, adica cel mult DISTANTA_BENZI.
function benziInZona(zona) {
  const latime = zona.x1 - zona.x0;
  const nrBenzi = Math.ceil(latime / DISTANTA_BENZI);
  const puncte = [];
  for (let k = 0; k < nrBenzi; k++) {
    const mijloc = zona.x0 + latime * (k + 0.5) / nrBenzi; // mijlocul benzii k
    const x = Math.min(Math.max(mijloc, MARGINE_INTERIOARA), Festival.cfg.W - MARGINE_INTERIOARA);
    const c = capeteBanda(x);
    const sus = Math.min(Math.max(c.sus, zona.y0), c.jos), jos = Math.max(Math.min(c.jos, zona.y1), sus);
    puncte.push({ x: x, y: k % 2 ? sus : jos }, { x: x, y: k % 2 ? jos : sus });
  }
  return puncte;
}

// Traseul unei drone: zig-zag doar peste multimea din fasia ei (perimetrul gol e traversat doar in tranzit)
function calculeazaBenzi(fasie) {
  return benziInZona(zonaMultimii(fasie));
}

// La MINUTE_REPLANIFICARE: dronele din patrula isi refac traseul dupa unde e multimea acum
function replanificaTrasee() {
  if (Festival.timp.min - ultimaReplanificare < MINUTE_REPLANIFICARE) return;
  ultimaReplanificare = Festival.timp.min;
  Festival.drone.forEach(function (drona) {
    if (drona.mod === 'patrula' && drona.fasie && !drona.inlocuieste && !drona.intrare) seteazaFasie(drona, drona.fasie);
  });
}

// Secunde de demo pentru un ciclu complet, la viteza de pe harta (VITEZA_DRONA x VITEZA_MISCARE)
function durataCiclu(puncte) {
  let metri = 0;
  puncte.forEach(function (punct, i) {
    const urmator = puncte[(i + 1) % puncte.length];
    metri += Math.hypot(urmator.x - punct.x, urmator.y - punct.y);
  });
  return metri / (VITEZA_DRONA * Festival.cfg.VITEZA_MISCARE);
}

// Indexul punctului din traseu cel mai apropiat de drona
function punctApropiat(drona) {
  let celMaiAproape = 0;
  drona.traseu.forEach(function (punct, i) {
    const ales = drona.traseu[celMaiAproape];
    if (Math.hypot(punct.x - drona.x, punct.y - drona.y) < Math.hypot(ales.x - drona.x, ales.y - drona.y)) celMaiAproape = i;
  });
  return celMaiAproape;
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

// ---------- Docuri si baterie ----------

// lume.js are 3 docuri; fiecare drona are nevoie de unul: le adaugam pe acelasi rand, alternativ dreapta / stanga
function adaugaDocuri(total) {
  const rand = Festival.docuri;
  for (let k = rand.length; k < total; k++) {
    const xuri = rand.map(function (doc) { return doc.x; });
    const x = k % 2 ? Math.max.apply(null, xuri) + PAS_DOCURI : Math.min.apply(null, xuri) - PAS_DOCURI;
    rand.push({ id: 'K' + (k + 1), x: x, y: rand[0].y, dronaId: null });
  }
}

function doculDronei(drona) {
  return Festival.docuri.find(function (doc) { return doc.dronaId === drona.id; });
}

// Docul incarca; zborul consuma in zboaraSpre (pe metru), plutirea in consumaPlutire (pe minut)
function incarcaInDoc(drona, dt) {
  const minuteSim = dt * Festival.timp.viteza / SECUNDE_PE_MINUT;
  drona.baterie = Math.max(drona.baterie, Math.min(BATERIE_PLINA, drona.baterie + INCARCARE_PE_MIN * minuteSim));
}

function consumaPlutire(drona, dt) {
  drona.baterie = Math.max(0, drona.baterie - DESCARCARE_PE_MIN * dt * Festival.timp.viteza / SECUNDE_PE_MINUT);
}

// Bateria minima ca drona sa ajunga la docul ei, plus REZERVA_INTOARCERE
function bateriePentruDoc(drona) {
  const doc = doculDronei(drona);
  return Math.hypot(drona.x - doc.x, drona.y - doc.y) * DESCARCARE_PE_METRU + REZERVA_INTOARCERE;
}

// ---------- Sectoare si rezerve ----------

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

// 1 daca punctul e in sectorul patrulat de drona, altfel 0
function inSector(drona, punct) {
  const sector = SECTOARE[drona.sector];
  return sector && punct.x >= sector.x0 && punct.x < sector.x1 ? 1 : 0;
}

// Rezerva = drona fara sector si fara treaba (in doc sau in drum spre doc), cu baterie peste PRAG_PLECARE
function esteRezerva(drona) {
  return drona.sector === null && !drona.alerta && !drona.inlocuieste && (drona.mod === 'doc' || drona.mod === 'intoarcere') && drona.baterie > PRAG_PLECARE;
}

function ceaMaiApropiataRezerva(punct) {
  const rezerve = Festival.drone.filter(esteRezerva);
  rezerve.sort(function (a, b) { return Math.hypot(a.x - punct.x, a.y - punct.y) - Math.hypot(b.x - punct.x, b.y - punct.y); });
  return rezerve[0] || null;
}

// Orice sector ramas fara drona il ia imediat (in acelasi pas, deci sub 30 s sim) cea mai apropiata rezerva
function acoperaSectoareLibere() {
  SECTOARE.forEach(function (sector, i) {
    if (Festival.drone.some(function (drona) { return drona.sector === i; })) return;
    const rezerva = ceaMaiApropiataRezerva(sector.preluare || { x: mijlocSector(i), y: Festival.cfg.H });
    if (!rezerva) return; // nicio rezerva: vecinii isi largesc fasiile (largesteVecinii)
    iaSector(rezerva, i);
    Festival.log(rezerva.id + ' preia sectorul ' + (i + 1));
  });
}

// Fasia largita de largesteVecinii (doar cand nu mai e nicio rezerva)
function seteazaFasie(drona, fasie) {
  drona.fasie = fasie;
  drona.traseu = calculeazaBenzi(fasie);
  drona.punctCurent = punctApropiat(drona);
}

// Plan de rezerva cand toate rezervele sunt ocupate: vecinii sectorului gol isi largesc fasiile pana la mijlocul lui
// (un singur vecin liber: il ia intreg), apoi revin cand sectorul are iar drona.
function largesteVecinii() {
  const gol = SECTOARE.map(function (sector, i) { return !Festival.drone.some(function (drona) { return drona.sector === i; }); });
  const plin = function (i) { return i >= 0 && i < NR_PATRULE && !gol[i]; };
  Festival.drone.forEach(function (drona) {
    if (drona.sector === null || !drona.fasie || drona.inlocuieste || drona.intrare || drona.mod !== 'patrula') return;
    const i = drona.sector;
    const fasie = { x0: SECTOARE[i].x0, x1: SECTOARE[i].x1 };
    if (i > 0 && gol[i - 1]) fasie.x0 = plin(i - 2) ? mijlocSector(i - 1) : SECTOARE[i - 1].x0;
    if (i < NR_PATRULE - 1 && gol[i + 1]) fasie.x1 = plin(i + 2) ? mijlocSector(i + 1) : SECTOARE[i + 1].x1;
    if (fasie.x0 !== drona.fasie.x0 || fasie.x1 !== drona.fasie.x1) seteazaFasie(drona, fasie);
  });
}

// ---------- Schimb din zbor ----------

// Drona porneste dupa 'titular' ca sa ii ia sectorul din zbor (schimb de baterie sau revenire dupa o alerta)
function pornesteSchimb(drona, titular) {
  drona.inlocuieste = titular;
  drona.traseu = titular.traseu; // dispecerat.js deseneaza directia spre traseu[punctCurent]
  drona.punctCurent = titular.punctCurent;
  drona.mod = 'decolare';
}

// Sub PRAG_SCHIMB pleaca o rezerva spre drona si o schimba din zbor: sectorul nu ramane nicio clipa fara camera
function cheamaSchimb(drona) {
  if (Festival.drone.some(function (alta) { return alta.inlocuieste === drona; })) return;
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

// ---------- Alerte 'cazut': incredere, trimitere, far ----------

// Increderea scade liniar cu distanta pe oblic de la cea mai apropiata drona in aer (camera ei a vazut persoana)
function incredereDetectie(punct) {
  let distanta = Infinity;
  Festival.drone.forEach(function (drona) {
    if (drona.mod === 'doc') return;
    const orizontal = Math.hypot(drona.x - punct.x, drona.y - punct.y) * Festival.cfg.SCARA;
    distanta = Math.min(distanta, Math.hypot(orizontal, drona.altitudine || ALT_PATRULA));
  });
  const fractie = Math.min(1, Math.max(0, (distanta - DISTANTA_SIGURA) / (DISTANTA_MAXIMA - DISTANTA_SIGURA)));
  const incredere = INCREDERE_MAXIMA - fractie * (INCREDERE_MAXIMA - INCREDERE_MINIMA);
  return Math.round(incredere * 100) / 100; // doua zecimale
}

function stareFaraDrona(alerta) {
  return alerta.incredere < PRAG_INCREDERE ? 'de verificat' : 'nou';
}

// Alerta noua de la risc.js: ii punem increderea reala; sub PRAG_INCREDERE devine 'de verificat'
function evalueazaAlerteNoi() {
  Festival.alerte.forEach(function (alerta) {
    if (alerta.tip !== 'cazut' || alerta.stare !== 'nou' || alerta.incredereDetectie !== undefined) return;
    alerta.incredere = alerta.incredereDetectie = incredereDetectie(alerta);
    alerta.stare = stareFaraDrona(alerta);
    if (alerta.stare === 'de verificat') Festival.log('Detectie nesigura (' + Math.round(alerta.incredere * 100) + '%), drona merge sa verifice');
  });
}

// Alertele 'cazut' noi merg la drona care patruleaza acel sector (altfel la cea mai apropiata).
// Drona lasa sectorul (o rezerva il preia imediat) si zboara in linie dreapta, drumul cel mai scurt.
function trimiteDroneLaAlerte() {
  Festival.alerte.forEach(function (alerta) {
    if (alerta.tip !== 'cazut' || (alerta.stare !== 'nou' && alerta.stare !== 'de verificat') || alerta.dronaId) return;
    const libere = Festival.drone.filter(function (drona) { return drona.mod === 'patrula' && drona.sector !== null && drona.baterie >= PRAG_INTOARCERE; });
    if (!libere.length) return;
    libere.sort(function (d1, d2) {
      return (inSector(d2, alerta) - inSector(d1, alerta)) || (Math.hypot(d1.x - alerta.x, d1.y - alerta.y) - Math.hypot(d2.x - alerta.x, d2.y - alerta.y));
    });
    const drona = libere[0];
    alerta.dronaId = drona.id;
    drona.alerta = alerta;
    drona.sectorAcasa = drona.sector;
    elibereazaSector(drona);
    drona.mod = 'spre-tinta';
    Festival.log(drona.id + ' zboara spre persoana');
  });
}

// Alerta ramane fara drona: neconfirmata, o ia alta drona; confirmata, medicii sunt deja pe drum
function elibereazaAlerta(drona) {
  const alerta = drona.alerta;
  if (alerta && alerta.stare !== 'confirmat') {
    alerta.stare = stareFaraDrona(alerta);
    alerta.dronaId = null;
  }
  drona.alerta = null;
  drona.sectorAcasa = null;
}

// Bateria a ajuns la minimul de intoarcere: drona lasa alerta (inlocuitorului farului, daca e deja in drum)
function lasaAlerta(drona) {
  const inlocuitor = Festival.drone.find(function (alta) { return alta.schimbaFar === drona; });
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
  const titular = Festival.drone.find(function (alta) { return i !== null && alta.sector === i; });
  if (i === null || drona.baterie < PRAG_SCHIMB) drona.mod = 'intoarcere'; // inlocuitorul unui far nu are sector propriu
  else if (titular) pornesteSchimb(drona, titular);
  else iaSector(drona, i);
  Festival.log(drona.id + (drona.mod === 'intoarcere' ? ' se intoarce la doc' : ' revine in sectorul ' + (i + 1)));
}

// Drona de pe alerta are sub 25% sau farul ar cobori bateria sub minimul de intoarcere: o rezerva pleaca spre pacient si preia farul cand ajunge
function cheamaInlocuitorFar(drona) {
  if (Festival.drone.some(function (alta) { return alta.schimbaFar === drona; })) return;
  const rezerva = ceaMaiApropiataRezerva(drona);
  if (!rezerva) return;
  rezerva.alerta = drona.alerta;
  rezerva.schimbaFar = drona;
  rezerva.mod = 'spre-tinta';
  Festival.log(rezerva.id + ' pleaca sa preia ' + (drona.mod === 'far' ? 'farul' : 'verificarea') + ' de la ' + drona.id + ' (baterie ' + Math.round(drona.baterie) + '%)');
}

// Inlocuitorul ajunge deasupra pacientului si abia atunci pleaca drona veche: pacientul nu ramane nicio clipa fara drona
function preiaFarul(drona, dt) {
  const alerta = drona.alerta;
  if (alerta.stare === 'fals' || alerta.stare === 'rezolvat') {
    drona.alerta = null;
    drona.schimbaFar = null;
    drona.mod = 'intoarcere';
    return;
  }
  if (!zboaraSpre(drona, punctPermis(alerta), dt)) return;
  const veche = drona.schimbaFar;
  if (veche.alerta === alerta) {
    veche.alerta = null;
    veche.sectorAcasa = null;
    veche.mod = 'intoarcere';
  }
  drona.schimbaFar = null;
  drona.mod = alerta.stare === 'confirmat' ? 'far' : 'asteapta';
  alerta.dronaId = drona.id;
  Festival.log(drona.id + ' a preluat farul, ' + veche.id + ' se intoarce la doc');
}

// spre-tinta -> asteapta (deasupra, card la operator) -> far daca e confirmat; la fals / rezolvat revine in sector
function urmeazaAlerta(drona, dt) {
  const alerta = drona.alerta;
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
  // sub 25% (sau aproape de minimul pana la doc) o rezerva vine si preia alerta / farul; drona veche pleaca abia cand rezerva e deasupra pacientului
  if (plutire && drona.baterie < Math.max(PRAG_INTOARCERE, minim + MARJA_SCHIMB_FAR)) cheamaInlocuitorFar(drona);
  if (drona.mod === 'spre-tinta' && zboaraSpre(drona, punctPermis(alerta), dt)) {
    drona.mod = 'asteapta';
    alerta.stare = 'verificare';
    alerta.incredere = Math.max(alerta.incredere, incredereDetectie(alerta)); // de aproape, la 15 m, operatorul vede imaginea mai clara
    alerta.tGasit = Festival.timp.min;
    Festival.log(drona.id + ' deasupra persoanei, asteapta operatorul');
  }
  if (alerta.stare === 'confirmat') drona.mod = 'far';
  if (alerta.stare === 'fals' || alerta.stare === 'rezolvat') revinoDupaAlerta(drona);
}

// ---------- Siguranta: vreme si geofence ----------

// Vant peste limita sau ploaie: toate dronele aterizeaza, nimeni nu decoleaza. Evenimentul pleaca o singura data la schimbare.
function zborPermis() {
  const vreme = Festival.vreme;
  const vremeRea = vreme.vantMs > VANT_MAXIM || (vreme.ploaie && OPRIRE_LA_PLOAIE);
  if (vremeRea !== laSolPentruVreme) {
    laSolPentruVreme = vremeRea;
    Festival.eveniment(vremeRea ? 'Drone la sol: ' + (vreme.ploaie ? 'ploaie' : 'vant ' + vreme.vantMs + ' m/s') : 'Drone in aer: vremea permite zborul');
    Festival.drone.forEach(function (drona) { drona.status = vremeRea ? TEXT_LA_SOL : ''; });
  }
  return !vremeRea;
}

function aterizeazaToate() {
  Festival.drone.forEach(function (drona) {
    if (drona.alerta) elibereazaAlerta(drona);
    if (drona.sector !== null && drona.mod !== 'doc') elibereazaSector(drona);
    drona.sector = null;
    drona.inlocuieste = null;
    drona.intrare = null;
    if (drona.mod !== 'doc') drona.mod = 'intoarcere';
  });
}

// Daca punctul e deasupra scenei (sau mai aproape de marja), il mutam pe cea mai apropiata margine permisa
function iesiDinScena(punct, marja) {
  const scena = Festival.harta.scena;
  if (punct.x < scena.x - marja || punct.x > scena.x + scena.w + marja || punct.y > scena.y + scena.h + marja) return punct;
  const variante = [{ x: scena.x - marja, y: punct.y }, { x: scena.x + scena.w + marja, y: punct.y }, { x: punct.x, y: scena.y + scena.h + marja }];
  variante.sort(function (a, b) { return Math.hypot(a.x - punct.x, a.y - punct.y) - Math.hypot(b.x - punct.x, b.y - punct.y); });
  return variante[0];
}

function iesiDinTurn(punct, turn, marja) {
  const distanta = Math.hypot(punct.x - turn.x, punct.y - turn.y);
  if (distanta >= marja) return punct;
  if (distanta === 0) return { x: turn.x, y: turn.y + marja };
  return { x: turn.x + (punct.x - turn.x) / distanta * marja, y: turn.y + (punct.y - turn.y) / distanta * marja };
}

// Geofence: punctul de plutire (verificare / far) cel mai apropiat de persoana, la >= DISTANTA_GEOFENCE de scena si de turnuri
function punctPermis(persoana) {
  const marja = DISTANTA_GEOFENCE / Festival.cfg.SCARA;
  let punct = { x: persoana.x, y: persoana.y };
  for (let k = 0; k < TRECERI_GEOFENCE; k++) {
    punct = iesiDinScena(punct, marja);
    Festival.turnuri.forEach(function (turn) { punct = iesiDinTurn(punct, turn, marja); });
  }
  return punct;
}

// ---------- Pasul fiecarei drone ----------

function altitudineDrona(drona) {
  if (drona.mod === 'doc') return 0;
  if (drona.mod === 'far') return ALT_FAR;
  return drona.mod === 'asteapta' ? ALT_MIN_MULTIME : ALT_PATRULA;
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
  if (!drona.traseu.length) return; // fasie fara multime acum: drona asteapta pe loc pana la replanificare
  drona.punctCurent %= drona.traseu.length; // traseul se poate scurta la replanificare/preluare
  if (!zboaraSpre(drona, drona.traseu[drona.punctCurent], dt)) return;
  drona.mod = 'patrula';
  drona.punctCurent = (drona.punctCurent + 1) % drona.traseu.length;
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
    if (zboaraSpre(drona, doculDronei(drona), dt)) drona.mod = 'doc';
  } else if (drona.alerta) urmeazaAlerta(drona, dt);
  else patruleaza(drona, dt);
  drona.altitudine = altitudineDrona(drona);
}

// ---------- Acoperire si statistici ----------

// Tine minte, pe patratele de CELULA_ACOPERIRE, ultima secunda in care le-a vazut o camera (orice drona in aer)
function marcheazaVazut(drona) {
  const latura = CELULA_ACOPERIRE;
  const c0 = Math.max(0, Math.floor((drona.x - RAZA_CAMERA) / latura));
  const c1 = Math.min(coloaneScanare - 1, Math.floor((drona.x + RAZA_CAMERA) / latura));
  const r0 = Math.max(0, Math.floor((drona.y - RAZA_CAMERA) / latura));
  const r1 = Math.min(randuriScanare - 1, Math.floor((drona.y + RAZA_CAMERA) / latura));
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const centruX = (c + 0.5) * latura;
      const centruY = (r + 0.5) * latura;
      if (Math.hypot(centruX - drona.x, centruY - drona.y) <= RAZA_CAMERA) vazutLa[r * coloaneScanare + c] = ceasScanare;
    }
  }
}

function inMultime(om, multime) {
  return multime.some(function (d) { return om.x >= d.x0 && om.x < d.x1 && om.y >= d.y0 && om.y < d.y1; });
}

// Acoperire = % din multime (oamenii din zonele de public si din celulele dense) vazuta de o camera in ultimele T_SCANARE secunde
function calculeazaAcoperire(dt) {
  ceasScanare += dt;
  Festival.drone.forEach(function (drona) { if (drona.mod !== 'doc') marcheazaVazut(drona); });
  const multime = dreptunghiuriMultime();
  let total = 0, vazuti = 0;
  Festival.oameni.forEach(function (om) {
    if (!inMultime(om, multime)) return;
    total++;
    const i = Math.floor(om.y / CELULA_ACOPERIRE) * coloaneScanare + Math.floor(om.x / CELULA_ACOPERIRE);
    if (ceasScanare - vazutLa[i] <= T_SCANARE) vazuti++;
  });
  Festival.acoperire = total ? Math.round(vazuti / total * 100) : 0;
  SECTOARE.forEach(function (sector, i) {
    const titular = Festival.drone.find(function (drona) { return drona.sector === i; });
    sector.dronaId = titular ? titular.id : null;
    sector.acoperitDe = Festival.drone.filter(function (drona) { // cine zboara acum peste sector (si vecinii, cand fasiile sunt largite)
      return drona.sector !== null && (drona.mod === 'patrula' || drona.mod === 'decolare') && drona.fasie.x0 < sector.x1 && drona.fasie.x1 > sector.x0;
    }).map(function (drona) { return drona.id; });
  });
}

// Statistici pentru raport. Acoperirea se numara de la primul 100% (inainte flota inca decoleaza).
function actualizeazaFlota() {
  Festival.drone.forEach(function (drona) {
    if (drona.inDoc && drona.mod !== 'doc') zboruri++;
    drona.inDoc = drona.mod === 'doc';
  });
  if (Festival.acoperire >= 100) acoperireNumarata = true;
  if (acoperireNumarata) {
    sumaAcoperire += Festival.acoperire;
    pasiAcoperire++;
    acoperireMinima = Math.min(acoperireMinima, Festival.acoperire);
  }
  Festival.flota = {
    zboruri: zboruri,
    km: Math.round(metriZburati * Festival.cfg.SCARA / METRI_PE_KM * 10) / 10, // km reali (harta e la scara 1:3), o zecimala
    schimburiBaterie: schimburiBaterie,
    acoperireMedie: pasiAcoperire ? Math.round(sumaAcoperire / pasiAcoperire * 10) / 10 : 0,
    acoperireMin: pasiAcoperire ? acoperireMinima : 0
  };
}

// ---------- Pornire ----------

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
let laSolPentruVreme = false;
let ultimaReplanificare = Festival.timp.min;

adaugaDocuri(NR_PATRULE + NR_REZERVE);
Festival.drone = Festival.docuri.map(function (doc, i) {
  doc.dronaId = 'D' + (i + 1);
  return {
    id: doc.dronaId, x: doc.x, y: doc.y, baterie: BATERII_START[i], sector: i < NR_PATRULE ? i : null, mod: 'doc',
    traseu: [], punctCurent: 0, fasie: null, intrare: null, inlocuieste: null, alerta: null, sectorAcasa: null, schimbaFar: null,
    inDoc: true, status: '', altitudine: 0
  };
});
Festival.acoperire = 0;
const parametriUrl = new URLSearchParams(location.search); // test: ?vant=13 sau ?ploaie=1
Festival.vreme = { vantMs: Number(parametriUrl.get('vant')) || VANT_IMPLICIT, ploaie: parametriUrl.get('ploaie') === '1' };
if (!Festival.eveniment) Festival.eveniment = function (text) { Festival.log(text); }; // dispecerat.js il poate inlocui (ex. trimite si pe telefon)
actualizeazaFlota();

Festival.pasi.push(function (dt) {
  const zbor = zborPermis();
  evalueazaAlerteNoi(); // si cu dronele la sol: fara camera in aer, increderea e minima
  if (zbor) trimiteDroneLaAlerte();
  else aterizeazaToate();
  Festival.drone.forEach(function (drona) { actualizeazaDrona(drona, dt); });
  if (zbor) {
    acoperaSectoareLibere();
    largesteVecinii();
    replanificaTrasee();
  }
  calculeazaAcoperire(dt);
  actualizeazaFlota();
});
