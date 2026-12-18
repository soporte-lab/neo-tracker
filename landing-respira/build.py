"""Construye la landing de Respira (neorejuvenation.com/respira).

   Qué sale:
   - public/landing-respira/landing.css y landing.js: lo que carga la página (lo sirve Vercel)
   - public/landing-respira/index.html: vista previa, dentro de un envoltorio que imita al tema de la web (Divi)
   - landing-respira/wp.html: el contenido de la página de WordPress (un bloque HTML que enlaza lo anterior)

   El ejercicio no se copia: va en un iframe a respira.html?landing=1, el mismo de la app.
   Uso: python3 landing-respira/build.py [URL_DEL_BOTON] [URL_DEL_EJERCICIO_PARA_LA_VISTA_PREVIA]"""
import sys, re
from pathlib import Path
HERE = Path(__file__).resolve().parent
REPO = HERE.parent
OUT = REPO / 'public/landing-respira'; OUT.mkdir(parents=True, exist_ok=True)
BASE = 'https://neo-tracker-dun.vercel.app/landing-respira/'
EJERCICIO = 'https://neo-tracker-dun.vercel.app/respira.html?landing=1&amp;lang=es'
# Sin sesión, esa dirección enseña el alta; con sesión, la herramienta. «desde=landing» es lo que activa el curso gratuito
# a quien ya tiene cuenta y llega con la sesión abierta (snippet 267).
CTA = sys.argv[1] if len(sys.argv) > 1 else 'https://neorejuvenation.app/respira/?desde=landing'
EJ_PREVIA = sys.argv[2] if len(sys.argv) > 2 else '/respira.html?landing=1&amp;lang=es'  # en la vista previa, el ejercicio del mismo servidor
LOGO = 'https://neorejuvenation.com/wp-content/uploads/2021/02/marca-neorejuvenation-2.png'
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600&amp;family=Newsreader:opsz,wght@6..72,500&amp;display=swap">')

css = (HERE / 'src/landing.css').read_text(encoding='utf-8').replace('__LOGO__', LOGO)
js = (HERE / 'src/landing.js').read_text(encoding='utf-8')
html = (HERE / 'src/landing.html').read_text(encoding='utf-8')
assert '__LOGO__' not in css and '—' not in html, 'sin rayas largas en el texto'

def marcado(cta, ejercicio):
    h = html.replace('__CTA__', cta).replace('__EJERCICIO__', ejercicio)
    assert not re.findall(r'__[A-Z]+__', h), re.findall(r'__[A-Z]+__', h)
    return h

(OUT / 'landing.css').write_text(css, encoding='utf-8')
(OUT / 'landing.js').write_text(js, encoding='utf-8')

# ───── La página de WordPress: enlaza estilos y guion, y lleva el marcado (sin sangrías, para que pese menos) ─────
compacto = '\n'.join(l.strip() for l in marcado(CTA, EJERCICIO).split('\n') if l.strip())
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
       '<meta name="robots" content="noindex, nofollow">\n<title>Respira · Vista previa de la landing</title>\n<style>' + DIVI + '</style>\n</head>\n<body>\n'
       '<div id="page-container"><header id="main-header"></header><div id="et-main-area"><div id="main-content"><div class="container"><div id="content-area"><div id="left-area">'
       '<article class="et_pb_post"><h1 class="main_title">Respira</h1><div class="entry-content">\n' + FONTS + '\n<link rel="stylesheet" href="landing.css">\n'
       + marcado(CTA, EJ_PREVIA) + '<script src="landing.js" defer></script>\n</div></article></div></div></div></div><footer id="main-footer"></footer></div></div>\n</body>\n</html>\n')
(OUT / 'index.html').write_text(doc, encoding='utf-8')
print('landing.css', len(css), '· landing.js', len(js), '· wp.html', len(wp))
