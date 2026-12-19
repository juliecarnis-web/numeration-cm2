// Chrono du TNI, repris de Calcul mental CM2 : temps de réponse au choix (ou sans limite), correction automatique à la fin du temps, signal sonore.
// Pendant la séance : P = pause, + et − = 5 secondes de plus ou de moins. Sans temps choisi, rien ne s'affiche.
export const TEMPS = [0, 15, 30, 45, 60, 90, 120, 180];
const nom = (v) => (!v ? 'Sans limite' : v < 60 ? `${v} s` : v % 60 ? `${Math.floor(v / 60)} min ${v % 60}` : `${v / 60} min`);
/** Réglages : cfg = { time, auto, son }. */
export const chronoReglages = (cfg, quoi = 'par écran') => `<div class="field"><span class="lab">Temps de réponse <small>(${quoi})</small></span><div class="chips">${TEMPS.map((v) => `<button type="button" class="chip" data-tps="${v}" aria-pressed="${(cfg.time || 0) === v}">${nom(v)}</button>`).join('')}</div></div>
  <div class="ckopt"${cfg.time ? '' : ' hidden'}><label class="switch"><input type="checkbox" data-ck="auto" ${cfg.auto ? 'checked' : ''}> Montrer la correction automatiquement à la fin du temps</label>
  <label class="switch"><input type="checkbox" data-ck="son" ${cfg.son !== false ? 'checked' : ''}> Signal sonore à la fin du temps</label></div>`;
export function brancherChrono(root, cfg, garde) {
  root.querySelectorAll('[data-tps]').forEach((b) => b.addEventListener('click', () => { cfg.time = Number(b.dataset.tps); root.querySelectorAll('[data-tps]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); root.querySelector('.ckopt').hidden = !cfg.time; garde(); }));
  root.querySelectorAll('[data-ck]').forEach((i) => i.addEventListener('change', () => { cfg[i.dataset.ck] = i.checked; garde(); }));
}

let audio = null;
function bip(f = 880, d = 0.3) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)(); const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = f; g.gain.setValueAtTime(0.2, audio.currentTime); g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + d); o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + d);
  } catch { /* pas de son : tant pis */ }
}
/** montrer() : affiche la correction (fin du temps, si choisi) ; maj() : la place disponible a changé. */
export function creerChrono(cfg, { montrer, maj = () => {} }) {
  const on = cfg.time > 0, son = on && cfg.son !== false, C = { etat: 'arret', total: 0, reste: 0, fin: 0, t: null }, $ = (s) => document.querySelector(s);
  if (son) bip(660, 0.08); // débloque l'audio (geste de l'enseignante)
  const temps = () => (C.etat === 'marche' ? Math.max(0, (C.fin - Date.now()) / 1000) : C.reste);
  function peindre() {
    const b = $('#ftimer'), h = $('#clock'), p = $('[data-a="pause"]'); if (!b) return;
    const r = temps(), s = Math.ceil(r), bas = C.etat === 'fini' || (C.etat !== 'arret' && r <= 3);
    b.classList.toggle('none', C.etat === 'arret'); b.classList.toggle('low', bas); b.firstElementChild.style.width = `${C.etat === 'fini' ? 100 : Math.min(100, (r / (C.total || 1)) * 100)}%`;
    h.classList.toggle('low', bas && C.etat !== 'fini'); h.classList.toggle('fini', C.etat === 'fini');
    h.textContent = C.etat === 'arret' ? '' : C.etat === 'fini' ? '✋ Ardoises !' : s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : s;
    p.textContent = C.etat === 'pause' ? '▶ Reprendre' : '⏸ Pause'; p.disabled = !['marche', 'pause'].includes(C.etat); document.querySelectorAll('[data-a="pause"], [data-a="moins"], [data-a="plus"]').forEach((x) => { x.hidden = C.etat === 'arret'; }); // comme dans Calcul mental : seulement pendant la recherche
  }
  const stop = () => { clearInterval(C.t); C.t = null; };
  function partir() {
    stop(); C.etat = 'marche'; C.fin = Date.now() + C.reste * 1000; let der = Math.ceil(C.reste);
    C.t = setInterval(() => { const r = temps(), s = Math.ceil(r); if (s !== der && s <= 3 && s > 0 && son) bip(520, 0.08); der = s; if (r <= 0) finir(); else peindre(); }, 100); peindre();
  }
  function finir() { stop(); C.reste = 0; C.etat = 'fini'; if (son) bip(880, 0.5); if (cfg.auto) montrer(); else { peindre(); maj(); } }
  return {
    etat: C,
    bande: () => (on ? '<div class="ftimer" id="ftimer"><i></i></div>' : ''), horloge: () => (on ? '<span class="fclock" id="clock" aria-hidden="true"></span>' : ''),
    boutons: () => (on ? '<button class="btn ghost" data-a="pause" title="Pause (P)">⏸ Pause</button><button class="btn ghost" data-a="moins" title="5 secondes de moins (−)">− 5 s</button><button class="btn ghost" data-a="plus" title="5 secondes de plus (+)">+ 5 s</button>' : ''),
    lancer() { if (!on) return; C.total = C.reste = cfg.time; partir(); },
    arreter() { stop(); C.reste = 0; C.etat = 'arret'; peindre(); },
    /** Renvoie vrai si l'action concerne le chrono. */
    agir(a) {
      if (!['pause', 'moins', 'plus'].includes(a)) return false; if (!on || C.etat === 'arret') return true;
      if (a === 'pause') { if (C.etat === 'marche') { C.reste = temps(); stop(); C.etat = 'pause'; peindre(); } else if (C.etat === 'pause') partir(); return true; }
      const r = temps() + (a === 'plus' ? 5 : -5), etaitFini = C.etat === 'fini'; if (r <= 0) { if (!etaitFini) finir(); return true; }
      C.reste = r; C.total = Math.max(C.total, r); if (C.etat === 'pause') peindre(); else partir(); if (etaitFini) maj(); return true;
    },
    touches: on ? { p: 'pause', '+': 'plus', ArrowUp: 'plus', '-': 'moins', '−': 'moins', ArrowDown: 'moins' } : {},
  };
}
