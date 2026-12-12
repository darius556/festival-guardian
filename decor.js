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
const SCOR_INVIZIBIL = 30;                        // sub acest scor celula ramane noaptea curata
const OPACITATE_CELULA = 0.6;                     // opacitatea unei celule cu scor 100
const CULOARE_GRILA_FINA = 'rgba(200,215,230,0.10)';
const CULOARE_GRILA_GROASA = 'rgba(200,215,230,0.22)';
const CELULE_PE_SECTOR = 5;                       // linie mai groasa la fiecare 50 m
// aliniat cu pragurile din risc.js: sub 40 verde, 40-70 galben, peste 70 rosu
const GRADIENT_CALDURA = [[0, '#1e3cff'], [0.2, '#8a2be2'], [0.38, '#22c55e'], [0.55, '#facc15'], [0.72, '#ef4444'], [1, '#ef4444']];
const PICATURI_PE_INEL = 28;                      // picaturi pe un inel de ceata
const INELE_CEATA = 3;                            // inele care pleaca din turn, unul dupa altul
const VITEZA_CEATA = 0.6;                         // cat de repede se extind inelele (pe minut sim)
const CULOARE_PICATURA = 'rgba(150,210,255,0.9)';
const RAZA_PICATURA = 2.5;                        // px
const RAZA_TURN_DECOR = 9;                        // px, iconita turnului
const CULOARE_TURN_OPRIT = '#5d6b7a';
const CULOARE_TURN_PORNIT = '#8fd0ff';
const FEREASTRA_PROTOCOL = 20;                    // minute sim cat ramane afisat un protocol dupa ce a inceput
const PROTOCOALE = [
  { cheie: 'caldura', nume: 'Harta de caldura', text: 'Dronele patruleaza pe benzi si masoara caldura si aglomeratia pe fiecare celula de 10 x 10 m' },
  { cheie: 'ceata', nume: 'Turn de ceata', text: 'Zona rosie, densitate sub 3 oameni/m2: turnul cel mai apropiat porneste ceata' },
  { cheie: 'culoar', nume: 'Culoar de evacuare', text: 'Zona rosie prea aglomerata: fara ceata, se cere deschiderea unui culoar' },
  { cheie: 'cazut', nume: 'Persoana cazuta', text: 'Om culcat si nemiscat: drona merge deasupra, operatorul SMURD decide' },
  { cheie: 'fals', nume: 'Alarma falsa', text: 'Operatorul a vazut in livestream ca omul doar se odihneste: drona revine la patrulare' },
  { cheie: 'rotatie', nume: 'Rotatie drone', text: 'Baterie sub 25%: drona se intoarce in doc, alta preia sectorul, acoperirea ramane 100%' }
];
const BANNER = { y: 8, h: 52, latimeChip: 140 };  // px, sus pe mijloc
const ZOOM_DETALIU = 2;                            // de la acest zoom desenam oameni, drone si turnuri in detaliu
const NR_SMOCURI = 1400;                          // smocuri de iarba vizibile doar de aproape
const CULOARE_SMOC = 'rgba(120,150,110,0.18)';
const CULORI_TRICOURI = ['#d9d4c7', '#c96a5a', '#5a8fc9', '#d1b45a', '#8f6ac9', '#5ab39a', '#e0e0e0', '#c98a5a'];
const CULOARE_PIELE = '#d8b49a';
const CULOARE_OM_DEPARTE = 'rgba(232,236,240,0.75)';
const LATURA_OM_DEPARTE = 2.5;                    // px
const RAZA_CAP = 0.2;                             // m (marit putin, sa se vada pe proiector)
const LATIME_UMERI = 0.8;                         // m
const BRAT_DRONA = 1.4;                           // m de la centru la rotor
const RAZA_ROTOR = 0.7;                           // m
const RAZA_VEDERE_DRONA = 10;                     // m, jumatate din latimea benzii vazute de camera
const CULOARE_DRONA_CORP = '#e8ecf0';
const CULOARE_DRONA_ACCENT = '#3b82c4';
const LEGENDA = { x: 16, y: 560, w: 180, h: 8 }; // px, colt stanga jos

const paleta = construiestePaleta();
const smocuri = genereazaSmocuri();

// Generator separat de Festival.rand, ca decorul sa nu schimbe scenariul
function genereazaSmocuri() {
  let x = 7;
  const urmator = function () { x = (x * 16807) % 2147483647; return x / 2147483647; };
  const lista = [];
  for (let i = 0; i < NR_SMOCURI; i++) lista.push({ x: urmator() * Festival.cfg.W, y: urmator() * Festival.cfg.H, u: urmator() * Math.PI });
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

function deseneazaFundal(ctx) {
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
  if (zoomCamera() >= ZOOM_DETALIU) { Festival.oameni.forEach(function (om) { deseneazaOmDetaliat(ctx, om); }); return; }
  ctx.fillStyle = CULOARE_OM_DEPARTE;
  Festival.oameni.forEach(function (om) {
    const lat = om.culcat ? 2 * LATURA_OM_DEPARTE : LATURA_OM_DEPARTE;
    ctx.fillRect(om.x * px - lat / 2, om.y * px - LATURA_OM_DEPARTE / 2, lat, LATURA_OM_DEPARTE);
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
  const i = Math.round(Math.max(0, Math.min(1, scor / 100)) * 255) * 4;
  const alfa = Math.max(0, Math.min(1, (scor - SCOR_INVIZIBIL) / (100 - SCOR_INVIZIBIL))) * OPACITATE_CELULA;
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
  if (t.pornit) deseneazaPicaturi(ctx, t);
  if (zoomCamera() >= ZOOM_DETALIU) { deseneazaTurnDetaliat(ctx, t); return; }
  ctx.fillStyle = CULOARE_NOAPTE;
  ctx.strokeStyle = t.pornit ? CULOARE_TURN_PORNIT : CULOARE_TURN_OPRIT;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(t.x * px, t.y * px, RAZA_TURN_DECOR, 0, 2 * Math.PI);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(t.x * px, t.y * px, RAZA_TURN_DECOR / 3, 0, 2 * Math.PI);
  ctx.fillStyle = ctx.strokeStyle;
  ctx.fill();
}

// Fiecare celula de 10 x 10 m colorata dupa scorul ei, grila peste, apoi turnurile cu ceata
function deseneazaCaldura(ctx) {
  const L = Festival.cfg.ZONA * Festival.cfg.PX;
  Festival.zone.forEach(function (rand, r) {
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

function deseneazaBanner(ctx) {
  noteazaAlarmeFalse();
  const activ = protocolActiv();
  const p = PROTOCOALE.find(function (x) { return x.cheie === activ; });
  const W = Festival.cfg.W * Festival.cfg.PX;
  const latime = BANNER.latimeChip * PROTOCOALE.length;
  const x0 = (W - latime) / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(11,15,20,0.88)';
  ctx.fillRect(x0, BANNER.y, latime, BANNER.h);
  ctx.strokeStyle = 'rgba(200,215,230,0.25)';
  ctx.strokeRect(x0 + 0.5, BANNER.y + 0.5, latime, BANNER.h);
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#e8ecf0';
  ctx.font = '600 14px system-ui';
  ctx.fillText('Protocol activ: ' + p.nume, x0 + 10, BANNER.y + 7);
  const latimeTitlu = ctx.measureText('Protocol activ: ' + p.nume).width;
  ctx.fillStyle = '#9aa6b2';
  ctx.font = '12px system-ui';
  ctx.fillText(p.text, x0 + 22 + latimeTitlu, BANNER.y + 9);
  PROTOCOALE.forEach(function (q, i) {
    const x = x0 + i * BANNER.latimeChip;
    ctx.fillStyle = q.cheie === activ ? '#3b82c4' : 'rgba(200,215,230,0.10)';
    ctx.fillRect(x + 4, BANNER.y + 28, BANNER.latimeChip - 8, 18);
    ctx.fillStyle = q.cheie === activ ? '#ffffff' : '#9aa6b2';
    ctx.fillText((i + 1) + '. ' + q.nume, x + 10, BANNER.y + 31);
  });
  ctx.restore();
}

function deseneazaLegenda(ctx) {
  deseneazaBanner(ctx);
  const L = LEGENDA;
  ctx.save();
  ctx.translate(L.x, L.y);
  ctx.fillStyle = gradientLiniar(ctx, 0, L.w);
  ctx.fillRect(0, 0, L.w, L.h);
  ctx.fillStyle = '#c8d0d8';
  ctx.font = '12px system-ui';
  ctx.textBaseline = 'bottom';
  ctx.fillText('Risc scazut', 0, -4);
  ctx.textAlign = 'right';
  ctx.fillText('Risc ridicat', L.w, -4);
  ctx.restore();
}

Festival.decor = { fundal: deseneazaFundal, caldura: deseneazaCaldura, oameni: deseneazaMultime, drone: deseneazaFlota, legenda: deseneazaLegenda };
