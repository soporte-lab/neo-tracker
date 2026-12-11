"""Captura del escáner para la landing: la app real con un escaneo de ejemplo (tests/tracker-parent.html?scan=demo).
Uso (desde la raíz del repo):
  npx vite build && npx vite preview --port 4180 --strictPort &
  (cd tests && python3 -m http.server 4181) &
  python3 landing-tracker/captura-escaner.py
Sale public/landing-tracker/img/trk-escaner.webp (375×811 a 2x, llevado a 600×1298 como las demás): el resultado desde «Lo bueno»,
sin las puntuaciones, que la landing no anuncia."""
import json, io, datetime
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

SALIDA = Path(__file__).resolve().parent.parent / 'public/landing-tracker/img/trk-escaner.webp'
VIEJO = 1790000000000
s = lambda i, n, d: {'id': i, 'name': n, 'dose': d, 'brand': '', 'benefits': [], 'notes': '', 'frequency': 'daily'}
CUENTA = {
    'profile': {'value': {'goals': ['antiaging', 'immune', 'skin'], 'lang': 'es'}, 'ts': VIEJO},
    'routine': {'value': {'routine': {'morning': [s('vitc-am', 'Vitamina C', '1000 mg'), s('reishi-am', 'Reishi', '1500 mg')], 'afternoon': [],
                                      'night': [s('vitc-pm', 'Vitamina C', '1000 mg'), s('reishi-pm', 'Reishi', '1500 mg')]}, 'personalMessage': '', 'warnings': []}, 'ts': VIEJO},
    'history': {'value': {}, 'ts': VIEJO},
    'reminders': {'value': {'morning': {'time': '08:00', 'enabled': True}, 'afternoon': {'time': '14:00', 'enabled': False}, 'night': {'time': '21:30', 'enabled': True}, 'tz': 'Europe/Madrid'}, 'ts': VIEJO}}

foto = io.BytesIO(); Image.new('RGB', (600, 800), (236, 238, 242)).save(foto, 'PNG')
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 375, 'height': 811}, device_scale_factor=2, has_touch=True, is_mobile=True, locale='es-ES', timezone_id='Europe/Madrid')
    ctx.route('**/*', lambda r: r.continue_() if 'localhost' in r.request.url else r.abort())
    ctx.add_init_script("if (location.port === '4181') sessionStorage.setItem('cuenta-tracker', %s);" % json.dumps(json.dumps(CUENTA)))
    pg = ctx.new_page(); pg.clock.install(time=datetime.datetime(2026, 12, 11, 10, 0))
    pg.goto('http://localhost:4181/tracker-parent.html?sub=1&scan=demo')
    pg.wait_for_selector('#f')
    fr = [x for x in pg.frames if '4180' in x.url][0]
    fr.wait_for_selector('text=Tu rutina de hoy', timeout=8000)
    fr.locator('button', has_text='Escáner').first.click()
    fr.get_by_role('button', name='Escanear suplemento').click()
    fr.locator('input[type=file]').first.set_input_files(files=[{'name': 'frontal.png', 'mimeType': 'image/png', 'buffer': foto.getvalue()}])
    fr.wait_for_selector('img[src^="data:image"]', timeout=8000)
    fr.get_by_role('button', name='Analizar').click()
    fr.wait_for_selector('text=Lo bueno', timeout=8000)
    pg.wait_for_timeout(1200)   # las barras se animan al entrar
    # Que «Lo bueno» quede arriba, justo debajo de la barra de pestañas
    fr.add_style_tag(content='body{padding-bottom:40vh}')   # margen para poder subir «Lo bueno» hasta arriba
    fr.evaluate("""() => { const h = [...document.querySelectorAll('h2')].find(x => x.textContent.trim() === 'Lo bueno');
      let nav = [...document.querySelectorAll('button')].find(x => /escáner/i.test(x.textContent)); while (nav && !/fixed|sticky/.test(getComputedStyle(nav).position)) nav = nav.parentElement;
      const alto = nav ? nav.getBoundingClientRect().bottom : 0;
      scrollBy(0, h.getBoundingClientRect().top - alto - 18) }""")
    pg.wait_for_timeout(400)
    png = pg.screenshot()
    b.close()
im = Image.open(io.BytesIO(png)).resize((600, 1298), Image.LANCZOS)   # 375×811 a 2x, al tamaño de las demás
im.save(SALIDA, 'WEBP', quality=86, method=6)
print(SALIDA.name, im.size, SALIDA.stat().st_size, 'bytes')
