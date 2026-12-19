// Espace enseignant : exercices fidèles au manuel (prive/manuel.txt), nombres recalculés à partir du support, bouliers comparés à la mesure faite
// sur les pages (prive/mesures-bouliers.json), corrections complètes, lecture des sélections, sécurité. Aucune réponse n'est écrite ici (dépôt public).
// MDP=… node tests/prof.mjs vérifie en plus que le coffre s'ouvre. Sans le dossier prive/, seuls la sélection et la sécurité sont testés.
import { readFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { webcrypto as crypto } from 'node:crypto';
import { parseSelection, construire, chapOf } from '../public/js/num/manuel.js';
import { correctionHtml, reponseHtml } from '../public/js/num/exo.js';
import { verso, cahier } from '../public/js/num/verso.js';
import { byId } from '../public/js/content/notions.js';
import { enLettres } from '../public/js/rep/lettres.js';

let ok = 0; const fails = [];
const t = (nom, c) => { if (c) ok++; else fails.push(nom); };
const U = (f) => new URL(`../${f}`, import.meta.url), lit = (f) => readFileSync(U(f), 'utf8');
const prive = existsSync(U('prive/exercices.mjs'));
let EXERCICES = Array.from({ length: 140 }, (_, k) => ({ n: String(k).padStart(2, '0') })), CHAPITRES = {};
if (prive) {
  ({ EXERCICES, CHAPITRES } = await import('../prive/exercices.mjs'));
  const CH = Object.keys(CHAPITRES).map(Number), mes = JSON.parse(lit('prive/mesures-bouliers.json'));
  t('10 exercices par chapitre, dans l’ordre', EXERCICES.map((e) => Number(e.n)).join() === CH.flatMap((c) => Array.from({ length: 10 }, (_, k) => c * 10 + k)).join());
  // ── Textes du manuel : sans les repères « 12 a) b) c) », les espaces ni les coquilles corrigées ──
  const ECARTS = [['Ecris', 'Écris'], ['judsqu’à', 'jusqu’à'], ['Complète pour faire 1 000 000', 'Complète pour faire 1 000 000.'], ['Connaitre', 'Connaître'], ['Calculer avec les fractions (1)', 'Calculer avec des fractions'],
    ['Pour chaque nombre : Écris', 'Pour chaque nombre : écris'], ['1000 000', '1 000 000'],
    ['sur une droite graduée', 'sur la droite graduée'], ['Placer les nombres', 'Placer des nombres'], ['Donner la valeur approchée', 'Donner une valeur approchée'], ['aux points demandés', 'aux points demandés.']]; // écarts voulus (README)
  const net = (s) => s.replace(/'/g, '’').replace(/[\s  ]+/g, '');
  let M = net(lit('prive/manuel.txt').split('\n').map((l) => l.replace(/^\s*\d{2,3}\s+(?=a\))/, ' ').replace(/\b[abc]\)/g, ' ')).join('\n'));
  for (const [a, b] of ECARTS) M = M.split(net(a)).join(net(b));
  for (const c of CH) { t(`chapitre ${c} : titre du manuel`, M.includes(net(CHAPITRES[c].titre))); t(`chapitre ${c} : consigne du manuel`, M.includes(net(`Consigne : ${CHAPITRES[c].consigne}`))); }
  const total = (x) => (x.boulier ?? x.compteur ?? (x.cartons ? x.cartons.reduce((a, [v, n]) => a + v * n, 0) : x.etiquettes.reduce((a, [n, r]) => a + n * 10 ** r, 0)));
  const MOTS = { 'unité': 0, dizaine: 1, centaine: 2, millier: 3, 'dizaines de milliers': 4, 'centaines de milliers': 5 };
  const sansEsp = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[\s  ]/g, '');
  // ── Chapitres 0 à 2 : supports ──
  for (const e of EXERCICES.slice(0, 30)) {
    const c = Number(chapOf(e.n)), X = construire(e, CHAPITRES[c]);
    e.items.forEach((it, k) => {
      const nm = `${e.n} ${'abc'[k]})`, { P, enonce } = X[k], cor = sansEsp(correctionHtml(P));
      t(`${nm} : valeur du support`, total(it) === it.rep && P.v === String(it.rep));
      if (it.boulier !== undefined) { t(`${nm} : boulier mesuré sur la page`, mes[`${e.n}${'abc'[k]}`] === (it.man ?? it.boulier)); t(`${nm} : 10 tiges dessinées`, (enonce.match(/class="rod/g) || []).length === 10 || (enonce.match(/<line /g) || []).length === 10); }
      if (it.cartons) { t(`${nm} : nombre de cartons dessinés`, (enonce.match(/class="carton"/g) || []).length === it.cartons.reduce((a, x) => a + x[1], 0)); t(`${nm} : cartons dans l’ordre 1 000, 100, 10, 1`, it.cartons.every((x, i) => !i || x[0] < it.cartons[i - 1][0])); }
      if (it.txt) { // texte recopié (ou variante), et relu mot à mot
        t(`${nm} : texte fidèle`, M.includes(net(it.man ?? it.txt)));
        const lu = [...it.txt.matchAll(/(\d+) ((?:dizaines|centaines) de milliers|unités?|dizaines?|centaines?|milliers?)/g)].reduce((a, m) => a + Number(m[1]) * 10 ** (MOTS[m[2]] ?? MOTS[m[2].replace(/s$/, '')]), 0); t(`${nm} : texte relu`, lu === it.rep);
      }
      const att = c === 2 ? 1e6 - it.rep : it.rep; t(`${nm} : réponse dans la correction`, cor.includes(String(att)) && P.etapes.length === 4);
      if (c < 2) t(`${nm} : réponse en lettres`, P.champs.some((x) => x.type === 'lettres'));
      t(`${nm} : aucune réponse dans l’énoncé`, !sansEsp(enonce).includes(String(it.rep)) || it.compteur !== undefined);
    });
  }
  // ── Chapitres 3 à 13 : les nombres du manuel, ni plus ni moins (les fractions en image du chapitre 5 et les droites du chapitre 10 ont été relues sur les pages) ──
  const SEC = lit('prive/manuel.txt').split(/Consigne : /).slice(1);
  for (const c of [3, 4, 6, 7, 8, 9, 11, 12, 13]) {
    const reste = [...SEC[c].replace(/NUMÉRATION[\s\S]*$/, '').matchAll(/(?<![\d,])\d{1,3}(?: \d{3})+(?:,\d+)?(?!\d)|\d+(?:,\d+)?/g)].map((m) => m[0].replace(/ /g, '')), manque = [];
    const L = []; const add = (x) => (Array.isArray(x) ? x.forEach(add) : L.push(String(x).replace(/ /g, '')));
    for (const e of EXERCICES.slice(c * 10, c * 10 + 10)) { if (e.n !== '90') add(e.n); for (const it of e.items) { add(it.man ?? it.v ?? it.nombres ?? it.frac ?? it.dec ?? it.somme ?? it.decomp ?? it.forme ?? it.entre ?? (it.a ? [it.a, it.b] : it.x)); if (it.aide) add(it.aide.match(/\d+/g) || []); } }
    for (const x of L) { const i = reste.indexOf(x); if (i < 0) manque.push(x); else reste.splice(i, 1); }
    t(`chapitre ${c} : nombres du manuel (manque ${manque}, reste ${reste})`, !manque.length && reste.join() === (c < 13 ? String(c + 1) : '')); // reste : le numéro du chapitre suivant
  }
  t('chapitre 5 : droites', EXERCICES.slice(50, 60).every((e) => e.items.every(({ f: [n, d] }) => e.droite.T % d === 0 && n / d >= e.droite.deb && n / d <= e.droite.deb + e.droite.U)));
  t('chapitre 10 : droites', EXERCICES.slice(100, 110).every((e) => e.droite.T === 10 && e.items.every(({ x }) => /^\d,\d$/.test(x) && Number(x.replace(',', '.')) < e.droite.U)));
  // ── Réponses recalculées autrement (nombres entiers en millièmes de millième) ──
  const dec = (x) => { const [a, b = ''] = x.replace(/[\s\u00a0]/g, '').split(','); return BigInt(a + b.padEnd(6, '0')); }, ec = (v, p) => { const q = v / 10n ** BigInt(6 - p), z = String(q).padStart(p + 1, '0'); return p ? `${z.slice(0, -p)},${z.slice(-p)}` : z; };
  const fr = (n, d) => `${n}/${d}`, norm = (h) => sansEsp(h.replace(/\{\{(.+?)\}\}/g, '$1').replace(/\*\*|§/g, ''));
  const egal = (n, d, N, D) => n * D === N * d;
  for (const e of EXERCICES) {
    const c = Number(chapOf(e.n)), ch = CHAPITRES[c], X = construire(e, ch), L = cahier(e, ch, X).lignes.map(norm), T = L.join('|');
    t(`${e.n} : lettres`, X.map((x) => x.lettre).join('') === (e.items.length === 1 ? '' : 'abc'));
    e.items.forEach((it, k) => {
      const nm = `${e.n} ${X[k].lettre || ''}`, ici = T.split(/\|(?=[abc]\))/)[k] || T, cor = sansEsp(correctionHtml(X[k].P).replace(/<span class="num">([^<]*)<\/span><span class="den">([^<]*)<\/span>/g, '$1/$2')); let ok2 = true;
      if (c < 2) ok2 = ici.includes(`${it.rep}:${enLettres(it.rep)}`);
      if (c === 2) ok2 = ici.endsWith(`${it.rep}+${1e6 - it.rep}=1000000.`);
      if (c === 3) { const b = Math.floor(it.v / 1e4) * 1e4, h = Math.floor(it.v / 1e4) * 1e4 + 1e4; ok2 = ici.includes(enLettres(it.v)) && ici.endsWith(`${b}${b === it.v ? '=' : '<'}${it.v}<${h}`) && cor.includes(`${b}${b === it.v ? '=' : '<'}${it.v}<${h}`); }
      if (c === 4) { const [A, B] = ici.split('|'), s1 = A.split('=')[1].split('+').map(Number), s2 = [...B.matchAll(/\((\d)×(\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]); ok2 = s1.reduce((a, b) => a + b, 0) === it.v && s2.reduce((a, [x, y]) => a + x * y, 0) === it.v && s1.length === s2.length && s2.every(([x, y], i) => x * y === s1[i] && x > 0 && /^10*$/.test(y)); }
      if (c === 5) { const [n, d] = it.f; ok2 = n % d === 0 ? ici.endsWith(`${fr(n, d)}=${n / d}`) : n < d ? ici.endsWith('pluspetiteque1.') : ici.endsWith(`entre${Math.floor(n / d)}et${Math.floor(n / d) + 1}.`); }
      if (c === 6 || c === 7) { // chaque égalité de la ligne est vraie
        const N = it.a[0] * it.b[1] + (it.op === '+' ? 1 : -1) * it.b[0] * it.a[1], D = it.a[1] * it.b[1], val = (z) => { let n = 0, d = 1; for (const m of z.matchAll(/([+−]?)(\d+)(?:\/(\d+))?/g)) { const a = Number(m[2]) * (m[1] === '−' ? -1 : 1), b = Number(m[3] || 1); n = n * b + a * d; d *= b; } return [n, d]; };
        ok2 = N >= 0 && ici.slice(X[k].lettre ? 2 : 0).split('=').every((z) => egal(...val(z), N, D)) && ici.split('=').length >= 2;
        const g = (a, b) => (b ? g(b, a % b) : a), q = g(N, D), [rn, rd] = [N / q, D / q]; ok2 &&= rd === 1 ? ici.endsWith(`=${rn}`) : ici.includes(`=${fr(rn, rd)}`); }
      if (c === 8 || c === 9) { const z = ici.slice(2).split('='), v = (q) => { let n = 0n; for (const m of q.split('+')) { if (m.includes('/')) { const [a, b] = m.split('/').map(BigInt); n += (a * 1000000n) / b; } else n += dec(m); } return n; }; ok2 = z.length === 2 && v(z[0]) === v(z[1]) && (it.decomp ? z[1].includes('+') && BigInt(z[1].split('+')[0]) === v(z[0]) / 1000000n : true); }
      if (c === 10) { const z = ici.slice(2).split('ou'); ok2 = z[0] === it.x && dec(z[0]) * 10n === BigInt(z[1].split('/')[0]) * 1000000n && z[1].endsWith('/10'); }
      if (c === 11) { const s1 = [...it.nombres].sort((a, b) => Number(a.replace(',', '.')) - Number(b.replace(',', '.'))); if (it.sens === 'décroissant') s1.reverse(); ok2 = it.nombres.length === 5 && ici.endsWith(s1.join(it.sens === 'croissant' ? '<' : '>')); }
      if (c === 12) { const z = ici.slice(2).split(/[<=]/), [a, m, b] = z.map(dec); ok2 = z.length === 3 && (ici.includes('=') ? a === m : a < m) && m < b; if (it.x) { const u = 10n ** BigInt(6 - it.p), w = dec(it.x); ok2 &&= z[1] === it.x && a === w - (w % u) && b === a + u && [z[0], z[2]].every((q) => (q.split(',')[1] || '').length === it.p); } else ok2 &&= z[0] === it.entre[0] && z[2] === it.entre[1]; }
      if (c === 13) { const v = dec(it.x), pe = v / 1000000n, ar = (v + 500000n) / 1000000n; ok2 = ici.endsWith(`partieentière${pe};arrondiàl’unité${ar}.`) && cor.includes(`Partieentière:${pe};Arrondiàl’unité:${ar}`); }
      t(`${nm} : réponse recalculée (${ici})`, ok2); t(`${nm} : étapes et représentation`, X[k].P.etapes.length >= 2 && (/<svg|<table|class="(cartons|superp|compteur|carres|cubes)/.test(correctionHtml(X[k].P))));
    });
    // ── Réponse projetée au TNI : les nombres de la réponse vérifiée ci-dessus, rien d'autre ──
    X.forEach((x, k) => { const h = reponseHtml(x.P, false, !!e.droite), brut = sansEsp(h.replace(/<\/p><p/g, '</p>|<p').replace(/<span class="num">([^<]*)<\/span><span class="den">([^<]*)<\/span>/g, '$1/$2')), ici = T.split(/\|(?=[abc]\))/)[k] || T;
      t(`${e.n}${x.lettre} : réponse au TNI (${brut})`, c === 5 ? !h : brut.length > 0 && !/<svg|<table/.test(h) && !/Je|donc/.test(brut) && brut.split(/[^\d,/]+/).map((q) => q.replace(/^,|,$/g, '')).filter(Boolean).every((q) => ici.includes(q))); });
    // ── Verso ──
    const titre = `Numération : ${byId[c].lecon} (${e.n})`, v = verso(e, ch, X, titre), plat = v.svg.replace(/<[^>]+>/g, ''); t(`${e.n} : le verso tient`, !v.over && v.z >= 1 && v.z <= 4); t(`${e.n} : rien d’incorrect au verso`, !/NaN|undefined|null|\{\{|\*\*|§/.test(v.svg)); t(`${e.n} : représentation au verso`, /class="bschema"|class="ch"/.test(v.svg));
    t(`${e.n} : verso complet`, sansEsp(plat).length > 20 && cahier(e, ch, X).lignes.every((l) => norm(l).replace(/[a-c]\)/, '').split(/[^\d,]+/).filter(Boolean).every((q) => sansEsp(plat).includes(q))));
  }
  t('variantes : chaque écart avec le manuel est annoncé', EXERCICES.every((e) => !e.items.some((it) => it.man !== undefined) || e.ecart));
  t('plus aucun exercice en double dans un même chapitre', EXERCICES.every((e, i) => EXERCICES.every((f, j) => i >= j || chapOf(e.n) !== chapOf(f.n) || JSON.stringify(e.items) !== JSON.stringify(f.items))));
}
// ── Sélection ──
const S = (s) => parseSelection(s, EXERCICES), j = (s) => S(s).list.join();
t('« 00, 13, 25 »', j('00, 13, 25') === '00,13,25'); t('« 20-25 »', j('20-25') === '20,21,22,23,24,25'); t('« 20 à 22 »', j('20 à 22') === '20,21,22'); t('« 25 - 23 »', j('25 - 23') === '23,24,25');
t('« ch1 »', S('ch1').list.length === 10 && S('ch1').list[0] === '10'); t('« ch12 » n’est pas « ch1 »', S('ch12').list[0] === '120' && S('ch12').list.length === 10); t('« 5 » = 05', j('5') === '05'); t('ordre conservé', j('25 03 14') === '25,03,14');
t('« 104 » : chapitre 10', chapOf('104') === '10' && chapOf('139') === '13' && chapOf('07') === '0' && chapOf('99') === '9'); t('numéros inconnus', S('140, abc').unknown.join() === '140,abc');
// ── Sécurité ──
const gi = lit('.gitignore').split('\n').map((l) => l.trim()); for (const x of ['prive/', 'dist/', '__pycache__/']) t(`.gitignore contient ${x}`, gi.includes(x));
try { t('git ls-files prive : vide', execSync('git ls-files prive', { cwd: U('.'), stdio: ['ignore', 'pipe', 'ignore'] }).toString() === ''); } catch { /* pas encore un dépôt git */ }
if (existsSync(U('public/prof/cle.json'))) {
  const m = JSON.parse(lit('public/prof/cle.json')), bin = readFileSync(U('public/prof/exos.bin')), txt = bin.toString('latin1');
  t('coffre : PBKDF2 310 000 itérations', m.iter === 310000); t('coffre : exos.bin illisible', !/EXERCICES|boulier|cartons|milliers/.test(txt)); t('coffre : manuel.bin illisible', !readFileSync(U('public/prof/manuel.bin')).subarray(0, 4096).toString('latin1').includes('%PDF'));
  if (process.env.MDP) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(process.env.MDP.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: Buffer.from(m.salt, 'base64'), iterations: m.iter }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const D = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bin.subarray(0, 12) }, key, bin.subarray(12)))); t('coffre : s’ouvre, tous les exercices', D.EXERCICES.length === EXERCICES.length);
  }
}
if (fails.length) console.log(fails.slice(0, 30).map((f) => `✗ ${f}`).join('\n'));
console.log(`${fails.length ? '✗' : '✓'} espace enseignant : ${ok} vérifications réussies, ${fails.length} échec (${prive ? `${EXERCICES.length} exercices, ${EXERCICES.reduce((a, e) => a + e.items.length, 0)} questions` : 'sans prive/'})`);
process.exit(fails.length ? 1 : 0);
