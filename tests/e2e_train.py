# Tests navigateur de S'entraîner : 14 chapitres × 3 niveaux, réponses justes puis fausses saisies dans l'écran, chrono, niveau automatique,
# rejouer les erreurs, bilan ; ordinateur et mobile 375 px sans débordement, 0 erreur JS.
import os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('URL', 'http://localhost:8765/'); SH = os.environ.get('SHOTS')
fails = []; nb = 0
def check(n, c):
    global nb; nb += 1
    if not c: fails.append(n); print('✗', n, flush=True)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from saisie import EX, remplir
with sync_playwright() as p:
    b = p.chromium.launch()
    for vw, vh, lab in [(1366, 900, 'ordinateur'), (375, 740, 'mobile')]:
        pg = b.new_page(viewport={'width': vw, 'height': vh}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        large = lambda w: check(f'{lab} débordement : {w}', pg.evaluate('document.documentElement.scrollWidth') <= vw)
        def regle(ch, niv, count=5, chrono=0):
            pg.goto(URL + '#accueil'); pg.goto(URL + f'#entrainer?n={ch}'); pg.wait_for_selector('#go'); pg.click(f'[data-g="niv"][data-v="{niv}"]'); pg.click(f'[data-g="count"][data-v="{count}"]'); pg.click(f'[data-g="chrono"][data-v="{chrono}"]'); pg.click('#go'); pg.wait_for_selector('#exhote form')
        pg.goto(URL + '#entrainer'); large('réglages'); check(f'{lab} 14 chapitres à choisir', pg.locator('[data-ch]').count() == 14)
        if SH and vw > 999: pg.screenshot(path=f'{SH}/e-set.png', full_page=True)
        for ch in range(14):
            for niv in (1, 2, 3):
                regle(ch, niv); ex = 0
                while pg.locator('#exhote').count():
                    C = pg.evaluate(EX); juste = ex != 1; nom = f'{lab} ch{ch} n{niv} ex{ex}'; large(nom)
                    if ex == 0: pg.click('#ok'); check(nom + ' : réponse vide signalée', pg.locator('.cmsg.ko').count() >= 1 and 'Essai 1' in pg.inner_text('.essais'))
                    for essai in range(1 if juste else 2):
                        remplir(pg, C, juste, essai)
                        if SH and ex == 0 and niv == 2: pg.screenshot(path=f'{SH}/e-{lab[0]}{ch}q.png', full_page=True)
                        pg.click('#ok')
                        if not juste and not essai: check(nom + ' : indice et 2e essai', pg.locator('#hintbox').is_visible() and 'Essai 2' in pg.inner_text('.essais'))
                    check(nom + (' : juste' if juste else ' : correction'), pg.locator('.fb.ok' if juste else '.sol-wrap .cstep').count() >= 1); large(nom + ' corrigé')
                    if SH and not juste and niv == 2: pg.screenshot(path=f'{SH}/e-{lab[0]}{ch}c.png', full_page=True)
                    if pg.locator('#nx').count() == 0: break
                    pg.click('#nx'); ex += 1
                check(f'{lab} ch{ch} n{niv} bilan', pg.locator('.score').count() == 1 and pg.inner_text('.score').strip() == '4 / 5'); large(f'bilan ch{ch}')
        pg.click('#redo'); pg.wait_for_selector('#exhote form'); check(f'{lab} rejouer : 1 exercice', '1 / 1' in pg.inner_text('.prog'))
        # niveau automatique : tout juste → niveau 2 ; tout faux → redescend
        for att, juste in ((2, True), (1, False)):
            regle(13, 'auto')
            while pg.locator('#exhote').count():
                for essai in range(1 if juste else 2): remplir(pg, pg.evaluate(EX), juste, essai); pg.click('#ok')
                pg.click('#nx')
            check(f'{lab} niveau automatique → {att}', f'chapitre 13 → niveau {att}' in pg.inner_text('.vnote'))
        pg.evaluate("async () => (await import('./js/store.js')).resetAll()")
        regle(8, 1, 5, 1); check(f'{lab} chrono', 'min' in pg.inner_text('#ttxt')); pg.click('#quit'); check(f'{lab} arrêt sans réponse', 'Aucun' in pg.inner_text('.lead')); pg.click('#end')
        check(f'{lab} 0 erreur JS {errs[:2]}', not errs); pg.close()
    # chrono écoulé
    pg = b.new_page(); pg.clock.install(); pg.goto(URL + '#entrainer?n=6'); pg.click('[data-g="chrono"][data-v="1"]'); pg.click('#go'); pg.clock.run_for(63000); check('temps écoulé : correction', 'temps est écoulé' in pg.inner_text('#fb') and pg.locator('.sol-wrap .cstep').count() == 4)
    b.close()
print(f'✗ {len(fails)} échec(s) sur {nb}' if fails else f'✓ S’entraîner : {nb} vérifications réussies, 0 échec'); sys.exit(bool(fails))
