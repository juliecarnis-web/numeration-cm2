// Espace enseignant (#prof), protégé par mot de passe — même fonctionnement que Résolution de problèmes CM2, Calcul posé CM2 et Histoire CM2 :
//   • le manuel d'exercices complet (PDF) : ouvrir dans un nouvel onglet ou télécharger ;
//   • les exercices du manuel, avec leur correction ; sélection « 00, 13, 25 », « 20-25 », « ch1 », ou clic dans la liste ;
//   • la projection au TNI (num/projmanuel.js) ; • la fiche A4 à imprimer, SANS correction ;
//   • la banque d'exercices (BEX) : A4 paysage, un exercice par feuille, correction cursive sur Seyès au verso (num/verso.js).
// Le contenu (prive/) est chiffré par `npm run chiffrer` dans public/prof/ ; il ne se lit qu'avec le mot de passe.
import { unlock, resume, lock, unlocked, readJson, readBlob, remembered } from './coffre.js';
import * as store from './store.js';
import { esc, typo, md } from './num/texte.js';
import { chapOf, parseSelection, construire, droiteCommune, apercu, MAX_N } from './num/manuel.js';
import { rep } from './rep/index.js';
import { verso } from './num/verso.js';
import { setMeasure } from './num/seyes.js';
import { byId } from './content/notions.js';
import { projeter } from './num/projmanuel.js';
import { chronoReglages, brancherChrono } from './num/chrono.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let DATA = null; // { CHAPITRES, EXERCICES } une fois déchiffré
const chap = (ex) => DATA.CHAPITRES[chapOf(ex.n)];

export async function mountProf(ctx) {
  ctx.mount(null);
  if (!unlocked()) await resume();
  if (!unlocked()) { loginView(ctx); return; }
  if (!DATA) {
    ctx.setView('<h1>Espace enseignant</h1><p class="lead">Ouverture du coffre…</p>', { title: 'Espace enseignant' });
    try { DATA = await readJson('exos.bin'); } catch { lock(); loginView(ctx, 'Le contenu n’a pas pu être ouvert. Relancez « npm run chiffrer », puis reconnectez-vous.'); return; }
  }
  homeView(ctx);
}

function loginView(ctx, msg = '') {
  ctx.setView(`<h1>Espace enseignant <span aria-hidden="true">🔒</span></h1>
    <p class="lead">Le manuel d’exercices, les exercices à projeter avec leur correction, et vos fiches à imprimer.</p>
    <form class="panel plogin" id="plogin" autocomplete="on">
      <input type="text" name="username" value="enseignant" autocomplete="username" hidden>
      <label class="lab" for="pw">Mot de passe</label>
      <div class="pwrow"><input id="pw" name="password" type="password" autocomplete="current-password" required minlength="1" autocapitalize="off" autocorrect="off" spellcheck="false">
        <button type="button" class="btn ghost pweye" id="pweye" aria-pressed="false" aria-label="Afficher le mot de passe" title="Afficher le mot de passe">👁</button></div>
      <p class="xmsg" id="pcaps" hidden>⇪ La touche Verr. Maj (majuscules) est activée.</p>
      <label class="premember"><input type="checkbox" id="premember"> Rester connectée sur cet ordinateur <span class="vnote">(pas sur un ordinateur partagé)</span></label>
      <div class="actions"><button class="btn big" type="submit" id="pgo">Ouvrir</button></div>
      <p class="vnote" id="pmsg" role="alert">${msg}</p>
      <p class="vnote">Le contenu est chiffré : sans le mot de passe, il est illisible, même pour qui connaît l’adresse des fichiers. Sans « Rester connectée », le mot de passe est oublié quand vous fermez l’onglet.</p>
    </form>`, { title: 'Espace enseignant' });
  $('#pw').focus();
  $('#pweye').addEventListener('click', () => {
    const show = $('#pw').type === 'password';
    $('#pw').type = show ? 'text' : 'password';
    $('#pweye').setAttribute('aria-pressed', String(show));
    $('#pweye').setAttribute('aria-label', show ? 'Masquer le mot de passe' : 'Afficher le mot de passe');
    $('#pw').focus();
  });
  const caps = (e) => { if (e.getModifierState) $('#pcaps').hidden = !e.getModifierState('CapsLock'); };
  $('#pw').addEventListener('keydown', caps);
  $('#pw').addEventListener('keyup', caps);
  $('#plogin').addEventListener('submit', async (e) => {
    e.preventDefault();
    const b = $('#pgo'); b.disabled = true; $('#pmsg').textContent = 'Vérification…';
    try {
      if (await unlock($('#pw').value, $('#premember').checked)) { $('#pw').value = ''; return mountProf(ctx); }
      $('#pmsg').textContent = `Mot de passe incorrect (${[...$('#pw').value].length} caractères tapés). Vérifiez avec 👁, puis réessayez.`;
    } catch (err) {
      $('#pmsg').textContent = err.message === 'absent' ? 'L’espace enseignant n’est pas encore créé sur ce site : lancez « npm run chiffrer » sur votre ordinateur, puis publiez (voir README).' : 'Ouverture impossible (connexion ?). Réessayez.';
    }
    b.disabled = false; $('#pw').select();
  });
}

function homeView(ctx) {
  ctx.mount(null);
  const all = DATA.EXERCICES;
  const cfg = { sel: [], order: 'sel', layout: 'suite', lines: false, time: 0, auto: false, son: true, ...store.getPref('profCfg', {}) };
  cfg.sel = cfg.sel.filter((n) => all.some((e) => e.n === n));
  const save = () => store.setPref('profCfg', cfg);
  const chaps = Object.keys(DATA.CHAPITRES).sort((a, b) => a - b);
  const ordered = () => (cfg.order === 'num' ? [...cfg.sel].sort((a, b) => a - b) : cfg.sel);
  const manuelOk = globalThis.__PROF ? !!globalThis.__PROF['manuel.bin'] : true;

  ctx.setView(`<h1>Espace enseignant</h1>
    <div class="actions ptop"><span class="vnote">${all.length} exercices du manuel avec leur correction (chapitres ${chaps[0]} à ${chaps.at(-1)}).</span><span class="spacer"></span>${remembered() ? '<span class="vnote">Connectée sur cet ordinateur.</span>' : ''}<button class="btn ghost" id="plock" title="Verrouiller (et oublier le mot de passe sur cet ordinateur)">🔒 Verrouiller</button></div>
    <section class="panel"><h2>Le manuel d’exercices</h2>
      ${manuelOk ? `<p>Le manuel complet, en PDF.</p><div class="actions"><button class="btn" id="pman">📖 Ouvrir dans un nouvel onglet</button><button class="btn ghost" id="pdl">⬇ Télécharger</button><span class="vnote" id="pmanmsg" aria-live="polite"></span></div>`
        : '<p class="vnote">Le manuel complet n’est pas inclus dans l’aperçu (fichier trop lourd) ; il est bien disponible sur le site.</p>'}
    </section>
    <section class="panel"><h2>Choisir des exercices</h2>
      <p class="vnote">Tapez des numéros, des plages ou des chapitres : « 00, 13, 25 », « 20-25 », « ch1 ». Ou cliquez dans la liste.</p>
      <form class="psel" id="psel"><label class="sr-only" for="pnums">Numéros des exercices</label><input id="pnums" placeholder="00, 13, 25" autocomplete="off"><button class="btn" type="submit">Ajouter</button><span class="vnote" id="punk" aria-live="polite"></span></form>
      <div class="pchaps">${chaps.map((c) => { const exs = all.filter((e) => chapOf(e.n) === c); return `<div class="pchap"><div class="pchap-h"><b>Chapitre ${c}</b> ${typo(esc(DATA.CHAPITRES[c].titre))}
        <button type="button" class="chip" data-chap="${c}">Tout le chapitre</button></div>
        <div class="chips">${exs.map((e) => `<button type="button" class="chip pex" data-n="${e.n}" aria-pressed="false" title="Exercice ${e.n} : ${apercu(e)}"><b>${e.n}</b></button>`).join('')}</div></div>`; }).join('')}</div>
    </section>
    <section class="panel" aria-labelledby="pcart-h"><h2 id="pcart-h">Ma sélection</h2>
      <ol class="pcart" id="pcart"></ol>
      <div class="field"><span class="lab">Ordre</span><div class="chips"><button type="button" class="chip" data-g="order" data-v="sel">Ordre de ma sélection</button><button type="button" class="chip" data-g="order" data-v="num">Ordre des numéros</button></div></div>
      <div id="ptps">${chronoReglages(cfg, 'projection, par exercice')}</div>
      <div class="actions"><button class="btn big" id="pplay">▶ Projeter au TNI</button><button class="btn ghost" id="pprint">🖨 Préparer le PDF</button><button class="btn ghost" id="pclear">Tout retirer</button></div>
    </section>`, { title: 'Espace enseignant' });

  function refresh() {
    $$('.pex').forEach((b) => b.setAttribute('aria-pressed', String(cfg.sel.includes(b.dataset.n))));
    $$('[data-g="order"]').forEach((b) => b.setAttribute('aria-pressed', String(cfg.order === b.dataset.v)));
    const list = ordered();
    $('#pcart').innerHTML = list.length ? list.map((n) => { const e = all.find((x) => x.n === n); return `<li><b>${n}</b> <span>${esc(chap(e).titre)} · ${apercu(e)}</span> <button type="button" class="pdel" data-del="${n}" aria-label="Retirer l’exercice ${n}">✕</button></li>`; }).join('') : '<li class="vnote">Aucun exercice choisi.</li>';
    $$('#pcart [data-del]').forEach((b) => b.addEventListener('click', () => { cfg.sel = cfg.sel.filter((x) => x !== b.dataset.del); save(); refresh(); }));
    $('#pplay').disabled = $('#pprint').disabled = !list.length;
  }
  brancherChrono($('#ptps'), cfg, save);
  $('#psel').addEventListener('submit', (e) => {
    e.preventDefault();
    const { list, unknown, later } = parseSelection($('#pnums').value, all);
    list.forEach((n) => { if (!cfg.sel.includes(n)) cfg.sel.push(n); });
    const msg = [];
    if (list.length) msg.push(`${list.length} ajouté${list.length > 1 ? 's' : ''}.`);
    if (later.length) msg.push(`Pas encore dans l’espace : ${later.join(', ')}.`);
    if (unknown.length) msg.push(`Numéro inconnu : ${unknown.join(', ')} (le manuel va de 00 à ${MAX_N}).`);
    $('#punk').textContent = msg.join(' ');
    $('#pnums').value = ''; save(); refresh();
  });
  $$('.pex').forEach((b) => b.addEventListener('click', () => { const n = b.dataset.n; cfg.sel = cfg.sel.includes(n) ? cfg.sel.filter((x) => x !== n) : [...cfg.sel, n]; save(); refresh(); }));
  $$('[data-chap]').forEach((b) => b.addEventListener('click', () => { const ns = all.filter((e) => chapOf(e.n) === b.dataset.chap).map((e) => e.n); const allIn = ns.every((n) => cfg.sel.includes(n)); cfg.sel = allIn ? cfg.sel.filter((n) => !ns.includes(n)) : [...cfg.sel, ...ns.filter((n) => !cfg.sel.includes(n))]; save(); refresh(); }));
  $$('[data-g="order"]').forEach((b) => b.addEventListener('click', () => { cfg.order = b.dataset.v; save(); refresh(); }));
  $('#pclear').addEventListener('click', () => { cfg.sel = []; save(); refresh(); });
  $('#plock').addEventListener('click', () => { lock(); DATA = null; location.hash = '#accueil'; });
  $('#pplay').addEventListener('click', () => projeter(ctx, ordered().map((n) => all.find((e) => e.n === n)), chap, cfg, () => homeView(ctx)));
  $('#pprint').addEventListener('click', () => printView(ctx, ordered().map((n) => all.find((e) => e.n === n)), cfg, save));
  const manual = async (download) => {
    const w = download ? null : window.open('', '_blank');
    $('#pmanmsg').textContent = 'Ouverture…';
    try {
      const url = URL.createObjectURL(await readBlob('manuel.bin', 'application/pdf'));
      if (download) { const a = Object.assign(document.createElement('a'), { href: url, download: 'Manuel-exercices-Numeration-CM2.pdf' }); document.body.append(a); a.click(); a.remove(); }
      else if (w) w.location = url; else location.href = url;
      $('#pmanmsg').textContent = '';
      setTimeout(() => URL.revokeObjectURL(url), 120000);
    } catch { w?.close(); $('#pmanmsg').textContent = 'Le manuel n’a pas pu être ouvert.'; }
  };
  $('#pman')?.addEventListener('click', () => manual(false));
  $('#pdl')?.addEventListener('click', () => manual(true));
  refresh();
}

// ───────────────────────── Fiche prête à imprimer (SANS correction) ─────────────────────────
// L'aperçu publié sur claude.ai s'affiche dans un cadre protégé qui interdit l'impression : on le signale.
const framed = () => { try { return !!globalThis.__PROF && window.top !== window; } catch { return true; } };
const BLOCKED = '<b>L’impression est bloquée dans l’aperçu de claude.ai</b> (protection de l’aperçu). Sur votre site, ce bouton ouvre la fenêtre d’impression. Pour essayer avant de publier : dans le terminal de VS Code, <code>npm start</code>, puis ouvrez l’adresse affichée suivie de <code>#prof</code>.';

const MM = 96 / 25.4;
/** Titre écrit en rouge en haut du verso : « Numération : {titre de la leçon} ({n°}) ». */
export const titreCahier = (ex) => `Numération : ${byId[chapOf(ex.n)].lecon} (${ex.n})`;
// Recto : l'énoncé le plus grand possible (jamais sous 14 pt), puis les cadres de travail s'il reste au moins 45 mm.
function fitRecto(root) {
  const over = [];
  root.querySelectorAll('.brecto').forEach((r) => {
    const box = r.querySelector('.bbody'), work = r.querySelector('.bwork'), E = box.querySelector('.bex-en');
    const dedans = () => [...E.querySelectorAll('.xit')].every((x) => x.scrollWidth <= x.clientWidth + 1) && [...E.querySelectorAll('.exo-nb, .ptxt, .psous, .carton, .etiq, .compteur, svg')].every((x) => { const a = x.getBoundingClientRect(), b = (x.closest('.xit') || box).getBoundingClientRect(); return a.right <= b.right + 1 && a.left >= b.left - 1; });
    const ok = () => box.scrollHeight <= box.clientHeight + 1 && box.scrollWidth <= box.clientWidth + 1 && dedans();
    const ajuster = () => { let z = 2.4; box.style.setProperty('--bz', z); while (!ok() && z > 1) { z = Math.max(1, Math.round((z - 0.05) * 100) / 100); box.style.setProperty('--bz', z); } return z; };
    if (work) work.hidden = false; let z = ajuster();
    if (work && (!ok() || z < 1.15)) { work.hidden = true; z = ajuster(); }
    r.dataset.z = String(z); r.dataset.work = String(!!work && !work.hidden); if (!ok()) over.push(r.dataset.n);
  });
  return over;
}

export function printView(ctx, list, cfg, save) {
  const today = new Date().toLocaleDateString('fr-FR'), page = cfg.layout === 'page', bex = cfg.layout === 'bex';
  const lignes = (ex) => (chap(ex).lignes.length ? `<div class="xrep" aria-hidden="true">${chap(ex).lignes.map((l) => `<p><span>${l ? `${l} :` : ''}</span><i></i></p>`).join('')}</div>` : '');
  const droite = (ex) => { const D = droiteCommune(ex); return D ? `<div class="xdroite">${rep(D)}</div>` : ''; };
  const items = (ex, li) => `<div class="xitems n${ex.items.length} ${chap(ex).type}">${construire(ex, chap(ex)).map((x) => `<section class="xit">${x.lettre ? `<b class="xlet">${x.lettre})</b>` : ''}<div class="xfig">${x.enonce}</div>${li ? lignes(ex) : ''}</section>`).join('')}</div>`;
  const exHtml = (ex) => `<article class="xex" data-n="${ex.n}"><header class="xh"><span class="xn">${ex.n}</span><span class="xsf">${typo(esc(chap(ex).titre))}</span></header>
      <p class="xcons">${md(chap(ex).consigne)}</p>${droite(ex)}${items(ex, cfg.lines)}</article>`;
  const logo = '<img class="logo-img" src="assets/logo.png" alt="" width="54" height="40">';
  const bexRecto = (ex) => `<section class="bsheet brecto xnum" data-n="${ex.n}"><header class="btop">${logo}<b>Numération CM2</b><span class="bsub">Banque d’exercices · ${typo(esc(chap(ex).titre))}</span><span class="bnum">${ex.n}</span></header>
      <div class="bbody"><div class="bex-en"><p class="xcons">${md(chap(ex).consigne)}</p>${droite(ex)}${items(ex, false)}</div>${cfg.lines ? '<div class="bwork" aria-hidden="true"><div class="xz"><span>Ma représentation</span></div><div class="xz"><span>Mes réponses</span></div></div>' : ''}</div></section>`;
  let cv = null;
  const bexVerso = (ex) => {
    if (!cv) { cv = document.createElement('canvas').getContext('2d'); setMeasure((t, fs) => { cv.font = '300 100px "Playwrite FR Moderne"'; return (cv.measureText(t).width / 100) * fs; }); }
    const v = verso(ex, chap(ex), construire(ex, chap(ex)), titreCahier(ex));
    return `<section class="bsheet bverso xverso" data-c="${ex.n}" data-z="${v.z}" data-over="${v.over}"><header class="btop"><span class="bsub">Correction de l’exercice</span><span class="bnum">${ex.n}</span><span class="bch">${typo(esc(chap(ex).titre))}</span></header><div class="bseyes">${v.svg}</div></section>`;
  };
  const corps = bex ? list.map((ex) => bexRecto(ex) + bexVerso(ex)).join('') : `<section class="xsheet"><header class="xtop">${logo}<div><b>Numération CM2</b><span>Exercices du manuel</span></div><div class="xname">Prénom : ____________________ &nbsp; Date : ____________</div></header>${list.map(exHtml).join('')}</section><p class="xfoot">Numération CM2 · ${today}</p>`;
  ctx.mount(null);
  ctx.setView(`<div class="no-print pbar"><h1>Aperçu avant impression</h1>
      <p class="lead">${list.length} exercice${list.length > 1 ? 's' : ''} : ${list.map((e) => e.n).join(', ')}. ${bex ? 'Correction au verso.' : '<b>Sans correction.</b>'}</p>
      <div class="field"><span class="lab">Mise en page</span><div class="chips">${[['suite', 'Fiche A4 portrait : à la suite (sans couper un exercice)'], ['page', 'Fiche A4 portrait : un exercice par page'], ['bex', 'Banque d’exercices (BEX) : A4 paysage, correction au verso']].map(([v, l]) => `<button type="button" class="chip" data-g="layout" data-v="${v}" aria-pressed="${cfg.layout === v}">${l}</button>`).join('')}</div></div>
      <label class="switch"><input type="checkbox" id="xlines" ${cfg.lines ? 'checked' : ''}> ${bex ? 'Cadres « Ma représentation » et « Mes réponses » (dans la place qui reste au recto)' : 'Lignes pour répondre sur la fiche'}</label>
      ${bex ? '<p class="vnote"><b>Banque d’exercices</b> : chaque exercice en grand sur une page A4 paysage ; au verso, ce que l’élève écrit dans son cahier, en cursive bleue sur papier Seyès : le titre en rouge, la représentation et les réponses. Imprimez en <b>recto verso, retournement sur le bord court</b>, orientation « Paysage ».</p><p class="xmsg" id="xover" hidden></p>' : ''}
      <div class="actions"><button class="btn big" id="xprint">🖨 Imprimer / Enregistrer en PDF</button><button class="btn ghost" id="xback">← Retour</button></div>
      <p class="vnote">Dans la fenêtre d’impression, choisissez « Enregistrer au format PDF » comme imprimante pour obtenir le fichier.</p>
      <p class="xmsg" id="xmsg" role="alert"${framed() ? '' : ' hidden'}>${framed() ? BLOCKED : ''}</p></div>
    <div class="xpaper${bex ? ' bex' : ` xnum${page ? ' perpage' : ''}`}" id="xpaper">${corps}</div>`, { title: 'Impression' });
  document.body.classList.toggle('print-bex', bex);
  document.body.classList.add('printing');
  let ps = document.getElementById('xpagesize'); if (!ps) { ps = document.createElement('style'); ps.id = 'xpagesize'; document.head.append(ps); }
  ps.textContent = bex ? '@page { size: A4 landscape; margin: 0; }' : '@page { size: A4 portrait; margin: 10mm 10mm 12mm; }';
  const re = () => { const y = window.scrollY; printView(ctx, list, cfg, save); window.scrollTo(0, y); };
  $$('[data-g="layout"]').forEach((b) => b.addEventListener('click', () => { cfg.layout = b.dataset.v; save(); re(); }));
  $('#xlines').addEventListener('change', (e) => { cfg.lines = e.target.checked; save(); re(); });
  const paper = $('#xpaper'); let stop = () => {};
  if (bex) {
    const layout = () => {
      paper.style.zoom = ''; const rc = fitRecto(paper), v = $$('.bverso[data-over="true"]', paper).map((x) => x.dataset.c); paper.dataset.over = JSON.stringify({ recto: rc, verso: v });
      const L = [...rc.map((n) => `le recto de l’exercice ${n} déborde`), ...v.map((n) => `la correction de l’exercice ${n} ne tient pas sur le verso, même à la taille réelle du cahier (×1) : il faut un texte plus court`)]; $('#xover').hidden = !L.length; $('#xover').textContent = L.length ? `Attention : ${L.join(' ; ')}.` : '';
      const w = 297 * MM + 24; paper.style.zoom = innerWidth < w ? String(Math.max(0.3, (innerWidth - 24) / w)) : ''; paper.dataset.ready = '1';
    };
    layout();
    // La cursive change la largeur du texte : versos recalculés quand les polices sont prêtes.
    Promise.all([document.fonts?.load('300 20px "Playwrite FR Moderne"'), document.fonts?.ready]).then(() => { if (!paper.isConnected) return; $$('.bverso', paper).forEach((v) => { v.outerHTML = bexVerso(list.find((e) => e.n === v.dataset.c)); }); layout(); paper.dataset.polices = '1'; });
    const avant = () => { paper.style.zoom = ''; }; window.addEventListener('beforeprint', avant); window.addEventListener('afterprint', layout); window.addEventListener('resize', layout);
    stop = () => { window.removeEventListener('beforeprint', avant); window.removeEventListener('afterprint', layout); window.removeEventListener('resize', layout); };
  }
  $('#xprint').addEventListener('click', () => {
    let fired = false; const on = () => { fired = true; }; window.addEventListener('beforeprint', on, { once: true });
    try { window.print(); } catch { /* refusé */ }
    setTimeout(() => { window.removeEventListener('beforeprint', on); if (!fired) { const m = $('#xmsg'); if (m) { m.hidden = false; m.innerHTML = BLOCKED; } } }, 700);
  });
  const leave = () => { stop(); document.body.classList.remove('printing', 'print-bex'); ps.textContent = ''; };
  $('#xback').addEventListener('click', () => { leave(); homeView(ctx); });
  ctx.mount({ destroy: leave });
}
