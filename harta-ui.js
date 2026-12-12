// harta-ui.js: cardurile liquid-glass peste harta 3D (status, Flota, Echipaj SMURD, vederi, analiza: legenda, trend densitate, ora de varf, vizitatori; jurnal, toast-uri;
// cardul de alerta se aseaza sub Echipaj).
// Trimite: starea echipajelor pe canalul echipajului (trimiteEchipaje, pentru seful SMURD din echipaj.html).
// Citeste: Festival (timp, meteo, drone, medici, turnuri, jurnal, alerte, camera, acoperire) si window.Harta (urmareste, onStep).
// Scrie: doar DOM-ul propriu; muta in carduri cateva noduri facute de dispecerat.js (comenzi demo, monitorizare), fara sa le schimbe logica.
// Spec: docs/ui-spec.md sectiunile 2-5 si 8. Stilul e in harta.css.

(function () {
  'use strict';

  const LINII_JURNAL_UI = 3;            // spec 5: jurnal jos stanga, max 3 linii
  const DURATA_TOAST = 4000;            // ms cat ramane un toast pe ecran
  const DURATA_DISPARITIE = 400;        // ms: toast-ul se estompeaza, apoi iese din pagina
  const PRAG_GALBEN_BATERIE = 50;       // % sub care bara e galbena (spec 2)
  const PRAG_ROSU_BATERIE = 25;         // % sub care bara e rosie (pragul de intoarcere din drona.js)
  const VEDERI_UI = [                   // segmented control jos centru: cheie Festival.camera.vedere / termic
    { cheie: 'ansamblu', nume: 'Ansamblu', icon: 'layers' },
    { cheie: 'urmarire', nume: 'Urmarire', icon: 'radar' },
    { cheie: 'drona', nume: 'Drona', icon: 'video' },
    { cheie: 'termic', nume: 'Termic', icon: 'thermometer' }
  ];
  const MINUTE_TREND = 60;              // min sim pe graficul Trend densitate
  const PRAG_STRIVIRE = 3;              // oameni/m2: peste prag nu se porneste ceata (AGENTS 7), linie punctata pe grafic
  const SCARA_MIN_TREND = 4;            // oameni/m2: axa graficului merge cel putin pana aici (DENSITATE_MAX din risc.js)
  const INALTIME_ECRAN_COMPACT = 860;   // px: sub aceasta inaltime cardul Analiza porneste strans
  const CULOARE_LINIE_TREND = '#0A84FF';
  const CULOARE_PRAG_TREND = 'rgba(255,69,58,0.55)';
  const ATRIBUTE_SVG = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  const ICONURI = {                     // Lucide (ISC), inline
    drone: '<path d="M10 10 7 7"/><path d="m10 14-3 3"/><path d="m14 10 3-3"/><path d="m14 14 3 3"/><path d="M14.205 4.139a4 4 0 1 1 5.439 5.863"/><path d="M19.637 14a4 4 0 1 1-5.432 5.868"/><path d="M4.367 10a4 4 0 1 1 5.438-5.862"/><path d="M9.795 19.862a4 4 0 1 1-5.429-5.873"/><rect x="10" y="8" width="4" height="8" rx="1"/>',
    layers: '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
    radar: '<path d="M19.07 4.93A10 10 0 0 0 6.99 3.34"/><path d="M4 6h.01"/><path d="M2.29 9.62A10 10 0 1 0 21.31 8.35"/><path d="M16.24 7.76A6 6 0 1 0 8.23 16.67"/><path d="M12 18h.01"/><path d="M17.99 11.66A6 6 0 0 1 15.77 16.67"/><circle cx="12" cy="12" r="2"/><path d="m13.41 10.59 5.66-5.66"/>',
    video: '<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
    thermometer: '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>',
    droplets: '<path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"/><path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/>',
    alerta: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'
  };
  const TOASTURI = {                    // tranzitie de stare a alertei -> toast
    'cazut:confirmat': { icon: 'alerta', text: 'Echipaj SMURD trimis', clasa: 'rosu' },
    'cazut:fals': { icon: 'check', text: 'Alarma falsa inchisa', clasa: '' },
    'cazut:rezolvat': { icon: 'check', text: 'Rezolvat: pacient preluat de SMURD', clasa: 'verde' },
    'densitate:nou': { icon: 'users', text: 'Densitate mare: deschideti culoar', clasa: 'galben' }
  };

  const stariAlerte = {};               // id alerta -> ultima stare vazuta
  let turnuriPornitePrecedent = 0;
  let ultimaLinieJurnal = -1;
  const trend = [];                     // { min, valoare }: densitatea maxima pe zona, o valoare pe minut sim
  let varf = { min: null, valoare: 0 };
  const PERIOADA_POZITII_MS = 2000;     // ms: cat merge un echipaj, pozitia lui pleaca spre aplicatia SMURD cel mult o data la 2 s
  const DISTANTA_CARDURI = 8;          // px intre cardul Echipaj si cardul de alerta de sub el
  let ultimaTrimitereEchipaje = 0;
  const ultimeleValori = {};            // cheie -> ultima valoare scrisa in DOM: scriem doar cand se schimba

  function icon(nume, marime) {
    return '<svg ' + ATRIBUTE_SVG + ' width="' + marime + '" height="' + marime + '">' + ICONURI[nume] + '</svg>';
  }

  function seSchimba(cheie, valoare) {
    if (ultimeleValori[cheie] === valoare) return false;
    ultimeleValori[cheie] = valoare;
    return true;
  }

  function scrieText(id, text) {
    if (seSchimba(id, text)) document.getElementById(id).textContent = text;
  }

  function comutaClasa(el, cheie, clasa, activ) {
    if (seSchimba(cheie, activ)) el.classList.toggle(clasa, activ);
  }

  function card(id, clasa, html) {
    const el = document.createElement('section');
    el.id = id;
    el.className = 'card-ui ' + clasa;
    el.innerHTML = html;
    document.body.appendChild(el);
    return el;
  }

  // ---------- constructie (o singura data)

  function construiesteStatus() {
    card('ui-status', 'pastila-status', '<span class="marca-ui">Festival Guardian</span>' +
      '<span id="ui-ceas" class="cifra mare"></span><span id="ui-temp" class="cifra"></span>' +
      '<span><span class="eticheta-ui">WBGT</span> <span id="ui-wbgt" class="cifra"></span></span>' +
      '<span><span class="eticheta-ui">Acoperire</span> <span id="ui-acoperire" class="cifra"></span></span>' +
      '<span><span id="ui-drone-active" class="cifra"></span> <span class="eticheta-ui">drone</span></span>' +
      '<span id="ui-live" class="punct-live"></span>');
  }

  function randFlota(d) {
    return '<button class="rand-drona" data-id="' + d.id + '">' + icon('drone', 16) +
      '<span class="id-drona">' + d.id + '</span>' +
      '<span class="bara"><span id="ui-bara-' + d.id + '"></span></span>' +
      '<span id="ui-procent-' + d.id + '" class="cifra procent"></span>' +
      '<span id="ui-mod-' + d.id + '" class="mod"></span></button>';
  }

  function construiesteFlota() {
    const el = card('ui-flota', '', '<h2 class="eticheta-ui">Flota</h2>' +
      '<div class="lista-flota">' + Festival.drone.map(randFlota).join('') + '</div>' +
      '<div class="rand-turnuri">' + icon('droplets', 16) + '<span>Turnuri</span><span id="ui-turnuri" class="cifra"></span></div>');
    el.querySelector('.lista-flota').addEventListener('click', function (e) {
      const rand = e.target.closest('.rand-drona');
      if (rand) Harta.urmareste(rand.dataset.id);
    });
    el.appendChild(document.getElementById('monitorizare')); // cardurile pacientilor (dispecerat.js le actualizeaza dupa id)
  }

  function metrica(id, nume) {
    return '<div class="metrica"><span class="eticheta-ui">' + nume + '</span><span id="' + id + '" class="cifra valoare"></span>' +
      '<span id="' + id + '-detaliu" class="detaliu"></span></div>';
  }

  // Jos stanga: cardul Analiza (strangibil) peste jurnal
  function construiesteJosStanga() {
    const el = card('ui-jos-stanga', 'fara-fundal', '<section id="ui-analiza" class="card-ui">' +
      '<button class="antet-analiza" aria-expanded="true" aria-controls="ui-analiza-corp"><span class="eticheta-ui">Analiza</span>' + icon('chevron', 16) + '</button>' +
      '<div id="ui-analiza-corp"><div class="legenda"><span class="detaliu">Scazut</span><span class="rampa"></span><span class="detaliu">Ridicat</span></div>' +
      '<div class="metrici">' + metrica('ui-varf', 'Ora de varf') + metrica('ui-vizitatori', 'Total vizitatori') + '</div>' +
      '<div class="trend"><div class="rand-trend"><span class="eticheta-ui">Trend densitate</span><span id="ui-trend-acum" class="cifra detaliu"></span></div>' +
      '<canvas id="ui-trend" aria-label="Densitatea maxima, ultimele 60 de minute"></canvas></div></div></section>' +
      '<div id="ui-jurnal" class="card-ui"></div>');
    el.querySelector('.antet-analiza').addEventListener('click', function () { strangeAnaliza(!el.querySelector('#ui-analiza').classList.contains('strans')); });
    strangeAnaliza(window.innerHeight < INALTIME_ECRAN_COMPACT);
  }

  function strangeAnaliza(strans) {
    document.getElementById('ui-analiza').classList.toggle('strans', strans);
    document.querySelector('.antet-analiza').setAttribute('aria-expanded', String(!strans));
    if (!strans) deseneazaTrend();
  }

  // Sus dreapta: cardul Echipaj SMURD (stare + buton spre aplicatia echipajului), linkurile Telefon / Raport in antet
  function construiesteEchipaj() {
    const el = card('ui-echipaj', '', '<div class="antet-echipaj"><h2 class="eticheta-ui">Echipaj SMURD</h2></div>' +
      '<div class="lista-echipaj">' + Festival.medici.map(function (m, i) {
        return '<div class="rand-echipaj">' + icon('users', 16) + '<span>' + m.id.replace('Echipaj ', '') + '</span><span id="ui-echipaj-' + i + '" class="mod"></span></div>';
      }).join('') + '</div>' +
      '<a href="echipaj.html" target="_blank" class="buton-echipaj">Deschide aplicatia echipajului</a>');
    const nav = document.querySelector('#antet nav');
    nav.querySelector('a[href="echipaj.html"]').remove(); // e butonul mare de mai sus
    nav.querySelector('a[href="telefon.html"]').remove(); // telefonul apare ca buton abia dupa Confirma (#ui-telefon)
    el.querySelector('.antet-echipaj').appendChild(nav);
    // Linkul spre telefon apare abia dupa Confirma (atunci suna si telefonul); caseta veche "Urmariti pe telefon" nu se mai muta aici
    el.querySelector('.lista-echipaj').insertAdjacentHTML('afterend', '<a id="ui-telefon" href="telefon.html" target="_blank" class="buton-telefon" hidden>' +
      icon('video', 16) + '<span>Transmisie live pe telefon</span></a>');
  }

  // Disponibil in cort, sau in misiune: distanta pana la pacient (ori ultimul raspuns de pe telefonul echipajului, raspunsEchipaj din dispecerat.js)
  function actualizeazaEchipaj() {
    const confirmat = Festival.alerte.some(function (a) { return a.tip === 'cazut' && (a.stare === 'confirmat' || a.stare === 'rezolvat'); });
    if (seSchimba('buton-telefon', confirmat)) document.getElementById('ui-telefon').hidden = !confirmat;
    Festival.medici.forEach(function (m, i) {
      const a = m.tinta, distanta = a && Math.round(Math.hypot(m.x - a.x, m.y - a.y) * Festival.cfg.SCARA);
      scrieText('ui-echipaj-' + i, !a ? (m.intoarcere ? 'Revine la post' : 'Disponibil') : a.stare === 'rezolvat' ? 'Pacient preluat' :
        raspunsEchipaj ? raspunsEchipaj.replace(/^SMURD \d+ /, '') : 'In misiune, ' + distanta + ' m');
    });
  }

  // Seful SMURD vede in echipaj.html toate echipajele: la fiecare schimbare (pleaca / ajunge) trimitem pe canalul echipajului
  // 'echipaje:' + JSON [{ id, stare: liber|drum|intoarcere, x, y, tx, ty, zona }] (m harta, ca in lume.js).
  // La fiecare schimbare de stare si, cat merge cineva, pozitia la cel mult PERIOADA_POZITII_MS: ntfy public are limita zilnica.
  function trimiteEchipaje() {
    if (document.getElementById('start')) return; // inainte de Start nu trimitem nimic
    const lista = Festival.medici.map(function (m) {
      const spre = m.tinta || (m.intoarcere ? m.baza : null);
      return { id: m.id.replace('Echipaj ', ''), stare: m.tinta ? 'drum' : m.intoarcere ? 'intoarcere' : 'liber', x: Math.round(m.x), y: Math.round(m.y),
        tx: spre ? Math.round(spre.x) : null, ty: spre ? Math.round(spre.y) : null, zona: m.tinta ? zonaLanga(m.tinta.x, m.tinta.y) : null };
    });
    const semnatura = JSON.stringify(lista.map(function (e) { return [e.id, e.stare, e.zona]; }));
    const inMers = lista.some(function (e) { return e.stare !== 'liber'; });
    const schimbare = seSchimba('echipaje-trimise', semnatura);
    if (!schimbare && !(inMers && Date.now() - ultimaTrimitereEchipaje >= PERIOADA_POZITII_MS)) return;
    ultimaTrimitereEchipaje = Date.now();
    const mesaj = 'echipaje:' + JSON.stringify({ ora: ora(Festival.timp.min), echipaje: lista });
    if (canalLocal) canalLocal.postMessage(mesaj);
    fetch(SUBIECT_ECHIPAJ, { method: 'POST', body: mesaj }).catch(function () {}); // fara net, demo-ul merge mai departe
  }

  function construiesteComenzi() {
    const vederi = card('ui-vederi', 'segmente-ui', VEDERI_UI.map(function (v) {
      return '<button data-vedere="' + v.cheie + '" title="' + v.nume + '" aria-label="' + v.nume + '">' + icon(v.icon, 16) + '<span>' + v.nume + '</span></button>';
    }).join(''));
    vederi.addEventListener('click', alegeVedere);
    const el = card('ui-comenzi', 'fara-fundal', '');
    const comenziDemo = document.querySelector('#demo .demo-comenzi'); // vitezele, Pauza si Start din dispecerat.js, cu evenimentele lor
    comenziDemo.classList.add('card-ui', 'segmente-ui');
    el.appendChild(comenziDemo);
  }

  // Drona de urmarit: cea aleasa deja daca zboara, altfel prima din aer
  function dronaDeUrmarit() {
    const aleasa = Festival.drone.find(function (d) { return d.id === Festival.camera.dronaId && d.mod !== 'doc'; });
    return (aleasa || Festival.drone.find(function (d) { return d.mod !== 'doc'; }) || Festival.drone[0]).id;
  }

  function alegeVedere(e) {
    const buton = e.target.closest('button');
    if (!buton) return;
    const vedere = buton.dataset.vedere;
    // termic: harta.js citeste Festival.camera.termic la fiecare pas (Harta.comutaStrat ar fi suprascris la pasul urmator)
    if (vedere === 'termic') Festival.camera.termic = !Festival.camera.termic;
    else if (vedere === 'ansamblu') Harta.vedereGenerala();
    else Harta.urmareste(dronaDeUrmarit());
    if (vedere === 'drona') Festival.camera.vedere = 'drona';
    actualizeazaVederi();
  }

  // ---------- actualizare (la fiecare pas)

  function nivel(procent) {
    if (procent < PRAG_ROSU_BATERIE) return 'rosu';
    return procent < PRAG_GALBEN_BATERIE ? 'galben' : 'verde';
  }

  function actualizeazaStatus() {
    const activ = Festival.drone.filter(function (d) { return d.mod !== 'doc'; }).length;
    scrieText('ui-ceas', document.getElementById('ceas').textContent);
    scrieText('ui-temp', Festival.meteo.temp.toFixed(1).replace('.', ',') + ' C');
    scrieText('ui-wbgt', document.getElementById('tel-wbgt').textContent.replace('.', ','));
    scrieText('ui-acoperire', Festival.acoperire + '%');
    scrieText('ui-drone-active', activ + '/' + Festival.drone.length);
    comutaClasa(document.getElementById('ui-live'), 'ui-live', 'pauza', Boolean(Festival.timp.pauza || document.getElementById('start')));
  }

  function actualizeazaFlota() {
    Festival.drone.forEach(function (d) {
      const bara = document.getElementById('ui-bara-' + d.id), latime = d.baterie.toFixed(1) + '%', culoare = nivel(d.baterie);
      if (seSchimba('latime-' + d.id, latime)) bara.style.width = latime;
      if (seSchimba('nivel-' + d.id, culoare)) bara.className = culoare;
      scrieText('ui-procent-' + d.id, Math.round(d.baterie) + '%');
      scrieText('ui-mod-' + d.id, document.getElementById('mod-' + d.id).textContent.split(' · ')[0]);
      comutaClasa(document.querySelector('.rand-drona[data-id="' + d.id + '"]'), 'selectata-' + d.id, 'selectata',
        Festival.camera.dronaId === d.id && Festival.camera.vedere !== 'ansamblu');
    });
    const pornite = Festival.turnuri.filter(function (t) { return t.pornit; }).length;
    scrieText('ui-turnuri', pornite + '/' + Festival.turnuri.length + ' pornite');
    if (pornite > turnuriPornitePrecedent) arataToast('droplets', 'Turnuri de racire pornite: ' + pornite + '/' + Festival.turnuri.length, 'ceata');
    turnuriPornitePrecedent = pornite;
  }

  function actualizeazaJurnal() {
    if (ultimaLinieJurnal === Festival.jurnal.length) return;
    ultimaLinieJurnal = Festival.jurnal.length;
    document.getElementById('ui-jurnal').innerHTML = Festival.jurnal.slice(-LINII_JURNAL_UI).reverse().map(function (linie) {
      const div = document.createElement('div');
      div.textContent = linie;
      return div.outerHTML;
    }).join('');
  }

  function actualizeazaVederi() {
    const cam = Festival.camera;
    document.querySelectorAll('#ui-vederi button').forEach(function (b) {
      comutaClasa(b, 'vedere-' + b.dataset.vedere, 'activ', b.dataset.vedere === 'termic' ? Boolean(cam.termic) : b.dataset.vedere === cam.vedere);
    });
  }

  function ora(minute) {
    const m = Math.floor(minute);
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }

  function zecimala(valoare) {
    return valoare.toFixed(1).replace('.', ',');
  }

  function densitateMaxima() {
    let maxim = 0;
    Festival.zone.forEach(function (rand) { rand.forEach(function (z) { maxim = Math.max(maxim, z.densitate || 0); }); });
    return maxim;
  }

  // O masuratoare pe minut sim; ultimele MINUTE_TREND raman pe grafic
  function noteazaTrend() {
    const minut = Math.floor(Festival.timp.min), valoare = densitateMaxima();
    if (trend.length && trend[trend.length - 1].min === minut) trend[trend.length - 1].valoare = valoare;
    else trend.push({ min: minut, valoare: valoare });
    while (trend.length && trend[0].min <= minut - MINUTE_TREND) trend.shift();
    if (valoare > varf.valoare) varf = { min: minut, valoare: valoare };
  }

  function actualizeazaAnaliza() {
    noteazaTrend();
    const ultima = trend[trend.length - 1];
    scrieText('ui-varf', varf.min === null ? '--:--' : ora(varf.min));
    scrieText('ui-varf-detaliu', zecimala(varf.valoare) + ' oameni/m2');
    scrieText('ui-vizitatori', Math.round(Festival.oameni.length * Festival.cfg.OAMENI_PE_PUNCT).toLocaleString('ro-RO'));
    scrieText('ui-vizitatori-detaliu', 'pe teren acum');
    scrieText('ui-trend-acum', zecimala(ultima.valoare) + ' oameni/m2');
    const strans = document.getElementById('ui-analiza').classList.contains('strans');
    if (seSchimba('trend', strans ? '' : ultima.min + ':' + ultima.valoare + ':' + trend.length)) deseneazaTrend();
  }

  function pregatestePanza(panza) {
    const dpr = window.devicePixelRatio || 1, w = panza.clientWidth, h = panza.clientHeight;
    if (panza.width !== Math.round(w * dpr)) { panza.width = Math.round(w * dpr); panza.height = Math.round(h * dpr); }
    const ctx = panza.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx: ctx, w: w, h: h };
  }

  // Linie simpla: densitatea maxima pe ultimele 60 min sim, cu pragul de strivire punctat
  function deseneazaTrend() {
    const panza = document.getElementById('ui-trend');
    if (!panza || !trend.length) return;
    const p = pregatestePanza(panza), ctx = p.ctx, sus = Math.max(SCARA_MIN_TREND, varf.valoare);
    const x = function (min) { return (min - (trend[trend.length - 1].min - MINUTE_TREND + 1)) / (MINUTE_TREND - 1) * p.w; };
    const y = function (v) { return p.h - 1 - v / sus * (p.h - 2); };
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = CULOARE_PRAG_TREND;
    ctx.beginPath(); ctx.moveTo(0, y(PRAG_STRIVIRE)); ctx.lineTo(p.w, y(PRAG_STRIVIRE)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = CULOARE_LINIE_TREND;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    trend.forEach(function (t, i) { if (i) ctx.lineTo(x(t.min), y(t.valoare)); else ctx.moveTo(x(t.min), y(t.valoare)); });
    ctx.stroke();
  }

  // Un toast pe tip: daca acelasi tip e deja pe ecran, doar ii schimbam textul si ii prelungim viata
  function arataToast(numeIcon, text, clasa) {
    let zona = document.getElementById('ui-toasturi');
    if (!zona) { zona = document.createElement('div'); zona.id = 'ui-toasturi'; zona.setAttribute('role', 'status'); document.body.appendChild(zona); }
    let toast = zona.querySelector('[data-cheie="' + numeIcon + clasa + '"]');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'card-ui toast ' + clasa;
      toast.dataset.cheie = numeIcon + clasa;
      toast.innerHTML = icon(numeIcon, 16) + '<span></span>';
      zona.appendChild(toast);
    }
    toast.querySelector('span').textContent = text;
    clearTimeout(toast.temporizator);
    toast.classList.remove('pleaca');
    toast.temporizator = setTimeout(function () {
      toast.classList.add('pleaca');
      toast.temporizator = setTimeout(function () { toast.remove(); }, DURATA_DISPARITIE);
    }, DURATA_TOAST);
  }

  function verificaAlerte() {
    Festival.alerte.forEach(function (a) {
      if (stariAlerte[a.id] === a.stare) return;
      stariAlerte[a.id] = a.stare;
      const t = TOASTURI[a.tip + ':' + a.stare];
      if (t) arataToast(t.icon, t.text, t.clasa);
    });
  }

  function urmaresteApeluri() {
    new MutationObserver(function () {
      // alerta se aseaza sub cardul Echipaj (nu peste el); harta.css micsoreaza camera ca sa incapa tot
      document.body.style.setProperty('--sus-apel', document.getElementById('ui-echipaj').getBoundingClientRect().bottom + DISTANTA_CARDURI + 'px');
    }).observe(document.body, { childList: true });
  }

  // Flota se opreste deasupra cardurilor din stanga-jos (Analiza deschisa / jurnal), oricat de inalta ar fi cu pacientii
  function potrivesteColoanaStanga() {
    const inaltime = Math.round(document.getElementById('ui-jos-stanga').getBoundingClientRect().height);
    if (seSchimba('jos-stanga', inaltime)) document.body.style.setProperty('--jos-stanga', inaltime + 'px');
  }

  function actualizeazaUi() {
    potrivesteColoanaStanga();
    actualizeazaStatus();
    actualizeazaFlota();
    actualizeazaEchipaj();
    trimiteEchipaje();
    actualizeazaJurnal();
    actualizeazaAnaliza();
    actualizeazaVederi();
    verificaAlerte();
  }

  construiesteStatus();
  construiesteFlota();
  construiesteJosStanga();
  construiesteComenzi();
  construiesteEchipaj();
  urmaresteApeluri();
  actualizeazaUi();
  Harta.onStep(actualizeazaUi);
  // pana la Start bucla nu ruleaza: butoanele de viteza/pauza tot trebuie sa se vada apasate
  document.getElementById('ui-comenzi').addEventListener('click', function () { setTimeout(actualizeazaUi, 0); });
}());
