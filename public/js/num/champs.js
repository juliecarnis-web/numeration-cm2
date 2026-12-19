// Types de réponses des chapitres 3 à 13. Chaque type : html(c), monter(root, c) → lire(), verifier(P, c, val), texte(c) (réponse attendue, HTML),
// dit(c, val) (réponse de l'élève, HTML). Une réponse juste écrite autrement est acceptée (zéros inutiles, ordre des termes, fraction égale…).
import { esc, md, lireEntier } from './texte.js';
import { fracHtml, pgcd, simplifier } from '../rep/fraction.js';
import { ligneSvg, geo } from '../rep/ligne.js';
import { M, D, nbDec } from './dec.js';
import { P as PU, grp, chiffre, longueur } from '../rep/rangs.js';

const inp = (c, k, lab, cls = '', mode = 'decimal') => `<input type="text" inputmode="${mode}" autocomplete="off" class="blank-in ${cls}" data-f="${c.id}" data-k="${k}" aria-label="${esc(lab)}">`;
const lit = (root, c) => [...root.querySelectorAll(`[data-f="${c.id}"]`)].map((x) => x.value.trim());
const vide = (m = 'Écris ta réponse.') => ({ ok: false, code: 'vide', msg: m });
const illis = (m) => ({ ok: false, code: 'illisible', msg: m });
const bon = (msg = '') => ({ ok: true, code: 'ok', msg });
const faux = (msg, code = 'faux') => ({ ok: false, code, msg });
const piege = (P, c, f) => { const p = (P.pieges || []).find((x) => x.id === c.id && f(x.val)); return p ? faux(p.msg, 'piege') : null; };
const signe = (s) => s.replace(/[−–—]/g, '-').replace(/[xX*·]/g, '×');

/** Termes d'une décomposition : « (3 × 1 000) + 400 » → [3000n, 400n] ; null si illisible. forme : 'a' (additive) ou 'm' (multiplicative). */
export function lireDecomp(s, forme) {
  const T = signe(s).replace(/^=/, '').split('+').map((t) => t.replace(/[()\s  ]/g, ''));
  const out = [];
  for (const t of T) {
    const f = t.split('×');
    if (f.some((x) => !/^\d{1,12}$/.test(x)) || f.length > 2) return null;
    if (forme === 'a' && f.length !== 1) return { mele: true };
    if (forme === 'm' && f.length !== 2) return { mele: true };
    out.push({ v: f.map(BigInt).reduce((a, b) => a * b, 1n), f: f.map(BigInt) });
  }
  return out;
}
const termes = (v) => Array.from({ length: longueur(v) }, (_, r) => [chiffre(v, r), r]).filter((x) => x[0]).reverse();

export const CHAMPS = {
  decimal: {
    html: (c) => `<label class="champ"><span>${md(c.label)}</span>${inp(c, 0, c.label)}`, fin: '</label>',
    texte: (c) => esc(c.rep), dit: (c, v) => esc(v[0]),
    verifier(P, c, [s]) {
      if (!s) return vide();
      const v = M(s), a = M(c.rep); if (v === null) return illis('Écris un nombre décimal, avec une virgule.');
      if (v === a) return bon(c.strict && nbDec(s) > nbDec(c.rep) ? 'Les zéros à droite de la partie décimale ne changent pas le nombre.' : '');
      const p = piege(P, c, (x) => M(x) === v); if (p) return p;
      const z = (x) => String(x).replace(/0/g, '');
      if (z(v) === z(a)) return faux('Les chiffres sont bons, mais la virgule ou un zéro n’est pas à sa place.', 'virgule');
      return faux('Ce n’est pas encore le bon nombre.');
    },
  },
  fraction: {
    html: (c) => `<div class="champ"><span>${md(c.label)}</span><span class="fr-saisie">${inp(c, 'n', 'Numérateur', 'fr', 'numeric')}<i></i>${inp(c, 'd', 'Dénominateur', 'fr', 'numeric')}</span>`, fin: '</div>',
    texte: (c) => `${fracHtml(...c.rep)}${c.simple && String(c.simple) !== String(c.rep) ? ` = ${fracHtml(...c.simple)}` : ''}`, dit: (c, v) => fracHtml(esc(v[0]), esc(v[1])),
    verifier(P, c, [a, b]) {
      if (!a || !b) return vide('Écris le numérateur et le dénominateur.');
      const n = lireEntier(a), d = lireEntier(b); if (n === null || d === null) return illis('Écris des nombres entiers.');
      if (d === 0n) return faux('Le dénominateur ne peut pas être 0.');
      const [N, K] = c.rep.map(BigInt);
      if (n * K === N * d) {
        if (c.simple && n * BigInt(c.simple[1]) === d * BigInt(c.simple[0]) && n !== BigInt(c.simple[0])) return bon(`C’est juste. On peut simplifier : je divise ${n} et ${d} par ${n / BigInt(c.simple[0])}, donc {{${n}/${d}}} = ${c.simple[1] === 1 ? c.simple[0] : `{{${c.simple[0]}/${c.simple[1]}}}`}.`);
        return bon(!c.simple && n !== N ? `C’est juste : {{${n}/${d}}} = {{${N}/${K}}}.` : '');
      }
      const p = piege(P, c, (x) => { const [u, w] = x.split('/').map(BigInt); return u === n && w === d; }); if (p) return p;
      if (n === K && d === N) return faux('Tu as inversé le numérateur et le dénominateur.');
      if (d === K) return faux('Le dénominateur est bon. Vérifie le numérateur.');
      if (n === N) return faux('Le numérateur est bon. Vérifie le dénominateur.');
      return faux('Ce n’est pas encore la bonne fraction.');
    },
  },
  entfrac: {
    html: (c) => `<div class="champ"><span>${md(c.label)}</span><span class="ef">${inp(c, 'e', 'Entier', 'fr', 'numeric')} + <span class="fr-saisie">${inp(c, 'n', 'Numérateur', 'fr', 'numeric')}<i></i>${inp(c, 'd', 'Dénominateur', 'fr', 'numeric')}</span></span>`, fin: '</div>',
    texte: (c) => `${grp(c.rep[0])} + ${fracHtml(c.rep[1], c.rep[2])}`, dit: (c, v) => `${esc(v[0])} + ${fracHtml(esc(v[1]), esc(v[2]))}`,
    verifier(P, c, v) {
      if (v.some((x) => !x)) return vide('Complète l’entier et la fraction.');
      const [e, n, d] = v.map(lireEntier); if ([e, n, d].includes(null)) return illis('Écris des nombres entiers.');
      if (d === 0n) return faux('Le dénominateur ne peut pas être 0.');
      const [E, N, K] = c.rep.map(BigInt), juste = (e * d + n) * K === (E * K + N) * d;
      if (juste && e === E) return bon(d !== K ? `C’est juste : {{${n}/${d}}} = {{${N}/${K}}}.` : '');
      if (juste) return faux('L’égalité est vraie, mais je veux le plus grand entier possible et une fraction plus petite que 1.');
      const p = piege(P, c, (x) => { const [a, f] = x.split('+'), [u, w] = f.split('/').map(BigInt); return BigInt(a) === e && u === n && w === d; }); if (p) return p;
      if (e !== E) return faux(n === N && d === K ? 'La fraction est bonne. Vérifie l’entier.' : 'Vérifie l’entier, puis la fraction.');
      return faux(n === N ? 'L’entier et le numérateur sont bons. Vérifie le dénominateur.' : 'L’entier est bon. Vérifie la fraction.');
    },
  },
  encadre: {
    html: (c) => `<div class="champ"><span>${md(c.label)}</span><span class="enc">${inp(c, 'a', 'Nombre plus petit', 'bo')}<b>${c.exact ? '=' : '&lt;'}</b><b class="mil">${esc(c.milieu)}</b><b>&lt;</b>${inp(c, 'b', 'Nombre plus grand', 'bo')}</span>`, fin: '</div>',
    texte: (c) => `${esc(c.rep[0])} ${c.exact ? '=' : '&lt;'} ${esc(c.milieu)} &lt; ${esc(c.rep[1])}`, dit: (c, v) => `${esc(v[0])} ${c.exact ? '=' : '&lt;'} ${esc(c.milieu)} &lt; ${esc(v[1])}`,
    verifier(P, c, v) {
      if (v.some((x) => !x)) return vide('Complète les deux nombres.');
      const [a, b] = v.map(M), [A, B] = c.rep.map(M), m = M(c.milieu); if (a === null || b === null) return illis('Écris des nombres en chiffres.');
      if (a === A && b === B) return bon();
      if (a === B && b === A) return faux('Les nombres sont bons, mais le plus petit s’écrit à gauche.');
      if (c.exact && a !== A) return faux(`Regarde le signe = : le nombre ${c.milieu} est déjà une borne, je l’écris aussi à gauche.`);
      if (a < m && m < b) return faux(`L’encadrement est vrai, mais il n’est pas ${c.a}.`, 'large');
      if (a === A) return faux('Le nombre plus petit est bon. Vérifie le nombre plus grand.');
      if (b === B) return faux('Le nombre plus grand est bon. Vérifie le nombre plus petit.');
      return faux(`${c.milieu} n’est pas entre ces deux nombres.`);
    },
  },
  intercale: {
    html: (c) => `<div class="champ"><span>${md(c.label)}</span><span class="enc"><b class="mil">${c.a}</b><b>&lt;</b>${inp(c, 'x', 'Nombre à intercaler', 'bo')}<b>&lt;</b><b class="mil">${c.b}</b></span>`, fin: '</div>',
    texte: (c) => `par exemple ${c.a} &lt; ${c.rep} &lt; ${c.b}`, dit: (c, v) => `${c.a} &lt; ${esc(v[0])} &lt; ${c.b}`,
    verifier(P, c, [s]) {
      if (!s) return vide();
      const v = M(s), a = M(c.a), b = M(c.b); if (v === null) return illis('Écris un nombre décimal, avec une virgule.');
      if (v > a && v < b) return bon();
      if (v === a || v === b) return faux(`${s} est égal à une borne : il faut un nombre entre les deux. Ajoute un zéro à droite des bornes pour comparer.`);
      return faux(v < a ? `${s} est plus petit que ${c.a}.` : `${s} est plus grand que ${c.b}.`);
    },
  },
  decomp: {
    html: (c) => `<div class="champ"><span>${md(c.label)}</span><input type="text" inputmode="text" autocomplete="off" class="blank-in long" data-f="${c.id}" aria-label="${esc(c.label)}"><span class="ins">${(c.forme === 'm' ? ['(', '×', ')', '+'] : ['+']).map((x) => `<button type="button" data-ins="${x}" aria-label="Écrire ${x}">${x}</button>`).join('')}</span>`, fin: '</div>',
    monter(root, c) { const i = root.querySelector(`[data-f="${c.id}"]`); i.closest('.champ').addEventListener('click', (e) => { const b = e.target.closest('[data-ins]'); if (!b) return; const p = i.selectionStart ?? i.value.length, t = { '+': ' + ', '×': ' × ' }[b.dataset.ins] || b.dataset.ins; i.setRangeText(t, p, i.selectionEnd ?? p, 'end'); i.focus(); }); },
    texte: (c) => termes(c.rep).map(([n, r]) => (c.forme === 'm' ? `(${n} × ${grp(PU(r))})` : grp(BigInt(n) * PU(r)))).join(' + '), dit: (c, v) => esc(v[0]),
    verifier(P, c, [s]) {
      if (!s) return vide();
      const T = lireDecomp(s, c.forme); if (!T) return illis(c.forme === 'm' ? 'Écris par exemple : (3 × 1 000) + (4 × 100).' : 'Écris par exemple : 3 000 + 400.');
      if (T.mele) return faux(c.forme === 'a' ? 'Ici, j’écris une somme : pas de ×.' : 'Ici, chaque chiffre est multiplié par sa valeur : (chiffre × valeur).');
      const att = termes(c.rep).map(([n, r]) => BigInt(n) * PU(r)), U = T.filter((t) => t.v !== 0n), som = U.reduce((a, t) => a + t.v, 0n);
      const formeOk = c.forme === 'a' || U.every((t) => { const [x, y] = t.f[0] < 10n && /^10*$/.test(String(t.f[1])) ? t.f : [t.f[1], t.f[0]]; return x < 10n && /^10*$/.test(String(y)); });
      const tri = (L) => L.map(String).sort().join('|');
      if (tri(U.map((t) => t.v)) === tri(att) && formeOk) return bon();
      if (som === BigInt(c.rep)) return faux(c.forme === 'a' ? 'La somme est juste, mais j’écris la valeur de chaque chiffre, un par un.' : 'Le total est juste, mais j’écris un chiffre × 1, 10, 100, 1 000…');
      const man = att.filter((a) => !U.some((t) => t.v === a)), trop = U.filter((t) => !att.includes(t.v));
      if (man.length && !trop.length) return faux(`Il manque la valeur d’${man.length > 1 ? 'au moins un' : 'un'} chiffre.`);
      return faux(`Vérifie la valeur de chaque chiffre : ${trop.length ? `${grp(trop[0].v)} ne va pas` : 'un terme est en trop'}. Aide-toi du tableau.`);
    },
  },
  ordre: {
    html: (c) => `<div class="champ"><span>${md(c.label)}</span><div class="ordre" data-ordre="${c.id}"></div>`, fin: '</div>',
    monter(root, c) {
      const z = root.querySelector(`[data-ordre="${c.id}"]`), L = []; z._L = L;
      const op = c.sens === 'croissant' ? '&lt;' : '&gt;';
      const d = (f) => {
        z.innerHTML = `<div class="oreste" role="group" aria-label="Nombres à ranger">${c.nombres.map((n, i) => `<button type="button" data-i="${i}" ${L.includes(i) ? 'disabled' : ''}>${n}</button>`).join('')}</div><div class="oligne" aria-label="Ma réponse">${Array.from({ length: c.nombres.length }, (_, k) => `${k ? `<b>${op}</b>` : ''}${L[k] === undefined ? `<span class="otrou${k === L.length ? ' ici' : ''}"></span>` : `<button type="button" data-r="${k}" title="Enlever">${c.nombres[L[k]]}</button>`}`).join('')}</div><p class="vnote">Clique sur les nombres dans l’ordre. Clique sur un nombre rangé pour l’enlever.</p>`;
        if (f) z.querySelector(f)?.focus({ preventScroll: true });
      };
      z.addEventListener('click', (e) => { if (z.dataset.fige) return; const a = e.target.closest('[data-i]'), b = e.target.closest('[data-r]'); if (a) { L.push(Number(a.dataset.i)); d('.oreste button:not(:disabled)'); } else if (b) { L.splice(Number(b.dataset.r), 1); d('.oreste button:not(:disabled)'); } });
      d();
    },
    lire: (root, c) => root.querySelector(`[data-ordre="${c.id}"]`)._L.slice(),
    texte: (c) => c.rep.map((i) => c.nombres[i]).join(c.sens === 'croissant' ? ' &lt; ' : ' &gt; '), dit: (c, v) => v.map((i) => c.nombres[i]).join(c.sens === 'croissant' ? ' &lt; ' : ' &gt; '),
    verifier(P, c, v) {
      if (v.length < c.nombres.length) return vide('Range tous les nombres.');
      const X = v.map((i) => M(c.nombres[i])), s = c.sens === 'croissant' ? 1n : -1n;
      const k = X.findIndex((x, i) => i && (x - X[i - 1]) * s < 0n);
      if (k < 0) return bon();
      if (X.every((x, i) => !i || (X[i - 1] - x) * s >= 0n)) return faux(`Les nombres sont bien comparés, mais l’ordre ${c.sens} va du plus ${c.sens === 'croissant' ? 'petit au plus grand' : 'grand au plus petit'}.`);
      const [a, b] = [c.nombres[v[k - 1]], c.nombres[v[k]]], long = M(a) / 1000000n === M(b) / 1000000n && nbDec(a) !== nbDec(b);
      return faux(`Compare ${a} et ${b}${long ? ' : écris-les avec autant de décimales' : ''}.`);
    },
  },
  graduation: {
    html: (c) => `<div class="champ"><span>${md(c.label)}</span><div class="grad" data-grad="${c.id}"></div>`, fin: '</div>',
    monter(root, c) {
      const z = root.querySelector(`[data-grad="${c.id}"]`); z._k = null;
      const d = (f) => {
        z.innerHTML = `${ligneSvg({ ...c.ligne, pts: z._k === null ? [] : [{ k: z._k }], jeu: true })}<div class="gbtn"><button type="button" class="btn ghost small" data-p="-1" aria-label="Reculer d’une graduation">◀</button><span class="vnote">Clique sur la graduation, ou utilise les flèches.</span><button type="button" class="btn ghost small" data-p="1" aria-label="Avancer d’une graduation">▶</button></div>`;
        if (f) z.querySelector(f)?.focus({ preventScroll: true });
      };
      const met = (k, f) => { if (z.dataset.fige) return; z._k = Math.max(0, Math.min(c.ligne.nb, k)); d(f); };
      z.addEventListener('click', (e) => {
        const b = e.target.closest('[data-p]'), s = e.target.closest('svg');
        if (b) met(z._k === null ? 0 : z._k + Number(b.dataset.p), `[data-p="${b.dataset.p}"]`);
        else if (s) { const r = s.getBoundingClientRect(), g = geo(c.ligne.nb), x = ((e.clientX - r.left) / r.width) * g.W; met(Math.round(((x - g.x0) / g.w) * c.ligne.nb)); }
      });
      d();
    },
    lire: (root, c) => root.querySelector(`[data-grad="${c.id}"]`)._k,
    texte: (c) => c.txt, dit: (c, v) => `${v}e graduation après ${c.ligne.labs[0]}`,
    verifier(P, c, v) {
      if (v === null) return vide('Clique sur une graduation.');
      if (v === c.rep) return bon();
      const p = piege(P, c, (x) => Number(x) === v); if (p) return p;
      if (Math.abs(v - c.rep) === 1) return faux('Tu es juste à côté : recompte les graduations depuis le grand trait.');
      return faux('Ce n’est pas la bonne graduation. Compte combien de parts il y a entre deux grands traits.');
    },
  },
};
for (const [t, X] of Object.entries(CHAMPS)) X.lire ??= lit;
export { simplifier, pgcd, D };
