# Demo video plan (~2 min) — Veo b-roll + real screen recording

**Rule:** every Veo clip gets a small corner label **"Generat cu AI (Veo)"**. The product itself is shown only as the real screen recording.
No real festival logos, no recognisable faces, no third-party music. On-screen text in Romanian without diacritics.
Veo (Gemini app, Veo 3.1) makes ~8 s clips with sound; there's a daily limit, so generate the 6 shots below **on Saturday while Claude is coding (11:00-14:00)**, 2 tries max per shot.

## Timeline
| Time | Picture | Text on screen / voice (Romanian, recorded by you, calm) |
|---|---|---|
| 0:00-0:10 | Veo 1 (aerial festival at dusk) | "La Beach, Please! 2024: peste 1.500 interventii medicale." |
| 0:10-0:20 | Veo 5 (beacon + medics), cut short | "Partea grea nu e tratamentul. E sa gasesti omul in multime." |
| 0:20-1:30 | **screen recording, `index.html?auto=1`, seed 42** | voice over each beat: drone pornesc, alarma falsa, racire, culoar, schimb de baterie, persoana cazuta, far, rezolvat |
| 1:30-1:50 | Veo 2, 4, 6 (dock, mist, swap) | "Asa ar arata la un festival real: docuri, turnuri de racire, drone care se schimba singure." |
| 1:50-2:00 | black, product name | "Festival Guardian. AI-ul semnaleaza, omul decide." + team DMT |

## Veo prompts (paste one per generation)
Add to every prompt: *Realistic documentary footage, natural colours, no text, no logos, no brand names, faces not identifiable, no sci-fi effects.*

1. **Festival from above.** Slow aerial drone shot at golden hour over a large outdoor summer music festival on a beach, thousands of people near a big stage, heat haze, wide lens, gentle forward movement.
2. **Dock opens.** Close shot of a weatherproof drone docking station on a grass edge of a festival at dusk; the lid slides open and a matte grey quadcopter with a small thermal camera lifts off vertically, crowd noise in the distance.
3. **Thermal view.** Top-down thermal camera footage, white-hot palette, of a dense crowd; one cluster near a bar glows brighter than the rest; slight drone drift.
4. **Mist tower.** A tall ground misting cannon near a festival bar switches on and sprays a fine water mist over people in the afternoon sun, backlit droplets, people look up relieved.
5. **Beacon.** Night, a quadcopter hovers about 8 metres above a festival crowd flashing red and blue lights; two paramedics in high-visibility vests walk through the crowd toward the light, seen from behind.
6. **Battery swap.** Dusk, wide shot of three drone docks at the edge of a festival field; one drone lands into its dock while another lifts off from the next dock and flies over the crowd.

## Who / when
- Sat 11:00-14:00: one of you generates Veo 1-6 on the phone (Gemini app). Save to `media/` (humans commit).
- Sat 19:30: screen-record the demo (`?auto=1`) at 1920x1080 on laptop A (Windows: Win+Alt+R / OBS; Mac: Cmd+Shift+5). Two takes.
- Sun 07:00-09:00: edit in CapCut or Clipchamp, record the Romanian voice over, add the labels. Export 1080p, upload unlisted (YouTube or Drive), link in README.
