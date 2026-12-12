# EXPLAINED: the code in plain words (newest at the bottom)

Every AI adds an entry after every change. Humans read this to understand the code and to answer the jury.
Format (English, Romanian if the human prefers):

## HH:MM  A|B  file.js  short title
- **What changed:** 1-2 sentences, no jargon.
- **Why:** which part of the demo it makes possible.
- **Test it:** what to click / what you should see in the browser.
- **Key words:** the 1-3 function or variable names worth knowing (e.g. `calculeazaScorZona`: gives each 10 m square a 0-100 risk score).

---

## 10:50  A  index.html + lume.js  base page and loop
- **What changed:** A page with the 1000x600 map canvas, a side panel and a Start button. lume.js creates `Festival`, a seeded random generator, the day clock (12:00 to 15:00) and one loop that runs 10 times a second.
- **Why:** B and every other file plug into this loop; nothing moves without it.
- **Test it:** double-click index.html in Chrome, click Start, F12 Console: type `Festival.timp.min` twice a few seconds apart, the number grows (720 = 12:00).
- **Key words:** `Festival.pasi`: list of update functions the loop calls each step; `Festival.rand`: seeded random, use instead of Math.random.
