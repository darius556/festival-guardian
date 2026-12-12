# HANDOFF (A -> Gemini/agy), Sat 12 Dec ~12:20

## Done (all pushed, main)
- 100,000-person scale: 1 dot = ~67 people, 30 m cells, density numbers (oameni/m2) on the map. Heat overlay = on/off button (risk math always runs).
- Person down = iPhone-style incoming call overlay (Confirma / Alarma falsa, ringtone). Confirmed patients stay in Incidente > Monitorizare.
- Light "Find My"-style look: light map, round pins, drone pins with battery ring, left panel with tabs Drone | Echipaje | Incidente.
- Scenario: 12:30 false alarm + shade rester, 13:00 bar -> towers, 13:30 pit -> "Deschideti culoar", 14:00 real person down.

## File map (who owns what: AGENTS.md section 4; A took over dispecerat.js + stil.css at 11:50)
- lume.js: world, clocks, people, scenario beats, medics. risc.js: risk score, towers, density alert, person-down detection.
- drona.js (B): fleet, sectors (SECTOARE), battery swap. camera.js: views, zoom, ?auto=1 director.
- decor.js: map drawing (day/night, heat cells, pins, legend). dispecerat.js: header, panel, call overlay, labels. stil.css: look.

## Next steps (in order, one small commit each)
1. Drone sectors on the map: in decor.js draw each SECTOARE[i] as a thin blue dashed rectangle with label "Sector i+1 · Dx" (drone that has it). Coverage stays 100%.
2. Tower pins: make towers (deseneazaTurn in decor.js) round white pins like the others (blue when misting).
3. Panel fits a 768 px tall laptop without scrolling (stil.css: tighter Protocol section).
4. Quality pass: header comment, constants block, no magic numbers, functions <= 30 lines (AGENTS.md 5b).

## Exact prompts for agy
- "Read AGENTS.md and proces/coord/HANDOFF.md. Do next step 1 only. Use only Festival.rand, no libraries, classic scripts. Grep all .js files before adding any top-level name. Append an entry to docs/EXPLAINED.md. Commit 'A: sectors on map' and push."
- Same prompt for step 2, 3, 4, replacing the step number and commit message.
- Test each step: double-click index.html, Start, x120, F12 console must be clean.
