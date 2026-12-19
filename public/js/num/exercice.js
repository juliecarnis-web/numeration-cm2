// Un exercice à faire (Apprendre, S'entraîner) : énoncé, réponse, indice, 2 essais, message ciblé, correction pas à pas.
import { md } from './texte.js';
import { enonceHtml, champsHtml, monterChamps, verifierChamp, compareHtml, correctionHtml } from './exo.js';

/** onFini({ ok, premier, erreurs }) dès que l'exercice est terminé ; onSuite() au clic sur le bouton « suite ». Renvoie { arreter(msg) } (chrono). */
export function monterExercice(hote, P, { suite = 'Suite', onFini = () => {}, onSuite = () => {} } = {}) {
  hote.innerHTML = `${enonceHtml(P)}
    <form id="f" class="ex-form col" autocomplete="off">${champsHtml(P)}
      <div class="ex-actions"><button class="btn" type="submit" id="ok">Valider</button><button class="btn ghost" type="button" id="hint">💡 Indice</button><span class="essais">Essai 1 sur 2</span></div></form>
    <div id="hintbox" class="hint-line" hidden><p class="bubble">${md(P.indice)}</p></div><div id="fb" class="ex-fb" aria-live="polite"></div>`;
  const $ = (s) => hote.querySelector(s), lire = monterChamps($('#f'), P);
  let avant = null, essais = 0, fini = false;
  $('#hint').addEventListener('click', () => { $('#hintbox').hidden = false; });
  // le message « réponse vide » disparaît dès que l'élève écrit
  $('#f').addEventListener('input', (e) => { const m = e.target.closest('.champ')?.querySelector('.cmsg'); if (m && m.dataset.vide) { m.textContent = ''; m.className = 'cmsg'; delete m.dataset.vide; } });
  const marque = (c, R, revele, val) => {
    const m = $(`#m-${c.id}`);
    m.className = `cmsg ${R.ok ? 'ok' : 'ko'}`;
    m.innerHTML = `${R.ok ? `✓ ${R.msg ? md(R.msg) : 'Juste !'}` : `✗ ${md(R.msg)}`}${revele && !R.ok ? compareHtml(c, val) : ''}`;
    if (R.cases) hote.querySelectorAll(`[data-case="${c.id}"]`).forEach((el, i) => { el.className = R.cases[i] ? 'juste' : 'ko'; });
  };
  const vides = ['vide', 'illisible'];
  function termine(ok, R, val, msg = null) {
    fini = true;
    $('#ok').disabled = true; $('#hint').disabled = true; $('.essais').textContent = '';
    hote.querySelectorAll('#f input, #f .champ button').forEach((x) => { x.disabled = true; });
    hote.querySelectorAll('[data-ordre], [data-grad]').forEach((x) => { x.dataset.fige = '1'; });
    $('#fb').innerHTML = `${ok ? '<div class="fb ok"><b>Bravo, c’est juste !</b></div><details class="sol-wrap"><summary>Voir la correction</summary>' : `<div class="fb ko">${msg ? `${md(msg)} ` : ''}Voici la correction, étape par étape.</div><div class="sol-wrap">`}${correctionHtml(P)}${ok ? '</details>' : '</div>'}<div class="actions"><span class="spacer"></span><button class="btn big" type="button" id="nx">${suite} →</button></div>`;
    $('#nx').addEventListener('click', onSuite);
    if (ok) $('#nx').focus({ preventScroll: true });
    onFini({ ok, premier: ok && essais === 1, erreurs: P.champs.filter((c, i) => R && !R[i].ok).map((c) => c.label) });
  }
  $('#f').addEventListener('submit', (e) => {
    e.preventDefault();
    if (fini) return;
    const val = lire(), R = P.champs.map((c) => verifierChamp(P, c, val[c.id]));
    if (R.some((r) => vides.includes(r.code))) { P.champs.forEach((c, i) => { if (vides.includes(R[i].code)) { marque(c, R[i]); $(`#m-${c.id}`).dataset.vide = '1'; } else { $(`#m-${c.id}`).textContent = ''; $(`#m-${c.id}`).className = 'cmsg'; } }); return; }
    const cle = JSON.stringify(val);
    if (cle === avant) { $('#fb').innerHTML = '<div class="fb ko">C’est la même réponse : corrige-la avant de valider. Ton essai n’est pas compté.</div>'; return; }
    avant = cle; essais++;
    const ok = R.every((r) => r.ok), der = ok || essais >= 2;
    P.champs.forEach((c, i) => marque(c, R[i], der, val[c.id]));
    if (der) { termine(ok, R, val); return; }
    $('#hintbox').hidden = false; $('.essais').textContent = 'Essai 2 sur 2';
    $('#fb').innerHTML = '<div class="fb ko">Lis l’indice et corrige ce qui est en orange.</div>';
  });
  return { arreter: (msg) => { if (!fini) termine(false, null, null, msg); } };
}
