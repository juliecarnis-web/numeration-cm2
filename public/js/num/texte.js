// Texte : typographie française et petit balisage (même principe que Résolution de problèmes CM2).
import { fracHtml } from '../rep/fraction.js';
import { grp } from '../rep/rangs.js';
export const NBSP = ' ', NNBSP = ' ';
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** Apostrophe courbe, espaces insécables (? ! : ; « »), milliers, signes d'opération. */
export function typo(s) {
  return String(s).replace(/'/g, '’')
    .replace(/ ([?!:;»])/g, `${NBSP}$1`).replace(/« /g, `«${NBSP}`)
    .replace(/(\d) (?=\d{3}(?!\d))/g, `$1${NNBSP}`).replace(/(\d) (?=\d{3}(?!\d))/g, `$1${NNBSP}`)
    .replace(/ ([×÷=])/g, `${NBSP}$1`).replace(/× /g, `×${NBSP}`);
}
/** Balisage : **gras**, ==rouge==, {{3/4}} fraction. */
const ORD = { e: 'ᵉ', re: 'ʳᵉ', er: 'ᵉʳ' };
export const md = (s) => typo(esc(s)).replace(/(\d)(re|er|e)(?![\wÀ-ÿ])/g, (m, n, e) => n + ORD[e]).replace(/([\wÀ-ÿ]+(?:-t)?-(?:ils?|elles?|on))(?![\wÀ-ÿ-])/g, '<span class="nb">$1</span>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/==(.+?)==/g, '<b class="rouge">$1</b>').replace(/\{\{([^/}]+)\/([^}]+)\}\}/g, (m, a, b) => fracHtml(/^\d+$/.test(a) ? grp(a) : a, /^\d+$/.test(b) ? grp(b) : b))
  .replace(/(<span class="frac"[^>]*><span class="num">[^<]*<\/span><span class="den">[^<]*<\/span><\/span>)([\u00a0 ]?[?!.,;:])/g, '<span class="nb">$1$2</span>');
/** Adresse d'une image (dans l'aperçu en un seul fichier, l'image est incluse : globalThis.__IMG). */
export const imgSrc = (f) => globalThis.__IMG?.[f] || `assets/img/${f}`;
/** Lit un nombre entier saisi (« 30 661 », « 30661 »). null si illisible. */
export function lireEntier(s) {
  const u = String(s ?? '').replace(/[\s​-‍⁠﻿]/g, '').replace(/^=|[.;]$/g, '');
  const t = /^\d{1,3}([.,'’]\d{3})+$/.test(u) ? u.replace(/\D/g, '') : u; // « 30.661 », « 30,661 » : séparateurs de milliers
  return /^\d{1,12}$/.test(t) ? BigInt(t) : null;
}
/** Texte en cursive (titres, consignes) : espace des milliers plus large, l'espace fine se voit à peine dans Playwrite. */
export const curs = (s) => String(s).replace(/ /g, NBSP);
