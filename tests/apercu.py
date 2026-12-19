# Aperçu en un seul fichier (dist/apercu.html) : il démarre et les modes livrés s'ouvrent. À lancer après node tools/bundle.mjs.
import pathlib, sys
from playwright.sync_api import sync_playwright
f = (pathlib.Path(__file__).parent.parent / 'dist/apercu.html').resolve().as_uri(); e = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1366, 'height': 768}); pg.on('pageerror', lambda x: e.append(str(x)))
    pg.goto(f); pg.click('a.ncard >> nth=2'); pg.wait_for_selector('.mascot'); assert pg.evaluate("document.querySelector('.mascot').naturalWidth") > 0
    for ch in range(14):
        pg.click('#nav a[data-r="entrainer"]'); pg.click('#none'); pg.click(f'[data-ch="{ch}"]'); pg.click('#go'); pg.wait_for_selector('#exhote form'); pg.click('#quit')
    pg.click('#nav a[data-r="reviser"]'); pg.click('#all'); pg.click('[data-s="nombres"]'); pg.click('#go')
    for i in range(10): pg.click('.choice >> nth=0'); pg.click('#nxt')
    pg.wait_for_selector('.score')
    pg.click('#nav a[data-r="classe"]'); pg.click('[data-act="qcm"]'); pg.click('#go'); pg.wait_for_selector('.q2 .qc'); pg.keyboard.press(' '); pg.wait_for_selector('.qwhy2'); pg.keyboard.press('Escape'); pg.click('[data-act="ex"]')
    pg.click('#go'); pg.wait_for_selector('.ctni .tbox'); assert pg.locator('.ctni .tbox').count() == 3
    pg.keyboard.press(' '); pg.wait_for_selector('.ctni .crep'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    pg.click('#nav a[data-r="accueil"]') if pg.locator('#nav a[data-r="accueil"]').count() else pg.evaluate("location.hash='#accueil'")
    pg.click('#nav a[data-r="classe"]'); pg.click('text=Bonus : un nombre'); pg.click('#go'); pg.wait_for_selector('.rbloc'); pg.keyboard.press(' '); pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    import os
    pg.evaluate("location.hash = '#prof'"); pg.wait_for_selector('#pw')
    if os.environ.get('MDP'): pg.fill('#pw', os.environ['MDP']); pg.click('#pgo'); pg.wait_for_selector('#pman'); pg.fill('#pnums', '00, 13, 25'); pg.click('#psel button'); pg.click('#pplay'); pg.wait_for_selector('.pman .abacus'); pg.keyboard.press(' ')
    b.close()
print('✗', e) if e else print('✓ aperçu : démarre, 14 chapitres, Réviser, En classe (exercices, QCM et bonus), 0 erreur'); sys.exit(bool(e))
