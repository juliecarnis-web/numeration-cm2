# BEX (espace enseignant) : les 140 exercices, 280 pages A4 paysage (recto + verso). Recto : rien ne déborde, texte ≥ 14 pt, nombres et figures entiers.
# Verso : cursive Playwrite FR Moderne posée sur les lignes (écart ≤ 0,3 mm), titre rouge souligné, agrandissement ×1 à ×4, rien ne sort de la feuille,
# aucun texte sur un autre. PDF réel : 280 pages. 0 erreur JS.    MDP=… python3 tests/e2e_bex.py
import os, sys, subprocess, tempfile
from playwright.sync_api import sync_playwright
URL = 'http://localhost:8765/'; MDP = os.environ.get('MDP'); n = 0; fails = []; errs = []
if not MDP: print('MDP=… python3 tests/e2e_bex.py'); sys.exit(2)
def t(nom, ok, d=''):
    global n
    if ok: n += 1
    else: fails.append(nom); print('✗', nom, d)
MES = """() => [...document.querySelectorAll('.bsheet')].map((s) => {
  const R = s.getBoundingClientRect(), mm = R.width / 297, o = { n: s.dataset.n || s.dataset.c, recto: s.classList.contains('brecto'), w: R.width, h: R.height, min: 99, qui: '', hors: '', z: Number(s.dataset.z), work: s.dataset.work };
  const dans = (e, B, m = 1) => { const a = e.getBoundingClientRect(); return !a.width || (a.right <= B.right + m && a.left >= B.left - m && a.bottom <= B.bottom + m && a.top >= B.top - m); };
  if (o.recto) { const b = s.querySelector('.bbody'), B = b.getBoundingClientRect(); if (b.scrollHeight > b.clientHeight + 1) o.hors = 'page';
    for (const e of b.querySelectorAll('.exo-nb, .ptxt, .psous, .carton, .etiq, .compteur, svg, .xz')) if (!e.closest('[hidden]') && (!dans(e, (e.closest('.xit') || b).getBoundingClientRect()) || !dans(e, B))) o.hors = e.className.baseVal ?? e.className;
    const W = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); while (W.nextNode()) { const e = W.currentNode.parentElement; if (!W.currentNode.textContent.trim() || e.closest('[hidden]')) continue; const g = e.closest('svg'), f = parseFloat(getComputedStyle(e).fontSize) * (g ? g.getBoundingClientRect().width / g.viewBox.baseVal.width : 1); if (f < o.min) { o.min = f; o.qui = W.currentNode.textContent.slice(0, 20); } }
  } else { const b = s.querySelector('.bseyes'), B = b.getBoundingClientRect(), T = [...b.querySelectorAll('.bsvg > g text.bl, .bsvg > g text.ch, .bsvg > g text.bt')]; o.nb = T.length; o.font = getComputedStyle(T[0]).fontFamily; o.red = b.querySelectorAll('text.bt[fill="#c62828"]').length; o.gras = T.some((e) => Number(getComputedStyle(e).fontWeight) > 300);
    const car = 8 * o.z; o.ecart = Math.max(...T.map((e) => { const y = Number(e.getAttribute('y')) / car; return Math.abs(Math.round(y) - y) * car; }));
    for (const e of b.querySelectorAll('text, .bschema')) if (!dans(e, B, 2)) o.hors = e.textContent.slice(0, 30);
    const C = [...b.querySelectorAll('text.bl, text.bt')].map((e) => [e, e.getBBox()]); for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) { const p = C[i][1], q = C[j][1]; if (Math.abs(p.y - q.y) < 1 && p.x + p.width > q.x + .6 && q.x + q.width > p.x + .6) o.hors = 'textes superposés : ' + C[i][0].textContent + ' / ' + C[j][0].textContent; }
    o.fig = b.querySelectorAll('.bschema, text.ch').length; }
  return o; })"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1400, 'height': 1000}); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL + '#prof'); pg.fill('#pw', MDP); pg.click('#pgo'); pg.wait_for_selector('#plock'); pg.fill('#pnums', '00-139'); pg.click('#psel button'); pg.click('#pprint'); pg.wait_for_selector('#xpaper')
    t('fiche portrait : sans correction', pg.locator('#xpaper .bverso').count() == 0); pg.click('[data-g="layout"][data-v="bex"]'); pg.wait_for_selector('#xpaper[data-polices]', timeout=90000)
    for cadres in (True, False):
        if pg.locator('#xlines').is_checked() != cadres: pg.click('#xlines'); pg.wait_for_selector('#xpaper[data-polices]', timeout=90000)
        t('cursive chargée', pg.evaluate("document.fonts.check('300 20px \"Playwrite FR Moderne\"')")); ov = pg.evaluate("JSON.parse(document.getElementById('xpaper').dataset.over)"); t('aucun débordement signalé', not ov['recto'] and not ov['verso'], ov); I = pg.evaluate(MES)
        t('280 pages, recto puis verso du même exercice', len(I) == 280 and all(x['recto'] == (k % 2 == 0) and int(x['n']) == k // 2 for k, x in enumerate(I)))
        for x in I:
            nm = f'{"recto" if x["recto"] else "verso"} {x["n"]}'; t(nm + ' : A4 paysage', abs(x['w'] - 297 * 96 / 25.4) < 2 and abs(x['h'] - 209 * 96 / 25.4) < 2); t(nm + ' : rien ne déborde', not x['hors'], x['hors'])
            if x['recto']: t(nm + ' : texte ≥ 14 pt', x['min'] * .75 >= 13.95, f"{x['min'] * .75:.1f} {x['qui']}")
            else: t(nm + ' : ×1 à ×4', 1 <= x['z'] <= 4); t(nm + ' : cursive fine', 'Playwrite FR Moderne' in x['font'] and not x['gras']); t(nm + ' : titre rouge', x['red'] >= 1); t(nm + ' : posé sur les lignes', x['ecart'] <= .3, x['ecart']); t(nm + ' : représentation', x['fig'] > 0)
        Z = sorted(x['z'] for x in I if not x['recto']); print(f"  versos : ×{Z[0]} à ×{Z[-1]} ; cadres de travail sur {sum(x.get('work') == 'true' for x in I)} rectos")
    with tempfile.TemporaryDirectory() as d:
        f = os.environ.get('PDF') or f'{d}/bex.pdf'; pg.pdf(path=f, prefer_css_page_size=True, print_background=False); o = subprocess.run(['pdfinfo', f], capture_output=True, text=True).stdout; t('PDF : 280 pages A4 paysage', int(o.split('Pages:')[1].split()[0]) == 280 and '841.92 x 594.96' in o, o)
    pg.set_viewport_size({'width': 375, 'height': 740}); pg.wait_for_timeout(1500); t('mobile : aperçu réduit, sans débordement', pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')); pg.click('#xback'); pg.wait_for_selector('#plock'); t('retour', pg.evaluate("!document.body.classList.contains('print-bex') && !document.body.classList.contains('printing')")); b.close()
t('aucune erreur JavaScript', not errs, str(errs[:4])); print(f"{'✗' if fails else '✓'} BEX : {n} vérifications réussies, {len(fails)} échec(s)"); sys.exit(bool(fails))
