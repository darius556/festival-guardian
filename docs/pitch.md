# Pitch final (4 minute) - Festival Guardian

Echipa DMT · HACKSTAGE Bucuresti · Darius si Martin.

## 0:00-0:25 · Darius · Slide 1-2 (Problema)
La Beach, Please 2024 au fost 1.500+ interventii medicale si 99 de lesinuri; la Untold 2016, 1.640 asistati si 35 spitalizati. Pentru SMURD, partea grea nu e tratamentul, ci sa gasesti rapid un om cazut intr-o multime fierbinte si sa opresti o strivire inainte sa inceapa.

## 0:25-0:55 · Martin · Slide 3 (Solutia)
Festival Guardian are trei mecanisme. Sase drone termice pe sectoare si doua rezerve calculeaza harta de risc: 50% WBGT, 30% densitate, 20% stationare. Zonele rosii pornesc turnuri de ceata la sol plasate matematic (~4.600 m2 per tun 30 m); dronele nu cara apa, iar peste 3 oameni/m2 ceata se blocheaza si apare Deschideti culoar. Om in bucla: AI-ul doar semnaleaza, operatorul SMURD decide, fara recunoastere faciala.

## 0:55-1:25 · Darius · Slide 4 / Demo (12:00-12:35)
Pornim simularea live: 100.000 de oameni, seed 42, 6 drone si 10 turnuri. Pe tasta T vedeti camera termica. La 12:32, D2 gaseste un om nemiscat 3 minute in soare. Suna apelul cu livestream: operatorul vede ca doarme pe patura si apasa Alarma falsa. La umbra nu apare nicio alerta.

## 1:25-1:55 · Darius · Demo (13:00-13:46)
La 13:00, Bar 1 intra in rosu (densitate sigura): turnurile pornesc ceata (-3 C), iar ecranul LED al scenei arata galben-portocaliu spre apa si umbra. La 13:31, fata scenei trece de 3/m2 (varf 7/m2): fara ceata, apare Deschideti culoar pe consola si pe ecranul scenei.

## 1:55-2:15 · Martin · Demo (13:36-13:40)
La 13:36, D2 coboara sub 30% baterie: rezerva D7 o schimba din zbor pe Sector 2. Fiecare drona pastreaza drumul plus 15% rezerva, geofence 5 m de scena si turnuri, iar la vant peste 12 m/s raman la sol. Acoperire medie a multimii 99,8%, minima 96%.

## 2:15-2:55 · Darius · Demo (14:02-14:12)
La 14:02, cineva cade la Bar 2. D6 ajunge in 1 minut, suna consola si telefonul juratului. Apasam Confirma: D6 coboara la 8 m ca far rosu-albastru cu beep, misiunea pleaca spre echipajul SMURD 1, care ajunge in 7 minute. Rezolvat.

## 2:55-3:35 · Martin · Raport + Slide 5 (Hardware si legal)
Raportul organizatorului arata 10 zboruri, 39 km, graficul WBGT/densitate, Top 3 zone si recomandari PDF. Hardware real: DJI Dock 3 + Matrice 4TD (54 min zbor lab, 27 min incarcare 15-95%, termic 640x512, IP55), ~7 drone si 7 docuri per 10 ha. Doua faze: Faza 1 imediat cu camere fixe si turnuri; Faza 2 cu drone dupa AACR (EU 2019/947) si GDPR DPIA.

## 3:35-4:00 · Darius · Slide 6 (Concluzie)
Prototipul ruleaza offline in Chrome si Safari, zero librarii, 13/13 teste automate trecute. Festival Guardian: mai putine lesinuri, zero busculade, medici direct la pacient. AI-ul semnaleaza, omul decide. Multumim.
