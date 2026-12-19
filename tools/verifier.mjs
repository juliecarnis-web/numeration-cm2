#!/usr/bin/env node
// Vérifie un mot de passe sur la version chiffrée de votre dossier (public/prof/), et que cette version est bien
// celle envoyée sur GitHub (donc celle de votre site après le déploiement Vercel).
//   npm run verifier
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { webcrypto as crypto } from 'node:crypto';
import { execSync } from 'node:child_process';
import readline from 'node:readline';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CLE = join(ROOT, 'public/prof/cle.json');
if (!existsSync(CLE)) { console.error('✗ Pas de public/prof/cle.json : lancez d’abord « npm run chiffrer ».'); process.exit(1); }
const m = JSON.parse(readFileSync(CLE, 'utf8'));

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
let pw = process.env.MDP ?? await new Promise((r) => rl.question('Mot de passe à vérifier (visible) : ', r));
rl.close();
const tries = [...new Set([pw, pw.trim()])].filter(Boolean);
let good = null;
for (const t of tries) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(t.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: Buffer.from(m.salt, 'base64'), iterations: m.iter }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const c = Buffer.from(m.check, 'base64');
  try { await crypto.subtle.decrypt({ name: 'AES-GCM', iv: c.subarray(0, 12) }, key, c.subarray(12)); good = t; break; } catch { /* suivant */ }
}
console.log(good ? `✓ C’est le bon mot de passe pour la version chiffrée de ce dossier (${[...good].length} caractères).`
  : `✗ Ce mot de passe (${[...pw].length} caractères) n’ouvre PAS la version chiffrée de ce dossier. Solution : « npm run chiffrer » avec un nouveau mot de passe, puis git add / commit / push.`);

// La version de ce dossier est-elle celle de GitHub (et donc du site) ?
const sh = (c) => { try { return execSync(c, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return null; } };
if (sh('git rev-parse --is-inside-work-tree') === 'true') {
  sh('git fetch --quiet');
  const local = sh('git status --porcelain public/prof');
  const remote = sh('git rev-parse --abbrev-ref --symbolic-full-name @{u}');
  const differs = remote ? sh(`git diff --quiet ${remote} -- public/prof && echo same || echo diff`) : null;
  if (local) console.log('⚠ public/prof/ a changé depuis le dernier envoi : faites git add . / git commit / git push, sinon le site garde l’ancien mot de passe.');
  else if (differs === 'diff') console.log('⚠ La version chiffrée sur GitHub est différente de celle de ce dossier : faites git push (ou git pull si vous avez chiffré depuis un autre ordinateur).');
  else if (differs === 'same') console.log('✓ Cette version chiffrée est bien celle de GitHub : après le déploiement Vercel (1 à 2 minutes), c’est celle du site.');
}
process.exit(good ? 0 : 1);
