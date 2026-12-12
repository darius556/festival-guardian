// modele3d.js: modele 3D detaliate din fill-extrusion (fara librarii externe) pentru drone si ambulante SMURD.
// Citeste: Festival (cfg, drone, medici, harta), Harta (map, onStep, metriInLngLat).
// Scrie: surse si straturi MapLibre (umbre-modele-drone, modele-ambulanta, modele-drone, modele-elice); vizibile la orice zoom.

(function () {
  'use strict';

  const ZOOM_REFERINTA = 16;             // peste 16 marime reala; sub 16 scaleaza cu 2^(16-zoom)
  const SCARA_ZOOM_MAX = 6;              // factor maxim de scalare pentru drone la zoom mic
  const SCARA_AMB_MAX = 3;               // factor maxim de scalare pentru ambulanta la zoom mic
  const PRAG_SCHIMBARE_SCARA = 0.02;     // delta minim de scara pentru redesenare la zoom
  const PERIOADA_SETDATA_MS = 100;       // ms: o data pe pas de simulare (10/s); la 250 ms dronele pareau ca se teleporteaza (A, 18:00)
  const PERIOADA_FAR_MS = 250;           // ms: alternanta rosu/albastru in mod far
  const PERIOADA_GIROFAR_MS = 250;       // ms: clipire girofar albastru pe ambulanta
  const PRAG_POZITIE_M = 0.2;            // m reali: deplasare minima pentru redesenare setData
  const PRAG_ALT_M = 0.1;                // m reali: schimbare minima de altitudine pentru redesenare
  const PRAG_MISCARE = 0.02;             // m harta: deplasare minima pentru actualizarea directiei
  const FACTOR_ROTATIE = 0.55;           // 0..1: rotatie lina a dronei spre noua directie (la 4/s)
  const FACTOR_ALTITUDINE = 0.45;        // 0..1: urcare/coborare lina intre altitudini (la 4/s)
  const PAS_ELICE_RAD = Math.PI / 6;     // rad (30 grade): rotatia elicelor la fiecare pas
  const UNGHI_NORD = -Math.PI / 2;       // rad: directie implicita spre nord (spre scena)
  const OPACITATE_SOLID = 0.96;          // opacitatea corpurilor 3D (drone si ambulanta)
  const OPACITATE_ELICE = 0.35;          // opacitatea discurilor de elice semi-transparente

  // Altitudini si dimensiuni drona (metri reali)
  const ALT_ZBOR = 30;                   // m reali (10 m harta): altitudinea de patrulare
  const ALT_DOC = 1.2;                   // m reali: inaltimea docului cand drona asteapta
  const DRONA_CORP_R = 1.2;              // m: raza octogonului central
  const DRONA_CAPAC_R = 0.92;            // m: raza capacului alb de deasupra
  const DRONA_BRAT = 3.2;                // m: lungimea fiecarui brat din centru pana la rotor
  const DRONA_LATIME_BRAT = 0.24;        // m: latimea unui brat subtire
  const DRONA_RAZA_ELICE = 1.05;         // m: raza discului de elice
  const DRONA_LATIME_PALA = 0.18;        // m: latimea palei vizibile in discul de elice
  const DRONA_CAM_R = 0.42;              // m: raza cilindrului camerei termice sub corp
  const DRONA_CAM_AVANS = 0.35;          // m: cat e impinsa camera termica spre fata
  const DRONA_LED_R = 0.26;              // m: raza LED-urilor fata (verde) si spate (rosu)
  const DRONA_LED_OFFSET = 1.1;          // m: pozitia LED-urilor pe marginea corpului
  const DRONA_H_CORP = 0.52;             // m: grosimea corpului central
  const DRONA_H_CAPAC = 0.22;            // m: grosimea capacului alb de deasupra
  const DRONA_H_CAM = 0.42;              // m: lungimea camerei termice sub corp
  const DRONA_Z_BRAT_JOS = 0.18;         // m: baza bratelor pe corp
  const DRONA_Z_BRAT_SUS = 0.38;         // m: varful bratelor
  const DRONA_Z_LED_JOS = 0.22;          // m: baza LED-urilor pe marginea corpului
  const DRONA_Z_LED_SUS = 0.65;          // m: varful LED-urilor vizibile de sus
  const DRONA_Z_ELICE_SUS = 0.46;        // m: varful discurilor de elice
  const DRONA_Z_PALA_SUS = 0.52;         // m: varful palei rotative peste disc
  const DRONA_BRAT_START = 0.84;         // m: unde porneste bratul din marginea corpului
  const DRONA_UNGHI_BRAT = Math.PI / 4;  // rad (45 grade): cele 4 brate in X
  const NR_BRATE = 4;                    // quadcopter: 4 brate + 4 elice
  const SEGMENTE_OCTOGON = 8;            // laturi pentru corp, capac, camera si LED
  const SEGMENTE_ELICE = 12;             // laturi pentru discurile de elice
  const SEGMENTE_UMBRA = 14;             // laturi pentru umbra eliptica pe sol
  const SCARA_V_MAX = 2.5;               // plafon scalare verticala la zoom mic

  // Umbra eliptica pe sol (mai mica si mai clara cand drona coboara)
  const UMBRA_RAZA_MIN = 1.7;            // m reali: raza umbrei cand drona e jos (far)
  const UMBRA_RAZA_MAX = 3.1;            // m reali: raza umbrei la altitudine de patrulare
  const UMBRA_ALUNGIRE_X = 1.18;         // raport axa lunga elipsa (pe directia dronei)
  const UMBRA_ALUNGIRE_Y = 0.84;         // raport axa scurta elipsa
  const UMBRA_OPACITATE_SUS = 0.24;      // opacitate umbra la 30 m
  const UMBRA_OPACITATE_JOS = 0.38;      // opacitate umbra aproape de sol (~0.3 medie)
  const UMBRA_DECALAJ_X = 0.05;          // decalaj discret al umbrei proportional cu altitudinea
  const UMBRA_DECALAJ_Y = 0.04;

  // Dimensiuni ambulanta SMURD (metri reali)
  const AMB_CUTIE_X0 = -2.7;             // m: spate cutie alba
  const AMB_CUTIE_X1 = 0.9;              // m: fata cutie alba (lungime 3.6 m)
  const AMB_CABINA_X1 = 2.6;             // m: botul cabinei mai joase (lungime 1.7 m)
  const AMB_LATIME = 2.4;                // m: latimea cutiei albe
  const AMB_LATIME_CABINA = 2.16;        // m: cabina usor mai ingusta
  const AMB_H_JOS = 0.95;                // m: baza dungii rosii
  const AMB_H_DUNGA = 1.45;              // m: varful dungii rosii pe cutie
  const AMB_H_CUTIE = 2.55;              // m: inaltimea cutiei principale
  const AMB_H_DUNGA_CAB = 1.24;          // m: varful dungii rosii pe cabina
  const AMB_H_GEAM = 1.72;               // m: banda parbrizului inchis la culoare
  const AMB_H_CABINA = 1.92;             // m: inaltimea cabinei (mai joasa decat cutia)
  const AMB_CRUCE_X = -0.9;              // m: centrul crucii rosii pe acoperisul cutiei
  const AMB_CRUCE_LUNG = 1.45;           // m: lungimea bratelor crucii rosii
  const AMB_CRUCE_GROS = 0.42;           // m: grosimea bratelor crucii rosii
  const AMB_H_CRUCE = 0.07;              // m: relief cruce pe acoperis
  const AMB_GIROFAR_X0 = 0.52;           // m: pozitia girofarului pe marginea din fata a acoperisului
  const AMB_GIROFAR_X1 = 0.86;
  const AMB_GIROFAR_Y = 0.68;            // m: jumatate latime girofar
  const AMB_GIROFAR_GOL = 0.06;          // m: spatiu intre stanga si dreapta girofarului
  const AMB_H_GIROFAR = 0.28;            // m: inaltimea girofarului

  // Culori (paleta din spec + cerinta detaliata)
  const CUL_CORP = '#2C2C2E';            // octogon central gri inchis
  const CUL_CAPAC = '#F2F2F7';           // capac alb deasupra corpului
  const CUL_BRAT = '#3A3A3C';            // brate subtiri in X
  const CUL_ELICE = '#D1D1D6';           // discuri de elice semi-transparente
  const CUL_CAMERA = '#1C1C1E';          // cilindru camera termica si parbriz
  const CUL_LED_FATA = '#30D158';        // LED verde in fata
  const CUL_LED_SPATE = '#FF453A';       // LED rosu in spate
  const CUL_FAR_ROSU = '#FF453A';        // far rosu + dunga rosie ambulanta
  const CUL_FAR_ALBASTRU = '#0A84FF';    // far albastru + girofar aprins
  const CUL_GIROFAR_STINS = '#1A3459';   // jumatatea stinsa a girofarului
  const CUL_GIROFAR_LUMINOS = '#64D2FF'; // flash luminos girofar
  const CUL_AMB_ALB = '#FFFFFF';         // caroserie alba ambulanta
  const CUL_UMBRA = '#000000';           // umbra eliptica pe sol

  // Surse si straturi MapLibre
  const SURSA_UMBRE = 'umbre-modele-drone';
  const SURSA_AMBULANTA = 'modele-ambulanta';
  const SURSA_DRONE = 'modele-drone';
  const SURSA_ELICE = 'modele-elice';
  const STRAT_UMBRE_2D = 'umbre-drone';
  const STRAT_TRASEE = 'trasee';
  const MISCARE_REDUSA = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const stareDrone = {};                 // id -> { x, y, unghi, alt, unghiElice, mod, dxDesen, dyDesen }
  const stareMedici = {};                // id -> { x, y, unghi, xDesen, yDesen }
  let initializat = false;
  let scaraZoom = 1;
  let scaraDesenata = 0;
  let ultimSetDataDrone = -Infinity;
  let ultimSetDataAmb = -Infinity;
  let ultimaFazaFar = -1;
  let ultimaFazaGirofar = -1;
  let ultimeleAmbulante = 0;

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

  function elipsaRotita(cx, cy, unghi, ox, oy, rx, ry, segmente, unghiStart) {
    const inel = [];
    const start = unghiStart || 0;
    for (let i = 0; i < segmente; i++) {
      const u = start + i / segmente * 2 * Math.PI;
      inel.push(punctRotit(cx, cy, unghi, ox + rx * Math.cos(u), oy + ry * Math.sin(u)));
    }
    inel.push(inel[0]);
    return [inel];
  }

  function cruceRotita(cx, cy, unghi, ox, l, w) {
    const varfuri = [
      [-l, -w], [-w, -w], [-w, -l], [w, -l], [w, -w], [l, -w],
      [l, w], [w, w], [w, l], [-w, l], [-w, w], [-l, w]
    ];
    const inel = varfuri.map(function (v) { return punctRotit(cx, cy, unghi, ox + v[0], v[1]); });
    inel.push(inel[0]);
    return [inel];
  }

  function calculeazaScaraZoom(map) {
    const z = map.getZoom();
    if (z >= ZOOM_REFERINTA) return 1;
    return Math.min(SCARA_ZOOM_MAX, Math.pow(2, ZOOM_REFERINTA - z));
  }

  // ---------- stare si model 3D drona

  function altitudineTinta(d) {
    if (d.mod === 'doc') return ALT_DOC;
    if (!d.altitudine) return ALT_ZBOR;
    return Math.min(ALT_ZBOR, d.altitudine);
  }

  function miscatPestePrag(x0, y0, x1, y1) {
    return Math.hypot(x1 - x0, y1 - y0) * Festival.cfg.SCARA > PRAG_POZITIE_M;
  }

  function esteInPauza() {
    return Boolean(Festival.timp && Festival.timp.pauza);
  }

  function actualizeazaStareDrona(d, avanseaza) {
    const tintaAlt = altitudineTinta(d);
    let st = stareDrone[d.id];
    if (!st) {
      st = { x: d.x, y: d.y, unghi: UNGHI_NORD, alt: tintaAlt, unghiElice: 0, mod: d.mod, dxDesen: NaN, dyDesen: NaN };
      stareDrone[d.id] = st;
      return st;
    }
    if (!avanseaza) return st;
    const dx = d.x - st.x;
    const dy = d.y - st.y;
    if (Math.hypot(dx, dy) > PRAG_MISCARE) {
      const tinta = Math.atan2(dy, dx);
      const delta = Math.atan2(Math.sin(tinta - st.unghi), Math.cos(tinta - st.unghi));
      st.unghi += MISCARE_REDUSA ? delta : delta * FACTOR_ROTATIE;
    }
    st.alt += MISCARE_REDUSA ? (tintaAlt - st.alt) : (tintaAlt - st.alt) * FACTOR_ALTITUDINE;
    if (d.mod !== 'doc' && !MISCARE_REDUSA && !esteInPauza()) st.unghiElice = (st.unghiElice + PAS_ELICE_RAD) % (2 * Math.PI);
    st.x = d.x;
    st.y = d.y;
    st.mod = d.mod;
    return st;
  }

  function droneNecesitaSetData(acum, fortat) {
    if (fortat) return true;
    if (acum - ultimSetDataDrone < PERIOADA_SETDATA_MS) return false;
    if (Math.abs(scaraZoom - scaraDesenata) >= PRAG_SCHIMBARE_SCARA) return true;
    const fazaFar = Math.floor(Date.now() / PERIOADA_FAR_MS) % 2;
    const ruleaza = !esteInPauza();
    return Festival.drone.some(function (d) {
      const st = stareDrone[d.id];
      if (!st || isNaN(st.dxDesen)) return true;
      if (d.mod !== st.mod || Math.abs(altitudineTinta(d) - st.alt) > PRAG_ALT_M) return true;
      if (d.mod === 'far' && fazaFar !== ultimaFazaFar) return true;
      if (ruleaza && d.mod !== 'doc' && !MISCARE_REDUSA) return true;
      return miscatPestePrag(st.dxDesen, st.dyDesen, d.x, d.y);
    });
  }

  function culoareFar(d) {
    if (d.mod !== 'far') return null;
    return Math.floor(Date.now() / PERIOADA_FAR_MS) % 2 === 0 ? CUL_FAR_ROSU : CUL_FAR_ALBASTRU;
  }

  function adaugaCorpDrona(d, st, sc, scV, far, lista) {
    const b = st.alt;
    const u = st.unghi;
    const hCorp = DRONA_H_CORP * scV;
    const hCapac = DRONA_H_CAPAC * scV;
    const bazaCam = Math.max(0, b - DRONA_H_CAM * scV);
    lista.push(poligon(elipsaRotita(d.x, d.y, u, DRONA_CAM_AVANS * sc, 0, DRONA_CAM_R * sc, DRONA_CAM_R * sc, SEGMENTE_OCTOGON), {
      culoare: far || CUL_CAMERA, baza: bazaCam, inaltime: b
    }));
    lista.push(poligon(elipsaRotita(d.x, d.y, u, 0, 0, DRONA_CORP_R * sc, DRONA_CORP_R * sc, SEGMENTE_OCTOGON), {
      culoare: far || CUL_CORP, baza: b, inaltime: b + hCorp
    }));
    lista.push(poligon(elipsaRotita(d.x, d.y, u, 0, 0, DRONA_CAPAC_R * sc, DRONA_CAPAC_R * sc, SEGMENTE_OCTOGON), {
      culoare: far || CUL_CAPAC, baza: b + hCorp, inaltime: b + hCorp + hCapac
    }));
    lista.push(poligon(elipsaRotita(d.x, d.y, u, DRONA_LED_OFFSET * sc, 0, DRONA_LED_R * sc, DRONA_LED_R * sc, SEGMENTE_OCTOGON), {
      culoare: far || CUL_LED_FATA, baza: b + DRONA_Z_LED_JOS * scV, inaltime: b + DRONA_Z_LED_SUS * scV
    }));
    lista.push(poligon(elipsaRotita(d.x, d.y, u, -DRONA_LED_OFFSET * sc, 0, DRONA_LED_R * sc, DRONA_LED_R * sc, SEGMENTE_OCTOGON), {
      culoare: far || CUL_LED_SPATE, baza: b + DRONA_Z_LED_JOS * scV, inaltime: b + DRONA_Z_LED_SUS * scV
    }));
  }

  function adaugaBrateSiElice(d, st, sc, scV, far, solide, elice) {
    const b = st.alt;
    const s = Festival.cfg.SCARA;
    const jumB = DRONA_LATIME_BRAT * sc / 2;
    const rElice = DRONA_RAZA_ELICE * sc;
    const jumP = DRONA_LATIME_PALA * sc / 2;
    for (let k = 0; k < NR_BRATE; k++) {
      const u = st.unghi + DRONA_UNGHI_BRAT + k * Math.PI / 2;
      solide.push(poligon(dreptunghiRotit(d.x, d.y, u, DRONA_BRAT_START * sc, DRONA_BRAT * sc, -jumB, jumB), {
        culoare: far || CUL_BRAT, baza: b + DRONA_Z_BRAT_JOS * scV, inaltime: b + DRONA_Z_BRAT_SUS * scV
      }));
      const rx = d.x + Math.cos(u) * DRONA_BRAT * sc / s;
      const ry = d.y + Math.sin(u) * DRONA_BRAT * sc / s;
      const uPala = st.unghi + (k % 2 ? st.unghiElice : -st.unghiElice);
      elice.push(poligon(elipsaRotita(rx, ry, uPala, 0, 0, rElice, rElice, SEGMENTE_ELICE, uPala), {
        culoare: far || CUL_ELICE, baza: b + DRONA_Z_BRAT_SUS * scV, inaltime: b + DRONA_Z_ELICE_SUS * scV
      }));
      elice.push(poligon(dreptunghiRotit(rx, ry, uPala, -rElice, rElice, -jumP, jumP), {
        culoare: far || CUL_ELICE, baza: b + DRONA_Z_ELICE_SUS * scV, inaltime: b + DRONA_Z_PALA_SUS * scV
      }));
    }
  }

  function adaugaUmbraDrona(d, st, sc, umbre) {
    if (d.mod === 'doc') return;
    const fractie = Math.max(0, Math.min(1, st.alt / ALT_ZBOR));
    const raza = (UMBRA_RAZA_MIN + (UMBRA_RAZA_MAX - UMBRA_RAZA_MIN) * fractie) * sc;
    const opacitate = UMBRA_OPACITATE_JOS - (UMBRA_OPACITATE_JOS - UMBRA_OPACITATE_SUS) * fractie;
    const s = Festival.cfg.SCARA;
    const ux = d.x + st.alt * UMBRA_DECALAJ_X / s;
    const uy = d.y + st.alt * UMBRA_DECALAJ_Y / s;
    umbre.push(poligon(elipsaRotita(ux, uy, st.unghi, 0, 0, raza * UMBRA_ALUNGIRE_X, raza * UMBRA_ALUNGIRE_Y, SEGMENTE_UMBRA), {
      opacitate: Math.round(opacitate * 100) / 100
    }));
  }

  function actualizeazaDrone(map, avanseaza, acum, fortat) {
    if (!droneNecesitaSetData(acum, fortat)) return;
    const solide = [];
    const elice = [];
    const umbre = [];
    const sc = scaraZoom;
    const scV = Math.min(SCARA_V_MAX, sc);
    Festival.drone.forEach(function (d) {
      const st = actualizeazaStareDrona(d, avanseaza);
      const far = culoareFar(d);
      adaugaCorpDrona(d, st, sc, scV, far, solide);
      adaugaBrateSiElice(d, st, sc, scV, far, solide, elice);
      adaugaUmbraDrona(d, st, sc, umbre);
      st.dxDesen = d.x;
      st.dyDesen = d.y;
    });
    map.getSource(SURSA_DRONE).setData(colectie(solide));
    map.getSource(SURSA_ELICE).setData(colectie(elice));
    map.getSource(SURSA_UMBRE).setData(colectie(umbre));
    ultimSetDataDrone = acum;
    ultimaFazaFar = Math.floor(Date.now() / PERIOADA_FAR_MS) % 2;
  }

  // ---------- model 3D ambulanta SMURD (actualizata pe pas, fara rAF)

  function inCortMedical(m) {
    const c = Festival.harta && Festival.harta.cort;
    return Boolean(c && m.x >= c.x && m.x <= c.x + c.w && m.y >= c.y && m.y <= c.y + c.h);
  }

  function sincronizeazaMedici() {
    const vizibili = {};
    Festival.medici.forEach(function (m) {
      if (!m.tinta && inCortMedical(m)) return;
      vizibili[m.id] = true;
      const s = stareMedici[m.id];
      if (!s) {
        const u = m.tinta ? Math.atan2(m.tinta.y - m.y, m.tinta.x - m.x) : UNGHI_NORD;
        stareMedici[m.id] = { x: m.x, y: m.y, unghi: u, xDesen: NaN, yDesen: NaN };
      } else {
        if (Math.hypot(m.x - s.x, m.y - s.y) > PRAG_MISCARE) s.unghi = Math.atan2(m.y - s.y, m.x - s.x);
        s.x = m.x;
        s.y = m.y;
      }
    });
    Object.keys(stareMedici).forEach(function (id) { if (!vizibili[id]) delete stareMedici[id]; });
  }

  function adaugaCutieAmbulanta(s, sc, scV, lista) {
    const x0 = AMB_CUTIE_X0 * sc;
    const x1 = AMB_CUTIE_X1 * sc;
    const y = AMB_LATIME * sc / 2;
    lista.push(poligon(dreptunghiRotit(s.x, s.y, s.unghi, x0, x1, -y, y), {
      culoare: CUL_AMB_ALB, baza: 0, inaltime: AMB_H_JOS * scV
    }));
    lista.push(poligon(dreptunghiRotit(s.x, s.y, s.unghi, x0, x1, -y, y), {
      culoare: CUL_FAR_ROSU, baza: AMB_H_JOS * scV, inaltime: AMB_H_DUNGA * scV
    }));
    lista.push(poligon(dreptunghiRotit(s.x, s.y, s.unghi, x0, x1, -y, y), {
      culoare: CUL_AMB_ALB, baza: AMB_H_DUNGA * scV, inaltime: AMB_H_CUTIE * scV
    }));
    lista.push(poligon(cruceRotita(s.x, s.y, s.unghi, AMB_CRUCE_X * sc, AMB_CRUCE_LUNG * sc / 2, AMB_CRUCE_GROS * sc / 2), {
      culoare: CUL_FAR_ROSU, baza: AMB_H_CUTIE * scV, inaltime: (AMB_H_CUTIE + AMB_H_CRUCE) * scV
    }));
  }

  function adaugaCabinaAmbulanta(s, sc, scV, lista) {
    const x0 = AMB_CUTIE_X1 * sc;
    const x1 = AMB_CABINA_X1 * sc;
    const y = AMB_LATIME_CABINA * sc / 2;
    lista.push(poligon(dreptunghiRotit(s.x, s.y, s.unghi, x0, x1, -y, y), {
      culoare: CUL_AMB_ALB, baza: 0, inaltime: AMB_H_JOS * scV
    }));
    lista.push(poligon(dreptunghiRotit(s.x, s.y, s.unghi, x0, x1, -y, y), {
      culoare: CUL_FAR_ROSU, baza: AMB_H_JOS * scV, inaltime: AMB_H_DUNGA_CAB * scV
    }));
    lista.push(poligon(dreptunghiRotit(s.x, s.y, s.unghi, x0, x1, -y, y), {
      culoare: CUL_CAMERA, baza: AMB_H_DUNGA_CAB * scV, inaltime: AMB_H_GEAM * scV
    }));
    lista.push(poligon(dreptunghiRotit(s.x, s.y, s.unghi, x0, x1, -y, y), {
      culoare: CUL_AMB_ALB, baza: AMB_H_GEAM * scV, inaltime: AMB_H_CABINA * scV
    }));
  }

  function adaugaGirofarAmbulanta(s, sc, scV, faza, lista) {
    const gx0 = AMB_GIROFAR_X0 * sc;
    const gx1 = AMB_GIROFAR_X1 * sc;
    const gy = AMB_GIROFAR_Y * sc;
    const gol = AMB_GIROFAR_GOL * sc;
    const bazaG = AMB_H_CUTIE * scV;
    const varfG = (AMB_H_CUTIE + AMB_H_GIROFAR) * scV;
    lista.push(poligon(dreptunghiRotit(s.x, s.y, s.unghi, gx0, gx1, -gy, -gol), {
      culoare: faza === 0 ? CUL_FAR_ALBASTRU : CUL_GIROFAR_STINS, baza: bazaG, inaltime: varfG
    }));
    lista.push(poligon(dreptunghiRotit(s.x, s.y, s.unghi, gx0, gx1, gol, gy), {
      culoare: faza === 1 ? CUL_GIROFAR_LUMINOS : CUL_GIROFAR_STINS, baza: bazaG, inaltime: varfG
    }));
  }

  function ambulanteNecesitaSetData(iduri, faza, acum, fortat) {
    if (!iduri.length && ultimeleAmbulante === 0) return false;
    if (iduri.length !== ultimeleAmbulante) return true;
    if (fortat) return true;
    if (acum - ultimSetDataAmb < PERIOADA_SETDATA_MS) return false;
    if (Math.abs(scaraZoom - scaraDesenata) >= PRAG_SCHIMBARE_SCARA) return true;
    if (faza !== ultimaFazaGirofar) return true;
    return iduri.some(function (id) {
      const s = stareMedici[id];
      return isNaN(s.xDesen) || miscatPestePrag(s.xDesen, s.yDesen, s.x, s.y);
    });
  }

  function actualizeazaAmbulante(map, acum, fortat) {
    const iduri = Object.keys(stareMedici);
    const faza = Math.floor(Date.now() / PERIOADA_GIROFAR_MS) % 2;
    if (!ambulanteNecesitaSetData(iduri, faza, acum, fortat)) return;
    const lista = [];
    const sc = Math.min(SCARA_AMB_MAX, scaraZoom);
    const scV = Math.min(SCARA_V_MAX, sc);
    iduri.forEach(function (id) {
      const s = stareMedici[id];
      adaugaCutieAmbulanta(s, sc, scV, lista);
      adaugaCabinaAmbulanta(s, sc, scV, lista);
      adaugaGirofarAmbulanta(s, sc, scV, faza, lista);
      s.xDesen = s.x;
      s.yDesen = s.y;
    });
    map.getSource(SURSA_AMBULANTA).setData(colectie(lista));
    ultimSetDataAmb = acum;
    ultimaFazaGirofar = faza;
    ultimeleAmbulante = iduri.length;
  }

  // ---------- straturi MapLibre si etichete 2D curate

  function injecteazaStilEtichete() {
    const stil = document.createElement('style');
    stil.textContent = '#harta-3d .marker.drona, #harta-3d .marker.drona.in-doc, #harta-3d .marker.drona.far, ' +
      '#harta-3d .marker.drona.far.far-albastru, #harta-3d .marker.drona.selectata ' +
      '{ background: transparent; border: none; box-shadow: none; animation: none; opacity: 1; }\n' +
      '#harta-3d .marker.drona svg { display: none; }\n' +
      '#harta-3d .marker.drona .id { top: auto; bottom: 26px; opacity: 1; }\n' +
      '#harta-3d .marker.drona.selectata .id { background: ' + CUL_FAR_ALBASTRU + '; color: ' + CUL_AMB_ALB + '; }\n' +
      '#harta-3d .marker.drona.far .id { background: ' + CUL_FAR_ROSU + '; color: ' + CUL_AMB_ALB + '; }\n' +
      '#harta-3d .marker.echipaj { opacity: 0; pointer-events: none; }';
    document.head.appendChild(stil);
  }

  function adaugaStraturi(map) {
    [SURSA_UMBRE, SURSA_AMBULANTA, SURSA_DRONE, SURSA_ELICE].forEach(function (id) {
      map.addSource(id, { type: 'geojson', data: colectie([]) });
    });
    const inainteDe = map.getLayer(STRAT_TRASEE) ? STRAT_TRASEE : undefined;
    map.addLayer({ id: SURSA_UMBRE, type: 'fill', source: SURSA_UMBRE, paint: {
      'fill-color': CUL_UMBRA, 'fill-opacity': ['get', 'opacitate']
    } }, inainteDe);
    [
      { id: SURSA_AMBULANTA, op: OPACITATE_SOLID },
      { id: SURSA_DRONE, op: OPACITATE_SOLID },
      { id: SURSA_ELICE, op: OPACITATE_ELICE }
    ].forEach(function (s) {
      map.addLayer({ id: s.id, type: 'fill-extrusion', source: s.id, paint: {
        'fill-extrusion-color': ['get', 'culoare'], 'fill-extrusion-base': ['get', 'baza'],
        'fill-extrusion-height': ['get', 'inaltime'], 'fill-extrusion-opacity': s.op
      } });
    });
    if (map.getLayer(STRAT_UMBRE_2D)) map.setPaintProperty(STRAT_UMBRE_2D, 'circle-opacity', 0);
  }

  function laZoom(map, fortat) {
    const noua = calculeazaScaraZoom(map);
    if (Math.abs(noua - scaraDesenata) < PRAG_SCHIMBARE_SCARA) return;
    const acum = performance.now();
    if (!fortat && acum - ultimSetDataDrone < PERIOADA_SETDATA_MS) return;
    scaraZoom = noua;
    actualizeazaDrone(map, false, acum, Boolean(fortat));
    actualizeazaAmbulante(map, acum, Boolean(fortat));
    scaraDesenata = scaraZoom;
  }

  function initializeaza(map) {
    injecteazaStilEtichete();
    adaugaStraturi(map);
    scaraZoom = calculeazaScaraZoom(map);
    map.on('zoom', function () { laZoom(map, false); });
    map.on('zoomend', function () { laZoom(map, true); });
    initializat = true;
  }

  function laPas(map) {
    const harta = map || (window.Harta && Harta.map);
    if (!harta) return;
    const prima = !initializat;
    if (prima) initializeaza(harta);
    scaraZoom = calculeazaScaraZoom(harta);
    const acum = performance.now();
    actualizeazaDrone(harta, true, acum, prima);
    sincronizeazaMedici();
    actualizeazaAmbulante(harta, acum, prima);
    if (ultimSetDataDrone === acum) scaraDesenata = scaraZoom;
  }

  if (window.Harta) {
    Harta.onStep(laPas);
    if (Harta.map) laPas(Harta.map);
  }
})();
