// Un exercice de numération : affichage, exemple guidé pas à pas, correction, réponse de l'élève et vérification.
// Exercice : { consigne, support (fiche de représentation) ou nombre, champs, etapes, reponse, indice, pieges, source }
//   champs : { id, type: 'nombre' | 'lettres' | 'boulier' | 'cases', label, rep }
//   etapes : [{ titre, vues: [[ligne de texte ou fiche, …], …], diapo }] — l'exemple guidé montre les vues une à une ;
//            la correction montre la dernière vue de chaque étape (ou « fin »).
import { md, esc, typo, curs, imgSrc, lireEntier } from './texte.js';
import { rep } from '../rep/index.js';
import { monterBoulier, valeurDe, RODS } from '../rep/boulier.js';
import { verifierLettres, enLettres } from '../rep/lettres.js';
import { tableauHtml } from '../rep/tableau.js';
import { grp, chiffre } from '../rep/rangs.js';
import { CHAMPS } from './champs.js';

export const bloc = (x) => (typeof x === 'string' ? `<p>${md(x)}</p>` : x.rep ? `<p class="rep-fin">${md(x.rep)}</p>` : x.figs ? `<div class="figs">${x.figs.map(rep).join('')}</div>` : rep(x));
export const blocs = (L) => L.map(bloc).join('');

export const consigneHtml = (P) => `<p class="ex-instr cons">${curs(md(P.consigne))}</p>`;
export const enonceHtml = (P) => `${consigneHtml(P)}<div class="exo-sup">${P.expr ? `<p class="exo-nb">${md(P.expr)}</p>` : ''}${P.support ? rep(P.support) : P.expr ? '' : `<p class="exo-nb">${grp(P.nombre)}</p>`}</div>`;

export function correctionHtml(P) {
  return `<ol class="corr">${P.etapes.map((e, k) => `<li class="cstep"><span class="cnum">${k + 1}</span><h3>${curs(typo(esc(e.titre)))}</h3>${blocs(e.fin || e.vues[e.vues.length - 1])}</li>`).join('')}</ol>`;
}
// ───── Au TNI : exercice / réponse ; PRINC = la représentation principale du chapitre ─────
const PRINC = { 0: ['boulier'], 1: ['tableau'], 2: ['tableau'], 3: ['tableau', 'ligne'], 4: ['tableau'], 5: ['ligne'], 6: ['bop'], 7: ['bop'], 8: ['tabdec'], 9: ['tabdec'], 10: ['ligne'], 11: ['tabdec'], 12: ['ligne'], 13: ['ligne'] };
const estFig = (x) => typeof x !== 'string' && !x.rep;
/** En classe et exercices du manuel projetés : exercice / réponse, rien d'autre. L'énoncé reste, la réponse s'écrit dessous. Le dessin n'apparaît que s'il EST la réponse
 *  (boulier à représenter, point à placer), ou à la demande (dessin = true ; commune = la droite est déjà au-dessus des cartes). La méthode reste dans Apprendre et S'entraîner. */
export function reponseHtml(P, dessin = false, commune = false) {
  const L = P.etapes.flatMap((e) => e.fin || e.vues[e.vues.length - 1]), figs = PRINC[P.ch].map((t) => L.filter((x) => estFig(x) && x.t === t).at(-1)).filter(Boolean);
  const aDessiner = P.champs.some((c) => c.type === 'boulier' || c.type === 'graduation'), fig = (aDessiner && !commune) || dessin ? figs.slice(-1).map(rep).join('') : '';
  let R = aDessiner ? [] : L.filter((x) => x.rep).map((x) => x.rep.replace(/^(Résultat|Réponse|Chiffres|Lettres|Par exemple) : /, '').replace(/^Le chiffre des .* est \*\*(.+)\*\*\.$/, '$1')).map((x) => (P.ch === 8 || P.ch === 9 ? x.split(' = ').at(-1) : x));
  R = R.filter((x, i) => !R.some((y, k) => k > i && y.startsWith(`${x} :`))).flatMap((x) => (P.ch === 13 ? x.split(' ; ') : x.startsWith('**') && x.includes('** : ') ? x.split(' : ') : [x]));
  return R.length || fig ? `<div class="crep">${R.map((x) => `<p class="${[6, 7, 8, 9, 12, 13].includes(P.ch) ? 'uni' : ''}">${md(x.replace(/\*\*/g, ''))}</p>`).join('')}${fig}</div>` : '';
}
/** Représentation demandée : versions à l'écran. Le même dessin n'est jamais montré deux fois ; si la place manque, le dessin de l'énoncé s'efface. */
export function avecDessin(P, enonce, court, reponse) {
  const meme = P.support && PRINC[P.ch].at(-1) === P.support.t, L = meme ? [court] : [enonce, court];
  return L.flatMap((e, i) => ['', ' serre'].map((z) => ({ cle: `d${i}${z}`, html: `<div class="ten">${e}${reponse}</div>`, cls: `tcorr rcl${z}` })));
}
export function framesOf(P) {
  const F = [];
  P.etapes.forEach((e, k) => e.vues.forEach((v, i) => {
    const dia = e.diapo && i === e.vues.length - 1 ? `<details class="diapo"><summary>Voir la diapositive</summary><img src="${imgSrc(`diapo-${e.diapo}.jpg`)}" alt="Diapositive : ${esc(e.titre)}" loading="lazy"></details>` : '';
    F.push({ k, html: `<div class="fstep"><span class="cnum">${k + 1}</span><h2>${curs(typo(esc(e.titre)))}</h2></div>${blocs(v)}${dia}` });
  }));
  return F;
}

// ───── Réponse de l'élève ─────
export function champsHtml(P) {
  return P.champs.map((c) => {
    const id = `c-${c.id}`, msg = `<b class="cmsg" id="m-${c.id}"></b>`;
    if (CHAMPS[c.type]) return `${CHAMPS[c.type].html(c)}${msg}${CHAMPS[c.type].fin}`;
    if (c.type === 'boulier') return `<div class="champ"><span>${typo(esc(c.label))}</span><div id="${id}"></div>${msg}</div>`;
    if (c.type === 'cases') {
      const cases = [...c.rep].map((_, i) => `<input type="text" inputmode="numeric" data-case="${c.id}" aria-label="${esc(c.label)}, chiffre ${i + 1} sur ${c.rep.length}">`);
      return `<div class="champ"><span>${typo(esc(c.label))}</span>${tableauHtml({ rangs: 6, lignes: [{ label: 'Nombre', v: c.nombre, zeros: true }, { label: 'Complément', cases }, { label: 'Somme', v: '999999', cls: 'somme' }] })}${msg}</div>`;
    }
    return `<label class="champ"><span>${typo(esc(c.label))}</span><input type="text" id="${id}" class="blank-in${c.type === 'lettres' ? ' long' : ''}" ${c.type === 'nombre' ? 'inputmode="numeric"' : 'autocapitalize="off" spellcheck="false"'} autocomplete="off">${msg}</label>`;
  }).join('');
}
/** Cases d'un tableau (un chiffre par case) : on peut écrire de droite à gauche (comme sur un compteur) ou de gauche à droite,
 *  coller le nombre entier, utiliser Tab ou les flèches. Le sens est donné par les deux premières cases remplies. */
export function enchainer(I) {
  let sens = 0, prec = null, auto = null;
  I.forEach((el, i) => {
    el.addEventListener('focus', () => el.select());
    el.addEventListener('pointerdown', () => { auto = null; });
    el.addEventListener('input', () => {
      const t = el.value.replace(/\D/g, '');
      if (t.length === I.length && t.length > 2) { I.forEach((x, k) => { x.value = t[k]; }); return; } // nombre entier collé
      el.value = t.slice(-1);
      if (!el.value) return;
      if (I.every((x, k) => k === i || !x.value)) sens = i === 0 ? 1 : i === I.length - 1 ? -1 : 1;
      else if (prec !== null && Math.abs(i - prec) === 1) sens = i - prec;
      prec = i;
      const j = i + sens;
      if (sens && I[j] && !I[j].value) { auto = j; I[j].focus(); }
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' && !e.shiftKey && auto === i && !el.value) { e.preventDefault(); auto = null; return; } // la case suivante est déjà prête
      if (e.key === 'ArrowLeft' && i) { e.preventDefault(); I[i - 1].focus(); }
      if (e.key === 'ArrowRight' && i < I.length - 1) { e.preventDefault(); I[i + 1].focus(); }
      if (e.key === 'Backspace' && !el.value && sens && I[i - sens]) { e.preventDefault(); I[i - sens].value = ''; I[i - sens].focus(); }
    });
  });
}
/** Met en place les champs (boulier à manipuler, cases qui s'enchaînent). Renvoie une fonction qui lit les réponses. */
export function monterChamps(root, P) {
  const B = {};
  for (const c of P.champs) {
    CHAMPS[c.type]?.monter?.(root, c);
    if (c.type === 'boulier') B[c.id] = monterBoulier(root.querySelector(`#c-${c.id}`), { cols: Array(RODS).fill(0) });
    if (c.type === 'cases') {
      enchainer([...root.querySelectorAll(`[data-case="${c.id}"]`)]);
    }
  }
  return () => Object.fromEntries(P.champs.map((c) => [c.id, CHAMPS[c.type] ? CHAMPS[c.type].lire(root, c) : c.type === 'boulier' ? B[c.id].get() : c.type === 'cases' ? [...root.querySelectorAll(`[data-case="${c.id}"]`)].map((x) => x.value).join('|') : root.querySelector(`#c-${c.id}`).value]));
}
/** Vérifie un champ. { ok, code, msg, cases? } */
export function verifierChamp(P, c, val) {
  if (CHAMPS[c.type]) return CHAMPS[c.type].verifier(P, c, val);
  if (c.type === 'lettres') return verifierLettres(val, c.rep);
  if (c.type === 'boulier') {
    const v = valeurDe(val), att = BigInt(c.rep);
    if (v === 0n && att !== 0n) return { ok: false, code: 'vide', msg: 'Place les boules contre la barre centrale.' };
    if (v === att) return val.some((x) => x > 9) ? { ok: true, code: 'ok', msg: 'La valeur est juste. Pense à échanger : 10 unités d’un rang = 1 unité du rang à gauche.' } : { ok: true, code: 'ok', msg: '' };
    const r = val.findIndex((x, i) => x !== chiffre(att, val.length - 1 - i));
    if (v && (v % att === 0n || att % v === 0n) && /^10+$/.test(String(v > att ? v / att : att / v))) return { ok: false, code: 'decale', msg: 'Les chiffres sont bons, mais pas sur les bonnes tiges : les unités sont tout à droite.' };
    return { ok: false, code: 'faux', msg: `Ton boulier montre ${grp(v)}. Regarde la ${r >= 0 ? `tige ${r + 1} en partant de la gauche` : 'tige des unités'}.` };
  }
  if (c.type === 'cases') {
    const L = val.split('|');
    if (L.some((x) => x === '')) return { ok: false, code: 'vide', msg: 'Complète toutes les cases du tableau.' };
    const cases = L.map((x, i) => x === c.rep[i]);
    if (cases.every(Boolean)) return { ok: true, code: 'ok', msg: '', cases };
    const dix = L.some((x, i) => Number(x) === (Number(c.rep[i]) + 1) % 10 && x !== c.rep[i]);
    return { ok: false, code: 'faux', cases, msg: dix ? 'À ce stade, je complète jusqu’à 9, pas jusqu’à 10.' : 'Pour chaque rang, je cherche combien il manque pour arriver à 9.' };
  }
  if (!String(val || '').trim()) return { ok: false, code: 'vide', msg: 'Écris ta réponse.' };
  const v = lireEntier(val), att = BigInt(c.rep);
  if (v === null) return { ok: false, code: 'illisible', msg: 'Écris un nombre entier, en chiffres.' };
  if (v === att) return { ok: true, code: 'ok', msg: '' };
  if (c.commun && v > 0n && c.commun.every((d) => v % BigInt(d) === 0n)) return { ok: true, code: 'ok', msg: `${v} convient. Le plus petit est ${att}.` };
  if (c.commun) return { ok: false, code: 'faux', msg: `${v} doit être dans la table de ${c.commun[0]} et dans la table de ${c.commun[1]}.` };
  const p = (P.pieges || []).find((x) => x.id === c.id && BigInt(x.val) === v);
  if (p) return { ok: false, code: 'piege', msg: p.msg };
  if (String(v).replace(/0/g, '') === String(att).replace(/0/g, '')) return { ok: false, code: 'zeros', msg: 'Attention aux zéros : chaque rang vide s’écrit avec un 0.' };
  return { ok: false, code: 'faux', msg: 'Ce n’est pas encore le bon nombre.' };
}
export const reponseTexte = (c) => (CHAMPS[c.type] ? CHAMPS[c.type].texte(c).replace(/<[^>]+>/g, ' ') : c.type === 'lettres' ? enLettres(c.rep) : c.type === 'cases' ? [...c.rep].join(' ') : grp(c.rep));
/** La réponse de l'élève et la réponse attendue, l'une sous l'autre ; les mots ou chiffres différents sont soulignés. */
export function compareHtml(c, val) {
  if (CHAMPS[c.type]) return `<span class="cmp"><span><i>Ta réponse :</i> ${CHAMPS[c.type].dit(c, val)}</span><span><i>Réponse attendue :</i> ${CHAMPS[c.type].texte(c)}</span></span>`;
  const att = reponseTexte(c), dit = c.type === 'boulier' ? grp(valeurDe(val)) : c.type === 'cases' ? val.split('|').join(' ') : String(val).trim();
  let vu = esc(dit);
  if (c.type === 'lettres') {
    const A = dit.toLowerCase().split(/[^a-zà-ÿ]+/i).filter(Boolean), B = att.split('-');
    const L = Array.from({ length: A.length + 1 }, () => Array(B.length + 1).fill(0)), out = [];
    for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    for (let i = 0, j = 0; i < A.length; i++) {
      while (j < B.length && A[i] !== B[j] && L[i][j + 1] === L[i][j]) j++;
      if (j < B.length && A[i] === B[j]) { out.push(esc(A[i])); j++; } else out.push(`<u class="dif">${esc(A[i])}</u>`);
    }
    if (out.length) vu = out.join('-');
  } else if (c.type === 'cases') vu = val.split('|').map((x, i) => (x === c.rep[i] ? x : `<u class="dif">${esc(x)}</u>`)).join(' ');
  return `<span class="cmp"><span><i>Ta réponse :</i> ${vu}</span><span><i>Réponse attendue :</i> ${esc(att)}</span></span>`;
}
