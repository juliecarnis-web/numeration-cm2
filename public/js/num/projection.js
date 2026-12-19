// En classe (TNI) : « Un nombre, plusieurs représentations ».
// 1, 2 ou 3 nombres projetés ensemble, chacun avec son champ numérique cible. Pour chaque nombre : des représentations MONTRÉES
// et une ou plusieurs représentations DEMANDÉES aux élèves (ardoise, cahier, ou au tableau : boulier, compteur, tableau, chiffres).
// Nombres à la demande (N), sans limite ; on change le champ numérique et les représentations pendant la séance.
// Touches : Espace = montrer la réponse, puis nouveau nombre · N = nouveau nombre · C = montrer / cacher la réponse ·
// 1 2 3 = nombre actif · Z = agrandir · ← → = nombre précédent / suivant · F = plein écran · Échap = quitter.
import * as store from '../store.js';
import { esc, md, lireEntier } from './texte.js';
import { enchainer } from './exo.js';
import { rep } from '../rep/index.js';
import { chronoReglages, brancherChrono, creerChrono } from './chrono.js';
import { monterBoulier, colsDe, valeurDe, RODS } from '../rep/boulier.js';
import { tasDe, groupesDe, additive, multiplicative } from '../rep/materiel.js';
import { tableauHtml } from '../rep/tableau.js';
import { enLettres } from '../rep/lettres.js';
import { P, chiffre, grp, NOMS } from '../rep/rangs.js';
import { BORNES, ZEROS, genNombre, grouper } from '../gen/nombres.js';
import { genFraction, fracHtml, fracLettres, decomposer, decimale, ecritures } from '../rep/fraction.js';

const ABC = 'ABC', MAX = 999999999n;
const gros = (t) => `<p class="pgros">${t}</p>`;
const R9 = (X) => (X.v > 999999n ? 9 : 6);
// Catalogue : nom, consigne quand la représentation est demandée, montre(X) = donnée, rep(X) = réponse, vide(X) = support à compléter.
const CAT = {
  ent: {
    chiffres: { nom: 'Chiffres', c: 'Écris le nombre en chiffres.', montre: (X) => gros(grp(X.v)) },
    lettres: { nom: 'Lettres', c: 'Écris le nombre en lettres.', montre: (X) => `<p class="plettres">${enLettres(X.v)}</p>` },
    boulier: { nom: 'Boulier', c: 'Représente le nombre sur le boulier.', montre: (X) => rep({ t: 'boulier', v: X.v }), rep: (X) => rep({ t: 'boulier', v: X.v, actives: true, rangs: true }) },
    tableau: { nom: 'Tableau', c: 'Place le nombre dans le tableau de numération.', montre: (X) => rep({ t: 'tableau', rangs: R9(X), lignes: [{ v: X.v }] }) },
    compteur: { nom: 'Compteur', c: 'Affiche le nombre sur le compteur.', montre: (X) => rep({ t: 'compteur', v: X.v, rouleaux: R9(X) }) },
    cartons: { nom: 'Cartons', c: 'Dessine les cartons.', max: 1000000, montre: (X) => rep({ t: 'cartons', tas: X.cart.map(([n, r]) => [P(r), n]) }), rep: (X) => rep({ t: 'cartons', tas: tasDe(X.v) }) },
    etiquettes: { nom: 'Étiquettes', c: 'Décompose par unités de numération : centaines, dizaines, unités…', montre: (X) => rep({ t: 'etiquettes', groupes: X.etiq }), rep: (X) => rep({ t: 'etiquettes', groupes: groupesDe(X.v) }) },
    cubes: { nom: 'Cubes', c: 'Dessine les cubes, les plaques et les barres.', max: 1000000, montre: (X) => rep({ t: 'cubes', v: X.v }) },
    additive: { nom: 'Décomposition additive', court: 'Déc. additive', c: 'Écris la décomposition additive.', montre: (X) => `<p class="pdec">${additive(X.v)}</p>` },
    multi: { nom: 'Décomposition multiplicative', court: 'Déc. multipl.', c: 'Écris la décomposition multiplicative.', montre: (X) => `<p class="pdec">${multiplicative(X.v)}</p>` },
  },
  fra: {
    fraction: { nom: 'Fraction', c: 'Écris la fraction.', montre: (X) => gros(fracHtml(X.n, X.d)) },
    lettres: { nom: 'Lettres', c: 'Écris la fraction en lettres.', montre: (X) => `<p class="plettres">${fracLettres(X.n, X.d)}</p>` },
    bandes: { nom: 'Bandes unité', c: 'Colorie les bandes unité.', montre: (X) => rep({ t: 'bandes', n: X.n, d: X.d }), vide: (X) => rep({ t: 'bandes', n: X.n, d: X.d, vide: true }) },
    droite: { nom: 'Demi-droite', c: 'Place la fraction sur la demi-droite graduée.', montre: (X) => rep({ t: 'droite', n: X.n, d: X.d, W: 340 }).replace(/<text x="[^"]*" y="(76|100)".*?<\/text>|<line [^>]*y1="82"[^>]*>/g, ''), rep: (X) => rep({ t: 'droite', n: X.n, d: X.d, W: 340 }), vide: (X) => rep({ t: 'droite', n: X.n, d: X.d, W: 340, point: false }) },
    entier: { nom: 'Entier + fraction', c: 'Écris la fraction sous la forme : entier + fraction.', montre: (X) => { const { e, r } = decomposer(X.n, X.d); return gros(`${e} + ${fracHtml(r, X.d)}`); }, rep: (X) => gros(ecritures(X.n, X.d).find((x) => x.cle === 'entier').html) },
    decimale: { nom: 'Nombre décimal', c: 'Écris le nombre décimal égal.', montre: (X) => gros(decimale(X.n, X.d)), rep: (X) => gros(ecritures(X.n, X.d).find((x) => x.cle === 'decimale').html) },
    egales: { nom: 'Fractions égales', c: 'Écris une fraction égale.', demandeSeule: true, montre: (X) => gros(ecritures(X.n, X.d).find((x) => x.cle === 'egales').html) },
  },
};
const MODELES = {
  ent: [['Lire le boulier', ['boulier'], ['chiffres', 'lettres']], ['Représenter sur le boulier', ['chiffres'], ['boulier']], ['Écrire en lettres', ['chiffres'], ['lettres']], ['Des lettres aux chiffres', ['lettres'], ['chiffres']], ['Étiquettes → chiffres', ['etiquettes'], ['chiffres']], ['Cartons → chiffres', ['cartons'], ['chiffres']], ['Cubes → chiffres', ['cubes'], ['chiffres']], ['Décomposer', ['chiffres'], ['additive', 'multi']]],
  fra: [['Bandes → fraction', ['bandes'], ['fraction']], ['Fraction → bandes', ['fraction'], ['bandes']], ['Placer sur la demi-droite', ['fraction'], ['droite']], ['Lire la demi-droite', ['droite'], ['fraction']], ['Entier + fraction', ['fraction'], ['entier']], ['Fraction → nombre décimal', ['fraction'], ['decimale']]],
};
const NIVF = ['plus petite que 1', 'plus grande que 1', 'parts plus petites'];
const FACONS = { range: 'rangés', melange: 'mélangés', echange: 'à échanger (10 ou plus par rang)' };
const bTxt = (b) => `< ${grp(b)}`;
const DEF = { type: 'ent', n: 1, tab: 0, zeros: 'hasard', facon: 'range', hasard: false, meme: false, cols: [0, 1, 2].map((k) => ({ borne: [10000, 100000, 1000000][k], niv: k + 1, ent: { m: ['boulier'], d: ['chiffres', 'lettres'] }, fra: { m: ['bandes'], d: ['fraction'] } })), liste: '' };

function charger() {
  const s = store.getPref('projNum', null);
  return s && Array.isArray(s.cols) && s.cols.length === 3 && s.cols.every((c) => c.ent && c.fra) ? { ...structuredClone(DEF), ...s, tab: 0 } : structuredClone(DEF);
}
/** Une représentation peut-elle servir dans ce champ numérique ? (cartons et cubes : jusqu'à 999 999) */
export const possible = (type, k, c) => type === 'fra' || !CAT.ent[k].max || c.borne <= CAT.ent[k].max;
/** Nombres de la liste de l'enseignant : « 45 612 ; 7 800 ». */
export const lireListe = (t) => String(t || '').split(/[;\n]+/).map(lireEntier).filter((v) => v !== null && v <= MAX);

export function mountProjection(ctx, { activites = '', ressources = '', retour = null } = {}) {
  const reouvre = retour || (() => mountProjection(ctx));
  ctx.mount(null);
  const st = charger(), save = () => store.setPref('projNum', st);
  const chip = (a, v, t, on, x = '') => `<button type="button" class="chip" ${a}="${v}" aria-pressed="${on}"${x}>${t}</button>`;
  ctx.setView(`<h1>En classe</h1><p class="lead">Projette un nombre : choisis les représentations que tu montres et celle que les élèves doivent trouver.</p>
    ${activites}
    <div class="panel" id="cfg"></div>
    ${ressources}
    <div class="panel"><h2>Au tableau</h2><p class="vnote"><b>Espace</b> montrer la réponse, puis nouveau nombre · <b>N</b> nouveau nombre · <b>C</b> montrer ou cacher la réponse · <b>P</b> pause du chrono, <b>+ −</b> 5 secondes · <b>← →</b> nombre précédent, suivant · <b>1 2 3</b> nombre actif · <b>Z</b> agrandir · <b>F</b> plein écran · <b>Échap</b> quitter. En bas de l’écran, un clic sur une représentation la fait passer de cachée à montrée 👁, puis à demandée ✏️.</p></div>
    <div class="actions"><button class="btn big" id="go">▶ Projeter</button><span class="vnote" id="pbm" role="status"></span></div>`, { title: 'En classe' });
  const $ = (s) => document.querySelector(s), box = $('#cfg');
  function dessine() {
    const c = st.cols[st.tab], T = CAT[st.type], S = c[st.type], qui = st.n > 1 ? ` · nombre ${ABC[st.tab]}` : '';
    box.innerHTML = `<h2>Réglages</h2>
      <div class="field"><span class="lab">Nombres</span><div class="chips">${chip('data-ty', 'ent', 'Nombres entiers', st.type === 'ent')}${chip('data-ty', 'fra', 'Fractions', st.type === 'fra')}</div></div>
      <div class="field"><span class="lab">Nombres à l’écran en même temps</span><div class="chips">${[1, 2, 3].map((v) => chip('data-n', v, v === 1 ? '1 nombre' : `${v} nombres`, st.n === v)).join('')}</div></div>
      ${st.n > 1 ? `<div class="field"><span class="lab">Différencier en un clic</span><div class="chips">${chip('data-pre', 'champs', st.type === 'ent' ? 'Même activité, champs numériques croissants' : 'Même activité, fractions de plus en plus difficiles', false)}${chip('data-pre', 'meme', 'Le même nombre, représentations différentes', st.meme)}</div></div>
      <div class="ctabs" role="tablist">${st.cols.slice(0, st.n).map((x, k) => `<button type="button" role="tab" class="ctab${k === st.tab ? ' on' : ''}" data-tab="${k}" aria-selected="${k === st.tab}"><b>${ABC[k]}</b><span>${st.type === 'ent' ? bTxt(x.borne) : NIVF[x.niv - 1]}</span></button>`).join('')}</div>` : ''}
      <div class="${st.n > 1 ? 'colsets' : ''}">
      ${st.type === 'ent' ? `<div class="field"><span class="lab">Champ numérique${qui}</span><div class="chips">${BORNES.map((b) => chip('data-b', b, bTxt(b), c.borne === b)).join('')}</div></div>` : `<div class="field"><span class="lab">Fractions${qui}</span><div class="chips">${NIVF.map((t, i) => chip('data-nf', i + 1, t, c.niv === i + 1)).join('')}</div></div>`}
      ${st.hasard ? '' : `<div class="field"><span class="lab">Je montre${qui}</span><div class="chips">${Object.entries(T).filter(([, x]) => !x.demandeSeule).map(([k, x]) => chip('data-m', k, `👁 ${x.nom}`, S.m.includes(k), possible(st.type, k, c) ? '' : ' disabled title="Jusqu’à 999 999"')).join('')}</div></div>
      <div class="field"><span class="lab">Je demande aux élèves${qui}</span><div class="chips">${Object.entries(T).map(([k, x]) => chip('data-d', k, `✏️ ${x.nom}`, S.d.includes(k), possible(st.type, k, c) ? '' : ' disabled title="Jusqu’à 999 999"')).join('')}</div></div>`}
      </div>
      <div class="field"><span class="lab">Activités toutes prêtes</span><div class="chips">${MODELES[st.type].map(([t], i) => chip('data-mod', i, t, !st.hasard && String(S.m) === String(MODELES[st.type][i][1]) && String(S.d) === String(MODELES[st.type][i][2]))).join('')}${chip('data-mod', 'h', '🎲 Surprise : au hasard à chaque nombre', st.hasard)}</div></div>
      ${st.type === 'ent' ? `<div class="field"><span class="lab">Zéros dans le nombre</span><div class="chips">${Object.entries(ZEROS).map(([k, t]) => chip('data-z', k, t, st.zeros === k)).join('')}</div></div>
      <div class="field"><span class="lab">Étiquettes et cartons</span><div class="chips">${Object.entries(FACONS).map(([k, t]) => chip('data-fa', k, t, st.facon === k)).join('')}</div></div>
      <label class="field"><span class="lab">Mes nombres <small>(facultatif, séparés par un point-virgule ; ils passent en premier)</small></span><input type="text" id="liste" class="blank-in long" autocomplete="off" value="${esc(st.liste)}" placeholder="45 612 ; 7 800 ; 300 045"></label>` : ''}`;
    box.insertAdjacentHTML('beforeend', chronoReglages(st)); brancherChrono(box, st, save);
    const on = (a, f) => box.querySelectorAll(`[${a}]`).forEach((b) => b.addEventListener('click', () => { f(b.getAttribute(a)); save(); dessine(); }));
    on('data-ty', (v) => { st.type = v; }); on('data-n', (v) => { st.n = Number(v); st.tab = Math.min(st.tab, st.n - 1); if (st.n === 1) st.meme = false; });
    on('data-tab', (v) => { st.tab = Number(v); }); on('data-nf', (v) => { c.niv = Number(v); });
    on('data-b', (v) => { c.borne = Number(v); for (const x of ['m', 'd']) S[x] = S[x].filter((k) => possible(st.type, k, c)); });
    const bascule = (k, a, b) => { S[b] = S[b].filter((x) => x !== k); S[a] = S[a].includes(k) ? S[a].filter((x) => x !== k) : [...S[a], k]; };
    on('data-m', (k) => bascule(k, 'm', 'd')); on('data-d', (k) => bascule(k, 'd', 'm'));
    on('data-z', (v) => { st.zeros = v; }); on('data-fa', (v) => { st.facon = v; });
    on('data-mod', (v) => {
      st.hasard = v === 'h'; if (st.hasard) return;
      const M = MODELES[st.type][Number(v)]; st.meme = false;
      st.cols.forEach((x) => { x[st.type] = { m: M[1].slice(), d: M[2].slice() }; if (st.type === 'ent' && M[1].concat(M[2]).some((k) => CAT.ent[k].max)) x.borne = Math.min(x.borne, 1000000); });
    });
    on('data-pre', (v) => {
      st.n = 3; st.tab = 0; st.hasard = false; st.meme = v === 'meme' && !st.meme;
      if (v === 'champs') { const i = Math.min(BORNES.indexOf(st.cols[0].borne), BORNES.length - 3); st.cols.forEach((x, k) => { x.borne = BORNES[i + k]; x.niv = k + 1; x[st.type] = structuredClone(st.cols[0][st.type]); x.ent.m = x.ent.m.filter((q) => possible('ent', q, x)); if (!x.ent.m.length) x.ent.m = ['etiquettes']; x.ent.d = x.ent.d.filter((q) => possible('ent', q, x) && !x.ent.m.includes(q)); }); } else if (st.meme) { const L = st.type === 'ent' ? [['boulier', 'chiffres'], ['etiquettes', 'chiffres'], ['lettres', 'chiffres']] : [['bandes', 'fraction'], ['droite', 'fraction'], ['lettres', 'fraction']]; st.cols.forEach((x, k) => { x.borne = st.cols[0].borne; x.niv = st.cols[0].niv; x[st.type] = { m: [L[k][0]], d: [L[k][1]] }; }); }
    });
    $('#liste')?.addEventListener('input', (e) => { st.liste = e.target.value; save(); });
    const ko = !st.hasard && st.cols.slice(0, st.n).some((x) => !x[st.type].m.length);
    $('#go').disabled = ko; $('#pbm').textContent = ko ? 'Choisis au moins une représentation à montrer pour chaque nombre.' : '';
  }
  dessine();
  $('#go').addEventListener('click', () => projeter(ctx, st, save, reouvre));
}

/** Tire l'écran suivant : un nombre par carte (X) et, en mode surprise, ce qui est montré et demandé. */
export function tirer(st, r, file = [], deja = new Set()) {
  const out = [];
  for (let k = 0; k < st.n; k++) {
    const c = st.cols[k]; let X, S = structuredClone(c[st.type]);
    if (st.hasard) {
      const M = Object.keys(CAT[st.type]).filter((x) => possible(st.type, x, c) && !CAT[st.type][x].demandeSeule), m = M[Math.floor(r() * M.length)];
      const D = Object.keys(CAT[st.type]).filter((x) => possible(st.type, x, c) && x !== m && !['cubes', 'cartons'].includes(x)); S = { m: [m], d: [D[Math.floor(r() * D.length)]] };
    }
    if (st.meme && k) X = out[0].X;
    else if (st.type === 'ent') {
      let v = file.length ? file.shift() : null;
      if (v !== null && st.hasard && v > 999999n && [...S.m, ...S.d].some((x) => CAT.ent[x].max)) S = { m: ['etiquettes'], d: ['chiffres'] };
      for (let t = 0; v === null; t++) { const x = genNombre(r, c.borne, st.zeros); if (!deja.has(`${x}`) || t > 40) v = x; }
      deja.add(`${v}`); X = { v, etiq: grouper(r, v, st.facon), cart: grouper(r, v, st.facon, 40) };
    } else {
      const dec = [...S.m, ...S.d].includes('decimale') || (st.meme && st.cols.slice(0, st.n).some((x) => [...x.fra.m, ...x.fra.d].includes('decimale')));
      for (let t = 0; !X; t++) { const [n, d] = genFraction(r, c.niv); if ((!dec || decimale(n, d)) && (!deja.has(`${n}/${d}`) || t > 60)) X = { n, d }; }
      deja.add(`${X.n}/${X.d}`);
    }
    out.push({ X, S });
  }
  return out;
}

function projeter(ctx, st, save, reouvre) {
  const app = document.getElementById('app'), T = CAT[st.type], file = lireListe(st.liste), deja = new Set();
  const H = []; let i = -1, actif = 0, zoom = false, vu = false, raf = 0, saisies = {};
  const chrono = creerChrono(st, { montrer: () => { if (!vu) agir('rep'); else chrono.arreter(); }, maj: () => refit() });
  const E = () => H[i];
  const $ = (s) => app.querySelector(s);
  const fit = () => app.querySelectorAll('.tbox').forEach((b) => { if (b.offsetParent) ajuster(b); });
  const refit = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };
  function nouveau() { H.push(tirer(st, Math.random, file, deja)); i = H.length - 1; vu = false; saisies = {}; ecran(); }

  function ecran() {
    app.innerHTML = `<div class="flash ptni pmulti rtni n${st.n}${zoom ? ' zoom' : ''}">
      <div class="ftop"><span class="logo" aria-hidden="true"></span><span class="fnotion">Numération</span>${chrono.horloge()}<span class="fcount">Écran ${i + 1}</span></div>${chrono.bande()}
      <div class="pcols">${E().map((_, k) => `<section class="pcol${k === actif ? ' on' : ''}" data-col="${k}" aria-label="Nombre ${ABC[k]}">${st.n > 1 ? `<p class="pclab"><b>${ABC[k]}</b></p>` : ''}<div class="tbox" id="rb${k}"></div></section>`).join('')}</div>
      <div class="rbar" id="rbar"></div>
      <footer class="fctrl">${st.n > 1 ? E().map((_, k) => `<button class="btn ghost colbtn${k === actif ? ' on' : ''}" data-col="${k}" title="Nombre ${ABC[k]}">${ABC[k]}</button>`).join('') : ''}
        <button class="btn ghost" data-a="prev" ${i ? '' : 'disabled'} title="Nombre précédent (←)">◀</button>
        <button class="btn ghost" data-a="next" ${i < H.length - 1 ? '' : 'disabled'} title="Nombre suivant (→)">▶</button>${chrono.boutons()}
        <button class="btn ghost" data-a="rep" title="C"></button>
        <button class="btn go" data-a="new" title="N">🎲 Nouveau nombre</button>
        ${st.n > 1 ? '<button class="btn ghost" data-a="zoom" title="Agrandir le nombre actif (Z)">⤢ Agrandir</button>' : ''}
        <button class="btn ghost" data-a="fs" title="Plein écran (F)">⛶</button><button class="btn ghost" data-a="quit" title="Quitter (Échap)">✕</button></footer></div>`;
    E().forEach((_, k) => carte(k));
    app.querySelectorAll('.pcol').forEach((c) => c.addEventListener('pointerdown', () => active(Number(c.dataset.col))));
    app.querySelectorAll('.fctrl [data-a]').forEach((b) => b.addEventListener('click', () => agir(b.dataset.a)));
    app.querySelectorAll('.colbtn').forEach((b) => b.addEventListener('click', () => active(Number(b.dataset.col))));
    barre(); chrono.lancer(); refit();
    globalThis.__proj = { st, H, get i() { return i; }, fit };
  }
  /** Barre des représentations du nombre actif : cachée → montrée 👁 → demandée ✏️ → cachée ; et le champ numérique. */
  function barre() {
    const { S, X } = E()[actif], c = st.cols[actif], grand = st.type === 'ent' && X.v > 999999n;
    $('#rbar').innerHTML = `<label class="rchamp"><span class="sr-only">Champ numérique</span><select id="rch">${st.type === 'ent' ? BORNES.map((b) => `<option value="${b}"${c.borne === b ? ' selected' : ''}>${bTxt(b)}</option>`).join('') : NIVF.map((t, n) => `<option value="${n + 1}"${c.niv === n + 1 ? ' selected' : ''}>${t}</option>`).join('')}</select></label>${Object.entries(T).map(([k, x]) => { const e = S.m.includes(k) ? 'm' : S.d.includes(k) ? 'd' : ''; return `<button type="button" class="rtog ${e}" data-r="${k}"${x.max && grand ? ' disabled' : ''} aria-label="${x.nom} : ${e === 'm' ? 'montrée' : e === 'd' ? 'demandée' : 'cachée'}">${e === 'm' ? '👁 ' : e === 'd' ? '✏️ ' : ''}${x.court || x.nom}</button>`; }).join('')}`;
    app.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.r, dem = T[k].demandeSeule || (k === 'decimale' && !decimale(X.n, X.d));
      if (k === 'decimale' && !decimale(X.n, X.d)) { if (S.d.includes(k)) S.d = S.d.filter((x) => x !== k); else S.d.push(k); } else if (S.m.includes(k)) { S.m = S.m.filter((x) => x !== k); S.d.push(k); } else if (S.d.includes(k)) S.d = S.d.filter((x) => x !== k); else (dem ? S.d : S.m).push(k);
      if (!st.hasard) { c[st.type] = structuredClone(S); save(); }
      carte(actif); barre(); refit(); app.querySelector(`[data-r="${k}"]`)?.focus({ preventScroll: true });
    }));
    $('#rch').addEventListener('change', (e) => {
      const v = Number(e.target.value); (st.meme ? st.cols : [c]).forEach((x) => { if (st.type === 'ent') { x.borne = v; for (const q of ['m', 'd']) x.ent[q] = x.ent[q].filter((k) => possible('ent', k, x)); if (!x.ent.m.length) x.ent.m = ['chiffres'].filter((k) => !x.ent.d.includes(k)).concat(x.ent.d.includes('chiffres') ? ['etiquettes'] : []); } else x.niv = v; });
      save(); e.target.blur(); nouveau();
    });
    const R = $('[data-a="rep"]'), q = E().some((x) => x.S.d.length); R.textContent = vu ? 'Cacher la réponse' : 'Montrer la réponse'; R.disabled = !q;
  }
  function carte(k) {
    const { X, S } = E()[k], b = document.getElementById(`rb${k}`);
    b.innerHTML = `<div class="rin"><div class="rmont">${S.m.map((m) => `<div class="rbloc r-${m}">${T[m].montre(X)}</div>`).join('') || '<p class="vnote">Choisis une représentation en bas de l’écran.</p>'}</div>
      ${S.d.length ? `<div class="rdem">${S.d.map((d) => `<div class="rbloc rq r-${d}${vu ? ' vu' : ''}"><p class="rcons">${T[d].c}</p><div data-q="${d}">${vu ? (T[d].rep || T[d].montre)(X) : ''}</div></div>`).join('')}</div>` : ''}</div>`;
    S.d.forEach((d) => {
      const z = b.querySelector(`[data-q="${d}"]`), cle = `${k}${d}`;
      if (vu) { const s = saisies[cle]; if (s !== undefined && s !== null && st.type === 'ent') z.insertAdjacentHTML('beforeend', `<p class="rver ${s === X.v ? 'ok' : 'ko'}">${s === X.v ? '✓ Juste au tableau !' : `✗ Au tableau : ${grp(s)}`}</p>`); return; }
      if (T[d].vide) z.innerHTML = T[d].vide(X);
      else if (st.type === 'ent' && d === 'boulier') { const e = document.createElement('div'); z.append(e); monterBoulier(e, { cols: saisies[cle] ? colsDe(saisies[cle]) : Array(RODS).fill(0), onChange: (cc) => { saisies[cle] = valeurDe(cc); } }); } else if (st.type === 'ent' && d === 'compteur') compteur(z, cle, R9(X));
      else if (st.type === 'ent' && d === 'tableau') {
        z.innerHTML = tableauHtml({ rangs: R9(X), lignes: [{ cases: Array.from({ length: R9(X) }, (_, q) => `<input type="text" inputmode="numeric" autocomplete="off" aria-label="Chiffre ${q + 1}">`) }] });
        const I = [...z.querySelectorAll('input')]; enchainer(I); z.addEventListener('input', () => { const t = I.map((x) => x.value || ' ').join('').trimStart(); saisies[cle] = t && !t.includes(' ') ? BigInt(t) : t ? -1n : null; });
      } else if (st.type === 'ent' && d === 'chiffres') { z.innerHTML = '<input type="text" inputmode="numeric" autocomplete="off" class="rnb" aria-label="Nombre en chiffres" placeholder="?">'; z.firstChild.addEventListener('input', (e) => { saisies[cle] = lireEntier(e.target.value); }); } else z.innerHTML = '<div class="rvide" aria-hidden="true">?</div>';
    });
  }
  function compteur(z, cle, R) {
    let v = saisies[cle] || 0n;
    const d = () => { z.innerHTML = `<div class="rouleaux">${Array.from({ length: R }, (_, q) => R - 1 - q).map((r) => `<div class="${(r + 1) % 3 === 0 && r !== R - 1 ? 'esp' : ''}"><button data-k="${r}:1" aria-label="Ajouter 1 ${NOMS[r][0]}">▲</button><output>${chiffre(v, r)}</output><button data-k="${r}:-1" aria-label="Retirer 1 ${NOMS[r][0]}">▼</button></div>`).join('')}</div>`; };
    z.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; const [r, s] = b.dataset.k.split(':'), n = v + BigInt(s) * P(Number(r)); if (n >= 0n && n < 10n ** BigInt(R)) { v = n; saisies[cle] = v; d(); } });
    d();
  }
  function active(k) { if (actif === k) return; actif = k; app.querySelectorAll('.pcol, .colbtn').forEach((c) => c.classList.toggle('on', Number(c.dataset.col) === k)); barre(); if (zoom) refit(); }
  function agir(a) {
    if (chrono.agir(a)) return;
    if (a === 'new') nouveau();
    else if (a === 'rep') { if (E().some((x) => x.S.d.length)) { vu = !vu; if (vu) chrono.arreter(); E().forEach((_, k) => carte(k)); barre(); refit(); } }
    else if (a === 'primary') { if (!vu && E().some((x) => x.S.d.length)) agir('rep'); else if (i < H.length - 1) agir('next'); else nouveau(); }
    else if (a === 'next') { if (i < H.length - 1) { i++; vu = false; saisies = {}; ecran(); } }
    else if (a === 'prev') { if (i) { i--; vu = false; saisies = {}; ecran(); } }
    else if (a === 'zoom') { if (st.n > 1) { zoom = !zoom; $('.rtni').classList.toggle('zoom', zoom); $('[data-a="zoom"]').textContent = zoom ? '⤡ Tous les nombres' : '⤢ Agrandir'; refit(); } }
    else if (a === 'fs') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); } else if (a === 'quit') { fin(); reouvre(); }
  }
  function touche(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target, k = e.key;
    if (t && ['INPUT', 'SELECT'].includes(t.tagName)) { if (k === 'Escape') t.blur(); else if (k === 'Enter' && t.tagName === 'INPUT') { t.blur(); agir('rep'); } return; }
    if (t?.tagName === 'BUTTON' && k === 'Enter') return;
    const A = { ...chrono.touches, ' ': 'primary', n: 'new', c: 'rep', z: 'zoom', f: 'fs', ArrowRight: 'next', PageDown: 'next', ArrowLeft: 'prev', PageUp: 'prev' }[k.length === 1 ? k.toLowerCase() : k];
    if (A) { e.preventDefault(); if (t?.tagName === 'BUTTON') t.blur(); agir(A); } else if (['1', '2', '3'].includes(k) && Number(k) <= st.n) active(Number(k) - 1); else if (k === 'Escape' && !document.fullscreenElement) agir('quit');
  }
  const fin = () => { chrono.arreter(); cancelAnimationFrame(raf); document.removeEventListener('keydown', touche); window.removeEventListener('resize', refit); document.body.classList.remove('tni-play'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  document.addEventListener('keydown', touche); window.addEventListener('resize', refit);
  document.body.classList.add('tni-play'); ctx.mount({ destroy: fin }); document.title = 'En classe · Numération CM2';
  nouveau(); document.fonts?.ready.then(refit);
}
/** Plus grand agrandissement (1 à 3,4) qui tient dans la carte sans défilement. À 1, aucun texte n'est sous 16 px. */
export function ajuster(box) {
  const inn = box.firstElementChild, petit = () => [...box.querySelectorAll('.abacus, .fsvg')].some((g) => g.getBoundingClientRect().width < .885 * (g.viewBox.baseVal.width > 420 ? 300 : g.viewBox.baseVal.width)), trop = () => petit() || box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1;
  let best = null;
  for (const cl of ['', 'cote', 'dense', 'dense cote']) { // dense : marges et cubes réduits, seulement si rien d'autre ne tient
    if (cl.startsWith('dense') && best) break;
    inn.className = `rin ${cl}`;
    let lo = 1, hi = 3.4 * Math.max(1, Math.min(innerWidth / 1920, innerHeight / 1080)); inn.style.zoom = lo; if (trop()) continue;
    while (hi - lo > 0.03) { const m = (lo + hi) / 2; inn.style.zoom = m; if (trop()) hi = m; else lo = m; }
    if (!best || lo > best.z + 0.08) best = { z: lo, cl };
  }
  inn.className = `rin ${best ? best.cl : 'dense'}`; inn.style.zoom = best ? best.z : 1;
  box.classList.toggle('trop', !best);
  return !!best;
}
