// decor.js: deseneaza harta festivalului vazuta de sus (zi implicit, noapte pe tasta N), stratul de risc,
// turnurile de ceata cu picaturi, oamenii si dronele (detaliat la zoom >= 2x), sectoarele, pinii si legenda.
// Citeste: cfg, harta, turnuri, zone, oameni, alerte, drone, sectoare, timp, camera. Scrie: Festival.decor.

const CULOARE_NOAPTE = '#0b0f14';                        // pamant pe modul noapte
const CULOARE_ALEE_NOAPTE = 'rgba(255,255,255,0.025)';   // textura discreta pe iarba noaptea
const CULOARE_SCENA = '#141a22';                         // scena pe modul noapte
const LUMINI_SCENA = ['rgba(200,80,255,0.35)', 'rgba(60,170,255,0.30)', 'rgba(255,90,160,0.30)'];
const LUNGIME_RAZA_SCENA = 70;                           // m: lungimea fasciculelor de reflectoare
const AMPLITUDINE_REFLECTOR = 40;                        // m: balans orizontal al reflectoarelor
const JUMATATE_BAZA_REFLECTOR = 60;                      // px: latimea conului de lumina in public
const VITEZA_REFLECTOR = 0.8;                            // rad/min sim: balans reflectoare si tun de ceata
const RAZA_LUMINA_SCENA = 30;                            // m: halo scena noaptea
const RAZA_LUMINA_BAR = 20;                              // m: halo bar noaptea
const RAZA_LUMINA_CORT = 15;                             // m: halo cort medical noaptea
const CULOARE_BAR = '#3a2a14';                           // bar pe modul noapte
const LUMINA_BAR = 'rgba(255,170,60,0.40)';
const CULOARE_UMBRA = 'rgba(120,160,200,0.10)';          // pergola pe modul noapte
const CULOARE_CORT = '#2a1416';                          // cort medical pe modul noapte
const LUMINA_CORT = 'rgba(255,70,70,0.25)';
const ROATA = { x: 189, y: 28, r: 8 };                   // m harta: pozitie si raza roata panoramica
const LUMINA_ROATA = 'rgba(180,120,255,0.55)';
const HALO_ROATA = 'rgba(180,120,255,0.18)';
const SPITE_ROATA = 12;                                  // nr spite desenate pe roata
const VITEZA_ROATA = 0.05;                               // rad/min sim: rotatie lenta
const SCOR_INVIZIBIL = 25;                               // puncte risc: sub prag celula ramane transparenta
const SCOR_MAXIM_CULOARE = 75;                           // puncte risc: prag rosu plin
const OPACITATE_MIN = 0.35;                              // opacitate minima celula colorata
const OPACITATE_CELULA = 0.7;                            // opacitate maxima celula rosie
const CULOARE_GRILA_FINA = 'rgba(200,215,230,0.10)';
const CULOARE_GRILA_GROASA = 'rgba(200,215,230,0.22)';
const CELULE_PE_SECTOR = 5;                              // linie groasa la fiecare 5 celule (50 m harta)
const GRADIENT_CALDURA = [                               // rampa risc: verde -> galben -> portocaliu -> rosu
  [0, '#22c55e'], [0.3, '#facc15'], [0.6, '#f97316'], [0.9, '#dc2626'], [1, '#b91c1c']
];
const LATIME_PALETA = 256;                               // px: rezolutia paletei de culori risc
const PICATURI_PE_INEL = 28;                             // picaturi per inel de ceata
const INELE_CEATA = 3;                                   // inele concentrice pornite din turn
const VITEZA_CEATA = 0.6;                                // cicluri/min sim: viteza de extindere a picaturilor
const CULOARE_PICATURA = 'rgba(150,210,255,0.9)';
const RAZA_PICATURA = 2.5;                               // px
const RAZA_TURN_DECOR = 9;                               // px: pinul turnului de ceata
const CULOARE_TURN_BAZA = '#1c232c';                     // baza turnului la zoom detaliat
const CULOARE_TURN_OPRIT = '#8e8e93';
const CULOARE_TURN_PORNIT = '#32ade6';
const CULOARE_RAZA_TURN = 'rgba(50,173,230,0.10)';       // discul razei de 30 m reali
const FEREASTRA_PROTOCOL = 20;                           // min sim: cat ramane evidentiat un protocol recent
const PROTOCOALE = [
  { cheie: 'caldura', nume: 'Harta de caldura', text: 'Dronele patruleaza pe benzi si masoara caldura si aglomeratia pe fiecare celula de 30 x 30 m' },
  { cheie: 'ceata', nume: 'Turn de ceata', text: 'Zona rosie, densitate sub 3 oameni/m2: turnul cel mai apropiat porneste ceata' },
  { cheie: 'culoar', nume: 'Culoar de evacuare', text: 'Zona rosie prea aglomerata: fara ceata, se cere deschiderea unui culoar' },
  { cheie: 'cazut', nume: 'Persoana cazuta', text: 'Om culcat si nemiscat: drona merge deasupra, operatorul SMURD decide' },
  { cheie: 'fals', nume: 'Alarma falsa', text: 'Operatorul a vazut in livestream ca omul doar se odihneste: drona revine la patrulare' },
  { cheie: 'rotatie', nume: 'Rotatie drone', text: 'Baterie sub 25%: drona se intoarce in doc, alta preia sectorul, acoperirea ramane 100%' }
];
const ZOOM_DETALIU = 2;                                  // zoom de la care desenam detalii fine
const SEED_SMOCURI = 7;                                  // seed PRNG propriu pentru iarba (nu atinge Festival.rand)
const SEED_COPACI = 11;                                  // seed PRNG propriu pentru copaci
const PRNG_MULT = 16807;                                 // generator Park-Miller (Lehmer)
const PRNG_MOD = 2147483647;                             // 2^31 - 1
const NR_SMOCURI = 1400;                                 // fire de iarba la zoom mare
const CULOARE_SMOC = 'rgba(120,150,110,0.18)';
const CULORI_TRICOURI = ['#d9d4c7', '#c96a5a', '#5a8fc9', '#d1b45a', '#8f6ac9', '#5ab39a', '#e0e0e0', '#c98a5a'];
const CULOARE_PIELE = '#d8b49a';
const CULOARE_OM_DEPARTE = '#fff4dc';                    // contrast mare pe iarba si pe zone calde
const CONTUR_OM_DEPARTE = 'rgba(15,18,22,0.85)';
const LATURA_OM_DEPARTE = 3.5;                           // px
const RAZA_CAP = 0.2;                                    // m harta
const LATIME_UMERI = 0.8;                                // m harta
const BRAT_DRONA = 1.4;                                  // m harta: distanta centru -> rotor
const RAZA_ROTOR = 0.7;                                  // m harta
const VITEZA_ROTOR = 40;                                 // rad/min sim: animatie elice
const RAZA_VEDERE_DRONA = 10;                            // m harta (30 m reali: raza camerei termice)
const CULOARE_VEDERE_DRONA = 'rgba(59,130,196,0.55)';
const CULOARE_DRONA_CORP = '#e8ecf0';
const CULOARE_DRONA_ROTOR = 'rgba(232,236,240,0.25)';
const CULOARE_DRONA_ACCENT = '#3b82c4';
const CULOARE_LUMINA_STANGA = '#ff4d4d';                 // lumina navigatie stanga (rosu)
const CULOARE_LUMINA_DREAPTA = '#4dff88';                // lumina navigatie dreapta (verde)
const CULOARE_GLIF = '#ffffff';
const ICONITE = [
  { loc: 'scena', fond: '#af52de', glif: 'casti' },
  { loc: 'barStanga', fond: '#ff9500', glif: 'cocktail' },
  { loc: 'barDreapta', fond: '#ff9500', glif: 'cocktail' },
  { loc: 'umbra', fond: '#34c759', glif: 'umbrela' },
  { loc: 'cort', fond: '#ff3b30', glif: 'cruce' }
];
const ZI = {
  iarba: '#d5e8c8', dunga: 'rgba(255,255,255,0.22)', alee: '#ffffff', margineAlee: '#e6dfcf',
  copac: '#b4d69f', luminaCopac: '#c8e4b6', umbraCopac: 'rgba(70,95,60,0.12)',
  scena: '#d9cdee', acoperisScena: '#c2b2e2', ecran: '#ffffff',
  bar: '#f3e3c8', dungaBar: '#ffffff', pergola: '#eadfc8', grindaPergola: 'rgba(0,0,0,0.18)', cort: '#ffffff'
};
const ALEI_ZI = [                                        // curbe Bezier [x0,y0, cx1,cy1, cx2,cy2, x1,y1] in m harta
  [100, 120, 98, 100, 102, 80, 100, 60],
  [20, 60, 60, 48, 140, 48, 180, 60],
  [100, 60, 70, 75, 55, 95, 45, 100],
  [100, 60, 135, 78, 160, 92, 180, 100],
  [100, 60, 100, 45, 100, 32, 100, 22]
];
const GRUPURI_COPACI = [                                 // zone de margine pentru grupuri de copaci (m harta)
  { x: 4, y: 40, w: 5, h: 70 }, { x: 25, y: 112, w: 60, h: 7 }, { x: 115, y: 112, w: 50, h: 7 },
  { x: 192, y: 75, w: 6, h: 22 }, { x: 140, y: 2, w: 40, h: 8 }, { x: 20, y: 2, w: 45, h: 8 },
  { x: 62, y: 96, w: 8, h: 14 }
];
const PIN = { raza: 17, interior: 13, coada: 7, umbra: 'rgba(0,0,0,0.25)', blur: 6 };
const CULOARE_PIN_DRONA = '#007aff';
const GROSIME_INEL_BATERIE = 3;                          // px
const CULORI_BATERIE = { verde: '#34c759', galben: '#ff9500', rosu: '#ff3b30' };
const PRAG_BATERIE_PIN = [25, 50];                       // %: prag rosu / portocaliu
const CARD_HARTA = '#ffffff';
const TEXT_HARTA = '#1c1c1e';
const CULOARE_SECTOR = 'rgba(0,122,255,0.55)';
const LINIE_SECTOR = [10, 8];                            // px: linie punctata contur sector
const MARGINE_SECTOR_DECOR = 1.5;                        // m harta: spatiu intre contururile sectoarelor
const LATIME_ALEE = 4;                                   // m harta
const LATIME_DUNGA = 8;                                  // m harta: dungi de iarba tunsa
const NR_COPACI = 140;
const RAZA_COPAC = 2.2;                                  // m harta
const DENSITATE_ETICHETA = 1;                            // oameni/m2: prag afisare cifre densitate
const FONT_CELULA = '600 11px system-ui';
const FONT_LEGENDA = '12px system-ui';
const LEGENDA = { x: 26, y: 500, w: 180, h: 8 };         // px: colt stanga jos, deasupra butoanelor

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

// Generator propriu separat de Festival.rand ca decorul sa nu schimbe scenariul determinist
function generatorDecor(seed) {
  let x = seed;
  return function () {
    x = (x * PRNG_MULT) % PRNG_MOD;
    return x / PRNG_MOD;
  };
}

function genereazaSmocuri() {
  const urmator = generatorDecor(SEED_SMOCURI);
  const lista = [];
  for (let i = 0; i < NR_SMOCURI; i++) {
    lista.push({ x: urmator() * Festival.cfg.W, y: urmator() * Festival.cfg.H, u: urmator() * Math.PI });
  }
  return lista;
}

function genereazaCopaci() {
  const urmator = generatorDecor(SEED_COPACI);
  const lista = [];
  for (let i = 0; i < NR_COPACI; i++) {
    const g = GRUPURI_COPACI[i % GRUPURI_COPACI.length];
    lista.push({ x: g.x + urmator() * g.w, y: g.y + urmator() * g.h, r: RAZA_COPAC * (0.7 + urmator() * 0.6) });
  }
  return lista;
}

function gradientLiniar(ctx, x0, x1) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  GRADIENT_CALDURA.forEach(function (o) { g.addColorStop(o[0], o[1]); });
  return g;
}

function construiestePaleta() {
  const c = document.createElement('canvas');
  c.width = LATIME_PALETA;
  c.height = 1;
  const x = c.getContext('2d');
  x.fillStyle = gradientLiniar(x, 0, LATIME_PALETA);
  x.fillRect(0, 0, LATIME_PALETA, 1);
  return x.getImageData(0, 0, LATIME_PALETA, 1).data;
}

const paleta = construiestePaleta();
const smocuri = genereazaSmocuri();
const copaci = genereazaCopaci();

function zoomCamera() {
  return Festival.camera ? Festival.camera.acum.zoom : 1;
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

function deseneazaIarba(ctx) {
  const px = Festival.cfg.PX;
  ctx.fillStyle = ZI.iarba;
  ctx.fillRect(0, 0, Festival.cfg.W * px, Festival.cfg.H * px);
  ctx.fillStyle = ZI.dunga;
  for (let x = 0; x < Festival.cfg.W; x += 2 * LATIME_DUNGA) {
    ctx.fillRect(x * px, 0, LATIME_DUNGA * px, Festival.cfg.H * px);
  }
}

function deseneazaAlei(ctx) {
  const px = Festival.cfg.PX;
  ALEI_ZI.forEach(function (p) {
    [[ZI.margineAlee, LATIME_ALEE + 1], [ZI.alee, LATIME_ALEE]].forEach(function (stil) {
      ctx.strokeStyle = stil[0];
      ctx.lineWidth = stil[1] * px;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p[0] * px, p[1] * px);
      ctx.bezierCurveTo(p[2] * px, p[3] * px, p[4] * px, p[5] * px, p[6] * px, p[7] * px);
      ctx.stroke();
    });
  });
}

function deseneazaPergola(ctx) {
  const px = Festival.cfg.PX;
  const u = Festival.harta.umbra;
  dreptunghi(ctx, u, ZI.pergola);
  ctx.fillStyle = ZI.grindaPergola;
  for (let x = u.x + 2; x < u.x + u.w; x += 3) {
    ctx.fillRect(x * px, u.y * px, 0.6 * px, u.h * px);
  }
}

function deseneazaBarZi(ctx, b) {
  const px = Festival.cfg.PX;
  dreptunghi(ctx, b, ZI.bar);
  ctx.fillStyle = ZI.dungaBar;
  for (let y = b.y + 2; y < b.y + b.h; y += 4) ctx.fillRect(b.x * px, y * px, b.w * px, 0.8 * px);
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

function deseneazaRoata(ctx) {
  const px = Festival.cfg.PX;
  const cx = ROATA.x * px;
  const cy = ROATA.y * px;
  const r = ROATA.r * px;
  lumina(ctx, cx, cy, r * 1.6, HALO_ROATA);
  ctx.strokeStyle = LUMINA_ROATA;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, 2 * Math.PI);
  for (let i = 0; i < SPITE_ROATA; i++) {
    const a = i / SPITE_ROATA * 2 * Math.PI + Festival.timp.min * VITEZA_ROATA;
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.stroke();
}

function deseneazaScenaZi(ctx) {
  const px = Festival.cfg.PX;
  const s = Festival.harta.scena;
  dreptunghi(ctx, { x: s.x - 4, y: 0, w: s.w + 8, h: s.h + 3 }, ZI.acoperisScena);
  dreptunghi(ctx, s, ZI.scena);
  dreptunghi(ctx, { x: s.x + s.w * 0.3, y: 1.5, w: s.w * 0.4, h: 2 }, ZI.ecran);
  ctx.strokeStyle = ZI.ecran;
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo((s.x + s.w * i / 6) * px, s.h * px);
    ctx.lineTo((s.x + s.w * i / 6) * px, (s.h + 3) * px);
    ctx.stroke();
  }
}

function deseneazaScena(ctx) {
  const px = Festival.cfg.PX;
  const s = Festival.harta.scena;
  const unghi = Festival.timp.min * VITEZA_REFLECTOR;
  LUMINI_SCENA.forEach(function (culoare, i) {
    const x = (s.x + s.w * (i + 1) / (LUMINI_SCENA.length + 1)) * px;
    const tinta = x + Math.sin(unghi + i * 2) * AMPLITUDINE_REFLECTOR * px / 5;
    ctx.fillStyle = culoare;
    ctx.beginPath();
    ctx.moveTo(x, s.h * px);
    ctx.lineTo(tinta - JUMATATE_BAZA_REFLECTOR, LUNGIME_RAZA_SCENA * px / 2);
    ctx.lineTo(tinta + JUMATATE_BAZA_REFLECTOR, LUNGIME_RAZA_SCENA * px / 2);
    ctx.fill();
  });
  dreptunghi(ctx, s, CULOARE_SCENA);
  lumina(ctx, (s.x + s.w / 2) * px, s.h * px, RAZA_LUMINA_SCENA * px, LUMINI_SCENA[0]);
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

function deseneazaFundalZi(ctx) {
  const h = Festival.harta;
  deseneazaIarba(ctx);
  deseneazaAlei(ctx);
  deseneazaPergola(ctx);
  deseneazaBarZi(ctx, h.barStanga);
  deseneazaBarZi(ctx, h.barDreapta);
  dreptunghi(ctx, h.cort, ZI.cort);
  deseneazaCopaci(ctx);
  deseneazaRoata(ctx);
  deseneazaScenaZi(ctx);
  if (zoomCamera() >= ZOOM_DETALIU) deseneazaSmocuri(ctx);
}

function deseneazaFundalNoapte(ctx) {
  const px = Festival.cfg.PX;
  const h = Festival.harta;
  ctx.fillStyle = CULOARE_NOAPTE;
  ctx.fillRect(0, 0, Festival.cfg.W * px, Festival.cfg.H * px);
  ctx.fillStyle = CULOARE_ALEE_NOAPTE;
  ctx.fillRect(0, h.scena.h * px, Festival.cfg.W * px, (Festival.cfg.H - h.scena.h) * px);
  dreptunghi(ctx, h.umbra, CULOARE_UMBRA);
  [h.barStanga, h.barDreapta].forEach(function (b) {
    lumina(ctx, (b.x + b.w / 2) * px, (b.y + b.h / 2) * px, RAZA_LUMINA_BAR * px, LUMINA_BAR);
    dreptunghi(ctx, b, CULOARE_BAR);
  });
  lumina(ctx, (h.cort.x + h.cort.w / 2) * px, (h.cort.y + h.cort.h / 2) * px, RAZA_LUMINA_CORT * px, LUMINA_CORT);
  dreptunghi(ctx, h.cort, CULOARE_CORT);
  deseneazaRoata(ctx);
  deseneazaScena(ctx);
  if (zoomCamera() >= ZOOM_DETALIU) deseneazaSmocuri(ctx);
}

function deseneazaFundal(ctx) {
  if (!Festival.decor.noapte) deseneazaFundalZi(ctx);
  else deseneazaFundalNoapte(ctx);
}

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
  if (zoomCamera() >= ZOOM_DETALIU) {
    Festival.oameni.forEach(function (om) { deseneazaOmDetaliat(ctx, om); });
    return;
  }
  const l = LATURA_OM_DEPARTE;
  [[CONTUR_OM_DEPARTE, 1.5], [CULOARE_OM_DEPARTE, 0]].forEach(function (strat) {
    ctx.fillStyle = strat[0];
    Festival.oameni.forEach(function (om) {
      const lat = om.culcat ? 2 * l : l;
      ctx.fillRect(om.x * px - lat / 2 - strat[1] / 2, om.y * px - l / 2 - strat[1] / 2, lat + strat[1], l + strat[1]);
    });
  });
}

function deseneazaRazaCamera(ctx, px) {
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = CULOARE_VEDERE_DRONA;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, RAZA_VEDERE_DRONA * px, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.setLineDash([]);
}

function deseneazaRotoareDrona(ctx, px) {
  ctx.strokeStyle = CULOARE_DRONA_CORP;
  ctx.lineWidth = 0.35 * px;
  for (let i = 0; i < 4; i++) {
    const u = Math.PI / 4 + i * Math.PI / 2;
    const rx = Math.cos(u) * BRAT_DRONA * px;
    const ry = Math.sin(u) * BRAT_DRONA * px;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(rx, ry); ctx.stroke();
    ctx.fillStyle = CULOARE_DRONA_ROTOR;
    ctx.beginPath(); ctx.arc(rx, ry, RAZA_ROTOR * px, 0, 2 * Math.PI); ctx.fill();
    const lama = Festival.timp.min * VITEZA_ROTOR + i;
    ctx.beginPath();
    ctx.moveTo(rx - Math.cos(lama) * RAZA_ROTOR * px, ry - Math.sin(lama) * RAZA_ROTOR * px);
    ctx.lineTo(rx + Math.cos(lama) * RAZA_ROTOR * px, ry + Math.sin(lama) * RAZA_ROTOR * px);
    ctx.lineWidth = 0.12 * px; ctx.stroke(); ctx.lineWidth = 0.35 * px;
  }
}

function deseneazaDrona(ctx, d) {
  const px = Festival.cfg.PX;
  ctx.save();
  ctx.translate(d.x * px, d.y * px);
  if (d.mod !== 'doc') deseneazaRazaCamera(ctx, px);
  deseneazaRotoareDrona(ctx, px);
  ctx.fillStyle = CULOARE_DRONA_ACCENT;
  ctx.fillRect(-0.5 * px, -0.5 * px, px, px);
  ctx.fillStyle = CULOARE_LUMINA_STANGA;
  ctx.fillRect(-0.7 * px, -0.15 * px, 0.25 * px, 0.3 * px);
  ctx.fillStyle = CULOARE_LUMINA_DREAPTA;
  ctx.fillRect(0.45 * px, -0.15 * px, 0.25 * px, 0.3 * px);
  ctx.restore();
}

function deseneazaFlota(ctx) {
  Festival.drone.forEach(function (d) { deseneazaDrona(ctx, d); });
}

function culoareRisc(scor) {
  const t = Math.max(0, Math.min(1, (scor - SCOR_INVIZIBIL) / (SCOR_MAXIM_CULOARE - SCOR_INVIZIBIL)));
  const i = Math.round(t * (LATIME_PALETA - 1)) * 4;
  const alfa = scor < SCOR_INVIZIBIL ? 0 : OPACITATE_MIN + t * (OPACITATE_CELULA - OPACITATE_MIN);
  return 'rgba(' + paleta[i] + ',' + paleta[i + 1] + ',' + paleta[i + 2] + ',' + alfa + ')';
}

function linie(ctx, x0, y0, x1, y1, culoare) {
  ctx.strokeStyle = culoare;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x0 + 0.5, y0 + 0.5);
  ctx.lineTo(x1 + 0.5, y1 + 0.5);
  ctx.stroke();
}

function deseneazaGrila(ctx) {
  const L = Festival.cfg.ZONA * Festival.cfg.PX;
  const W = Festival.cfg.W * Festival.cfg.PX;
  const H = Festival.cfg.H * Festival.cfg.PX;
  for (let i = 0; i * L <= W; i++) linie(ctx, i * L, 0, i * L, H, i % CELULE_PE_SECTOR ? CULOARE_GRILA_FINA : CULOARE_GRILA_GROASA);
  for (let j = 0; j * L <= H; j++) linie(ctx, 0, j * L, W, j * L, j % CELULE_PE_SECTOR ? CULOARE_GRILA_FINA : CULOARE_GRILA_GROASA);
}

function deseneazaPicaturi(ctx, t) {
  const px = Festival.cfg.PX;
  ctx.fillStyle = CULOARE_PICATURA;
  for (let k = 0; k < INELE_CEATA; k++) {
    const faza = ((Festival.timp.min - t.tPornit) * VITEZA_CEATA + k / INELE_CEATA) % 1;
    const raza = faza * RAZA_TURN * px;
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

function deseneazaTurnDetaliat(ctx, t) {
  const px = Festival.cfg.PX;
  ctx.save();
  ctx.translate(t.x * px, t.y * px);
  ctx.fillStyle = CULOARE_TURN_BAZA;
  ctx.strokeStyle = t.pornit ? CULOARE_TURN_PORNIT : CULOARE_TURN_OPRIT;
  ctx.lineWidth = 0.15 * px;
  ctx.fillRect(-1.2 * px, -1.2 * px, 2.4 * px, 2.4 * px);
  ctx.strokeRect(-1.2 * px, -1.2 * px, 2.4 * px, 2.4 * px);
  ctx.rotate(t.pornit ? (Festival.timp.min - t.tPornit) * VITEZA_REFLECTOR : 0);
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
  ctx.beginPath(); ctx.arc(t.x * px, t.y * px, RAZA_TURN * px, 0, 2 * Math.PI); ctx.fill();
  if (t.pornit) deseneazaPicaturi(ctx, t);
  if (zoomCamera() >= ZOOM_DETALIU) { deseneazaTurnDetaliat(ctx, t); return; }
  ctx.save();
  ctx.shadowColor = PIN.umbra;
  ctx.shadowBlur = PIN.blur;
  ctx.fillStyle = CARD_HARTA;
  ctx.beginPath(); ctx.arc(t.x * px, t.y * px, RAZA_TURN_DECOR, 0, 2 * Math.PI); ctx.fill();
  ctx.restore();
  ctx.fillStyle = t.pornit ? CULOARE_TURN_PORNIT : CULOARE_TURN_OPRIT;
  ctx.beginPath(); ctx.arc(t.x * px, t.y * px, RAZA_TURN_DECOR * 0.65, 0, 2 * Math.PI); ctx.fill();
}

function deseneazaCaldura(ctx) {
  const L = Festival.cfg.ZONA * Festival.cfg.PX;
  if (Festival.decor.arataCaldura) {
    Festival.zone.forEach(function (rand, r) {
      rand.forEach(function (z, c) {
        ctx.fillStyle = culoareRisc(z.scor);
        ctx.fillRect(c * L, r * L, L, L);
      });
    });
  }
  deseneazaGrila(ctx);
  Festival.turnuri.forEach(function (t) { deseneazaTurn(ctx, t); });
}

function recent(t) {
  return t !== undefined && Festival.timp.min - t < FEREASTRA_PROTOCOL;
}

function protocolActiv() {
  const a = Festival.alerte;
  if (a.some(function (x) { return x.stare === 'fals' && recent(x.tFals); })) return 'fals';
  if (a.some(function (x) { return x.tip === 'cazut' && ['verificare', 'confirmat', 'rezolvat'].indexOf(x.stare) >= 0 && (x.stare !== 'rezolvat' || recent(x.tAjuns)); })) return 'cazut';
  if (Festival.drone.some(function (d) { return d.mod === 'intoarcere'; })) return 'rotatie';
  if (a.some(function (x) { return x.tip === 'densitate' && recent(x.tNou); })) return 'culoar';
  if (Festival.turnuri.some(function (t) { return t.pornit && recent(t.tPornit); })) return 'ceata';
  return 'caldura';
}

function noteazaAlarmeFalse() {
  Festival.alerte.forEach(function (x) { if (x.stare === 'fals' && x.tFals === undefined) x.tFals = Festival.timp.min; });
}

// Transforma coordonatele de pe harta in pixeli de ecran dupa pozitia, zoom-ul si rotirea camerei
function peEcran(x, y) {
  const a = Festival.camera.acum;
  const px = Festival.cfg.PX;
  const dx = (x - a.x) * a.zoom * px;
  const dy = (y - a.y) * a.zoom * px;
  const c = Math.cos(-a.unghi);
  const s = Math.sin(-a.unghi);
  return { x: Festival.cfg.W * px / 2 + dx * c - dy * s, y: Festival.cfg.H * px / 2 + dx * s + dy * c };
}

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

function etichetaPastila(ctx, text, x, y) {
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

function deseneazaPiniDrone(ctx) {
  Festival.drone.forEach(function (d) {
    if (d.mod === 'doc') return;
    const jos = peEcran(d.x, d.y);
    const p = { x: jos.x, y: jos.y - PIN.raza - PIN.coada };
    ctx.fillStyle = CARD_HARTA;
    ctx.beginPath();
    ctx.moveTo(jos.x, jos.y);
    ctx.lineTo(p.x - PIN.coada, p.y + PIN.raza - 3);
    ctx.lineTo(p.x + PIN.coada, p.y + PIN.raza - 3);
    ctx.fill();
    deseneazaInsigna(ctx, p, d.mod === 'far' ? CULORI_BATERIE.rosu : CULOARE_PIN_DRONA, 'drona');
    ctx.strokeStyle = culoareBaterie(d.baterie);
    ctx.lineWidth = GROSIME_INEL_BATERIE;
    ctx.beginPath();
    ctx.arc(p.x, p.y, PIN.raza, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * d.baterie / 100);
    ctx.stroke();
    etichetaPastila(ctx, d.id, p.x, p.y - PIN.raza - 10);
  });
}

function deseneazaPini(ctx) {
  const h = Festival.harta;
  ICONITE.forEach(function (ic) {
    const z = h[ic.loc];
    deseneazaInsigna(ctx, peEcran(z.x + z.w / 2, z.y + z.h / 2), ic.fond, ic.glif);
  });
  deseneazaPiniDrone(ctx);
}

function deseneazaDensitati(ctx) {
  if (!Festival.decor.arataCaldura) return;
  const Z = Festival.cfg.ZONA;
  const toate = zoomCamera() >= ZOOM_DETALIU;
  Festival.zone.forEach(function (rand, r) {
    rand.forEach(function (z, c) {
      if (!toate && z.densitate < DENSITATE_ETICHETA) return;
      const p = peEcran(c * Z + Z / 2, r * Z + Z / 2);
      etichetaPastila(ctx, z.densitate.toFixed(1), p.x, p.y);
    });
  });
}

function deseneazaSectoare(ctx) {
  const H = Festival.cfg.H;
  const sectoare = Festival.sectoare || [];
  sectoare.forEach(function (sec, i) {
    const a = peEcran(sec.x0 + MARGINE_SECTOR_DECOR, MARGINE_SECTOR_DECOR);
    const b = peEcran(sec.x1 - MARGINE_SECTOR_DECOR, H - MARGINE_SECTOR_DECOR);
    ctx.save();
    ctx.strokeStyle = CULOARE_SECTOR;
    ctx.lineWidth = 2;
    ctx.setLineDash(LINIE_SECTOR);
    ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y);
    ctx.restore();
    const cine = sec.acoperitDe && sec.acoperitDe.length ? sec.acoperitDe.join('+') : 'in doc';
    etichetaPastila(ctx, 'Sector ' + (i + 1) + ' · ' + cine, (a.x + b.x) / 2, a.y + 14);
  });
}

function deseneazaCasetaLegenda(ctx) {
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
  ctx.font = FONT_LEGENDA;
  ctx.textBaseline = 'bottom';
  ctx.fillText('Risc scazut', 0, -4);
  ctx.textAlign = 'right';
  ctx.fillText('Risc ridicat', L.w, -4);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Cifre pe harta: oameni/m2', 0, L.h + 4);
  ctx.restore();
}

function deseneazaLegenda(ctx) {
  noteazaAlarmeFalse();
  if (Festival.camera.vedere === 'drona') return;
  deseneazaDensitati(ctx);
  deseneazaSectoare(ctx);
  deseneazaPini(ctx);
  deseneazaCasetaLegenda(ctx);
}

Festival.decor = {
  noapte: false, arataCaldura: true, arataOameni: false,
  protocoale: PROTOCOALE, protocolActiv: protocolActiv,
  insigna: deseneazaInsigna, fundal: deseneazaFundal, caldura: deseneazaCaldura,
  oameni: deseneazaMultime, drone: deseneazaFlota, legenda: deseneazaLegenda
};

document.addEventListener('keydown', function (e) {
  if (e.key === 'n' || e.key === 'N') Festival.decor.noapte = !Festival.decor.noapte;
  if (e.key === 'h' || e.key === 'H') Festival.decor.arataCaldura = !Festival.decor.arataCaldura;
});
