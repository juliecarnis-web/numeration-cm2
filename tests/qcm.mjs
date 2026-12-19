// Banque de QCM : 40 questions par chapitre, 4 propositions distinctes, UNE SEULE juste. La valeur de chaque proposition est recalculée ici,
// sans utiliser le code de l'application : nombre, lettres, fraction, décomposition, encadrement, représentation.
import { QCM, buildQ, MOTS_CLES } from '../public/js/content/qcm.js';
import { md } from '../public/js/num/texte.js';
import { rep } from '../public/js/rep/index.js';
const NB = Number(process.argv[2] || 120);
let ok = 0; const fails = [];
const t = (nom, c, d = '') => { if (c) ok++; else fails.push(`${nom} ${d}`); };
// ── Fractions exactes [n, d] en BigInt ──
const pg = (a, b) => (b ? pg(b, a % b) : a < 0n ? -a : a);
const Q = (n, d = 1n) => { n = BigInt(n); d = BigInt(d); const g = pg(n, d) || 1n; return [n / g, d / g]; };
const add = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), sub = (a, b) => Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]), mul = (a, b) => Q(a[0] * b[0], a[1] * b[1]);
const eq = (a, b) => a && b && a[0] === b[0] && a[1] === b[1], lt = (a, b) => a[0] * b[1] < b[0] * a[1];
// ── Lettres → nombre ──
const MOT = { zero: 0, un: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60 };
function lettres(x) {
  let tot = 0, g = 0;
  for (const m0 of x.normalize('NFD').replace(/[̀-ͯ]/g, '').split('-')) {
    const m = /^(cent|vingt|million)s$/.test(m0) ? m0.slice(0, -1) : m0;
    if (m === 'et') continue;
    if (m === 'million') { tot += (g || 1) * 1e6; g = 0; } else if (m === 'mille') { tot += (g || 1) * 1e3; g = 0; }
    else if (m === 'cent') { const u = g % 100; g = g - u + (u || 1) * 100; } else if (m === 'vingt' && g % 100 === 4) g += 76;
    else if (m in MOT) g += MOT[m]; else return null;
  }
  return Q(tot + g);
}
const RG = ['unité', 'dizaine', 'centaine', 'millier', 'dizaine de millier', 'centaine de millier', 'million', 'dizaine de million', 'centaine de million'];
const unites = (x) => { // « 5 milliers », « 26 centièmes »
  const m = x.match(/^(\d+) (.+)$/); if (!m) return null; const nom = m[2].replace(/s\b/g, '');
  const d = ['dixième', 'centième', 'millième'].indexOf(nom); if (d >= 0) return Q(m[1], 10n ** BigInt(d + 1));
  const r = RG.indexOf(nom); return r < 0 ? null : Q(BigInt(m[1]) * 10n ** BigInt(r));
};
const net = (x) => String(x).replace(/\*\*/g, '').replace(/(\d)[\s  ](?=\d{3})/g, '$1').replace(/(\d)[\s  ](?=\d{3})/g, '$1').replace(/[  ]/g, ' ').trim();
/** Valeur d'un texte : somme ou différence de termes (nombre, n × p, fraction, mots, « 5 milliers »). */
function val(x) {
  const T = net(x); let acc = null, op = '+';
  for (const k of T.split(/ ([+−]) /)) {
    if (k === '+' || k === '−') { op = k; continue; }
    let v = null; const p = k.replace(/^\(|\)$/g, ''), m = p.match(/^(\d+) × (\d+)$/), f = p.match(/^\{\{(\d+)\/(\d+)\}\}$/), d = p.match(/^(\d+)(?:,(\d+))?$/);
    if (m) v = mul(Q(m[1]), Q(m[2])); else if (f) v = Q(f[1], f[2]); else if (d) v = Q((d[1] || '') + (d[2] || ''), 10n ** BigInt((d[2] || '').length));
    else v = unites(p) || (/^[a-zéè-]+$/.test(p) ? lettres(p) : null);
    if (!v) return null;
    acc = acc === null ? v : op === '+' ? add(acc, v) : sub(acc, v);
  }
  return acc;
}
/** Valeur d'une représentation (ses données). */
function valRep(S) {
  switch (S.t) {
    case 'boulier': case 'compteur': return Q(S.v);
    case 'cartons': return S.tas.reduce((a, [x, n]) => add(a, Q(BigInt(x) * BigInt(n))), Q(0));
    case 'etiquettes': return S.groupes.reduce((a, [n, r]) => add(a, Q(BigInt(n) * 10n ** BigInt(r))), Q(0));
    case 'tableau': { const l = S.lignes[0]; return l.cases ? Q(l.cases.map((c) => c || '0').join('')) : Q(l.v); }
    case 'bandes': return Q(S.n, S.d);
    case 'carres': return add(Q(S.ent), Q(S.cent, 100)); case 'cubesdec': return add(Q(S.ent), add(Q(S.dix, 10), Q(S.cen, 100)));
    case 'ligne': { const a = val(String(S.labs[0])), b = val(String(S.labs[1])); return add(a, mul(sub(b, a), Q(S.pts[0].k, S.par))); }
    case 'bop': return Q(S.op === '+' ? S.a + S.b : S.a - S.b, S.d); default: return null;
  }
}
const v = (c) => (typeof c === 'string' ? val(c) : valRep(c));
/** « a < b < c », « a = b », « x et {{n/d}} » : vrai ou faux. */
function vrai(x) {
  if (/ et /.test(x)) { const [a, b] = x.split(' et '); return eq(val(a), val(b)); }
  const P = net(x).split(/ ([<>=]) /); let r = true;
  for (let i = 1; i < P.length; i += 2) { const a = val(P[i - 1]), b = val(P[i + 1]); if (!a || !b) return null; r &&= P[i] === '=' ? eq(a, b) : P[i] === '<' ? lt(a, b) : lt(b, a); }
  return r;
}
const chiffreDe = (x, r) => { const [a, b = ''] = x.replace(/\s/g, '').split(','); return r >= 0 ? a[a.length - 1 - r] : b[-r - 1]; };
const ent = (x) => Number(x.split(',')[0]), dixiemes = (x) => Number((x.split(',')[1] || '0')[0]), arr = (x) => ent(x) + (dixiemes(x) >= 5 ? 1 : 0);
const boules = (x) => Number(x.match(/(\d+) boules? du haut/)?.[1] || 0) * 5 + Number(x.match(/(\d+) boules? du bas/)?.[1] || 0);
/** Pour chaque règle : fonction (proposition) → juste ? Les données de la règle doivent se lire dans la question. */
const REGLE = {
  egal: (R, q) => { const c = R.cible === null ? valRep(q.fig) : val(R.cible); return (x) => eq(v(x), c); },
  vrai: () => vrai,
  chiffre: (R, q) => { const x = R.x ?? '', nom = q.q.match(/chiffre des \*\*(.+?)\*\*/)?.[1], noms = { unités: 0, dizaines: 1, centaines: 2, milliers: 3, 'dizaines de milliers': 4, 'dizaines de mille': 4, 'centaines de milliers': 5, millions: 6, dixièmes: -1, centièmes: -2, millièmes: -3 }, r = q.fig ? 2 - q.fig.tige : noms[nom]; const src = q.fig ? String(q.fig.v) : net(q.q.match(/Dans \*\*(.+?)\*\*/)[1]); return (c) => src.replace(/\s/g, '') === x && c === chiffreDe(src, r); },
  boules: (R, q) => (c) => q.q.includes(`**${R.d}**`) && boules(c) === R.d,
  boule: (R, q) => { const nom = q.q.match(/tige des \*\*(.+?)\*\*/)[1], h = q.q.includes('du haut'); return (c) => eq(val(c), Q((h ? 5n : 1n) * 10n ** BigInt(RG.indexOf(nom.replace(/s\b/g, ''))))); },
  valeur: (R, q) => { const x = net(q.q.match(/Dans \*\*(.+?)\*\*/)[1]), c = q.q.match(/chiffre \*\*(\d)\*\*/)[1], i = x.indexOf(c); t('chiffre unique', x.split(c).length === 2); return (p) => eq(val(p), Q(BigInt(c) * 10n ** BigInt(x.length - 1 - i))); },
  valdec: (R, q) => { const x = net(q.q.match(/Dans \*\*(.+?)\*\*/)[1]), c = q.q.match(/chiffre \*\*(\d)\*\*/)[1]; t('chiffre unique', x.split(c).length === 2); const j = x.split(',')[1].indexOf(c); return (p) => eq(val(p), Q(c, 10n ** BigInt(j + 1))); },
  complement: (R, q) => { const x = R.x === null ? valRep(q.fig) : val(q.q.match(/(?:à|de) \*\*(.+?)\*\*/)[1]), b = Q(R.but); t('but affiché', net(q.q).includes(R.but)); return (c) => eq(add(x, val(c)), b); },
  suivant: (R, q) => (c) => eq(val(c), add(valRep(q.fig), Q(1))),
  dm: (R, q) => { const x = BigInt(net(q.q).match(/\d{5,}/)[0]), i = (x / 10000n) * 10000n; return (c) => eq(val(c), Q(q.q.includes('avant') ? i : i + 10000n)); },
  encadre: (R, q) => { const x = val(R.x), p = val(R.pas); return (c) => { const [a, m, b] = c.split(' < ').map(val); return eq(m, x) && lt(a, x) && lt(x, b) && eq(sub(b, a), p) && sub(Q(1), Q(1)) && mul(a, Q(p[1], p[0]))[1] === 1n; }; },
  classe: (R) => (c) => c === String(BigInt(R.x.slice({ millions: 0, mille: 3, unites: 6 }[R.quoi], { millions: 3, mille: 6, unites: 9 }[R.quoi]))),
  manque: (R) => { const [g, d] = net(R.e).split(' = '), som = d.split(' + ').filter((x) => x !== '…').reduce((a, x) => add(a, val(x)), Q(0)); return (c) => eq(add(som, val(c)), val(g)); },
  un: (R, q) => (c) => { const x = val(c); return q.q.includes('petite') ? lt(x, Q(1)) : q.q.includes('grande') ? lt(Q(1), x) : eq(x, Q(1)); },
  pas: (R, q) => (c) => eq(val(c), Q(1, q.fig.par)),
  entre: (R) => (c) => { const [a, b] = c.split(' et ').map(val), x = Q(R.n, R.d); return lt(a, x) && lt(x, b) && eq(sub(b, a), Q(1)); },
  entreD: (R) => (c) => { const [a, b] = c.split(' et ').map(val), x = val(R.x); return lt(a, x) && lt(x, b); },
  jusqua1: (R) => (c) => eq(add(Q(R.a, R.d), val(c)), Q(1)),
  dessin: (R, q) => (c) => c === `{{${q.fig.a}/${q.fig.d}}} ${q.fig.op === '+' ? '+' : '−'} {{${q.fig.b}/${q.fig.d}}}`,
  commun: (R) => (c) => Number(c) % R.d1 === 0 && Number(c) % R.d2 === 0,
  denominateur: (R) => (c) => val(c)[0] === 10n ** BigInt(R.x.split(',')[1].length), nbch: (R) => (c) => 10 ** Number(c) === R.d && R.n % 10 !== 0,
  pe: (R) => (c) => c === R.x.split(',')[0], pd: (R) => (c) => eq(val(c), sub(val(R.x), Q(ent(R.x)))),
  apres: (R) => (c) => eq(val(c), add(Q(R.e), Q(R.k, 10))),
  extreme: (R, q) => { const L = q.choix.map(val); return (c) => L.every((x) => eq(x, val(c)) || (R.quoi === 'grand' ? lt(x, val(c)) : lt(val(c), x))); },
  signe: (R) => (c) => (c === '<' ? lt(val(R.a), val(R.b)) : c === '>' ? lt(val(R.b), val(R.a)) : c === '=' && eq(val(R.a), val(R.b))),
  intercale: (R) => (c) => { const x = val(c), d = lt(val(R.a), x) && lt(x, val(R.b)); return R.dedans === 1 ? d : !d; },
  arrondi: (R) => (c) => Number(c) === arr(R.x), deux: (R) => (c) => c === `partie entière ${ent(R.x)} ; arrondi ${arr(R.x)}`, dontArrondi: (R) => (c) => arr(c) === R.a,
  proche: (R, q) => { const x = valRep(q.fig), L = q.choix.map(val), e = (a) => { const d = sub(a, x); return d[0] < 0n ? [-d[0], d[1]] : d; }; return (c) => L.every((y) => eq(y, val(c)) || lt(e(val(c)), e(y))); },
};
const norm = (x) => (typeof x === 'string' ? x : JSON.stringify(x, (k, y) => (typeof y === 'bigint' ? String(y) : y))).toLowerCase().replace(/\s+/g, ' ').replace(/[.]$/, '').trim();
const vus = new Set(); let total = 0, avecImage = 0;
for (let ch = 0; ch < 14; ch++) {
  const L = QCM[ch]; total += L.length;
  t(`ch${ch} : au moins 40 questions`, L.length >= 40); t(`ch${ch} : numéros uniques`, new Set(L.map((x) => x.n)).size === L.length);
  const voc = L.filter((x) => x.kind === 'vocab'), txt = voc.map((x) => [x.q, ...x.choix, x.why].join(' ').toLowerCase()).join(' ');
  t(`ch${ch} : un tiers de vocabulaire`, voc.length * 3 >= L.length);
  for (const m of MOTS_CLES[ch]) t(`ch${ch} : mot « ${m} »`, txt.includes(m.toLowerCase()) || (m === 'fraction équivalente' && /fraction équivalente/i.test(txt)));
  t(`ch${ch} : ordre`, L.map((x) => ['vocab', 'methode', 'nombres'].indexOf(x.kind)).every((x, i, a) => !i || a[i - 1] <= x));
  for (const it of L) {
    const diff = new Set();
    for (let g = 1; g <= (it.fab ? NB : 1); g++) {
      const q = buildQ(it, g), nm = `${it.n} ${it.fab || ''} #${g}`, all = [q.q, q.why, ...q.choix.filter((x) => typeof x === 'string')].join(' ');
      t(`${nm} : 4 propositions distinctes`, q.choix.length === 4 && new Set(q.choix.map(norm)).size === 4, JSON.stringify(q.choix.map(norm)));
      t(`${nm} : « À retenir »`, q.why?.length > 8 && /[.!…)]$/.test(q.why.trim()), q.why);
      t(`${nm} : typographie`, !/'/.test(all) && !/undefined|NaN|null/.test(all) && !/(^|[^{\d,])\d{5,}|,\d{4}/.test(all.replace(/\{\{.+?\}\}/g, '')), all);
      t(`${nm} : affichage`, !/\{\{|\*\*/.test([q.q, q.why, ...q.choix.filter((x) => typeof x === 'string')].map(md).join('')));
      for (const f of [q.fig, q.sol, ...q.choix]) if (f && typeof f === 'object') for (const S of f.figs || [f]) { const h = rep(S); t(`${nm} : dessin`, h.length > 40 && !/NaN|undefined/.test(h)); }
      if (it.fab) {
        if (g === 1) avecImage++;
        t(`${nm} : une représentation`, q.fig || q.sol || q.choix.some((x) => typeof x === 'object'));
        const R = REGLE[q.regle.t]; t(`${nm} : règle connue`, !!R);
        const j = R(q.regle, q), B = q.choix.map((c) => j(c) === true); t(`${nm} : seule la 1re est juste`, B[0] && !B.slice(1).some(Boolean), `${q.q} ${JSON.stringify(q.choix.map(norm))} ${B}`);
        diff.add(norm(q.q) + norm(q.choix[0]) + norm(q.fig || ''));
      } else { const c = norm(q.q + q.choix[0]); t(`${nm} : pas de doublon dans le chapitre`, !vus.has(ch + c)); vus.add(ch + c); }
    }
    if (it.fab) t(`${it.n} ${it.fab} : variété`, diff.size >= Math.min(NB / 2, 8) || ['boules', 'graduationVaut', 'valeurBoule'].includes(it.fab), diff.size);
  }
}
console.log(fails.slice(0, 25).map((f) => `✗ ${f}`).join('\n'));
console.log(`${fails.length ? '✗' : '✓'} QCM : ${ok} vérifications réussies, ${fails.length} échec(s) (${total} questions, dont ${avecImage} avec une représentation, ${NB} tirages chacune)`);
process.exit(fails.length ? 1 : 0);
