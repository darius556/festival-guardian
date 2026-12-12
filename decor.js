// decor.js: aspectul hartii ca festival noaptea, vazut de sus, si stratul de caldura neted.
// Citeste: cfg, harta, turnuri, oameni, zone. Scrie: Festival.decor.
// dispecerat.js: fundal(ctx) in loc de teren/grila/locuri, caldura(ctx) in loc de zone, legenda(ctx) dupa camera.gata.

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
const ROATA = { x: 12, y: 14, r: 9 };           // roata panoramica, m
const LUMINA_ROATA = 'rgba(180,120,255,0.55)';
const SPITE_ROATA = 12;
const CULOARE_CEATA_TURN = 'rgba(140,200,255,0.18)';
const RAZA_CEATA = 30;                          // m, ca in risc.js
const REZOLUTIE_CALDURA = 2;                    // m pe pixel in stratul de caldura
const RAZA_PATA = 6;                            // m, cat se intinde caldura unui punct
const OPACITATE_CALDURA = 0.6;
const PRAG_CALDURA = 18;                        // sub atata intensitate nu coloram (fara purici peste tot)
const GRADIENT_CALDURA = [[0, '#1e3cff'], [0.3, '#8a2be2'], [0.55, '#22c55e'], [0.78, '#facc15'], [1, '#ef4444']];
const LEGENDA = { x: 16, y: 560, w: 180, h: 8 }; // px, colt stanga jos

const W_CALDURA = Festival.cfg.W / REZOLUTIE_CALDURA;
const H_CALDURA = Festival.cfg.H / REZOLUTIE_CALDURA;
const panzaCaldura = document.createElement('canvas');
panzaCaldura.width = W_CALDURA;
panzaCaldura.height = H_CALDURA;
const ctxCaldura = panzaCaldura.getContext('2d');
const paleta = construiestePaleta();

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
  Festival.turnuri.forEach(function (t) { if (t.pornit) lumina(ctx, t.x * px, t.y * px, RAZA_CEATA * px, CULOARE_CEATA_TURN); });
  deseneazaRoata(ctx);
  deseneazaScena(ctx);
}

function scorLa(x, y) {
  const Z = Festival.cfg.ZONA;
  const rand = Festival.zone[Math.min(Festival.zone.length - 1, Math.floor(y / Z))];
  return rand ? rand[Math.min(rand.length - 1, Math.floor(x / Z))].scor : 0;
}

// Fiecare punct lasa o pata moale, cu intensitatea data de riscul zonei; apoi coloram cu paleta
function deseneazaCaldura(ctx) {
  ctxCaldura.clearRect(0, 0, W_CALDURA, H_CALDURA);
  const r = RAZA_PATA / REZOLUTIE_CALDURA;
  Festival.oameni.forEach(function (om) {
    const x = om.x / REZOLUTIE_CALDURA, y = om.y / REZOLUTIE_CALDURA;
    const g = ctxCaldura.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,' + (0.02 + scorLa(om.x, om.y) / 100 * 0.14) + ')');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctxCaldura.fillStyle = g;
    ctxCaldura.fillRect(x - r, y - r, r * 2, r * 2);
  });
  const img = ctxCaldura.getImageData(0, 0, W_CALDURA, H_CALDURA);
  for (let i = 0; i < img.data.length; i += 4) {
    const a = img.data[i + 3];
    if (a < PRAG_CALDURA) { img.data[i + 3] = 0; continue; }
    img.data[i] = paleta[a * 4]; img.data[i + 1] = paleta[a * 4 + 1]; img.data[i + 2] = paleta[a * 4 + 2];
    img.data[i + 3] = Math.min(255, (a - PRAG_CALDURA) * 4) * OPACITATE_CALDURA;
  }
  ctxCaldura.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(panzaCaldura, 0, 0, Festival.cfg.W * Festival.cfg.PX, Festival.cfg.H * Festival.cfg.PX);
}

function deseneazaLegenda(ctx) {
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

Festival.decor = { fundal: deseneazaFundal, caldura: deseneazaCaldura, legenda: deseneazaLegenda };
