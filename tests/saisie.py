# Saisie automatique des réponses (justes ou fausses) dans l'écran : sert à e2e.py et e2e_train.py. L'exercice affiché est dans window.__ex.
EX = """async () => { const { colsDe } = await import('./js/rep/boulier.js'); const { enLettres } = await import('./js/rep/lettres.js'); const { CHAMPS } = await import('./js/num/champs.js');
  return __ex.champs.map((c) => ({ id: c.id, type: c.type, rep: c.rep, nb: c.ligne?.nb, n: c.nombres?.length, txt: c.type === 'lettres' ? enLettres(c.rep) : c.type === 'decomp' ? CHAMPS.decomp.texte(c) : '', cols: c.type === 'boulier' ? colsDe(c.rep) : null })); }"""
def remplir(pg, C, juste, essai=0):
    for c in C:
        f = lambda k: pg.locator(f'[data-f="{c["id"]}"]').nth(k); t = c['type']; r = c['rep']
        if t == 'boulier':
            for i, v in enumerate(c['cols']):
                v = v if juste else ((v + 1 + essai) % 10 if i == 9 else v)
                for d, q in (('h', v // 5), ('b', v % 5)):
                    act = pg.evaluate('([i,d]) => { const L=[...document.querySelectorAll(`[data-b^="${i}:${d}"]`)].map(x=>+x.getAttribute("y")); return d==="h" ? L.filter(y=>y>40).length : L.filter((y,k)=>y===90+16*k).length }', [i, d])
                    if act != q: pg.locator(f'[data-b="{i}:{d}{(q - 1) if q > act else q}"]').dispatch_event('click')
        elif t == 'cases':
            for i, x in enumerate(r): pg.locator(f'[data-case="{c["id"]}"]').nth(i).fill(x if juste else str((int(x) + 1 + essai) % 10))
        elif t in ('nombre', 'lettres'): pg.fill(f'#c-{c["id"]}', (c['txt'] or r) if juste else str(987654 + essai))
        elif t == 'decomp': f(0).fill(c['txt'] if juste else ('5' if c['txt'][0] != '(' else '5 × 1') + ('' if essai else ' + 2' if c['txt'][0] != '(' else ' + 2 × 1'))
        elif t in ('decimal', 'intercale'): f(0).fill(r if juste else f'{9000 + essai},7')
        elif t in ('fraction', 'entfrac', 'encadre'):
            for k, x in enumerate(r): f(k).fill(str(x) if juste else str(770 + k + essai))
        elif t == 'ordre':
            while pg.locator('.oligne [data-r]').count(): pg.locator('.oligne [data-r]').first.click()
            o = r if juste else (r[::-1] if not essai else r[1:] + r[:1])
            for i in o: pg.click(f'.oreste [data-i="{i}"]')
        elif t == 'graduation':
            k = r if juste else (r + 1 + essai if r + 1 + essai <= c['nb'] else r - 1 - essai)
            b = pg.locator(f'[data-grad="{c["id"]}"] svg').bounding_box(); pg.mouse.move(0, 0)
            pg.locator(f'[data-grad="{c["id"]}"] svg').click(position={'x': (24 + k / c['nb'] * 366) / 420 * b['width'], 'y': b['height'] * .45})
