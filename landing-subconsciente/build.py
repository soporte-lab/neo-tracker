"""Construye la landing de Subconsciente (neorejuvenation.com/subconsciente).

   Qué sale:
   - public/landing-subconsciente/landing.css y landing.js: lo que carga la página (lo sirve Vercel, junto con img/,
     que son capturas reales de la app y se guardan ahí directamente)
   - public/landing-subconsciente/index.html: vista previa, dentro de un envoltorio que imita al tema de la web (Divi)
   - landing-subconsciente/wp.html: el contenido de la página de WordPress (un bloque HTML que enlaza lo anterior)

   El dibujo y los gestos del vaso se copian del prototipo de la app (public/prototipo-subconsciente).
   Uso: python3 landing-subconsciente/build.py [URL_DEL_BOTON]"""
import sys, re
from pathlib import Path
HERE = Path(__file__).resolve().parent
REPO = HERE.parent
PROTO = REPO / 'public/prototipo-subconsciente/index.html'
OUT = REPO / 'public/landing-subconsciente'
BASE = 'https://neo-tracker-dun.vercel.app/landing-subconsciente/'
CTA = sys.argv[1] if len(sys.argv) > 1 else 'https://neorejuvenation.app/subconsciente/'   # sin sesión, esa dirección enseña el alta; con sesión, la herramienta
LOGO = 'https://neorejuvenation.com/wp-content/uploads/2021/02/marca-neorejuvenation-2.png'
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&amp;family=Inter:wght@400;500;600;700&amp;family=Oswald:wght@500;600&amp;display=swap">')

def cut(s, a, b):
    assert s.count(a) == 1, (s.count(a), a[:60]); i = s.index(a); j = s.index(b, i + len(a)); return s[i:j]

# ───── El vaso: geometría, simulación, dibujo y gestos, del prototipo ─────
proto = PROTO.read_text(encoding='utf-8')
pjs = cut(proto, "<script>\n(function(){\n", "\n})();\n</script>")
a = cut(pjs, "var clamp=", "var app=") + cut(pjs, "var T={", "function nextPending()") + cut(pjs, "/* ───────── Geometría del vaso ───────── */", "function complete(){")
b = cut(pjs, "/* ───────── Dibujo ───────── */", "$('btn-skip').addEventListener(")
# Dos cambios: se agarra por una zona puesta encima del vaso (no por todo el lienzo) y el chorro de llenar empieza bajo la frase
assert b.count("cv.addEventListener(") == 4 and b.count("cv.setPointerCapture(") == 1
b = b.replace("cv.addEventListener(", "grab.addEventListener(").replace("cv.setPointerCapture(", "grab.setPointerCapture(")
assert b.count("ctx.createLinearGradient(0,0,0,L)") == 1 and b.count("Math.sin(t*9)*.8,0)") == 1
b = b.replace("ctx.createLinearGradient(0,0,0,L)", "ctx.createLinearGradient(0,skyTop,0,L)").replace("Math.sin(t*9)*.8,0)", "Math.sin(t*9)*.8,skyTop)")
for need in ('function measure(', 'function step(', 'function settle(', 'var sim=', 'MAXANG='):
    assert need in a, need
for need in ('function draw(', 'var PAL=', 'function endDrag(', 'var drag=null'):
    assert need in b, need
for bad in ('$(', 'renderHUD', 'checkDay', 'app.classList'):
    assert bad not in a and bad not in b, bad

js = (HERE / 'src/landing.js').read_text(encoding='utf-8')
assert js.count('/*__ESCENA_A__*/') == 1 and js.count('/*__ESCENA_B__*/') == 1
js = js.replace('/*__ESCENA_A__*/', a.rstrip() + '\n').replace('/*__ESCENA_B__*/', b.rstrip() + '\n')
css = (HERE / 'src/landing.css').read_text(encoding='utf-8').replace('__LOGO__', LOGO)
html = (HERE / 'src/landing.html').read_text(encoding='utf-8')
assert '__LOGO__' not in css

def marcado(img, cta):
    h = html.replace('__IMG__', img).replace('__CTA__', cta)
    assert not re.findall(r'__[A-Z]+__', h), re.findall(r'__[A-Z]+__', h)
    return h

(OUT / 'landing.css').write_text(css, encoding='utf-8')
(OUT / 'landing.js').write_text(js, encoding='utf-8')
assert len(list((OUT / 'img').glob('sub-*.webp'))) == 5, 'faltan capturas en public/landing-subconsciente/img'

# ───── La página de WordPress: enlaza estilos y guion, y lleva el marcado (sin sangrías, para que pese menos) ─────
compacto = '\n'.join(l.strip() for l in marcado(BASE + 'img/', CTA).split('\n') if l.strip())
wp = ('<!-- wp:html -->\n' + FONTS + '<link rel="preconnect" href="https://neo-tracker-dun.vercel.app">\n'
      '<link rel="stylesheet" href="' + BASE + 'landing.css">\n' + compacto + '\n<script src="' + BASE + 'landing.js" defer></script>\n<!-- /wp:html -->')
(HERE / 'wp.html').write_text(wp, encoding='utf-8')

# ───── Vista previa: el envoltorio y los estilos base del tema, para comprobar que no se cuelan en la landing ─────
DIVI = """*{box-sizing:border-box}html,body{margin:0}
body{font-family:"Open Sans",Arial,sans-serif;font-size:14px;color:#666;background-color:#fff;line-height:1.7em;font-weight:500}
h1,h2,h3,h4,h5,h6{color:#333;padding-bottom:10px;line-height:1em;font-weight:500}h1{font-size:30px}h2{font-size:26px}h3{font-size:22px}
p{padding-bottom:1em}a{color:#2ea3f2;text-decoration:none}img{max-width:100%;height:auto}ol,ul{list-style:none}
#left-area ul,.entry-content ul{list-style-type:disc;padding:0 0 23px 1em;line-height:26px}
#left-area ol,.entry-content ol{list-style-position:inside;list-style-type:decimal;padding:0}
#main-content{background-color:#fff}.container{width:80%;max-width:1080px;margin:auto;position:relative}
#main-content .container{padding-top:58px}#left-area{float:left;padding-bottom:23px;width:79.125%}
#main-content .container:before{content:"";position:absolute;top:0;height:100%;width:1px;background-color:#e2e2e2}
.et_pb_post{margin-bottom:60px}.entry-content{padding-top:30px}#main-header{height:80px;background:#fff}#main-footer{background:#222;height:200px;clear:both}.main_title{font-size:30px}"""
doc = ('<!doctype html>\n<html lang="es-ES">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0">\n'
       '<meta name="robots" content="noindex, nofollow">\n<title>Subconsciente · Vista previa de la landing</title>\n<style>' + DIVI + '</style>\n</head>\n<body>\n'
       '<div id="page-container"><header id="main-header"></header><div id="et-main-area"><div id="main-content"><div class="container"><div id="content-area"><div id="left-area">'
       '<article class="et_pb_post"><h1 class="main_title">Subconsciente</h1><div class="entry-content">\n' + FONTS + '\n<link rel="stylesheet" href="landing.css">\n'
       + marcado('img/', CTA) + '<script src="landing.js" defer></script>\n</div></article></div></div></div></div><footer id="main-footer"></footer></div></div>\n</body>\n</html>\n')
(OUT / 'index.html').write_text(doc, encoding='utf-8')
print('landing.css', len(css), '· landing.js', len(js), '· wp.html', len(wp))
