// Écrire un nombre entier en lettres (orthographe de 1990 : tous les mots reliés par des traits d'union, comme dans les leçons).
const U = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const D = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };

/** 1 à 99. pl : vrai si « vingt » peut prendre un s (quatre-vingts). */
function sous100(n, pl) {
  if (n < 20) return U[n];
  const d = Math.floor(n / 10), u = n % 10;
  if (d >= 8) return u === 0 && d === 8 ? `quatre-vingt${pl ? 's' : ''}` : `quatre-vingt-${U[n - 80]}`;
  if (d === 7) return n === 71 ? 'soixante-et-onze' : `soixante-${U[n - 60]}`;
  return u === 0 ? D[d] : u === 1 ? `${D[d]}-et-un` : `${D[d]}-${U[u]}`;
}
/** 1 à 999. pl : vrai si « cent » et « vingt » peuvent prendre un s (pas devant mille). */
export function sous1000(n, pl = true) {
  const c = Math.floor(n / 100), r = n % 100;
  if (!c) return sous100(r, pl);
  const t = c === 1 ? 'cent' : `${U[c]}-cent${r === 0 && pl ? 's' : ''}`;
  return r ? `${t}-${sous100(r, pl)}` : t;
}
/** Nombre entier (BigInt, nombre ou chaîne de chiffres), jusqu'à 999 999 999 999. */
export function enLettres(v) {
  const n = BigInt(v);
  if (n === 0n) return 'zéro';
  const p = [];
  for (const [val, nom] of [[1000000000n, 'milliard'], [1000000n, 'million']]) {
    const k = Number((n / val) % 1000n);
    if (k) p.push(`${sous1000(k)}-${nom}${k > 1 ? 's' : ''}`);
  }
  const m = Number((n / 1000n) % 1000n), u = Number(n % 1000n);
  if (m) p.push(m === 1 ? 'mille' : `${sous1000(m, false)}-mille`);
  if (u) p.push(sous1000(u));
  return p.join('-');
}
/** Les classes du nombre, de gauche à droite : [{ classe, n, txt }] (classes vides omises). */
export function classes(v) {
  const n = BigInt(v), out = [];
  const M = Number(n / 1000000n), m = Number((n / 1000n) % 1000n), u = Number(n % 1000n);
  if (M) out.push({ classe: 'millions', n: M, txt: `${sous1000(M)}-million${M > 1 ? 's' : ''}` });
  if (m) out.push({ classe: 'mille', n: m, txt: m === 1 ? 'mille' : `${sous1000(m, false)}-mille` });
  if (u || !out.length) out.push({ classe: 'unités simples', n: u, txt: u ? sous1000(u) : 'zéro' });
  return out;
}

// Lecture tolérante : majuscules, accents, ponctuation finale et toutes les sortes de tirets (- ‑ – — − _) sont acceptés.
const net = (s) => String(s).toLowerCase().replace(/[\u200b-\u200d\u2060\ufeff]/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const plat = (s) => net(s).replace(/[^a-z]+/g, ' ').trim();
const sansS = (s) => plat(s).replace(/\b(cent|vingt|mille|million|milliard)s\b/g, '$1');
/** Vérifie un nombre écrit en lettres. { ok, code, msg } : codes ok, tirets (traits d'union oubliés : compté faux), accord (compté faux), faux, vide. */
export function verifierLettres(saisie, v) {
  const att = enLettres(v), s = String(saisie || '').trim();
  if (!s) return { ok: false, code: 'vide', msg: 'Écris le nombre en lettres.' };
  const tirets = net(s).replace(/\s*[\u00ad\u2010-\u2015\u2212_-]+\s*/g, '-').replace(/[\s.,;!-]+$/, '');
  if (tirets === net(att)) return { ok: true, code: 'ok', msg: '' };
  if (plat(s) === plat(att)) return { ok: false, code: 'tirets', msg: 'Les mots sont justes, mais il manque des traits d’union : relie tous les mots du nombre.' };
  if (sansS(s) === sansS(att)) {
    if (/milles/.test(plat(s))) return { ok: false, code: 'accord', msg: '« Mille » est invariable : il ne prend jamais de s.' };
    return { ok: false, code: 'accord', msg: 'Les mots sont justes, mais vérifie les s : « cent » et « vingt » prennent un s s’ils sont multipliés et terminent le nombre ; « million » prend un s au pluriel.' };
  }
  return { ok: false, code: 'faux', msg: 'L’écriture en lettres n’est pas juste : lis le nombre classe par classe.' };
}
