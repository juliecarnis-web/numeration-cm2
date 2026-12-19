#!/usr/bin/env node
// Chiffre le contenu de l'espace enseignant avec VOTRE mot de passe.
//   npm run chiffrer            (le mot de passe s'affiche EN CLAIR pendant la frappe, puis on vous demande de le confirmer : o/n)
// Entrée  : prive/exercices.mjs, prive/img/*.jpg (s'il y en a), prive/manuel.pdf   (dossier ignoré par git, jamais publié)
// Sortie  : public/prof/cle.json, public/prof/exos.bin, public/prof/manuel.bin   (illisibles sans le mot de passe)
// Pour changer de mot de passe : relancez simplement la commande, puis git add / commit / push.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { webcrypto as crypto } from 'node:crypto';
import readline from 'node:readline';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PRIV = join(ROOT, 'prive'), OUT = join(ROOT, 'public/prof');
const ITER = 310000;

// Saisie VISIBLE : sur votre ordinateur, vous voyez exactement ce qui est enregistré (un caractère perdu par le
// terminal — touche morte ^ ¨, touche Option… — se voit tout de suite). Tapez « clear » ensuite pour effacer l'écran.
function ask(q) {
  return new Promise((res) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl.question(q, (a) => { rl.close(); res(a); });
  });
}
const count = (s) => [...s].length;

let pw = process.env.MDP;
if (pw) pw = pw.trim();
else {
  console.log('Le mot de passe s’affiche en clair pendant la frappe, pour que vous puissiez le vérifier.');
  pw = await ask('Nouveau mot de passe de l’espace enseignant : ');
  if (pw !== pw.trim()) { pw = pw.trim(); console.log('(Espaces au début ou à la fin retirées.)'); }
  if (count(pw) < 10) { console.error(`✗ « ${pw} » ne fait que ${count(pw)} caractères : choisissez un mot de passe d’au moins 10 caractères (une phrase courte, par exemple). Rien n’a été modifié.`); process.exit(1); }
  console.log(`\nMot de passe enregistré : « ${pw} »  (${count(pw)} caractères)`);
  const ok = (await ask('Est-ce exactement le mot de passe voulu ? (o/n) : ')).trim().toLowerCase();
  if (!['o', 'oui', 'y', 'yes'].includes(ok)) { console.error('✗ Rien n’a été modifié. Relancez « npm run chiffrer ».'); process.exit(1); }
}
if (!pw || count(pw) < 10) { console.error('✗ Choisissez un mot de passe d’au moins 10 caractères (une phrase courte, par exemple).'); process.exit(1); }

// Sel propre à cette application : préfixe « cm2-numeration-prof: » + 16 octets aléatoires (nouveau à chaque chiffrement).
const SALT_PREFIX = new TextEncoder().encode('cm2-numeration-prof:');
const salt = new Uint8Array([...SALT_PREFIX, ...crypto.getRandomValues(new Uint8Array(16))]);
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITER }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
async function seal(bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes));
  const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return out;
}
const b64 = (u8) => Buffer.from(u8).toString('base64');

// Exercices : les images privées sont incluses dans le fichier chiffré.
const { EXERCICES, CHAPITRES } = await import(pathToFileURL(join(PRIV, 'exercices.mjs')).href + `?t=${Date.now()}`);
const uri = (f) => `data:image/jpeg;base64,${readFileSync(join(PRIV, 'img', f)).toString('base64')}`;
// Dimensions d'une image JPEG (marqueur SOF) : pour l'afficher sans la flouter (≥ 150 ppp à l'impression).
function dimsJpeg(f) {
  const b = readFileSync(join(PRIV, 'img', f));
  for (let i = 2; i < b.length;) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
    i += 2 + len;
  }
  throw new Error(`Image illisible : prive/img/${f}`);
}
const exos = EXERCICES.map((e) => {
  const docs = e.docs?.map((d) => (d.img ? { ...d, src: uri(d.img), ...dimsJpeg(d.img) } : d));
  return { ...e, ...(docs ? { docs } : {}), ...(e.banner ? { banner: uri(e.banner) } : {}), ...(e.img ? { img: uri(e.img) } : {}) };
});
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'exos.bin'), await seal(new TextEncoder().encode(JSON.stringify({ CHAPITRES, EXERCICES: exos }))));
let manuel = false;
if (existsSync(join(PRIV, 'manuel.pdf'))) { writeFileSync(join(OUT, 'manuel.bin'), await seal(readFileSync(join(PRIV, 'manuel.pdf')))); manuel = true; }
writeFileSync(join(OUT, 'cle.json'), JSON.stringify({ v: 1, iter: ITER, salt: b64(salt), check: b64(await seal(new TextEncoder().encode('numeration-cm2'))), manuel, n: exos.length }, null, 1));
// Contrôle : on rouvre ce qui vient d'être écrit avec le mot de passe saisi.
const m = JSON.parse(readFileSync(join(OUT, 'cle.json'), 'utf8'));
const base2 = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
const key2 = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: Buffer.from(m.salt, 'base64'), iterations: m.iter }, base2, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
const chk = Buffer.from(m.check, 'base64');
await crypto.subtle.decrypt({ name: 'AES-GCM', iv: chk.subarray(0, 12) }, key2, chk.subarray(12));
console.log(`✓ Espace enseignant chiffré : ${exos.length} exercices${manuel ? ' + le manuel complet' : ''} → public/prof/`);
console.log(`✓ Contrôle réussi : ce mot de passe (${count(pw)} caractères) ouvre bien l’espace enseignant.`);
console.log('  Notez-le maintenant dans un endroit sûr, puis tapez « clear » pour effacer l’écran.');
console.log('  Prochaine étape : git add . && git commit -m "Nouveau mot de passe" && git push');
