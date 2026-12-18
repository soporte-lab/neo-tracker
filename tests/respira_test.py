"""Pruebas del ejercicio Respira (respira.html), con el reloj controlado.
Uso (desde la raíz del repo):
  npx vite build && npx vite preview --port 4182 --strictPort &
  python3 tests/respira_test.py [carpeta-de-capturas]
"""
import sys, json, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = 'http://localhost:4182/respira.html'
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/respira'); OUT.mkdir(parents=True, exist_ok=True)
RAIZ = Path(__file__).resolve().parent.parent

# El plan (fases y duración) sale del propio motor: una sola fuente
datos = json.loads(subprocess.run(['node', '--input-type=module', '-e', '''
const m = await import(process.argv[1] + "/src/respira/motor.js");
const p = m.planificar();
console.log(JSON.stringify({ fases: p.fases, total: p.total }));
''', str(RAIZ)], capture_output=True, text=True, check=True).stdout)
FASES, TOTAL = datos['fases'], datos['total']
PREP = 4

res = []
def ok(nombre, cond, extra=''):
    res.append((nombre, bool(cond)))
    print(('ok    ' if cond else 'FALLA ') + nombre + ('' if cond else f'  -> {extra}'))

WL = "window.__wl = 0; window.__wlr = 0; Object.defineProperty(navigator, 'wakeLock', { value: { request: () => { window.__wl++; return Promise.resolve({ release() { window.__wlr++; } }); } } });"

def abrir(b, w, h, movil=True, reducido=False):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if movil else 1, is_mobile=movil, has_touch=movil,
                        locale='es-ES', reduced_motion='reduce' if reducido else 'no-preference')
    fuera = []
    ctx.route('**/*', lambda r: r.continue_() if 'localhost' in r.request.url else (fuera.append(r.request.url), r.abort()))
    ctx.add_init_script(WL)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.clock.install()
    pg.goto(URL); pg.wait_for_load_state('networkidle'); pg.clock.run_for(300)
    return pg, ctx, errs, fuera

class Reloj:
    """Lleva el segundo del ejercicio (0 = primera subida)."""
    def __init__(self, pg): self.pg, self.t = pg, -PREP + 0.1
    def ir(self, seg):
        d = int(round((seg - self.t) * 1000)); assert d >= 0, (seg, self.t)
        if d: self.pg.clock.fast_forward(d)
        self.pg.clock.run_for(60); self.t = seg + 0.06

def empezar(pg):
    pg.get_by_role('button', name='Empezar').click(); pg.clock.run_for(100)
    return Reloj(pg)

LEE = """() => { const q = s => document.querySelector(s), r = q('.rsp'); return {
  estado: r.dataset.estado, fase: q('.rsp-fase').textContent, abajo: q('.rsp-abajo').innerText.trim(), arriba: q('.rsp-arriba').innerText.trim(),
  puntos: document.querySelectorAll('.rsp-niveles .is-on').length, nivelLeido: q('.rsp-niveles').getAttribute('aria-label'),
  noche: +getComputedStyle(r).getPropertyValue('--noche'), mandos: !q('.rsp-mandos').hidden } }"""

with sync_playwright() as p:
    b = p.chromium.launch()

    # 1 · Pantalla de inicio
    pg, ctx, errs, fuera = abrir(b, 390, 844)
    ini = pg.evaluate("() => { const q = s => document.querySelector(s); const c = q('.rsp-inicio'); return { estado: q('.rsp').dataset.estado, titulo: c.querySelector('.rsp-titulo').textContent, salud: c.querySelector('.rsp-salud').textContent, foto: q('.rsp-foto').naturalWidth, arriba: getComputedStyle(q('.rsp-arriba')).display } }")
    ok('inicio: el reto, el aviso de salud y la foto de fondo', ini['estado'] == 'inicio' and ini['titulo'] == '¿Llegas al nivel 9?' and 'médico' in ini['salud'] and ini['foto'] > 0 and ini['arriba'] == 'none', ini)
    pg.screenshot(path=str(OUT / 'inicio.png'))

    # 2 · Preparación: cuatro segundos para soltar el aire
    r = empezar(pg)
    e = pg.evaluate(LEE)
    ok('al empezar: solo «Suelta todo el aire», sin nivel todavía y con la pantalla despierta', e['estado'] == 'activo' and e['abajo'] == 'Suelta todo el aire' and e['arriba'] == '' and e['puntos'] == 0 and pg.evaluate('window.__wl') == 1, e)

    # 3 · Cada fase: a la vista, un solo texto; el nivel, en los puntos
    mal = []
    for f in FASES:
        r.ir(f['t0'] + 0.5)
        e = pg.evaluate(LEE)
        texto = 'Coge aire' if f['tipo'] == 'entra' else 'Suelta el aire'
        if not (e['abajo'] == texto and e['arriba'] == '' and e['puntos'] == f['nivel'] and e['nivelLeido'] == f"Nivel {f['nivel']} de 9"):
            mal.append((f['t0'], f['tipo'], e))
        if f['tipo'] == 'entra' and (f['nivel'], f['k']) in ((1, 1), (9, 4)): pg.screenshot(path=str(OUT / f"nivel{f['nivel']}.png"))
        if f['tipo'] == 'sale' and (f['nivel'], f['k']) == (5, 2): pg.screenshot(path=str(OUT / 'nivel5.png'))
    ok(f'las {len(FASES)} fases: un solo texto a la vista («Coge aire» o «Suelta el aire») y los puntos del nivel encendidos', not mal, mal[:2])
    ok('el fondo se va cerrando hacia la noche', 0.9 < pg.evaluate(LEE)['noche'] <= 1)

    # 4 · Cierre en calma y pantalla final
    r.ir(TOTAL + 0.5)
    e = pg.evaluate(LEE)
    ok('al acabar: un momento de calma («Respira a tu ritmo»), sin botones', e['estado'] == 'cierre' and e['abajo'] == 'Respira a tu ritmo' and not e['mandos'] and pg.evaluate('window.__wlr') >= 1, e)
    pg.clock.fast_forward(6200); pg.clock.run_for(200)
    fin = pg.evaluate("() => ({ estado: document.querySelector('.rsp').dataset.estado, titulo: document.querySelector('.rsp-fin .rsp-titulo').textContent, visible: !document.querySelector('.rsp-fin').hidden })")
    ok('seis segundos después, la pantalla final', fin['estado'] == 'fin' and fin['visible'] and fin['titulo'] == 'Has llegado al nivel 9', fin)
    pg.screenshot(path=str(OUT / 'fin.png'))
    pg.get_by_role('button', name='Otra vez').click(); pg.clock.run_for(100)
    e = pg.evaluate(LEE)
    ok('«Otra vez» empieza de nuevo desde la preparación', e['estado'] == 'activo' and e['abajo'] == 'Suelta todo el aire' and e['puntos'] == 0 and e['noche'] == 0, e)
    ok('sin errores ni peticiones a otros sitios', not errs and not fuera, (errs, fuera))
    ctx.close()

    # 5 · Pausa y música
    pg, ctx, errs, fuera = abrir(b, 390, 844)
    r = empezar(pg); r.ir(20)
    antes = pg.evaluate(LEE)
    pg.get_by_role('button', name='Pausa').click(); pg.clock.fast_forward(60000); pg.clock.run_for(100)
    en = pg.evaluate(LEE)
    ok('pausa: se para donde estaba y suelta la pantalla', en['estado'] == 'pausa' and en['fase'] == antes['fase'] and en['puntos'] == antes['puntos'] and abs(en['noche'] - antes['noche']) < 0.002 and pg.evaluate('window.__wlr') == 1, (antes, en))
    pg.get_by_role('button', name='Seguir').click(); pg.clock.run_for(100)
    des = pg.evaluate(LEE)
    ok('seguir: continúa en el mismo punto', des['estado'] == 'activo' and des['fase'] == antes['fase'] and des['puntos'] == antes['puntos'] and pg.evaluate('window.__wl') == 2, des)
    pg.get_by_role('button', name='Música: sí').click()
    ok('la música se puede quitar', pg.get_by_role('button', name='Música: no').get_attribute('aria-pressed') == 'false')
    ctx.close()

    # 6 · Tamaños: el texto cabe en una línea, entre la onda y los botones; nada se sale
    for w, h, movil in ((320, 568, True), (375, 667, True), (390, 844, True), (768, 1024, True), (1280, 720, False), (1440, 900, False)):
        pg, ctx, errs, fuera = abrir(b, w, h, movil)
        r = empezar(pg); r.ir(1)
        m = pg.evaluate("""() => { const q = s => document.querySelector(s), R = e => e.getBoundingClientRect(), fa = q('.rsp-fase');
          const lh = parseFloat(getComputedStyle(fa).lineHeight), era = fa.textContent; let lineas = 0;
          for (const t of ['Coge aire', 'Suelta el aire', 'Suelta todo el aire', 'Respira a tu ritmo']) { fa.textContent = t; lineas = Math.max(lineas, Math.round(R(fa).height / lh)); }
          fa.textContent = era;
          return { lineas, faseTop: Math.round(R(fa).top), faseBottom: Math.round(R(fa).bottom), valle: Math.round(innerHeight * (innerWidth > 700 ? 0.47 : 0.45) + 55),
            puntosTop: Math.round(R(q('.rsp-niveles')).top), mandosTop: Math.round(R(q('.rsp-mandos')).top),
            desborda: document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1 } }""")
        ok(f'{w}×{h}: el texto cabe en una línea, entre la onda y los botones, y nada se sale',
           m['lineas'] == 1 and m['faseTop'] >= m['valle'] and m['faseBottom'] <= m['mandosTop'] - 16 and m['puntosTop'] > 20 and not m['desborda'] and not errs, m)
        if (w, h) in ((320, 568), (1280, 720)): pg.screenshot(path=str(OUT / f'tam-{w}.png'))
        ctx.close()

    # 7 · Con «reducir movimiento», la foto no se mueve
    pg, ctx, errs, fuera = abrir(b, 390, 844, reducido=True)
    r = empezar(pg); r.ir(0.3)
    e = pg.evaluate(LEE)
    ok('movimiento reducido: el ejercicio va igual y la foto se queda quieta', e['abajo'] == 'Coge aire' and pg.evaluate("getComputedStyle(document.querySelector('.rsp-foto')).transform") == 'none', e)
    ctx.close(); b.close()

bien = sum(1 for _, c in res if c)
print(f'\n{bien}/{len(res)} bien' + ('' if bien == len(res) else ' · FALLAN: ' + str([n for n, c in res if not c])))
sys.exit(0 if bien == len(res) else 1)
