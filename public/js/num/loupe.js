// Loupe : agrandit une représentation par-dessus la page (même fenêtre que dans Résolution de problèmes CM2).
// ← → : représentation précédente / suivante d'une même série ; Échap ferme.
import { esc } from './texte.js';

let serie = [], k = 0;
function dlg() {
  let d = document.getElementById('loupe'); if (d) return d;
  d = document.createElement('dialog'); d.id = 'loupe'; d.className = 'loupe'; d.setAttribute('aria-label', 'Représentation agrandie'); document.body.append(d);
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.addEventListener('keydown', (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s && serie.length > 1) { e.preventDefault(); e.stopPropagation(); montre(k + s); } });
  window.addEventListener('resize', () => d.open && ajuste());
  return d;
}
/** Plus grand agrandissement qui tient dans la fenêtre. */
function ajuste() {
  const f = document.querySelector('#loupe .loupe-fig'), c = f?.firstElementChild; if (!c) return;
  let a = 0.4, b = 5; const tient = (z) => { c.style.zoom = z; return c.getBoundingClientRect().height <= innerHeight * 0.6 && c.scrollWidth <= c.clientWidth + 1; };
  if (c.querySelector('svg.fsvg, svg.abacus')) { c.style.zoom = 1; return; } // ces dessins prennent déjà toute la place
  for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (tient(m)) a = m; else b = m; } tient(a);
}
function montre(i) {
  const d = dlg(); k = (i + serie.length) % serie.length; const it = serie[k];
  d.innerHTML = `<div class="loupe-in"><h2>${esc(it.titre)}</h2><div class="loupe-fig"><div class="loupe-c">${it.html}</div></div>
    <div class="loupe-nav">${serie.length > 1 ? `<button type="button" class="btn ghost" data-l="-1" aria-label="Précédente">◀</button><span>${k + 1} / ${serie.length}</span><button type="button" class="btn ghost" data-l="1" aria-label="Suivante">▶</button>` : ''}
    <button type="button" class="btn" data-l="x">Fermer <kbd>Échap</kbd></button></div></div>`;
  d.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => (b.dataset.l === 'x' ? d.close() : montre(k + Number(b.dataset.l)))));
  if (d.open) { ajuste(); d.querySelector('[data-l="x"]').focus({ preventScroll: true }); }
}
/** items : [{ titre, html }], i : élément montré d'abord. */
export function ouvrirLoupe(items, i = 0) { serie = items; const d = dlg(); montre(i); if (!d.open) d.showModal(); ajuste(); d.querySelector('[data-l="x"]').focus({ preventScroll: true }); }
export const loupeOuverte = () => !!document.getElementById('loupe')?.open;
export const boutonLoupe = (i, label = 'la représentation') => `<button type="button" class="loupe-btn" data-loupe="${i}" aria-label="Agrandir ${esc(label)}" title="Agrandir">🔍</button>`;
