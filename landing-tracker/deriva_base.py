import re
src = open('/home/claude/neo-tracker/landing-subconsciente/src/landing.css', encoding='utf-8').read()
FUERA = ['nrs-scene','nrs-sun','nrs-surface','nrs-paper','nrs-pt','nrs-cv','nrs-grab','nrs-dock','nrs-now','nrs-hint','nrs-rep',
         'nrs-nota','nrs-lista','nrs-tarde','nrs-estrellas','nrs-luna','nrs-mesa','nrs-dia','nrs-noche']
def partes(css):
    """Divide en bloques de nivel superior: comentarios, reglas y @media (con sus reglas dentro)."""
    out, i, n = [], 0, len(css)
    while i < n:
        if css.startswith('/*', i):
            j = css.index('*/', i) + 2; out.append(('c', css[i:j])); i = j; continue
        if css[i].isspace(): i += 1; continue
        j = css.index('{', i); pre = css[i:j]; d = 0; k = j
        while True:
            if css[k] == '{': d += 1
            elif css[k] == '}':
                d -= 1
                if d == 0: break
            k += 1
        out.append(('r', pre.strip(), css[j+1:k])); i = k + 1
    return out
def malo(sel): return any(re.search(r'(?<![\w-])' + re.escape(c) + r'(?![\w-])', sel) for c in FUERA)
res = []
for p in partes(src):
    if p[0] == 'c': continue
    pre, body = p[1], p[2]
    if pre.startswith('@media') or pre.startswith('@supports'):
        dentro = [q for q in partes(body) if q[0] == 'r' and not malo(q[1])]
        if dentro: res.append(pre + '{\n' + '\n'.join('  ' + q[1] + '{' + q[2].strip() + '}' for q in dentro) + '\n}')
    elif pre.startswith('@'):
        res.append(pre + '{' + body + '}')
    else:
        sels = [s for s in pre.split(',') if not malo(s)]
        if sels: res.append(','.join(s.strip() for s in sels) + '{' + body.strip() + '}')
css = '\n'.join(res).replace('#nrsub', '#nrtrk').replace('nrs-', 'nrt-').replace('--f-h:\'Caveat\',\'Bradley Hand\',\'Segoe Print\',cursive;', '')
open('src/base.css', 'w', encoding='utf-8').write(css)
print(len(src), '→', len(css), 'bytes;', css.count('{'), 'llaves')
