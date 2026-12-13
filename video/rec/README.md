# Inregistrare film.html -> mp4 (pentru Gemini/Codex)
- film.html ruleaza singur 120 s (titluri, ecran final). Totul local, fara internet.
- Cel mai simplu: deschide film.html pe Mac-ul M1 (GPU bun), fullscreen 1920x1080, Cmd+Shift+5, 2 min. Fara muzica pe fundal, se pune dupa.
- Muzica: ffmpeg -i film.mov -i sunet-reclama.m4a -map 0:v -map 1:a -c:v libx264 -crf 20 -c:a aac -shortest -af "afade=t=out:st=115:d=5" film.mp4
- Headless (cloud, fara GPU) = 4 fps; frames.js foloseste page.clock (timp virtual) + screenshot pe cadru, merge dar e lent.
- qr.png lipseste (404) in film.html.
