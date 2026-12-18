"""Pruebas de Respira dentro de la app: la página de WordPress simulada (tests/respira-parent.html, generada desde el
snippet NR-RESPIRA) con el ejercicio en su iframe.
Uso (desde la raíz del repo):
  npx vite build && npx vite preview --port 4182 --strictPort &
  python3 tests/respira_app_test.py [carpeta-de-capturas]
"""
import sys, json, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = 'http://localhost:4182'
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/respira-app'); OUT.mkdir(parents=True, exist_ok=True)
RAIZ = Path(__file__).resolve().parent.parent
PADRE = (RAIZ / 'tests' / 'respira-parent.html').read_text(encoding='utf-8')
TOTAL = json.loads(subprocess.run(['node', '--input-type=module', '-e', 'const m = await import(process.argv[1] + "/src/respira/motor.js"); console.log(m.planificar().total);', str(RAIZ)], capture_output=True, text=True, check=True).stdout)

res = []
def ok(nombre, cond, extra=''):
    res.append((nombre, bool(cond)))
    print(('ok    ' if cond else 'FALLA ') + nombre + ('' if cond else f'  -> {extra}'))

def abrir(b, consulta='', w=390, h=844, reloj=False):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='es-ES', timezone_id='Europe/Madrid')
    fuera = []
    def ruta(r):
        u = r.request.url
        if '/app-pagina.html' in u: return r.fulfill(status=200, content_type='text/html; charset=utf-8', body=PADRE)
        if 'localhost' in u: return r.continue_()
        fuera.append(u); r.abort()
    ctx.route('**/*', ruta)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    if reloj: pg.clock.install()
    pg.goto(f'{BASE}/app-pagina.html{consulta}'); pg.wait_for_load_state('networkidle')
    f = pg.frame_locator('#nrr-marco')
    f.locator('.rsp:not([data-puerta="cargando"])').wait_for(timeout=8000)
    return pg, ctx, f, errs, fuera

VE = """() => { const q = s => document.querySelector(s), v = e => !!e && !e.hidden && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && e.getClientRects().length > 0;
  return { puerta: q('.rsp').dataset.puerta, empezar: v(q('.rsp-inicio .rsp-boton')), dur: v(q('.rsp-dur')), caja: v(q('.rsa-rec')), linea: v(q('.rsa-linea')) ? q('.rsa-linea').innerText.trim() : '',
    titulo: v(q('.rsa-rec-t')) ? q('.rsa-rec-t').textContent : '', boton: v(q('.rsa-rec-b')) ? q('.rsa-rec-b').textContent : '', nota: q('.rsa-rec-n').textContent, hora: q('.rsa-rec-h').value,
    quitar: v(q('.rsa-rec-p')), volver: v(q('.rsa-volver')), racha: v(q('.rsa-racha')) ? q('.rsa-racha').textContent : '', estado: q('.rsp').dataset.estado } }"""
def ve(pg): return pg.frames[1].evaluate(VE)
def sim(pg): return pg.evaluate('window.__sim')

with sync_playwright() as p:
    b = p.chromium.launch()

    # 1 · Con NeoRejuvenation 3.0: el ejercicio sin más, nada de recordatorio
    pg, ctx, f, errs, fuera = abrir(b, '?nr3=1', reloj=True)
    e = ve(pg)
    ok('NR 3.0: se abre directo, con duración y «Empezar», y nada del recordatorio', e['puerta'] == 'abierta' and e['empezar'] and e['dur'] and not e['caja'] and e['linea'] == '' and e['volver'], e)
    pg.screenshot(path=str(OUT / 'nr3-inicio.png'))
    f.get_by_role('button', name='Empezar').click(); pg.clock.run_for(100)
    ok('NR 3.0: durante el ejercicio no hay botón de volver', not ve(pg)['volver'] and ve(pg)['estado'] == 'activo')
    pg.clock.fast_forward(int((4 + TOTAL + 0.5) * 1000)); pg.clock.run_for(200); pg.clock.fast_forward(6200); pg.clock.run_for(300)
    pg.wait_for_function("window.__sim.llamadas.some(l => l[0] === '/hecho')", timeout=5000)
    pg.clock.run_for(200)
    s, e = sim(pg), ve(pg)
    hecho = [l for l in s['llamadas'] if l[0] == '/hecho']
    ok('al terminar se apunta la sesión (5 min, zona horaria y nonce de la página)', len(hecho) == 1 and hecho[0][1] == {'minutos': 5, 'tz': 'Europe/Madrid'} and hecho[0][2] == 'nonce-de-prueba', hecho)
    ok('pantalla final: «Primer día hecho.», nada del recordatorio y, con NR 3.0, sin botón del módulo', e['estado'] == 'fin' and e['racha'] == 'Primer día hecho.' and not e['caja'] and e['linea'] == '' and e['volver']
       and pg.frames[1].evaluate("document.querySelector('.rsa-modulo').hidden") is True, e)
    ok('NR 3.0: en ningún momento se pide permiso de avisos ni se toca el recordatorio', not [l for l in s['llamadas'] if l[0] in ('subscribe', '/recordatorio')] and pg.locator('#nrr-avisos').is_hidden(), s['llamadas'])
    pg.screenshot(path=str(OUT / 'nr3-fin.png'))
    ok('NR 3.0: sin errores ni peticiones fuera', not errs and not fuera, (errs, fuera))
    ctx.close()

    # 2 · Cuenta gratuita sin recordatorio: hay que activarlo para empezar
    pg, ctx, f, errs, fuera = abrir(b, '')
    e = ve(pg)
    ok('gratis: sin recordatorio no hay «Empezar» ni duración; sale la tarjeta para activarlo', e['puerta'] == 'cerrada' and not e['empezar'] and not e['dur'] and e['caja'] and e['titulo'] == 'Activa tu recordatorio para empezar'
       and e['boton'] == 'Activar recordatorio' and not e['quitar'] and len(e['hora']) == 5 and e['volver'], e)
    pg.screenshot(path=str(OUT / 'gratis-puerta.png'))
    f.locator('.rsa-rec-h').fill('08:30')
    f.get_by_role('button', name='Activar recordatorio').click()
    pg.locator('#nrr-avisos').wait_for(state='visible', timeout=4000)
    ok('al activar, la página de la app pide el permiso con su propio botón', pg.get_by_role('button', name='Activar avisos').is_visible() and not [l for l in sim(pg)['llamadas'] if l[0] == 'subscribe'])
    pg.screenshot(path=str(OUT / 'gratis-permiso.png'))
    pg.get_by_role('button', name='Activar avisos').click()
    f.locator('.rsp[data-puerta="abierta"]').wait_for(timeout=5000)
    s, e = sim(pg), ve(pg)
    rec = [l for l in s['llamadas'] if l[0] == '/recordatorio']
    ok('con el permiso dado: se suscribe, se guarda el recordatorio (08:30, Europe/Madrid) y se abre el ejercicio', pg.locator('#nrr-avisos').is_hidden() and ['subscribe'] in s['llamadas'] and len(rec) == 1
       and rec[0][1] == {'activo': True, 'hora': '08:30', 'tz': 'Europe/Madrid', 'lang': 'es'} and e['empezar'] and e['dur'] and not e['caja'] and e['linea'].startswith('Aviso diario a las 08:30'), (s['llamadas'], e))
    pg.screenshot(path=str(OUT / 'gratis-abierta.png'))
    f.get_by_role('button', name='Cambiar').click()
    e = ve(pg)
    ok('«Cambiar» enseña la tarjeta con guardar, quitar y cerrar', e['caja'] and e['titulo'] == 'Recordatorio diario' and e['boton'] == 'Guardar hora' and e['quitar'] and e['hora'] == '08:30' and not e['empezar'], e)
    f.get_by_role('button', name='Cerrar').click()
    ok('«Cerrar» vuelve a dejarlo como estaba', ve(pg)['empezar'] and not ve(pg)['caja'])
    f.get_by_role('button', name='Cambiar').click(); f.locator('.rsa-rec-h').fill('21:15'); f.get_by_role('button', name='Guardar hora').click()
    f.locator('.rsa-linea:not([hidden])').wait_for(timeout=4000)
    ok('cambiar la hora la guarda sin volver a pedir permiso', ve(pg)['linea'].startswith('Aviso diario a las 21:15') and sim(pg)['llamadas'].count(['subscribe']) == 1, ve(pg))
    f.get_by_role('button', name='Cambiar').click(); f.get_by_role('button', name='Quitar recordatorio').click()
    f.locator('.rsp[data-puerta="cerrada"] .rsa-rec-n:not(:empty)').wait_for(timeout=4000)
    e = ve(pg)
    ok('quitar el recordatorio vuelve a cerrar el ejercicio y lo dice', not e['empezar'] and e['caja'] and e['titulo'] == 'Activa tu recordatorio para empezar' and 'volver a activarlo' in e['nota'] and sim(pg)['estado']['rec']['activo'] is False, e)
    ok('gratis: sin errores ni peticiones fuera', not errs and not fuera, (errs, fuera))
    ctx.close()

    # 3 · Los casos en que no se puede activar
    for consulta, nombre, frase in (('?permiso=denied', 'avisos bloqueados', 'bloqueados'), ('?instalar=1', 'iPhone sin la app instalada', 'Añadir a pantalla de inicio'), ('?soporte=0', 'navegador sin avisos', 'no admite avisos')):
        pg, ctx, f, errs, fuera = abrir(b, consulta)
        f.get_by_role('button', name='Activar recordatorio').click()
        f.locator('.rsa-rec-n:not(:empty)').wait_for(timeout=4000)
        e = ve(pg)
        ok(f'{nombre}: lo explica y sigue cerrado, sin guardar nada', frase in e['nota'] and e['puerta'] == 'cerrada' and not e['empezar'] and not [l for l in sim(pg)['llamadas'] if l[0] == '/recordatorio'] and pg.locator('#nrr-avisos').is_hidden() and not errs, e)
        ctx.close()
    pg, ctx, f, errs, fuera = abrir(b, '')
    f.get_by_role('button', name='Activar recordatorio').click(); pg.get_by_role('button', name='Ahora no').click()
    f.locator('.rsa-rec-n:not(:empty)').wait_for(timeout=4000)
    e = ve(pg)
    ok('«Ahora no»: sigue cerrado y se puede volver a intentar', 'intentarlo otra vez' in e['nota'] and not e['empezar'] and e['boton'] == 'Activar recordatorio' and not [l for l in sim(pg)['llamadas'] if l[0] in ('subscribe', '/recordatorio')], e)
    ctx.close()
    pg, ctx, f, errs, fuera = abrir(b, '?niega=1')
    f.get_by_role('button', name='Activar recordatorio').click(); pg.get_by_role('button', name='Activar avisos').click()
    f.locator('.rsa-rec-n:not(:empty)').wait_for(timeout=4000)
    ok('si niega el permiso del móvil: lo explica y no guarda', 'bloqueados' in ve(pg)['nota'] and not ve(pg)['empezar'] and not [l for l in sim(pg)['llamadas'] if l[0] == '/recordatorio'], ve(pg))
    ctx.close()

    # 4 · Quien ya lo tiene puesto
    pg, ctx, f, errs, fuera = abrir(b, '?rec=07:45&sus=1&permiso=granted&racha=3')
    e = ve(pg)
    ok('gratis con recordatorio y avisos: entra directo, con su hora a la vista', e['puerta'] == 'abierta' and e['empezar'] and e['dur'] and e['linea'].startswith('Aviso diario a las 07:45') and not e['caja'], e)
    ctx.close()
    pg, ctx, f, errs, fuera = abrir(b, '?rec=07:45&permiso=granted')
    e = ve(pg)
    ok('recordatorio puesto pero este dispositivo sin avisos: pide activarlo aquí (con su hora)', e['puerta'] == 'cerrada' and not e['empezar'] and e['hora'] == '07:45' and e['boton'] == 'Activar recordatorio', e)
    f.get_by_role('button', name='Activar recordatorio').click()
    f.locator('.rsp[data-puerta="abierta"]').wait_for(timeout=5000)
    ok('con el permiso ya dado se suscribe sin enseñar el cuadro', pg.locator('#nrr-avisos').is_hidden() and ['subscribe'] in sim(pg)['llamadas'] and ve(pg)['empezar'])
    ctx.close()

    # 4b · Con el curso gratuito (registrada desde la landing), al terminar: el botón para leer el módulo VII
    pg, ctx, f, errs, fuera = abrir(b, '?rec=07:45&sus=1&permiso=granted&lang=fr&curso=1', reloj=True)
    f.get_by_role('button', name='Commencer').click(); pg.clock.run_for(100)
    pg.clock.fast_forward(int((4 + TOTAL + 0.5) * 1000)); pg.clock.run_for(200); pg.clock.fast_forward(6200); pg.clock.run_for(300)
    pg.wait_for_function("window.__sim.llamadas.some(l => l[0] === '/hecho')", timeout=5000); pg.clock.run_for(200)
    bm = f.get_by_role('button', name='Lire le module sur le nerf vague')
    ok('con el curso gratuito, al terminar: aparece el botón del módulo', bm.is_visible() and ve(pg)['racha'] != '', ve(pg))
    pg.screenshot(path=str(OUT / 'gratis-fin.png'))
    idas = []; pg.on('framenavigated', lambda fr: idas.append(fr.url) if fr == pg.main_frame else None)
    bm.click(); pg.wait_for_timeout(600)
    ok('y lleva a la página del módulo en su idioma (/fr/nr30/m07/)', any(u.endswith('/fr/nr30/m07/') for u in idas), idas)
    ctx.close()

    pg, ctx, f, errs, fuera = abrir(b, '?rec=07:45&sus=1&permiso=granted', reloj=True)
    f.get_by_role('button', name='Empezar').click(); pg.clock.run_for(100)
    pg.clock.fast_forward(int((4 + TOTAL + 0.5) * 1000)); pg.clock.run_for(200); pg.clock.fast_forward(6200); pg.clock.run_for(300)
    pg.wait_for_function("window.__sim.llamadas.some(l => l[0] === '/hecho')", timeout=5000); pg.clock.run_for(200)
    ok('cuenta sin el curso (no viene de la landing): al terminar no hay botón del módulo', ve(pg)['estado'] == 'fin' and pg.frames[1].evaluate("document.querySelector('.rsa-modulo').hidden") is True, ve(pg))
    ctx.close()

    # 5 · Si la página no contesta (snippet apagado) o se abre fuera de la app, el ejercicio funciona igual
    pg, ctx, f, errs, fuera = abrir(b, '?mudo=1')
    e = ve(pg)
    ok('la página no contesta: a los pocos segundos se abre igual, sin tarjeta', e['puerta'] == 'abierta' and e['empezar'] and not e['caja'] and e['linea'] == '' and not errs, e)
    ctx.close()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}); pg = ctx.new_page(); pg.goto(f'{BASE}/respira.html?app=1'); pg.wait_for_load_state('networkidle')
    suelto = pg.evaluate("() => ({ puerta: document.querySelector('.rsp').dataset.puerta || '', volver: !!document.querySelector('.rsa-volver'), empezar: !!document.querySelector('.rsp-inicio .rsp-boton').getClientRects().length })")
    ok('abierto suelto (sin página alrededor): el ejercicio de siempre, sin nada de la app', suelto == {'puerta': '', 'volver': False, 'empezar': True}, suelto)
    ctx.close()

    # 5b · En otro idioma: la tarjeta en francés, el idioma viaja con el recordatorio; en árabe, de derecha a izquierda
    pg, ctx, f, errs, fuera = abrir(b, '?lang=fr')
    e = ve(pg)
    ok('francés: la tarjeta y «volver» en francés', e['titulo'] == 'Activez votre rappel pour commencer' and e['boton'] == 'Activer le rappel' and pg.frames[1].evaluate("document.querySelector('.rsa-volver').textContent") == 'Retour à l’app', e)
    f.locator('.rsa-rec-h').fill('07:10'); f.get_by_role('button', name='Activer le rappel').click(); pg.get_by_role('button', name='Activar avisos').click()
    f.locator('.rsp[data-puerta="abierta"]').wait_for(timeout=5000)
    rec = [l for l in sim(pg)['llamadas'] if l[0] == '/recordatorio']
    ok('francés: el recordatorio se guarda con su idioma', len(rec) == 1 and rec[0][1] == {'activo': True, 'hora': '07:10', 'tz': 'Europe/Madrid', 'lang': 'fr'} and ve(pg)['linea'].startswith('Rappel quotidien à 07:10') and not errs, (rec, ve(pg)))
    ctx.close()
    pg, ctx, f, errs, fuera = abrir(b, '?lang=ea', 320, 568)
    m = pg.frames[1].evaluate("""() => { const q = s => document.querySelector(s), R = e => e.getBoundingClientRect(); return { dir: document.documentElement.dir, volverDerecha: R(q('.rsa-volver')).right > innerWidth - 30, alinea: getComputedStyle(q('.rsa-rec')).textAlign,
      titulo: q('.rsa-rec-t').textContent, ancho: document.documentElement.scrollWidth > innerWidth + 1 } }""")
    ok('árabe: de derecha a izquierda, «volver» a la derecha y nada se sale', m['dir'] == 'rtl' and m['volverDerecha'] and m['alinea'] in ('start', 'right') and m['titulo'] == 'فعّل تذكيرك لتبدأ' and not m['ancho'] and not errs, m)
    pg.screenshot(path=str(OUT / 'arabe-puerta.png'))
    ctx.close()

    # 6 · Tamaños: la tarjeta cabe y «Volver» no pisa el título
    for w, h in ((320, 568), (375, 667), (390, 844), (768, 1024)):
        for consulta, caso in (('', 'puerta'), ('?rec=07:45&sus=1&permiso=granted', 'abierta')):
            pg, ctx, f, errs, fuera = abrir(b, consulta, w, h)
            m = pg.frames[1].evaluate("""() => { const q = s => document.querySelector(s), R = e => e.getBoundingClientRect(), c = q('.rsp-inicio'), ult = q('.rsp-salud');
              const ctl = q('.rsp[data-puerta="cerrada"]') ? q('.rsa-rec-b') : q('.rsp-inicio .rsp-boton');
              return { volverAbajo: Math.round(R(q('.rsa-volver')).bottom), titulo: Math.round(R(c.querySelector('.rsp-titulo')).top), control: Math.round(R(ctl).bottom), fin: Math.round(R(ult).bottom), alto: innerHeight,
                rueda: c.scrollHeight - c.clientHeight, ancho: document.documentElement.scrollWidth > innerWidth + 1 } }""")
            ok(f'{w}×{h} ({caso}): «Volver» no pisa el título, el botón queda a la vista y nada se sale de ancho', m['titulo'] >= m['volverAbajo'] + 6 and m['control'] <= m['alto'] - 8 and not m['ancho'] and not errs, m)
            if m['rueda'] > 1: print(f'      (en {w}×{h} {caso} la pantalla de inicio se desliza {m["rueda"]} px)')
            pg.screenshot(path=str(OUT / f'tam-{caso}-{w}.png'))
            ctx.close()

    b.close()

mal = [n for n, c in res if not c]
print(f'{len(res) - len(mal)}/{len(res)} bien')
sys.exit(1 if mal else 0)
