"""Subconsciente (app real): pantalla de hoy conectada a liberaciones, historial, horas, pausa y avisos.
Uso: npx vite build && npx vite preview --port 4173 &   luego   python3 tests/subconsciente_test.py http://localhost:4173 /tmp/gshots"""
import sys, json, time, datetime, pathlib
from playwright.sync_api import sync_playwright
base, out = sys.argv[1], sys.argv[2]
fails, total, errors = [], [0], []
def ok(name, cond, extra=''):
    total[0] += 1; print(('ok   ' if cond else 'FALLA') + ' ' + name + ('' if cond else '  -> ' + str(extra)[:400]))
    if not cond: fails.append(name)
D = lambda n: (datetime.date(2026, 12, 10) - datetime.timedelta(days=n)).isoformat()
TODAY = D(0)
iso = lambda n: (datetime.datetime(2026, 12, 10, 9, 0) - datetime.timedelta(days=n)).isoformat() + 'Z'
RELS = [{'id': 'a', 'type': 'belief', 'text': 'La edad me envejece', 'tool': 'both', 'createdAt': iso(12), 'status': 'active'},
        {'id': 'b', 'type': 'effect', 'text': 'Las canas', 'tool': 'glass', 'createdAt': iso(5), 'status': 'active'},
        {'id': 'c', 'type': 'belief', 'text': 'Cerrada', 'tool': 'glass', 'createdAt': iso(40), 'status': 'closed', 'closedAt': iso(20), 'closedReason': 'solved'}]
full = lambda ids: {i: {'am': True, 'pm': True, 'mantraMin': 30} for i in ids}
HIST = {D(1): full('ab'), D(2): full('ab'), D(3): full('ab')}                      # 3 días completos antes de hoy
REMS = {'am': {'time': '08:00', 'enabled': True}, 'pm': {'time': '22:00', 'enabled': True}, 'tz': 'Europe/Madrid'}
PROFILE = {'testAnswers': {}, 'detectedRoots': [], 'createdAt': iso(12), 'skipped': True}

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    def new(store, hour=10, path='/subconsciente.html', w=390, h=760):
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True, timezone_id='Europe/Madrid', locale='es-ES')
        ctx.add_init_script("(function(){var s=%s;if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');for(var k in s)localStorage.setItem(k,typeof s[k]==='string'?s[k]:JSON.stringify(s[k]))}})()" % json.dumps(store))
        pg = ctx.new_page()
        pg.clock.install(time=datetime.datetime(2026, 12, 10, hour, 0, 0))
        pg.on('console', lambda m: errors.append((m.type, m.text)) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errors.append(('pageerror', str(e))))
        pg.on('response', lambda r: errors.append(('http', r.status, r.url)) if r.status >= 400 and 'favicon' not in r.url and not r.url.endswith('/home/') else None)
        pg.goto(base + path); pg.wait_for_timeout(900); return pg
    def espera(fr, sel, texto, ms=6000):
        try: fr.locator(sel).filter(has_text=texto).wait_for(timeout=ms)
        except Exception: pass
    LS = lambda pg, k: json.loads(pg.evaluate("localStorage.getItem('%s')" % k) or 'null')
    T = lambda pg, i: pg.locator('#' + i).text_content()
    hid = lambda pg, i: pg.locator('#' + i).evaluate('e=>e.hidden')
    cls = lambda pg, c: pg.locator('#app').evaluate("(e,c)=>e.classList.contains(c)", c)
    seed = lambda **kw: dict({'nrm-profile': PROFILE, 'nrm-releases': RELS, 'nrm-history': HIST, 'nrm-reminders': REMS, 'nrm-game-intro': '1'}, **kw)

    # 1 · Primera vez: cómo funciona, horas y alta de avisos
    st = seed(); del st['nrm-game-intro']; del st['nrm-reminders']
    pg = new(st)
    ok('la pantalla de hoy es el juego, a pantalla completa y sin las pestañas antiguas', pg.locator('#scene').count() == 1 and pg.get_by_text('Progreso', exact=True).count() == 0)
    ok('primera vez: explicación con «Siguiente»', not hid(pg, 'intro') and T(pg, 'btn-intro') == 'Siguiente')
    pg.click('#btn-intro'); pg.wait_for_timeout(300)
    ok('después pide las horas', not hid(pg, 'avisos') and T(pg, 'avisos-title') == '¿A qué hora te avisamos?')
    c = pg.locator('#avisos').evaluate("e=>{const r=e.getBoundingClientRect(),k=[...e.children].filter(c=>c.offsetParent!==null);return {arriba:Math.round(k[0].getBoundingClientRect().top-r.top),abajo:Math.round(r.bottom-k[k.length-1].getBoundingClientRect().bottom)}}")
    ok('la hoja de las horas queda centrada en la pantalla', abs(c['arriba'] - c['abajo']) <= 4 and c['arriba'] > 40, c)
    pg.fill('#t-pm', '21:30'); pg.click('#btn-avisos-ok'); pg.wait_for_timeout(400)
    r = LS(pg, 'nrm-reminders')
    ok('al activar se guardan las horas para el servidor (con zona horaria) y no se vuelve a preguntar', r and r['am'] == {'time': '08:00', 'enabled': True} and r['pm'] == {'time': '21:30', 'enabled': True} and r.get('tz') == 'Europe/Madrid' and pg.evaluate("localStorage.getItem('nrm-game-intro')") == '1', r)
    pg.screenshot(path=out + '/g1-hoy.png')

    # 2 · Hoy por la mañana: datos reales
    pg = new(seed())
    ok('racha real: 3 días completos', T(pg, 'streak-num') == '3', T(pg, 'streak-num'))
    ok('abierta suelta (sin página de la app) no enseña el botón de volver', hid(pg, 'btn-salir'))
    ok('pide el vaso real y enseña la primera liberación pendiente', T(pg, 'now-title') == 'Cambia el agua de tu vaso real' and T(pg, 'paper-text') == 'La edad me envejece' and T(pg, 'vaso-txt') == 'Vaso 1 de 2' and cls(pg, 'is-am') and cls(pg, 'turn-glass'), (T(pg, 'now-title'), T(pg, 'paper-text')))
    ok('las liberaciones cerradas no salen como vasos', pg.evaluate('window.__nrGame.state().glasses.length') == 2)
    # gesto completo sobre el vaso 1
    d = pg.evaluate('window.__nrGame.dims()'); rest = pg.evaluate('window.__nrGame.rest'); box = pg.locator('#cv').bounding_box()
    gx = box['x'] + rest['x']; gy = box['y'] + rest['y'] - d['GH'] / 2
    pg.mouse.move(gx, gy); pg.mouse.down()
    for i in range(1, 15): pg.mouse.move(gx + (d['maxDX'] + 12) * i / 14, gy); pg.clock.run_for(45)
    pg.clock.run_for(2200); pg.mouse.up(); pg.clock.run_for(1000)
    ok('tras vaciar pide llenar', T(pg, 'now-title') == 'Ahora llénalo', (T(pg, 'now-title'), pg.evaluate('window.__nrGame.state().glasses[0]')))
    pg.mouse.move(gx, gy); pg.mouse.down()
    for _ in range(160):
        pg.clock.run_for(40)
        if pg.evaluate('window.__nrGame.state().glasses[0].vol') >= 0.73: break
    pg.mouse.up(); pg.clock.run_for(900)
    h = LS(pg, 'nrm-history')
    ok('el gesto anota el vaciado de la mañana en el historial real', h.get(TODAY, {}).get('a', {}).get('am') is True and not h[TODAY]['a'].get('pm'), h.get(TODAY))
    ok('frase: cuántos van (contados del historial) y que queda otro vaso', T(pg, 'now-title') == 'Anotado' and T(pg, 'hint') == 'Van 7 vaciados. Te queda el vaso de «Las canas».' and not hid(pg, 'btn-next'), T(pg, 'hint'))
    pg.click('#btn-next'); pg.wait_for_timeout(300); pg.click('#btn-skip'); pg.wait_for_timeout(400)
    h = LS(pg, 'nrm-history')
    ok('segundo vaso anotado sin gesto; aviso de la noche con su hora', h[TODAY]['b'].get('am') is True and T(pg, 'hint') == 'Van 7 vaciados. Esta noche te avisamos a las 22:00.' and cls(pg, 'turn-mantra'), (h[TODAY], T(pg, 'hint')))
    ok('la marca de la mañana se enciende y lo ya anotado de otros días no se toca', pg.locator('#tok-am').evaluate("e=>e.classList.contains('on')") and h[D(1)] == HIST[D(1)])
    pg.screenshot(path=out + '/g2-anotado.png')

    # 3 · Mantra en tiempo real: cada minuto se apunta en las liberaciones que lo usan
    pg.click('#btn-mantra'); pg.wait_for_timeout(300); pg.click('#btn-formula'); pg.wait_for_timeout(300)
    pg.clock.run_for(125000); pg.wait_for_timeout(200)
    h = LS(pg, 'nrm-history')
    ok('2 minutos de mantra: apuntados en la liberación con mantra y no en la que solo usa vaso', h[TODAY]['a'].get('mantraMin') == 2 and 'mantraMin' not in h[TODAY]['b'], h[TODAY])
    ok('el reloj marca el tiempo real', T(pg, 'mantra-clock').startswith('02:0'), T(pg, 'mantra-clock'))
    pg.click('#btn-parar'); pg.wait_for_timeout(300)
    ok('al parar, la barra dice lo que llevas hoy', T(pg, 'mantra-sub') == '2 de 30 min hoy', T(pg, 'mantra-sub'))

    # 4 · Pausa: solo Subconsciente, racha congelada, se guarda para el servidor
    pg.click('#btn-tok-am'); pg.wait_for_timeout(300); pg.click('#btn-pausa'); pg.wait_for_timeout(400)
    r = LS(pg, 'nrm-reminders')
    ok('pausar guarda paused y el inicio de la pausa', r.get('paused') is True and r.get('pauses') == [{'from': TODAY, 'to': None}], r)
    ok('la pantalla lo dice con la racha congelada', T(pg, 'now-title') == 'Práctica en pausa' and T(pg, 'hint') == 'Tu racha de 3 días queda congelada. No te llegan avisos de Subconsciente.', T(pg, 'hint'))
    pg.click('#btn-hora'); pg.wait_for_timeout(400); r = LS(pg, 'nrm-reminders')
    ok('retomar quita la pausa y cierra su intervalo', r.get('paused') is False and r['pauses'] == [{'from': TODAY, 'to': D(1)}] and T(pg, 'now-title') == 'Anotado', r)

    # 5 · Camino y vuelta a las pantallas de siempre
    pg.click('#btn-camino'); pg.wait_for_timeout(400)
    rows = pg.locator('#vasos-list .vaso-row').all_text_contents()
    ok('camino: total de vaciados, vasos con sus cuentas y liberaciones cerradas', T(pg, 'c-count') == '14' and len(rows) == 2 and '7 vaciados' in rows[0] and T(pg, 'closed-txt') == '1 liberación cerrada' and T(pg, 'btn-nueva') == '+ Nueva liberación (2 de 5)', (T(pg, 'c-count'), rows))
    wk = pg.locator('#week > div').evaluate_all("els=>els.map(e=>[e.textContent,e.querySelectorAll('u.s,u.m').length])")
    ok('camino: semana real (3 días completos, hoy solo la mañana)', len(wk) == 7 and wk[6] == ['Hoy', 1] and [x[1] for x in wk[3:6]] == [2, 2, 2] and [x[1] for x in wk[0:3]] == [0, 0, 0], wk)
    pg.screenshot(path=out + '/g3-camino.png')
    pg.click('#lnk-manage'); pg.wait_for_timeout(400)
    ok('«Gestionar liberaciones» abre la lista de siempre, con sus pestañas', pg.get_by_text('Tus liberaciones activas').count() == 1 and pg.locator('#scene').count() == 0 and pg.get_by_text('Progreso', exact=True).count() == 1)
    pg.get_by_text('Hoy', exact=True).first.click(); pg.wait_for_timeout(500)
    ok('la pestaña «Hoy» vuelve al juego con lo anotado', pg.locator('#scene').count() == 1 and T(pg, 'now-title') == 'Anotado', T(pg, 'now-title'))
    pg.click('#btn-camino'); pg.click('#btn-nueva'); pg.wait_for_timeout(400)
    ok('«Nueva liberación» abre el formulario de siempre por encima', pg.get_by_text('Cancelar').count() >= 1 or pg.locator('textarea, input[type=text]').count() >= 1)

    # 6 · Noche, racha con pausa en medio, sin liberaciones y solo mantra
    pg = new(seed(), hour=21)
    ok('a las 21:00 la escena es la de noche y pide el vaciado de la noche', cls(pg, 'is-pm') and T(pg, 'now-title') == 'Cambia el agua de tu vaso real')
    pg.click('#btn-skip'); pg.wait_for_timeout(300); h = LS(pg, 'nrm-history')
    ok('de noche se anota el tramo de la noche', h[TODAY]['a'].get('pm') is True and not h[TODAY]['a'].get('am'), h[TODAY])
    pg.screenshot(path=out + '/g4-noche.png')
    hueco = {D(1): full('ab'), D(4): full('ab'), D(5): full('ab')}                 # faltan D2 y D3
    pg = new(seed(**{'nrm-history': hueco}))
    ok('sin pausa, dos días sin anotar rompen la racha (1)', T(pg, 'streak-num') == '1', T(pg, 'streak-num'))
    pg = new(seed(**{'nrm-history': hueco, 'nrm-reminders': dict(REMS, pauses=[{'from': D(3), 'to': D(2)}])}))
    ok('con esos días en pausa, la racha sigue (3)', T(pg, 'streak-num') == '3', T(pg, 'streak-num'))
    pg = new(seed(**{'nrm-history': hueco, 'nrm-reminders': dict(REMS, paused=True, pauses=[{'from': D(3), 'to': None}])}))
    ok('en pausa desde hace días: racha congelada en lo que llevaba (2) y pantalla en pausa', T(pg, 'streak-num') == '2' and T(pg, 'now-title') == 'Práctica en pausa', (T(pg, 'streak-num'), T(pg, 'now-title')))
    pg = new(seed(**{'nrm-releases': [], 'nrm-history': {}}))
    ok('sin liberaciones: invita a crear la primera', T(pg, 'now-title') == 'Crea tu primera liberación' and not hid(pg, 'btn-crear') and hid(pg, 'btn-skip') and pg.locator('.mantra-bar').evaluate("e=>getComputedStyle(e).display") == 'none', T(pg, 'now-title'))
    pg.click('#btn-crear'); pg.wait_for_timeout(400)
    ok('su botón abre el formulario de nueva liberación', pg.locator('textarea, input[type=text]').count() >= 1)
    pg = new(seed(**{'nrm-releases': [dict(RELS[0], tool='mantra')], 'nrm-history': {}}))
    ok('solo mantra: no pide vaso y el mantra es lo que toca', T(pg, 'now-title') == 'Hoy toca tu mantra' and cls(pg, 'turn-mantra') and hid(pg, 'btn-crear'), T(pg, 'now-title'))
    pg = new(seed(**{'nrm-releases': [dict(RELS[1])], 'nrm-history': {}}))
    ok('solo vaso: el mantra no aparece', pg.locator('.mantra-bar').evaluate("e=>getComputedStyle(e).display") == 'none' and cls(pg, 'turn-glass'))
    pg.click('#btn-skip'); pg.wait_for_timeout(300)
    ok('solo vaso: al anotar, nada más pendiente', cls(pg, 'turn-done') and not cls(pg, 'turn-mantra'))

    # 7 · Dentro de la página de la app: avisos apagados y reactivación por el puente
    pg = new(seed(), path='/parent-test.html?sub=0')
    fr = pg.frame_locator('#f')
    espera(fr, '#now-title', 'Tus avisos están apagados')
    ok('avisos apagados en el móvil: la app lo dice y ofrece reactivarlos', fr.locator('#now-title').text_content() == 'Tus avisos están apagados' and not fr.locator('#btn-reactivar').evaluate('e=>e.hidden'), fr.locator('#now-title').text_content())
    fr.locator('#btn-reactivar').click(); pg.clock.run_for(4000); pg.wait_for_timeout(600)
    ok('reactivar pasa por la página y, al quedar suscrito, vuelve a lo normal', pg.evaluate('window.__enabled') == 1 and fr.locator('#now-title').text_content() == 'Cambia el agua de tu vaso real', (pg.evaluate('window.__enabled'), fr.locator('#now-title').text_content()))
    pushed = pg.evaluate('window.__pushed')
    pg = new(seed(), path='/parent-test.html?sub=0&perm=denied'); fr = pg.frame_locator('#f'); espera(fr, '#hint', 'Actívalos en sus ajustes')
    ok('avisos bloqueados en el móvil: se explica y no se ofrece un botón que no puede funcionar', 'Actívalos en sus ajustes' in fr.locator('#hint').text_content() and fr.locator('#btn-reactivar').evaluate('e=>e.hidden'), fr.locator('#hint').text_content())
    pg = new(seed(), path='/parent-test.html?sub=1'); fr = pg.frame_locator('#f'); espera(fr, '#now-title', 'Cambia el agua'); pg.wait_for_timeout(800)
    ok('con avisos activos no se dice nada', fr.locator('#now-title').text_content() == 'Cambia el agua de tu vaso real')
    ok('dentro de la página hay botón para volver a la app', not fr.locator('#btn-salir').evaluate('e=>e.hidden'))
    fr.locator('#btn-skip').click(); pg.clock.run_for(1000); pg.wait_for_timeout(500)
    pushed = pg.evaluate('window.__pushed')
    ok('lo anotado se envía al servidor por el puente', any('history' in x and x['history']['value'].get(TODAY, {}).get('a', {}).get('am') for x in pushed), pushed[-1:] if pushed else pushed)
    fr.locator('#btn-salir').click(); pg.wait_for_timeout(700)
    ok('el botón de volver lleva la página a la portada de la app', pg.url.endswith('/home/'), pg.url)
    b.close()
# El aviso genérico «Failed to load resource» es el favicon; las respuestas con error se miran una a una arriba
real = [e for e in errors if 'fonts.g' not in str(e) and 'ERR_' not in str(e) and 'Failed to load resource' not in str(e)]
ok('sin errores de consola ni recursos que fallen', not real, real[:5])
print('\n%d comprobaciones, %d fallos' % (total[0], len(fails))); sys.exit(1 if fails else 0)
