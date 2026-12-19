# Tests navigateur du TNI « Un nombre, plusieurs représentations » : aucun défilement, texte ≥ 16 px, réponses, touches, réglages.
import os, sys, itertools
from playwright.sync_api import sync_playwright
URL = os.environ.get('URL', 'http://localhost:8765/'); SH = os.environ.get('SHOTS')
fails = []; nb = 0
def check(n, c):
    global nb; nb += 1
    if not c: fails.append(n); print('✗', n, flush=True)
MES = """() => { const L = []; document.querySelectorAll('.tbox').forEach((b) => { if (!b.offsetParent) return; const z = Number(b.firstElementChild.style.zoom || 1); let mn = 99, q = '';
  b.querySelectorAll('*').forEach((e) => { if (!e.getClientRects().length || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return; let f = parseFloat(getComputedStyle(e).fontSize); const s = e.closest('svg'); if (s) f = parseFloat(e.getAttribute('font-size') || e.parentNode.getAttribute('font-size')) * s.getBoundingClientRect().width / s.viewBox.baseVal.width; else f = e.currentCSSZoom && Math.abs(e.currentCSSZoom - z) < .01 ? f * z : f * z; if (f < mn) { mn = f; q = e.textContent.slice(0, 20) + '/' + e.className; } });
  L.push({ trop: b.classList.contains('trop'), sc: b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1, mn, q, z }); }); return { L, page: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth }; }"""
def ok(pg, n):
    pg.evaluate('__proj.fit()'); m = pg.evaluate(MES)
    check(f'{n} : pas de défilement {[(round(x["z"],2), x["trop"]) for x in m["L"]]}', not m['page'] and not any(x['trop'] or x['sc'] for x in m['L']))
    for x in m['L']: check(f'{n} : texte ≥ 16 px ({x["mn"]:.1f} {x["q"]})', x['mn'] >= 15.9)
COL = lambda b, m, d, t='ent', niv=2: {'borne': b, 'niv': niv, 'ent': {'m': m, 'd': d} if t == 'ent' else {'m': ['boulier'], 'd': ['chiffres']}, 'fra': {'m': m, 'd': d} if t == 'fra' else {'m': ['bandes'], 'd': ['fraction']}}
ENT = ['chiffres', 'lettres', 'boulier', 'tableau', 'compteur', 'cartons', 'etiquettes', 'cubes', 'additive', 'multi']; FRA = ['fraction', 'lettres', 'bandes', 'droite', 'entier', 'decimale', 'egales']
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1366, 'height': 768}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    def projeter(st):
        pg.goto(URL); pg.evaluate("""(st) => { const k = Object.keys(localStorage).find((x) => x.startsWith('cm2-numeration')) || 'cm2-numeration-v1'; const o = JSON.parse(localStorage.getItem(k) || '{}'); globalThis.__k = k; globalThis.__o = o; }""", st)
        pg.evaluate("async (st) => { const m = await import('./js/store.js'); m.setPref('projNum', st); m.setPref('classeAct', 'bonus'); }", st)
        pg.goto(URL + '#classe'); pg.reload(); pg.click('#go'); pg.wait_for_selector('.rbloc')
    base = {'type': 'ent', 'n': 1, 'zeros': 'hasard', 'facon': 'range', 'hasard': False, 'meme': False, 'liste': ''}
    for (w, h) in ([(1280, 720)] if os.environ.get("VITE") else [(1366, 768), (1920, 1080), (1280, 720)]):
        pg.set_viewport_size({'width': w, 'height': h})
        for n in (1, 2, 3):
            for t, K in (('ent', ENT), ('fra', FRA)):
                for m, d in itertools.permutations(K, 2):
                    if m == 'egales' or (w != 1366 and (K.index(m) + K.index(d)) % 3): continue
                    big = 1000000 if t == 'ent' and {m, d} & {'cartons', 'cubes'} else 1000000000
                    liste = ('999999;' * 3 if big == 1000000 else '777777777;' * 3) if t == 'ent' else ''
                    projeter({**base, 'type': t, 'n': n, 'liste': liste, 'cols': [COL(big, [m], [d], t, k + 1) for k in range(3)]})
                    nom = f'{w} {n}× {m}→{d}'; ok(pg, nom); pg.keyboard.press(' '); check(nom + ' réponse', pg.locator('.rq.vu').count() == n); ok(pg, nom + ' réponse')
    pg.set_viewport_size({'width': 1366, 'height': 768})
    # réponses au tableau, touches, barre
    projeter({**base, 'liste': '45 612 ; 7 800', 'cols': [COL(100000, ['etiquettes'], ['chiffres', 'lettres'])] * 3})
    tx = lambda s: pg.inner_text(s).replace(' ', ' ').replace('\xa0', ' ')
    check('liste : 1er nombre', '5 milliers' in tx('.rmont')); check('réponse cachée', '45 612' not in tx('.flash'))
    pg.fill('.rnb', '45 612'); pg.keyboard.press('Enter'); check('réponse au tableau juste', '✓' in tx('.rver') and 'quarante-cinq-mille-six-cent-douze' in tx('.rdem'))
    pg.keyboard.press(' '); check('liste : 2e nombre', '7 milliers' in tx('.rmont')); pg.keyboard.press('n'); pg.keyboard.press('ArrowLeft'); check('retour au nombre précédent', '7 milliers' in tx('.rmont'))
    pg.click('[data-r="boulier"]'); check('représentation ajoutée', pg.locator('.rmont .r-boulier').count() >= 1); pg.click('[data-r="boulier"]'); check('puis demandée', pg.locator('.rdem [data-rod]').count() == 10); ok(pg, 'barre')
    pg.locator('[data-b="6:h0"]').dispatch_event('click'); pg.locator('[data-b="6:b1"]').dispatch_event('click'); pg.locator('[data-b="7:h0"]').dispatch_event('click'); pg.locator('[data-b="7:b2"]').dispatch_event('click'); pg.keyboard.press('c'); check('boulier au tableau juste', '✓' in tx('.r-boulier .rver'))
    pg.select_option('#rch', '100'); check('champ numérique changé en séance', int(tx('.fcount').split()[-1]) == 4 and pg.evaluate('Number(__proj.H[__proj.i][0].X.v) < 100')); pg.keyboard.press('Escape'); check('quitter', pg.locator('#go').count() == 1)
    projeter({**base, 'liste': '4056', 'cols': [COL(10000, ['lettres'], ['tableau', 'compteur'])] * 3})
    pg.locator('.rdem .tnum input').nth(2).click(); pg.keyboard.type('4056'); pg.click('[data-k="0:1"]'); pg.keyboard.press('c'); check('tableau juste, compteur faux', '✓' in tx('.r-tableau .rver') and '✗' in tx('.r-compteur .rver'))
    # même nombre, champs croissants, surprise
    pg.keyboard.press('Escape'); pg.click('[data-n="3"]'); pg.click('[data-pre="meme"]'); pg.fill('#liste', ''); pg.click('#go'); check('même nombre', pg.evaluate('new Set(__proj.H[0].map(x => String(x.X.v))).size') == 1 and pg.evaluate('new Set(__proj.H[0].map(x => String(x.S.m))).size') == 3); ok(pg, 'même nombre')
    pg.keyboard.press('z'); check('agrandir', pg.locator('.pcol:visible').count() == 1); ok(pg, 'agrandi'); pg.keyboard.press('Escape')
    pg.click('[data-pre="champs"]'); check('champs croissants', len(set(pg.locator('.ctab span').all_inner_texts())) == 3)
    for ty in ('ent', 'fra'):
        pg.click(f'[data-ty="{ty}"]'); pg.click('[data-mod="h"]'); pg.click('#go')
        for i in range(25): ok(pg, f'surprise {ty} {i}'); pg.keyboard.press(' '); ok(pg, f'surprise {ty} {i} réponse'); pg.keyboard.press(' ')
        pg.keyboard.press('Escape')
    if SH:
        for nom, st in {'1': {**base, 'facon': 'echange', 'liste': '45612', 'cols': [COL(100000, ['etiquettes', 'cartons'], ['chiffres', 'boulier'])] * 3}, '2': {**base, 'n': 3, 'cols': [COL(10000, ['boulier'], ['chiffres', 'lettres']), COL(100000, ['boulier'], ['chiffres', 'lettres']), COL(1000000, ['boulier'], ['chiffres', 'lettres'])]}, '3': {**base, 'type': 'fra', 'n': 2, 'cols': [COL(10, ['bandes'], ['fraction', 'droite'], 'fra')] * 3}, '4': {**base, 'n': 2, 'cols': [COL(1000000, ['cubes'], ['chiffres']), COL(1000000, ['lettres'], ['tableau', 'etiquettes'])] * 2}}.items():
            st['cols'] = st['cols'][:3]; projeter(st); pg.wait_for_timeout(200); pg.screenshot(path=f'{SH}/t{nom}a.png'); pg.keyboard.press('c'); pg.wait_for_timeout(200); pg.screenshot(path=f'{SH}/t{nom}b.png')
        pg.keyboard.press('Escape'); pg.screenshot(path=f'{SH}/tcfg.png', full_page=True); pg.goto(URL); pg.screenshot(path=f'{SH}/thome.png', full_page=True)
    pg.set_viewport_size({'width': 375, 'height': 740}); pg.goto(URL + '#classe'); pg.reload(); check('mobile réglages', pg.evaluate('document.documentElement.scrollWidth') <= 375)
    check(f'0 erreur JS {errs[:2]}', not errs); b.close()
print(f'✗ {len(fails)} échec(s) sur {nb}' if fails else f'✓ TNI : {nb} vérifications réussies, 0 échec'); sys.exit(bool(fails))
