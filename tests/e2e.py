# Tests navigateur (Playwright) : servir public/ (python3 -m http.server -d public 8765), puis python3 tests/e2e.py
# Étape 1 : accueil, écrans d'attente, hub, leçons 0 à 13 en entier (toutes les images des exemples guidés, À toi de jouer juste et
# faux), module « Un nombre, plusieurs représentations », ordinateur + mobile 375 px sans débordement, 0 erreur JS.
import os, json, subprocess, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from saisie import EX, remplir
URL = os.environ.get('URL', 'http://localhost:8765/')
D = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
import { LECONS } from './public/js/content/lecons.js'; import { framesOf } from './public/js/num/exo.js'; 
console.log(JSON.stringify(Object.fromEntries(Object.entries(LECONS).map(([k, C]) => [k, { ex: C.exemples.map((P) => [framesOf(P).length, P.etapes.length]), jo: C.jouer.length, dem: C.pas ? C.pas.length : C.demarche.length, pas: !!C.pas, dia: C.diapos !== undefined }]))));"""]))
fails = []; nb = 0
def check(n, c):
    global nb; nb += 1
    if not c: fails.append(n); print('✗', n)
with sync_playwright() as p:
    b = p.chromium.launch()
    for vw, vh, lab in [(1366, 900, 'ordinateur'), (375, 740, 'mobile')]:
        pg = b.new_page(viewport={'width': vw, 'height': vh}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        ext = []; pg.on('request', lambda r: ext.append(r.url) if not r.url.startswith((URL, 'data:')) else None)
        def large(w):
            x = pg.evaluate('document.documentElement.scrollWidth'); check(f'{lab} : débordement ({w}, {x}px)', x <= vw)
        pg.goto(URL); pg.wait_for_selector('.modes'); check(f'{lab} 4 modes', pg.locator('.mode').count() == 4)
        check(f'{lab} 15 chapitres, 14 ouverts', pg.locator('.picker .ncard').count() == 15 and pg.locator('.picker a.ncard:not(.bonus-card)').count() == 14)
        pg.click('.homeres summary'); check(f'{lab} ressources', pg.locator('.homeres a.res').count() == 26); large('accueil')
        for h in ['reviser', 'entrainer', 'prof', 'apprendre', 'classe']:
            pg.goto(URL + '#' + h); pg.wait_for_timeout(60); check(f'{lab} #{h}', pg.locator('main h1').count() == 1); large(h)
        for ch, L in D.items():
            pg.goto(URL + f'#apprendre?n={ch}'); pg.wait_for_selector('.vocab'); large(f'{ch} retiens')
            pg.click('#next'); check(f'{lab} {ch} démarche', pg.locator('.lcartes.pas .lcarte' if L['pas'] else '.demarche li').count() == L['dem']); check(f'{lab} {ch} pas de lien vers le bonus', pg.locator('main a[href="#bonus1"]').count() == 0); check(f'{lab} {ch} diapositives', pg.locator('[data-dia]').count() == (4 if L['dia'] else 0) and pg.evaluate('[...document.querySelectorAll("[data-dia] img")].every((i) => i.getAttribute("src"))')); check(f'{lab} {ch} rien de coupé', pg.evaluate('[...document.querySelectorAll(".tn-wrap")].every((e) => e.scrollWidth <= e.clientWidth + 1)') or vw < 500); large(f'{ch} méthode')
            pg.click('#next')
            for e, (nf, ne) in enumerate(L['ex']):
                pg.click(f'[data-ex="{e}"]')
                for i in range(nf - 1): large(f'{ch} ex{e} vue{i}'); pg.click('#fn')
                check(f'{lab} {ch} ex{e} fin', pg.locator('#fn').is_disabled() and pg.locator('#frame .rep-fin, #frame .fsvg').count() >= 1)
                pg.click('#fa'); check(f'{lab} {ch} ex{e} tout montrer', pg.locator('#frame .cstep').count() == ne and pg.locator('#frame .abacus, #frame .tnum, #frame .fsvg, #frame .superp').count() >= 1); large(f'{ch} ex{e} tout')
            for juste in (True, False):
                pg.click('[data-ph="3"]')
                for k in range(L['jo']):
                    large(f'{ch} exercice {k}'); C = pg.evaluate(EX); pg.click('#ok'); check(f'{lab} {ch} {k} champ vide signalé', pg.locator('.cmsg.ko').count() >= 1 or C[0]['rep'] == '0')
                    for essai in range(1 if juste else 2):
                        remplir(pg, C, juste, essai); pg.click('#ok')
                        if not juste and essai == 0: check(f'{lab} {ch} {k} indice + 2e essai', pg.locator('#hintbox').is_visible() and 'Essai 2' in pg.inner_text('.essais')); large(f'{ch} {k} erreur')
                    check(f'{lab} {ch} {k} {"juste" if juste else "correction"}', pg.locator('.fb.ok' if juste else '.sol-wrap .cstep').count() >= 1); large(f'{ch} {k} correction')
                    pg.click('#nx')
                n = L['jo']; check(f'{lab} {ch} bilan', pg.inner_text('.score').strip() == f'{n if juste else 0} / {n}')
            pg.click('#end'); pg.wait_for_selector('.modes')
        # saisies réelles : de gauche à droite, de droite à gauche, avec Tab, en collant ; puis accord, et même réponse renvoyée
        for mode in ('gauche', 'droite', 'tab', 'colle'):
            pg.goto(URL + '#apprendre?n=2'); pg.click('[data-ph="3"]'); I = pg.locator('[data-case]')
            if mode == 'gauche': I.nth(0).click(); pg.keyboard.type('654321')
            elif mode == 'droite': I.nth(5).click(); pg.keyboard.type('123456')
            elif mode == 'tab':
                I.nth(0).focus()
                for x in '654321': pg.keyboard.type(x); pg.keyboard.press('Tab')
            else: I.nth(0).fill('654321')
            pg.fill('#c-cm', '654.322'); pg.click('#ok'); check(f'{lab} tableau rempli : {mode}', pg.locator('.fb.ok').count() == 1)
        pg.goto(URL + '#apprendre?n=0'); pg.click('[data-ph="3"]'); pg.fill('#c-ch', '4459'); pg.fill('#c-le', 'quatre-mille-quatre-cents-cinquante-neuf'); pg.click('#ok'); check(f'{lab} accord signalé', 'mots sont justes' in pg.inner_text('#m-le'))
        pg.click('#ok'); check(f'{lab} même réponse : essai non compté', 'Essai 2' in pg.inner_text('.essais') and pg.locator('#nx').count() == 0)
        pg.fill('#c-le', 'quatre mille quatre cent cinquante neuf'); pg.click('#ok'); check(f'{lab} traits d’union oubliés : compté faux avec la comparaison', pg.locator('.fb.ok').count() == 0 and pg.locator('.sol-wrap .cstep').count() >= 1 and 'traits' in pg.inner_text('#m-le')); pg.click('#nx')
        # bonus : sur l'accueil seulement ; pas d'onglet en plus
        pg.goto(URL + '#apprendre'); pg.wait_for_selector('.picker'); check(f'{lab} pas de bonus dans Apprendre', pg.locator('main a[href="#bonus1"]').count() == 0)
        pg.goto(URL); check(f'{lab} 4 onglets, 1 carte bonus', pg.locator('#nav a').count() == 4 and pg.locator('.bonus-card').count() == 1)
        pg.goto(URL + '#bonus1'); pg.wait_for_selector('.agrid'); large('atelier')
        t = lambda k: pg.inner_text(f'[data-c="{k}"] .corps').replace(' ', ' ').replace('\xa0', ' ')
        pg.fill('#nb', '405 080'); check(f'{lab} saisie → lettres', t('lettres').strip() == 'quatre-cent-cinq-mille-quatre-vingts')
        pg.click('[data-c="compteur"] [data-pm="1:+"]'); pg.click('[data-c="compteur"] [data-pm="1:+"]'); check(f'{lab} compteur : 10e dizaine', t('lettres').strip() == 'quatre-cent-cinq-mille-cent')
        pg.click('[data-c="cartons"] [data-pm="5:-"]'); check(f'{lab} cartons −', '300 000' in t('decomp') and pg.input_value('#nb').replace(' ', ' ') == '305 100')
        pg.locator('[data-b="9:b2"]').dispatch_event('click'); check(f'{lab} boulier → nombre', pg.input_value('#nb').endswith('103'))
        pg.locator('[data-b="9:h1"]').dispatch_event('click'); check(f'{lab} échange proposé', pg.locator('#etat button').count() == 1 and pg.input_value('#nb').endswith('113'))
        pg.click('#etat button'); check(f'{lab} échange fait', pg.locator('[data-rod="8"]').get_attribute('aria-valuenow') == '1')
        pg.locator('[data-rod="9"]').focus(); pg.keyboard.press('ArrowUp'); check(f'{lab} boulier au clavier', pg.input_value('#nb').endswith('114'))
        pg.fill('#nb', '999999999'); large('atelier 999 999 999'); check(f'{lab} max', pg.locator('[data-c="compteur"] [data-pm="0:+"]').is_disabled())
        pg.click('#cacher'); check(f'{lab} tout caché', pg.locator('.cache').count() == 8)
        pg.click('#alea'); check(f'{lab} nombre caché', pg.input_value('#nb') == ''); pg.click('[data-c="tableau"] .cache')
        v = ''.join(pg.locator('[data-c="tableau"] tbody td').all_inner_texts()).strip()
        pg.fill('#nb', '1'); pg.click('#verif'); check(f'{lab} faux signalé', '✗' in pg.inner_text('#etat')); pg.fill('#nb', v); pg.click('#verif'); check(f'{lab} trouvé', 'Bravo' in pg.inner_text('#etat') and pg.locator('.cache').count() == 0)
        pg.click('[data-o="fra"]'); pg.fill('#fn', '11'); pg.fill('#fd', '4'); large('fractions'); check(f'{lab} fraction', t('lettres').strip() == 'onze quarts' and '2,75' in t('decimale'))
        for niv in '123':
            pg.select_option('#nivF', niv)
            for _ in range(15): pg.click('#alea'); large('fraction au hasard')
        check(f'{lab} 0 erreur JS {errs[:2]}', not errs); check(f'{lab} aucun appel extérieur {ext[:2]}', not ext); pg.close()
    # hub : page d'accueil factice avec l'appli dans un cadre
    pg = b.new_page(); pg.goto(URL); pg.set_content(f'<iframe id="f" width="1000" height="700"></iframe><script>window.M=[];addEventListener("message",e=>M.push(e.data))</script>')
    pg.evaluate(f'document.getElementById("f").src="{URL}?hub=1#catalogue"'); pg.wait_for_function('M.length>0'); m = pg.evaluate('M[0]')
    check('hub : catalogue', m['source'] == 'jrjm' and m['type'] == 'catalogue' and len(m['chapitres']) == 14)
    pg.evaluate(f'document.getElementById("f").src="{URL}?hub=1#apprendre?n=1&auto=1"'); f = pg.frame_locator('#f'); f.locator('.vocab').wait_for()
    check('hub : en-tête masqué, 3 phases', not f.locator('.site-header').is_visible() and f.locator('.lstep').count() == 3)
    f.locator('[data-ph="2"]').click(); f.locator('#next').click(); pg.wait_for_function('M.some(x=>x.type==="fini")'); check('hub : fini', True)
    b.close()
print(f'✗ {len(fails)} échec(s) sur {nb}' if fails else f'✓ navigateur : {nb} vérifications réussies, 0 échec'); sys.exit(bool(fails))
