"""Pruebas y capturas de la landing de Respira, sobre la vista previa (public/landing-respira/index.html).
Uso (desde la raíz del repo):
  python3 landing-respira/build.py && npx vite build && npx vite preview --port 4182 --strictPort &
  python3 landing-respira/prueba.py [carpeta-de-capturas]
"""
import sys, io, glob
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

BASE = 'http://localhost:4182'
URL = BASE + '/landing-respira/index.html'
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/landing-respira'); OUT.mkdir(parents=True, exist_ok=True)
RAIZ = Path(__file__).resolve().parent.parent

def png(w, h, color, texto=''):
    im = Image.new('RGBA', (w, h), color); d = ImageDraw.Draw(im)
    if texto: d.text((w * .08, h * .3), texto, fill=(255, 255, 255, 255))
    b = io.BytesIO(); im.save(b, 'PNG'); return b.getvalue()
FOTO = png(300, 300, (120, 104, 92, 255)); LOGO = png(600, 134, (0, 0, 0, 0), 'NEOREJUVENATION')
# Los tipos de la web (Google Fonts no se alcanza desde aquí): los mismos archivos que lleva el ejercicio
def fuente(patron): return '/assets/' + Path(sorted(glob.glob(str(RAIZ / 'dist/assets' / patron)))[0]).name
TIPOS = ''.join(f"@font-face{{font-family:'{fam}';font-weight:{peso};src:url({fuente(pat)}) format('woff2')}}" for fam, peso, pat in (
    ('Newsreader', 500, 'newsreader-latin-500-normal-*.woff2'), ('Hanken Grotesk', 400, 'hanken-grotesk-latin-400-normal-*.woff2'),
    ('Hanken Grotesk', 500, 'hanken-grotesk-latin-500-normal-*.woff2'), ('Hanken Grotesk', 600, 'hanken-grotesk-latin-600-normal-*.woff2')))

res = []
def ok(nombre, cond, extra=''):
    res.append((nombre, bool(cond)))
    print(('ok    ' if cond else 'FALLA ') + nombre + ('' if cond else f'  -> {extra}'))

def abrir(b, w, h, consulta='', reloj=False):
    movil = w < 700
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if movil else 1, is_mobile=movil, has_touch=movil, locale='es-ES')
    idas = []
    def ruta(r):
        u = r.request.url
        if 'localhost' in u: return r.continue_()
        if 'antonio' in u.lower(): return r.fulfill(status=200, content_type='image/png', body=FOTO)
        if 'marca-neorejuvenation' in u: return r.fulfill(status=200, content_type='image/png', body=LOGO)
        if 'neorejuvenation.app/respira' in u: idas.append(u); return r.fulfill(status=200, content_type='text/html', body='<p>alta</p>')
        r.abort()
    ctx.route('**/*', ruta)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    if reloj: pg.clock.install()
    pg.goto(URL + consulta); pg.wait_for_load_state('load'); pg.add_style_tag(content=TIPOS)
    if reloj: pg.clock.run_for(400)
    else: pg.wait_for_timeout(900)
    return pg, ctx, errs, idas

with sync_playwright() as p:
    b = p.chromium.launch()

    # 1 · Contenido y enlaces
    pg, ctx, errs, idas = abrir(b, 1440, 900, '?utm_source=meta&utm_campaign=respira')
    d = pg.evaluate("""() => { const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)], r = q('#nrvago');
      return { h1: q('.nrv-h1').textContent, firma: q('.nrv-firma').innerText.replace(/\\s+/g, ' ').trim(), ctas: qa('a[data-nrv-cta]').map(a => a.href), entrar: q('.nrv-in').href,
        marco: q('#nrv-ejercicio').getAttribute('src'), permite: q('#nrv-ejercicio').getAttribute('allow'), indice: qa('.nrv-indice li').length, faq: qa('.nrv-faq details').length,
        raya: r.innerText.includes('—'), tema: ['#main-header', '#main-footer', '.main_title'].map(s => getComputedStyle(q(s)).display).join(),
        h2: getComputedStyle(q('.nrv-h2')).fontFamily.split(',')[0], cuerpo: getComputedStyle(r).fontFamily.split(',')[0], lang: document.documentElement.lang,
        tres0: q('a[href*="3-0-es"]') ? q('a[href*="3-0-es"]').href : '' } }""")
    ok('titular, firma de Antonio encima y nada del tema de la web', d['h1'].replace('\xa0', ' ') == 'Baja el estrés en 5 minutos' and d['firma'] == 'Antonio Moll Autor de NeoRejuvenation' and d['tema'] == 'none,none,none' and d['lang'] == 'es', d)
    ok('tipos de NeoRejuvenation 3.0 (Newsreader y Hanken Grotesk) y ninguna raya larga', 'Newsreader' in d['h2'] and 'Hanken' in d['cuerpo'] and not d['raya'], (d['h2'], d['cuerpo']))
    ok('todos los botones llevan al alta de Respira, marcados como venidos de la landing y con los parámetros de la campaña', len(d['ctas']) == 5 and all(u == 'https://neorejuvenation.app/respira/?desde=landing&utm_source=meta&utm_campaign=respira' for u in d['ctas']), d['ctas'])
    ok('«Ya tengo cuenta» lleva al login con vuelta a Respira; NR 3.0 enlaza a su landing', d['entrar'] == 'https://neorejuvenation.app/respira/?entrar=1' and d['tres0'] == 'https://neorejuvenation.com/3-0-es/', d)
    ok('el ejercicio va en modo landing, con permiso de pantalla encendida; el índice tiene los diez puntos', 'landing=1' in d['marco'] and 'screen-wake-lock' in d['permiso'] and d['indice'] == 10 and d['faq'] == 8, d) if 'permiso' in d else ok('el ejercicio va en modo landing, con permiso de pantalla encendida; el índice tiene los diez puntos', 'landing=1' in d['marco'] and 'screen-wake-lock' in d['permite'] and d['indice'] == 10 and d['faq'] == 8, d)
    pg.screenshot(path=str(OUT / 'escritorio-hero.png'))
    pg.screenshot(path=str(OUT / 'escritorio.png'), full_page=True)
    ok('escritorio: sin errores', not errs, errs)
    ctx.close()

    # 2 · El ejercicio dentro de la landing: portada corta y, al terminar, el botón que lleva al alta
    pg, ctx, errs, idas = abrir(b, 390, 844, '?utm_source=meta', reloj=True)
    f = pg.frame_locator('#nrv-ejercicio'); fr = pg.frames[1]
    ini = fr.evaluate("() => { const q = s => document.querySelector(s), v = e => !!e && e.getClientRects().length > 0; return { titulo: v(q('.rsp-inicio .rsp-titulo')), texto: v(q('.rsp-inicio .rsp-texto')), dur: v(q('.rsp-dur')), salud: v(q('.rsp-salud')), volver: !!q('.rsa-volver') } }")
    ok('dentro de la landing: el reto del nivel 9, «Empezar» y el aviso de salud, sin elegir duración', ini == {'titulo': True, 'texto': False, 'dur': False, 'salud': True, 'volver': False}, ini)
    f.get_by_role('button', name='Empezar').click(); pg.clock.run_for(100)
    pg.clock.fast_forward(20000); pg.clock.run_for(100)
    ok('el ejercicio arranca dentro de la página', fr.evaluate("document.querySelector('.rsp').dataset.estado") == 'activo' and fr.evaluate("document.querySelectorAll('.rsp-niveles .is-on').length") >= 1)
    pg.clock.fast_forward(300000); pg.clock.run_for(200); pg.clock.fast_forward(6500); pg.clock.run_for(300)
    fin = fr.evaluate("() => { const q = s => document.querySelector(s); return { estado: q('.rsp').dataset.estado, boton: q('.rsl-cta') ? q('.rsl-cta').textContent : '', texto: q('.rsl-txt') ? q('.rsl-txt').textContent : '' } }")
    ok('al terminar ofrece crear la cuenta gratis', fin['estado'] == 'fin' and fin['boton'] == 'Crear mi cuenta gratis' and 'vídeo de Antonio' in fin['texto'], fin)
    pg.locator('#nrv-ejercicio').scroll_into_view_if_needed(); pg.screenshot(path=str(OUT / 'movil-fin-ejercicio.png'))
    f.get_by_role('button', name='Crear mi cuenta gratis').click(); pg.clock.run_for(300); pg.wait_for_timeout(500)
    ok('y ese botón lleva al alta con la campaña', idas == ['https://neorejuvenation.app/respira/?desde=landing&utm_source=meta'], idas)
    ctx.close()

    # 3 · Tamaños: nada se sale, el botón fijo del móvil aparece y se retira al final
    for w, h in ((320, 568), (390, 844), (768, 1024), (1440, 900)):
        pg, ctx, errs, idas = abrir(b, w, h)
        m = pg.evaluate("""() => { const q = s => document.querySelector(s), R = e => e.getBoundingClientRect(), b = q('#nrv-barra'), mk = q('#nrv-ejercicio');
          return { ancho: document.documentElement.scrollWidth > innerWidth + 1, barra: getComputedStyle(b).display !== 'none' && !b.classList.contains('is-fuera'), marco: [Math.round(R(mk).width), Math.round(R(mk).height)],
            h1: Math.round(parseFloat(getComputedStyle(q('.nrv-h1')).fontSize)), fondo: getComputedStyle(q('.nrv-firma img')).backgroundColor + ' ' + getComputedStyle(q('.nrv-firma img')).borderRadius, ve: Math.max(0, Math.min(innerHeight, R(mk).bottom) - Math.max(0, R(mk).top)) / R(mk).height, firma: Math.round(R(q('.nrv-firma img')).width), encima: R(q('.nrv-firma')).bottom <= R(q('.nrv-h1')).top + 1 } }""")
        ok(f'{w}×{h}: no se sale de ancho, la firma (100 px, sobre un círculo blanco) va encima del titular y el ejercicio tiene tamaño de móvil', not m['ancho'] and m['firma'] == 100 and m['fondo'] == 'rgb(255, 255, 255) 50%' and m['encima'] and 270 <= m['marco'][0] <= 430 and m['marco'][1] >= 500
           and m['barra'] == (w < 940 and m['ve'] < .5) and not errs, m)
        if w < 940:
            pg.evaluate("document.querySelectorAll('#nrvago details').forEach(d => d.open = true)")
            hu = pg.evaluate("""() => { const mal = [];
              for (const el of document.querySelectorAll('#nrvago h1,#nrvago h2,#nrvago h3,#nrvago p,#nrvago summary,#nrvago li b,#nrvago li span')) {
                const pal = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
                while ((n = w.nextNode())) { const re = /[^\\s\\u00a0]+/g; let m; while ((m = re.exec(n.nodeValue))) pal.push([n, m.index, m.index + m[0].length]); }
                if (pal.length < 4) continue;
                const top = (p) => { const r = document.createRange(); r.setStart(p[0], p[1]); r.setEnd(p[0], p[2]); const b = r.getClientRects(); return b.length ? Math.round(b[b.length - 1].top) : null; };
                const a = top(pal[pal.length - 1]), b = top(pal[pal.length - 2]);
                if (a !== null && b !== null && a - b > 4) mal.push(el.textContent.trim().slice(-40));
              } return mal; }""")
            ok(f'{w}×{h}: ningún texto acaba con una palabra sola en su línea', not hu, hu[:5])
            pg.evaluate("document.querySelectorAll('#nrvago details').forEach(d => d.open = false)")
            pg.evaluate("document.querySelector('#nrv-ejercicio').scrollIntoView({ block: 'center' })"); pg.wait_for_timeout(500)
            ok(f'{w}×{h}: con el ejercicio en pantalla, el botón fijo no tapa sus botones', pg.evaluate("document.querySelector('#nrv-barra').classList.contains('is-fuera')"))
            pg.evaluate("document.querySelector('.nrv-clara').scrollIntoView({ block: 'start' })"); pg.wait_for_timeout(500)
            ok(f'{w}×{h}: al seguir bajando, el botón fijo vuelve', not pg.evaluate("document.querySelector('#nrv-barra').classList.contains('is-fuera')"))
            pg.evaluate("document.querySelector('.nrv-fin .nrv-btn').scrollIntoView({ block: 'center' })"); pg.wait_for_timeout(500)
            ok(f'{w}×{h}: al llegar al último botón, el fijo se retira', pg.evaluate("document.querySelector('#nrv-barra').classList.contains('is-fuera')"))
        if w in (390,): pg.evaluate("scrollTo(0, 0)"); pg.wait_for_timeout(300); pg.screenshot(path=str(OUT / 'movil.png'), full_page=True); pg.screenshot(path=str(OUT / 'movil-hero.png'))
        ctx.close()

    b.close()

mal = [n for n, c in res if not c]
print(f'{len(res) - len(mal)}/{len(res)} bien' + (f' · FALLAN: {mal}' if mal else ''))
sys.exit(1 if mal else 0)
