// Module « Un nombre, plusieurs représentations » (#bonus1, carte « Bonus » sous les chapitres ; projection au TNI : En classe) : l'élève écrit un nombre ou agit sur une représentation,
// toutes les autres suivent. Chaque représentation peut être cachée (pour chercher, ou au TNI), puis révélée d'un clic.
// Deux onglets : nombres entiers (jusqu'à 999 999 999) et fractions (moteur rep/fraction.js).
import { esc, md, lireEntier } from './texte.js';
import { monterBoulier, valeurDe, colsDe } from '../rep/boulier.js';
import { rep } from '../rep/index.js';
import { tasDe, groupesDe, additive, multiplicative } from '../rep/materiel.js';
import { enLettres } from '../rep/lettres.js';
import { ABR, COUL, NOMS, P, chiffre, grp, longueur } from '../rep/rangs.js';
import { ecritures, genFraction } from '../rep/fraction.js';
import * as store from '../store.js';

const MAX = 999999999n;
const ENT = [['boulier', 'Le boulier chinois', 'large'], ['tableau', 'Le tableau de numération', 'large'], ['compteur', 'Le compteur'], ['lettres', 'En lettres'], ['cartons', 'Les cartons', 'large'], ['etiquettes', 'Les étiquettes par unité de numération'], ['decomp', 'Les décompositions'], ['cubes', 'Les cubes de numération', 'large']];
const FRA = [['fraction', 'Écriture fractionnaire'], ['lettres', 'En lettres'], ['bandes', 'Les bandes unité', 'large'], ['droite', 'La demi-droite graduée', 'large'], ['entier', 'Entier + fraction'], ['egales', 'Fractions égales'], ['decimale', 'Fraction décimale et nombre décimal', 'large']];

export function mountAtelier(ctx, depart = null) {
  ctx.mount(null);
  const S = { onglet: 'ent', v: BigInt(store.getPref('atNb', '263913')), n: 5, d: 4, niv: 2, nivN: 6, cache: new Set(), bou: null, cherche: false };
  if (S.v > MAX) S.v = 263913n;
  if (depart === 'fractions') S.onglet = 'fra';
  const $ = (s) => document.querySelector(s);
  const cards = () => (S.onglet === 'ent' ? ENT : FRA);
  const cle = (k) => `${S.onglet}-${k}`;

  function page() {
    ctx.setView(`<h1>Bonus · Un nombre, plusieurs représentations</h1>
      <p class="lead">Écris un nombre ou agis sur une représentation : toutes les autres changent en même temps. Cache-les pour t’entraîner à les trouver.</p>
      <div class="chips" role="group" aria-label="Type de nombres"><button class="chip" data-o="ent" aria-pressed="${S.onglet === 'ent'}">Nombres entiers</button><button class="chip" data-o="fra" aria-pressed="${S.onglet === 'fra'}">Fractions</button></div>
      <div class="acmd">${S.onglet === 'ent'
    ? `<label><span class="sr-only">Nombre entier</span><input class="nb" id="nb" inputmode="numeric" autocomplete="off" value="${grp(S.v)}"></label>
       <label>Au hasard : <select id="nivN" class="unit-sel">${[[4, 'jusqu’à 9 999'], [6, 'jusqu’à 999 999'], [9, 'jusqu’à 999 999 999']].map(([k, t]) => `<option value="${k}"${S.nivN === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`
    : `<span class="fr-in"><input id="fn" inputmode="numeric" aria-label="Numérateur" value="${S.n}"><hr><input id="fd" inputmode="numeric" aria-label="Dénominateur" value="${S.d}"></span>
       <span class="stepper"><button data-f="n-" aria-label="Numérateur moins 1">−</button><b>numérateur</b><button data-f="n+" aria-label="Numérateur plus 1">+</button></span>
       <span class="stepper"><button data-f="d-" aria-label="Dénominateur moins 1">−</button><b>dénominateur</b><button data-f="d+" aria-label="Dénominateur plus 1">+</button></span>
       <label>Au hasard : <select id="nivF" class="unit-sel">${['plus petite que 1', 'plus grande que 1', 'parts plus petites'].map((t, i) => `<option value="${i + 1}"${S.niv === i + 1 ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`}
        <button class="btn small" id="alea">🎲 Nouveau nombre</button><button class="btn ghost small" id="cacher">Tout cacher</button><button class="btn ghost small" id="montrer">Tout montrer</button></div>
      <p class="etatv" id="etat" role="status"></p>
      <div class="agrid">${cards().map(([k, t, c = '']) => `<section class="acard ${c}" data-c="${k}"><header><h2>${esc(t)}</h2><button class="oeil" data-oeil="${k}"></button></header><div class="corps"></div></section>`).join('')}</div>`, { title: 'Un nombre, plusieurs représentations' });
    document.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => { S.onglet = b.dataset.o; S.cherche = false; page(); }));
    $('#alea').addEventListener('click', alea);
    $('#cacher').addEventListener('click', () => { cards().forEach(([k]) => S.cache.add(cle(k))); tout(); });
    $('#montrer').addEventListener('click', () => { S.cache.clear(); if (S.cherche) { S.cherche = false; $('#nb').value = grp(S.v); etat(''); } tout(); });
    $('.agrid').addEventListener('click', (e) => {
      const o = e.target.closest('[data-oeil]');
      if (o) { const k = cle(o.dataset.oeil); S.cache.has(k) ? S.cache.delete(k) : S.cache.add(k); carte(o.dataset.oeil); return; }
      const p = e.target.closest('[data-pm]');
      if (p) { const [r, s] = p.dataset.pm.split(':'); mets(S.v + (s === '+' ? 1n : -1n) * P(Number(r)), `[data-c="${p.closest('.acard').dataset.c}"] [data-pm="${p.dataset.pm}"]`); }
    });
    if (S.onglet === 'ent') {
      $('#nivN').addEventListener('change', (e) => { S.nivN = Number(e.target.value); });
      $('#nb').addEventListener('keydown', (e) => { if (e.key === 'Enter' && S.cherche) verifie(); });
      $('#nb').addEventListener('input', (e) => {
        if (S.cherche) return;
        const v = lireEntier(e.target.value);
        if (v === null) { etat('Écris un nombre entier, en chiffres.'); return; }
        if (v > MAX) { etat('Le plus grand nombre possible ici est 999 999 999.'); return; }
        S.v = v; garde(); etat(''); tout();
      });
      $('#nb').addEventListener('blur', (e) => { if (!S.cherche) e.target.value = grp(S.v); });
    } else {
      const lit = () => { const a = Number($('#fn').value), b = Number($('#fd').value); if (!(Number.isInteger(a) && Number.isInteger(b) && b >= 1 && b <= 100 && a >= 0 && a <= b * 10)) { etat('Choisis un dénominateur de 1 à 100 et une fraction jusqu’à 10.'); return; } S.n = a; S.d = b; etat(''); tout(); };
      ['#fn', '#fd'].forEach((q) => $(q).addEventListener('input', lit));
      $('#nivF').addEventListener('change', (e) => { S.niv = Number(e.target.value); });
      document.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => { const i = $(b.dataset.f[0] === 'n' ? '#fn' : '#fd'); i.value = Math.max(b.dataset.f[0] === 'n' ? 0 : 1, Number(i.value) + (b.dataset.f[1] === '+' ? 1 : -1)); lit(); }));
    }
    etat(''); tout();
  }
  const etat = (t) => { const e = $('#etat'); if (e) e.innerHTML = md(t); };
  const garde = () => store.setPref('atNb', String(S.v));
  function alea() {
    if (S.onglet === 'ent') { const n = S.nivN === 9 ? 7 + Math.floor(Math.random() * 3) : S.nivN - (Math.random() < 0.25 ? 1 : 0); let s = String(1 + Math.floor(Math.random() * 9)); while (s.length < n) s += Math.random() < 0.22 ? '0' : String(Math.floor(Math.random() * 10)); S.v = BigInt(s); garde(); S.cherche = S.cache.size > 0; $('#nb').value = S.cherche ? '' : grp(S.v); $('#nb').placeholder = S.cherche ? '?' : ''; } else { [S.n, S.d] = genFraction(Math.random, S.niv); $('#fn').value = S.n; $('#fd').value = S.d; }
    etat('');
    if (S.onglet === 'ent' && S.cherche) { etat('Trouve le nombre à partir d’une représentation, écris-le dans le cadre, puis vérifie.'); const b = document.createElement('button'); b.className = 'btn small'; b.id = 'verif'; b.textContent = 'Vérifier'; b.addEventListener('click', verifie); $('#etat').append(' ', b); }
    tout();
  }
  /** Mode « je cherche » : le nombre écrit par l'élève est comparé au nombre caché. */
  function verifie() {
    const v = lireEntier($('#nb').value);
    const e = $('#etat'), b = $('#verif');
    if (v === S.v) { S.cherche = false; S.cache.clear(); $('#nb').value = grp(S.v); etat('✓ Bravo, c’est bien ce nombre !'); tout(); return; }
    e.innerHTML = v === null ? 'Écris un nombre entier, en chiffres. ' : `✗ ${grp(v)} n’est pas le nombre cherché. Vérifie rang par rang. `;
    if (b) e.append(b);
  }
  function mets(v, foyer) {
    if (v < 0n || v > MAX) return;
    S.v = v; S.cherche = false; garde(); $('#nb').value = grp(v); etat(''); tout();
    if (foyer) document.querySelector(foyer)?.focus({ preventScroll: true });
  }
  const tout = () => cards().forEach(([k]) => carte(k));

  function carte(k) {
    const c = document.querySelector(`[data-c="${k}"]`), corps = c.querySelector('.corps'), cach = S.cache.has(cle(k)), o = c.querySelector('.oeil');
    o.textContent = cach ? '👁 Montrer' : '🙈 Cacher'; o.setAttribute('aria-pressed', String(cach));
    if (cach) { corps.innerHTML = `<button class="cache" data-oeil="${k}">Je cherche… puis je montre</button>`; S[`m-${k}`] = null; return; }
    corps.innerHTML = '';
    if (S.onglet === 'fra') {
      if (k === 'bandes') corps.innerHTML = rep({ t: 'bandes', n: S.n, d: S.d });
      else if (k === 'droite') corps.innerHTML = rep({ t: 'droite', n: S.n, d: S.d });
      else { const e = ecritures(S.n, S.d).find((x) => x.cle === k); corps.innerHTML = `<p class="${k === 'lettres' ? 'lettres' : 'gros'}">${e.html}</p>`; }
      return;
    }
    const v = S.v, R = v > 999999n ? 9 : 6;
    if (k === 'boulier') {
      const d = document.createElement('div'); corps.append(d);
      const note = document.createElement('p'); note.className = 'vnote'; note.textContent = 'Clique sur une boule pour la rapprocher ou l’éloigner de la barre.'; corps.append(note);
      monterBoulier(d, { cols: S.bou && valeurDe(S.bou) === v ? S.bou : colsDe(v), onChange: (cols) => {
        const val = valeurDe(cols);
        if (val > MAX) { etat('Le plus grand nombre possible ici est 999 999 999.'); S.bou = null; carte('boulier'); return; }
        S.bou = cols; S.v = val; S.cherche = false; garde(); $('#nb').value = grp(val);
        const i = cols.findIndex((x) => x > 9);
        if (i > 0) { const r = cols.length - 1 - i; etat(`La tige des ${NOMS[r][1]} porte ${cols[i]} : 10 ${NOMS[r][1]} = 1 ${NOMS[r + 1][0]}. Je peux échanger.`); const b = document.createElement('button'); b.className = 'btn small'; b.textContent = 'J’échange'; b.addEventListener('click', () => { S.bou = null; etat(''); carte('boulier'); }); $('#etat').append(' ', b); } else etat('');
        ENT.forEach(([x]) => { if (x !== 'boulier') carte(x); });
      } });
    } else if (k === 'tableau') corps.innerHTML = rep({ t: 'tableau', rangs: 9, longs: true, lignes: [{ v }] });
    else if (k === 'lettres') corps.innerHTML = `<p class="lettres">${enLettres(v)}</p>`;
    else if (k === 'compteur') corps.innerHTML = `<div class="rouleaux" role="group" aria-label="Compteur">${Array.from({ length: R }, (_, i) => R - 1 - i).map((r) => `<div class="${(r + 1) % 3 === 0 && r !== R - 1 ? 'esp' : ''}"><button data-pm="${r}:+" aria-label="Ajouter 1 ${NOMS[r][0]}"${v + P(r) > MAX ? ' disabled' : ''}>▲</button><output>${chiffre(v, r)}</output><button data-pm="${r}:-" aria-label="Retirer 1 ${NOMS[r][0]}"${v < P(r) ? ' disabled' : ''}>▼</button></div>`).join('')}</div><p class="vnote">▲ ajoute 1 au rang, ▼ retire 1 : après 9, le rang de gauche avance.</p>`;
    else if (k === 'cartons') corps.innerHTML = `${rep({ t: 'cartons', tas: tasDe(v) })}<div class="pm">${Array.from({ length: Math.min(9, Math.max(6, longueur(v))) }, (_, i, n = Math.min(9, Math.max(6, longueur(v)))) => n - 1 - i).map((r) => `<div><button data-pm="${r}:+" aria-label="Ajouter un carton ${grp(P(r))}"${v + P(r) > MAX ? ' disabled' : ''}>+</button><b style="background:${COUL[r]}" title="${NOMS[r][1]}">${ABR[r]}</b><button data-pm="${r}:-" aria-label="Retirer un carton ${grp(P(r))}"${v < P(r) ? ' disabled' : ''}>−</button></div>`).join('')}</div>`;
    else if (k === 'etiquettes') corps.innerHTML = rep({ t: 'etiquettes', groupes: groupesDe(v) });
    else if (k === 'decomp') corps.innerHTML = `<p class="vnote">Décomposition additive</p><p class="gros" style="font-size:1.12rem">${md(additive(v))}</p><p class="vnote">Décomposition multiplicative</p><p class="gros" style="font-size:1.12rem">${md(multiplicative(v))}</p>`;
    else if (k === 'cubes') corps.innerHTML = rep({ t: 'cubes', v });
  }
  page();
}
