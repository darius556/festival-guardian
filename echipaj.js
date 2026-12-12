// echipaj.js: aplicatia echipajului SMURD 1. Ecran de acces: cheia de la organizator decripteaza window.DATE_SMURD (smurd-date.js,
// AES-256-GCM cu cheie PBKDF2-SHA256), cu echipe, puncte medicale, porti, protocol si contacte. Apoi misiunea live pe window.FG.canal (comun.js):
// primeste 'misiune:zona:x:y' (unitati harta lume.js, 200 x 120, scara 3), raspunde 'echipaj:accept' / 'echipaj:ajuns' / 'echipaj:preluat'.
// Fila Echipaje: lista echipajelor din teren (din datele criptate), fara pozitii live.
// Nu citeste si nu modifica window.Festival. Istoricul misiunilor sta doar pe acest telefon (localStorage).
'use strict';

const CU_TEST = new URLSearchParams(location.search).get('test') === '1';
const HARTA = { w: 200, h: 120, scara: 3 };       // unitati harta -> metri
const BAZA = { x: 180, y: 106 };                   // centrul cortului medical din lume.js
const VITEZA_MERS = 1.5;                           // m/s, mers grabit cu targa prin multime
const DURATA_TEST = 8;                             // s: deplasarea demonstrativa in ?test=1
const INTARZIERE_TEST = 1500;                      // ms inaintea misiunii de test
const MISIUNE_TEST = 'misiune:Bar 2:172:62';
const PULS_MS = 1400;                              // pulsul farului pe harta, lent
const MARGINE = 24;                                // px canvas
const CULORI = { teren: '#1A1E23', contur: 'rgba(255,255,255,0.14)', cladire: '#2A3038', text: '#A1A1A6',
  albastru: '#0A84FF', rosu: '#FF453A', verde: '#30D158' };
const REPERE = [                                   // cladirile din lume.js, doar ca orientare pe harta
  { x: 70, y: 0, w: 60, h: 12, nume: 'Scena A' }, { x: 10, y: 50, w: 10, h: 20, nume: 'Bar 1' },
  { x: 180, y: 50, w: 10, h: 20, nume: 'Bar 2' }, { x: 30, y: 95, w: 30, h: 15, nume: 'Umbra' },
  { x: 112, y: 94, w: 50, h: 12, nume: 'Food court' }, { x: 170, y: 100, w: 20, h: 12, nume: 'SMURD' }
];
const CHEIE_SESIUNE = 'fg-smurd-cheie';           // sessionStorage: cheia, doar cat e deschis tabul
const CHEIE_ISTORIC = 'fg-smurd-istoric';         // localStorage: misiunile terminate pe acest telefon
const MAX_ISTORIC = 20;
const TEXT_STARE_CANAL = { test: 'Mod test local, fara dispecerat', conectat: 'Conectat la dispecerat',
  conectare: 'Conectare la dispecerat...', reconectare: 'Conexiune intrerupta, reconectare...', local: 'Doar local (fara internet)' };

const el = {};
['acces', 'formular-acces', 'cheie', 'eroare-acces', 'buton-acces', 'aplicatie', 'conexiune', 'punct-conexiune', 'ceas', 'iesire',
  'asteptare', 'titlu-stare', 'nota-stare', 'disponibil', 'ocupat', 'misiune', 'etapa', 'titlu-misiune', 'primita', 'distanta', 'eta',
  'scurs', 'harta', 'repere-misiune', 'pasi-misiune', 'eroare', 'accept', 'ajuns', 'preluat', 'rezultat', 'fila', 'test', 'subsol'
].forEach(function (id) { el[id] = document.getElementById(id); });

let date = null;            // datele operative decriptate
let disponibil = true;
let misiune = null;         // { zona, x, y, start, distanta, durata, primita, pornire, timpi }
let inAsteptare = null;     // misiune primita cat timp echipajul e Ocupat
let stare = 'idle';         // idle | oferta | drum | ajuns
let trimite = false;
let pozitie = { x: BAZA.x, y: BAZA.y };
let filaCurenta = 'echipaje';

// ---------- Acces: cheia decripteaza datele (fara cheie corecta, AES-GCM refuza) ----------

function dinBase64(text) {
  return Uint8Array.from(atob(text), function (c) { return c.charCodeAt(0); });
}

async function decripteaza(cod) {
  const s = window.DATE_SMURD;
  const curat = cod.toUpperCase().replace(/[^A-Z0-9]/g, ''); // la fel ca tools/sigileaza-smurd.mjs: liniutele si spatiile nu conteaza
  const baza = await crypto.subtle.importKey('raw', new TextEncoder().encode(curat), 'PBKDF2', false, ['deriveKey']);
  const cheie = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: dinBase64(s.sare), iterations: s.iteratii, hash: 'SHA-256' },
    baza, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const text = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: dinBase64(s.iv) }, cheie, dinBase64(s.date));
  return JSON.parse(new TextDecoder().decode(text));
}

async function incearcaAcces(cod) {
  el['buton-acces'].disabled = true;
  el['buton-acces'].textContent = 'Se verifica...';
  el['eroare-acces'].hidden = true;
  try {
    if (!window.crypto || !crypto.subtle || !window.DATE_SMURD) throw new Error('fara-crypto');
    date = await decripteaza(cod);
    sessionStorage.setItem(CHEIE_SESIUNE, cod);
    deschideAplicatia();
  } catch (e) {
    sessionStorage.removeItem(CHEIE_SESIUNE);
    el['eroare-acces'].textContent = e.message === 'fara-crypto' ? 'Browserul nu permite decriptarea. Deschideti pagina prin https.' : 'Cheie gresita. Verificati si incercati din nou.';
    el['eroare-acces'].hidden = false;
    el.cheie.select();
  } finally {
    el['buton-acces'].disabled = false;
    el['buton-acces'].textContent = 'Deschide';
  }
}

function deschideAplicatia() {
  el.acces.hidden = true;
  el.aplicatie.hidden = false;
  el.subsol.textContent = date.versiune;
  arataFila(filaCurenta);
  conecteaza();
}

function iesi() {
  sessionStorage.removeItem(CHEIE_SESIUNE);
  location.reload(); // uita datele decriptate din memorie
}

// ---------- Stare echipaj si misiune ----------

function seteazaDisponibil(valoare) {
  if (misiune) return;
  disponibil = valoare;
  el['titlu-stare'].textContent = valoare ? 'Disponibil' : 'Ocupat';
  el.disponibil.setAttribute('aria-pressed', String(valoare));
  el.ocupat.setAttribute('aria-pressed', String(!valoare));
  el['nota-stare'].textContent = valoare ? 'Asteptam misiunea de la dispecerat.' : 'Misiunile primite asteapta pana deveniti disponibili.';
  if (valoare && inAsteptare) {
    const mesaj = inAsteptare;
    inAsteptare = null;
    primesteMisiune(mesaj);
  }
}

function parseazaMisiune(mesaj) {
  if (typeof mesaj !== 'string') return null;
  const parti = mesaj.trim().split(':');
  if (parti.length !== 4 || parti[0] !== 'misiune' || !parti[1].trim() || !parti[2].trim() || !parti[3].trim()) return null;
  const x = Number(parti[2]), y = Number(parti[3]);
  if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > HARTA.w || y < 0 || y > HARTA.h) return null;
  return { zona: parti[1].trim(), x: x, y: y };
}

function primesteMisiune(mesaj) {
  const tinta = parseazaMisiune(mesaj);
  if (!tinta || misiune || !date) return; // nu suprascrie interventia curenta
  if (!disponibil) {
    inAsteptare = mesaj;
    el['nota-stare'].textContent = 'Misiune in asteptare. Selectati Disponibil ca sa o vedeti.';
    return;
  }
  misiune = tinta;
  misiune.start = { x: pozitie.x, y: pozitie.y };
  misiune.distanta = metri(pozitie, tinta);
  misiune.durata = CU_TEST ? DURATA_TEST : misiune.distanta / VITEZA_MERS;
  misiune.primita = Date.now();
  misiune.timpi = {};
  stare = 'oferta';
  el['titlu-misiune'].textContent = 'Persoana cazuta · ' + tinta.zona;
  el.primita.textContent = 'Alerta confirmata de operator la ' + ora(misiune.primita) + '. Drona-far sta deasupra pacientului.';
  el['repere-misiune'].innerHTML = reperePentru(tinta);
  el['pasi-misiune'].innerHTML = date.protocol.pasi.map(function (p) { return '<li>' + text(p) + '</li>'; }).join('');
  el.asteptare.hidden = true;
  el.misiune.hidden = false;
  el.test.hidden = true;
  el.rezultat.textContent = '';
  actualizeazaButoane();
  actualizeazaValori(misiune.distanta, misiune.durata);
  requestAnimationFrame(cadru);
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  el['titlu-misiune'].focus();
}

// Cea mai apropiata poarta de ambulante si cel mai apropiat DEA de pacient (din datele criptate)
function reperePentru(tinta) {
  return ['acces', 'dea', 'medical'].map(function (tip) {
    const p = cuDistanta(tip, tinta)[0];
    return p ? '<li><div><span class="tip ' + tip + '">' + numeTip(tip) + '</span><strong>' + text(p.nume) + '</strong><small>' + text(p.detalii) + '</small></div>' +
      '<span class="dreapta cifra">' + p.metri + ' m</span></li>' : '';
  }).join('');
}

function actualizeazaButoane() {
  el.accept.hidden = stare !== 'oferta';
  el.ajuns.hidden = stare === 'oferta';
  el.preluat.hidden = stare === 'oferta';
  el.accept.disabled = trimite;
  el.ajuns.disabled = trimite || stare !== 'drum';
  el.preluat.disabled = trimite || stare !== 'ajuns';
  el.etapa.textContent = stare === 'oferta' ? 'Misiune noua' : stare === 'drum' ? 'In drum spre pacient' : 'La pacient';
}

async function confirma(actiune, stareNecesara) {
  if (trimite || stare !== stareNecesara) return;
  trimite = true;
  el.eroare.hidden = true;
  actualizeazaButoane();
  try {
    const livrare = await window.FG.canal.publish('echipaj:' + actiune);
    avanseaza(actiune);
    el.rezultat.textContent = livrare.transport === 'test' ? 'Test local, dispeceratul nu a primit nimic.' :
      livrare.transport === 'local' ? 'Trimis doar intre taburi locale.' : 'Dispeceratul a primit confirmarea.';
  } catch (_) {
    el.eroare.textContent = 'Confirmarea nu a ajuns la dispecerat. Verificati reteaua si apasati din nou.';
    el.eroare.hidden = false;
  } finally {
    trimite = false;
    if (misiune) actualizeazaButoane();
  }
}

function avanseaza(actiune) {
  misiune.timpi[actiune] = Date.now();
  if (actiune === 'accept') {
    stare = 'drum';
    misiune.pornire = Date.now();
  } else if (actiune === 'ajuns') {
    stare = 'ajuns';
    pozitie = { x: misiune.x, y: misiune.y };
    actualizeazaValori(0, 0);
  } else {
    salveazaInIstoric(misiune);
    pozitie = { x: BAZA.x, y: BAZA.y }; // echipajul preda pacientul si revine la cort
    stare = 'idle';
    misiune = null;
    el.misiune.hidden = true;
    el.asteptare.hidden = false;
    el.test.hidden = !CU_TEST;
    seteazaDisponibil(true);
    if (filaCurenta === 'istoric') arataFila('istoric');
    el.disponibil.focus();
  }
}

function actualizeazaValori(m, secunde) {
  el.distanta.textContent = Math.ceil(m) + ' m';
  el.eta.textContent = durata(secunde);
}

// ---------- Datele operative (file) ----------

function arataFila(nume) {
  filaCurenta = nume;
  document.querySelectorAll('.file button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.fila === nume)); });
  el.fila.innerHTML = FILE[nume]();
}

const FILE = {
  echipaje: function () {
    return '<h2>Echipajele din teren</h2><p class="nota">Toate pe canalul radio din dreptul lor; misiunea vine pe aceasta aplicatie dupa confirmarea operatorului.</p><ul class="lista">' +
      date.echipe.map(function (e) {
        return '<li><div><strong>' + text(e.id) + '</strong><small>' + text(e.componenta) + '</small><small>' + text(e.vehicul) + ' · ' + text(e.radio) + '</small></div>' +
          '<span class="dreapta">' + text(e.baza) + '</span></li>';
      }).join('') + '</ul>';
  },
  teren: function () {
    return '<h2>Puncte medicale, porti si DEA</h2><ul class="lista">' + ['medical', 'acces', 'dea'].map(function (tip) {
      return cuDistanta(tip, BAZA).map(function (p) {
        return '<li><div><span class="tip ' + tip + '">' + numeTip(tip) + '</span><strong>' + text(p.nume) + '</strong><small>' + text(p.detalii) + '</small></div>' +
          '<span class="dreapta cifra">' + (p.metri ? p.metri + ' m de cort' : 'baza') + '</span></li>';
      }).join('');
    }).join('') + '</ul><h2 style="margin-top:16px">Consemne</h2><ul class="lista">' +
      date.consemne.map(function (c) { return '<li><small>' + text(c) + '</small></li>'; }).join('') + '</ul>';
  },
  protocol: function () {
    return '<h2>' + text(date.protocol.titlu) + '</h2><p class="nota">' + text(date.protocol.nota) + '</p><ol class="pasi">' +
      date.protocol.pasi.map(function (p, i) { return '<li><label><input type="checkbox" id="pas-' + i + '"><span>' + text(p) + '</span></label></li>'; }).join('') + '</ol>';
  },
  contacte: function () {
    return '<h2>Contacte si radio</h2><ul class="lista">' + date.contacte.map(function (c) {
      return '<li><div><strong>' + text(c.nume) + '</strong><small>' + text(c.detalii) + '</small></div></li>';
    }).join('') + '</ul>';
  },
  istoric: function () {
    const lista = citesteIstoric();
    return '<h2>Misiuni pe acest telefon</h2>' + (lista.length ? '<ul class="lista">' + lista.map(function (m) {
      return '<li><div><strong>' + text(m.zona) + '</strong><small>Primita ' + ora(m.primita) + (m.ajuns ? ' · la pacient in ' + durata((m.ajuns - m.primita) / 1000) : '') +
        (m.preluat ? ' · preluat ' + ora(m.preluat) : '') + '</small></div><span class="dreapta cifra">' + m.distanta + ' m</span></li>';
    }).join('') + '</ul>' : '<p class="nota">Nicio misiune terminata inca.</p>');
  }
};

function cuDistanta(tip, fata) {
  return date.puncte.filter(function (p) { return p.tip === tip; })
    .map(function (p) { return Object.assign({ metri: metri(fata, p) }, p); })
    .sort(function (a, b) { return a.metri - b.metri; });
}

function numeTip(tip) {
  return { medical: 'Medical', acces: 'Poarta', dea: 'DEA' }[tip];
}

function citesteIstoric() {
  try { return JSON.parse(localStorage.getItem(CHEIE_ISTORIC)) || []; } catch (_) { return []; }
}

function salveazaInIstoric(m) {
  const lista = citesteIstoric();
  lista.unshift({ zona: m.zona, distanta: Math.round(m.distanta), primita: m.primita, ajuns: m.timpi.ajuns, preluat: m.timpi.preluat });
  try { localStorage.setItem(CHEIE_ISTORIC, JSON.stringify(lista.slice(0, MAX_ISTORIC))); } catch (_) { /* fara spatiu: istoricul e optional */ }
}

// ---------- Utilitare ----------

function metri(a, b) {
  return Math.round(Math.hypot(a.x - b.x, a.y - b.y) * HARTA.scara);
}

function ora(ms) {
  return new Date(ms).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' });
}

function durata(secunde) {
  const total = Math.max(0, Math.ceil(secunde));
  return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
}

function text(s) { // datele vin decriptate, dar le scriem tot ca text, nu ca HTML
  return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
}

function conecteaza() {
  window.FG.canal.subscribe(primesteMisiune, function (stareCanal) {
    el.conexiune.textContent = TEXT_STARE_CANAL[stareCanal] || stareCanal;
    el['punct-conexiune'].classList.toggle('conectat', stareCanal === 'conectat' || stareCanal === 'test');
  });
  if (CU_TEST) {
    el.test.hidden = false;
    setTimeout(function () { window.FG.canal.publish(MISIUNE_TEST); }, INTARZIERE_TEST);
  }
}

function tictac() {
  el.ceas.textContent = ora(Date.now());
  if (misiune) el.scurs.textContent = durata((Date.now() - misiune.primita) / 1000);
}

// ---------- Harta misiunii (canvas, aceleasi coordonate ca lume.js) ----------

// Harta nu are obstacole: linia dreapta e drumul minim, la fel ca medicii din simulare.
function cadru(timp) {
  if (!misiune) return;
  if (stare === 'drum') {
    const progres = misiune.durata === 0 ? 1 : Math.min(1, (Date.now() - misiune.pornire) / (misiune.durata * 1000));
    pozitie.x = misiune.start.x + (misiune.x - misiune.start.x) * progres;
    pozitie.y = misiune.start.y + (misiune.y - misiune.start.y) * progres;
    actualizeazaValori(misiune.distanta * (1 - progres), misiune.durata * (1 - progres));
    if (progres === 1) el.etapa.textContent = 'La destinatie, confirmati sosirea';
  }
  deseneazaHarta(timp);
  requestAnimationFrame(cadru);
}

function peCanvas(p) {
  return { x: MARGINE + p.x / HARTA.w * (el.harta.width - MARGINE * 2), y: MARGINE + p.y / HARTA.h * (el.harta.height - MARGINE * 2) };
}

function cerc(ctx, p, raza, culoare) {
  ctx.beginPath();
  ctx.arc(p.x, p.y, raza, 0, Math.PI * 2);
  ctx.fillStyle = culoare;
  ctx.fill();
}

function deseneazaTeren(ctx) {
  const colt = peCanvas({ x: 0, y: 0 }), capat = peCanvas({ x: HARTA.w, y: HARTA.h });
  ctx.fillStyle = CULORI.teren;
  ctx.fillRect(colt.x, colt.y, capat.x - colt.x, capat.y - colt.y);
  ctx.strokeStyle = CULORI.contur;
  ctx.lineWidth = 2;
  ctx.strokeRect(colt.x, colt.y, capat.x - colt.x, capat.y - colt.y);
  ctx.font = '600 22px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  REPERE.forEach(function (r) {
    const a = peCanvas(r), b = peCanvas({ x: r.x + r.w, y: r.y + r.h });
    ctx.fillStyle = CULORI.cladire;
    ctx.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
    ctx.fillStyle = CULORI.text;
    ctx.fillText(r.nume, (a.x + b.x) / 2, (a.y + b.y) / 2 + 8);
  });
  date.puncte.filter(function (p) { return p.tip === 'acces'; }).forEach(function (p) { cerc(ctx, peCanvas(p), 9, CULORI.verde); });
}


function deseneazaHarta(timp) {
  const ctx = el.harta.getContext('2d');
  ctx.clearRect(0, 0, el.harta.width, el.harta.height);
  deseneazaTeren(ctx);
  const start = peCanvas(misiune.start), tinta = peCanvas(misiune);
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(tinta.x, tinta.y);
  ctx.strokeStyle = CULORI.albastru;
  ctx.lineWidth = 5;
  ctx.setLineDash([14, 10]);
  ctx.stroke();
  ctx.setLineDash([]);
  const faza = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.4 : (timp % PULS_MS) / PULS_MS;
  ctx.globalAlpha = 0.35 * (1 - faza);
  cerc(ctx, tinta, 18 + faza * 30, CULORI.rosu);
  ctx.globalAlpha = 1;
  cerc(ctx, tinta, 12, CULORI.rosu);
  cerc(ctx, peCanvas(pozitie), 15, '#ffffff');
  cerc(ctx, peCanvas(pozitie), 11, CULORI.albastru);
}

// ---------- Pornire ----------

el['formular-acces'].addEventListener('submit', function (e) { e.preventDefault(); incearcaAcces(el.cheie.value); });
el.iesire.addEventListener('click', iesi);
el.disponibil.addEventListener('click', function () { seteazaDisponibil(true); });
el.ocupat.addEventListener('click', function () { seteazaDisponibil(false); });
el.accept.addEventListener('click', function () { confirma('accept', 'oferta'); });
el.ajuns.addEventListener('click', function () { confirma('ajuns', 'drum'); });
el.preluat.addEventListener('click', function () { confirma('preluat', 'ajuns'); });
el.test.addEventListener('click', function () { window.FG.canal.publish(MISIUNE_TEST); });
document.querySelector('.file').addEventListener('click', function (e) {
  const b = e.target.closest('button');
  if (b) arataFila(b.dataset.fila);
});
setInterval(tictac, 1000);
tictac();
const cheieSalvata = sessionStorage.getItem(CHEIE_SESIUNE);
if (cheieSalvata) incearcaAcces(cheieSalvata);
else el.cheie.focus();

/* Integrare dashboard (neschimbata): canalul e in comun.js; dispecerat.js trimite 'misiune:' + zona + ':' + x + ':' + y pe SUBIECT_ECHIPAJ
   si asculta 'echipaj:accept' / 'echipaj:ajuns' / 'echipaj:preluat'. O singura misiune activa pentru SMURD 1.
   Datele operative: editati ../smurd-secret/date-smurd.json (in afara repo) si rulati node tools/sigileaza-smurd.mjs <json> <cheie>. */
