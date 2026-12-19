// Verso des BEX : la correction telle que l'élève l'écrit dans son cahier. Titre rouge souligné, représentation tracée à la règle (un chiffre par
// carreau), puis les réponses en cursive bleue. Tout est en SVG (mm), calé sur les lignes. On garde le plus grand agrandissement (×4 … ×1) qui tient.
import { SEY, ZOOMS, margeOf, seyesLines, mesure, r3 } from './seyes.js';
import { droiteCommune } from './manuel.js';
import { rep } from '../rep/index.js';
import { grp, longueur } from '../rep/rangs.js';
import { enLettres } from '../rep/lettres.js';
import { simplifier, pgcd } from '../rep/fraction.js';

const BLUE = '#1d3fa6', RED = '#c62828', PEN = '#4a4a4a', FS = 0.5, FF = 0.46, POSE = 0.2; // l'écriture est posée 0,2 mm au-dessus de la ligne
const net = (t) => String(t).replace(/ /g, ' ').replace(/\*\*|==/g, ''), esc = (t) => net(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const F = (n, d) => `{{${n}/${d}}}`;

// ───── Ce que l'élève écrit ─────
const fin = (P) => net(P.etapes.flatMap((e) => e.fin || e.vues[e.vues.length - 1]).filter((x) => x.rep).at(-1).rep).replace('Par exemple : ', '');
const fige = (P, t) => P.etapes.flatMap((e) => e.fin || e.vues[e.vues.length - 1]).filter((x) => x.t === t).at(-1);
function calculEcrit({ a: [a, d1], op, b: [b, d2] }) {
  const K = (d1 * d2) / pgcd(d1, d2), A = (a * K) / d1, B = (b * K) / d2, r = op === '+' ? A + B : A - B, S = op === '+' ? '+' : '−', L = [`${F(a, d1)} ${S} ${F(b, d2)}`];
  if (d1 !== d2) L.push(`${F(A, K)} ${S} ${F(B, K)}`);
  L.push(F(r, K)); if (r % K === 0) return [...L, String(r / K)].join(' = ');
  const [x, y] = simplifier(r, K); if (y !== K) L.push(F(x, y)); if (x > y) L.push(`${Math.floor(x / y)} + ${F(x % y, y)}`); return L.join(' = ');
}
/** Au cahier, des bandes faciles à tracer : au-delà de 24 parts, on les partage avec les fractions simplifiées (mêmes grandeurs). */
function bandes({ a, op, b }, P) {
  const B = fige(P, 'bop'); if (B.d <= 24) return B;
  const [x, p] = simplifier(...a), [y, q] = simplifier(...b), d = (p * q) / pgcd(p, q); return { ...B, a: (x * d) / p, b: (y * d) / q, d, op };
}
const comparee = ([n, d]) => (n % d === 0 ? `${F(n, d)} = ${n / d}` : n < d ? `${F(n, d)} est plus petite que 1.` : `${F(n, d)} est entre ${Math.floor(n / d)} et ${Math.floor(n / d) + 1}.`);
const rangs = (V) => (Math.max(...V.map(longueur)) > 6 ? 9 : 6);
const lig = (S, u, fs = 0.44) => ({ S, w: (u * fs) / 19 }); // droite graduée : nombres écrits à la taille de l'écriture
/** { lignes: ['a) …', '§suite'], figs } */
export function cahier(ex, chapitre, X) {
  const L = X.map((x) => (x.lettre ? `${x.lettre}) ` : '')), V = X.map((x) => x.P.v), lab = X.map((x) => (x.lettre ? `${x.lettre})` : '')), it = ex.items;
  const tabE = () => [{ tab: { n: rangs(V), rows: V.map((v, k) => ({ lab: lab[k], v })) } }];
  const tabD = (vals, labs) => [{ dec: vals.map((v, k) => ({ lab: labs[k] || '', v })) }];
  switch (chapitre.type) {
    case 'boulier': case 'ecrire': return { figs: tabE(), lignes: V.map((v, k) => `${L[k]}${grp(v)} : ${enLettres(v)}`) };
    case 'million': return { figs: V.map((v, k) => ({ tab: { n: 6, zeros: true, rows: [{ lab: lab[k], v }, { lab: '+', v: String(999999n - BigInt(v)) }, { lab: '', v: '999999', total: true }] } })), lignes: V.map((v, k) => { const c = 999999n - BigInt(v); return `${L[k]}${grp(c)} + 1 = ${grp(c + 1n)}, donc ${grp(v)} + ${grp(c + 1n)} = 1 000 000.`; }) };
    case 'encadrer': return { figs: tabE(), lignes: X.flatMap((x, k) => [`${L[k]}${grp(V[k])} : ${enLettres(V[k])}`, `§${fin(x.P)}`]) };
    case 'decomposer': return { figs: tabE(), lignes: X.flatMap((x, k) => x.P.etapes.slice(1).map((e, j) => `${j ? '§' : L[k]}${net(e.vues.at(-1).find((y) => y.rep).rep)}`)) };
    case 'placer': return { figs: [lig(droiteCommune(ex, true), 1000)], lignes: it.map((i, k) => `${L[k]}${comparee(i.f)}`) };
    case 'calcul': return { figs: X.map((x, k) => ({ lab: lab[k], S: bandes(it[k], x.P), w: 8 })), lignes: it.map((i, k) => `${L[k]}${calculEcrit(i)}`) };
    case 'formes': return { figs: tabD(it.map((i, k) => i.dec || i.decomp || fin(X[k].P).split(' = ').at(-1)), lab), lignes: X.map((x, k) => `${L[k]}${fin(x.P)}`) };
    case 'abscisse': return { figs: [lig(droiteCommune(ex, true), 1000)], lignes: X.map((x, k) => `${L[k]}${fin(x.P)}`) };
    case 'ranger': return { figs: tabD(fin(X[0].P).split(/ [<>] /), []), lignes: [`Ordre ${it[0].sens} : ${fin(X[0].P)}`] };
    case 'encadrerdec': return { figs: X.map((x, k) => ({ lab: lab[k], ...lig(fige(x.P, 'ligne'), 420) })), lignes: X.map((x, k) => `${L[k]}${fin(x.P)}`) };
    case 'approcher': return { figs: X.map((x, k) => ({ lab: lab[k], ...lig(fige(x.P, 'ligne'), 420) })), lignes: it.map((i, k) => { const [pe, ar] = X[k].P.champs.map((c) => grp(c.rep)); return `${L[k]}${i.x} : partie entière ${pe} ; arrondi à l’unité ${ar}.`; }) };
    default: throw new Error(`verso : type ${chapitre.type}`);
  }
}

// ───── Dessin ─────
const txt = (x, y, t, fs, c = BLUE, a = 'start', cls = '') => `<text${cls ? ` class="${cls}"` : ''} x="${r3(x)}" y="${r3(y)}" font-size="${r3(fs)}" fill="${c}" text-anchor="${a}">${esc(t)}</text>`;
const trait = (x1, y1, x2, y2, w, c = PEN) => `<line x1="${r3(x1)}" y1="${r3(y1)}" x2="${r3(x2)}" y2="${r3(y2)}" stroke="${c}" stroke-width="${r3(w)}" stroke-linecap="round"/>`;
/** Tableau tracé sur les carreaux : une colonne par rang, un chiffre par carreau. cols : [{ nom, gras (trait de classe à gauche) }] ; rows : [{ lab, c: [chiffres], neuf: [zéros ajoutés], total }] */
function tableau({ cols, rows }) {
  const n = cols.length;
  return { w: n + 1.2, h: rows.length + 1, dessine(x, y, car, t) {
    const X = (k) => x + (1 + k) * car, H = rows.length + 1; let s = '';
    for (let k = 0; k <= n; k++) if (k === n || !cols[k].sansTrait) s += trait(X(k), y, X(k), y + H * car, (k === n || cols[k].gras ? 0.45 : 0.22) * t);
    for (let r = 0; r <= H; r++) s += trait(X(0), y + r * car, X(n), y + r * car, (r < 2 || r === H || rows[r - 1]?.total ? 0.4 : 0.22) * t);
    cols.forEach((c, k) => { s += txt(X(k) + car / 2, y + car * 0.68, c.nom, car * (c.fs || 0.32), PEN, 'middle'); });
    rows.forEach((r, i) => { const yb = y + (i + 2) * car - POSE; if (r.lab) s += txt(X(0) - car * 0.2, yb, r.lab, car * FS, BLUE, 'end'); r.c.forEach((d, k) => { if (d !== '') s += txt(X(k) + car / 2, yb, d, car * FS, r.total || r.neuf?.[k] ? RED : BLUE, 'middle', 'ch'); }); });
    return s;
  } };
}
const ABRE = ['CM', 'DM', 'UM', 'CM', 'DM', 'UM', 'C', 'D', 'U'];
function figure(f) {
  if (f.tab) { const { n, rows, zeros } = f.tab; return tableau({ cols: ABRE.slice(9 - n).map((nom, k) => ({ nom, gras: k % 3 === 0 })), rows: rows.map((r) => ({ ...r, c: [...String(r.v).padStart(n, zeros ? '0' : ' ')].map((d) => d.trim()) })) }); }
  if (f.dec) {
    const V = f.dec.map((r) => { const [a, b = ''] = net(r.v).replace(/[\s ]/g, '').split(','); return { ...r, a, b }; }), ne = Math.max(...V.map((v) => v.a.length)), nd = Math.max(1, ...V.map((v) => v.b.length)), ajoute = !V.some((v) => v.lab);
    return tableau({ cols: [...['UM', 'C', 'D', 'U'].slice(4 - ne).map((nom, k) => ({ nom, gras: !k })), { nom: ',', sansTrait: true }, ...['dix.', 'cent.', 'mill.', 'd-m.'].slice(0, nd).map((nom, k) => ({ nom, fs: 0.27, gras: !k }))],
      rows: V.map((v) => { const c = [...v.a.padStart(ne, ' '), v.b ? ',' : '', ...(ajoute ? v.b.padEnd(nd, '0') : v.b.padEnd(nd, ' '))].map((d) => d.trim()); return { lab: v.lab, c, neuf: c.map((_, k) => k > ne + v.b.length) }; }) });
  }
  const svg = rep(f.S), [, , vw, vh] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number), e = f.lab ? 1 : 0;
  return { w: f.w + e, h: Math.ceil((f.w * vh) / vw - 0.05), souple: true, dessine(x, y, car, t, k = 1) { const w = f.w * k; return `${f.lab ? txt(x + car * 0.1, y + car - POSE, f.lab, car * FS) : ''}${svg.replace(/ /g, ' ').replace(/<svg class="([^"]*)"/, `<svg class="bschema" x="${r3(x + e * car)}" y="${r3(y + car * 0.12)}" width="${r3(w * car)}" height="${r3(((w * vh) / vw) * car)}" preserveAspectRatio="xMidYMin meet"`)}`; } };
}

/** Une ligne de texte avec ses fractions → lignes d'écriture qui tiennent en largeur (coupure aux espaces et après les traits d'union des nombres en lettres). */
function couper(t, largeur) {
  const suite = t.startsWith('§'), mots = []; t = suite ? t.slice(1) : t;
  t = t.replace(/(\d) (?=\d{3}(?!\d))/g, '$1 ').replace(/ ([:;?!=<>+−×])/g, ' $1').replace(/× /g, '× ').replace(/^([abc]\)) /, '$1 ');
  for (const m of t.split(' ')) {
    const parts = m.split(/(\{\{.+?\}\})/).filter(Boolean).flatMap((p) => { const f = p.match(/^\{\{(.+?)\/(.+?)\}\}$/); if (f) { const n = grp(f[1]), d = grp(f[2]); return [{ n, d, w: Math.max(mesure(net(n), FF), mesure(net(d), FF)) + 0.16 }]; } return [{ t: p, w: mesure(net(p), FS) }]; });
    if (parts.length === 1 && parts[0].t && /[a-zé]-[a-zé].*-/.test(parts[0].t)) { const B = parts[0].t.split(/(?<=-)/); B.forEach((b, i) => mots.push({ p: [{ t: b, w: mesure(net(b), FS) }], colle: i > 0 })); } else mots.push({ p: parts });
  }
  const esp = mesure(' ', FS) || 0.14, out = [{ p: [], x: suite ? 0.9 : 0 }]; let w = out[0].x;
  for (const m of mots) { const mw = m.p.reduce((a, q) => a + q.w, 0), e = !out.at(-1).p.length || m.colle ? 0 : esp; if (out.at(-1).p.length && w + e + mw > largeur) { out.push({ p: [], x: 0.9 }); w = 0.9; } else if (e) { out.at(-1).p.push({ w: e }); w += e; } out.at(-1).p.push(...m.p); w += mw; if (w > largeur) return null; }
  return out;
}
function ecrire(l, x0, yb, car, t) {
  let x = x0 + l.x * car, s = '', cur = '', cx = x; const vide = () => { if (cur.trim()) s += txt(cx, yb - POSE, cur, car * FS, BLUE, 'start', 'bl'); cur = ''; };
  for (const q of l.p) {
    if (q.n) { vide(); const m = x + (q.w * car) / 2; s += txt(m, yb - car * 0.25, q.n, car * FF, BLUE, 'middle', 'fn') + trait(x + car * 0.04, yb - car * 0.16, x + (q.w - 0.04) * car, yb - car * 0.16, 0.3 * t, BLUE) + txt(m, yb + car * 0.5, q.d, car * FF, BLUE, 'middle', 'fd'); x += q.w * car; cx = x; } else { if (!cur) cx = x; cur += q.t || ' '; x += q.w * car; }
  }
  vide(); return s;
}
function placer(C, titre, z, { top, gap, cote }) {
  const car = SEY.big * z, x0 = margeOf(z), t = Math.min(z, 2.5), cols = Math.floor((SEY.w - x0 - car * 0.3) / car);
  const tl = couper(titre, cols - 0.4); if (!tl || tl.length > 2) return null;
  let body = `<g font-family="'Playwrite FR Moderne', cursive" font-weight="300">`;
  tl.forEach((l, k) => { const yb = (k + 1) * car, s = l.p.map((q) => q.t || ' ').join(''), len = l.p.reduce((a, q) => a + q.w, 0) * car, x = x0 + car * 0.2; body += txt(x, yb - POSE, s, car * FS, RED, 'start', 'bt') + trait(x, yb + car * 0.12, x + len, yb + car * 0.12, 0.3 * t, RED); });
  const y0 = tl.length + top - 1, figs = C.figs.map(figure), fw = Math.max(...figs.map((f) => f.w)); let k = 1;
  // représentations : les unes à côté des autres (dessous, le texte), ou en colonne à droite du texte
  const dispo = cote ? Math.floor(Math.min(fw, cols * 0.5)) : cols - 0.2; if (fw > dispo) { if (!figs.every((f) => f.souple)) return null; k = dispo / fw; if (k < 0.6) return null; }
  const R = []; for (const f of figs) { const w = f.w * k, r = R.at(-1); if (r && !cote && r.w + 1 + w <= cols) { r.it.push({ f, x: r.w + 1 }); r.w += 1 + w; r.h = Math.max(r.h, f.h); } else R.push({ w, h: f.h, it: [{ f, x: 0 }] }); }
  const hf = R.reduce((a, r) => a + r.h, 0) + (R.length - 1) * gap, xf = cote ? x0 + (cols - dispo) * car : x0, larg = cote ? cols - dispo - 1 : cols - 0.4; if (larg < 8) return null;
  let y = y0; for (const r of R) { for (const { f, x } of r.it) body += f.dessine(xf + x * car, y * car, car, t, k); y += r.h + gap; }
  const bas = y0 + hf; let ly = cote ? y0 : bas + gap, der = ly;
  // une ligne avec des fractions prend deux carreaux de haut : le numérateur au-dessus du trait, le dénominateur dessous
  for (const ligne of C.lignes) { const c = couper(ligne, larg); if (!c) return null; for (const l of c) { const frac = l.p.some((q) => q.n); der = ly + 1 + (frac ? 0.55 : 0); body += ecrire(l, x0 + car * 0.2, (ly + 1) * car, car, t); ly += frac ? 2 : 1; } }
  if (Math.max(bas, der + 0.2) * car > SEY.h) return null; // rien ne touche le bord de la feuille
  return { body: `${body}</g>` };
}
const ESSAIS = [false, true].map((cote) => ({ top: 2, gap: 1, cote })), SERRE = [false, true].map((cote) => ({ top: 1, gap: 0, cote })); // serré : seulement à ×1
/** Verso complet : { svg, z, over }. */
export function verso(ex, chapitre, X, titre) {
  const C = cahier(ex, chapitre, X), page = (z, b) => `<svg class="bsvg" viewBox="0 0 ${SEY.w} ${SEY.h}" width="${SEY.w}mm" height="${SEY.h}mm" xmlns="http://www.w3.org/2000/svg">${seyesLines(z)}${b}</svg>`;
  for (const z of ZOOMS) for (const e of z === 1 ? [...ESSAIS, ...SERRE] : ESSAIS) { const p = placer(C, titre, z, e); if (p) return { svg: page(z, p.body), z, over: false }; }
  return { svg: page(1, ''), z: 1, over: true };
}
