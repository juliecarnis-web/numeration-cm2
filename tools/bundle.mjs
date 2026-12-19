#!/usr/bin/env node
// Fabrique une version « une seule page » de l'application (dist/apercu.html) :
// tout le JavaScript, le CSS et les images sont inclus dans le fichier HTML.
// Sert à l'aperçu publié (claude.ai) ; le site Vercel, lui, utilise public/ tel quel.
//   node tools/bundle.mjs
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUB = join(ROOT, 'public');
const order = [], seen = new Set(), mods = {};

function load(rel) {
  if (seen.has(rel)) return;
  seen.add(rel);
  let src = readFileSync(join(PUB, rel), 'utf8');
  const exportsList = [];
  // imports
  src = src.replace(/^import\s+([\s\S]*?)\s+from\s+'([^']+)';?/gm, (m, what, from) => {
    const dep = normalize(join(dirname(rel), from));
    load(dep);
    what = what.trim();
    if (what.startsWith('* as ')) return `const ${what.slice(5).trim()} = __m[${JSON.stringify(dep)}];`;
    const inner = what.replace(/^\{|\}$/g, '').split(',').map((s) => s.trim()).filter(Boolean).map((s) => s.replace(/\s+as\s+/, ': ')).join(', ');
    return `const { ${inner} } = __m[${JSON.stringify(dep)}];`;
  });
  // export { a, b as c } [from '...']
  src = src.replace(/^export\s*\{([^}]*)\}\s*(?:from\s+'([^']+)')?;?/gm, (m, list, from) => {
    const items = list.split(',').map((s) => s.trim()).filter(Boolean);
    if (from) {
      const dep = normalize(join(dirname(rel), from)); load(dep);
      return items.map((s) => { const [a, b = a] = s.split(/\s+as\s+/); exportsList.push(b); return `const ${b} = __m[${JSON.stringify(dep)}].${a};`; }).join('\n');
    }
    for (const s of items) { const [a, b = a] = s.split(/\s+as\s+/); exportsList.push(b === a ? a : `${b}: ${a}`); }
    return '';
  });
  // export const { a, b } = X;
  src = src.replace(/^export\s+(const|let)\s+\{([^}]*)\}\s*=/gm, (m, kw, list) => {
    for (const s of list.split(',').map((x) => x.trim()).filter(Boolean)) exportsList.push(s.split(':').pop().trim());
    return `${kw} {${list}} =`;
  });
  // export function / const / let / class
  src = src.replace(/^export\s+(async\s+function\*?|function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*)/gm, (m, kw, name) => { exportsList.push(name); return `${kw} ${name}`; });
  if (/^\s*export\s/m.test(src)) throw new Error(`${rel} : export non pris en charge`);
  mods[rel] = { src, exportsList };
  order.push(rel);
}

load('js/app.js');
// Espace enseignant : l'aperçu embarque la version chiffrée (cle.json + exos.bin), et le manuel chiffré si le fichier
// reste sous 30 Mo (aperçu publié fichier par fichier : 32 Mo au plus).
const PROF_DIR = join(PUB, 'prof');
let PROF_JS = 'globalThis.__PROF = {};';
try {
  const P = { 'cle.json': readFileSync(join(PROF_DIR, 'cle.json'), 'utf8'), 'exos.bin': readFileSync(join(PROF_DIR, 'exos.bin')).toString('base64') };
  try { P['manuel.bin'] = readFileSync(join(PROF_DIR, 'manuel.bin')).toString('base64'); } catch { /* pas de manuel */ }
  PROF_JS = `globalThis.__PROF = ${JSON.stringify(P)};`;
} catch { /* pas encore chiffré */ }
// Images de public/assets/img : incluses dans l'aperçu (globalThis.__IMG, lu par imgSrc dans num/texte.js).
const IMG_DIR = join(PUB, 'assets/img');
let IMG_JS = 'globalThis.__IMG = {};';
try {

  const M = {};
  for (const f of readdirSync(IMG_DIR)) if (/\.(jpe?g|png)$/i.test(f)) M[f] = `data:image/${/png$/i.test(f) ? 'png' : 'jpeg'};base64,${readFileSync(join(IMG_DIR, f)).toString('base64')}`;
  IMG_JS = `globalThis.__IMG = ${JSON.stringify(M)};`;
} catch { /* pas d'images */ }
const js = order.map((rel) => `// ───── ${rel}\n__m[${JSON.stringify(rel)}] = (() => {\n${mods[rel].src}\nreturn { ${mods[rel].exportsList.join(', ')} };\n})();`).join('\n\n');

const dataUri = (rel) => `data:image/png;base64,${readFileSync(join(PUB, rel)).toString('base64')}`;
let css = readFileSync(join(PUB, 'css/style.css'), 'utf8');
css = css.replace(/url\(['"]?\.\.\/assets\/logo\.png['"]?\)/g, `url('${dataUri('assets/logo.png')}')`);
// Police cursive intégrée (public/fonts/) : incluse dans le fichier, comme le reste.
css = css.replace(/url\(['"]?\.\.\/fonts\/([^'")]+\.ttf)['"]?\)/g, (m, f) => `url('data:font/ttf;base64,${readFileSync(join(PUB, 'fonts', f)).toString('base64')}')`);
let html = readFileSync(join(PUB, 'index.html'), 'utf8');
html = html.replace(/^<!doctype html>/i, '<!DOCTYPE html>')
  .replace(/\s*<link rel="preload" href="fonts\/[^"]*"[^>]*>/g, '')
  .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="${dataUri('assets/favicon.png')}">`)
  .replace(/<link rel="stylesheet" href="css\/style.css">/, () => `<style>\n${css}\n</style>`)
  .replace(/src="assets\/logo\.png"/g, () => `src="${dataUri('assets/logo.png')}"`)
  .replace(/<script type="module" src="js\/app.js"><\/script>/, () => `<script type="module">\nconst __m = {};\n${PROF_JS}\n${IMG_JS}\n${js.replace(/<\/script/gi, '<\\/script').replace(/src="assets\/logo\.png"/g, () => `src="${dataUri('assets/logo.png')}"`)}\n</script>`);
mkdirSync(join(ROOT, 'dist'), { recursive: true });
if (html.length > 30e6 && PROF_JS.includes('manuel.bin')) {
  // Trop lourd : on retire le manuel de l'aperçu (il reste disponible sur le site).
  const P = JSON.parse(PROF_JS.slice('globalThis.__PROF = '.length, -1)); delete P['manuel.bin'];
  html = html.replace(PROF_JS, () => `globalThis.__PROF = ${JSON.stringify(P)};`);
}
writeFileSync(join(ROOT, 'dist/apercu.html'), html);
console.log(`✓ dist/apercu.html (${order.length} modules, ${Math.round(html.length / 1024)} Ko)`);
