// decor.js: aspectul hartii ca festival noaptea, vazut de sus, si stratul de caldura neted.
// Citeste: cfg, harta, turnuri, zone, oameni, alerte, drone, timp, camera. Scrie: Festival.decor.
// dispecerat.js: fundal(ctx) in loc de teren/grila/locuri, caldura(ctx) in loc de zone,
// oameni(ctx) si drone(ctx) (detaliate cand camera e aproape), legenda(ctx) dupa camera.gata.

const CULOARE_NOAPTE = '#0b0f14';               // pamant noaptea
const CULOARE_ALEE = 'rgba(255,255,255,0.025)'; // texturi discrete de iarba calcata
const CULOARE_SCENA = '#141a22';
const LUMINI_SCENA = ['rgba(200,80,255,0.35)', 'rgba(60,170,255,0.30)', 'rgba(255,90,160,0.30)'];
const LUNGIME_RAZA_SCENA = 70;                  // m, cat bat reflectoarele in public
const CULOARE_BAR = '#3a2a14';
const LUMINA_BAR = 'rgba(255,170,60,0.40)';
const CULOARE_UMBRA = 'rgba(120,160,200,0.10)';
const CULOARE_CORT = '#2a1416';
const LUMINA_CORT = 'rgba(255,70,70,0.25)';
const ROATA = { x: 189, y: 28, r: 8 };           // roata panoramica, m
const LUMINA_ROATA = 'rgba(180,120,255,0.55)';
const SPITE_ROATA = 12;
const RAZA_CEATA = 30;                          // m, ca in risc.js
const SCOR_INVIZIBIL = 25;                        // sub acest scor celula ramane curata
const SCOR_MAXIM_CULOARE = 75;                    // de aici in sus: rosu plin
const OPACITATE_MIN = 0.35;                       // orice celula colorata se vede clar
const OPACITATE_CELULA = 0.7;                     // opacitatea unei celule la SCOR_MAXIM_CULOARE
const CULOARE_GRILA_FINA = 'rgba(200,215,230,0.10)';
const CULOARE_GRILA_GROASA = 'rgba(200,215,230,0.22)';
const CELULE_PE_SECTOR = 5;                       // linie mai groasa la fiecare 50 m
// verde -> galben -> portocaliu -> rosu, ca pragurile din risc.js (40 galben, 70 rosu); fundalul e stins ca sa iasa culorile
const GRADIENT_CALDURA = [[0, '#22c55e'], [0.3, '#facc15'], [0.6, '#f97316'], [0.9, '#dc2626'], [1, '#b91c1c']];
const PICATURI_PE_INEL = 28;                      // picaturi pe un inel de ceata
const INELE_CEATA = 3;                            // inele care pleaca din turn, unul dupa altul
const VITEZA_CEATA = 0.6;                         // cat de repede se extind inelele (pe minut sim)
const CULOARE_PICATURA = 'rgba(150,210,255,0.9)';
const RAZA_PICATURA = 2.5;                        // px
const RAZA_TURN_DECOR = 9;                        // px, iconita turnului
const CULOARE_TURN_OPRIT = '#8e8e93';
const CULOARE_TURN_PORNIT = '#32ade6';
const CULOARE_RAZA_TURN = 'rgba(50,173,230,0.10)';  // discul slab: unde ajunge ceata unui turn
const FEREASTRA_PROTOCOL = 20;                    // minute sim cat ramane afisat un protocol dupa ce a inceput
const PROTOCOALE = [
  { cheie: 'caldura', nume: 'Harta de caldura', text: 'Dronele patruleaza pe benzi si masoara caldura si aglomeratia pe fiecare celula de 30 x 30 m' },
  { cheie: 'ceata', nume: 'Turn de ceata', text: 'Zona rosie, densitate sub 3 oameni/m2: turnul cel mai apropiat porneste ceata' },
  { cheie: 'culoar', nume: 'Culoar de evacuare', text: 'Zona rosie prea aglomerata: fara ceata, se cere deschiderea unui culoar' },
  { cheie: 'cazut', nume: 'Persoana cazuta', text: 'Om culcat si nemiscat: drona merge deasupra, operatorul SMURD decide' },
  { cheie: 'fals', nume: 'Alarma falsa', text: 'Operatorul a vazut in livestream ca omul doar se odihneste: drona revine la patrulare' },
  { cheie: 'rotatie', nume: 'Rotatie drone', text: 'Baterie sub 25%: drona se intoarce in doc, alta preia sectorul, acoperirea ramane 100%' }
];
const ZOOM_DETALIU = 2;                            // de la acest zoom desenam oameni, drone si turnuri in detaliu
const NR_SMOCURI = 1400;                          // smocuri de iarba vizibile doar de aproape
const CULOARE_SMOC = 'rgba(120,150,110,0.18)';
const CULORI_TRICOURI = ['#d9d4c7', '#c96a5a', '#5a8fc9', '#d1b45a', '#8f6ac9', '#5ab39a', '#e0e0e0', '#c98a5a'];
const CULOARE_PIELE = '#d8b49a';
const CULOARE_OM_DEPARTE = '#fff4dc';            // crem deschis: contrast mare pe iarba si pe zonele calde
const CONTUR_OM_DEPARTE = 'rgba(15,18,22,0.85)'; // contur inchis, ca punctul sa nu se piarda pe galben
const LATURA_OM_DEPARTE = 3.5;                    // px
const RAZA_CAP = 0.2;                             // m (marit putin, sa se vada pe proiector)
const LATIME_UMERI = 0.8;                         // m
const BRAT_DRONA = 1.4;                           // m de la centru la rotor
const RAZA_ROTOR = 0.7;                           // m
const RAZA_VEDERE_DRONA = 10;                     // m, jumatate din latimea benzii vazute de camera
const CULOARE_DRONA_CORP = '#e8ecf0';
const CULOARE_DRONA_ACCENT = '#3b82c4';
const CULOARE_GLIF = '#ffffff';
const ICONITE = [                                 // pin rotund alb, cerc colorat, glif alb
  { loc: 'scena', fond: '#af52de', glif: 'casti' },
  { loc: 'barStanga', fond: '#ff9500', glif: 'cocktail' },
  { loc: 'barDreapta', fond: '#ff9500', glif: 'cocktail' },
  { loc: 'umbra', fond: '#34c759', glif: 'umbrela' },
  { loc: 'cort', fond: '#ff3b30', glif: 'cruce' }
];
// Harta ilustrata de zi (stil harta oficiala de festival, desenata de noi, amplasare fictiva)
const ZI = {                                      // harta luminoasa, ca o aplicatie de harti pe telefon
  iarba: '#d5e8c8', dunga: 'rgba(255,255,255,0.22)', alee: '#ffffff', margineAlee: '#e6dfcf',
  copac: '#b4d69f', luminaCopac: '#c8e4b6', umbraCopac: 'rgba(70,95,60,0.12)',
  scena: '#d9cdee', acoperisScena: '#c2b2e2', ecran: '#ffffff',
  bar: '#f3e3c8', dungaBar: '#ffffff', pergola: '#eadfc8', cort: '#ffffff'
};
const PIN = { raza: 17, interior: 13, coada: 7, umbra: 'rgba(0,0,0,0.25)', blur: 6 }; // px, pinii de pe harta
const CULOARE_PIN_DRONA = '#007aff';
const GROSIME_INEL_BATERIE = 3;                   // px, inelul de baterie din jurul pinului de drona
const CULORI_BATERIE = { verde: '#34c759', galben: '#ff9500', rosu: '#ff3b30' };
const PRAG_BATERIE_PIN = [25, 50];                // % sub care inelul devine rosu / portocaliu
const CARD_HARTA = '#ffffff';                     // fundalul alb al legendei si al cifrelor de densitate
const TEXT_HARTA = '#1c1c1e';
const CULOARE_SECTOR = 'rgba(0,122,255,0.55)';    // conturul punctat al sectorului unei drone
const LINIE_SECTOR = [10, 8];                     // px
const MARGINE_SECTOR_DECOR = 1.5;                 // m, ca doua sectoare vecine sa nu se suprapuna
const LATIME_ALEE = 4;                            // m
const LATIME_DUNGA = 8;                           // m, dungi de iarba tunsa
const NR_COPACI = 140;
const RAZA_COPAC = 2.2;                           // m
const DENSITATE_ETICHETA = 1;                     // oameni/m2 de la care celula isi scrie densitatea pe harta
const FONT_CELULA = '600 11px system-ui';
const LEGENDA = { x: 18, y: 30, w: 180, h: 8 };  // px, colt stanga sus

const paleta = construiestePaleta();
const smocuri = genereazaSmocuri();
const copaci = genereazaCopaci();

// Generator separat de Festival.rand, ca decorul sa nu schimbe scenariul
function genereazaSmocuri() {
  let x = 7;
  const urmator = function () { x = (x * 16807) % 2147483647; return x / 2147483647; };
  const lista = [];
  for (let i = 0; i < NR_SMOCURI; i++) lista.push({ x: urmator() * Festival.cfg.W, y: urmator() * Festival.cfg.H, u: urmator() * Math.PI });
  return lista;
}

// Copaci in grupuri pe margini si langa umbra, departe de multime (generator propriu, fix)
function genereazaCopaci() {
  let x = 11;
  const urmator = function () { x = (x * 16807) % 2147483647; return x / 2147483647; };
  const grupuri = [{ x: 4, y: 40, w: 5, h: 70 }, { x: 25, y: 112, w: 60, h: 7 }, { x: 115, y: 112, w: 50, h: 7 },
    { x: 192, y: 75, w: 6, h: 22 }, { x: 140, y: 2, w: 40, h: 8 }, { x: 20, y: 2, w: 45, h: 8 }, { x: 62, y: 96, w: 8, h: 14 }];
  const lista = [];
  for (let i = 0; i < NR_COPACI; i++) {
    const g = grupuri[i % grupuri.length];
    lista.push({ x: g.x + urmator() * g.w, y: g.y + urmator() * g.h, r: RAZA_COPAC * (0.7 + urmator() * 0.6) });
  }
  return lista;
}

function zoomCamera() {
  return Festival.camera ? Festival.camera.acum.zoom : 1;
}

// 256 de culori pe gradientul albastru -> mov -> verde -> galben -> rosu
function construiestePaleta() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 1;
  const x = c.getContext('2d');
  x.fillStyle = gradientLiniar(x, 0, 256);
  x.fillRect(0, 0, 256, 1);
  return x.getImageData(0, 0, 256, 1).data;
}

function gradientLiniar(ctx, x0, x1) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  GRADIENT_CALDURA.forEach(function (o) { g.addColorStop(o[0], o[1]); });
  return g;
}

function lumina(ctx, x, y, raza, culoare) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, raza);
  g.addColorStop(0, culoare);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - raza, y - raza, raza * 2, raza * 2);
}

function dreptunghi(ctx, z, culoare) {
  const px = Festival.cfg.PX;
  ctx.fillStyle = culoare;
  ctx.fillRect(z.x * px, z.y * px, z.w * px, z.h * px);
}

function deseneazaScena(ctx) {
  const px = Festival.cfg.PX;
  const s = Festival.harta.scena;
  const unghi = Festival.timp.min * 0.8;
  LUMINI_SCENA.forEach(function (culoare, i) {
    const x = (s.x + s.w * (i + 1) / (LUMINI_SCENA.length + 1)) * px;
    const tinta = x + Math.sin(unghi + i * 2) * 40 * px / 5;
    ctx.fillStyle = culoare;
    ctx.beginPath();
    ctx.moveTo(x, s.h * px);
    ctx.lineTo(tinta - 60, LUNGIME_RAZA_SCENA * px / 2);
    ctx.lineTo(tinta + 60, LUNGIME_RAZA_SCENA * px / 2);
    ctx.fill();
  });
  dreptunghi(ctx, s, CULOARE_SCENA);
  lumina(ctx, (s.x + s.w / 2) * px, s.h * px, 30 * px, LUMINI_SCENA[0]);
}

function deseneazaRoata(ctx) {
  const px = Festival.cfg.PX;
  const cx = ROATA.x * px, cy = ROATA.y * px, r = ROATA.r * px;
  lumina(ctx, cx, cy, r * 1.6, 'rgba(180,120,255,0.18)');
  ctx.strokeStyle = LUMINA_ROATA;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, 2 * Math.PI);
  for (let i = 0; i < SPITE_ROATA; i++) {
    const a = i / SPITE_ROATA * 2 * Math.PI + Festival.timp.min * 0.05;
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.stroke();
}

function alee(ctx, puncte) {
  const px = Festival.cfg.PX;
  [[ZI.margineAlee, LATIME_ALEE + 1], [ZI.alee, LATIME_ALEE]].forEach(function (stil) {
    ctx.strokeStyle = stil[0];
    ctx.lineWidth = stil[1] * px;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(puncte[0] * px, puncte[1] * px);
    ctx.bezierCurveTo(puncte[2] * px, puncte[3] * px, puncte[4] * px, puncte[5] * px, puncte[6] * px, puncte[7] * px);
    ctx.stroke();
  });
}

function deseneazaCopaci(ctx) {
  const px = Festival.cfg.PX;
  copaci.forEach(function (c) {
    ctx.fillStyle = ZI.umbraCopac;
    ctx.beginPath(); ctx.arc((c.x + 0.6) * px, (c.y + 0.6) * px, c.r * px, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = ZI.copac;
    ctx.beginPath(); ctx.arc(c.x * px, c.y * px, c.r * px, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = ZI.luminaCopac;
    ctx.beginPath(); ctx.arc((c.x - c.r * 0.3) * px, (c.y - c.r * 0.3) * px, c.r * 0.45 * px, 0, 2 * Math.PI); ctx.fill();
  });
}

function deseneazaScenaZi(ctx) {
  const px = Festival.cfg.PX;
  const s = Festival.harta.scena;
  dreptunghi(ctx, { x: s.x - 4, y: 0, w: s.w + 8, h: s.h + 3 }, ZI.acoperisScena);
  dreptunghi(ctx, s, ZI.scena);
  dreptunghi(ctx, { x: s.x + s.w * 0.3, y: 1.5, w: s.w * 0.4, h: 2 }, ZI.ecran);
  ctx.strokeStyle = ZI.ecran;
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo((s.x + s.w * i / 6) * px, s.h * px); ctx.lineTo((s.x + s.w * i / 6) * px, (s.h + 3) * px); ctx.stroke(); }
}

function deseneazaBarZi(ctx, b) {
  const px = Festival.cfg.PX;
  dreptunghi(ctx, b, ZI.bar);
  ctx.fillStyle = ZI.dungaBar;
  for (let y = b.y + 2; y < b.y + b.h; y += 4) ctx.fillRect(b.x * px, y * px, b.w * px, 0.8 * px);
}

// Harta de zi: iarba tunsa in dungi, alei crem curbe, copaci, scena mov, baruri, pergola, cort
function deseneazaFundalZi(ctx) {
  const px = Festival.cfg.PX;
  const h = Festival.harta;
  ctx.fillStyle = ZI.iarba;
  ctx.fillRect(0, 0, Festival.cfg.W * px, Festival.cfg.H * px);
  ctx.fillStyle = ZI.dunga;
  for (let x = 0; x < Festival.cfg.W; x += 2 * LATIME_DUNGA) ctx.fillRect(x * px, 0, LATIME_DUNGA * px, Festival.cfg.H * px);
  alee(ctx, [100, 120, 98, 100, 102, 80, 100, 60]);
  alee(ctx, [20, 60, 60, 48, 140, 48, 180, 60]);
  alee(ctx, [100, 60, 70, 75, 55, 95, 45, 100]);
  alee(ctx, [100, 60, 135, 78, 160, 92, 180, 100]);
  alee(ctx, [100, 60, 100, 45, 100, 32, 100, 22]);
  dreptunghi(ctx, h.umbra, ZI.pergola);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = h.umbra.x + 2; x < h.umbra.x + h.umbra.w; x += 3) ctx.fillRect(x * px, h.umbra.y * px, 0.6 * px, h.umbra.h * px);
  deseneazaBarZi(ctx, h.barStanga);
  deseneazaBarZi(ctx, h.barDreapta);
  dreptunghi(ctx, h.cort, ZI.cort);
  deseneazaCopaci(ctx);
  deseneazaRoata(ctx);
  deseneazaScenaZi(ctx);
  if (zoomCamera() >= ZOOM_DETALIU) deseneazaSmocuri(ctx);
}

function deseneazaFundal(ctx) {
  if (!Festival.decor.noapte) { deseneazaFundalZi(ctx); return; }
  const px = Festival.cfg.PX;
  const h = Festival.harta;
  ctx.fillStyle = CULOARE_NOAPTE;
  ctx.fillRect(0, 0, Festival.cfg.W * px, Festival.cfg.H * px);
  ctx.fillStyle = CULOARE_ALEE;
  ctx.fillRect(0, h.scena.h * px, Festival.cfg.W * px, (Festival.cfg.H - h.scena.h) * px);
  dreptunghi(ctx, h.umbra, CULOARE_UMBRA);
  [h.barStanga, h.barDreapta].forEach(function (b) {
    lumina(ctx, (b.x + b.w / 2) * px, (b.y + b.h / 2) * px, 20 * px, LUMINA_BAR);
    dreptunghi(ctx, b, CULOARE_BAR);
  });
  lumina(ctx, (h.cort.x + h.cort.w / 2) * px, (h.cort.y + h.cort.h / 2) * px, 15 * px, LUMINA_CORT);
  dreptunghi(ctx, h.cort, CULOARE_CORT);
  deseneazaRoata(ctx);
  deseneazaScena(ctx);
  if (zoomCamera() >= ZOOM_DETALIU) deseneazaSmocuri(ctx);
}

function deseneazaSmocuri(ctx) {
  const px = Festival.cfg.PX;
  ctx.strokeStyle = CULOARE_SMOC;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  smocuri.forEach(function (s) {
    ctx.moveTo(s.x * px, s.y * px);
    ctx.lineTo(s.x * px + Math.cos(s.u) * 2, s.y * px - Math.sin(s.u) * 2);
  });
  ctx.stroke();
}

// De aproape: om vazut de sus (umeri + cap); culcat = intins pe jos
function deseneazaOmDetaliat(ctx, om) {
  const px = Festival.cfg.PX;
  ctx.save();
  ctx.translate(om.x * px, om.y * px);
  if (om.culcat) ctx.rotate(Math.PI / 2);
  ctx.fillStyle = CULORI_TRICOURI[om.id % CULORI_TRICOURI.length];
  ctx.beginPath();
  ctx.ellipse(0, om.culcat ? LATIME_UMERI * px : 0, LATIME_UMERI / 2 * px, (om.culcat ? 0.9 : 0.3) * px, 0, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = CULOARE_PIELE;
  ctx.beginPath();
  ctx.arc(0, 0, RAZA_CAP * px, 0, 2 * Math.PI);
  ctx.fill();
  ctx.restore();
}

function deseneazaMultime(ctx) {
  const px = Festival.cfg.PX;
  if (!Festival.decor.arataOameni) return;
  if (zoomCamera() >= ZOOM_DETALIU) { Festival.oameni.forEach(function (om) { deseneazaOmDetaliat(ctx, om); }); return; }
  const l = LATURA_OM_DEPARTE;
  [[CONTUR_OM_DEPARTE, 1.5], [CULOARE_OM_DEPARTE, 0]].forEach(function (strat) {
    ctx.fillStyle = strat[0];
    Festival.oameni.forEach(function (om) {
      const lat = om.culcat ? 2 * l : l;
      ctx.fillRect(om.x * px - lat / 2 - strat[1] / 2, om.y * px - l / 2 - strat[1] / 2, lat + strat[1], l + strat[1]);
    });
  });
}

// Drona: cercul vazut de camera, 4 brate cu rotoare care se invart, corp, lumini de navigatie
function deseneazaDrona(ctx, d) {
  const px = Festival.cfg.PX;
  ctx.save();
  ctx.translate(d.x * px, d.y * px);
  if (d.mod !== 'doc') {
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = 'rgba(59,130,196,0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, RAZA_VEDERE_DRONA * px, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.strokeStyle = CULOARE_DRONA_CORP;
  ctx.lineWidth = 0.35 * px;
  for (let i = 0; i < 4; i++) {
    const u = Math.PI / 4 + i * Math.PI / 2;
    const rx = Math.cos(u) * BRAT_DRONA * px, ry = Math.sin(u) * BRAT_DRONA * px;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(rx, ry); ctx.stroke();
    ctx.fillStyle = 'rgba(232,236,240,0.25)';
    ctx.beginPath(); ctx.arc(rx, ry, RAZA_ROTOR * px, 0, 2 * Math.PI); ctx.fill();
    const lama = Festival.timp.min * 40 + i;
    ctx.beginPath();
    ctx.moveTo(rx - Math.cos(lama) * RAZA_ROTOR * px, ry - Math.sin(lama) * RAZA_ROTOR * px);
    ctx.lineTo(rx + Math.cos(lama) * RAZA_ROTOR * px, ry + Math.sin(lama) * RAZA_ROTOR * px);
    ctx.lineWidth = 0.12 * px; ctx.stroke(); ctx.lineWidth = 0.35 * px;
  }
  ctx.fillStyle = CULOARE_DRONA_ACCENT;
  ctx.fillRect(-0.5 * px, -0.5 * px, px, px);
  ctx.fillStyle = '#ff4d4d'; ctx.fillRect(-0.7 * px, -0.15 * px, 0.25 * px, 0.3 * px);
  ctx.fillStyle = '#4dff88'; ctx.fillRect(0.45 * px, -0.15 * px, 0.25 * px, 0.3 * px);
  ctx.restore();
}

function deseneazaFlota(ctx) {
  Festival.drone.forEach(function (d) { deseneazaDrona(ctx, d); });
}

function culoareRisc(scor) {
  const t = Math.max(0, Math.min(1, (scor - SCOR_INVIZIBIL) / (SCOR_MAXIM_CULOARE - SCOR_INVIZIBIL)));
  const i = Math.round(t * 255) * 4;
  const alfa = scor < SCOR_INVIZIBIL ? 0 : OPACITATE_MIN + t * (OPACITATE_CELULA - OPACITATE_MIN);
  return 'rgba(' + paleta[i] + ',' + paleta[i + 1] + ',' + paleta[i + 2] + ',' + alfa + ')';
}

function deseneazaGrila(ctx) {
  const L = Festival.cfg.ZONA * Festival.cfg.PX;
  const W = Festival.cfg.W * Festival.cfg.PX, H = Festival.cfg.H * Festival.cfg.PX;
  for (let i = 0; i * L <= W; i++) linie(ctx, i * L, 0, i * L, H, i % CELULE_PE_SECTOR ? CULOARE_GRILA_FINA : CULOARE_GRILA_GROASA);
  for (let j = 0; j * L <= H; j++) linie(ctx, 0, j * L, W, j * L, j % CELULE_PE_SECTOR ? CULOARE_GRILA_FINA : CULOARE_GRILA_GROASA);
}

function linie(ctx, x0, y0, x1, y1, culoare) {
  ctx.strokeStyle = culoare;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x0 + 0.5, y0 + 0.5);
  ctx.lineTo(x1 + 0.5, y1 + 0.5);
  ctx.stroke();
}

// Inele de picaturi care pleaca din turn pana la 30 m (cat bate tunul de ceata)
function deseneazaPicaturi(ctx, t) {
  const px = Festival.cfg.PX;
  ctx.fillStyle = CULOARE_PICATURA;
  for (let k = 0; k < INELE_CEATA; k++) {
    const faza = ((Festival.timp.min - t.tPornit) * VITEZA_CEATA + k / INELE_CEATA) % 1;
    const raza = faza * RAZA_CEATA * px;
    ctx.globalAlpha = 1 - faza;
    for (let i = 0; i < PICATURI_PE_INEL; i++) {
      const u = (i + k * 0.5) / PICATURI_PE_INEL * 2 * Math.PI;
      ctx.beginPath();
      ctx.arc(t.x * px + Math.cos(u) * raza, t.y * px + Math.sin(u) * raza, RAZA_PICATURA, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

// De aproape: baza patrata, catarg si tunul de ceata care se roteste cand pulverizeaza
function deseneazaTurnDetaliat(ctx, t) {
  const px = Festival.cfg.PX;
  ctx.save();
  ctx.translate(t.x * px, t.y * px);
  ctx.fillStyle = '#1c232c';
  ctx.strokeStyle = t.pornit ? CULOARE_TURN_PORNIT : CULOARE_TURN_OPRIT;
  ctx.lineWidth = 0.15 * px;
  ctx.fillRect(-1.2 * px, -1.2 * px, 2.4 * px, 2.4 * px);
  ctx.strokeRect(-1.2 * px, -1.2 * px, 2.4 * px, 2.4 * px);
  ctx.rotate(t.pornit ? (Festival.timp.min - t.tPornit) * 0.8 : 0);
  ctx.fillStyle = ctx.strokeStyle;
  ctx.fillRect(-0.3 * px, -0.3 * px, 2 * px, 0.6 * px);
  ctx.beginPath();
  ctx.arc(0, 0, 0.6 * px, 0, 2 * Math.PI);
  ctx.fill();
  ctx.restore();
}

function deseneazaTurn(ctx, t) {
  const px = Festival.cfg.PX;
  ctx.fillStyle = CULOARE_RAZA_TURN;
  ctx.beginPath(); ctx.arc(t.x * px, t.y * px, RAZA_CEATA * px, 0, 2 * Math.PI); ctx.fill();
  if (t.pornit) deseneazaPicaturi(ctx, t);
  if (zoomCamera() >= ZOOM_DETALIU) { deseneazaTurnDetaliat(ctx, t); return; }
  ctx.save();                                     // pin alb, cerc albastru cand pulverizeaza, gri cand e oprit
  ctx.shadowColor = PIN.umbra;
  ctx.shadowBlur = PIN.blur;
  ctx.fillStyle = CARD_HARTA;
  ctx.beginPath(); ctx.arc(t.x * px, t.y * px, RAZA_TURN_DECOR, 0, 2 * Math.PI); ctx.fill();
  ctx.restore();
  ctx.fillStyle = t.pornit ? CULOARE_TURN_PORNIT : CULOARE_TURN_OPRIT;
  ctx.beginPath(); ctx.arc(t.x * px, t.y * px, RAZA_TURN_DECOR * 0.65, 0, 2 * Math.PI); ctx.fill();
}

// Fiecare celula (30 x 30 m reali) colorata dupa scorul ei, grila peste, apoi turnurile cu ceata
function deseneazaCaldura(ctx) {
  const L = Festival.cfg.ZONA * Festival.cfg.PX;
  if (Festival.decor.arataCaldura) Festival.zone.forEach(function (rand, r) {
    rand.forEach(function (z, c) {
      ctx.fillStyle = culoareRisc(z.scor);
      ctx.fillRect(c * L, r * L, L, L);
    });
  });
  deseneazaGrila(ctx);
  Festival.turnuri.forEach(function (t) { deseneazaTurn(ctx, t); });
}

function recent(t) {
  return t !== undefined && Festival.timp.min - t < FEREASTRA_PROTOCOL;
}

// Ce protocol arata demo-ul acum: cel mai important eveniment recent castiga
function protocolActiv() {
  const a = Festival.alerte;
  if (a.some(function (x) { return x.stare === 'fals' && recent(x.tFals); })) return 'fals';
  if (a.some(function (x) { return x.tip === 'cazut' && ['verificare', 'confirmat', 'rezolvat'].indexOf(x.stare) >= 0 && (x.stare !== 'rezolvat' || recent(x.tAjuns)); })) return 'cazut';
  if (Festival.drone.some(function (d) { return d.mod === 'intoarcere'; })) return 'rotatie';
  if (a.some(function (x) { return x.tip === 'densitate' && recent(x.tNou); })) return 'culoar';
  if (Festival.turnuri.some(function (t) { return t.pornit && recent(t.tPornit); })) return 'ceata';
  return 'caldura';
}

// Tine minte cand a devenit o alerta 'fals' (dispecerat.js nu scrie ora)
function noteazaAlarmeFalse() {
  Festival.alerte.forEach(function (x) { if (x.stare === 'fals' && x.tFals === undefined) x.tFals = Festival.timp.min; });
}

// Unde ajunge un punct de pe harta pe ecran, dupa camera (zoom, rotire, pozitie)
function peEcran(x, y) {
  const a = Festival.camera.acum;
  const px = Festival.cfg.PX;
  const dx = (x - a.x) * a.zoom * px, dy = (y - a.y) * a.zoom * px;
  const c = Math.cos(-a.unghi), s = Math.sin(-a.unghi);
  return { x: Festival.cfg.W * px / 2 + dx * c - dy * s, y: Festival.cfg.H * px / 2 + dx * s + dy * c };
}

// Glifele, desenate pe un patrat de 20 x 20 centrat in 0,0
const GLIFE = {
  casti: function (ctx) {
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, 2, 8, Math.PI, 0); ctx.stroke();
    ctx.fillRect(-10, 1, 5, 9); ctx.fillRect(5, 1, 5, 9);
  },
  cocktail: function (ctx) {
    ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(9, -8); ctx.lineTo(0, 2); ctx.closePath(); ctx.fill();
    ctx.fillRect(-1.5, 1, 3, 7); ctx.fillRect(-6, 7, 12, 3);
  },
  umbrela: function (ctx) {
    ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillRect(-1.5, 0, 3, 10);
  },
  drona: function (ctx) {
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(6, 6); ctx.moveTo(6, -6); ctx.lineTo(-6, 6); ctx.stroke();
    [[-6, -6], [6, -6], [-6, 6], [6, 6]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, 2 * Math.PI); ctx.fill(); });
    ctx.fillRect(-3, -3, 6, 6);
  },
  cruce: function (ctx) {
    ctx.fillRect(-3, -9, 6, 18); ctx.fillRect(-9, -3, 18, 6);
  }
};

// Pin rotund: disc alb cu umbra fina, cerc colorat in mijloc, glif alb (ca pinii din aplicatiile de harti)
function deseneazaInsigna(ctx, p, fond, glif) {
  ctx.save();
  ctx.shadowColor = PIN.umbra;
  ctx.shadowBlur = PIN.blur;
  ctx.fillStyle = CARD_HARTA;
  ctx.beginPath(); ctx.arc(p.x, p.y, PIN.raza, 0, 2 * Math.PI); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = fond;
  ctx.beginPath(); ctx.arc(p.x, p.y, PIN.interior, 0, 2 * Math.PI); ctx.fill();
  ctx.translate(p.x, p.y);
  ctx.scale(0.6, 0.6);
  ctx.fillStyle = CULOARE_GLIF;
  ctx.strokeStyle = CULOARE_GLIF;
  GLIFE[glif](ctx);
  ctx.restore();
}

function culoareBaterie(b) {
  return b < PRAG_BATERIE_PIN[0] ? CULORI_BATERIE.rosu : b < PRAG_BATERIE_PIN[1] ? CULORI_BATERIE.galben : CULORI_BATERIE.verde;
}

// Pinul fiecarei drone in zbor: coada spre drona, inel de baterie, id dedesubt
function deseneazaInsigneDrone(ctx) {
  Festival.drone.forEach(function (d) {
    if (d.mod === 'doc') return;
    const jos = peEcran(d.x, d.y);
    const p = { x: jos.x, y: jos.y - PIN.raza - PIN.coada };
    ctx.fillStyle = CARD_HARTA;
    ctx.beginPath(); ctx.moveTo(jos.x, jos.y); ctx.lineTo(p.x - PIN.coada, p.y + PIN.raza - 3); ctx.lineTo(p.x + PIN.coada, p.y + PIN.raza - 3); ctx.fill();
    deseneazaInsigna(ctx, p, d.mod === 'far' ? CULORI_BATERIE.rosu : CULOARE_PIN_DRONA, 'drona');
    ctx.strokeStyle = culoareBaterie(d.baterie);
    ctx.lineWidth = GROSIME_INEL_BATERIE;
    ctx.beginPath(); ctx.arc(p.x, p.y, PIN.raza, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * d.baterie / 100); ctx.stroke();
    eticheteHarta(ctx, d.id, p.x, p.y - PIN.raza - 10);
  });
}

// Eticheta mica, pastila alba cu text inchis
function eticheteHarta(ctx, text, x, y) {
  ctx.save();
  ctx.font = FONT_CELULA;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const l = ctx.measureText(text).width + 12;
  ctx.shadowColor = PIN.umbra;
  ctx.shadowBlur = 3;
  ctx.fillStyle = CARD_HARTA;
  ctx.beginPath(); ctx.roundRect(x - l / 2, y - 8, l, 16, 8); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = TEXT_HARTA;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function deseneazaIconite(ctx) {
  const h = Festival.harta;
  ICONITE.forEach(function (ic) {
    const z = h[ic.loc];
    const p = peEcran(z.x + z.w / 2, z.y + z.h / 2);
    deseneazaInsigna(ctx, p, ic.fond, ic.glif);
  });
  deseneazaInsigneDrone(ctx);
}

// Densitatea (oameni/m2) scrisa in celulele fierbinti; de aproape, in toate
function deseneazaDensitati(ctx) {
  if (!Festival.decor.arataCaldura) return;
  const Z = Festival.cfg.ZONA;
  const toate = zoomCamera() >= ZOOM_DETALIU;
  Festival.zone.forEach(function (rand, r) {
    rand.forEach(function (z, c) {
      if (!toate && z.densitate < DENSITATE_ETICHETA) return;
      const p = peEcran(c * Z + Z / 2, r * Z + Z / 2);
      eticheteHarta(ctx, z.densitate.toFixed(1), p.x, p.y);
    });
  });
}

// Sectoarele din drona.js (SECTOARE): contur punctat albastru + eticheta cu drona care il acopera
function deseneazaSectoare(ctx) {
  const H = Festival.cfg.H;
  SECTOARE.forEach(function (sec, i) {
    const a = peEcran(sec.x0 + MARGINE_SECTOR_DECOR, MARGINE_SECTOR_DECOR);
    const b = peEcran(sec.x1 - MARGINE_SECTOR_DECOR, H - MARGINE_SECTOR_DECOR);
    ctx.save();
    ctx.strokeStyle = CULOARE_SECTOR;
    ctx.lineWidth = 2;
    ctx.setLineDash(LINIE_SECTOR);
    ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y);
    ctx.restore();
    const d = Festival.drone.find(function (x) { return x.sector === i && x.mod !== 'doc'; });
    eticheteHarta(ctx, 'Sector ' + (i + 1) + ' · ' + (d ? d.id : 'fara drona'), (a.x + b.x) / 2, a.y + 14);
  });
}

function deseneazaLegenda(ctx) {
  noteazaAlarmeFalse();
  if (Festival.camera.vedere === 'drona') return; // HUD-ul dronei ocupa coltul
  deseneazaDensitati(ctx);
  deseneazaSectoare(ctx);
  deseneazaIconite(ctx);
  const L = LEGENDA;
  ctx.save();
  ctx.translate(L.x, L.y);
  ctx.shadowColor = PIN.umbra;
  ctx.shadowBlur = PIN.blur;
  ctx.fillStyle = CARD_HARTA;
  ctx.beginPath(); ctx.roundRect(-10, -24, L.w + 20, L.h + 50, 12); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = gradientLiniar(ctx, 0, L.w);
  ctx.beginPath(); ctx.roundRect(0, 0, L.w, L.h, L.h / 2); ctx.fill();
  ctx.fillStyle = TEXT_HARTA;
  ctx.font = '12px system-ui';
  ctx.textBaseline = 'bottom';
  ctx.fillText('Risc scazut', 0, -4);
  ctx.textAlign = 'right';
  ctx.fillText('Risc ridicat', L.w, -4);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Cifre pe harta: oameni/m2', 0, L.h + 4);
  ctx.restore();
}

Festival.decor = { noapte: false, arataCaldura: true, arataOameni: false, protocoale: PROTOCOALE, protocolActiv: protocolActiv, insigna: deseneazaInsigna, fundal: deseneazaFundal, caldura: deseneazaCaldura, oameni: deseneazaMultime, drone: deseneazaFlota, legenda: deseneazaLegenda };

// Tasta N: noapte / zi
document.addEventListener('keydown', function (e) {
  if (e.key === 'n' || e.key === 'N') Festival.decor.noapte = !Festival.decor.noapte;
  if (e.key === 'h' || e.key === 'H') Festival.decor.arataCaldura = !Festival.decor.arataCaldura;
});
