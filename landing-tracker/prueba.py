"""Pruebas de la landing del Supplement Tracker sobre la vista previa (envoltorio del tema).
Uso: (cd public && python3 -m http.server 4190) &  python3 landing-tracker/prueba.py [carpeta_capturas]"""
import sys, os
from playwright.sync_api import sync_playwright
URL = 'http://localhost:4190/landing-tracker/index.html'
out = sys.argv[1] if len(sys.argv) > 1 else '/tmp/lt'; os.makedirs(out, exist_ok=True)
fails, total = [], [0]
def ok(n, c, x=''):
    total[0] += 1; print(('ok   ' if c else 'FALLA') + ' ' + n + ('' if c else '  -> ' + str(x)[:300]))
    if not c: fails.append(n)
def recorre(pg):
    pg.evaluate("(async () => { for (let y = 0; y < document.body.scrollHeight; y += 300) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } window.scrollTo(0, 0); })()")
    pg.wait_for_timeout(800)
    return pg.evaluate("[...document.querySelectorAll('#nrtrk img[src*=\"trk-\"]')].map(i => i.naturalWidth)")
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in ((320, 640), (375, 667), (390, 844), (768, 1024), (1024, 768), (1280, 800), (1600, 900)):
        movil = w < 700
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if movil else 1, has_touch=movil, is_mobile=movil, locale='es-ES')
        ctx.route('**/*', lambda r: r.abort() if 'localhost' not in r.request.url else r.continue_())   # sin red aquí: logo y foto de Antonio vienen de neorejuvenation.com
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL); pg.wait_for_load_state('networkidle'); pg.evaluate('document.fonts.ready')
        r = pg.evaluate("""() => { const h1 = document.querySelector('.nrt-h1'); const lh = parseFloat(getComputedStyle(h1).lineHeight);
          return { desborda: document.documentElement.scrollWidth > innerWidth + 1, h1lineas: Math.round(h1.getBoundingClientRect().height / lh),
            fuente: document.fonts.check('600 30px "NRT Oswald"') && document.fonts.check('400 16px "NRT Inter"'),
            h2fam: getComputedStyle(document.querySelector('.nrt-h2')).fontFamily.split(',')[0],
            imgs: [...document.querySelectorAll('#nrtrk img')].map(i => i.complete && i.naturalWidth > 0).filter(x => !x).length,
            ctas: [...document.querySelectorAll('#nrtrk a[data-nrt-cta]')].map(a => a.getAttribute('href')),
            entrar: document.querySelector('.nrt-in').getAttribute('href'),
            barra: getComputedStyle(document.querySelector('.nrt-barra')).display } }""")
        ok(f'{w}px: no desborda a lo ancho', not r['desborda'])
        ok(f'{w}px: título en {"3" if movil else "2"} líneas como mucho', r['h1lineas'] <= (3 if movil else 2), r['h1lineas'])
        ok(f'{w}px: fuentes propias cargadas y sin pisar por el tema', r['fuente'] and 'NRT Oswald' in r['h2fam'], r)
        ok(f'{w}px: imágenes del tracker cargadas', r['imgs'] <= 1, r['imgs'])   # la foto de Antonio viene de neorejuvenation.com
        ok(f'{w}px: botones al tracker', set(r['ctas']) == {'https://neorejuvenation.app/supplement/'} and len(r['ctas']) == 5 and r['entrar'] == 'https://neorejuvenation.app/supplement/?entrar=1', r['ctas'])
        if w == 390:
            ok('móvil: la barra fija se ve en la portada (allí es la llamada)', not pg.evaluate("document.querySelector('.nrt-barra').classList.contains('is-fuera')"))
            pg.evaluate("document.querySelector('.nrt-fin .nrt-btn').scrollIntoView({block:'center'})"); pg.wait_for_timeout(500)
            ok('móvil: y se aparta junto al botón final, ya en oscuro', pg.evaluate("(() => { const c = document.querySelector('.nrt-barra').classList; return c.contains('is-fuera') && c.contains('is-noche') })()"))
            pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(300)
            pg.screenshot(path=f'{out}/movil-portada.png')
            botones = pg.locator('.nrt-toma')
            botones.nth(0).click(); pg.wait_for_timeout(100)
            ok('demo: una marcada → 17 % y «te quedan 2»', pg.inner_text('#nrt-pct') == '17%' and 'Te quedan 2' in pg.inner_text('#nrt-msg'), [pg.inner_text('#nrt-pct'), pg.inner_text('#nrt-msg')])
            botones.nth(1).click(); botones.nth(2).click(); pg.wait_for_timeout(600)
            ok('demo: la mañana completa → 50 %, 3 / 3 y la franja marcada', pg.inner_text('#nrt-pct') == '50%' and pg.inner_text('#nrt-cuenta') == '3 / 3' and pg.evaluate("document.querySelector('.nrt-f-am').classList.contains('is-hecha')") and 'Mañana completada' in pg.inner_text('#nrt-msg'))
            ok('demo: las tomas son botones con estado', pg.locator('.nrt-toma[aria-pressed=true]').count() == 3)
            pg.screenshot(path=f'{out}/movil-demo-hecha.png')
            anchos = recorre(pg)
            ok('móvil: las cuatro capturas del tracker cargan al bajar', len(anchos) == 4 and all(a == 600 for a in anchos), anchos)
            pg.screenshot(path=f'{out}/movil-entera.png', full_page=True)
        if w == 1280:
            ok('escritorio: sin barra fija', r['barra'] == 'none')
            pg.screenshot(path=f'{out}/escritorio-portada.png')
            anchos = recorre(pg)
            ok('escritorio: las cuatro capturas del tracker cargan al bajar', len(anchos) == 4 and all(a == 600 for a in anchos), anchos)
            pg.screenshot(path=f'{out}/escritorio-entera.png', full_page=True)
        ok(f'{w}px: sin errores', not errs, errs)
        ctx.close()
    b.close()
print(f'\n{total[0]-len(fails)}/{total[0]} bien' + (f' · FALLAN: {fails}' if fails else ''))
