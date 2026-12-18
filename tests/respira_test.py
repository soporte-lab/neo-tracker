"""Pruebas del ejercicio Respira (respira.html), con el reloj controlado.
Uso (desde la raíz del repo):
  npx vite build && npx vite preview --port 4182 --strictPort &
  python3 tests/respira_test.py [carpeta-de-capturas]
"""
import sys, json, re, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = 'http://localhost:4182/respira.html'
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/respira'); OUT.mkdir(parents=True, exist_ok=True)
RAIZ = Path(__file__).resolve().parent.parent

# El plan y las frases salen del propio código (una sola fuente)
datos = json.loads(subprocess.run(['node', '--input-type=module', '-e', '''
globalThis.document = { addEventListener(){} };
const m = await import(process.argv[1] + "/src/respira/motor.js");
const src = (await import("node:fs")).readFileSync(process.argv[1] + "/src/respira/escena.js", "utf8");
const bloque = src.slice(src.indexOf("frases: {") + 8, src.indexOf("},", src.indexOf("frases: {")) + 1);
const frases = (0, eval)("(" + bloque + ")");
const p = m.planificar();
console.log(JSON.stringify({ fases: p.fases, total: p.total, frases }));
''', str(RAIZ)], capture_output=True, text=True, check=True).stdout)
FASES, TOTAL, FRASES = datos['fases'], datos['total'], {int(k): v for k, v in datos['frases'].items()}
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
    """Lleva la cuenta del segundo del ejercicio (0 = primera subida)."""
    def __init__(self, pg): self.pg, self.t = pg, -PREP
    def ir(self, seg):
        d = int(round((seg - self.t) * 1000)); assert d >= 0, (seg, self.t)
        if d: self.pg.clock.fast_forward(d)
        self.pg.clock.run_for(60); self.t = seg + 0.06

LEE = """() => { const q = s => document.querySelector(s), r = q('.rsp'); return {
  estado: r.dataset.estado, fase: q('.rsp-fase').textContent, cuenta: q('.rsp-cuenta').textContent, frase: q('.rsp-frase').textContent,
  fuera: q('.rsp-frase').classList.contains('is-fuera'), puntos: document.querySelectorAll('.rsp-niveles .is-on').length,
  noche: +getComputedStyle(r).getPropertyValue('--noche'), mandos: !q('.rsp-mandos').hidden } }"""

with sync_playwright() as p:
    b = p.chromium.launch()

    # 1 · Pantalla de inicio
    pg, ctx, errs, fuera = abrir(b, 390, 844)
    ini = pg.evaluate("() => { const q = s => document.querySelector(s); const c = q('.rsp-inicio'); return { estado: q('.rsp').dataset.estado, titulo: c.querySelector('.rsp-titulo').textContent, salud: c.querySelector('.rsp-salud').textContent, foto: q('.rsp-foto').naturalWidth, arriba: getComputedStyle(q('.rsp-arriba')).display } }")
    ok('inicio: el reto, el aviso de salud y la foto de fondo', ini['estado'] == 'inicio' and ini['titulo'] == '¿Llegas al nivel 9?' and 'médico' in ini['salud'] and ini['foto'] > 0 and ini['arriba'] == 'none', ini)
    pg.screenshot(path=str(OUT / 'inicio.png'))

    # 2 · Preparación: cuatro segundos para soltar el aire
    pg.get_by_role('button', name='Empezar').click(); pg.clock.run_for(100)
    r = Reloj(pg); r.t = -PREP + 0.1
    e = pg.evaluate(LEE)
    ok('al empezar: «Suelta todo el aire», sin nivel todavía y con la pantalla despierta', e['estado'] == 'activo' and e['fase'] == 'Suelta todo el aire' and e['cuenta'] == '' and e['frase'] == 'Ponte cómodo y cierra la boca' and e['puntos'] == 0 and pg.evaluate('window.__wl') == 1, e)
    ok('durante el ejercicio ya no sale «¿Llegas al nivel 9?»', '¿Llegas al nivel 9?' not in pg.inner_text('.rsp-arriba') + pg.inner_text('.rsp-abajo'))
    ok('arriba solo quedan los puntos de nivel; la frase está en el bloque de abajo', pg.inner_text('.rsp-arriba').strip() == '' and pg.locator('.rsp-abajo .rsp-frase').count() == 1)

    # 3 · Cada respiración: fase, nivel, puntos y su frase
    mal = []
    for f in FASES:
        r.ir(f['t0'] + 0.05)                                      # entra en la fase (arranca el fundido de la frase)
        r.ir(f['t0'] + 1.0)                                       # un segundo dentro: la frase ya ha cambiado
        e = pg.evaluate(LEE)
        esperado_fase = 'Coge aire' if f['tipo'] == 'entra' else 'Suéltalo despacio'
        frase = FRASES[f['nivel']][f['k'] - 1]
        if not (e['fase'] == esperado_fase and e['cuenta'] == f"Nivel {f['nivel']} · {f['k']} de {f['de']}" and e['frase'] == frase and not e['fuera'] and e['puntos'] == f['nivel']):
            mal.append((f['t0'], f['tipo'], e))
        if f['tipo'] == 'entra' and (f['nivel'], f['k']) in ((1, 1), (5, 2), (9, 4)): pg.screenshot(path=str(OUT / f"nivel{f['nivel']}.png"))
    ok(f'las {len(FASES)} fases: texto, nivel, puntos encendidos y una frase por respiración', not mal, mal[:2])
    frases_todas = [x for n in sorted(FRASES) for x in FRASES[n]]
    ok('28 frases, una por respiración y ninguna repetida', len(frases_todas) == 28 == len(set(frases_todas)) == len(FASES) // 2, len(frases_todas))
    ok('el fondo se va cerrando hacia la noche', 0.9 < pg.evaluate(LEE)['noche'] <= 1)

    # 4 · Cierre en calma y pantalla final
    r.ir(TOTAL + 0.5)
    e = pg.evaluate(LEE)
    ok('al acabar: un momento de calma («Respira a tu ritmo»), sin botones', e['estado'] == 'cierre' and e['fase'] == 'Respira a tu ritmo' and not e['mandos'] and pg.evaluate('window.__wlr') >= 1, e)
    pg.clock.fast_forward(1000); pg.clock.run_for(60)
    ok('y su frase', pg.evaluate(LEE)['frase'] == 'Quédate un momento así')
    pg.clock.fast_forward(5200); pg.clock.run_for(200)
    fin = pg.evaluate("() => ({ estado: document.querySelector('.rsp').dataset.estado, titulo: document.querySelector('.rsp-fin .rsp-titulo').textContent, visible: !document.querySelector('.rsp-fin').hidden })")
    ok('seis segundos después, la pantalla final', fin['estado'] == 'fin' and fin['visible'] and fin['titulo'] == 'Has llegado al nivel 9', fin)
    pg.screenshot(path=str(OUT / 'fin.png'))
    pg.get_by_role('button', name='Otra vez').click(); pg.clock.run_for(100)
    e = pg.evaluate(LEE)
    ok('«Otra vez» empieza de nuevo desde la preparación', e['estado'] == 'activo' and e['fase'] == 'Suelta todo el aire' and e['puntos'] == 0 and e['noche'] == 0, e)
    ok('sin errores ni peticiones a otros sitios', not errs and not fuera, (errs, fuera))
    ctx.close()

    # 5 · Pausa
    pg, ctx, errs, fuera = abrir(b, 390, 844)
    pg.get_by_role('button', name='Empezar').click(); pg.clock.run_for(100)
    r = Reloj(pg); r.t = -PREP + 0.1; r.ir(20)
    antes = pg.evaluate(LEE)
    pg.get_by_role('button', name='Pausa').click(); pg.clock.fast_forward(60000); pg.clock.run_for(100)
    en = pg.evaluate(LEE)
    ok('pausa: se para donde estaba y suelta la pantalla', en['estado'] == 'pausa' and en['cuenta'] == antes['cuenta'] and en['fase'] == antes['fase'] and pg.evaluate('window.__wlr') == 1, (antes, en))
    pg.get_by_role('button', name='Seguir').click(); pg.clock.run_for(100)
    des = pg.evaluate(LEE)
    ok('seguir: continúa en la misma respiración', des['estado'] == 'activo' and des['cuenta'] == antes['cuenta'] and pg.evaluate('window.__wl') == 2, des)
    m = pg.get_by_role('button', name='Música: sí'); m.click()
    ok('la música se puede quitar', pg.get_by_role('button', name='Música: no').get_attribute('aria-pressed') == 'false')
    ctx.close()

    # 6 · Tamaños: la frase cabe en dos líneas y no pisa la onda; nada se sale
    for w, h, movil in ((320, 568, True), (375, 667, True), (390, 844, True), (768, 1024, True), (1280, 720, False), (1440, 900, False)):
        pg, ctx, errs, fuera = abrir(b, w, h, movil)
        pg.get_by_role('button', name='Empezar').click(); pg.clock.run_for(100)
        r = Reloj(pg); r.t = -PREP + 0.1; r.ir(1)
        m = pg.evaluate("""(frases) => { const q = s => document.querySelector(s), fr = q('.rsp-frase'), R = e => e.getBoundingClientRect();
          const lh = parseFloat(getComputedStyle(fr).lineHeight); let lineas = 0, arriba = 1e9; const faseTop = new Set();
          for (const t of frases) { fr.textContent = t; lineas = Math.max(lineas, Math.round(R(fr).height / lh)); arriba = Math.min(arriba, R(fr).top); faseTop.add(Math.round(R(q('.rsp-fase')).top)); }
          fr.textContent = frases[18];
          return { lineas, frTop: Math.round(arriba), valle: Math.round(innerHeight * (innerWidth > 700 ? 0.47 : 0.45) + 55), cabe: R(fr).left >= 20 && R(fr).right <= innerWidth - 20,
            pegada: Math.round(R(q('.rsp-fase')).top - R(fr).bottom), faseQuieta: faseTop.size === 1, puntosTop: Math.round(R(q('.rsp-niveles')).top),
            mandosTop: Math.round(R(q('.rsp-mandos')).top), cuentaBottom: Math.round(R(q('.rsp-cuenta')).bottom), desborda: document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1 } }""",
          frases_todas + ['Ponte cómodo y cierra la boca', 'Quédate un momento así'])
        ok(f'{w}×{h}: la frase va pegada encima de «Coge aire» (que no se mueve), en dos líneas como mucho, entre la onda y los botones',
           m['lineas'] <= 2 and m['cabe'] and 8 <= m['pegada'] <= 16 and m['faseQuieta'] and m['frTop'] >= m['valle'] and m['cuentaBottom'] <= m['mandosTop'] - 8 and m['puntosTop'] > 20 and not m['desborda'] and not errs, m)
        if (w, h) in ((320, 568), (1280, 720)): pg.screenshot(path=str(OUT / f'tam-{w}.png'))
        ctx.close()

    # 7 · Con «reducir movimiento», la frase cambia sin fundido y la foto no se mueve
    pg, ctx, errs, fuera = abrir(b, 390, 844, reducido=True)
    pg.get_by_role('button', name='Empezar').click(); pg.clock.run_for(100)
    r = Reloj(pg); r.t = -PREP + 0.1; r.ir(0.1)
    e = pg.evaluate(LEE)
    ok('movimiento reducido: la frase cambia al instante y la foto se queda quieta', e['frase'] == FRASES[1][0] and pg.evaluate("getComputedStyle(document.querySelector('.rsp-foto')).transform") == 'none', e)
    ctx.close(); b.close()

bien = sum(1 for _, c in res if c)
print(f'\n{bien}/{len(res)} bien' + ('' if bien == len(res) else ' · FALLAN: ' + str([n for n, c in res if not c])))
sys.exit(0 if bien == len(res) else 1)
