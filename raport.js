// raport.js: ruleaza simularea completa (seed 42) fara desen, colecteaza metricile zilei
// si randeaza raportul pentru organizator (carduri KPI, grafic linie canvas, tabel incidente, top 3 zone, recomandari).
// Citeste: Festival (cfg, pasi, timp, meteo, harta, oameni, zone, turnuri, drone, alerte, acoperire, acoperireCeata, tScanare).

const INTARZIERE_OPERATOR_MIN = 1;  // minute sim pana la decizia operatorului in simularea fara desen
const PAS_ESANTION_MIN = 5;         // minute sim intre doua puncte din graficul pe ore
const PAS_AXA_ORA_MIN = 30;         // etichete pe axa X din 30 in 30 de minute
const MARGINE_BAR = 12;             // m in jurul barurilor pentru incadrarea pe zone
const MARGINE_GROAPA = 10;          // m in jurul zonei din fata scenei
const BONUS_INCIDENT_CLASAMENT = 15; // greutate in clasamentul zonelor fierbinti pentru un incident confirmat
const GRAFIC_LATIME = 1040;
const GRAFIC_INALTIME = 320;
const GRAFIC_MARGINE = { stanga: 54, dreapta: 54, sus: 24, jos: 40 };
const WBGT_AXA_MIN = 24;
const WBGT_AXA_MAX = 40;
const DENSITATE_AXA_MAX = 8;
const CULOARE_WBGT = '#ff9500';
const CULOARE_DENSITATE = '#007aff';
const CULOARE_PRAG = '#ff3b30';
const CULOARE_GRILA_GRAFIC = '#e5e5ea';
const CULOARE_TEXT_GRAFIC = '#6e6e73';
const FONT_GRAFIC = '12px -apple-system, BlinkMacSystemFont, system-ui, sans-serif';

function formateazaOra(minute) {
  const m = Math.floor(minute);
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}

function formateazaZecimal(valoare) {
  return valoare.toFixed(1).replace('.', ',');
}

function inZonaCuMargine(x, y, d, margine) {
  return x >= d.x - margine && x <= d.x + d.w + margine && y >= d.y - margine && y <= d.y + d.h + margine;
}

function numeZona(x, y) {
  const h = Festival.harta;
  if (inZonaCuMargine(x, y, h.groapa, MARGINE_GROAPA)) return 'Fata scenei';
  if (inZonaCuMargine(x, y, h.barStanga, MARGINE_BAR)) return 'Bar 1 (stanga)';
  if (inZonaCuMargine(x, y, h.barDreapta, MARGINE_BAR)) return 'Bar 2 (dreapta)';
  if (inDreptunghi(x, y, h.umbra)) return 'Zona umbra';
  if (inDreptunghi(x, y, h.cort)) return 'Cort medical';
  if (x < 70) return 'Pajiste stanga';
  if (x > 130) return 'Pajiste dreapta';
  return 'Zona centrala';
}

function simuleazaOperator() {
  Festival.alerte.forEach(function (a) {
    if (a.tip !== 'cazut' || a.stare !== 'verificare') return;
    if (Festival.timp.min - a.tGasit < INTARZIERE_OPERATOR_MIN) return;
    const om = Festival.oameni[a.omId];
    a.stare = om && om.tip === 'fals' ? 'fals' : 'confirmat';
    a.tConfirmat = Festival.timp.min;
  });
}

function citesteVarfuriPas() {
  let densMax = 0;
  let wbgtMax = 0;
  Festival.zone.forEach(function (rand) {
    rand.forEach(function (z) {
      if (z.densitate > densMax) densMax = z.densitate;
      if (z.wbgt > wbgtMax) wbgtMax = z.wbgt;
    });
  });
  return { densMax: densMax, wbgtMax: wbgtMax };
}

function actualizeazaZoneStat(zoneStat, minuteSim) {
  const Z = Festival.cfg.ZONA;
  const rosuInPas = {};
  Festival.zone.forEach(function (rand, r) {
    rand.forEach(function (z, c) {
      const nume = numeZona(c * Z + Z / 2, r * Z + Z / 2);
      if (!zoneStat[nume]) zoneStat[nume] = { nume: nume, scorMax: 0, densMax: 0, wbgtMax: 0, minRosu: 0, incidente: 0, alertaDensitate: false };
      const s = zoneStat[nume];
      if (z.scor > s.scorMax) s.scorMax = z.scor;
      if (z.densitate > s.densMax) s.densMax = z.densitate;
      if (z.wbgt > s.wbgtMax) s.wbgtMax = z.wbgt;
      if (z.culoare === 'rosu') rosuInPas[nume] = true;
    });
  });
  Object.keys(rosuInPas).forEach(function (nume) { zoneStat[nume].minRosu += minuteSim; });
}

function colecteazaPas(stare, minuteSim, pragIncalzire) {
  actualizeazaZoneStat(stare.zoneStat, minuteSim);
  const oameniAcum = Math.round(Festival.oameni.length * Festival.cfg.OAMENI_PE_PUNCT);
  if (oameniAcum > stare.oameniMax) stare.oameniMax = oameniAcum;
  Festival.turnuri.forEach(function (t) {
    if (t.pornit) { stare.minuteCeata += minuteSim; stare.turnuriFolosite.add(t.id); }
  });
  if (stare.pasi >= pragIncalzire) { stare.sumaAcoperire += Festival.acoperire; stare.pasiAcoperire++; }
  if (Festival.timp.min >= stare.urmatorEsantion || Festival.timp.min >= MINUT_FINAL) {
    const varf = citesteVarfuriPas();
    stare.serie.push({ min: Math.round(Festival.timp.min), wbgt: varf.wbgtMax, densitate: varf.densMax });
    stare.urmatorEsantion += PAS_ESANTION_MIN;
  }
}

function ruleazaSimularea() {
  const dt = 1 / PASI_PE_SECUNDA;
  const pragIncalzire = Math.ceil((Festival.tScanare || 15) * PASI_PE_SECUNDA);
  const startVarf = citesteVarfuriPas();
  const stare = {
    pasi: 0, oameniMax: 0, minuteCeata: 0, sumaAcoperire: 0, pasiAcoperire: 0,
    urmatorEsantion: MINUT_START + PAS_ESANTION_MIN,
    zoneStat: {}, turnuriFolosite: new Set(),
    serie: [{ min: MINUT_START, wbgt: startVarf.wbgtMax, densitate: startVarf.densMax }]
  };

  Festival.timp.pauza = false;
  while (Festival.timp.min < MINUT_FINAL) {
    const minuteSim = dt * Festival.timp.viteza / 60;
    Festival.timp.min = Math.min(MINUT_FINAL, Festival.timp.min + minuteSim);
    Festival.pasi.forEach(function (fn) { fn(dt); });
    simuleazaOperator();
    colecteazaPas(stare, minuteSim, pragIncalzire);
    stare.pasi++;
  }

  return {
    pasi: stare.pasi, oameniMax: stare.oameniMax, minuteCeata: stare.minuteCeata,
    nrTurnuriFolosite: stare.turnuriFolosite.size,
    acoperireMedie: stare.pasiAcoperire ? stare.sumaAcoperire / stare.pasiAcoperire : Festival.acoperire,
    zoneStat: stare.zoneStat, serie: stare.serie
  };
}

function medie(valori) {
  if (!valori.length) return null;
  return valori.reduce(function (s, v) { return s + v; }, 0) / valori.length;
}

function calculeazaKpi(date) {
  const alerte = Festival.alerte;
  const reale = alerte.filter(function (a) { return a.stare !== 'fals'; });
  const medicale = reale.filter(function (a) { return a.tip === 'cazut'; });
  const densitate = reale.filter(function (a) { return a.tip === 'densitate'; });
  const falseRespinse = alerte.filter(function (a) { return a.stare === 'fals'; });
  const timpiDetectie = alerte.filter(function (a) { return a.tip === 'cazut' && a.tGasit; })
    .map(function (a) { return a.tGasit - a.tNou; });
  const timpiMedici = medicale.filter(function (a) { return a.tAjuns; })
    .map(function (a) { return a.tAjuns - (a.tConfirmat || a.tGasit || a.tNou); });
  const detectieMedie = medie(timpiDetectie);
  const mediciMediu = medie(timpiMedici);

  return [
    { titlu: 'Oameni maxim', valoare: date.oameniMax.toLocaleString('ro-RO'), detaliu: 'in perimetrul festivalului', stare: '' },
    { titlu: 'Incidente', valoare: String(reale.length), detaliu: medicale.length + ' medical, ' + densitate.length + ' densitate', stare: reale.length ? 'stare-rosu' : 'stare-verde' },
    { titlu: 'Timp mediu detectie', valoare: detectieMedie !== null ? formateazaZecimal(detectieMedie) + ' min' : '-', detaliu: 'alerta pana la drona', stare: 'stare-accent' },
    { titlu: 'Timp mediu medici', valoare: mediciMediu !== null ? formateazaZecimal(mediciMediu) + ' min' : '-', detaliu: 'confirmare pana la pacient', stare: 'stare-verde' },
    { titlu: 'Alarme false respinse', valoare: String(falseRespinse.length), detaliu: 'filtrate de operator SMURD', stare: '' },
    { titlu: 'Minute ceata pornita', valoare: Math.round(date.minuteCeata) + ' min', detaliu: 'cumulat pe ' + date.nrTurnuriFolosite + ' turnuri', stare: 'stare-accent' },
    { titlu: 'Acoperire drone', valoare: Math.round(date.acoperireMedie) + '%', detaliu: Festival.drone.length + ' drone (' + Festival.sectoare.length + ' active + rezerve)', stare: 'stare-verde' }
  ];
}

function afiseazaKpi(date) {
  const html = calculeazaKpi(date).map(function (k) {
    return '<article class="card-kpi"><span class="kpi-titlu">' + k.titlu + '</span>' +
      '<span class="kpi-valoare numar ' + k.stare + '">' + k.valoare + '</span>' +
      '<span class="kpi-detaliu">' + k.detaliu + '</span></article>';
  }).join('');
  document.getElementById('carduri-kpi').innerHTML = html;
}

function pregatesteCanvasGrafic() {
  const canvas = document.getElementById('grafic-linie');
  const dpr = window.devicePixelRatio || 1;
  canvas.width = GRAFIC_LATIME * dpr;
  canvas.height = GRAFIC_INALTIME * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return ctx;
}

function deseneazaGrilaSiAxe(ctx, zona) {
  ctx.font = FONT_GRAFIC;
  ctx.lineWidth = 1;

  for (let i = 0; i <= 4; i++) {
    const fractie = i / 4;
    const y = zona.y0 + zona.h * (1 - fractie);
    const valWbgt = WBGT_AXA_MIN + (WBGT_AXA_MAX - WBGT_AXA_MIN) * fractie;
    const valDens = DENSITATE_AXA_MAX * fractie;

    ctx.strokeStyle = CULOARE_GRILA_GRAFIC;
    ctx.beginPath();
    ctx.moveTo(zona.x0, y);
    ctx.lineTo(zona.x1, y);
    ctx.stroke();

    ctx.fillStyle = CULOARE_WBGT;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(Math.round(valWbgt) + ' C', zona.x0 - 8, y);

    ctx.fillStyle = CULOARE_DENSITATE;
    ctx.textAlign = 'left';
    ctx.fillText(Math.round(valDens) + '/m2', zona.x1 + 8, y);
  }

  for (let min = MINUT_START; min <= MINUT_FINAL; min += PAS_AXA_ORA_MIN) {
    const x = zona.x0 + (min - MINUT_START) / (MINUT_FINAL - MINUT_START) * zona.w;
    if (min % 60 === 0) {
      ctx.strokeStyle = CULOARE_GRILA_GRAFIC;
      ctx.beginPath();
      ctx.moveTo(x, zona.y0);
      ctx.lineTo(x, zona.y1);
      ctx.stroke();
    }
    ctx.fillStyle = CULOARE_TEXT_GRAFIC;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(formateazaOra(min), x, zona.y1 + 10);
  }
}

function deseneazaLinieSerie(ctx, puncte, culoare) {
  ctx.strokeStyle = culoare;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  puncte.forEach(function (p, i) {
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();

  ctx.fillStyle = culoare;
  puncte.forEach(function (p) {
    if (p.min % PAS_AXA_ORA_MIN !== 0) return;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.5, 0, 2 * Math.PI);
    ctx.fill();
  });
}

function deseneazaGrafic(serie) {
  const ctx = pregatesteCanvasGrafic();
  const m = GRAFIC_MARGINE;
  const zona = { x0: m.stanga, y0: m.sus, x1: GRAFIC_LATIME - m.dreapta, y1: GRAFIC_INALTIME - m.jos };
  zona.w = zona.x1 - zona.x0;
  zona.h = zona.y1 - zona.y0;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, GRAFIC_LATIME, GRAFIC_INALTIME);
  deseneazaGrilaSiAxe(ctx, zona);

  const yPrag = zona.y1 - (DENSITATE_FARA_CEATA / DENSITATE_AXA_MAX) * zona.h;
  ctx.save();
  ctx.strokeStyle = CULOARE_PRAG;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(zona.x0, yPrag);
  ctx.lineTo(zona.x1, yPrag);
  ctx.stroke();
  ctx.restore();

  ctx.font = FONT_GRAFIC;
  ctx.fillStyle = CULOARE_PRAG;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText('Prag strivire 3/m2', zona.x1 - 4, yPrag - 4);

  const puncteWbgt = serie.map(function (s) {
    const x = zona.x0 + (s.min - MINUT_START) / (MINUT_FINAL - MINUT_START) * zona.w;
    const y = zona.y1 - Math.max(0, Math.min(1, (s.wbgt - WBGT_AXA_MIN) / (WBGT_AXA_MAX - WBGT_AXA_MIN))) * zona.h;
    return { x: x, y: y, min: s.min };
  });
  const puncteDens = serie.map(function (s) {
    const x = zona.x0 + (s.min - MINUT_START) / (MINUT_FINAL - MINUT_START) * zona.w;
    const y = zona.y1 - Math.max(0, Math.min(1, s.densitate / DENSITATE_AXA_MAX)) * zona.h;
    return { x: x, y: y, min: s.min };
  });

  deseneazaLinieSerie(ctx, puncteWbgt, CULOARE_WBGT);
  deseneazaLinieSerie(ctx, puncteDens, CULOARE_DENSITATE);
}

function decizieText(a) {
  if (a.stare === 'fals') return { text: 'Alarma falsa', clasa: 'fals' };
  if (a.tip === 'densitate') return { text: 'Culoar deschis', clasa: 'culoar' };
  if (a.stare === 'rezolvat') return { text: 'Confirmat · SMURD', clasa: 'rezolvat' };
  return { text: 'Confirmat', clasa: 'confirmat' };
}

function timpRezolvareText(a) {
  if (a.stare === 'fals') return Math.max(1, Math.round((a.tConfirmat || a.tGasit || a.tNou) - a.tNou)) + ' min (verificare)';
  if (a.tAjuns) return Math.max(1, Math.round(a.tAjuns - a.tNou)) + ' min';
  return 'In curs';
}

function afiseazaIncidente() {
  const corp = document.getElementById('corp-incidente');
  if (!Festival.alerte.length) {
    corp.innerHTML = '<tr><td colspan="6" class="eticheta">Niciun incident inregistrat in intervalul simulat.</td></tr>';
    return;
  }
  corp.innerHTML = Festival.alerte.map(function (a) {
    const dec = decizieText(a);
    const tip = a.tip === 'cazut' ? 'Persoana cazuta' : 'Densitate critica';
    return '<tr><td class="numar">' + formateazaOra(a.tNou) + '</td>' +
      '<td>' + numeZona(a.x, a.y) + '</td>' +
      '<td>' + tip + '</td>' +
      '<td class="numar">' + (a.dronaId || '-') + '</td>' +
      '<td><span class="pastila-stare ' + dec.clasa + '">' + dec.text + '</span></td>' +
      '<td class="numar">' + timpRezolvareText(a) + '</td></tr>';
  }).join('');
}

function clasamentZone(date) {
  Festival.alerte.forEach(function (a) {
    if (a.stare === 'fals') return;
    const nume = numeZona(a.x, a.y);
    if (!date.zoneStat[nume]) return;
    date.zoneStat[nume].incidente++;
    if (a.tip === 'densitate') date.zoneStat[nume].alertaDensitate = true;
  });
  return Object.keys(date.zoneStat).map(function (k) { return date.zoneStat[k]; }).sort(function (a, b) {
    const prioA = (a.minRosu > 0 ? 100 : 0) + a.scorMax + a.incidente * BONUS_INCIDENT_CLASAMENT;
    const prioB = (b.minRosu > 0 ? 100 : 0) + b.scorMax + b.incidente * BONUS_INCIDENT_CLASAMENT;
    return prioB - prioA;
  }).slice(0, 3);
}

function afiseazaTopZone(top) {
  const html = top.map(function (z, i) {
    const extra = z.incidente ? ' · ' + z.incidente + (z.incidente === 1 ? ' incident' : ' incidente') : '';
    const detalii = 'WBGT max ' + formateazaZecimal(z.wbgtMax) + ' C · Varf ' + formateazaZecimal(z.densMax) + '/m2 · ' + Math.round(z.minRosu) + ' min rosu' + extra;
    return '<li class="element-zona">' +
      '<span class="rang-zona rang-' + (i + 1) + '">' + (i + 1) + '</span>' +
      '<div class="detalii-zona"><div class="nume-zona">' + z.nume + '</div>' +
      '<div class="metrici-zona numar">' + detalii + '</div></div>' +
      '<div class="scor-zona"><div class="valoare numar">' + Math.round(z.scorMax) + '</div>' +
      '<div class="sub">risc max</div></div></li>';
  }).join('');
  document.getElementById('lista-zone').innerHTML = html;
}

function recomandaPentruZona(z) {
  if (z.alertaDensitate) {
    return {
      titlu: 'Deschide culoar permanent si bariere de compartimentare in ' + z.nume,
      motiv: 'Densitatea a atins ' + formateazaZecimal(z.densMax) + ' oameni/m2 (peste pragul de strivire de 3/m2).',
      prioritate: 'prioritate-rosu'
    };
  }
  if (z.nume.indexOf('Bar 1') === 0) {
    return {
      titlu: 'Adauga 2 puncte de apa si o copertina de umbra langa Bar 1',
      motiv: 'Zona a stat ' + Math.round(z.minRosu) + ' min in rosu (risc maxim ' + Math.round(z.scorMax) + ', WBGT ' + formateazaZecimal(z.wbgtMax) + ' C).',
      prioritate: 'prioritate-rosu'
    };
  }
  if (z.incidente > 0) {
    return {
      titlu: 'Adauga 2 puncte de apa si un echipaj SMURD mobil langa ' + z.nume,
      motiv: 'S-a confirmat un incident medical la WBGT ' + formateazaZecimal(z.wbgtMax) + ' C in plin soare.',
      prioritate: 'prioritate-galben'
    };
  }
  return {
    titlu: 'Suplimenteaza umbra si hidratarea in ' + z.nume,
    motiv: 'Risc termic ridicat (' + Math.round(z.scorMax) + '), cu WBGT maxim ' + formateazaZecimal(z.wbgtMax) + ' C.',
    prioritate: 'prioritate-galben'
  };
}

function afiseazaRecomandari(top, date) {
  const lista = top.map(recomandaPentruZona);
  lista.push({
    titlu: 'Extinde acoperirea turnurilor de ceata pe zonele expuse la soare',
    motiv: 'Turnurile au functionat ' + Math.round(date.minuteCeata) + ' min cumulat si acopera ' + Festival.acoperireCeata + '% din multime (raza ~30 m / turn).',
    prioritate: ''
  });
  document.getElementById('lista-recomandari').innerHTML = lista.map(function (r) {
    return '<li class="element-recomandare ' + r.prioritate + '">' +
      '<div class="titlu-recomandare">' + r.titlu + '</div>' +
      '<div class="motiv-recomandare">' + r.motiv + '</div></li>';
  }).join('');
}

function initializeazaRaport() {
  const date = ruleazaSimularea();
  const top = clasamentZone(date);
  afiseazaKpi(date);
  deseneazaGrafic(date.serie);
  afiseazaIncidente();
  afiseazaTopZone(top);
  afiseazaRecomandari(top, date);
  document.getElementById('meta-simulare').textContent = 'Seed ' + Festival.cfg.SEED + ' · ' + date.pasi + ' pasi · 12:00 - 15:00';
  document.getElementById('buton-print').addEventListener('click', function () { window.print(); });
}

initializeazaRaport();
