// Papier Seyès du verso des BEX (SVG, en mm) : même zone, mêmes marges et mêmes agrandissements que dans Résolution de problèmes CM2.
export const SEY = { w: 277, h: 184, big: 8, small: 2, marge: 24, margeMax: 32 };
export const ZOOMS = [4, 3.5, 3, 2.5, 2, 1.75, 1.5, 1.25, 1];
export const margeOf = (z) => Math.min(SEY.marge * z, SEY.margeMax);
export const r3 = (v) => Math.round(v * 1000) / 1000;
export function seyesLines(z) {
  const { w, h } = SEY, big = SEY.big * z, small = SEY.small * z, marge = margeOf(z), t = Math.min(z, 2.5); let l = '';
  for (let k = 1; k * small < h; k++) if (k % 4) l += `<line x1="0" y1="${r3(k * small)}" x2="${w}" y2="${r3(k * small)}" stroke="#c6cdea" stroke-width="${r3(0.12 * t)}"/>`;
  for (let x = marge + big; x < w; x += big) l += `<line x1="${r3(x)}" y1="0" x2="${r3(x)}" y2="${h}" stroke="#c6cdea" stroke-width="${r3(0.12 * t)}"/>`;
  for (let k = 1; k * big < h; k++) l += `<line x1="0" y1="${r3(k * big)}" x2="${w}" y2="${r3(k * big)}" stroke="#7d84c4" stroke-width="${r3(0.25 * t)}"/>`;
  return `<rect width="${w}" height="${h}" fill="#ffffff"/>${l}<line x1="${r3(marge)}" y1="0" x2="${r3(marge)}" y2="${h}" stroke="#d9403a" stroke-width="${r3(0.35 * t)}"/>`;
}
/** Largeur d'un texte cursif, en carreaux ; approchée dans Node, mesurée avec la police dans le navigateur. */
let measure = (t, fs) => [...t].length * fs * 0.56;
export const setMeasure = (f) => { measure = f; };
export const mesure = (t, fs) => measure(t, fs);
