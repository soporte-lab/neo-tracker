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
            imgs: [...document.querySelectorAll('#nrtrk img')].filter(i => !['https://neorejuvenation.com/', 'https://neorejuvenation.app/', 'https://media.neorejuvenation.app/'].some(x => i.src.startsWith(x)) && i.loading !== 'lazy').map(i => i.complete && i.naturalWidth > 0).filter(x => !x).length,
            ctas: [...document.querySelectorAll('#nrtrk a[data-nrt-cta]')].map(a => a.getAttribute('href')),
            entrar: document.querySelector('.nrt-in').getAttribute('href'),
            barra: getComputedStyle(document.querySelector('.nrt-barra')).display } }""")
        ok(f'{w}px: no desborda a lo ancho', not r['desborda'])
        ok(f'{w}px: título en {"3" if movil else "2"} líneas como mucho', r['h1lineas'] <= (3 if movil else 2), r['h1lineas'])
        ok(f'{w}px: fuentes propias cargadas y sin pisar por el tema', r['fuente'] and 'NRT Oswald' in r['h2fam'], r)
        ok(f'{w}px: imágenes propias de la portada cargadas', r['imgs'] == 0, r['imgs'])   # las de neorejuvenation.com y la app vienen de fuera (aquí no hay red); las diferidas, al bajar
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
            m = pg.evaluate("(() => { const t = document.querySelector('.nrt-tel').getBoundingClientRect(); return { r: +(t.width / t.height).toFixed(3), tabs: getComputedStyle(document.querySelector('.nrt-tabs')).display, pm: getComputedStyle(document.querySelector('.nrt-pm-lista')).display } })()")
            e = pg.evaluate("""() => { const r = x => document.querySelector(x).getBoundingClientRect(); const tel = r('.nrt-escaner .nrt-tel'), tx = r('.nrt-escaner-tx'), f = r('.nrt-firma'), h1 = r('.nrt-h1'), top = r('.nrt-top-in');
              return { apilado: tx.bottom <= tel.top, firma: f.top >= top.bottom && f.bottom <= h1.top } }""")
            ok('móvil: escáner con el texto encima del móvil, y la firma entre la cabecera y el titular', e['apilado'] and e['firma'], e)
            ok('móvil: el de los avisos con proporción de iPhone y la portada sin cambios', 0.46 < m['r'] < 0.50 and m['tabs'] == 'none' and m['pm'] == 'none', m)
            pg.screenshot(path=f'{out}/movil-demo-hecha.png')
            anchos = recorre(pg)
            ok('móvil: las cinco capturas del tracker cargan al bajar', len(anchos) == 5 and all(a == 600 for a in anchos), anchos)
            pg.screenshot(path=f'{out}/movil-entera.png', full_page=True)
        if w == 1280:
            ok('escritorio: sin barra fija', r['barra'] == 'none')
            m = pg.evaluate("""() => { const r = e => document.querySelector(e).getBoundingClientRect(); const a = r('.nrt-marco'), t = r('.nrt-tel'), d = r('.nrt-demo');
              return { portada: +(a.width / a.height).toFixed(3), noche: +(t.width / t.height).toFixed(3), tabs: getComputedStyle(document.querySelector('.nrt-tabs')).display,
                pm: r('.nrt-pm-lista').height, msgDentro: r('.nrt-msg').bottom < d.bottom - 9 && r('.nrt-msg').top > r('.nrt-f-am').bottom } }""")
            ok('escritorio: los dos móviles con proporción de iPhone (0,46 a 0,50)', 0.46 < m['portada'] < 0.50 and 0.46 < m['noche'] < 0.50, m)
            ok('escritorio: el de la portada con pestañas, la noche llena y el aviso abajo dentro de la pantalla', m['tabs'] == 'grid' and m['pm'] > 100 and m['msgDentro'], m)
            for i in range(3): pg.locator('.nrt-toma').nth(i).click()
            pg.wait_for_timeout(500)
            e = pg.evaluate("""() => { const r = x => document.querySelector(x).getBoundingClientRect(); const tel = r('.nrt-escaner .nrt-tel'), tx = r('.nrt-escaner-tx'), f = r('.nrt-firma'), cta = r('.nrt-hero-cta'), h1 = r('.nrt-h1');
              return { lado: tel.right < tx.left && tel.top < tx.bottom && tx.top < tel.bottom, ratio: +(tel.width / tel.height).toFixed(3), firma: f.bottom <= h1.top && h1.bottom <= cta.top && f.height >= 100 && f.height < 120 } }""")
            ok('escritorio: escáner con el móvil a la izquierda, proporción de iPhone, y la firma de Antonio encima del titular', e['lado'] and 0.46 < e['ratio'] < 0.50 and e['firma'], e)
            ok('escritorio: la demo funciona dentro del móvil', pg.inner_text('#nrt-pct') == '50%' and 'Mañana completada' in pg.inner_text('#nrt-msg'))
            pg.screenshot(path=f'{out}/escritorio-demo-hecha.png')
            for i in range(3): pg.locator('.nrt-toma').nth(i).click()
            pg.screenshot(path=f'{out}/escritorio-portada.png')
            anchos = recorre(pg)
            ok('escritorio: las cinco capturas del tracker cargan al bajar', len(anchos) == 5 and all(a == 600 for a in anchos), anchos)
            pg.screenshot(path=f'{out}/escritorio-entera.png', full_page=True)
        ok(f'{w}px: sin errores', not errs, errs)
        ctx.close()
    b.close()
print(f'\n{total[0]-len(fails)}/{total[0]} bien' + (f' · FALLAN: {fails}' if fails else ''))
