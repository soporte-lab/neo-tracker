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
const p = m.planificar(), d = m.planificar(m.nivelesPara(10));
console.log(JSON.stringify({ fases: p.fases, total: p.total, fases10: d.fases, total10: d.total }));
''', str(RAIZ)], capture_output=True, text=True, check=True).stdout)
FASES, TOTAL = datos['fases'], datos['total']
FASES10, TOTAL10 = datos['fases10'], datos['total10']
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
  estado: r.dataset.estado, fase: q('.rsp-fase').textContent, abajo: q('.rsp-fase').innerText.trim(), arriba: q('.rsp-arriba').innerText.trim(),
  sube: q('.rsp-sube').classList.contains('is-on') ? q('.rsp-sube').textContent : '', hijos: q('.rsp-abajo').children.length,
  puntos: document.querySelectorAll('.rsp-niveles .is-on').length, nivelLeido: q('.rsp-niveles').getAttribute('aria-label'),
  noche: +getComputedStyle(r).getPropertyValue('--noche'), mandos: !q('.rsp-mandos').hidden } }"""

with sync_playwright() as p:
    b = p.chromium.launch()

    # 1 · Pantalla de inicio
    pg, ctx, errs, fuera = abrir(b, 390, 844)
    ini = pg.evaluate("() => { const q = s => document.querySelector(s); const c = q('.rsp-inicio'); return { estado: q('.rsp').dataset.estado, titulo: c.querySelector('.rsp-titulo').textContent, salud: c.querySelector('.rsp-salud').textContent, texto: c.querySelector('.rsp-texto').textContent, dur: [...c.querySelectorAll('.rsp-dur-b')].map(x => x.textContent + ':' + x.getAttribute('aria-pressed')).join(' '), foto: q('.rsp-foto').naturalWidth, arriba: getComputedStyle(q('.rsp-arriba')).display } }")
    ok('inicio: el texto del módulo VII (seguir la luz, por la nariz, sin contar), el aviso de salud, 5 min elegido y la foto de fondo',
       ini['estado'] == 'inicio' and ini['titulo'] == '¿Llegas al nivel 9?' and 'seguir la luz' in ini['texto'] and 'por la nariz' in ini['texto'] and 'ni contar nada' in ini['texto'] and 'círculo' not in ini['texto']
       and 'mareo' in ini['salud'] and 'médico' in ini['salud'] and ini['dur'] == '5 min:true 10 min:false' and ini['foto'] > 0 and ini['arriba'] == 'none', ini)
    ok(f'cinco minutos son {TOTAL} s y diez, {TOTAL10} s, con los mismos diez niveles', 295 <= TOTAL <= 315 and TOTAL10 == 2 * TOTAL and len(FASES10) == 2 * len(FASES) and FASES10[-1]['nivel'] == 10 and FASES[-1]['nivel'] == 10, (TOTAL, TOTAL10))
    pg.screenshot(path=str(OUT / 'inicio.png'))

    # 2 · Preparación: cuatro segundos para soltar el aire
    r = empezar(pg)
    e = pg.evaluate(LEE)
    ok('al empezar: solo «Suelta todo el aire», sin nivel todavía y con la pantalla despierta', e['estado'] == 'activo' and e['abajo'] == 'Suelta todo el aire' and e['arriba'] == '' and e['sube'] == '' and e['hijos'] == 2 and e['puntos'] == 0 and pg.evaluate('window.__wl') == 1, e)

    # 3 · Cada fase: a la vista, un solo texto; el nivel, en los puntos
    mal = []
    for f in FASES:
        r.ir(f['t0'] + 0.5)
        e = pg.evaluate(LEE)
        texto = 'Coge aire' if f['tipo'] == 'entra' else 'Suelta el aire'
        sube = f"Nivel {f['nivel']}" if (f['tipo'] == 'entra' and f['k'] == 1) else ''      # solo al empezar un nivel, y se va a los 2,5 s
        if not (e['abajo'] == texto and e['arriba'] == '' and e['sube'] == sube and e['puntos'] == f['nivel'] and e['nivelLeido'] == f"Nivel {f['nivel']} de 10"):
            mal.append((f['t0'], f['tipo'], e))
        if f['tipo'] == 'entra' and (f['nivel'], f['k']) in ((4, 1), (10, 4)): pg.screenshot(path=str(OUT / f"nivel{f['nivel']}.png"))
        if f['tipo'] == 'sale' and (f['nivel'], f['k']) == (5, 2): pg.screenshot(path=str(OUT / 'nivel5.png'))
    ok(f'las {len(FASES)} fases: «Coge aire» o «Suelta el aire», los puntos del nivel, y «Nivel N» solo un momento al subir', not mal, mal[:2])
    ok('el fondo se va cerrando hacia la noche', 0.9 < pg.evaluate(LEE)['noche'] <= 1)

    # 4 · Cierre en calma y pantalla final
    r.ir(TOTAL + 0.5)
    e = pg.evaluate(LEE)
    ok('al acabar: un momento de calma («Respira a tu ritmo»), sin botones', e['estado'] == 'cierre' and e['abajo'] == 'Respira a tu ritmo' and e['sube'] == '' and not e['mandos'] and pg.evaluate('window.__wlr') >= 1, e)
    pg.clock.fast_forward(6200); pg.clock.run_for(200)
    fin = pg.evaluate("() => ({ estado: document.querySelector('.rsp').dataset.estado, titulo: document.querySelector('.rsp-fin .rsp-titulo').textContent, visible: !document.querySelector('.rsp-fin').hidden })")
    ok('seis segundos después, la pantalla final', fin['estado'] == 'fin' and fin['visible'] and fin['titulo'] == 'Has llegado al nivel 10' and pg.evaluate("document.querySelector('.rsp-fin .rsp-texto').textContent").startswith('Cinco minutos'), fin)
    pg.screenshot(path=str(OUT / 'fin.png'))
    pg.get_by_role('button', name='Otra vez').click(); pg.clock.run_for(100)
    e = pg.evaluate(LEE)
    ok('«Otra vez» empieza de nuevo desde la preparación', e['estado'] == 'activo' and e['abajo'] == 'Suelta todo el aire' and e['puntos'] == 0 and e['noche'] == 0, e)
    ok('sin errores ni peticiones a otros sitios', not errs and not fuera, (errs, fuera))
    ctx.close()

    # 4b · Diez minutos: los mismos niveles, el doble de respiraciones en cada uno
    pg, ctx, errs, fuera = abrir(b, 390, 844)
    pg.get_by_role('button', name='10 min').click(); pg.clock.run_for(60)
    ok('se puede elegir 10 min', pg.evaluate("[...document.querySelectorAll('.rsp-dur-b')].map(x => x.getAttribute('aria-pressed')).join()") == 'false,true')
    pg.screenshot(path=str(OUT / 'inicio-10.png'))
    r = empezar(pg); mal = []
    for f in FASES10[::7] + [FASES10[-1]]:
        r.ir(f['t0'] + 0.5); e = pg.evaluate(LEE)
        if not (e['estado'] == 'activo' and e['abajo'] == ('Coge aire' if f['tipo'] == 'entra' else 'Suelta el aire') and e['puntos'] == f['nivel']): mal.append((f['t0'], e))
    ok('10 min: a los cinco minutos sigue en marcha, y cada fase y cada nivel caen en su sitio', not mal and TOTAL < FASES10[-1]['t0'], mal[:2])
    r.ir(TOTAL10 + 0.5); e = pg.evaluate(LEE)
    pg.clock.fast_forward(6200); pg.clock.run_for(200)
    fin = pg.evaluate("() => ({ estado: document.querySelector('.rsp').dataset.estado, texto: document.querySelector('.rsp-fin .rsp-texto').textContent })")
    ok('10 min: acaba a los diez minutos y la pantalla final lo dice', e['estado'] == 'cierre' and fin['estado'] == 'fin' and fin['texto'].startswith('Diez minutos'), (e, fin))
    pg.get_by_role('button', name='Otra vez').click(); pg.clock.run_for(100)
    r = Reloj(pg); r.ir(TOTAL + 5)
    ok('«Otra vez» repite la duración elegida', pg.evaluate(LEE)['estado'] == 'activo' and not errs and not fuera, (errs, fuera))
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

    # 6 · Tamaños: el texto va en una línea, justo debajo de la onda; nada se sale
    for w, h, movil in ((320, 568, True), (375, 667, True), (390, 844, True), (768, 1024, True), (1280, 720, False), (1440, 900, False)):
        pg, ctx, errs, fuera = abrir(b, w, h, movil)
        ini = pg.evaluate("""() => { const q = s => document.querySelector(s), R = e => e.getBoundingClientRect(), c = q('.rsp-inicio');
          return { arriba: Math.round(R(c.querySelector('.rsp-titulo')).top), abajo: Math.round(R(c.querySelector('.rsp-salud')).bottom), boton: Math.round(R(c.querySelector('.rsp-boton')).bottom),
            dur: Math.round(R(c.querySelector('.rsp-dur-b')).height), rueda: c.scrollHeight > c.clientHeight + 1, alto: innerHeight } }""")
        ok(f'{w}×{h}: la pantalla de inicio cabe entera, sin tener que deslizar', ini['arriba'] >= 10 and ini['abajo'] <= ini['alto'] - 8 and not ini['rueda'] and ini['dur'] >= 40, ini)
        pg.screenshot(path=str(OUT / f'ini-{w}.png'))
        r = empezar(pg); r.ir(13)
        m = pg.evaluate("""() => { const q = s => document.querySelector(s), R = e => e.getBoundingClientRect(), fa = q('.rsp-fase');
          const lh = parseFloat(getComputedStyle(fa).lineHeight), era = fa.textContent; let lineas = 0;
          for (const t of ['Coge aire', 'Suelta el aire', 'Suelta todo el aire', 'Respira a tu ritmo']) { fa.textContent = t; lineas = Math.max(lineas, Math.round(R(fa).height / lh)); }
          fa.textContent = era;
          return { lineas, faseTop: Math.round(R(fa).top), subeBottom: Math.round(R(q('.rsp-sube')).bottom), valle: Math.round(parseFloat(getComputedStyle(q('.rsp')).getPropertyValue('--valle'))),
            valleMotor: Math.round(innerHeight * (innerWidth > 700 ? 0.47 : 0.45)), puntosTop: Math.round(R(q('.rsp-niveles')).top), mandosTop: Math.round(R(q('.rsp-mandos')).top),
            desborda: document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1 } }""")
        ok(f'{w}×{h}: el texto va en una línea, pegado bajo la onda (a menos de 50 px) y lejos de los botones; nada se sale',
           m['lineas'] == 1 and m['valle'] == m['valleMotor'] and 30 <= m['faseTop'] - m['valle'] <= 50 and m['subeBottom'] <= m['mandosTop'] - 16 and m['puntosTop'] > 20 and not m['desborda'] and not errs, m)
        if (w, h) in ((320, 568), (1280, 720)): pg.screenshot(path=str(OUT / f'tam-{w}.png'))
        ctx.close()

    # 6b · Idiomas: los siete, sin restos de español, con las indicaciones en una línea también en 320 px
    import re as _re
    fuente = ''.join((RAIZ / 'src' / 'respira' / n).read_text(encoding='utf-8') for n in ('textos.js', 'escena.js', 'app.js'))
    def bloque(ini):
        a = fuente.index(ini); z = fuente.index('\n};', a)
        return sorted(set(_re.findall(r'(?:^|[\n,])\s*([a-zA-Z0-9]+):\s', fuente[a:z])))
    claves = {'es': sorted(set(bloque('export const TEXTOS_ES = {') + bloque('export const TEXTOS_APP_ES = {')))}
    for l in ('en', 'fr', 'it', 'de', 'pt', 'ea'): claves[l] = bloque('const ' + l + ' = {')
    faltan = {l: sorted(set(claves['es']) - set(k)) for l, k in claves.items() if set(claves['es']) - set(k)}
    ok(f"los siete idiomas tienen las mismas {len(claves['es'])} claves de texto", len(claves) == 7 and len(claves['es']) > 35 and not faltan, faltan)
    ESP = ('Empezar', 'Coge aire', 'Suelta', 'Duración', 'Música', 'Pausa', 'nivel', 'minutos')
    for lang, titulo, entra in (('en', 'Can you reach level 9?', 'Breathe in'), ('fr', 'Atteindrez-vous le niveau 9 ?', 'Inspirez'), ('it', 'Arrivi al livello 9?', 'Inspira'), ('de', 'Schaffst du es bis Stufe 9?', 'Einatmen'),
                                ('pt', 'Consegue chegar ao nível 9?', 'Inspire'), ('ea', 'هل تصل إلى المستوى 9؟', 'خذ شهيقًا')):
        ctx = b.new_context(viewport={'width': 320, 'height': 568}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.clock.install()
        pg.goto(URL + '?lang=' + lang); pg.wait_for_load_state('networkidle'); pg.clock.run_for(300)
        ini = pg.evaluate("""() => { const q = s => document.querySelector(s); return { titulo: q('.rsp-inicio .rsp-titulo').textContent, todo: q('.rsp').innerText + ' ' + [...document.querySelectorAll('.rsp button')].map(x => x.textContent).join(' '),
          lang: document.documentElement.lang, dir: document.documentElement.dir, ancho: document.documentElement.scrollWidth > innerWidth + 1 } }""")
        resto = [x for x in ESP if x in ini['todo'] and not (lang == 'it' and x == 'Pausa')] if lang != 'pt' else [x for x in ('Empezar', 'Coge aire', 'Suelta el', 'Duración') if x in ini['todo']]
        pg.screenshot(path=str(OUT / f'idioma-{lang}.png'))
        pg.locator('.rsp-inicio .rsp-boton').click(); pg.clock.run_for(100); pg.clock.fast_forward(4500); pg.clock.run_for(80)
        m = pg.evaluate("""() => { const fa = document.querySelector('.rsp-fase'), lh = parseFloat(getComputedStyle(fa).lineHeight), ahora = fa.textContent; return { ahora, alto: Math.round(fa.getBoundingClientRect().height / lh), ancho: document.documentElement.scrollWidth > innerWidth + 1 } }""")
        ok(f'{lang}: portada, botones e indicaciones en su idioma, en una línea y sin salirse (320 px)', ini['titulo'] == titulo and not resto and ini['lang'] == ('ar' if lang == 'ea' else lang) and ini['dir'] == ('rtl' if lang == 'ea' else 'ltr')
           and not ini['ancho'] and m['ahora'] == entra and m['alto'] == 1 and not m['ancho'] and not errs, (ini['titulo'], resto, m, errs))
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
