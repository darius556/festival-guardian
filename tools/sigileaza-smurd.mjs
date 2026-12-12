// tools/sigileaza-smurd.mjs: cripteaza datele operative SMURD (AES-256-GCM, cheie derivata PBKDF2-SHA256) in smurd-date.js.
// Rulare: node tools/sigileaza-smurd.mjs <date.json> [cheie]  (fara cheie genereaza una noua si o afiseaza o singura data).
// Datele in clar si cheia NU intra in repo; in repo ajunge doar smurd-date.js (text criptat). echipaj.js il decripteaza cu cheia.
import { readFileSync, writeFileSync } from 'node:fs';

const ITERATII = 310000;            // PBKDF2: recomandarea OWASP 2023 pentru SHA-256
const LITERE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // fara 0/O si 1/I, usor de dictat
const GRUPURI = 5, PE_GRUP = 4;     // 20 de caractere aleatoare = 100 de biti

const b64 = (buf) => Buffer.from(buf).toString('base64');
const normalizeaza = (cod) => cod.toUpperCase().replace(/[^A-Z0-9]/g, ''); // la fel ca in echipaj.js

function cheieNoua() {
  const octeti = crypto.getRandomValues(new Uint8Array(GRUPURI * PE_GRUP));
  const litere = Array.from(octeti, (o) => LITERE[o % LITERE.length]).join(''); // 256 % 32 = 0: fara deplasare
  return 'SMURD-' + litere.match(new RegExp('.{' + PE_GRUP + '}', 'g')).join('-');
}

const [fisier, cheieData] = process.argv.slice(2);
if (!fisier) { console.error('Folosire: node tools/sigileaza-smurd.mjs <date.json> [cheie]'); process.exit(1); }
const text = JSON.stringify(JSON.parse(readFileSync(fisier, 'utf8')));
const cheie = cheieData || cheieNoua();
const sare = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const baza = await crypto.subtle.importKey('raw', new TextEncoder().encode(normalizeaza(cheie)), 'PBKDF2', false, ['deriveKey']);
const aes = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: sare, iterations: ITERATII, hash: 'SHA-256' }, baza,
  { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const date = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes, new TextEncoder().encode(text));
writeFileSync(new URL('../smurd-date.js', import.meta.url),
  '// smurd-date.js: datele operative SMURD, criptate AES-256-GCM (generat de tools/sigileaza-smurd.mjs; nu editati de mana).\n' +
  '// Fara cheia de acces de la organizator textul nu poate fi citit. Cheia nu e in repo.\n' +
  'window.DATE_SMURD = ' + JSON.stringify({ sare: b64(sare), iv: b64(iv), iteratii: ITERATII, date: b64(date) }) + ';\n');
console.log('smurd-date.js scris.' + (cheieData ? '' : '\nCHEIE NOUA (pastreaz-o, nu o pune in repo): ' + cheie));
