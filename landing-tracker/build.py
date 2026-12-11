"""Construye la landing del Supplement Tracker (neorejuvenation.com, página aparte).

   Qué sale:
   - public/landing-tracker/landing.css y landing.js: lo que carga la página (lo sirve Vercel, con img/ y fonts/:
     capturas reales del tracker y las fuentes, para no depender de Google Fonts)
   - public/landing-tracker/index.html: vista previa, dentro de un envoltorio que imita al tema de la web (Divi)
   - landing-tracker/wp.html: el contenido de la página de WordPress (un bloque HTML que enlaza lo anterior)

   Estilos: src/base.css (la familia de la landing de Subconsciente, sacada con deriva_base.py) + src/propio.css.
   Uso: python3 landing-tracker/build.py [URL_DEL_BOTON]"""
import sys, re
from pathlib import Path
HERE = Path(__file__).resolve().parent
REPO = HERE.parent
OUT = REPO / 'public/landing-tracker'
BASE = 'https://neo-tracker-dun.vercel.app/landing-tracker/'
CTA = sys.argv[1] if len(sys.argv) > 1 else 'https://neorejuvenation.app/supplement/'   # sin sesión, esa dirección enseña el alta; con sesión, el tracker
ENTRAR = 'https://neorejuvenation.app/supplement/?entrar=1'
LOGO = 'https://neorejuvenation.com/wp-content/uploads/2021/02/marca-neorejuvenation-2.png'

S = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"'
ICONOS = {
    '__SOL__': f'<svg {S}><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></svg>',
    '__LUNA__': f'<svg {S}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
    '__CAMPANA__': f'<svg {S}><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 2H4.4z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/></svg>',
    '__CHECK__': f'<svg {S}><circle cx="12" cy="12" r="8.5"/><path d="m8.3 12.3 2.5 2.5 5-5.2"/></svg>',
    '__LLAMA__': f'<svg {S}><path d="M12 21.5c3.6 0 6.3-2.6 6.3-6.2 0-3.9-3-6.2-4.2-10.3-2.3 1.6-3 3.9-3 5.6-1-.5-1.8-1.6-2-2.8-1.9 1.9-3.4 4.4-3.4 7.4 0 3.7 2.8 6.3 6.3 6.3z"/></svg>',
    '__ESCUDO__': f'<svg {S}><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6z"/><path d="M12 9v5M9.5 11.5h5"/></svg>',
    # Las pestañas de la app, en el móvil de la portada
    '__CAPSULA__': f'<svg {S}><rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="m9.5 9.5 5 5"/></svg>',
    '__GRAFICA__': f'<svg {S}><path d="M6 19v-6M12 19V6M18 19v-9"/></svg>',
    '__ESCANER__': f'<svg {S}><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M7.5 12h9"/></svg>',
    '__AJUSTES__': f'<svg {S}><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5"/></svg>',
}

css = ((HERE / 'src/base.css').read_text(encoding='utf-8') + '\n' + (HERE / 'src/propio.css').read_text(encoding='utf-8')).replace('__LOGO__', LOGO)
js = (HERE / 'src/landing.js').read_text(encoding='utf-8')
html = (HERE / 'src/landing.html').read_text(encoding='utf-8')
for k, v in ICONOS.items(): html = html.replace(k, v)
assert '__LOGO__' not in css

def marcado(img, cta):
    h = html.replace('__IMG__', img).replace('__CTA__', cta).replace('__ENTRAR__', ENTRAR)
    assert not re.findall(r'__[A-Z]+__', h), re.findall(r'__[A-Z]+__', h)
    return h

OUT.mkdir(parents=True, exist_ok=True)
(OUT / 'landing.css').write_text(css, encoding='utf-8')
(OUT / 'landing.js').write_text(js, encoding='utf-8')
for n in ('objetivos', 'rutina', 'anadir', 'escaner', 'progreso'):
    assert (OUT / 'img' / f'trk-{n}.webp').exists(), f'falta img/trk-{n}.webp'
for f in ('inter-latin-400-normal', 'inter-latin-600-normal', 'inter-latin-700-normal', 'oswald-latin-500-normal', 'oswald-latin-600-normal'):
    assert (OUT / 'fonts' / f'{f}.woff2').exists(), f'falta fonts/{f}.woff2'

# ───── La página de WordPress: enlaza estilos y guion, y lleva el marcado (sin sangrías, para que pese menos) ─────
compacto = '\n'.join(l.strip() for l in marcado(BASE + 'img/', CTA).split('\n') if l.strip())
wp = ('<!-- wp:html -->\n<link rel="preconnect" href="https://neo-tracker-dun.vercel.app" crossorigin>\n'
      '<link rel="preload" href="' + BASE + 'fonts/oswald-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>\n'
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
       '<meta name="robots" content="noindex, nofollow">\n<title>Supplement Tracker · Vista previa de la landing</title>\n<style>' + DIVI + '</style>\n</head>\n<body>\n'
       '<div id="page-container"><header id="main-header"></header><div id="et-main-area"><div id="main-content"><div class="container"><div id="content-area"><div id="left-area">'
       '<article class="et_pb_post"><h1 class="main_title">Supplement Tracker</h1><div class="entry-content">\n<link rel="stylesheet" href="landing.css">\n'
       + marcado('img/', CTA) + '<script src="landing.js" defer></script>\n</div></article></div></div></div></div><footer id="main-footer"></footer></div></div>\n</body>\n</html>\n')
(OUT / 'index.html').write_text(doc, encoding='utf-8')
print('landing.css', len(css), '· landing.js', len(js), '· wp.html', len(wp))
