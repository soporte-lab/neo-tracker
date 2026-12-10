"""Subconsciente (app real): pantalla de hoy conectada a liberaciones, historial, horas, pausa y avisos.
Uso: npx vite build && cp tests/parent-test.html dist/ && npx vite preview --port 4173 &
     luego   python3 tests/subconsciente_test.py http://localhost:4173 /tmp/gshots"""
import sys, json, datetime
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
    abiertos = []
    def new(store, hour=10, path='/subconsciente.html', w=390, h=760, at=None, cuenta=None):
        while abiertos: abiertos.pop().close()   # una página cada vez: con muchas animando, el gesto va a tirones
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True, timezone_id='Europe/Madrid', locale='es-ES')
        abiertos.append(ctx)
        ctx.add_init_script("(function(){var s=%s;if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');for(var k in s)localStorage.setItem(k,typeof s[k]==='string'?s[k]:JSON.stringify(s[k]))}})()" % json.dumps(store))
        # Lo que tiene guardado la cuenta (solo con la página padre de prueba, que hace de servidor)
        if cuenta is not None: ctx.add_init_script("(function(){if(!sessionStorage.getItem('cuenta-ok')){sessionStorage.setItem('cuenta-ok','1');sessionStorage.setItem('test-cuenta',%s)}})()" % json.dumps(json.dumps(cuenta)))
        pg = ctx.new_page()
        pg.clock.install(time=at or datetime.datetime(2026, 12, 10, hour, 0, 0))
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
    st = lambda pg, k: pg.evaluate('window.__nrGame.state().%s' % k)
    vasos = lambda pg: pg.locator('#vasos-top .vt').evaluate_all("els=>els.map(e=>(e.classList.contains('add')?'+':(e.classList.contains('done')?'limpio':'turbio'))+(e.getAttribute('aria-current')?'*':''))")
    rel = lambda pg, i: next((r for r in LS(pg, 'nrm-releases') if r['id'] == i), None)
    def menu(pg, item=None):
        pg.click('#btn-menu'); pg.wait_for_timeout(250)
        if item: pg.click('#' + item); pg.wait_for_timeout(350)
    seed = lambda **kw: dict({'nrm-profile': PROFILE, 'nrm-releases': RELS, 'nrm-history': HIST, 'nrm-reminders': REMS, 'nrm-game-intro': '1', 'nrm-game-tour': '1'}, **kw)

    # 0 · Alguien nuevo: el inicio (bienvenida, test de 6 frases y mapa) está en la propia pantalla de hoy
    raices = lambda pg: pg.locator('#raices .raiz').evaluate_all("els=>els.map(b=>({p:b.querySelector('.p').textContent,on:b.getAttribute('aria-checked'),ev:[...b.querySelectorAll('.ev i')].map(e=>e.textContent)}))")
    pg = new({})
    ok('alguien nuevo ve la bienvenida nueva (y ya no el inicio antiguo)', not hid(pg, 'onb') and not hid(pg, 'onb-hola') and T(pg, 'onb-hola-t') == 'Reprograma tu subconsciente' and pg.get_by_text('Comenzar el test de auto-observación').count() == 0 and 'no es una terapia' in T(pg, 'onb-hola'))
    ok('fuera de la página de la app, sin botón de salir', hid(pg, 'onb-salir'))
    pg.screenshot(path=out + '/g0-bienvenida.png')
    pg.click('#onb-empezar'); pg.wait_for_timeout(250)
    ok('el test tiene 6 frases y empieza por el espejo', T(pg, 'onb-n') == '1 de 6' and T(pg, 'onb-frase') == 'Cuando me miro en el espejo pienso…')
    for resp in ['que me estoy haciendo mayor', 'más vieja', 'la genética', '', 'lo de dentro', 'no tengo tiempo']:
        if resp: pg.fill('#onb-resp', resp)
        pg.click('#onb-sig'); pg.wait_for_timeout(120)
    rr = raices(pg)
    ok('el mapa enseña las creencias que aparecen, con sus frases, y la primera elegida', [x['p'] for x in rr] == ['La edad me envejece', 'Envejecer es lo natural', 'Cuidarme es superficial'] and rr[0]['ev'] == ['que me estoy haciendo mayor', 'más vieja'] and rr[0]['on'] == 'true', rr)
    pg.click('#onb-elegir'); pg.wait_for_timeout(500)
    rs = LS(pg, 'nrm-releases'); pf = LS(pg, 'nrm-profile')
    ok('al elegir se crea su primer vaso con la frase corta, con vaso y mantra', rs and len(rs) == 1 and rs[0]['text'] == 'La edad me envejece' and rs[0]['type'] == 'belief' and rs[0]['tool'] == 'both' and rs[0]['status'] == 'active', rs)
    ok('y el mantra forma parte de su día desde el primer vaso', st(pg, 'hasMantra') is True and pg.locator('.mantra-bar').evaluate("e=>getComputedStyle(e).display") != 'none', st(pg, 'hasMantra'))
    ok('y se guarda el test (sin las frases saltadas) con lo que salió', pf and sorted(pf['testAnswers']) == ['belleza', 'cuidarme', 'deterioro', 'edad10', 'espejo'] and pf['detectedRoots'] == ['tiempo', 'normal', 'espiritual'] and not pf.get('skipped'), pf)
    ok('la explicación le dice qué escribir en su papel', not hid(pg, 'intro') and T(pg, 'intro-1') == 'Escribe «La edad me envejece» en un papel y pon encima un vaso con agua hasta ¾.' and T(pg, 'btn-intro') == 'Siguiente', T(pg, 'intro-1'))
    pg.click('#btn-intro'); pg.wait_for_timeout(250); pg.click('#btn-avisos-ok'); pg.wait_for_timeout(500)
    ok('después sus horas y el tutorial, que empieza por su vaso', LS(pg, 'nrm-reminders') and not hid(pg, 'tour') and T(pg, 'tour-t') == 'Tu vaso')
    pg.click('#tour-skip'); pg.wait_for_timeout(300)
    ok('y entra al juego con su vaso', hid(pg, 'onb') and T(pg, 'paper-text') == 'La edad me envejece' and T(pg, 'now-title') == 'Cambia el agua de tu vaso real', T(pg, 'now-title'))
    pf = LS(pg, 'nrm-profile')
    ok('lo que ya ha visto queda apuntado en su perfil, junto al test', pf.get('introSeen') is True and pf.get('tourSeen') is True and len(pf['testAnswers']) == 5 and pf['detectedRoots'] == ['tiempo', 'normal', 'espiritual'], pf)
    pg.screenshot(path=out + '/g0-primer-vaso.png')
    pg.reload(); pg.wait_for_timeout(900)
    ok('al volver a entrar ya no sale el inicio', hid(pg, 'onb') and hid(pg, 'intro') and T(pg, 'paper-text') == 'La edad me envejece')
    pg = new({'nrm-profile': {'testAnswers': {'espejo': 'me veo mayor', 'belleza': 'algo superficial', 'juventud': 'otra época'}, 'detectedRoots': ['tiempo', 'espiritual'], 'createdAt': iso(3)}})
    rr = raices(pg)
    ok('quien hizo el test (también el antiguo) y no creó vaso, vuelve a su mapa', not hid(pg, 'onb') and not hid(pg, 'onb-mapa') and [x['p'] for x in rr] == ['La edad me envejece', 'Cuidarme es superficial'], rr)
    pg.locator('#raices .raiz').nth(1).click(); pg.click('#onb-elegir'); pg.wait_for_timeout(400); pf = LS(pg, 'nrm-profile')
    ok('y al elegir conserva la fecha de su test', LS(pg, 'nrm-releases')[0]['text'] == 'Cuidarme es superficial' and pf['createdAt'] == iso(3), pf)
    pg = new({})
    pg.click('#onb-ya'); pg.wait_for_timeout(250); pg.click('#pk-efecto'); pg.fill('#propia-txt', 'Las ojeras'); pg.click('#propia-ok'); pg.wait_for_timeout(400)
    rs = LS(pg, 'nrm-releases'); pf = LS(pg, 'nrm-profile')
    ok('«Ya sé qué quiero liberar»: crea su vaso con lo que escribe y anota que saltó el test', rs[0]['text'] == 'Las ojeras' and rs[0]['type'] == 'effect' and pf.get('skipped') is True and pf['testAnswers'] == {}, (rs, pf))
    pg = new({'nrm-releases': [], 'nrm-profile': PROFILE})
    ok('sin vasos y sin test (lo saltó), vuelve a la bienvenida', not hid(pg, 'onb') and not hid(pg, 'onb-hola'))
    pg = new({'nrm-releases': [RELS[2]], 'nrm-profile': {'testAnswers': {'espejo': 'me veo mayor'}, 'detectedRoots': ['tiempo'], 'createdAt': iso(40)}})
    ok('con todos sus vasos cerrados, el inicio empieza de cero (no en su mapa antiguo)', not hid(pg, 'onb') and not hid(pg, 'onb-hola') and hid(pg, 'onb-mapa'))
    pg = new({'nrm-releases': [dict(RELS[1], status='paused')], 'nrm-profile': PROFILE})
    ok('con un vaso en pausa no sale el inicio', hid(pg, 'onb'))

    # 1 · Primera vez (tiene vasos y todavía no ha anotado nada): cómo funciona, horas, alta de avisos y el tutorial
    s0 = seed(**{'nrm-history': {}}); del s0['nrm-game-intro']; del s0['nrm-game-tour']; del s0['nrm-reminders']
    pg = new(s0)
    ok('la pantalla de hoy es el juego, a pantalla completa y sin las pestañas antiguas', pg.locator('#scene').count() == 1 and pg.get_by_text('Progreso', exact=True).count() == 0)
    ok('primera vez: explicación con «Siguiente»', not hid(pg, 'intro') and T(pg, 'btn-intro') == 'Siguiente' and hid(pg, 'tour'))
    pg.click('#btn-intro'); pg.wait_for_timeout(300)
    ok('después pide las horas', not hid(pg, 'avisos') and T(pg, 'avisos-title') == '¿A qué hora te avisamos?')
    c = pg.locator('#avisos').evaluate("e=>{const r=e.getBoundingClientRect(),k=[...e.children].filter(c=>c.offsetParent!==null);return {arriba:Math.round(k[0].getBoundingClientRect().top-r.top),abajo:Math.round(r.bottom-k[k.length-1].getBoundingClientRect().bottom)}}")
    ok('la hoja de las horas queda centrada en la pantalla', abs(c['arriba'] - c['abajo']) <= 4 and c['arriba'] > 40, c)
    pg.fill('#t-pm', '21:30'); pg.click('#btn-avisos-ok'); pg.wait_for_timeout(500)
    r = LS(pg, 'nrm-reminders')
    ok('al activar se guardan las horas para el servidor (con zona horaria) y no se vuelve a preguntar', r and r['am'] == {'time': '08:00', 'enabled': True} and r['pm'] == {'time': '21:30', 'enabled': True} and r.get('tz') == 'Europe/Madrid' and pg.evaluate("localStorage.getItem('nrm-game-intro')") == '1', r)
    pasos = []
    for _ in range(8):
        if hid(pg, 'tour'): break
        pasos.append(T(pg, 'tour-t')); last = T(pg, 'tour-next') == 'Empezar'; pg.click('#tour-next'); pg.wait_for_timeout(420)
        if last: break
    ok('y después el tutorial señala cada cosa: vaso, papel, vasos, menú y mantra', pasos == ['Tu vaso', 'Tu papel', 'Tus vasos', 'Menú', 'Tu mantra'] and hid(pg, 'tour'), pasos)
    ok('el tutorial queda visto', pg.evaluate("localStorage.getItem('nrm-game-tour')") == '1')
    pg.screenshot(path=out + '/g1-hoy.png')

    # 1b · Lo ya visto va con la cuenta: en otro móvil, en la app instalada o donde el navegador borra lo guardado no vuelve a salir
    pf = LS(pg, 'nrm-profile')
    ok('la explicación y el tutorial vistos se apuntan en el perfil sin tocar lo demás', pf == dict(PROFILE, introSeen=True, tourSeen=True), pf)
    VISTO = dict(PROFILE, introSeen=True, tourSeen=True)
    R = lambda **kw: {k: {'value': v, 'ts': 1000} for k, v in kw.items()}
    oculto = lambda fr, i: fr.locator('#' + i).evaluate('e=>e.hidden')
    directo = lambda fr: oculto(fr, 'intro') and oculto(fr, 'avisos') and oculto(fr, 'tour') and oculto(fr, 'onb') and fr.locator('#now-title').text_content() == 'Cambia el agua de tu vaso real'
    def cuenta_en(pg): return json.loads(pg.evaluate("sessionStorage.getItem('test-cuenta')") or '{}')
    sv = dict(s0, **{'nrm-profile': VISTO, 'nrm-reminders': REMS})
    pg = new(sv)
    ok('con lo visto solo en el perfil (sin las marcas del móvil) entra directo a su vaso', hid(pg, 'intro') and hid(pg, 'avisos') and hid(pg, 'tour') and T(pg, 'now-title') == 'Cambia el agua de tu vaso real', T(pg, 'now-title'))
    pg = new({}, path='/parent-test.html?sub=1', cuenta=R(profile=VISTO, releases=RELS[:2], history={}, reminders=REMS)); fr = pg.frame_locator('#f'); espera(fr, '#now-title', 'Cambia el agua'); pg.wait_for_timeout(700)
    ok('móvil sin nada guardado y cuenta que ya lo vio: entra directo a su vaso, sin explicación ni tutorial', directo(fr), fr.locator('#now-title').text_content())
    pg = new({}, path='/parent-test.html?sub=1', cuenta=R(profile=PROFILE, releases=RELS, history=HIST, reminders=REMS)); fr = pg.frame_locator('#f'); espera(fr, '#now-title', 'Cambia el agua'); pg.wait_for_timeout(700)
    ok('una cuenta de antes de guardarlo, con vaciados ya anotados, tampoco vuelve a verlo', directo(fr), fr.locator('#now-title').text_content())
    OFF = {'am': {'time': '08:00', 'enabled': False}, 'pm': {'time': '22:00', 'enabled': False}, 'tz': 'Europe/Madrid'}
    pg = new({}, path='/parent-test.html?sub=1', cuenta=R(profile=VISTO, releases=RELS[:2], history={}, reminders=OFF)); fr = pg.frame_locator('#f'); espera(fr, '#now-title', 'Cambia el agua'); pg.clock.run_for(1500); pg.wait_for_timeout(600)
    ok('y a quien había parado sus avisos no se le vuelven a encender por entrar desde otro sitio', directo(fr) and LS(pg, 'nrm-reminders')['am']['enabled'] is False and cuenta_en(pg)['reminders']['value']['pm']['enabled'] is False and not any('reminders' in x for x in pg.evaluate('window.__pushed')), (LS(pg, 'nrm-reminders'), pg.evaluate('window.__pushed')))
    # De punta a punta: cuenta con un vaso que aún no lo ha visto (alta hecha en el navegador, o cuenta antigua sin vaciados)
    pg = new({}, path='/parent-test.html?sub=0', cuenta=R(releases=RELS[:1], history={})); fr = pg.frame_locator('#f'); espera(fr, '#btn-intro', 'Siguiente'); pg.wait_for_timeout(500)
    ok('una cuenta con vaso que aún no lo ha visto: sale la explicación con «Siguiente»', not oculto(fr, 'intro') and fr.locator('#btn-intro').text_content() == 'Siguiente' and oculto(fr, 'tour'))
    fr.locator('#btn-intro').click(); pg.wait_for_timeout(300); fr.locator('#btn-avisos-ok').click(); pg.clock.run_for(1000); pg.wait_for_timeout(500)
    c1 = cuenta_en(pg)
    ok('al activar los avisos, la explicación queda apuntada en la cuenta y empieza el tutorial', c1.get('profile', {}).get('value') == {'introSeen': True} and not oculto(fr, 'tour') and pg.evaluate('window.__enabled') == 1, c1.get('profile'))
    fr.locator('#tour-skip').click(); pg.clock.run_for(1000); pg.wait_for_timeout(500)
    c2 = cuenta_en(pg)
    ok('y al terminar el tutorial, también', c2['profile']['value'] == {'introSeen': True, 'tourSeen': True} and c2['profile']['ts'] > c1['profile']['ts'], c2.get('profile'))
    pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(900); fr = pg.frame_locator('#f'); espera(fr, '#now-title', 'Tus avisos'); pg.wait_for_timeout(700)
    ok('al volver con lo guardado borrado (el iPhone lo borra al cerrar la app) ya no sale ni la explicación ni el tutorial', pg.evaluate("localStorage.getItem('nrm-game-intro')") is None and all(oculto(fr, x) for x in ('intro', 'avisos', 'tour', 'onb')) and fr.locator('#paper-text').text_content() == 'La edad me envejece' and pg.evaluate('window.__enabled') == 0, fr.locator('#now-title').text_content())
    ok('si en ese móvil los avisos no están activos, se lo dice y le ofrece reactivarlos (sin repetirle el inicio)', fr.locator('#now-title').text_content() == 'Tus avisos están apagados' and not oculto(fr, 'btn-reactivar'), fr.locator('#now-title').text_content())
    ok('y lo que trae de la cuenta no se vuelve a enviar', not any('profile' in x for x in pg.evaluate('window.__pushed')), pg.evaluate('window.__pushed'))
    # Un navegador con datos antiguos guardados (los vaciados se anotaron en otro móvil): la pantalla sale al instante con lo suyo,
    # pero la explicación y el tutorial no se deciden hasta tener delante lo de la cuenta
    viejo = dict(s0, **{'nrm-reminders': REMS, 'nrm-game-intro': '1'})                     # aquí vio la explicación, no el tutorial, y no hay vaciados
    pg = new(viejo, path='/parent-test.html?sub=1&lento=4000', cuenta=R(profile=PROFILE, releases=RELS, history=HIST, reminders=REMS)); fr = pg.frame_locator('#f'); espera(fr, '#now-title', 'Cambia el agua')
    ok('con datos antiguos en este navegador la pantalla sale al instante y, mientras llega la cuenta, no se lanza el tutorial', fr.locator('#paper-text').text_content() == 'La edad me envejece' and oculto(fr, 'tour') and oculto(fr, 'intro'), fr.locator('#now-title').text_content())
    pg.clock.run_for(4600); pg.wait_for_timeout(600)
    ok('y cuando llega la cuenta (ya tiene vaciados anotados) tampoco: ni tutorial ni explicación', directo(fr) and fr.locator('#app').evaluate('()=>window.__nrGame.state().total') == 12 and fr.locator('#app').evaluate('()=>window.__nrGame.state().tourSeen') is True, fr.locator('#app').evaluate('()=>window.__nrGame.state().total'))
    viejo2 = dict(s0, **{'nrm-reminders': REMS})                                              # ni una marca en este navegador
    pg = new(viejo2, path='/parent-test.html?sub=1&lento=4000', cuenta=R(profile=VISTO, releases=RELS[:2], history={}, reminders=REMS)); fr = pg.frame_locator('#f'); espera(fr, '#now-title', 'Cambia el agua')
    antes = oculto(fr, 'tour') and oculto(fr, 'intro')
    pg.clock.run_for(4600); pg.wait_for_timeout(600)
    ok('lo mismo si la cuenta lo tiene apuntado como visto y este navegador no', antes and directo(fr), antes)
    pg = new(viejo2, path='/parent-test.html?sub=0&lento=4000', cuenta=R(profile=PROFILE, releases=RELS[:2], history={}, reminders=REMS)); fr = pg.frame_locator('#f'); espera(fr, '#paper-text', 'La edad me envejece')
    antes = oculto(fr, 'tour') and oculto(fr, 'intro')
    pg.clock.run_for(4600); pg.wait_for_timeout(600)
    ok('y si de verdad no lo ha visto nadie, la explicación sale en cuanto llega la cuenta (no se pierde por esperar)', antes and not oculto(fr, 'intro') and fr.locator('#btn-intro').text_content() == 'Siguiente' and oculto(fr, 'tour'), (antes, fr.locator('#btn-intro').text_content()))
    # Quien cerró el tutorial en un navegador donde la explicación solo constaba en ese navegador (cuenta sin perfil): en otro móvil no le sale ninguna de las dos
    pg = new({}, path='/parent-test.html?sub=1', cuenta=R(profile={'tourSeen': True}, releases=RELS[:1], history={}, reminders=REMS)); fr = pg.frame_locator('#f'); espera(fr, '#now-title', 'Cambia el agua'); pg.wait_for_timeout(700)
    ok('con solo el tutorial apuntado en la cuenta, tampoco sale la explicación (el tutorial siempre va después)', directo(fr) and fr.locator('#app').evaluate('()=>window.__nrGame.state().introSeen') is True, fr.locator('#now-title').text_content())
    # Quien cierra todos sus vasos y empieza de nuevo conserva lo ya visto
    pg = new({'nrm-releases': [RELS[2]], 'nrm-profile': VISTO})
    pg.click('#onb-ya'); pg.wait_for_timeout(250); pg.click('#pk-efecto'); pg.fill('#propia-txt', 'Las ojeras'); pg.click('#propia-ok'); pg.wait_for_timeout(400)
    pf = LS(pg, 'nrm-profile')
    ok('al empezar de nuevo conserva lo ya visto: la explicación sale con «Entendido»', pf.get('introSeen') is True and pf.get('tourSeen') is True and pf['createdAt'] == PROFILE['createdAt'] and not hid(pg, 'intro') and T(pg, 'btn-intro') == 'Entendido', (pf, T(pg, 'btn-intro')))
    pg.click('#btn-intro'); pg.wait_for_timeout(300)
    ok('y no vuelve a pedirle las horas ni a enseñarle el tutorial', hid(pg, 'intro') and hid(pg, 'avisos') and hid(pg, 'tour'))

    # 2 · Hoy por la mañana: datos reales
    pg = new(seed())
    ok('sin tutorial si ya se vio', hid(pg, 'tour') and hid(pg, 'intro'))
    ok('pide el vaso real y enseña el primero pendiente; de día y con sus vasos en pequeño', T(pg, 'now-title') == 'Cambia el agua de tu vaso real' and T(pg, 'paper-text') == 'La edad me envejece' and vasos(pg) == ['turbio*', 'turbio', '+'] and cls(pg, 'is-am') and cls(pg, 'turn-glass'), (T(pg, 'now-title'), vasos(pg)))
    ok('las liberaciones cerradas no salen como vasos', st(pg, 'glasses.length') == 2)
    menu(pg)
    ok('menú: racha real de 3 días, camino destacado y sin «Volver a la app» fuera de la página de la app', T(pg, 'm-streak') == '3' and T(pg, 'm-streak-txt') == 'días sostenidos' and T(pg, 'm-camino-s') == 'Te quedan 27 días para la primera etapa' and hid(pg, 'm-salir') and T(pg, 'm-avisos-sub') == 'Mañana a las 8:00 y noche a las 22:00', (T(pg, 'm-streak'), T(pg, 'm-camino-s'), T(pg, 'm-avisos-sub')))
    ok('menú: sin los controles del prototipo', pg.locator('#btn-escena, #btn-hora-real, #btn-demo-avisos, .m-demo').count() == 0)
    pg.click('#btn-menu-x'); pg.wait_for_timeout(250)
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
    ok('segundo vaso anotado sin gesto; aviso de la noche con su hora; toca el mantra', h[TODAY]['b'].get('am') is True and T(pg, 'hint') == 'Van 7 vaciados. Esta noche te avisamos a las 22:00.' and cls(pg, 'turn-mantra'), (h[TODAY], T(pg, 'hint')))
    ok('los dos vasos en pequeño, ya limpios; lo de otros días no se toca', vasos(pg) == ['limpio', 'limpio*', '+'] and h[D(1)] == HIST[D(1)], vasos(pg))
    pg.screenshot(path=out + '/g2-anotado.png')

    # 3 · Mantra en tiempo real: cada minuto se apunta en las liberaciones que lo usan
    pg.click('#btn-mantra'); pg.wait_for_timeout(300); pg.click('#btn-formula'); pg.wait_for_timeout(300)
    pg.clock.run_for(125000); pg.wait_for_timeout(200)
    h = LS(pg, 'nrm-history')
    ok('2 minutos de mantra: apuntados en la liberación con mantra y no en la que solo usa vaso', h[TODAY]['a'].get('mantraMin') == 2 and 'mantraMin' not in h[TODAY]['b'], h[TODAY])
    ok('el reloj marca el tiempo real', T(pg, 'mantra-clock').startswith('02:0'), T(pg, 'mantra-clock'))
    pg.click('#btn-parar'); pg.wait_for_timeout(300)
    ok('al parar, la barra dice lo que llevas hoy', T(pg, 'mantra-sub') == '2 de 30 min hoy', T(pg, 'mantra-sub'))

    # 4 · Pausa desde el menú: solo Subconsciente, racha congelada, se guarda para el servidor
    menu(pg, 'm-pausa'); r = LS(pg, 'nrm-reminders')
    ok('pausar guarda paused y el inicio de la pausa', r.get('paused') is True and r.get('pauses') == [{'from': TODAY, 'to': None}], r)
    ok('la pantalla lo dice con la racha congelada', T(pg, 'now-title') == 'Práctica en pausa' and T(pg, 'hint') == 'Tu racha de 3 días queda congelada. No te llegan avisos de Subconsciente.', T(pg, 'hint'))
    menu(pg)
    ok('el menú ofrece retomarla', T(pg, 'm-pausa-t') == 'Retomar la práctica' and T(pg, 'm-streak-txt') == 'días sostenidos, en pausa', (T(pg, 'm-pausa-t'), T(pg, 'm-streak-txt')))
    pg.click('#btn-menu-x'); pg.wait_for_timeout(250)
    pg.click('#btn-hora'); pg.wait_for_timeout(400); r = LS(pg, 'nrm-reminders')
    ok('retomar quita la pausa y cierra su intervalo', r.get('paused') is False and r['pauses'] == [{'from': TODAY, 'to': D(1)}] and T(pg, 'now-title') == 'Anotado', r)

    # 4b · Parar solo los avisos de Subconsciente desde «Tus avisos»: la práctica sigue
    sw = lambda pg: pg.locator('#sw-avisos').get_attribute('aria-checked')
    menu(pg, 'm-avisos')
    ok('«Tus avisos» del menú ofrece pararlos con un interruptor encendido', not hid(pg, 'sw-avisos') and sw(pg) == 'true')
    pg.click('#sw-avisos'); pg.wait_for_timeout(300); r = LS(pg, 'nrm-reminders')
    ok('al pararlos se guarda para el servidor (mañana y noche sin aviso) sin pausar la práctica', r['am']['enabled'] is False and r['pm']['enabled'] is False and not r.get('paused') and r['am']['time'] == '08:00', r)
    pg.fill('#t-pm', '21:45'); pg.click('#btn-avisos-ok'); pg.wait_for_timeout(400); r = LS(pg, 'nrm-reminders')
    ok('cambiar la hora con los avisos parados no los vuelve a encender', r['pm'] == {'time': '21:45', 'enabled': False}, r)
    ok('la frase ya no promete aviso', T(pg, 'hint') == 'Van 7 vaciados. Esta noche toca el de la noche.', T(pg, 'hint'))
    menu(pg)
    ok('el menú dice que están parados', T(pg, 'm-avisos-sub') == 'Parados', T(pg, 'm-avisos-sub'))
    pg.click('#m-avisos'); pg.wait_for_timeout(300); pg.click('#sw-avisos'); pg.wait_for_timeout(300); pg.fill('#t-pm', '22:00'); pg.click('#btn-avisos-ok'); pg.wait_for_timeout(400); r = LS(pg, 'nrm-reminders')
    ok('y se reanudan desde el mismo sitio', r['am']['enabled'] is True and r['pm'] == {'time': '22:00', 'enabled': True} and T(pg, 'hint') == 'Van 7 vaciados. Esta noche te avisamos a las 22:00.', (r, T(pg, 'hint')))

    # 5 · Camino y vuelta a las pantallas de siempre
    menu(pg, 'm-camino')
    rows = pg.locator('#vasos-list .vaso-row').all_text_contents()
    ok('camino: total de vaciados, vasos con sus cuentas y el último cerrado con su motivo', T(pg, 'c-count') == '14' and T(pg, 'c-days') == '3' and len(rows) == 2 and '7 vaciados' in rows[0] and T(pg, 'closed-txt') == '1 vaso cerrado' and T(pg, 'closed-last') == '«Cerrada»: se ha solucionado' and T(pg, 'btn-nueva') == '+ Nuevo vaso (2 de 5)', (T(pg, 'c-count'), rows, T(pg, 'closed-last'), T(pg, 'btn-nueva')))
    wk = pg.locator('#week > div').evaluate_all("els=>els.map(e=>[e.textContent,e.querySelectorAll('u.s,u.m').length])")
    ok('camino: semana real (3 días completos, hoy solo la mañana)', len(wk) == 7 and wk[6] == ['Hoy', 1] and [x[1] for x in wk[3:6]] == [2, 2, 2] and [x[1] for x in wk[0:3]] == [0, 0, 0], wk)
    pg.screenshot(path=out + '/g3-camino.png')
    pg.click('#lnk-manage'); pg.wait_for_timeout(400)
    ok('«Gestionar liberaciones» abre la lista de siempre, con sus pestañas', pg.get_by_text('Tus liberaciones activas').count() == 1 and pg.locator('#scene').count() == 0 and pg.get_by_text('Progreso', exact=True).count() == 1)
    pg.get_by_text('Hoy', exact=True).first.click(); pg.wait_for_timeout(500)
    ok('la pestaña «Hoy» vuelve al juego con lo anotado', pg.locator('#scene').count() == 1 and T(pg, 'now-title') == 'Anotado', T(pg, 'now-title'))

    # 6 · Tu papel: cambiar lo escrito, vaso nuevo (con nombre o quitado) y cerrar con motivo
    pg = new(seed())
    pg.click('#btn-sobre'); pg.wait_for_timeout(300)
    ok('el sobre abre el papel del vaso a la vista', not hid(pg, 'papel') and pg.locator('#papel-txt').input_value() == 'La edad me envejece' and T(pg, 'btn-papel-cerrar') == 'Cerrar este vaso')
    pg.fill('#papel-txt', 'Mi piel envejece'); pg.click('#k-efecto'); pg.click('#btn-papel-ok'); pg.wait_for_timeout(400)
    a = rel(pg, 'a')
    ok('cambiar lo escrito se guarda en la liberación (mismo id: el historial sigue)', a['text'] == 'Mi piel envejece' and a['type'] == 'effect' and a['status'] == 'active' and T(pg, 'paper-text') == 'Mi piel envejece' and LS(pg, 'nrm-history') == HIST, a)
    pg.click('#btn-add'); pg.wait_for_timeout(300)
    ok('el vaso punteado añade uno sin nombre: el sobre lo marca y aún no existe para la app', vasos(pg) == ['turbio', 'turbio', 'turbio*', '+'] and T(pg, 'sobre-badge') == '1' and not hid(pg, 'sobre-badge') and T(pg, 'now-title') == 'Ponle nombre a tu papel' and len(LS(pg, 'nrm-releases')) == 3, (vasos(pg), T(pg, 'now-title')))
    pg.click('#btn-sobre'); pg.wait_for_timeout(300)
    ok('su papel se puede quitar sin motivo', T(pg, 'btn-papel-cerrar') == 'Quitar este vaso' and pg.locator('#papel-txt').input_value() == '')
    pg.fill('#papel-txt', 'Me cuesta dormir'); pg.click('#btn-papel-ok'); pg.wait_for_timeout(400)
    rs = LS(pg, 'nrm-releases'); nv = rs[-1] if len(rs) == 4 else {}
    ok('al ponerle nombre se crea la liberación (vaso y mantra, creencia, activa)', len(rs) == 4 and nv.get('text') == 'Me cuesta dormir' and nv.get('type') == 'belief' and nv.get('tool') == 'both' and nv.get('status') == 'active', rs[-1:])
    ok('y queda a la vista, lista para el gesto', T(pg, 'paper-text') == 'Me cuesta dormir' and T(pg, 'now-title') == 'Cambia el agua de tu vaso real' and hid(pg, 'sobre-badge') and st(pg, 'glasses[2].id') == nv.get('id') and st(pg, 'current') == 2, (T(pg, 'now-title'), st(pg, 'current')))
    pg.click('#btn-skip'); pg.wait_for_timeout(400); h = LS(pg, 'nrm-history')
    ok('lo anotado en el vaso nuevo va a su id', h.get(TODAY, {}).get(nv.get('id'), {}).get('am') is True, h.get(TODAY))
    pg.click('#btn-add'); pg.wait_for_timeout(300); pg.click('#btn-sobre'); pg.wait_for_timeout(300); pg.click('#btn-papel-cerrar'); pg.wait_for_timeout(400)
    ok('quitar un vaso sin nombre no toca la app', [v.rstrip('*') for v in vasos(pg)][:3] == ['turbio', 'turbio', 'limpio'] and len(vasos(pg)) == 4 and len(LS(pg, 'nrm-releases')) == 4 and hid(pg, 'papel'), vasos(pg))
    pg.locator('#vasos-top .vt').nth(1).click(); pg.wait_for_timeout(300)
    ok('tocar un vaso en pequeño lo pone a la vista', T(pg, 'paper-text') == 'Las canas', T(pg, 'paper-text'))
    pg.locator('#vasos-top .vt').nth(1).click(); pg.wait_for_timeout(300)
    ok('tocar el que ya está a la vista abre su papel', not hid(pg, 'papel') and pg.locator('#papel-txt').input_value() == 'Las canas')
    pg.click('#btn-papel-cerrar'); pg.wait_for_timeout(250)
    ok('cerrar pide uno de los motivos del método', not hid(pg, 'papel-motivos') and pg.locator('#papel-motivos .motivo').count() == 3)
    pg.click('#papel-motivos .motivo[data-r="solved"]'); pg.wait_for_timeout(400)
    bb = rel(pg, 'b')
    ok('se cierra en la app con su motivo y desaparece de los vasos', bb['status'] == 'closed' and bb['closedReason'] == 'solved' and bb.get('closedAt') and len(vasos(pg)) == 3 and st(pg, 'glasses.length') == 2, (bb, vasos(pg)))
    menu(pg, 'm-camino')
    ok('el camino cuenta los cerrados y enseña el último', T(pg, 'closed-txt') == '2 vasos cerrados' and T(pg, 'closed-last') == '«Las canas»: se ha solucionado', (T(pg, 'closed-txt'), T(pg, 'closed-last')))
    pg.screenshot(path=out + '/g5-papel.png')
    cinco = RELS[:2] + [dict(RELS[1], id='x%d' % k, text='Vaso %d' % k) for k in range(2)] + [dict(RELS[0], id='m', tool='mantra', text='Solo mantra')]
    pg = new(seed(**{'nrm-releases': cinco}))
    ok('con 5 prácticas activas (también las de solo mantra) no se añaden más', pg.locator('#btn-add').count() == 0 and vasos(pg) == ['turbio*', 'turbio', 'turbio', 'turbio'], vasos(pg))
    menu(pg, 'm-camino')
    ok('y el camino lo dice', pg.locator('#btn-nueva').is_disabled() and T(pg, 'btn-nueva') == 'Ya tienes 5 vasos, el máximo')

    # 7 · Luz y vaciado por la hora: el sol de su zona y sus horas de aviso; el día va de 4:00 a 4:00
    pg = new(seed(), hour=21)
    ok('a las 21:00 de diciembre es de noche y toca el vaciado de la noche', cls(pg, 'is-pm') and st(pg, 'scene') == 'pm' and T(pg, 'now-title') == 'Cambia el agua de tu vaso real')
    pg.click('#btn-skip'); pg.wait_for_timeout(300); h = LS(pg, 'nrm-history')
    ok('de noche se anota el tramo de la noche', h[TODAY]['a'].get('pm') is True and not h[TODAY]['a'].get('am'), h[TODAY])
    pg.screenshot(path=out + '/g4-noche.png')
    pg = new(seed(), hour=16)
    ok('a las 16:00 toca el de la noche (a medio camino entre 8:00 y 22:00), pero aún hay sol', st(pg, 'scene') == 'pm' and cls(pg, 'is-am') and st(pg, 'sky') == 'day', (st(pg, 'scene'), st(pg, 'sky')))
    pg = new(seed(), at=datetime.datetime(2026, 12, 11, 3, 0))
    ok('a las 3:00 sigue siendo la noche del día anterior', cls(pg, 'is-pm') and st(pg, 'scene') == 'pm' and T(pg, 'now-title') == 'Cambia el agua de tu vaso real', (st(pg, 'scene'), T(pg, 'now-title')))
    pg.click('#btn-skip'); pg.wait_for_timeout(300); h = LS(pg, 'nrm-history')
    ok('y lo anotado de madrugada cuenta para ese día, no para el siguiente', h.get(TODAY, {}).get('a', {}).get('pm') is True and '2026-12-11' not in h, list(h)[-2:])
    menu(pg, 'm-camino')
    wk = pg.locator('#week > div').evaluate_all("els=>els.map(e=>e.textContent)")
    ok('en el camino, «Hoy» sigue siendo el jueves 10', wk[-1] == 'Hoy' and wk[-2] == 'X', wk)
    pg = new(seed(), at=datetime.datetime(2026, 12, 11, 3, 59))
    pg.clock.run_for(65000); pg.wait_for_timeout(300)
    ok('a las 4:00 empieza el día nuevo: toca el vaciado de la mañana', st(pg, 'scene') == 'am' and T(pg, 'now-title') == 'Cambia el agua de tu vaso real', st(pg, 'scene'))
    pg.click('#btn-skip'); pg.wait_for_timeout(300); h = LS(pg, 'nrm-history')
    ok('y lo anotado va al día nuevo', h.get('2026-12-11', {}).get('a', {}).get('am') is True, list(h)[-2:])
    pg = new(seed(**{'nrm-reminders': dict(REMS, am={'time': '08:00', 'enabled': False}, pm={'time': '22:00', 'enabled': False})}))
    menu(pg)
    ok('con los avisos parados en la cuenta (también desde otro móvil), el menú lo sabe al entrar', T(pg, 'm-avisos-sub') == 'Parados', T(pg, 'm-avisos-sub'))
    hueco = {D(1): full('ab'), D(4): full('ab'), D(5): full('ab')}                 # faltan D2 y D3
    pg = new(seed(**{'nrm-history': hueco}))
    ok('sin pausa, dos días sin anotar rompen la racha (1)', st(pg, 'streak') == 1, st(pg, 'streak'))
    pg = new(seed(**{'nrm-history': hueco, 'nrm-reminders': dict(REMS, pauses=[{'from': D(3), 'to': D(2)}])}))
    ok('con esos días en pausa, la racha sigue (3)', st(pg, 'streak') == 3, st(pg, 'streak'))
    pg = new(seed(**{'nrm-history': hueco, 'nrm-reminders': dict(REMS, paused=True, pauses=[{'from': D(3), 'to': None}])}))
    ok('en pausa desde hace días: racha congelada en lo que llevaba (2) y pantalla en pausa', st(pg, 'streak') == 2 and T(pg, 'now-title') == 'Práctica en pausa', (st(pg, 'streak'), T(pg, 'now-title')))

    # 8 · Al cerrar su último vaso, y solo mantra
    pg = new(seed(**{'nrm-releases': [dict(RELS[1])], 'nrm-history': {}}))
    pg.click('#btn-sobre'); pg.wait_for_timeout(250); pg.click('#btn-papel-cerrar'); pg.wait_for_timeout(150); pg.click('#papel-motivos .motivo[data-r="mirror"]'); pg.wait_for_timeout(400)
    ok('al cerrar su último vaso: invita a crear otro, sin mantra', T(pg, 'now-title') == 'Crea tu primer vaso' and not hid(pg, 'btn-crear') and hid(pg, 'btn-skip') and pg.locator('.mantra-bar').evaluate("e=>getComputedStyle(e).display") == 'none', T(pg, 'now-title'))
    pg.click('#btn-crear'); pg.wait_for_timeout(400)
    ok('su botón pone un vaso con el papel en blanco, en el propio juego', T(pg, 'now-title') == 'Ponle nombre a tu papel' and vasos(pg) == ['turbio*', '+'] and T(pg, 'sobre-badge') == '1', (T(pg, 'now-title'), vasos(pg)))
    pg.reload(); pg.wait_for_timeout(900)
    ok('y al volver a entrar sin ningún vaso en marcha, sale el inicio', not hid(pg, 'onb') and not hid(pg, 'onb-hola'))
    pg = new(seed(**{'nrm-releases': [dict(RELS[0], tool='mantra')], 'nrm-history': {}}))
    ok('solo mantra: no pide vaso y el mantra es lo que toca', T(pg, 'now-title') == 'Hoy toca tu mantra' and cls(pg, 'turn-mantra') and hid(pg, 'btn-crear'), T(pg, 'now-title'))
    pg = new(seed(**{'nrm-releases': [dict(RELS[1])], 'nrm-history': {}}))
    ok('solo vaso: el mantra no aparece', pg.locator('.mantra-bar').evaluate("e=>getComputedStyle(e).display") == 'none' and cls(pg, 'turn-glass'))
    pg.click('#btn-skip'); pg.wait_for_timeout(300)
    ok('solo vaso: al anotar, nada más pendiente', cls(pg, 'turn-done') and not cls(pg, 'turn-mantra'))

    # 9 · Quien vio la explicación pero no el tutorial (y aún no ha anotado nada) ve el tutorial una vez
    s1 = seed(**{'nrm-history': {}}); del s1['nrm-game-tour']
    pg = new(s1)
    ok('al entrar, el tutorial empieza por su vaso', not hid(pg, 'tour') and T(pg, 'tour-t') == 'Tu vaso' and T(pg, 'tour-n') == '1 de 5', (T(pg, 'tour-t'), T(pg, 'tour-n')))
    pg.click('#tour-skip'); pg.wait_for_timeout(300)
    pg.reload(); pg.wait_for_timeout(900)
    ok('saltado una vez, no vuelve a salir y queda en el perfil', hid(pg, 'tour') and pg.evaluate("localStorage.getItem('nrm-game-tour')") == '1' and LS(pg, 'nrm-profile').get('tourSeen') is True, LS(pg, 'nrm-profile'))
    s2 = seed(); del s2['nrm-game-intro']; del s2['nrm-game-tour']
    pg = new(s2)
    ok('quien ya tiene vaciados anotados no ve ni la explicación ni el tutorial, aunque el móvil no tenga las marcas', hid(pg, 'intro') and hid(pg, 'avisos') and hid(pg, 'tour') and st(pg, 'introSeen') is True and st(pg, 'tourSeen') is True, (st(pg, 'introSeen'), st(pg, 'tourSeen')))

    # 10 · Dentro de la página de la app: avisos apagados, reactivación por el puente y salida
    pg = new(seed(), path='/parent-test.html?sub=0')
    fr = pg.frame_locator('#f')
    espera(fr, '#now-title', 'Tus avisos están apagados')
    ok('avisos apagados en el móvil: la app lo dice y ofrece reactivarlos', fr.locator('#now-title').text_content() == 'Tus avisos están apagados' and not fr.locator('#btn-reactivar').evaluate('e=>e.hidden'), fr.locator('#now-title').text_content())
    fr.locator('#btn-reactivar').click(); pg.clock.run_for(4000); pg.wait_for_timeout(600)
    ok('reactivar pasa por la página y, al quedar suscrito, vuelve a lo normal', pg.evaluate('window.__enabled') == 1 and fr.locator('#now-title').text_content() == 'Cambia el agua de tu vaso real', (pg.evaluate('window.__enabled'), fr.locator('#now-title').text_content()))
    pg = new(seed(), path='/parent-test.html?sub=0&perm=denied'); fr = pg.frame_locator('#f'); espera(fr, '#hint', 'Actívalos en sus ajustes')
    ok('avisos bloqueados en el móvil: se explica y no se ofrece un botón que no puede funcionar', 'Actívalos en sus ajustes' in fr.locator('#hint').text_content() and fr.locator('#btn-reactivar').evaluate('e=>e.hidden'), fr.locator('#hint').text_content())
    pg = new(seed(), path='/parent-test.html?sub=1'); fr = pg.frame_locator('#f'); espera(fr, '#now-title', 'Cambia el agua'); pg.wait_for_timeout(800)
    ok('con avisos activos no se dice nada', fr.locator('#now-title').text_content() == 'Cambia el agua de tu vaso real')
    fr.locator('#btn-skip').click(); pg.clock.run_for(1000); pg.wait_for_timeout(500)
    pushed = pg.evaluate('window.__pushed')
    ok('lo anotado se envía al servidor por el puente', any('history' in x and x['history']['value'].get(TODAY, {}).get('a', {}).get('am') for x in pushed), pushed[-1:] if pushed else pushed)
    fr.locator('#btn-menu').click(); pg.wait_for_timeout(300)
    ok('dentro de la página, el menú ofrece volver a la app', not fr.locator('#m-salir').evaluate('e=>e.hidden'))
    fr.locator('#m-salir').click(); pg.wait_for_timeout(700)
    ok('«Volver a la app» lleva la página a la portada de la app', pg.url.endswith('/home/'), pg.url)
    pg = new({}, path='/parent-test.html?sub=1'); fr = pg.frame_locator('#f'); espera(fr, '#onb-hola-t', 'Reprograma'); pg.wait_for_timeout(500)
    ok('dentro de la página, alguien nuevo puede salir desde la bienvenida', not fr.locator('#onb-salir').evaluate('e=>e.hidden'))
    fr.locator('#onb-salir').click(); pg.wait_for_timeout(700)
    ok('y sale a la portada de la app', pg.url.endswith('/home/'), pg.url)
    b.close()
# El aviso genérico «Failed to load resource» es el favicon; las respuestas con error se miran una a una arriba
real = [e for e in errors if 'fonts.g' not in str(e) and 'ERR_' not in str(e) and 'Failed to load resource' not in str(e)]
ok('sin errores de consola ni recursos que fallen', not real, real[:5])
print('\n%d comprobaciones, %d fallos' % (total[0], len(fails))); sys.exit(1 if fails else 0)
