"""Capturas de la landing (vista previa con el envoltorio del tema).
   Sin red, las tipografías se ponen desde NRS_FONTS (paquetes @fontsource) y la foto y el logo de la web se sustituyen por un relleno."""
import os, sys, base64
from pathlib import Path
from playwright.sync_api import sync_playwright
REPO = Path(__file__).resolve().parent.parent
OUT = os.environ.get('NRS_OUT', '/tmp/landing-out'); os.makedirs(OUT, exist_ok=True)
URL = 'file://' + str(REPO / 'public/landing-subconsciente/index.html')
F = os.environ.get('NRS_FONTS', '/tmp/fonts/node_modules/@fontsource/')
faces = [('Oswald', 500, 'oswald/files/oswald-latin-500-normal.woff2'), ('Oswald', 600, 'oswald/files/oswald-latin-600-normal.woff2'),
         ('Inter', 400, 'inter/files/inter-latin-400-normal.woff2'), ('Inter', 500, 'inter/files/inter-latin-500-normal.woff2'),
         ('Inter', 600, 'inter/files/inter-latin-600-normal.woff2'), ('Inter', 700, 'inter/files/inter-latin-700-normal.woff2'),
         ('Caveat', 600, 'caveat/files/caveat-latin-600-normal.woff2')]
CSS = ''.join("@font-face{font-family:'%s';font-weight:%d;src:url(data:font/woff2;base64,%s) format('woff2')}" % (n, w, base64.b64encode(Path(F + f).read_bytes()).decode()) for n, w, f in faces) if Path(F).is_dir() else ''
PIXEL = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYGj4DwADhgGAWjR9awAAAABJRU5ErkJggg==')
def relleno(nombre):
    f = Path(OUT) / nombre
    return dict(path=str(f)) if f.exists() else dict(body=PIXEL)
def abrir(b, w, h, mobile=True, reduce=False, query=''):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=mobile, is_mobile=mobile, locale='es-ES', reduced_motion='reduce' if reduce else 'no-preference')
    pg = ctx.new_page(); errs = []
    pg.route('**/Antonio-Moll-nkosmos*', lambda r: r.fulfill(content_type='image/jpeg' if (Path(OUT) / 'relleno-foto.jpg').exists() else 'image/png', **relleno('relleno-foto.jpg')))
    pg.route('**/antonio-moll-neorejuvenation*', lambda r: r.fulfill(content_type='image/jpeg' if (Path(OUT) / 'relleno-foto.jpg').exists() else 'image/png', **relleno('relleno-foto.jpg')))   # la de la firma (neorejuvenation.app)
    pg.route('**/marca-neorejuvenation-2.png', lambda r: r.fulfill(content_type='image/png', **relleno('relleno-logo.png')))
    pg.on('console', lambda m: errs.append((m.type, m.text)) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: errs.append(('pageerror', str(e))))
    pg.goto(URL + query)
    if CSS: pg.add_style_tag(content=CSS)
    pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(500)
    pg.evaluate("window.dispatchEvent(new Event('resize'))"); pg.wait_for_timeout(300)
    return pg, ctx, errs
def cargar(pg):
    # Las imágenes van diferidas: se baja por la página para que carguen y se vuelve arriba
    h = pg.evaluate('document.documentElement.scrollHeight')
    for y in range(0, h, 600): pg.evaluate('window.scrollTo(0,%d)' % y); pg.wait_for_timeout(120)
    pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_function("[...document.images].every(i=>i.complete&&i.naturalWidth>0)", timeout=8000); pg.wait_for_timeout(300)
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg, ctx, errs = abrir(b, 390, 760, reduce=True)
        pg.screenshot(path=OUT + '/m-1-arriba.png')
        # Para la página entera, las imágenes diferidas se cargan bajando hasta el final
        cargar(pg)
        pg.screenshot(path=OUT + '/m-entera.png', full_page=True); ctx.close()
        pg, ctx, errs2 = abrir(b, 1280, 800, mobile=False, reduce=True)
        pg.screenshot(path=OUT + '/d-1-arriba.png')
        cargar(pg)
        pg.screenshot(path=OUT + '/d-entera.png', full_page=True); ctx.close()
        print('errores:', [e for e in errs + errs2 if 'fonts.g' not in str(e) and 'ERR_' not in str(e)])
        b.close()
