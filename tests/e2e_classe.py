# Tests navigateur du TNI « Exercices » : 14 chapitres, niveaux 1·2·3 côte à côte, 2 et 1 exercices ; énoncé, indice, vérification, réponse seule, puis avec la représentation :
# aucun défilement, texte ≥ 16 px, représentation présente dans chaque correction, nom du chapitre jamais affiché ; touches ; récapitulatif.
import os, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(__file__))
URL = os.environ.get('URL', 'http://localhost:8765/'); SH = os.environ.get('SHOTS')
fails = []; nb = 0
def check(n, c):
    global nb; nb += 1
    if not c: fails.append(n); print('✗', n, flush=True)
MES = """() => { __classe.ajuste(); const L = []; document.querySelectorAll('.tbox').forEach((b) => { if (!b.offsetParent) return; const z = Number(b.firstElementChild.style.zoom || 1); let mn = 99, q = '';
  b.querySelectorAll('*').forEach((e) => { if (!e.getClientRects().length) return; const inp = e.tagName === 'INPUT'; if (!inp && ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return; let f = parseFloat(getComputedStyle(e).fontSize); const s = e.closest('svg'); if (s) f = parseFloat(e.getAttribute('font-size') || e.parentNode.getAttribute('font-size')) * s.getBoundingClientRect().width / s.viewBox.baseVal.width; else f *= z; if (f < mn) { mn = f; q = (e.textContent || '').slice(0, 18) + '/' + e.tagName + '.' + (e.className.baseVal ?? e.className); } });
  L.push({ trop: b.classList.contains('trop'), sc: b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1, mn, q, z, v: b.firstElementChild.dataset.v, fig: !!b.querySelector('.tnum, .abacus, .fsvg') }); }); return { L, page: document.querySelector('.fctrl').getBoundingClientRect().height > 75 || document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth, txt: document.querySelector('.flash').innerText }; }"""
V = {}
SEC = "[...document.querySelectorAll('.tbox')].filter((b) => b.querySelector('.cstep, .corr, .gdots, h3, .rep-fin') || !b.querySelector('.ten > .exo-sup') || !b.querySelector('.crep p, .crep svg') || b.querySelectorAll('.crep p').length > 2 || /Je |J’|donc/.test(b.querySelector('.crep').innerText)).map((b) => b.innerText)"
def ok(pg, n, corr=False):
    m = pg.evaluate(MES)
    check(f'{n} : défilement {[(x["v"], round(x["z"], 2)) for x in m["L"] if x["trop"] or x["sc"]]}', not m['page'] and not any(x['trop'] or x['sc'] for x in m['L']))
    for x in m['L']:
        check(f'{n} : texte < 16 px ({x["mn"]:.1f} {x["q"]})', x['mn'] >= 15.9)
        if corr: V[x['v']] = V.get(x['v'], 0) + 1; check(f'{n} : correction sans représentation', x['fig'])
    return m
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1366, 'height': 768}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); TITRES = pg.evaluate("async () => (await import('./js/content/notions.js')).NOTIONS.map((n) => [n.title, n.short])")
    def projeter(cols, n=3, mode='tableau', count=3, seed=None, time=0, auto=False):
        pg.goto(URL + '#accueil'); pg.evaluate("async (st) => { const m = await import('./js/store.js'); m.setPref('classeEx', st); m.setPref('classeAct', 'ex'); }", {'n': n, 'tab': 0, 'count': count, 'mode': mode, 'cols': cols, 'time': time, 'auto': auto, 'son': True, **({'seed': seed} if seed else {})})
        pg.goto(URL + '#classe'); pg.reload(); pg.click('#go'); pg.wait_for_selector('.tin2')
    for (w, h) in [(1366, 768), (1280, 720), (1920, 1080)]:
        pg.set_viewport_size({'width': w, 'height': h})
        for ch in range(14):
            for n in (3, 2, 1):
                for mode in (('tableau', 'ardoise') if n == 3 else ('tableau',)):
                    projeter([{'ch': str(ch), 'niveau': k} for k in ((1, 2, 3) if n == 3 else (2, 3, 1) if n == 2 else (3, 1, 2))], n, mode, 5 if w == 1366 else 3, 4242 + ch, 180 if ch % 2 else 0)
                    for i in range(5 if w == 1366 else 3):
                        nom = f'{w} ch{ch} {n}× {mode} écran {i + 1}'; m = ok(pg, nom)
                        check(nom + ' : chapitre affiché', not any(t in m['txt'] for T in TITRES for t in T) and 'hapitre' not in m['txt'])
                        pg.keyboard.press('i'); ok(pg, nom + ' indice')
                        if mode == 'tableau' and i == 0:
                            pg.keyboard.press('Enter'); ok(pg, nom + ' vérifié'); check(nom + ' : messages', pg.locator('.cmsg.ko').count() >= 1)
                        if i == 0 and SH and w == 1366: pg.screenshot(path=f'{SH}/c{ch}-{n}{mode[0]}e.png')
                        if i == 0:
                            check(nom + ' : plus de pas à pas', pg.locator('[data-a="pas"]').count() == 0)
                        pg.keyboard.press(' '); ok(pg, nom + ' réponse'); check(nom + ' : exercice / réponse, rien d’autre', pg.evaluate(SEC) == []); sb = pg.evaluate("document.querySelectorAll('.crep svg, .crep table').length"); ad = pg.evaluate("__classe.cols.filter((_, k) => __classe.L[k][__classe.S.i].champs.some((c) => ['boulier', 'graduation'].includes(c.type))).length"); check(nom + ' : dessin seulement s’il est la réponse', sb == ad)
                        check(nom + ' : toutes corrigées', pg.locator('.tbox .crep').count() == n)
                        if i == 0 and SH and w == 1366: pg.screenshot(path=f'{SH}/c{ch}-{n}{mode[0]}c.png')
                        if i < 2: pg.keyboard.press('m'); ok(pg, nom + ' représentation', True); pg.keyboard.press('m'); pg.evaluate('__classe.ajuste()'); check(nom + ' : représentation cachée', pg.evaluate("document.querySelectorAll('.crep svg, .crep table').length") == sb)
                        pg.keyboard.press(' ')
                    check(f'{w} ch{ch} {n}× {mode} fin : retour aux réglages, ni récapitulatif ni impression', pg.locator('#go').count() == 1 and pg.locator('.trecap, #print, .fend').count() == 0)
    pg.set_viewport_size({'width': 1366, 'height': 768})
    # réponse juste au tableau ; touches dans une case ; agrandir ; retour ; vidéos
    projeter([{'ch': '8', 'niveau': 1}] * 3, 3)
    r = pg.evaluate('__classe.L[1][0].champs[0]'); pg.click('.pcol[data-col="1"] .pclab')
    for k, x in enumerate(r['rep'] if isinstance(r['rep'], list) else [r['rep']]): pg.locator('#tb1 [data-f]').nth(k).fill(str(x))
    pg.keyboard.press('Enter'); check('réponse juste au tableau', pg.locator('#tb1 .cmsg.ok').count() == 1 and pg.locator('#tb0 .cmsg.ko').count() == 0)
    pg.locator('#tb0 [data-f]').first.click(); pg.keyboard.type('c p'); check('les touches écrivent dans la case', pg.locator('.tbox .crep').count() == 0); pg.keyboard.press('Escape')
    pg.keyboard.press('3'); pg.keyboard.press('z'); check('agrandir la carte 3', pg.locator('.pcol:visible').count() == 1 and pg.locator('.pcol.on').get_attribute('data-col') == '2'); ok(pg, 'agrandi'); pg.keyboard.press('z')
    pg.keyboard.press('ArrowRight'); check('écran suivant', '2 / 3' in pg.inner_text('.fcount')); pg.keyboard.press('ArrowLeft'); pg.keyboard.press('c'); pg.keyboard.press('c'); check('correction cachée', pg.locator('.tbox .crep').count() == 0)
    pg.keyboard.press('r'); check('vidéos', pg.locator('#resdlg[open] a').count() >= 1); pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); check('quitter', pg.locator('#go').count() == 1)
    # chrono : à la demande, pause, fin du temps, correction automatique
    D = [{'ch': '8', 'niveau': 1}] * 3; projeter(D, 3); check('sans chrono : rien d’affiché', pg.locator('#ftimer, #clock, [data-a="pause"]').count() == 0); check('représentation : après la correction', not pg.locator('[data-a="dessin"]').is_visible()); pg.keyboard.press('m'); check('M sans effet avant la correction', pg.locator('.crep').count() == 0)
    projeter(D, 3, 'ardoise', time=15); check('chrono lancé', pg.inner_text('#clock') in ('15', '14')); pg.keyboard.press('p'); a = pg.inner_text('#clock'); pg.wait_for_timeout(1300); check('pause', pg.inner_text('#clock') == a and 'Reprendre' in pg.inner_text('[data-a="pause"]')); pg.keyboard.press('+'); check('+ 5 s', int(pg.inner_text('#clock')) == int(a) + 5); pg.keyboard.press('p')
    for _ in range(4): pg.keyboard.press('-')
    pg.wait_for_timeout(200); check('fin du temps : ardoises, pas de correction', 'Ardoises' in pg.inner_text('#clock') and pg.locator('.crep').count() == 0); ok(pg, 'fin du temps'); pg.keyboard.press(' '); pg.wait_for_timeout(100); check('correction à la demande', pg.locator('.crep').count() == 3 and pg.inner_text('#clock') == ''); pg.keyboard.press(' '); pg.wait_for_timeout(100); check('écran suivant : le chrono repart', pg.inner_text('#clock') in ('15', '14'))
    projeter(D, 3, 'ardoise', time=2, auto=True); pg.wait_for_selector('.crep', timeout=5000); check('correction automatique à la fin du temps', pg.locator('.crep').count() == 3); pg.keyboard.press('Escape'); pg.wait_for_selector('#go')
    pg.click('[data-tps="30"]'); check('options du chrono', pg.locator('.ckopt').is_visible()); pg.click('[data-tps="0"]'); check('sans limite', not pg.locator('.ckopt').is_visible())
    ordre = pg.evaluate("[...document.querySelectorAll('#app > *')].map((e) => e.id || e.className || e.tagName)"); check(f'ordre de l’écran comme dans le modèle {ordre}', ordre[0] == 'H1' and ordre.index('cfg') < ordre.index('panel res-panel') < ordre.index('panel') < ordre.index('actions'))
    # réglages : différencier, activités
    pg.click('[data-pre="niveaux"]'); pg.click('[data-ch="5"]'); check('changer de chapitre partout', pg.locator('.ctab').all_inner_texts()[2].count('5 · ') == 1); pg.click('[data-pre="chapitres"]'); check('chapitres qui se suivent', '7 · ' in pg.locator('.ctab').all_inner_texts()[2])
    pg.click('[data-act="bonus"]'); check('bonus', pg.locator('[data-ty]').count() == 2); pg.click('[data-tps="15"]'); pg.click('[data-ck="auto"]'); pg.click('#go'); pg.wait_for_selector('#clock'); pg.evaluate("for (let k = 0; k < 3; k++) document.querySelector('[data-a=\"moins\"]').click()"); pg.wait_for_timeout(200); check('bonus : réponse à la fin du temps', 'Cacher' in pg.inner_text('[data-a="rep"]')); pg.keyboard.press('Escape'); pg.click('[data-tps="0"]')
    pg.click('[data-act="qcm"]'); pg.click('[data-tps="15"]'); pg.click('[data-ck="auto"]'); pg.click('#go'); pg.wait_for_selector('#clock'); pg.evaluate("for (let k = 0; k < 3; k++) document.querySelector('[data-a=\"moins\"]').click()"); pg.wait_for_timeout(200); check('QCM : réponse à la fin du temps', pg.locator('.qwhy2').count() == 1); pg.keyboard.press('Escape'); pg.click('[data-tps="0"]'); pg.click('[data-act="ex"]'); check('retour exercices', pg.locator('[data-niv]').count() == 3)
    if SH: pg.screenshot(path=f'{SH}/c-set.png', full_page=True)
    pg.set_viewport_size({'width': 375, 'height': 740}); pg.reload(); check('mobile réglages', pg.evaluate('document.documentElement.scrollWidth') <= 375)
    check(f'0 erreur JS {errs[:2]}', not errs); b.close()
print('versions de correction utilisées :', V)
print(f'✗ {len(fails)} échec(s) sur {nb}' if fails else f'✓ En classe : {nb} vérifications réussies, 0 échec'); sys.exit(bool(fails))
