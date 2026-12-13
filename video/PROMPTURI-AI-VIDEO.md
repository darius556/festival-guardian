# Prompturi AI video - Festival Guardian (v2)

Scrise cu skill-ul `.claude/skills/video` (smixs/visual-skills, CC BY 4.0, vezi `.claude/CREDITS.md`): dramaturgy.md -> universal-rules.md -> veo.md / kling.md. Fiecare cadru are: 3 detalii concrete (presiune de mediu, micro-actiune, ancora de sunet/motiv), o singura miscare de camera cu motiv, imagine finala numita.

## Cum se folosesc (pentru Claude-ul lui Martin)

- Platforma 1: **Veo 3 / 3.1** (Gemini, Flow sau Higgsfield -> Veo). Lipeste blocul **VEO** intreg, inclusiv `Audio:` / `SFX:` (audio nativ). 16:9, 1080p, 8 s.
- Platforma 2: **Kling 2.x / 3.0** (direct sau prin Higgsfield). Lipeste blocul **KLING**, iar linia `Negative field` merge in campul separat de negative prompt (fara "no").
- **Runway Gen-4 / Sora 2 / Luma**: foloseste textul VEO, sterge liniile `Audio:` / `SFX:` (Runway) si NU scrie nimic negativ in prompt ("no X" aduce X). Sora 2 accepta si audio: pastreaza liniile.
- Genereaza fiecare cadru de 2 ori, pastreaza varianta cu drona cea mai stabila si fara text/logo inventat. Salveaza `video/mac/A1.mp4 ... A11.mp4`.
- Fiecare clip AI primeste in montaj eticheta "Generat cu AI". Daca o platforma refuza (persoana cazuta, uniforme medicale): reformuleaza o data cu "resting on the ground", apoi treci pe urmatoarea.

## Cele 5 ancore ale filmului (nu le schimba intre cadre)

- **Emotie:** neliniste intr-o multime prea mare -> usurare. Nimeni nu tipa, nimeni nu alearga.
- **Motiv vizual:** pulsul rosu-alb al farului dronei (apare in A5, A6, A10; ecou cyan in A4 si A7).
- **Obiect ancora:** drona (identitate fixa mai jos).
- **Ruptura:** degetul operatorului apasa "Confirma" (A7). Omul decide, nu masina.
- **Imagine finala:** drona coboara in dock la rasarit, capacul se inchide, alta drona decoleaza din dock-ul vecin (A8).
- **Varf:** paramedicii intra in cercul de lumina de sub far (A6).

## Bloc de continuitate (lipit in FIECARE prompt unde apare obiectul - generatoarele nu au memorie)

- `DRONE` = a compact matte charcoal-grey enterprise quadcopter, four folding carbon arms, a dual-lens gimbal under the nose (one wide lens, one small square thermal lens), tiny green and red navigation LEDs on the arm tips, a small red-and-white strobe beacon under the belly, no logos, no markings.
- `DOCK` = a knee-high white weatherproof drone dock the size of a suitcase, a two-part clamshell lid that slides open sideways, a short antenna mast and a small status light, standing on a grey rubber mat on grass, no logos.
- `TOWER` = a slim white industrial mist tower about six meters tall, a ring of brass nozzles at the top, a cable running into the grass, a small status light at its base.
- `MEDICS` = two paramedics in dark-navy coveralls with silver reflective stripes on arms and legs, one carrying a red medical backpack, the other a folded orange scoop stretcher, filmed only from behind or in silhouette, no text on uniforms.
- `FESTIVAL` = a huge flat open grass field in July, wide dirt walkways radiating like spokes from a central crossing toward an arched main stage, purple bar tents on the sides, sparse trees at the edges, no sea, no beach.

## Negativ comun

- Veo / Sora / Runway: nu scrie negative in prompt; regulile sunt deja formulate pozitiv ("faces hidden", "plain uniforms").
- Kling negative field (copiaza la toate): `text, subtitles, watermark, logos, brand names, readable signs, recognizable faces, celebrities, cartoon, CGI look, oversaturated colors, fisheye, distorted hands, extra fingers, melted faces, extra propellers, morphing drone, flicker, jitter, sudden zoom`

---

## A1 - Caldura peste multime (0:04-0:10)
Ancore: presiune = aerul tremurand de caldura; micro-actiune = mana care isi face umbra la ochi; motiv = sticle goale ridicate.

**VEO**
```text
A vast festival crowd packed shoulder to shoulder on a flat open grass field under a white-hot July afternoon sun, about one hundred thousand people facing an arched main stage in the far distance, wide dirt walkways radiating between the crowd blocks. Heat shimmer bends the air above the heads so the stage wobbles like a mirage. In the foreground a few people fan themselves with paper flyers, one raised hand shields eyes from the sun, empty plastic water bottles are held up toward a bar tent. Extreme wide aerial shot, 24mm, the camera descends slowly and steadily from high altitude toward the crowd, motivated by the search for one point in the mass. Harsh overhead sun, bleached sky, hard short shadows, dust hanging in the light, palette of sun-bleached greens and dusty ochre with sweaty skin highlights. Documentary realism, natural film grain, faces too small to recognize. Ends on a dense block of heads directly below the camera, one empty gap where nobody stands.

Audio: muffled bass from the distant stage, a dense crowd murmur, a hot wind across a microphone.
SFX: (a single plastic bottle crushed by a hand at 5 seconds).
Duration: 8 seconds.
```
**KLING**
```text
Huge festival crowd on a flat grass field under harsh July afternoon sun, heat shimmer above heads, people fanning themselves with flyers, empty water bottles raised. Scene. arched main stage far away, dirt walkways radiating between crowd blocks, purple bar tents, dust in the air. Camera. slow steady aerial descent, 24mm. Lighting. hard overhead sun, short shadows, bleached sky. Atmosphere. oppressive heat, quiet tension, documentary realism, faces too small to recognize.
```

## A2 - Vederea termala: cineva a cazut (0:10-0:15)
Ancore: presiune = zgomotul de senzor si caldura care "infloreste"; micro-actiune = oamenii din jur care se feresc fara sa se uite; motiv = golul in jurul persoanei.

**VEO**
```text
Top-down thermal infrared footage looking straight down from a drone at a dense festival crowd at dusk, rendered in an ironbow palette that matches a heat map: bodies glow yellow and orange, the hottest packed cluster near the top of frame burns red-white, cooler dirt paths are deep purple, grass is near black. The camera drifts slowly sideways at constant speed along a straight patrol lane, as if mowing the field in parallel strips. In the center one heat shape lies horizontal and completely still while every shape around it keeps shifting; neighbours step around it, leaving a small dark ring of empty ground. Slight sensor grain, soft thermal blooming around heads, a faint rolling shutter wobble when the drone corrects in the wind. Clinical, technical, calm, real sensor look with no interface graphics. Ends with the still shape exactly at frame center as the drift stops.

Audio: the low steady hum of drone motors, wind across the microphone, the crowd far below reduced to a dull wash.
SFX: (a soft electronic tick at 6 seconds when the drift stops).
Duration: 6 seconds.
```
**KLING**
```text
Top-down thermal drone footage of a dense festival crowd at dusk, ironbow palette, bodies yellow and orange, densest cluster red-white, paths deep purple. One heat shape lies horizontal and completely still in the center while all others move around it, leaving an empty ring. Camera. slow steady lateral drift along a straight patrol lane, then stops with the still shape centered. Lighting. thermal only, soft blooming, sensor grain. Atmosphere. clinical, calm, real sensor footage.
```

## A3 - Drona de patrulare (0:28-0:34)
Ancore: presiune = ceata de scena prin care taie elicele; micro-actiune = gimbalul care se inclina singur; motiv = LED-urile verde/rosu.

**VEO**
```text
DRONE: a compact matte charcoal-grey enterprise quadcopter, four folding carbon arms, a dual-lens gimbal under the nose, tiny green and red navigation LEDs on the arm tips, a small red-and-white strobe beacon under the belly, no logos. It holds a steady hover thirty meters above a dirt walkway between two crowd blocks at blue hour, then glides forward along the walkway in a perfectly straight line. Propeller wash parts the stage haze into two slow curls. As it passes over the densest block the gimbal tilts down by itself, small and precise, like an eye glancing. Camera flies alongside at the same height and speed, 50mm, the crowd below as soft bokeh, pulsing blue and amber stage light behind. Cool blue-hour sky, warm amber light from below on the drone's belly, deep blacks. Calm, reliable, not threatening. Ends with the drone leaving frame right and its LEDs streaking.

Audio: steady motor hum panning left to right, distant bass from the stage, the crowd as a soft roar.
SFX: (a tiny servo whirr at 4 seconds as the gimbal tilts).
Duration: 6 seconds.
```
**KLING**
```text
Compact matte charcoal-grey enterprise quadcopter with four folding carbon arms, dual-lens gimbal under the nose, green and red arm LEDs, glides forward in a straight line thirty meters above a dirt walkway between crowd blocks at blue hour, gimbal tilts down by itself. Scene. stage haze curling from propeller wash, crowd as bokeh, blue and amber stage lights behind. Camera. side-by-side tracking at the same speed, 50mm. Lighting. cool blue sky, warm amber from below. Atmosphere. calm, precise, protective.
```

## A4 - Turnul de ceata porneste (0:48-0:53)
Ancore: presiune = soarele care arde ceafa; micro-actiune = capete ridicate, umeri care se lasa; motiv = luminita turnului trece din rosu in cyan.

**VEO**
```text
TOWER: a slim white industrial mist tower about six meters tall with a ring of brass nozzles on top and a small status light at its base, standing at the edge of a packed festival crowd in hard late-afternoon sun. A drone shadow sweeps across the grass at its base; one second later the status light switches from red to cyan and the nozzles exhale a wide fan of ultra-fine mist over the people. Sunlight turns the mist into a faint rainbow. People seen from behind tilt their heads up, close their eyes, drop their shoulders, one person pulls a damp T-shirt away from their neck. Droplets glitter in slow motion at fifty percent speed. Low-angle shot from inside the crowd, 35mm, slow push-in toward the tower, motivated by the mist reaching the lens. Warm amber sunlight, cool cyan mist, sun-bleached greens. Faces hidden by angle. Ends with fine droplets beading on the lens and the frame softening.

Audio: hot crowd murmur, then a pressurised hiss as the nozzles open, one collective relieved exhale.
SFX: (a soft click at 1 second as the status light changes).
Duration: 8 seconds.
```
**KLING**
```text
Slim white six-meter mist tower with brass nozzles at the edge of a packed festival crowd in hard afternoon sun. A drone shadow crosses the grass, the base light turns from red to cyan, the nozzles spray a wide fan of fine mist, small rainbow in the sun. People seen from behind tilt heads up and drop their shoulders. Camera. low angle from inside the crowd, slow push-in, 35mm, slow motion. Lighting. warm amber sun, cool cyan mist. Atmosphere. relief, care.
```

## A5 - Farul: aici e (1:30-1:36)
Ancore: presiune = ceata de scena care face fasciculul vizibil; micro-actiune = oamenii care fac un pas inapoi si arata in sus; motiv = pulsul rosu-alb.

**VEO**
```text
DRONE: a compact matte charcoal-grey enterprise quadcopter, four folding carbon arms, dual-lens gimbal, a red-and-white strobe beacon under the belly. At night it holds a locked hover twenty meters above one exact spot in a festival crowd. The beacon pulses red, white, red, white in a slow steady rhythm, the beam visible as a cone through the stage haze, painting a three-meter circle of light on the trampled grass. Around the circle festival-goers, seen in silhouette from behind, step back without being told and point upward, opening a clear path toward the edge of the crowd. Low-angle shot from inside the crowd, 35mm, slow crane up toward the drone, motivated by the eyes of the crowd lifting. Stage lights dimmed and far out of focus so the beacon dominates, red-white light on raised arms, deep black sky. Ends with the drone centered, beacon at full white, the circle on the ground empty and clear.

Audio: the crowd quieting to a murmur, the music muffled and distant, the drone hum overhead.
SFX: (a short soft electronic chirp on every white pulse).
Duration: 6 seconds.
```
**KLING**
```text
Charcoal-grey enterprise quadcopter holds a locked hover twenty meters above a festival crowd at night, red-and-white strobe beacon under it pulsing slowly, beam visible through haze, lighting a circle on the grass. Silhouetted people step back and point up, opening a path. Camera. low angle from inside the crowd, slow crane up, 35mm. Lighting. red-white beacon dominant, stage lights dim and out of focus, black sky. Atmosphere. this is the exact spot, help is coming.
```

## A6 - Echipajul intra in cerc (1:36-1:41) - VARFUL
Ancore: presiune = fasciculul rosu-alb care bate pe dungile reflectorizante; micro-actiune = o mana care atinge un umar ca sa treaca; motiv = farul in partea de sus a cadrului.

**VEO**
```text
MEDICS: two paramedics in dark-navy coveralls with silver reflective stripes, one carrying a red medical backpack, the other a folded orange scoop stretcher, filmed only from behind. They move fast but controlled through a parting festival crowd at night, one gently touching a shoulder to pass. High above them, in the top of the frame, a drone's red-and-white beacon pulses and guides them; every white pulse flashes across their reflective stripes. Handheld tracking shot from behind at shoulder height, 35mm, slight natural shake, following their pace. They step into a bright circle of beacon light on the grass and kneel at its edge, the backpack zip already opening. Stage lights as soft bokeh, faces always hidden, plain uniforms with no text. Urgent, professional, no panic. Ends with both medics kneeling inside the circle of light, the beacon steady above.

Audio: fast footsteps on dry grass, the crowd murmur parting, muffled distant music.
SFX: (a backpack zip ripping open at 6 seconds).
Duration: 6 seconds.
```
**KLING**
```text
Two paramedics in dark-navy coveralls with silver reflective stripes, one with a red medical backpack, one with an orange scoop stretcher, seen only from behind, move fast through a parting festival crowd at night toward a red-white drone beacon pulsing above, the pulses flashing on their stripes. They step into the circle of light and kneel. Camera. handheld tracking from behind, shoulder height, 35mm. Lighting. beacon red-white, stage bokeh. Atmosphere. urgent, controlled, professional.
```

## A7 - Operatorul confirma (1:20-1:30) - RUPTURA
Ancore: presiune = lumina rece a monitorului intr-o camera intunecata; micro-actiune = degetul care ezita o fractiune, apoi apasa; motiv = cardul rosu de alerta si chenarul portocaliu al hartii (ca in aplicatia noastra).

**VEO (text-to-video)**
```text
A dim emergency dispatch room at night. Over-the-shoulder shot from behind a dispatcher in a dark uniform, face never visible. On a wide dark monitor: a near-black dashboard with a large map framed by a thin orange border, small glowing yellow and orange dots over green, a narrow right-hand panel with a red-outlined alert card and a small live aerial video inset, a wide red button under the inset; all writing on the screen is soft and unreadable. The dispatcher's right hand rests on the mouse, the index finger hovers, hesitates for half a second, then presses. The red alert card on the screen turns from red to calm green. Slow push-in over the shoulder, 50mm, motivated by the decision. Cool monitor glow on the shoulder and knuckles, the rest of the room in darkness, one standby LED blinking cyan in the background. Ends on the hand releasing the mouse.

Audio: room tone, a faint radio crackle, slow breathing.
SFX: (one decisive mouse click at 4 seconds, followed by a soft confirmation tone).
Duration: 8 seconds.
```
**VEO 3.1 cu imagine de referinta (recomandat: arata aplicatia reala)** - incarca `ui3.png` (captura noastra cu alerta "Persoana cazuta") ca ingredient:
```text
The dashboard from reference_1 is displayed on a wide monitor in a dim emergency dispatch room at night; use only the screen layout and colors from reference_1, ignore its exact text. Over-the-shoulder shot from behind a dispatcher in a dark uniform, face never visible. The dispatcher's index finger hovers over the mouse, hesitates for half a second, then presses; the red alert card on the screen turns green. Slow push-in, 50mm. Cool monitor glow on shoulder and knuckles, room in darkness.

Audio: room tone, faint radio crackle.
SFX: (one mouse click at 4 seconds, then a soft confirmation tone).
Duration: 8 seconds.
```
**KLING**
```text
Over-the-shoulder shot of a dispatcher in a dark uniform, face hidden, in a dim dispatch room at night, in front of a wide monitor showing a near-black dashboard with an orange-bordered map of glowing yellow and orange dots, a red alert card and a small live aerial inset, screen writing unreadable. The index finger hesitates, then clicks; the red card turns green. Camera. slow push-in, 50mm. Lighting. cool screen glow, darkness around. Atmosphere. a human makes the final call.
```

## A8 - Rotatia la rasarit (1:48-1:52) - IMAGINEA FINALA
Ancore: presiune = roua si ceata joasa; micro-actiune = capacul care se inchide; motiv = luminita dock-ului (cyan = incarcare).

**VEO**
```text
DOCK: two knee-high white weatherproof drone docks the size of suitcases, side by side on grey rubber mats at the quiet edge of a festival field at sunrise, each with a sliding clamshell lid and a short antenna mast. DRONE: compact matte charcoal-grey quadcopters with four folding carbon arms. On the left dock the lid slides open and a fresh drone lifts off vertically and climbs out of frame. A second, tired drone descends slowly from above, lands precisely on the right dock, propellers wind down, and the lid slides shut over it; its status light turns cyan. Low golden-pink light, long shadows, dew on the grass, a thin layer of ground mist, the empty stages and scattered cups far behind out of focus. Locked-off tripod shot, 50mm, very slow push-in. Quiet, the night is over, everyone went home. Ends on the closed dock glowing cyan in the sunrise.

Audio: morning birds, a soft breeze, motors spinning down to silence.
SFX: (a soft mechanical latch at 6 seconds as the lid closes).
Duration: 8 seconds.
```
**KLING**
```text
Two white suitcase-sized drone docks on grey rubber mats at the edge of an empty festival field at sunrise. One lid slides open and a charcoal-grey quadcopter takes off; a second identical drone lands on the other dock, propellers stop, the lid slides shut, the status light turns cyan. Scene. dew, low ground mist, empty stages far behind. Camera. locked-off, very slow push-in, 50mm. Lighting. low golden-pink sun, long shadows. Atmosphere. calm, the system takes care of itself.
```

---

## Cadre noi, specifice produsului

## A9 - Flota decoleaza (pentru 0:20-0:35, inainte de harta)
Ancore: presiune = vantul de la elice care culca iarba; micro-actiune = capacele care se deschid pe rand; motiv = luminile docurilor care trec din cyan in alb.

**VEO**
```text
DOCK: a row of five knee-high white weatherproof drone docks on grey rubber mats along the edge of a festival field in late afternoon, each with a sliding clamshell lid and a short antenna mast. One after another, from left to right, half a second apart, the lids slide open and status lights switch from cyan to white. DRONE: compact matte charcoal-grey quadcopters with four folding carbon arms rise vertically out of each dock, rotor wash flattening the grass in circles, and climb away toward a huge crowd and an arched stage in the distance, spreading out in different directions like a formation. Low wide shot at grass level, 24mm, static, motivated by letting the fleet leave the frame. Warm low sun from behind the docks, long shadows, dust lifting, crowd hazy in the background. Ends on five empty open docks and five dots in the sky.

Audio: rising chord of motors starting one by one, wind, the festival far away.
SFX: (five soft latch clicks in rhythm, one per dock).
Duration: 8 seconds.
```
**KLING**
```text
A row of five white suitcase-sized drone docks at the edge of a festival field in late afternoon. Lids open one after another left to right, lights turn from cyan to white, charcoal-grey quadcopters rise vertically, rotor wash flattens the grass, they fly off and spread out over a distant crowd. Camera. static low wide shot at grass level, 24mm. Lighting. warm low sun behind, long shadows, dust. Atmosphere. coordinated, autonomous, calm power.
```

## A10 - Drona coboara sa verifice (pentru 1:05-1:20, "Investigheaza")
Ancore: presiune = curentul de aer care misca hainele de jos; micro-actiune = mana persoanei de jos care se misca usor (e constienta); motiv = primul puls al farului.

**VEO**
```text
DRONE: a compact matte charcoal-grey enterprise quadcopter, four folding carbon arms, dual-lens gimbal, red-and-white strobe beacon under the belly. At dusk it drops smoothly from forty meters to fifteen meters above a festival crowd and stops in a precise hover. Seen from slightly above and behind the drone, 35mm, we look down past its arms: below, a small empty ring in the crowd, a young person resting on the grass on their side, face turned away, a friend kneeling beside them, one hand on their shoulder; the resting person's fingers move slightly. Rotor wash ripples T-shirts below. The camera follows the descent and settles, motivated by the drone's own approach. The beacon gives its first slow red pulse, then white. Blue-hour sky, amber stage glow from the side, red-white light spreading on the grass. Serious, careful, no panic. Ends on the first white pulse lighting the ring.

Audio: motors lowering in pitch during the descent, the crowd noise below, the friend's muffled voice.
SFX: (a soft electronic tone at 5 seconds as the beacon starts).
Duration: 6 seconds.
```
**KLING**
```text
Charcoal-grey enterprise quadcopter descends from forty to fifteen meters above a festival crowd at dusk and stops in a precise hover. View from above and behind the drone: below, an empty ring in the crowd, a young person resting on their side on the grass, face turned away, a friend kneeling beside them, fingers moving slightly. The beacon starts pulsing red then white. Camera. follows the descent and settles, 35mm. Lighting. blue hour, amber stage glow, red-white beacon. Atmosphere. careful, serious.
```

## A11 - Parintele doarme linistit (inainte de cardul final, 1:52)
Ancore: presiune = intunericul si ceasul care trece de 1 noaptea; micro-actiune = mana care intoarce telefonul cu fata in jos; motiv = lumina calda a telefonului (ultima lumina, apoi negru).

**VEO**
```text
A quiet dark bedroom at night in a Romanian apartment block, a phone lying face up on a wooden nightstand next to a glass of water and reading glasses. The phone screen lights up softly with a calm, unreadable notification in warm white; the light falls on the edge of a pillow and a parent's hand resting on the duvet, face out of frame. The hand reaches over slowly, turns the phone face down, and settles back. The room goes dark except for a thin stripe of streetlight through the curtains moving gently in a breeze. Static close-medium shot at nightstand height, 50mm, shallow depth of field, no camera movement, motivated by stillness. Warm phone glow, cool blue streetlight, deep shadows. Calm, safe, tender. Ends on the dark phone and the parent's hand relaxing.

Audio: room tone, a faint distant car passing, one slow exhale.
SFX: (a soft single vibration at 1 second; a quiet tap of the phone on wood at 5 seconds).
Duration: 6 seconds.
```
**KLING**
```text
Dark bedroom at night, a phone on a wooden nightstand next to a glass of water lights up with a calm unreadable notification; the glow touches a parent's hand on the duvet, face out of frame. The hand turns the phone face down and relaxes. A stripe of streetlight through curtains moves gently. Camera. static, nightstand height, 50mm, shallow depth of field. Lighting. warm phone glow, cool blue streetlight. Atmosphere. calm, safe, tender.
```

---

## Unde intra in montaj (propunere; decizia e la montaj)

| Timp | Cadru |
|---|---|
| 0:04-0:10 | A1 |
| 0:10-0:15 | A2 |
| 0:20-0:24 | A9, apoi raw flota |
| 0:28-0:34 | A3 (optional peste raw) |
| 0:48-0:53 | A4 |
| 1:05-1:10 | A10, apoi raw alerta + Investigheaza |
| 1:20-1:30 | A7 (sau raw operator) |
| 1:30-1:36 | A5 |
| 1:36-1:41 | A6 |
| 1:48-1:52 | A8 |
| 1:52-1:56 | A11, apoi cardul "Siguranta pentru fiecare copil de 15 ani." |

## Verificare inainte de livrare (din skill, dramaturgy.md 15)
- Fiecare cadru: o singura miscare de camera, cu motiv. Da.
- Fiecare cadru: presiune de mediu + micro-actiune + sunet/motiv. Da (vezi "Ancore").
- 5 ancore numite, varf (A6) separat de imaginea finala (A8). Da.
- Respinge un clip daca: drona isi schimba forma/numarul de elice, apar litere sau logo-uri inventate, fete recognoscibile.
