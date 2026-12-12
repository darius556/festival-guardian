// scena3d.js: festivalul in 3D low-poly (fill-extrusion, paleta grafit) peste harta din harta.js: scena principala cu truss,
// perete LED, aripi cu ecrane si line array, scenele B/C, turn FOH, bariera, baruri cu acoperis, cort medical cu cruce,
// copertine, roata panoramica, poarta, gard si copaci. Citeste: Festival.harta, AMENAJARE + Harta (harta.js), copaci + ROATA (decor.js).
// Scrie: doar surse/straturi MapLibre 'scena3d-*'; ascunde volumele simple din harta.js pe care le inlocuieste. Spec: docs/ui-spec.md sect. 11.

(function () {
  'use strict';

  const CULORI_3D = {                   // paleta grafit (spec 2), doar ecranele si crucea au culoare
    podea: '#2A2E34', truss: '#4A505A', acoperis: '#3A4049', boxe: '#1C1F24', cladire: '#2E333A', gard: '#3A3F46',
    copac: '#1F2E24', copac2: '#243528', trunchi: '#2B2622', roata: '#4A505A', cabina: '#3A4049', cruce: '#FF453A'
  };
  const CULORI_LED = ['#7B3CFF', '#E0389A', '#2F6BFF']; // mov -> magenta -> albastru, in bucla
  const PERIOADA_LED = 12000;           // ms pentru o bucla completa de culori
  const PAS_LED = 100;                  // ms intre doua actualizari de culoare
  const ZOOM_DETALII = [15, 16];        // sub 15 doar volume mari; intre 15 si 16 detaliile apar treptat; peste 16 complet
  const OPACITATE_3D = 0.95;
  const FILTRU_CLADIRI_PASTRATE = ['any', ['has', 'turn'], ['==', ['get', 'medical'], 1], ['<', ['get', 'inaltime'], 2]]; // turnuri, cort, docuri
  const LUMINA_SEARA = { anchor: 'viewport', color: '#C9D2FF', intensity: 0.4, position: [1.5, 200, 35] };
  const CER_SEARA = { 'sky-color': '#0B0D10', 'horizon-color': '#1A1F2E', 'fog-color': '#0F1218', 'fog-ground-blend': 0.6, 'horizon-fog-blend': 0.6, 'sky-horizon-blend': 0.5 };

  // Scena principala, in m reali (inaltimi) si m reali fata de centrul ei (CENTRU_SCENA, in m harta)
  const SCENA_PRINCIPALA = {
    podea: { lat: 72, adanc: 30, inaltime: 3 },
    truss: { lat: 60, adanc: 26, latura: 1, inaltime: 18, grosimeGrinda: 0.8 },
    led: { lat: 24, gros: 1, baza: 4, varf: 14, spate: -11 },           // spate: m reali fata de centru, spre fundul scenei
    aripi: { lat: 8, gros: 0.6, baza: 5, varf: 11, departare: 40 },
    lineArray: { latura: 1.2, baza: 6, varf: 12, departare: 30, fata: 13.5 },
    containere: { lat: 8, adanc: 5, inaltime: 2.6, departare: [26, 40] }
  };
  const SCENA_MICA = { podea: { lat: 30, adanc: 16, inaltime: 1.8 }, led: { lat: 12, gros: 0.8, baza: 3 }, latura: 0.8, grinda: 0.6 };
  const ORIENTARE_SCENE = { scenaB: Math.PI / 2, scenaC: 0 }; // rad: fata scenei spre public (0 = spre +y harta)
  const FOH = { departare: 30, latura: 5, inaltime: 6, acoperis: 6.5, grosAcoperis: 0.4 }; // m reali, in spatele gropii
  const BARIERA = { gros: 0.4, inaltime: 1.2, departare: 1.5 };        // m reali, in fata scenei
  const BAR = { tejghea: 1.1, stalp: 0.5, acoperis: 3.6, grosAcoperis: 0.4, streasina: 1.5, margine: 3 };
  const CRUCE = { lung: 8, gros: 2.4, gros3d: 0.15 };                  // m reali, pe acoperisul cortului medical (5 m)
  const INALTIME_CORT_MEDICAL = 5;
  const COPERTINA = { coloane: 3, randuri: 2, spatiu: 2, inaltime: 3.4, gros: 0.3, stalp: 0.4 };
  const ROATA_3D = { segmente: 24, cabine: 12, grosime: 0.8, lungimeSegment: 2.6, cabina: 2.2, picioare: 8, departarePicior: 1.5, deasupraSolului: 3 };
  const POARTA = { stalp: 3, inaltime: 7, grinda: 1.5, latime: 26 };  // m reali
  const TARABA = { numar: 6, lat: 18, adanc: 10, inaltime: 2.8, acoperis: 3.5, streasina: 1 };
  const GARD = { gros: 0.3, inaltime: 2 };
  const COPAC = { trunchi: 0.8, inaltimeTrunchi: 2.2, coroana: 5, coroana2: 2.5, raza2: 0.6, laturi: 6 };
  const MISCARE_REDUSA_3D = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  let scaraHarta = 3;                   // m reali / m harta, citit din Festival.cfg la pornire

  // ---------- geometrie: cutii rotite si poligoane regulate (dimensiuni in m reali, centre in m harta)

  function volum(inel, baza, varf, culoare, strat) {
    return { type: 'Feature', properties: { baza: baza, varf: varf, culoare: culoare, strat: strat }, geometry: { type: 'Polygon', coordinates: [inel] } };
  }

  function cutie(cx, cy, lat, adanc, baza, varf, culoare, strat, unghi) {
    const u = unghi || 0, c = Math.cos(u), s = Math.sin(u);
    const colturi = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(function (k) {
      const lx = k[0] * lat / 2, ly = k[1] * adanc / 2;
      return Harta.metriInLngLat(cx + (lx * c - ly * s) / scaraHarta, cy + (lx * s + ly * c) / scaraHarta);
    });
    return volum(colturi, baza, varf, culoare, strat);
  }

  function poligonRegulat(cx, cy, raza, laturi, baza, varf, culoare, strat) {
    const inel = [];
    for (let i = 0; i <= laturi; i++) {
      const u = i / laturi * 2 * Math.PI;
      inel.push(Harta.metriInLngLat(cx + raza * Math.cos(u) / scaraHarta, cy + raza * Math.sin(u) / scaraHarta));
    }
    return volum(inel, baza, varf, culoare, strat);
  }

  // Punct local (m reali, fata scenei spre +y local) -> m harta, rotit cu unghi in jurul centrului
  function local(cx, cy, lx, ly, unghi) {
    const c = Math.cos(unghi), s = Math.sin(unghi);
    return [cx + (lx * c - ly * s) / scaraHarta, cy + (lx * s + ly * c) / scaraHarta];
  }

  function zonaAmenajare(id) {
    return AMENAJARE.find(function (a) { return a.id === id; });
  }

  // ---------- scene

  function truss(cx, cy, lat, adanc, latura, inaltime, grinda, unghi) {
    const lista = [];
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (k) {
      const p = local(cx, cy, k[0] * lat / 2, k[1] * adanc / 2, unghi);
      lista.push(cutie(p[0], p[1], latura, latura, 0, inaltime, CULORI_3D.truss, 'detaliu', unghi));
    });
    [-1, 1].forEach(function (k) {
      const fataSpate = local(cx, cy, 0, k * adanc / 2, unghi), laturi = local(cx, cy, k * lat / 2, 0, unghi);
      lista.push(cutie(fataSpate[0], fataSpate[1], lat, grinda, inaltime - grinda, inaltime, CULORI_3D.truss, 'detaliu', unghi));
      lista.push(cutie(laturi[0], laturi[1], grinda, adanc, inaltime - grinda, inaltime, CULORI_3D.truss, 'detaliu', unghi));
    });
    return lista;
  }

  function scenaPrincipala() {
    const z = Festival.harta.scena, sp = SCENA_PRINCIPALA, cx = z.x + z.w / 2, cy = z.y + z.h / 2;
    const lista = [cutie(cx, cy, sp.podea.lat, sp.podea.adanc, 0, sp.podea.inaltime, CULORI_3D.podea, 'mare')];
    lista.push.apply(lista, truss(cx, cy, sp.truss.lat, sp.truss.adanc, sp.truss.latura, sp.truss.inaltime, sp.truss.grosimeGrinda, 0));
    lista.push(cutie(cx, cy + sp.led.spate / scaraHarta, sp.led.lat, sp.led.gros, sp.led.baza, sp.led.varf, CULORI_LED[0], 'ecran'));
    [-1, 1].forEach(function (k) {
      lista.push(cutie(cx + k * sp.aripi.departare / scaraHarta, cy, sp.aripi.lat, sp.aripi.gros, sp.aripi.baza, sp.aripi.varf, CULORI_LED[0], 'ecran'));
      lista.push(cutie(cx + k * sp.lineArray.departare / scaraHarta, cy + sp.lineArray.fata / scaraHarta, sp.lineArray.latura, sp.lineArray.latura,
        sp.lineArray.baza, sp.lineArray.varf, CULORI_3D.boxe, 'detaliu'));
      sp.containere.departare.forEach(function (d) {
        lista.push(cutie(cx + k * (sp.podea.lat / 2 + d) / scaraHarta, cy, sp.containere.lat, sp.containere.adanc, 0, sp.containere.inaltime, CULORI_3D.cladire, 'mare'));
      });
    });
    return lista;
  }

  function scenaMica(z) {
    const sm = SCENA_MICA, u = ORIENTARE_SCENE[z.id], cx = z.x + z.w / 2, cy = z.y + z.h / 2;
    const led = local(cx, cy, 0, -sm.podea.adanc / 2 + sm.led.gros, u);
    const lista = [cutie(cx, cy, sm.podea.lat, sm.podea.adanc, 0, sm.podea.inaltime, CULORI_3D.podea, 'mare', u),
      cutie(led[0], led[1], sm.led.lat, sm.led.gros, sm.led.baza, z.inaltime - 1, CULORI_LED[0], 'ecran', u)];
    return lista.concat(truss(cx, cy, sm.podea.lat - 2, sm.podea.adanc - 2, sm.latura, z.inaltime, sm.grinda, u));
  }

  function fohSiBariera() {
    const g = Festival.harta.groapa, cx = g.x + g.w / 2, fohY = g.y + g.h + FOH.departare / scaraHarta;
    return [
      cutie(cx, fohY, FOH.latura, FOH.latura, 0, FOH.inaltime, CULORI_3D.cladire, 'mare'),
      cutie(cx, fohY, FOH.latura + 1, FOH.latura + 1, FOH.acoperis - FOH.grosAcoperis, FOH.acoperis, CULORI_3D.acoperis, 'detaliu'),
      cutie(cx, g.y + BARIERA.departare / scaraHarta, g.w * scaraHarta, BARIERA.gros, 0, BARIERA.inaltime, CULORI_3D.gard, 'detaliu')
    ];
  }

  // ---------- baruri, cort, copertine, food court

  function barCuAcoperis(b) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, lat = b.w * scaraHarta, adanc = b.h * scaraHarta;
    const lista = [cutie(cx, cy, lat - BAR.margine, adanc - BAR.margine, 0, BAR.tejghea, CULORI_3D.cladire, 'mare'),
      cutie(cx, cy, lat + BAR.streasina, adanc + BAR.streasina, BAR.acoperis, BAR.acoperis + BAR.grosAcoperis, CULORI_3D.acoperis, 'mare')];
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (k) {
      lista.push(cutie(cx + k[0] * lat / 2 / scaraHarta, cy + k[1] * adanc / 2 / scaraHarta, BAR.stalp, BAR.stalp, 0, BAR.acoperis, CULORI_3D.truss, 'detaliu'));
    });
    return lista;
  }

  function cruceMedicala() {
    const c = Festival.harta.cort, cx = c.x + c.w / 2, cy = c.y + c.h / 2, varf = INALTIME_CORT_MEDICAL + CRUCE.gros3d;
    return [cutie(cx, cy, CRUCE.lung, CRUCE.gros, INALTIME_CORT_MEDICAL, varf, CULORI_3D.cruce, 'mare'),
      cutie(cx, cy, CRUCE.gros, CRUCE.lung, INALTIME_CORT_MEDICAL, varf, CULORI_3D.cruce, 'mare')];
  }

  function copertine() {
    const u = Festival.harta.umbra, k = COPERTINA, lista = [];
    const lat = u.w * scaraHarta / k.coloane - k.spatiu, adanc = u.h * scaraHarta / k.randuri - k.spatiu;
    for (let r = 0; r < k.randuri; r++) {
      for (let c = 0; c < k.coloane; c++) {
        const cx = u.x + (c + 0.5) * u.w / k.coloane, cy = u.y + (r + 0.5) * u.h / k.randuri;
        lista.push(cutie(cx, cy, lat, adanc, k.inaltime, k.inaltime + k.gros, CULORI_3D.acoperis, 'detaliu'));
        lista.push(cutie(cx, cy, k.stalp, k.stalp, 0, k.inaltime, CULORI_3D.truss, 'detaliu'));
      }
    }
    return lista;
  }

  function foodCourt() {
    const z = zonaAmenajare('mancare'), t = TARABA, lista = [];
    for (let i = 0; i < t.numar; i++) {
      const cx = z.x + (i + 0.5) * z.w / t.numar, cy = z.y + z.h / 2;
      lista.push(cutie(cx, cy, t.lat, t.adanc, 0, t.inaltime, CULORI_3D.cladire, 'mare'));
      lista.push(cutie(cx, cy, t.lat + t.streasina, t.adanc + t.streasina, t.inaltime, t.acoperis, CULORI_3D.acoperis, 'mare'));
    }
    return lista;
  }

  // ---------- roata, poarta, gard, copaci

  // Roata e verticala (planul ei e de-a lungul axei x): fiecare segment de janta e o cutie mica la inaltimea lui
  function roataPanoramica() {
    const r = ROATA_3D, raza = ROATA.r * scaraHarta, centru = raza + r.deasupraSolului, lista = [];
    for (let i = 0; i < r.segmente; i++) {
      const u = i / r.segmente * 2 * Math.PI, h = centru + raza * Math.sin(u);
      lista.push(cutie(ROATA.x + raza * Math.cos(u) / scaraHarta, ROATA.y, r.lungimeSegment, r.grosime, h - r.lungimeSegment / 2, h + r.lungimeSegment / 2, CULORI_3D.roata, 'mare'));
      if (i % (r.segmente / r.cabine) === 0) {
        lista.push(cutie(ROATA.x + raza * Math.cos(u) / scaraHarta, ROATA.y, r.cabina, r.cabina, h - r.cabina - r.grosime, h - r.grosime, CULORI_3D.cabina, 'detaliu'));
      }
    }
    for (let k = 0; k < r.picioare; k++) {
      const f = k / r.picioare, h0 = f * centru, h1 = (k + 1) / r.picioare * centru, dx = raza / 2 * (1 - f) / scaraHarta;
      [-1, 1].forEach(function (s) {
        [-1, 1].forEach(function (p) { lista.push(cutie(ROATA.x + s * dx, ROATA.y + p * r.departarePicior / scaraHarta, r.grosime, r.grosime, h0, h1, CULORI_3D.roata, 'mare')); });
      });
    }
    return lista;
  }

  function poarta() {
    const z = zonaAmenajare('intrare'), p = POARTA, cx = z.x + z.w / 2, cy = z.y + z.h / 2;
    const lista = [cutie(cx, cy, p.latime, p.stalp, p.inaltime - p.grinda, p.inaltime, CULORI_3D.truss, 'mare')];
    [-1, 1].forEach(function (k) { lista.push(cutie(cx + k * (p.latime - p.stalp) / 2 / scaraHarta, cy, p.stalp, p.stalp, 0, p.inaltime, CULORI_3D.cladire, 'mare')); });
    return lista;
  }

  // Gard pe perimetru, cu o deschidere in dreptul portii
  function gard() {
    const W = Festival.cfg.W, H = Festival.cfg.H, z = zonaAmenajare('intrare');
    const laturi = [[0, 0, W, 0], [0, 0, 0, H], [W, 0, W, H], [0, H, z.x, H], [z.x + z.w, H, W, H]];
    return laturi.map(function (l) {
      const lungime = Math.hypot(l[2] - l[0], l[3] - l[1]) * scaraHarta, orizontal = l[1] === l[3];
      return cutie((l[0] + l[2]) / 2, (l[1] + l[3]) / 2, orizontal ? lungime : GARD.gros, orizontal ? GARD.gros : lungime, 0, GARD.inaltime, CULORI_3D.gard, 'mare');
    });
  }

  function copaciLowPoly() {
    const k = COPAC, lista = [];
    copaci.forEach(function (c, i) {
      const raza = c.r * scaraHarta, varf1 = k.inaltimeTrunchi + k.coroana * c.r / RAZA_COPAC, culoare = i % 2 ? CULORI_3D.copac : CULORI_3D.copac2;
      lista.push(cutie(c.x, c.y, k.trunchi, k.trunchi, 0, k.inaltimeTrunchi, CULORI_3D.trunchi, 'detaliu'));
      lista.push(poligonRegulat(c.x, c.y, raza, k.laturi, k.inaltimeTrunchi, varf1, culoare, 'mare'));
      lista.push(poligonRegulat(c.x, c.y, raza * k.raza2, k.laturi, varf1, varf1 + k.coroana2, culoare, 'detaliu'));
    });
    return lista;
  }

  // ---------- straturi MapLibre

  function toateVolumele() {
    const h = Festival.harta;
    return [].concat(scenaPrincipala(), scenaMica(zonaAmenajare('scenaB')), scenaMica(zonaAmenajare('scenaC')), fohSiBariera(), barCuAcoperis(h.barStanga),
      barCuAcoperis(h.barDreapta), cruceMedicala(), copertine(), foodCourt(), roataPanoramica(), poarta(), gard(), copaciLowPoly());
  }

  function stratVolume(map, id, strat, opacitate) {
    map.addLayer({ id: id, type: 'fill-extrusion', source: 'scena3d', filter: ['==', ['get', 'strat'], strat], paint: {
      'fill-extrusion-color': ['get', 'culoare'], 'fill-extrusion-base': ['get', 'baza'], 'fill-extrusion-height': ['get', 'varf'],
      'fill-extrusion-opacity': opacitate } });
  }

  function aplicaSeara(map) {
    map.setLight(LUMINA_SEARA);
    if (typeof map.setSky === 'function') map.setSky(CER_SEARA);
  }

  function culoareIntre(a, b, f) {
    const ca = parseInt(a.slice(1), 16), cb = parseInt(b.slice(1), 16);
    const canal = function (deplasare) { return Math.round(((ca >> deplasare) & 255) * (1 - f) + ((cb >> deplasare) & 255) * f); };
    return 'rgb(' + canal(16) + ',' + canal(8) + ',' + canal(0) + ')';
  }

  // Peretele LED trece lent mov -> magenta -> albastru -> mov
  function animaLed(map) {
    setInterval(function () {
      const t = (Date.now() % PERIOADA_LED) / PERIOADA_LED * CULORI_LED.length, i = Math.floor(t);
      map.setPaintProperty('scena3d-ecrane', 'fill-extrusion-color', culoareIntre(CULORI_LED[i], CULORI_LED[(i + 1) % CULORI_LED.length], t - i));
    }, PAS_LED);
  }

  function construiesteScena() {
    const map = Harta.map;
    scaraHarta = Festival.cfg.SCARA;
    map.setLayoutProperty('copaci', 'visibility', 'none');       // copacii si zonele simple din harta.js sunt inlocuite aici
    map.setFilter('cladiri', FILTRU_CLADIRI_PASTRATE);             // scena si barurile simple la fel
    map.addSource('scena3d', { type: 'geojson', data: { type: 'FeatureCollection', features: toateVolumele() } });
    stratVolume(map, 'scena3d-mari', 'mare', OPACITATE_3D);
    stratVolume(map, 'scena3d-detalii', 'detaliu', ['interpolate', ['linear'], ['zoom'], ZOOM_DETALII[0], 0, ZOOM_DETALII[1], OPACITATE_3D]);
    stratVolume(map, 'scena3d-ecrane', 'ecran', 1);
    aplicaSeara(map);
    if (!MISCARE_REDUSA_3D) animaLed(map);
  }

  if (Harta.map) construiesteScena();
  else Harta.harta.once('load', construiesteScena);   // harta.js isi pune straturile tot la 'load', inainte de noi
}());
