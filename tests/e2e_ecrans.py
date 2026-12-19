# Mise en page sur toutes les tailles d'écran : contenu centré, agrandi sur grand écran, exercice entier à l'écran, rien ne dépasse.
import os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('URL', 'http://localhost:8765/'); fails = []; nb = 0
def check(n, c, d=''):
    global nb; nb += 1
    if not c: fails.append(n); print('✗', n, d, flush=True)
MES = """() => { const m = document.getElementById('app'), K = [...m.children].filter((e) => e.getClientRects().length && e.tagName !== 'DIALOG').map((e) => e.getBoundingClientRect()), l = Math.min(...K.map((r) => r.left)), r = Math.max(...K.map((x) => x.right)), t = Math.min(...K.map((x) => x.top)), b = Math.max(...K.map((x) => x.bottom)), H = document.querySelector('.site-header').getBoundingClientRect(), F = document.querySelector('.site-foot').getBoundingClientRect(), W = document.documentElement.clientWidth;
  const mil = (s) => { const e = document.querySelector(s); if (!e) return 0; const R = document.createRange(); R.selectNodeContents(e); const q = R.getBoundingClientRect(); return (q.left + q.right) / 2 - W / 2; };
  return { W, dep: document.documentElement.scrollWidth - W, gauche: l, droite: W - r, haut: t - H.bottom, bas: F.top - b, bout: (() => { const e = document.querySelector('.ex-actions, .choices'); return e ? e.getBoundingClientRect().bottom + scrollY - innerHeight : 0; })(), defile: document.documentElement.scrollHeight - innerHeight, px: parseFloat(getComputedStyle(m).fontSize) * (m.currentCSSZoom || 1), cons: mil('.ex-instr.cons, .qcm-q'), nb: (() => { const e = document.querySelector('.exo-sup > *'); if (!e) return 0; const q = e.getBoundingClientRect(); return (q.left + q.right) / 2 - W / 2; })(), btn: mil('.ex-actions'), h1: mil('#app h1') }; }"""
T = [(320, 640), (375, 740), (768, 1024), (1024, 768), (1280, 720), (1366, 768), (1440, 900), (1920, 1080), (2560, 1080), (2560, 1440), (3840, 2160)]
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in T:
        pg = b.new_page(viewport={'width': w, 'height': h}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        def vue(n, exo=False):
            pg.wait_for_timeout(60); m = pg.evaluate(MES); nm = f'{w}×{h} {n}'
            check(nm + ' : rien ne dépasse', m['dep'] <= 0, m); check(nm + ' : centré en largeur', abs(m['gauche'] - m['droite']) <= 3, m); check(nm + ' : titre et consigne au milieu', all(abs(m[k]) <= 4 for k in ('h1', 'cons', 'nb', 'btn')) or (not exo and n == 'accueil'), m)
            if m['defile'] <= 0: check(nm + ' : centré en hauteur', abs(m['haut'] - m['bas']) <= 45 * max(1, m['px'] / 16), m)
            check(nm + ' : taille du texte', m['px'] >= (16 if w < 1900 else 17 if w < 2500 or h < 1200 else 22 if w < 3000 else 30), m['px'])
            return m
        pg.goto(URL); vue('accueil')
        for c in (0, 4, 8, 13):
            pg.goto(URL + f'#apprendre?n={c}'); pg.wait_for_selector('.lstep')
            for k in range(4): pg.click(f'[data-ph="{k}"]'); vue(f'leçon {c} phase {k + 1}', k == 3)
        for r in ('apprendre', 'reviser', 'entrainer', 'classe', 'bonus1', 'prof'): pg.goto(URL + '#' + r); pg.wait_for_timeout(60); vue(r)
        for c in range(14):
            pg.goto(URL + '#accueil'); pg.goto(URL + f'#entrainer?n={c}'); pg.wait_for_selector('#go'); pg.click('[data-g="niv"][data-v="2"]'); pg.click('#go'); pg.wait_for_selector('#exhote form'); m = vue(f'exercice {c}', True)
            if w >= 1900: check(f'{w}×{h} exercice {c} : entier à l’écran', m['bout'] <= 0, m['bout'])
        pg.goto(URL + '#reviser'); pg.wait_for_selector('#all'); pg.click('#all'); pg.click('#go'); pg.wait_for_selector('.choice'); vue('QCM', True); pg.click('.choice'); vue('QCM répondu', True)
        check(f'{w}×{h} 0 erreur JS', not errs, errs[:2]); pg.close()
    b.close()
print(f'✗ {len(fails)} échec(s) sur {nb}' if fails else f'✓ Écrans : {nb} vérifications réussies, 0 échec'); sys.exit(bool(fails))
