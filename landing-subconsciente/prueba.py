"""Pruebas de la landing de Subconsciente (vista previa con el envoltorio del tema).
   Uso: python3 landing-subconsciente/build.py && python3 landing-subconsciente/prueba.py"""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from playwright.sync_api import sync_playwright
from ver import abrir, cargar, OUT
fails, total = [], [0]
def ok(name, cond, extra=''):
    total[0] += 1
    if not cond: fails.append(name); print('FALLA ' + name + '  -> ' + str(extra)[:500])
CTA = 'https://neorejuvenation.app/subconsciente/'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    todos = []
    # 1 · El tema no se cuela: cabecera y pie fuera, ancho completo, tipos y colores propios
    pg, ctx, errs = abrir(b, 390, 664, reduce=True); todos += [errs]
    d = pg.evaluate("""(()=>{const g=s=>getComputedStyle(document.querySelector(s)),r=s=>document.querySelector(s).getBoundingClientRect();
      return {header:g('#main-header').display,footer:g('#main-footer').display,title:g('.main_title').display,ancho:Math.round(r('#nrsub').width),left:Math.round(r('#nrsub').left),top:Math.round(r('#nrsub').top),
        h1:g('#nrsub .nrs-h1').fontFamily,h1pb:g('#nrsub .nrs-h1').paddingBottom,ppb:g('#nrsub .nrs-lead').paddingBottom,a:g('#nrsub .nrs-in').color,ul:g('#nrsub .nrs-fs').listStyleType,ulp:g('#nrsub .nrs-fs').paddingLeft,
        flh:parseFloat(g('#nrsub .nrs-f p').lineHeight)/parseFloat(g('#nrsub .nrs-f p').fontSize),ol:g('#nrsub .nrs-pasos').listStyleType,cuerpo:g('#nrsub').fontFamily,
        overflowX:document.documentElement.scrollWidth>innerWidth+1,bodyBg:getComputedStyle(document.body).backgroundColor,vp:document.querySelector('meta[name=viewport]').content,lang:document.documentElement.lang}})()""")
    ok('la cabecera, el pie y el título del tema no se ven', d['header'] == 'none' and d['footer'] == 'none' and d['title'] == 'none', d)
    ok('la landing ocupa todo el ancho y empieza arriba del todo', d['ancho'] == 390 and d['left'] == 0 and d['top'] == 0 and not d['overflowX'], d)
    ok('tipos propios (Oswald en titulares, Inter en el texto)', d['h1'].startswith('Oswald') and d['cuerpo'].startswith('Inter'), (d['h1'], d['cuerpo']))
    ok('los estilos del tema no tocan titulares, párrafos, enlaces ni listas', d['h1pb'] == '0px' and d['ppb'] == '0px' and d['a'] != 'rgb(46, 163, 242)' and d['ul'] == 'none' and d['ol'] == 'none' and d['ulp'] == '0px' and abs(d['flh'] - 1.5) < .02, d)
    ok('se puede ampliar con los dedos y el idioma es español', 'maximum-scale' not in d['vp'] and d['lang'] == 'es', (d['vp'], d['lang']))
    ht = pg.evaluate("(()=>{const e=document.querySelector('#nrsub .nrs-h1');return {t:e.textContent,l:Math.round(e.getBoundingClientRect().height/parseFloat(getComputedStyle(e).lineHeight))}})()")
    ok('el título es «Reprograma tu subconsciente», en dos líneas', ht['t'] == 'Reprograma tu subconsciente' and ht['l'] == 2, ht)
    ld = pg.inner_text('#nrsub .nrs-hero-tx .nrs-lead')
    ok('debajo, qué se hace (el vaso) y de quién es el método', ld == 'Con un vaso de agua, mañana y noche, sueltas las creencias que no van contigo. Es su método, gratis en la app de NeoRejuvenation.', ld)
    fi = pg.evaluate("(()=>{const q=s=>document.querySelector(s),R=e=>e.getBoundingClientRect(),f=q('#nrsub .nrs-firma'),h=q('#nrsub .nrs-h1'),l=q('#nrsub .nrs-hero-tx .nrs-lead'),top=q('#nrsub .nrs-top-in'),b=q('#nrsub .nrs-barra');return {texto:f.innerText.replace(/\\n/g,' | '),orden:R(top).bottom+20<=R(f).top&&R(f).bottom+16<=R(h).top,fraseVisible:R(l).bottom<=R(b).top,foto:Math.round(R(f.querySelector('img')).width),cabe:R(f).right<=innerWidth}})()")
    ok('en el móvil, arriba la firma de Antonio (foto de 100 px), el título y la frase, con aire y a la vista', fi['texto'] == 'Antonio Moll | Autor de NeoRejuvenation' and fi['orden'] and fi['fraseVisible'] and fi['foto'] == 100 and fi['cabe'], fi)
    pe, ce, ee = abrir(b, 1280, 800, mobile=False); todos += [ee]
    fe = pe.evaluate("(()=>{const q=s=>document.querySelector(s),R=e=>e.getBoundingClientRect(),f=q('#nrsub .nrs-firma');return {texto:f.innerText.replace(/\\n/g,' | '),encima:R(f).bottom<=R(q('#nrsub .nrs-h1')).top,foto:Math.round(R(f.querySelector('img')).width)}})()")
    ok('en escritorio, la firma va encima del título', fe['texto'] == 'Antonio Moll | Autor de NeoRejuvenation' and fe['encima'] and fe['foto'] == 100, fe)
    ce.close()
    # 2 · Al bajar en el móvil, la escena entera (el vaso, la frase y el desagüe) cabe encima del botón fijo
    pg.evaluate("(()=>{const s=document.getElementById('nrs-scene').getBoundingClientRect(),b=document.getElementById('nrs-barra').getBoundingClientRect();window.scrollBy(0,s.bottom-b.top)})()"); pg.wait_for_timeout(400)
    v = pg.evaluate("""(()=>{const s=document.getElementById('nrs-scene').getBoundingClientRect(),b=document.getElementById('nrs-barra').getBoundingClientRect(),d=window.__nrsub.dims(),r=window.__nrsub.rest,
      g=document.getElementById('nrs-grab').getBoundingClientRect(),n=document.getElementById('nrs-now').getBoundingClientRect();
      return {sceneTop:Math.round(s.top),sceneBottom:Math.round(s.bottom),barTop:Math.round(b.top),barDisplay:getComputedStyle(document.getElementById('nrs-barra')).display,base:Math.round(s.top+r.y),vasoTop:Math.round(s.top+r.y-d.GH),fraseBottom:Math.round(document.getElementById('nrs-hint').getBoundingClientRect().bottom),
        GH:Math.round(d.GH),grab:[Math.round(g.left-s.left),Math.round(g.top-s.top),Math.round(g.width),Math.round(g.height)],vaso:[Math.round(r.x-d.tw),Math.round(r.y-d.GH),Math.round(2*d.tw),Math.round(d.GH)]}})()""")
    ok('390×664: al bajar, la escena entera cabe encima del botón fijo y el vaso se ve entero', v['barDisplay'] == 'flex' and v['sceneTop'] >= 0 and v['sceneBottom'] <= v['barTop'] + 2 and v['base'] < v['barTop'] - 20, v)
    ok('la frase del cielo no pisa el vaso', v['fraseBottom'] <= v['vasoTop'] + 2, v)
    ok('la zona para agarrar cubre el vaso', v['grab'][0] <= v['vaso'][0] and v['grab'][1] <= v['vaso'][1] and v['grab'][0] + v['grab'][2] >= v['vaso'][0] + v['vaso'][2] and v['grab'][1] + v['grab'][3] >= v['vaso'][1] + v['vaso'][3], v)
    t = pg.evaluate("""(()=>{const s=document.getElementById('nrs-scene'),r=s.getBoundingClientRect(),at=(x,y)=>{const e=document.elementFromPoint(x,y);return e?(e.id||e.className):null};
      return {cielo:at(r.right-30,r.top+90),vaso:at(r.left+window.__nrsub.rest.x,r.top+window.__nrsub.rest.y-60),ta:getComputedStyle(document.getElementById('nrs-grab')).touchAction,ts:getComputedStyle(s).touchAction,pe:getComputedStyle(document.getElementById('nrs-cv')).pointerEvents}})()""")
    ok('fuera del vaso el dedo baja por la página; sobre el vaso también en vertical', t['cielo'] != 'nrs-grab' and t['vaso'] == 'nrs-grab' and t['ta'] == 'pan-y' and t['ts'] == 'pan-y' and t['pe'] == 'none', t)
    ok('con «reducir movimiento» no hay demostración: invita a probarlo', pg.text_content('#nrs-now') == 'Pruébalo: vacía el vaso' and pg.evaluate('window.__nrsub.auto()') is None, pg.text_content('#nrs-now'))
    pg.wait_for_timeout(2500)
    ok('y sigue sin moverse solo', pg.evaluate('window.__nrsub.auto()') is None and pg.evaluate("window.__nrsub.state().glasses[0].phase") == 'pending')
    # 3 · El gesto, a mano: vaciar, llenar, anotado, repetir
    box = pg.locator('#nrs-cv').bounding_box(); d = pg.evaluate('window.__nrsub.dims()'); r = pg.evaluate('window.__nrsub.rest')
    gx, gy = box['x'] + r['x'], box['y'] + r['y'] - d['GH'] / 2
    pg.mouse.move(gx, gy); pg.mouse.down()
    for i in range(1, 15): pg.mouse.move(gx + (d['maxDX'] + 12) * i / 14, gy); pg.wait_for_timeout(40)
    pg.wait_for_timeout(1800); pg.mouse.up(); pg.wait_for_timeout(1100)
    ok('al arrastrarlo hasta el desagüe se vacía y pide llenarlo', pg.evaluate("window.__nrsub.state().glasses[0].phase") == 'empty' and pg.text_content('#nrs-now') == 'Ahora llénalo' and 'Mantén pulsado' in pg.text_content('#nrs-hint'), (pg.evaluate("window.__nrsub.state().glasses[0]"), pg.text_content('#nrs-now')))
    pg.mouse.move(gx, gy); pg.mouse.down()
    for _ in range(120):
        pg.wait_for_timeout(40)
        if pg.evaluate("window.__nrsub.state().glasses[0].vol") >= .73: break
    pg.mouse.up(); pg.wait_for_timeout(1000)
    ok('al mantener pulsado se llena hasta ¾ y queda anotado', pg.evaluate("window.__nrsub.state().glasses[0].phase") == 'done' and pg.text_content('#nrs-now') == 'Anotado' and not pg.evaluate("document.getElementById('nrs-rep').hidden"), (pg.evaluate("window.__nrsub.state().glasses[0]"), pg.text_content('#nrs-now')))
    pg.screenshot(path=OUT + '/m-2-anotado.png')
    pg.click('#nrs-rep'); pg.wait_for_timeout(1300)
    g = pg.evaluate("window.__nrsub.state().glasses[0]")
    ok('«Repetir» deja el vaso turbio otra vez', g['phase'] == 'pending' and g['murk'] > .9 and pg.evaluate("document.getElementById('nrs-rep').hidden") and 'vacía el vaso' in pg.text_content('#nrs-now'), g)
    # 4 · Botones, preguntas e imágenes
    hrefs = pg.evaluate("[...document.querySelectorAll('#nrsub a[data-nrs-cta]')].map(a=>a.href)")
    ok('los cuatro botones de empezar llevan al alta', len(hrefs) == 5 and all(h == CTA for h in hrefs), hrefs)
    ok('«Ya tengo cuenta» pasa por la app, que lleva al login y devuelve a Subconsciente', pg.get_attribute('#nrsub .nrs-in', 'href') == 'https://neorejuvenation.app/subconsciente/?entrar=1')
    txt = pg.evaluate("document.querySelector('#nrsub').textContent")
    ok('el móvil se presenta como opcional: no se pide en los pasos y la pregunta lo dice', 'Tu nombre, tu correo y una contraseña. Sin tarjeta.' in txt and 'tu correo y tu móvil' not in txt and '¿Tengo que dar mi número de móvil?' in txt and 'No, es opcional.' in txt and 'solo te escribimos por WhatsApp o SMS si marcas la casilla' in txt)
    pg.locator('#nrsub .nrs-faq summary').nth(3).click(); pg.wait_for_timeout(200)
    ok('las preguntas se abren al tocarlas', pg.evaluate("document.querySelectorAll('#nrsub .nrs-faq details')[3].open") and 'puedes parar los avisos' in pg.evaluate("document.querySelectorAll('#nrsub .nrs-faq details')[3].textContent"))
    im = pg.evaluate("[...document.querySelectorAll('#nrsub img:not(.nrs-firma img)')].map(i=>({alt:i.alt.length,w:i.getAttribute('width'),h:i.getAttribute('height'),lazy:i.loading,src:i.getAttribute('src')}))")
    ok('las 6 imágenes llevan descripción, medidas y carga diferida', len(im) == 6 and all(x['alt'] > 20 and x['w'] and x['h'] and x['lazy'] == 'lazy' for x in im), im)
    FOTO = 'https://neorejuvenation.com/wp-content/uploads/2026/03/Antonio-Moll-nkosmos'
    fa = pg.evaluate("(()=>{const i=document.querySelector('#nrsub .nrs-foto');return {src:i.getAttribute('src'),srcset:i.getAttribute('srcset'),sizes:i.getAttribute('sizes'),w:i.getAttribute('width'),h:i.getAttribute('height')}})()")
    ok('la foto de Antonio es la de la web: la original (1080 px, pesa menos que sus copias) y una pequeña para pantallas normales', fa['src'] == FOTO + '.jpg' and fa['srcset'] == FOTO + '-480x480.jpg 480w, ' + FOTO + '.jpg 1080w' and (fa['w'], fa['h']) == ('1080', '1080'), fa)
    ok('y el navegador sabe a qué tamaño se va a ver en cada ancho', fa['sizes'] == '(min-width:1048px) 440px, (min-width:900px) calc(50vw - 84px), (min-width:700px) calc(50vw - 44px), min(420px, calc(100vw - 40px))', fa['sizes'])
    cargar(pg)
    ok('y cargan', pg.evaluate("[...document.querySelectorAll('#nrsub img')].every(i=>i.naturalWidth>0)"))
    f = pg.evaluate("(()=>{const r=document.querySelector('#nrsub .nrs-foto').getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})()")
    ok('en el móvil la foto de Antonio ocupa todo el ancho del texto, cuadrada y sin deformar', f == [350, 350], f)
    # La foto es lo que más pesa del bloque: a todo el ancho en pantallas estrechas; al lado del texto, a su derecha, cuando cabe
    for w2, h2, mob2, lado, al_lado in ((320, 568, True, 280, False), (390, 844, True, 350, False), (600, 900, True, 420, False), (768, 1024, True, 340, True), (1280, 800, False, 440, True)):
        p2, c2, e2 = abrir(b, w2, h2, mobile=mob2, reduce=True); todos += [e2]
        a = p2.evaluate("""(()=>{const q=s=>document.querySelector('#nrsub '+s).getBoundingClientRect(),R=r=>({l:Math.round(r.left),t:Math.round(r.top),r:Math.round(r.right),b:Math.round(r.bottom),w:Math.round(r.width),h:Math.round(r.height)}),
          f=R(q('.nrs-autor-in .nrs-foto')),t=R(q('.nrs-autor-in .nrs-h2')),l=R(q('.nrs-autor-in .nrs-lead')),d=R(q('.nrs-duo')),lineas=Math.round(t.h/parseFloat(getComputedStyle(document.querySelector('#nrsub .nrs-autor-in .nrs-h2')).lineHeight));
          return {f,t,l,duo:[d.l,d.r],lineas,dentro:f.l>=16&&f.r<=innerWidth-16&&document.documentElement.scrollWidth<=innerWidth+1}})()""")
        f2, t2, l2 = a['f'], a['t'], a['l']
        ok('la foto de Antonio se ve grande (%d px), cuadrada y dentro de la página · %d' % (lado, w2), f2['w'] == lado and f2['h'] == lado and a['dentro'], a)
        if al_lado:
            ok('va a la derecha del texto (mira hacia el título), con el texto centrado a su altura · %d' % w2, f2['l'] >= max(t2['r'], l2['r']) + 24 and abs((t2['t'] + l2['b']) / 2 - (f2['t'] + f2['b']) / 2) <= 3, a)
        else:
            ok('va encima del título, alineada con el texto, y el título cabe en dos líneas · %d' % w2, f2['b'] <= t2['t'] - 12 and f2['l'] == t2['l'] and l2['t'] >= t2['b'] and a['lineas'] <= 2, a)
        if w2 == 1280: ok('en escritorio queda en la misma columna que los móviles de arriba', abs((f2['l'] + f2['r']) / 2 - sum(a['duo']) / 2) <= 2, (f2, a['duo']))
        c2.close()
    pg.evaluate("document.getElementById('nrs-noche').scrollIntoView()"); pg.wait_for_timeout(700)
    ok('al llegar a la parte de noche, el botón fijo pasa a oscuro', pg.evaluate("document.getElementById('nrs-barra').classList.contains('is-noche')"))
    pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(700)
    ok('y de vuelta arriba, a claro', not pg.evaluate("document.getElementById('nrs-barra').classList.contains('is-noche')"))
    pg.evaluate("document.querySelector('#nrsub .nrs-fin .nrs-btn').scrollIntoView({block:'center'})"); pg.wait_for_timeout(700)
    ok('junto al último botón de la página, el fijo se retira', pg.evaluate("(()=>{const b=document.getElementById('nrs-barra');return b.classList.contains('is-fuera')&&getComputedStyle(b).visibility==='hidden'})()"))
    pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(700)
    ok('y vuelve al subir', pg.evaluate("(()=>{const b=document.getElementById('nrs-barra');return !b.classList.contains('is-fuera')&&getComputedStyle(b).visibility==='visible'})()"))
    sk = pg.evaluate("(()=>{const s=document.getElementById('nrs-scene').getBoundingClientRect(),h=document.getElementById('nrs-hint').getBoundingClientRect();return Math.round(h.bottom-s.top)})()")
    ok('la frase va dentro de la escena, en el cielo', 20 < sk < 140, sk)
    txt = pg.evaluate("document.getElementById('nrsub').innerText")
    ok('sin rayas largas ni asteriscos, y con el aviso legal', '—' not in txt and '*' not in txt and 'no es una terapia' in txt and 'No sustituye tratamiento' in txt)
    ctx.close()
    # 5 · Los parámetros de la campaña viajan al botón
    pg, ctx, errs = abrir(b, 390, 664, reduce=True, query='?utm_source=meta&utm_campaign=sub&fbclid=abc123'); todos += [errs]
    hrefs = pg.evaluate("[...new Set([...document.querySelectorAll('#nrsub a[data-nrs-cta]')].map(a=>a.href))]")
    ok('utm y fbclid llegan al enlace del alta', hrefs == [CTA + '?utm_source=meta&utm_campaign=sub&fbclid=abc123'], hrefs)
    ctx.close()
    # 6 · La demostración: se anota sola una vez y luego invita
    pg, ctx, errs = abrir(b, 390, 700); todos += [errs]
    ok('al entrar, la frase presenta la demostración', pg.text_content('#nrs-now') == 'Así se anota tu vaso')
    pg.wait_for_timeout(2500)
    ok('y no arranca mientras el vaso está tapado por el botón fijo', pg.evaluate('window.__nrsub.auto()') is None and not pg.evaluate('window.__nrsub.flags().played'))
    pg.evaluate("(()=>{const s=document.getElementById('nrs-scene').getBoundingClientRect(),b=document.getElementById('nrs-barra').getBoundingClientRect();window.scrollBy(0,s.bottom-b.top)})()")   # al bajar hasta el vaso
    visto = set()
    for _ in range(140):
        pg.wait_for_timeout(100); a = pg.evaluate("(()=>{const a=window.__nrsub.auto(),g=window.__nrsub.state().glasses[0];return [a?a.f:null,g.phase,document.getElementById('nrs-now').textContent]})()")
        visto.add(tuple(a))
        if a[0] is None and pg.evaluate('window.__nrsub.flags().played'): break
    fases = {x[0] for x in visto}
    ok('la demostración vacía, llena y anota el vaso', {'pour', 'back', 'fill', 'end'} <= fases and any(x[1] == 'done' and x[2] == 'Anotado' for x in visto), sorted(fases, key=str))
    pg.wait_for_timeout(1200)
    g = pg.evaluate("window.__nrsub.state().glasses[0]")
    ok('y después deja el vaso listo para quien mira', g['phase'] == 'pending' and pg.text_content('#nrs-now') == 'Ahora tú: vacía el vaso' and pg.evaluate("document.getElementById('nrs-rep').hidden"), (g, pg.text_content('#nrs-now')))
    pg.wait_for_timeout(2500)
    ok('no se repite sola', pg.evaluate('window.__nrsub.auto()') is None)
    ctx.close()
    # 7 · Otros tamaños: nada se desborda
    for (w, h, mob) in ((320, 568, True), (360, 640, True), (414, 896, True), (768, 1024, True), (1024, 768, False), (1280, 800, False), (1600, 900, False)):
        pg, ctx, errs = abrir(b, w, h, mobile=mob, reduce=True); todos += [errs]; cargar(pg)
        m = pg.evaluate("""(()=>{const fuera=[...document.querySelectorAll('#nrsub *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+1||r.left<-1)&&!e.closest('.nrs-scene')&&!e.closest('.nrs-tarde')&&!e.closest('.nrs-duo')}).map(e=>e.className||e.tagName).slice(0,4);
          const s=document.getElementById('nrs-scene').getBoundingClientRect(),b=document.getElementById('nrs-barra'),r=window.__nrsub.rest;
          return {overflowX:document.documentElement.scrollWidth>innerWidth+1,fuera,barra:getComputedStyle(b).display,base:Math.round(s.top+r.y),barTop:Math.round(b.getBoundingClientRect().top),sceneH:Math.round(s.height),leadBottom:Math.round(document.querySelector('#nrsub .nrs-hero-tx .nrs-lead').getBoundingClientRect().bottom),h1:Math.round(document.querySelector('#nrsub .nrs-h1').getBoundingClientRect().height),h1l:(e=>Math.round(e.getBoundingClientRect().height/parseFloat(getComputedStyle(e).lineHeight)))(document.querySelector('#nrsub .nrs-h1'))}})()""")
        ok(f'{w}×{h}: sin desbordes a los lados', not m['overflowX'] and not m['fuera'], m)
        ok(f'{w}×{h}: el título ocupa dos líneas', m['h1l'] == 2, m)
        if w < 900: ok(f'{w}×{h}: botón fijo a la vista, la portada se lee entera encima y, al bajar, la escena cabe entera', m['barra'] == 'flex' and m['leadBottom'] <= m['barTop'] and m['sceneH'] <= m['barTop'], m)
        else: ok(f'{w}×{h}: en escritorio no hay botón fijo y el de la cabecera se ve', m['barra'] == 'none' and pg.evaluate("getComputedStyle(document.querySelector('#nrsub .nrs-desk')).display") != 'none', m)
        if (w, h) in ((320, 568), (768, 1024), (1024, 768)): pg.screenshot(path=f'{OUT}/t-{w}x{h}.png')
        ctx.close()
    # 8 · Los móviles parecen móviles: proporción, canto, botones, barra de estado a la medida de la pantalla y barra de inicio
    for (w, h) in ((1280, 800), (1024, 768)):
        pg, ctx, errs = abrir(b, w, h, mobile=False, reduce=True); todos += [errs]; cargar(pg)
        m = pg.evaluate("""(()=>{const q=s=>document.querySelector('#nrsub '+s),R=e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,w:r.width,h:r.height,b:r.bottom}},cs=(e,p)=>getComputedStyle(e,p),
          mk=q('.nrs-marco'),d=q('.nrs-demo'),s=q('#nrs-scene'),api=window.__nrsub,rest=api.rest,dims=api.dims(),cd=cs(d),
          pseudo=p=>{const c=cs(mk,p);return {c:c.content,w:c.width,h:c.height}};
          const rep=q('#nrs-rep'),alto0=R(mk).h;rep.hidden=false;const alto1=R(mk).h;rep.hidden=true;
          return {marco:R(mk),pantalla:[d.clientWidth,d.clientHeight],barra:parseFloat(cd.paddingTop),fondo:cd.backgroundImage.slice(0,40),borde:cd.borderTopWidth,radio:cd.borderTopLeftRadius,
            botones:[pseudo('::before'),pseudo('::after')],inicio:cs(d,'::after').content,vasoTop:Math.round(R(s).t+rest.y-dims.GH),papel:(pa=>[Math.round(pa.left-R(s).l),Math.round(R(s).l+R(s).w-pa.right)])(q('.nrs-paper').getBoundingClientRect()),barraFin:Math.round(R(d).t+parseFloat(cd.borderTopWidth)+parseFloat(cd.paddingTop)),
            crece:Math.round(alto1-alto0),vista:innerHeight}})()""")
        mk_ = m['marco']
        ok(f'{w}×{h}: el móvil de la portada tiene proporción de móvil ({round(mk_["w"])}×{round(mk_["h"])}) y cabe entero en la primera pantalla', round(mk_['w']) == 344 and .5 <= mk_['w'] / mk_['h'] <= .55 and mk_['b'] <= m['vista'], m)
        ok(f'{w}×{h}: canto de metal, cristal negro de 9 px, botones a los lados y barra de inicio', m['borde'] == '9px' and m['radio'] == '55px' and m['botones'][0]['c'] == '""' and m['botones'][1]['c'] == '""' and m['botones'][0]['w'] == '3px' and m['inicio'] == '""', m)
        ok(f'{w}×{h}: la barra de estado mide lo que en un móvil de verdad (50 por cada 390 de ancho) y el vaso queda por debajo', m['pantalla'][0] == 320 and abs(m['barra'] - 320 * 50 / 390) < 0.6 and 'svg' in m['fondo'] and m['vasoTop'] > m['barraFin'], m)
        ok(f'{w}×{h}: al salir «Repetir» el móvil no cambia de tamaño', m['crece'] == 0, m)
        ok(f'{w}×{h}: el papel cabe entero en la pantalla', m['papel'][0] >= 4 and m['papel'][1] >= 4, m['papel'])
        if w == 1280:
            t = pg.evaluate("""(()=>[...document.querySelectorAll('#nrsub .nrs-movil img,#nrsub .nrs-tel img')].map(i=>{const c=getComputedStyle(i),pant=i.clientWidth;
              return {pant,barra:parseFloat(c.paddingTop),color:c.backgroundColor,svg:c.backgroundImage.includes('svg'),src:i.currentSrc.split('/').pop()}}))()""")
            ok('los cinco móviles con captura llevan la barra de estado a su medida', len(t) == 5 and all(x['svg'] and abs(x['barra'] - x['pant'] * 50 / 390) < 0.6 for x in t), t)
            ok('y su color empalma con lo de arriba de cada captura (claro en los pasos, de noche abajo)', [x['color'] for x in t] == ['rgb(214, 231, 239)'] * 3 + ['rgb(20, 19, 56)'] * 2, t)
            pg.screenshot(path=f'{OUT}/movil-portada.png', clip={'x': mk_['l'] - 30, 'y': max(0, mk_['t'] - 20), 'width': mk_['w'] + 60, 'height': min(h - max(0, mk_['t'] - 20), mk_['h'] + 40)})
        ctx.close()
    pg, ctx, errs = abrir(b, 390, 844, reduce=True); todos += [errs]
    m = pg.evaluate("""(()=>{const d=document.querySelector('#nrsub .nrs-demo'),c=getComputedStyle(d),s=document.getElementById('nrs-scene').getBoundingClientRect(),mk=getComputedStyle(document.querySelector('#nrsub .nrs-marco'),'::before');
      return {ancho:Math.round(s.width),izq:Math.round(s.left),fondo:c.backgroundImage,borde:c.borderTopWidth,arriba:c.paddingTop,boton:mk.content}})()""")
    ok('en el móvil la escena sigue a sangre: sin marco, sin barra de estado y sin botones', m['ancho'] == 390 and m['izq'] == 0 and m['fondo'] == 'none' and m['borde'] == '0px' and m['arriba'] == '0px' and m['boton'] in ('none', 'normal'), m)
    ctx.close()
    real = [e for errs in todos for e in errs if 'fonts.g' not in str(e) and 'ERR_' not in str(e) and 'Failed to load resource' not in str(e)]
    ok('sin errores de consola', not real, real[:5])
    b.close()
print('%d comprobaciones, %d fallos' % (total[0], len(fails)))
