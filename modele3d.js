// modele3d.js: modele low-poly 3D din fill-extrusion (fara three.js) pentru drone si ambulante pe harta MapLibre.
// Citeste: Festival (cfg, drone, medici), Harta (map, onStep, metriInLngLat).
// Scrie: surse si straturi MapLibre (modele-drone, umbre-modele-drone, modele-ambulanta); sub zoom 16 raman doar markerele 2D.

(function () {
  'use strict';

  const ZOOM_PRAG_3D = 16;              // sub acest zoom raman doar markerele 2D, peste el apar modelele 3D
  const DURATA_FADE_MS = 300;           // ms: tranzitia de opacitate intre markere 2D si modele 3D
  const PAS_SIM_MS = 100;               // ms: durata unui pas de simulare (10 pasi/s) pentru interpolare lina
  const PERIOADA_FAR_MS = 250;          // ms: alternanta rosu/albastru a dronei in mod far
  const PRAG_MISCARE = 0.02;            // m harta: deplasare minima pentru actualizarea directiei
  const FACTOR_ROTATIE = 0.35;          // 0..1: cat de lin se intoarce drona spre noua directie
  const UNGHI_NORD = -Math.PI / 2;      // rad: directie implicita spre nord (spre scena)
  const OPACITATE_MODEL = 0.96;         // opacitatea modelelor 3D peste pragul de zoom
  const OPACITATE_UMBRA = 0.32;         // opacitatea umbrei 3D pe sol sub drone
  const OPACITATE_UMBRA_2D = 0.35;      // opacitatea stratului 2D umbre-drone sub zoom 16

  // Dimensiuni drona (metri reali)
  const DRONA_CORP = 1.2;               // m: latura corpului central
  const DRONA_BRAT = 2.5;               // m: lungimea fiecarui brat din centru pana la rotor
  const DRONA_LATIME_BRAT = 0.24;       // m: latimea unui brat
  const DRONA_RAZA_ELICE = 0.6;         // m: raza discului de elice
  const DRONA_INALTIME = 0.3;           // m: inaltimea totala a modelului dronei
  const DRONA_BAZA_BRAT = 0.06;         // m: offset vertical al bratelor (evita z-fighting)
  const DRONA_VARF_BRAT = 0.22;         // m: varful bratelor in interiorul inaltimii de 0.3 m
  const DRONA_BAZA_ELICE = 0.22;        // m: baza discurilor de elice
  const DRONA_ALT_DOC = 1.2;            // m: inaltimea docului cand drona e parcata pe el
  const DRONA_UNGHI_BRAT = Math.PI / 4; // rad (45 grade): bratele in X fata de directie
  const NR_BRATE = 4;                   // quadcopter: 4 brate + 4 elice
  const SEGMENTE_ELICE = 10;            // laturi pentru discurile low-poly de elice
  const SEGMENTE_UMBRA = 12;            // laturi pentru umbra de pe sol
  const RAZA_UMBRA_DRONA = 2.4;         // m reali: raza umbrei pe sol sub drona

  // Dimensiuni ambulanta (metri reali)
  const AMB_LATIME = 2.2;               // m: latimea caroseriei
  const AMB_LUNGIME = 5.0;              // m: lungimea caroseriei
  const AMB_INALTIME = 2.4;             // m: inaltimea cutiei ambulantei
  const AMB_CRUCE_LUNG = 1.4;           // m: lungimea bratelor crucii rosii de pe acoperis
  const AMB_CRUCE_GROS = 0.42;          // m: grosimea bratelor crucii rosii
  const AMB_CRUCE_INALTIME = 0.06;      // m: relief mic peste acoperis (evita z-fighting)

  // Culori (paleta din docs/ui-spec.md)
  const CUL_DRONA = '#0A84FF';          // corp si brate drona
  const CUL_ELICE = '#F5F5F7';          // discuri elice
  const CUL_FAR_ROSU = '#FF453A';       // far rosu si cruce rosie ambulanta
  const CUL_AMB_CORP = '#F5F5F7';       // caroserie alba ambulanta
  const CUL_UMBRA = '#000000';          // umbra pe sol

  // Surse si straturi MapLibre
  const SURSA_DRONE = 'modele-drone';
  const SURSA_UMBRE = 'umbre-modele-drone';
  const SURSA_AMBULANTA = 'modele-ambulanta';
  const STRAT_UMBRE_2D = 'umbre-drone';
  const STRAT_TRASEE = 'trasee';
  const CLASA_MOD_3D = 'mod-3d';
  const MISCARE_REDUSA = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const pozitieDrona = {};              // id -> { x, y, unghi }
  const stareMedici = {};               // id -> { x0, y0, x1, y1, vx, vy, unghi, tPas }
  let initializat = false;
  let este3D = false;
  let idAnimatie = 0;

  // ---------- geometrie low-poly in metri reali

  function colectie(elemente) {
    return { type: 'FeatureCollection', features: elemente };
  }

  function poligon(coordonate, proprietati) {
    return { type: 'Feature', properties: proprietati || {}, geometry: { type: 'Polygon', coordinates: coordonate } };
  }

  function punctRotit(cx, cy, unghi, lx, ly) {
    const s = Festival.cfg.SCARA;
    const c = Math.cos(unghi);
    const sn = Math.sin(unghi);
    return Harta.metriInLngLat(cx + (lx * c - ly * sn) / s, cy + (lx * sn + ly * c) / s);
  }

  function dreptunghiRotit(cx, cy, unghi, x0, x1, y0, y1) {
    const p1 = punctRotit(cx, cy, unghi, x0, y0);
    const p2 = punctRotit(cx, cy, unghi, x1, y0);
    const p3 = punctRotit(cx, cy, unghi, x1, y1);
    const p4 = punctRotit(cx, cy, unghi, x0, y1);
    return [[p1, p2, p3, p4, p1]];
  }

  function discGeo(cx, cy, razaReala, segmente) {
    const r = razaReala / Festival.cfg.SCARA;
    const inel = [];
    for (let i = 0; i < segmente; i++) {
      const u = i / segmente * 2 * Math.PI;
      inel.push(Harta.metriInLngLat(cx + r * Math.cos(u), cy + r * Math.sin(u)));
    }
    inel.push(inel[0]);
    return [inel];
  }

  function cruceRotita(cx, cy, unghi, l, w) {
    const varfuri = [
      [-l, -w], [-w, -w], [-w, -l], [w, -l], [w, -w], [l, -w],
      [l, w], [w, w], [w, l], [-w, l], [-w, w], [-l, w]
    ];
    const inel = varfuri.map(function (v) { return punctRotit(cx, cy, unghi, v[0], v[1]); });
    inel.push(inel[0]);
    return [inel];
  }

  // ---------- modele 3D: drone si umbre

  function directieDrona(d) {
    const p = pozitieDrona[d.id];
    if (!p) {
      pozitieDrona[d.id] = { x: d.x, y: d.y, unghi: UNGHI_NORD };
      return UNGHI_NORD;
    }
    const dx = d.x - p.x;
    const dy = d.y - p.y;
    if (Math.hypot(dx, dy) > PRAG_MISCARE) {
      const tinta = Math.atan2(dy, dx);
      const delta = Math.atan2(Math.sin(tinta - p.unghi), Math.cos(tinta - p.unghi));
      p.unghi += MISCARE_REDUSA ? delta : delta * FACTOR_ROTATIE;
    }
    p.x = d.x;
    p.y = d.y;
    return p.unghi;
  }

  function culoareDrona(d) {
    if (d.mod !== 'far') return CUL_DRONA;
    return Math.floor(Date.now() / PERIOADA_FAR_MS) % 2 === 0 ? CUL_FAR_ROSU : CUL_DRONA;
  }

  function adaugaDrona(d, lista) {
    const unghi = directieDrona(d);
    const baza = d.mod === 'doc' ? DRONA_ALT_DOC : (d.altitudine || 0);
    const culoare = culoareDrona(d);
    const jum = DRONA_CORP / 2;
    const s = Festival.cfg.SCARA;
    lista.push(poligon(dreptunghiRotit(d.x, d.y, unghi, -jum, jum, -jum, jum), {
      culoare: culoare, baza: baza, inaltime: baza + DRONA_INALTIME
    }));
    for (let k = 0; k < NR_BRATE; k++) {
      const u = unghi + DRONA_UNGHI_BRAT + k * Math.PI / 2;
      const jumBrat = DRONA_LATIME_BRAT / 2;
      lista.push(poligon(dreptunghiRotit(d.x, d.y, u, 0, DRONA_BRAT, -jumBrat, jumBrat), {
        culoare: culoare, baza: baza + DRONA_BAZA_BRAT, inaltime: baza + DRONA_VARF_BRAT
      }));
      const rx = d.x + Math.cos(u) * DRONA_BRAT / s;
      const ry = d.y + Math.sin(u) * DRONA_BRAT / s;
      lista.push(poligon(discGeo(rx, ry, DRONA_RAZA_ELICE, SEGMENTE_ELICE), {
        culoare: CUL_ELICE, baza: baza + DRONA_BAZA_ELICE, inaltime: baza + DRONA_INALTIME
      }));
    }
  }

  function actualizeazaDrone(map) {
    const modele = [];
    const umbre = [];
    Festival.drone.forEach(function (d) {
      adaugaDrona(d, modele);
      if (d.mod !== 'doc') umbre.push(poligon(discGeo(d.x, d.y, RAZA_UMBRA_DRONA, SEGMENTE_UMBRA)));
    });
    map.getSource(SURSA_DRONE).setData(colectie(modele));
    map.getSource(SURSA_UMBRE).setData(colectie(umbre));
  }

  // ---------- model 3D: ambulanta SMURD (interpolata lin pe traseu)

  function sincronizeazaMedici(acum) {
    const activi = {};
    Festival.medici.forEach(function (m) {
      if (!m.tinta) return;
      activi[m.id] = true;
      const s = stareMedici[m.id];
      if (!s) {
        const u = Math.atan2(m.tinta.y - m.y, m.tinta.x - m.x);
        stareMedici[m.id] = { x0: m.x, y0: m.y, x1: m.x, y1: m.y, vx: m.x, vy: m.y, unghi: u, tPas: acum };
      } else if (Math.hypot(m.x - s.x1, m.y - s.y1) > PRAG_MISCARE) {
        s.x0 = s.vx;
        s.y0 = s.vy;
        s.x1 = m.x;
        s.y1 = m.y;
        s.unghi = Math.atan2(m.y - s.y0, m.x - s.x0);
        s.tPas = acum;
      }
    });
    Object.keys(stareMedici).forEach(function (id) { if (!activi[id]) delete stareMedici[id]; });
  }

  function adaugaAmbulanta(s, lista) {
    const jumL = AMB_LUNGIME / 2;
    const jumW = AMB_LATIME / 2;
    lista.push(poligon(dreptunghiRotit(s.vx, s.vy, s.unghi, -jumL, jumL, -jumW, jumW), {
      culoare: CUL_AMB_CORP, baza: 0, inaltime: AMB_INALTIME
    }));
    lista.push(poligon(cruceRotita(s.vx, s.vy, s.unghi, AMB_CRUCE_LUNG / 2, AMB_CRUCE_GROS / 2), {
      culoare: CUL_FAR_ROSU, baza: AMB_INALTIME, inaltime: AMB_INALTIME + AMB_CRUCE_INALTIME
    }));
  }

  function actualizeazaAmbulante(map, acum) {
    const lista = [];
    Object.keys(stareMedici).forEach(function (id) {
      const s = stareMedici[id];
      const f = MISCARE_REDUSA ? 1 : Math.max(0, Math.min(1, (acum - s.tPas) / PAS_SIM_MS));
      s.vx = s.x0 + (s.x1 - s.x0) * f;
      s.vy = s.y0 + (s.y1 - s.y0) * f;
      adaugaAmbulanta(s, lista);
    });
    map.getSource(SURSA_AMBULANTA).setData(colectie(lista));
  }

  function pornesteAnimatie(map) {
    if (idAnimatie || MISCARE_REDUSA || !este3D || !Object.keys(stareMedici).length) return;
    function cadru(acum) {
      idAnimatie = 0;
      if (!este3D || !Object.keys(stareMedici).length) return;
      actualizeazaAmbulante(map, acum);
      idAnimatie = requestAnimationFrame(cadru);
    }
    idAnimatie = requestAnimationFrame(cadru);
  }

  // ---------- straturi MapLibre si tranzitia la zoom 16

  function injecteazaStilFade() {
    const stil = document.createElement('style');
    const durata = MISCARE_REDUSA ? 0 : DURATA_FADE_MS;
    stil.textContent = '#harta-3d .marker.drona, #harta-3d .marker.echipaj { transition: opacity ' + durata + 'ms ease; }\n' +
      '#harta-3d.' + CLASA_MOD_3D + ' .marker.drona, #harta-3d.' + CLASA_MOD_3D + ' .marker.echipaj { opacity: 0; pointer-events: none; }';
    document.head.appendChild(stil);
  }

  function adaugaStraturi(map) {
    const durata = MISCARE_REDUSA ? 0 : DURATA_FADE_MS;
    [SURSA_UMBRE, SURSA_AMBULANTA, SURSA_DRONE].forEach(function (id) {
      map.addSource(id, { type: 'geojson', data: colectie([]) });
    });
    const inainteDe = map.getLayer(STRAT_TRASEE) ? STRAT_TRASEE : undefined;
    map.addLayer({ id: SURSA_UMBRE, type: 'fill', source: SURSA_UMBRE, paint: {
      'fill-color': CUL_UMBRA, 'fill-opacity': 0, 'fill-opacity-transition': { duration: durata }
    } }, inainteDe);
    [SURSA_AMBULANTA, SURSA_DRONE].forEach(function (id) {
      map.addLayer({ id: id, type: 'fill-extrusion', source: id, paint: {
        'fill-extrusion-color': ['get', 'culoare'], 'fill-extrusion-base': ['get', 'baza'],
        'fill-extrusion-height': ['get', 'inaltime'], 'fill-extrusion-opacity': 0,
        'fill-extrusion-opacity-transition': { duration: durata }
      } });
    });
    if (map.getLayer(STRAT_UMBRE_2D)) {
      map.setPaintProperty(STRAT_UMBRE_2D, 'circle-opacity-transition', { duration: durata });
    }
  }

  function actualizeazaZoom(map, fortat) {
    const activ = map.getZoom() >= ZOOM_PRAG_3D;
    if (!fortat && activ === este3D) return;
    este3D = activ;
    map.getContainer().classList.toggle(CLASA_MOD_3D, activ);
    map.setPaintProperty(SURSA_DRONE, 'fill-extrusion-opacity', activ ? OPACITATE_MODEL : 0);
    map.setPaintProperty(SURSA_AMBULANTA, 'fill-extrusion-opacity', activ ? OPACITATE_MODEL : 0);
    map.setPaintProperty(SURSA_UMBRE, 'fill-opacity', activ ? OPACITATE_UMBRA : 0);
    if (map.getLayer(STRAT_UMBRE_2D)) {
      map.setPaintProperty(STRAT_UMBRE_2D, 'circle-opacity', activ ? 0 : OPACITATE_UMBRA_2D);
    }
    if (activ) pornesteAnimatie(map);
  }

  function initializeaza(map) {
    injecteazaStilFade();
    adaugaStraturi(map);
    map.on('zoom', function () { actualizeazaZoom(map, false); });
    actualizeazaZoom(map, true);
    initializat = true;
  }

  function laPas(map) {
    const harta = map || (window.Harta && Harta.map);
    if (!harta) return;
    if (!initializat) initializeaza(harta);
    const acum = performance.now();
    actualizeazaDrone(harta);
    sincronizeazaMedici(acum);
    actualizeazaAmbulante(harta, acum);
    pornesteAnimatie(harta);
  }

  if (window.Harta) {
    Harta.onStep(laPas);
    if (Harta.map) laPas(Harta.map);
  }
})();
