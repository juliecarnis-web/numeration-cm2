// En classe : ajuste un contenu à sa carte, sans défilement.
/** Plus grand agrandissement sans défilement. versions : contenus du plus complet au plus resserré. À 1, aucun texte n'est sous 16 px. */
export function tenir(box, versions, max0 = 3) {
  const max = max0 * Math.max(1, Math.min(innerWidth / 1920, innerHeight / 1080)); // très grand écran : on agrandit davantage
  const tel = innerWidth < 700, f = tel ? 0.8 : 1; // téléphone : dessins un peu plus petits, et la carte peut défiler
  const trop = () => box.firstElementChild.getBoundingClientRect().height > box.getBoundingClientRect().height + 0.5 || box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1 || [...box.querySelectorAll('.tn-wrap')].some((w) => w.scrollWidth > w.clientWidth + 1) || [...box.querySelectorAll('.abacus, .fsvg')].some((g) => { const v = g.viewBox.baseVal.width; return g.getBoundingClientRect().width < f * (v === 600 ? 230 : g.classList.contains('abacus') ? (g.querySelector('text') ? 0.885 : 0.6) * v : 0.86 * Math.min(v, 420)); });
  const poser = (v) => { const d = box.firstElementChild; if (d.dataset.v !== v.cle) { d.dataset.v = v.cle; if (v.html !== undefined) d.innerHTML = v.html; d.className = `tin2 ${v.cls || ''}`; } return d; };
  let best = null;
  for (const v of versions) {
    const d = poser(v); let lo = 1, hi = max; d.style.zoom = 1; if (trop()) continue;
    while (hi - lo > 0.03) { const m = (lo + hi) / 2; d.style.zoom = m; if (trop()) hi = m; else lo = m; }
    if (!best || lo > best.z + (/cote/.test(v.cls || '') ? 0.3 : 0.1)) best = { z: lo, v };
    if (best.z >= 1.2) break; // assez grand : on garde la version la plus complète
  }
  const d = poser(best ? best.v : (tel && versions.filter((v) => !/cote|cols/.test(v.cls || '')).at(-1)) || versions[versions.length - 1]); d.style.zoom = best ? best.z : 1;
  box.classList.toggle('trop', !best);
  return !!best;
}
