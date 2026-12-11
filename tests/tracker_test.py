"""Supplement Tracker (app real, contra una cuenta falsa).
Uso:
  npx vite build && npx vite preview --port 4180 --strictPort &
  (cd tests && python3 -m http.server 4181) &
  python3 tests/tracker_test.py /tmp/tshots
La app se sirve en :4180 y la página padre de prueba en :4181 (orígenes distintos, como en producción)."""
import sys, json, datetime, re, os
from playwright.sync_api import sync_playwright

out = sys.argv[1] if len(sys.argv) > 1 else '/tmp/tshots'
os.makedirs(out, exist_ok=True)
PADRE = 'http://localhost:4181/tracker-parent.html'
HOY = datetime.date(2026, 12, 11)
D = lambda n: (HOY - datetime.timedelta(days=n)).isoformat()
RELOJ = datetime.datetime(2026, 12, 11, 10, 0)         # el reloj falso toma la hora como local (Madrid)
VIEJO = 1790000000000                                  # sept. 2026: lo local más nuevo gana

fails, total = [], [0]
def ok(name, cond, extra=''):
    total[0] += 1
    print(('ok   ' if cond else 'FALLA') + ' ' + name + ('' if cond else '  -> ' + str(extra)[:300]))
    if not cond: fails.append(name)

def item(i, n=None):
    return {'id': i, 'name': n or ('Sup ' + i), 'dose': '1000 mg', 'brand': '', 'benefits': ['Uno'], 'notes': 'Con comida.', 'frequency': 'daily'}
def cuenta(ids, dias=(), hoy=False, perfil=None):
    m = len(ids) // 2 + len(ids) % 2
    hist = {D(n): {'checks': {i: True for i in ids}, 'completionRate': 1, 'completedOnce': True} for n in dias}
    if hoy: hist[D(0)] = {'checks': {i: True for i in ids}, 'completionRate': 1, 'completedOnce': True}
    return {'profile': {'value': perfil or {'goals': ['immune'], 'lang': 'es'}, 'ts': VIEJO},
            'routine': {'value': {'routine': {'morning': [item(i) for i in ids[:m]], 'afternoon': [], 'night': [item(i) for i in ids[m:]]}, 'personalMessage': 'Hola', 'warnings': []}, 'ts': VIEJO},
            'history': {'value': hist, 'ts': VIEJO},
            'reminders': {'value': {'morning': {'time': '08:00', 'enabled': True}, 'afternoon': {'time': '14:00', 'enabled': False}, 'night': {'time': '21:00', 'enabled': True}, 'tz': 'Europe/Madrid'}, 'ts': VIEJO}}

terceros = []
with sync_playwright() as p:
    b = p.chromium.launch()
    abiertos = []
    def abrir(params='sub=1', acc=None, w=390, h=844, movil=True, reloj=RELOJ):
        while abiertos: abiertos.pop().close()
        if movil:
            ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True, locale='es-ES', timezone_id='Europe/Madrid')
        else:
            ctx = b.new_context(viewport={'width': w, 'height': h}, locale='es-ES', timezone_id='Europe/Madrid')
        abiertos.append(ctx)
        def ruta(route):
            u = route.request.url
            if u.startswith('https://media.neorejuvenation.app/'): return route.abort()   # vuestro (logo); sin red aquí
            if 'localhost' not in u:
                terceros.append(u.split('?')[0]); return route.abort()
            route.continue_()
        ctx.route('**/*', ruta)
        if acc is not None:
            ctx.add_init_script("if (location.port === '4181' && !sessionStorage.getItem('cuenta-tracker')) sessionStorage.setItem('cuenta-tracker', %s);" % json.dumps(json.dumps(acc)))
        page = ctx.new_page()
        if reloj: page.clock.install(time=reloj)
        errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        page.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text and 'ERR_FAILED' not in m.text else None)
        page.goto(PADRE + '?' + params)
        page.wait_for_selector('#f')
        page.wait_for_timeout(300)
        fr = [x for x in page.frames if '4180' in x.url][0]
        return page, fr, errs
    acc = lambda page: page.evaluate('window.__cuenta()')
    log = lambda page, tipo=None: [x for x in page.evaluate('window.__log') if tipo is None or x['type'] == tipo]
    def ids_de(wrap):
        r = (wrap or {}).get('routine', {})
        return [s['id'] for f in ('morning', 'afternoon', 'night') for s in r.get(f, [])]
    def tab(fr, nombre): fr.locator('button', has_text=nombre).first.click()
    def onboarding(fr, objetivos, contras=('Ninguna de las anteriores',)):
        fr.wait_for_selector('text=¿Cuáles son tus objetivos?')
        for o in objetivos: fr.get_by_role('button', name=re.compile('^' + re.escape(o))).click()
        fr.get_by_role('button', name=re.compile('^continuar$', re.I)).click()
        fr.wait_for_selector('text=Contraindicaciones')
        for c in contras: fr.get_by_role('button', name=c).click()
        fr.get_by_role('button', name=re.compile('^continuar$', re.I)).click()
        fr.wait_for_selector('text=¡Todo listo!')
        fr.get_by_role('button', name=re.compile('crear mi rutina', re.I)).click()

    # ── 1. Rutina por tabla, sin IA ──
    page, fr, errs = abrir()
    vis = fr.evaluate("""() => { const b = [...document.querySelectorAll('button')].find(x => /^continuar$/i.test(x.textContent.trim())); const r = b.getBoundingClientRect(); return r.bottom <= innerHeight; }""")
    ok('Paso 1: «Continuar» se ve sin desplazar (390×844)', vis)
    onboarding(fr, ['Piel & Belleza', 'Sistema Inmune'])
    fr.wait_for_selector('text=Tu rutina de hoy', timeout=4000)
    page.wait_for_timeout(700)
    a = acc(page)
    ok('No se llama a la IA', len(log(page, 'nr-tracker-generate')) == 0)
    ok('Rutina de la tabla: base + hialurónico, colágeno y shiitake', ids_de(a['routine']['value']) == ['vitc-am', 'reishi-am', 'shiimai-am', 'vitc-pm', 'reishi-pm', 'ah-pm', 'colmg-pm'], ids_de(a['routine']['value']))
    ok('Sin marcas guardadas', all(not s['brand'] for f in ('morning', 'night') for s in a['routine']['value']['routine'][f]))
    ok('El perfil de la cuenta no guarda contraindicaciones', 'contraindications' not in a['profile']['value'], a['profile']['value'])
    ok('Mensaje con los objetivos elegidos', 'Piel & Belleza, Sistema Inmune' in a['routine']['value']['personalMessage'])
    t = fr.inner_text('body')
    ok('Dosis del método en la vitamina C y el Reishi', '1000 mg' in t and '1500 mg' in t)
    page.screenshot(path=out + '/01-rutina-tabla.png')
    ok('Sin errores de consola', not errs, errs)

    # ── 2. Con contraindicación: sin rutina automática ──
    page, fr, errs = abrir()
    onboarding(fr, ['Energía & Rendimiento'], contras=('Tomo anticoagulantes', 'Tengo diabetes'))
    fr.wait_for_selector('text=Tu rutina está vacía', timeout=4000)
    page.wait_for_timeout(600)
    a = acc(page)
    t = fr.inner_text('body')
    ok('Contraindicación: rutina vacía', ids_de(a['routine']['value']) == [], ids_de(a['routine']['value']))
    ok('Contraindicación: mensaje de que lo decida el médico, a la vista', 'tiene que decidir tu médico' in t)
    ok('Contraindicación: no se guarda en la cuenta ni en el dispositivo',
       'contraindications' not in a['profile']['value'] and 'anticoagulants' not in json.dumps(a) and 'anticoagulants' not in (fr.evaluate("JSON.stringify(localStorage)") or ''))
    page.screenshot(path=out + '/02-medico.png')

    # ── 3. Como mucho 8 suplementos ──
    page, fr, errs = abrir()
    onboarding(fr, ['Anti-Aging & Regeneración', 'Piel & Belleza', 'Cabello & Canas', 'Cardiovascular', 'Detox Hepático'])
    fr.wait_for_selector('text=Tu rutina de hoy', timeout=4000); page.wait_for_timeout(500)
    ids = ids_de(acc(page)['routine']['value'])
    ok('Cinco objetivos: 8 suplementos distintos como mucho', len({i.rsplit('-', 1)[0] for i in ids}) == 8, ids)

    # ── 4-6. Añadir, editar y borrar a mano (en escritorio, con ratón) ──
    page, fr, errs = abrir(acc=cuenta(['a1', 'a2']), movil=False, w=1280, h=800)
    fr.wait_for_selector('text=Tu rutina de hoy')
    fr.get_by_role('button', name='Añadir suplemento').click()
    fr.get_by_label('Nombre').fill('Magnesio')
    fr.get_by_label('Dosis (opcional)').fill('300 mg')
    fr.get_by_role('button', name='Noche', exact=True).click()           # mañana + noche
    fr.get_by_role('button', name='Guardar').click()
    page.wait_for_timeout(900)
    r = acc(page)['routine']['value']['routine']
    mag = [(f, s) for f in ('morning', 'night') for s in r[f] if s['name'] == 'Magnesio']
    ok('Añadir: una fila por momento elegido (mañana y noche)', [f for f, _ in mag] == ['morning', 'night'] and all(s['dose'] == '300 mg' and s['id'].startswith('u-') for _, s in mag), mag)
    ok('Añadir: la métrica no lleva el nombre', any(x['type'] == 'nrx-metric' for x in log(page)) and 'Magnesio' not in json.dumps([x for x in log(page) if x['type'] == 'nrx-metric']))
    id_m = mag[0][1]['id']
    fr.get_by_role('button', name='Editar Magnesio').first.click()
    fr.get_by_label('Dosis (opcional)').fill('400 mg')
    fr.get_by_role('button', name='Tarde', exact=True).click()
    fr.get_by_role('button', name='Guardar').click()
    page.wait_for_timeout(900)
    r = acc(page)['routine']['value']['routine']
    ok('Editar: cambia la dosis y pasa a la tarde con el mismo id', [s['id'] for s in r['afternoon']] == [id_m] and r['afternoon'][0]['dose'] == '400 mg' and id_m not in [s['id'] for s in r['morning']], r)
    fr.get_by_role('button', name='Editar Sup a1').click()
    fr.get_by_role('button', name='Eliminar de mi rutina').click()
    fr.get_by_role('button', name=re.compile('eliminar', re.I)).last.click()
    page.wait_for_timeout(900)
    ok('Borrar con ratón desde el diálogo', 'a1' not in ids_de(acc(page)['routine']['value']), ids_de(acc(page)['routine']['value']))
    page.screenshot(path=out + '/03-escritorio.png')

    # ── 7. Teclado ──
    card = fr.get_by_role('checkbox', name=re.compile('Sup a2'))
    card.focus(); page.keyboard.press('Space'); page.wait_for_timeout(300)
    ok('Teclado: la tarjeta es una casilla y se marca con Espacio', card.get_attribute('aria-checked') == 'true')
    fr.get_by_role('button', name='Día anterior').click(); page.wait_for_timeout(300)
    ok('Botón de día anterior (sin deslizar)', 'Viendo día pasado' in fr.inner_text('body'))

    # ── 8. Racha por la mañana ──
    page, fr, errs = abrir(acc=cuenta(['a1', 'a2'], dias=range(1, 11)))
    fr.wait_for_selector('text=Tu rutina de hoy'); page.wait_for_timeout(600)
    tab(fr, 'Progreso'); page.wait_for_timeout(400)
    tp = fr.inner_text('body').replace('\n', ' ')
    ok('Racha con 10 días hechos y hoy sin marcar: 10 (antes 0)', re.search(r'RACHA ACTIVA\s+10\s', tp) is not None, tp[:200])

    # ── 9. Medianoche con la app abierta ──
    page, fr, errs = abrir(acc=cuenta(['a1', 'a2'], dias=range(1, 3)), reloj=datetime.datetime(2026, 12, 11, 23, 50))
    fr.wait_for_selector('text=Tu rutina de hoy'); page.wait_for_timeout(500)
    for i in ('a1', 'a2'): fr.get_by_role('checkbox', name=re.compile('Sup ' + i)).click()
    page.wait_for_timeout(700)
    page.clock.run_for(20 * 60 * 1000)                                  # 00:10
    page.clock.run_for(31000); page.wait_for_timeout(600)
    t = fr.inner_text('body')
    h = acc(page)['history']['value']
    ok('Medianoche: el día nuevo empieza sin marcas', 'SÁBADO, 12 DE DICIEMBRE' in t.upper() and '0%' in t, t[:160])
    ok('Medianoche: el día anterior queda completo', h.get('2026-12-11', {}).get('completionRate') == 1, h.get('2026-12-11'))

    # ── 10. Almacenamiento vacío (iPhone) y cuenta lenta: nunca el formulario ──
    page, fr, errs = abrir('sub=1&lento=1500', acc=cuenta(['a1', 'a2'], dias=range(1, 3)))
    vistos = set()
    for _ in range(12):
        page.wait_for_timeout(200)
        tt = fr.inner_text('body')
        if '¿Cuáles son tus objetivos?' in tt: vistos.add('formulario')
        if 'Tu rutina de hoy' in tt: vistos.add('panel')
    ok('Cuenta lenta: no aparece el formulario y luego sí el panel', vistos == {'panel'}, vistos)

    # ── 11. La cuenta no responde y no hay rutina local ──
    page, fr, errs = abrir('sub=1&pull=falla', acc=cuenta(['a1', 'a2']))
    page.wait_for_timeout(1500)
    tt = fr.inner_text('body')
    ok('Cuenta sin respuesta: aviso con reintento, no el formulario', 'Volver a intentarlo' in tt and '¿Cuáles son tus objetivos?' not in tt, tt[:120])

    # ── 12. Hito de 7 días una sola vez, también con el almacenamiento vacío ──
    page, fr, errs = abrir(acc=cuenta(['a1', 'a2'], dias=range(1, 7), hoy=True))
    fr.wait_for_selector('text=Tu rutina de hoy'); page.wait_for_timeout(1600)
    v1 = '7 días seguidos' in fr.inner_text('body')
    if v1: fr.get_by_role('button', name=re.compile('^continuar$', re.I)).click()
    page.wait_for_timeout(800)
    ok('Hito: se guarda en el perfil de la cuenta', 7 in (acc(page)['profile']['value'].get('milestonesShown') or []), acc(page)['profile']['value'])
    fr.evaluate('localStorage.clear()')
    page.reload(); page.wait_for_selector('#f'); fr = [x for x in page.frames if '4180' in x.url][0]
    fr.wait_for_selector('text=Tu rutina de hoy'); page.wait_for_timeout(1600)
    ok('Hito: no se repite al reabrir con el almacenamiento vacío', v1 and '7 días seguidos' not in fr.inner_text('body'))
    ok('Hito: sin afirmaciones ni firma', 'Antonio Moll' not in fr.inner_text('body'))

    # ── 13. Rehacer la rutina sin borrar nada antes ──
    base = cuenta(['a1', 'a2'], dias=range(1, 4))
    base['routine']['value']['routine']['night'].append(item('u-x1-pm', 'Magnesio'))
    page, fr, errs = abrir(acc=base)
    fr.wait_for_selector('text=Tu rutina de hoy'); page.wait_for_timeout(400)
    tab(fr, 'Ajustes'); fr.get_by_role('button', name=re.compile('Crear nueva rutina')).click()
    fr.get_by_role('button', name=re.compile('regenerar', re.I)).click(); page.wait_for_timeout(700)
    a = acc(page)
    ok('Rehacer: mientras se responde, la cuenta conserva rutina y perfil', a['routine']['value'] is not None and a['profile']['value'] is not None)
    fr.get_by_role('button', name='Cancelar').click(); page.wait_for_timeout(500)
    ok('Rehacer: «Cancelar» vuelve a Ajustes con la rutina intacta', 'Crear nueva rutina' in fr.inner_text('body') and ids_de(acc(page)['routine']['value']) == ['a1', 'a2', 'u-x1-pm'], ids_de(acc(page)['routine']['value']))
    tab(fr, 'Ajustes'); fr.get_by_role('button', name=re.compile('Crear nueva rutina')).click()
    fr.get_by_role('button', name=re.compile('regenerar', re.I)).click()
    fr.wait_for_selector('text=¿Cuáles son tus objetivos?')
    sel = fr.get_by_role('button', name=re.compile('^Sistema Inmune')).get_attribute('aria-pressed')
    ok('Rehacer: los objetivos anteriores vienen marcados', sel == 'true')
    fr.get_by_role('button', name=re.compile('^continuar$', re.I)).click()
    fr.get_by_role('button', name='Ninguna de las anteriores').click()
    fr.get_by_role('button', name=re.compile('^continuar$', re.I)).click()
    fr.get_by_role('button', name=re.compile('crear mi rutina', re.I)).click(); page.wait_for_timeout(800)
    ids = ids_de(acc(page)['routine']['value'])
    ok('Rehacer: rutina nueva y conserva lo añadido a mano', 'vitc-am' in ids and 'u-x1-pm' in ids and 'a1' not in ids, ids)
    ok('Rehacer: la racha sigue', '3 días en racha' in fr.inner_text('body'))

    # ── 14-16. Ajustes, letra, contraste y terceros ──
    page, fr, errs = abrir(acc=cuenta(['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9', 'a10'], dias=range(1, 3)))
    fr.wait_for_selector('text=Tu rutina de hoy'); page.wait_for_timeout(900)
    medidas = []
    for nombre in ('Suplementos', 'Progreso', 'Ajustes'):
        tab(fr, nombre); page.wait_for_timeout(500)
        medidas += fr.evaluate("""() => { const o = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
          while ((n = w.nextNode())) { const tx = n.textContent.trim(); if (!tx) continue; const e = n.parentElement; const st = getComputedStyle(e);
            if (st.display === 'none' || st.visibility === 'hidden' || !e.getClientRects().length) continue; o.push([parseFloat(st.fontSize), st.color, tx.slice(0, 20)]); } return o; }""")
    pequenos = [m for m in medidas if m[0] < 11]
    ok('Ningún texto por debajo de 11 px (rutina de 10, panel, progreso y ajustes)', not pequenos, pequenos[:5])
    ok('El gris claro antiguo (#8590aa) ya no se usa para texto', not [m for m in medidas if m[1] in ('rgb(133, 144, 170)', 'rgb(181, 189, 208)')], [m for m in medidas if m[1] in ('rgb(133, 144, 170)', 'rgb(181, 189, 208)')][:3])
    tt = fr.inner_text('body')
    ok('Ajustes: el texto de avisos ya no dice que solo funcionan con la página abierta', 'aunque tengas la app cerrada' in tt and 'mientras tengas esta página abierta' not in tt)
    ok('Ajustes: interruptores accesibles', fr.locator('[role=switch]').count() == 4)
    page.screenshot(path=out + '/04-ajustes.png')

    # ── 17. Árabe ──
    page, fr, errs = abrir('sub=1&lang=ea', acc=cuenta(['a1', 'a2'], perfil={'goals': ['immune'], 'lang': 'ea'}))
    fr.wait_for_selector('#root > div[dir=rtl]', timeout=5000); page.wait_for_timeout(600)
    ok('Árabe: de derecha a izquierda y sin desbordar', fr.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'))
    page.screenshot(path=out + '/05-arabe.png')

    ok('Ninguna petición a terceros (Google Fonts, jsDelivr)', not terceros, sorted(set(terceros)))
    b.close()

print(f'\n{total[0] - len(fails)}/{total[0]} bien' + (f' · FALLAN: {fails}' if fails else ''))
sys.exit(1 if fails else 0)
