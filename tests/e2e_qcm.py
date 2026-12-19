# QCM dans le navigateur. TNI : les 560 questions, énoncé puis réponse, à 3 tailles d'écran : aucun défilement, rien de coupé, texte ≥ 16 px, chapitre jamais affiché.
# Réviser : parcours juste et faux, « À retenir », loupe, bilan, filtres, chapitres mélangés, mobile 375 px, hub. Serveur : python3 -m http.server -d public 8765
import os, sys
from playwright.sync_api import sync_playwright
URL = 'http://localhost:8765/'; SHOTS = os.environ.get('SHOTS'); n = 0; fails = []; errs = []
def t(nom, ok, d=''):
    global n
    if ok: n += 1
    else: fails.append(f'{nom} {d}'); print('✗', nom, d)
MES = """() => { const q = document.querySelector('.qbox'), B = q.getBoundingClientRect(), r = { defile: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1, trop: q.classList.contains('trop') || q.scrollHeight > q.clientHeight + 1, px: 99, qui: '', coupe: '' };
  const z = parseFloat(q.firstElementChild.style.zoom) || 1, W = document.createTreeWalker(q, NodeFilter.SHOW_TEXT);
  while (W.nextNode()) { const e = W.currentNode.parentElement; if (!W.currentNode.textContent.trim() || !e.getClientRects().length) continue; let s; if (e.closest('svg')) { const c = e.getScreenCTM(); s = parseFloat(getComputedStyle(e).fontSize) * e.getBoundingClientRect().height / Math.max(1, e.getBBox().height); if (e.closest('.carres')) continue; } else s = parseFloat(getComputedStyle(e).fontSize) * (e.currentCSSZoom || z); if (s < r.px) { r.px = s; r.qui = W.currentNode.textContent.slice(0, 20); } }
  for (const e of q.querySelectorAll('td, th, svg, .carton, .etiq, .frac, .qc, .qwhy2, figcaption, .qq')) { const R = e.getBoundingClientRect(); if (R.width && (R.right > B.right + 1.5 || R.left < B.left - 1.5 || R.bottom > B.bottom + 1.5 || R.top < B.top - 1.5)) r.coupe = e.tagName + '.' + e.className; const w = e.closest('.qc, .tn-wrap'); if (w && w !== e) { const V = w.getBoundingClientRect(); if (R.right > V.right + 1.5 || R.left < V.left - 1.5) r.coupe = 'dans ' + w.className; } }
  return r; }"""
JOUE = """async (ch) => { const q = await import('./js/content/qcm.js'), t = await import('./js/num/qcmtni.js'); t.playQcm({ mount() {} }, {}, () => {}, { items: q.QCM[ch].map((it, k) => ({ id: ch, it, Q: q.buildQ(it, 31 + k), order: [2, 0, 3, 1] })) }); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 900})
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    # ── Réviser ──
    pg.goto(URL + '#reviser'); pg.wait_for_selector('#go'); pg.click('#none'); t('rien choisi : bouton inactif', pg.locator('#go').is_disabled())
    pg.click('#all'); t('560 questions', '560 questions' in pg.locator('#av').inner_text(), pg.locator('#av').inner_text())
    pg.click('[data-s="nombres"]'); t('280 sur les nombres', '280 questions' in pg.locator('#av').inner_text()); pg.click('[data-c="20"]'); pg.click('#go')
    for i in range(20):
        pg.wait_for_selector('.choice'); t('étiquette', 'Nombres' in pg.locator('.prog').inner_text()); t('4 propositions', pg.locator('.choice').count() == 4)
        if pg.locator('.chwrap [data-loupe]').count():
            pg.locator('.chwrap [data-loupe="1"]').click(); t('loupe des propositions', pg.locator('#loupe[open] .loupe-c').count() == 1); pg.keyboard.press('ArrowRight'); t('loupe suivante', '3 / 4' in pg.locator('#loupe').inner_text()); pg.keyboard.press('Escape'); t('loupe fermée', pg.locator('#loupe[open]').count() == 0)
        pg.locator('.choice[data-k="0"]').click(); t('juste', 'Bonne réponse' in pg.locator('#fb').inner_text() and 'À retenir' in pg.locator('#fb').inner_text()); t('une représentation', pg.locator('.qfig, .qrep').count() > 0)
        l = pg.locator('.qfig [data-loupe]')
        if l.count(): l.first.click(); t('loupe de la figure', pg.locator('#loupe[open]').count() == 1); t('loupe sans débordement', pg.evaluate("(() => { const d = document.getElementById('loupe'); return d.scrollHeight <= d.clientHeight + 2 && d.scrollWidth <= d.clientWidth + 2; })()"), str(i)); pg.keyboard.press('Escape')
        pg.click('#nxt')
    t('bilan 20 / 20', pg.locator('.score').inner_text().replace(' ', ' ').strip() == '20 / 20'); pg.click('#again'); pg.wait_for_selector('.choice'); t('nouveau QCM', '1 / 20' in pg.locator('.prog').inner_text())
    pg.goto(URL + '#accueil'); pg.goto(URL + '#reviser'); pg.wait_for_selector('#go'); pg.click('[data-s="vocab"]'); pg.click('[data-c="6"]'); pg.click('#go')
    for i in range(6):
        pg.wait_for_selector('.choice'); t('vocabulaire ou méthode', any(w in pg.locator('.prog').inner_text() for w in ('Vocabulaire', 'Méthode'))); pg.locator('.choice:not([data-k="0"])').first.click()
        t('faux : réponse montrée', pg.locator('.choice.bad').count() == 1 and pg.locator('.choice.good').count() == 1 and 'Réponse :' in pg.locator('#fb').inner_text()); pg.click('#nxt')
    t('6 questions à revoir', pg.locator('.errlist details').count() == 6 and pg.locator('.score').inner_text().startswith('0')); pg.click('#fin'); pg.wait_for_selector('.modes')
    # tirage : chapitres mélangés, pas de doublon
    r = pg.evaluate("async () => { const m = await import('./js/num/reviser.js'); const L = []; for (let i = 0; i < 60; i++) { const T = m.tirage(['0', '5', '9'], 10, 'tout', i + 1); L.push([T.length, new Set(T.map((x) => x.it.n)).size, new Set(T.map((x) => x.id)).size, T.every((x, k) => !k || T[k - 1].r <= x.r)].join()); } return [...new Set(L)]; }"); t('tirage', r == ['10,10,3,true'], str(r))
    # hub
    pg.goto(URL + '#accueil'); pg.evaluate(f'''document.body.innerHTML = '<iframe id="f" style="width:1200px;height:800px"></iframe>'; window.M = []; addEventListener("message", (e) => M.push(e.data)); document.getElementById("f").src = "{URL}?hub=1#reviser?n=3&auto=1&q=2"'''); f = pg.frame_locator('#f')
    for i in range(2): f.locator('.choice[data-k="0"]').click(); f.locator('#nxt').click()
    t('hub : 2 questions', '2 / 2' in f.locator('.score').inner_text().replace('\u00a0', ' ')); f.locator('#fin').click(); pg.wait_for_function('M.some((x) => x.type === "fini")'); t('hub : fini', True)
    # ── Mobile ──
    m = b.new_page(viewport={'width': 375, 'height': 740}); m.on('pageerror', lambda e: errs.append(str(e))); m.goto(URL + '#reviser'); m.wait_for_selector('#go')
    lar = "document.documentElement.scrollWidth - innerWidth"; t('mobile : réglages', m.evaluate(lar) <= 0)
    for ch in range(14):
        m.evaluate("""async (ch) => { const r = await import('./js/num/reviser.js'); const ctx = { mount() {}, setView(h) { document.getElementById('app').innerHTML = h; } }; r.runQcm(ctx, [String(ch)], 40, 'tout'); }""", ch)
        for i in range(40):
            d = m.evaluate(lar); m.evaluate("document.querySelector('.choice').click()"); d2 = m.evaluate(lar); r = m.evaluate("[...document.querySelectorAll('.qcmx .tn-wrap, .qcmx .qfig > *')].some((e) => e.scrollWidth > e.clientWidth + 1)"); t(f'mobile ch{ch} q{i + 1} : rien de rogné', not r, m.locator('.qcm-q').inner_text()[:60]); t(f'mobile ch{ch} q{i + 1}', d <= 0 and d2 <= 0, f"{d} {d2} {m.locator('.qcm-q').inner_text()[:60]}")
            if SHOTS and ch in (3, 7) and i in (25, 33): m.screenshot(path=f'{SHOTS}/m{ch}-{i}.png', full_page=True)
            m.evaluate("document.getElementById('nxt').click()")
    # ── En classe : réglages puis TNI ──
    pg.goto('about:blank'); pg.goto(URL + '#classe'); pg.wait_for_selector('[data-act="qcm"]'); pg.click('[data-act="qcm"]'); pg.wait_for_selector('#pk'); pg.click('#none'); pg.click('[data-id="4"]'); pg.click('[data-c="5"]'); pg.click('#go'); pg.wait_for_selector('.q2')
    for i in range(5): pg.keyboard.press(' '); t('réponse montrée', pg.locator('.qc.good').count() == 1 and pg.locator('.qwhy2').count() == 1); pg.keyboard.press(' ')
    pg.wait_for_selector('#pk'); t('fin : retour aux réglages', pg.locator('[data-act="qcm"][aria-pressed="true"]').count() == 1)
    for (w, h) in ((1280, 720), (1366, 768), (1920, 1080)):
        pg.set_viewport_size({'width': w, 'height': h})
        for ch in range(14):
            pg.goto('about:blank'); pg.goto(URL + '#accueil'); pg.evaluate(JOUE, str(ch)); pg.evaluate('document.fonts.ready')
            for i in range(40):
                for e in ('énoncé', 'réponse'):
                    pg.evaluate('__qtni.fit()'); r = pg.evaluate(MES); nm = f'{w} {ch}.{i + 1:02d} {e}'
                    t(nm + ' : aucun défilement', not r['defile'] and not r['trop'], str(r)); t(nm + ' : texte ≥ 16 px', r['px'] >= 15.9, f"{r['px']:.1f} {r['qui']}"); t(nm + ' : rien de coupé', not r['coupe'], r['coupe'])
                    if i in (0, 25): t(nm + ' : chapitre absent', not any(x in pg.locator('.ftop').inner_text() for x in ('Chapitre', 'chapitre', str(ch) + ' ·')))
                    if SHOTS and w == 1366: pg.screenshot(path=f'{SHOTS}/k{ch}-{i + 1:02d}{e[0] if e[0] == "r" else "e"}.png')
                    pg.keyboard.press(' ') if e == 'énoncé' else pg.keyboard.press('ArrowRight')
    b.close()
for e in set(errs): fails.append(e); print('✗ JS', e)
print(f"{'✗' if fails else '✓'} QCM navigateur : {n} vérifications réussies, {len(fails)} échec(s)"); sys.exit(bool(fails))
