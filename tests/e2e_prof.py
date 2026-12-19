# Espace enseignant dans le navigateur : mot de passe, sélection, manuel, projection (tous les exercices : énoncé, correction, représentation ; 3 tailles d'écran, avec et sans chrono : aucun défilement,
# texte ≥ 16 px, rien de coupé), fiche sans correction (PDF A4 contrôlé), verrouillage, 0 erreur JS.
# MDP=… python3 tests/e2e_prof.py    (coffre chiffré avec ce mot de passe ; serveur : python3 -m http.server -d public 8765)
import os, sys, subprocess, tempfile
from playwright.sync_api import sync_playwright
URL = 'http://localhost:8765/'; MDP = os.environ.get('MDP'); SHOTS = os.environ.get('SHOTS')
if not MDP: print('Donnez le mot de passe du coffre : MDP=… python3 tests/e2e_prof.py'); sys.exit(2)
n = 0; fails = []; errs = []
def t(nom, ok, d=''):
    global n
    if ok: n += 1
    else: fails.append(nom); print('✗', nom, d)
MES = """() => { const r = { defile: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1, trop: document.querySelectorAll('.tbox.trop').length, px: 99, qui: '', coupe: '' };
  for (const q of document.querySelectorAll('.tbox')) { if (!q.offsetParent) continue; const B = q.getBoundingClientRect(); if (q.scrollHeight > q.clientHeight + 1 || q.scrollWidth > q.clientWidth + 1) r.trop++;
    const W = document.createTreeWalker(q, NodeFilter.SHOW_TEXT); while (W.nextNode()) { const e = W.currentNode.parentElement; if (!W.currentNode.textContent.trim() || !e.getClientRects().length) continue; const s = e.closest('svg') ? parseFloat(getComputedStyle(e).fontSize) * e.getBoundingClientRect().height / Math.max(1, e.getBBox().height) : parseFloat(getComputedStyle(e).fontSize) * (e.currentCSSZoom || 1); if (s < r.px) { r.px = s; r.qui = W.currentNode.textContent.slice(0, 20); } }
    for (const e of q.querySelectorAll('td, th, svg, .carton, .etiq, .compteur, .rep-fin, .ptxt')) { if (e.closest('.abacus') && e.tagName !== 'svg') continue; const R = e.getBoundingClientRect(); if (R.width && (R.right > B.right + 1.5 || R.left < B.left - 1.5 || R.bottom > B.bottom + 1.5 || R.top < B.top - 1.5)) r.coupe = e.tagName + '.' + (e.className.baseVal ?? e.className); } }
  const dr = document.querySelector('.pdroite svg'); if (dr) { const R = dr.getBoundingClientRect(); for (const e of dr.querySelectorAll('text')) { const E = e.getBoundingClientRect(), k = Math.min(R.width / dr.viewBox.baseVal.width, R.height / dr.viewBox.baseVal.height) * parseFloat(getComputedStyle(e).fontSize); if (k < r.px) { r.px = k; r.qui = 'droite'; } if (E.right > innerWidth + 1 || E.left < -1) r.coupe = 'droite'; } }
  const bn = document.querySelector('.fnotion b'); if (bn.scrollWidth > bn.clientWidth + 1) r.coupe = 'numéro'; const c = document.querySelector('.pcons'); if (c.scrollWidth > c.clientWidth + 1) r.coupe = 'consigne'; const f = document.querySelector('.fctrl').getBoundingClientRect(); if (f.height > 75 || f.right > innerWidth + 1 || f.bottom > innerHeight + 1) r.coupe = 'boutons'; return r; }"""
with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport={'width': 1366, 'height': 768}, accept_downloads=True); pg = cx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); t('lien discret en bas de page', pg.locator('.site-foot a[href="#prof"]').count() == 1); pg.click('.site-foot a[href="#prof"]'); pg.wait_for_selector('#pw')
    pg.fill('#pw', 'mauvais-mot-de-passe'); pg.click('#pgo'); pg.wait_for_function("document.getElementById('pmsg').textContent.includes('incorrect')"); t('mauvais mot de passe refusé', pg.locator('#plock').count() == 0)
    pg.fill('#pw', MDP); pg.click('#pgo'); pg.wait_for_selector('#plock'); t('140 exercices', '140 exercices' in pg.locator('.ptop').inner_text() and pg.locator('.pex').count() == 140); t('rien de plus que dans les autres espaces enseignants', pg.locator('#app h2').all_inner_texts() == ['Le manuel d’exercices', 'Choisir des exercices', 'Ma sélection'], pg.locator('#app h2').all_inner_texts())
    if SHOTS: pg.screenshot(path=f'{SHOTS}/p-accueil.png', full_page=True)
    def sel(x): pg.fill('#pnums', x); pg.click('#psel button')
    nb = lambda: pg.locator('#pcart li:has(b)').count()
    sel('00, 13, 25'); t('« 00, 13, 25 »', nb() == 3); sel('20-23'); t('« 20-23 »', nb() == 7); pg.click('#pclear'); sel('ch1'); t('« ch1 »', nb() == 10)
    sel('45, 139, 140'); m = pg.locator('#punk').inner_text(); t('45 et 139 ajoutés, 140 inconnu', '2 ajoutés' in m and 'inconnu' in m and '140' in m and nb() == 12, m)
    pg.click('#pclear'); pg.click('.pex[data-n="24"]'); pg.click('.pex[data-n="03"]'); t('clic dans la liste', nb() == 2); pg.click('[data-g="order"][data-v="num"]'); t('ordre des numéros', pg.locator('#pcart li').first.inner_text().startswith('03'))
    with pg.expect_download() as d: pg.click('#pdl')
    t('manuel téléchargé, identique à l’original', d.value.suggested_filename.endswith('.pdf') and open(d.value.path(), 'rb').read() == open('prive/manuel.pdf', 'rb').read() if os.path.exists('prive/manuel.pdf') else True)
    # ── Projection : déroulé ──
    pg.click('#pplay'); pg.wait_for_selector('.pman'); t('énoncé seul', pg.locator('.pman .corr, .pman .pas, .pman .rep-fin').count() == 0); t('chapitre jamais affiché', 'boulier' not in pg.locator('.ftop').inner_text().lower() and 'Chapitre' not in pg.locator('.ftop').inner_text())
    t('sans chrono : rien d’affiché', pg.locator('#ftimer, #clock').count() == 0); t('représentation : après la correction', not pg.locator('[data-a="dessin"]').is_visible())
    pg.keyboard.press(' '); pg.wait_for_timeout(60); t('Espace : toute la correction, sans méthode', pg.locator('.pman .crep').count() == 3 and pg.locator('.pman .gdots, .pman .cstep, .pman .corr, .pman .tbox h3, .pman .rep-fin').count() == 0)
    pg.keyboard.press(' '); t('Espace : exercice suivant', pg.locator('.fcount').inner_text() == '2 / 2'); pg.keyboard.press('ArrowLeft'); t('←', pg.locator('.fcount').inner_text() == '1 / 2')
    pg.keyboard.press('c'); pg.wait_for_timeout(60); t('C : correction', pg.locator('.pman .crep').count() == 3); pg.keyboard.press('m'); pg.wait_for_timeout(60); t('M : représentation', pg.locator('.pman .crep svg, .pman .crep table').count() == 3); pg.keyboard.press('c'); pg.wait_for_timeout(60); t('C : cacher', pg.locator('.pman .crep').count() == 0)
    pg.keyboard.press('2'); pg.keyboard.press('z'); t('Z : b) en grand', pg.locator('.pcol:visible').count() == 1 and pg.locator('#tb1').is_visible()); pg.keyboard.press('z'); pg.keyboard.press('Escape'); pg.wait_for_selector('#plock'); t('Échap : retour', True)
    # ── Projection : tous les exercices ──
    pg.click('#pclear'); sel('00-139'); t('« 00-139 »', nb() == 140); pg.click('#pplay'); pg.wait_for_selector('.pman'); T = pg.evaluate('__pman.list.length'); t('tous projetables', T == 140)
    JEU = "([i, s]) => { const P = __pman; if (s === 'e') P.va(i); P.S.corr = s !== 'e'; P.S.dessin = false; P.agir('rien'); if (s === 'c') { P.S.corr = false; P.agir('corr'); } if (s === 'd') { P.S.corr = true; P.S.dessin = false; P.agir('dessin'); } P.ajuste(); }"
    for (w, h, ck) in ((1280, 720, 0), (1366, 768, 0), (1920, 1080, 0), (1280, 720, 180)):
        pg.set_viewport_size({'width': w, 'height': h})
        if ck: pg.keyboard.press('Escape'); pg.wait_for_selector('#plock'); pg.click(f'[data-tps="{ck}"]'); pg.click('#pplay'); pg.wait_for_selector('#clock')
        for i in range(T):
            for s in 'ecd':
                pg.evaluate(JEU, [i, s]); r = pg.evaluate(MES); nm = f'{w}{" chrono" if ck else ""} n° {i:02d} {s}'
                t(nm + ' : tient', not r['defile'] and not r['trop'], str(r)); t(nm + ' : ≥ 16 px', r['px'] >= 15.9, f"{r['px']:.1f} {r['qui']}"); t(nm + ' : rien de coupé', not r['coupe'], r['coupe'])
                if s == 'c': t(nm + ' : exercice / réponse', pg.evaluate("(() => { const d = !!document.querySelector('.pdroite'), B = [...document.querySelectorAll('.tbox')]; return B.every((b) => b.querySelector('.pfig') && (d || b.querySelector('.crep p')) && !b.querySelector('.crep svg, .crep table, .cstep, .gdots, h3') && b.querySelectorAll('.crep p').length < 3); })()"))
                if SHOTS and w == 1366: pg.screenshot(path=f'{SHOTS}/p{i:03d}{s}.png')
    pg.evaluate('__pman.va(0)'); pg.evaluate("document.querySelector('[data-a=\"moins\"]').click()"); t('chrono : − 5 s', pg.inner_text('#clock').startswith('2:5')); pg.keyboard.press('Escape'); pg.wait_for_selector('#plock'); pg.click('[data-tps="15"]'); pg.click('[data-ck="auto"]'); pg.click('#pplay'); pg.wait_for_selector('#clock')
    for _ in range(3): pg.keyboard.press('-')
    pg.wait_for_timeout(200); t('correction automatique à la fin du chrono', pg.locator('.crep').count() == 3); pg.keyboard.press(' '); pg.wait_for_timeout(100); t('exercice suivant : le chrono repart', pg.inner_text('#clock') in ('15', '14')); pg.keyboard.press('Escape'); pg.wait_for_selector('#plock'); pg.click('[data-tps="0"]'); pg.click('#pplay'); pg.wait_for_selector('.pman')
    pg.set_viewport_size({'width': 1366, 'height': 768}); pg.keyboard.press('Escape'); pg.wait_for_selector('#plock')
    # ── Fiche ──
    pg.click('#pprint'); pg.wait_for_selector('#xpaper'); X = pg.locator('#xpaper')
    t('fiche : 140 exercices, 400 questions', X.locator('.xex').count() == 140 and X.locator('.xit').count() == 400); t('fiche : 20 droites', X.locator('.xdroite svg').count() == 20); t('fiche : aucune correction', X.locator('.corr, .rep-fin, .cstep').count() == 0 and not any(x in X.inner_text() for x in ('Réponse', 'Je vérifie', '-mille-'))); t('fiche : prénom, date, logo', 'Prénom' in X.inner_text() and 'Date' in X.inner_text() and X.locator('img.logo-img').evaluate('(i) => i.complete && i.naturalWidth > 0'))
    with tempfile.TemporaryDirectory() as tmp:
        for lay, li in (('suite', 0), ('suite', 1), ('page', 1)):
            pg.click(f'[data-g="layout"][data-v="{lay}"]'); 
            if pg.locator('#xlines').is_checked() != bool(li): pg.click('#xlines')
            t(f'fiche {lay} {li} : lignes', (pg.locator('.xrep').count() > 0) == bool(li)); f = f'{SHOTS or tmp}/fiche-{lay}{li}.pdf'; pg.pdf(path=f, prefer_css_page_size=True, print_background=False)
            inf = subprocess.run(['pdfinfo', f], capture_output=True, text=True).stdout; N = int(inf.split('Pages:')[1].split()[0]); t(f'fiche {lay} : A4 portrait', '594.96 x 841.92' in inf or 'A4' in inf, inf)
            P = [subprocess.run(['pdftotext', '-layout', '-f', str(k + 1), '-l', str(k + 1), f, '-'], capture_output=True, text=True).stdout for k in range(N)]
            t(f'fiche {lay} {li} : pages', N == 140 if lay == 'page' else 18 <= N <= 60, N); t(f'fiche {lay} {li} : aucun exercice coupé', all(x.count('c)') == x.count('a)') == x.count('b)') for x in P)); print(f'  fiche {lay} {"avec" if li else "sans"} lignes : {N} pages')
    cut = pg.evaluate("[...document.querySelectorAll('.xit')].filter((x) => x.scrollWidth > x.clientWidth + 1 || [...x.querySelectorAll('svg, .carton, .compteur, .exo-nb, .ptxt')].some((e) => { const a = e.getBoundingClientRect(), b = x.getBoundingClientRect(); return a.right > b.right + 1 || a.left < b.left - 1 || e.scrollWidth > e.clientWidth + 1 && e.classList.contains('exo-nb'); })).length"); t('fiche : rien ne dépasse', cut == 0, cut)
    pg.click('#xback'); pg.wait_for_selector('#plock'); m = cx.new_page(); m.set_viewport_size({'width': 375, 'height': 740}); pg.evaluate('0')
    # ── Mobile, verrouillage ──
    m.goto(URL + '#prof'); m.wait_for_selector('#pw'); m.fill('#pw', MDP); m.check('#premember'); m.click('#pgo'); m.wait_for_selector('#plock'); t('mobile : sans débordement', m.evaluate('document.documentElement.scrollWidth <= innerWidth')); m.reload(); m.wait_for_selector('#plock'); t('« Rester connectée »', True); m.click('#plock'); m.goto(URL + '#prof'); m.reload(); m.wait_for_selector('#pw'); t('verrouillé : mot de passe oublié', True)
    pg.click('#plock'); pg.goto(URL + '#prof'); pg.wait_for_selector('#pw'); t('verrouillage', pg.locator('#plock').count() == 0)
    raw = pg.evaluate("fetch('prof/exos.bin').then((r) => r.arrayBuffer()).then((b) => new TextDecoder('latin1').decode(b))"); t('exos.bin illisible', 'EXERCICES' not in raw and 'milliers' not in raw); b.close()
t('aucune erreur JavaScript', not errs, str(errs[:4]))
print(f"{'✗' if fails else '✓'} Espace enseignant, navigateur : {n} vérifications réussies, {len(fails)} échec(s)"); sys.exit(bool(fails))
