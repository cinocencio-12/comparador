#!/usr/bin/env python3
"""Copia la enciclopedia del Garden Planner (garden.12segundos.es) en data/plantas.json.

Uso:  python3 tools/gp_sync.py
Lee el archivo de datos público de la web (assets/data-crops-*.js), sin ejecutarlo: convierte el literal JS a JSON,
se queda con los campos de la ficha de planta (traducidos al español como en la app) y lo guarda compacto.
La app lo carga solo cuando hace falta (Huerto) para buscar y rellenar fichas.
"""
import json, os, re, sys, urllib.request

BASE = 'https://garden.12segundos.es/'
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEST = os.path.join(RAIZ, 'data', 'plantas.json')


def baja(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'comparador-sync'}), timeout=120) as r:
        return r.read().decode('utf-8')


def js_a_json(s):
    """Literal JS (claves sin comillas, !0/!1, .5, comillas simples) → texto JSON. No ejecuta nada."""
    out, i, n = [], 0, len(s)
    while i < n:
        c = s[i]
        if c in '"\'':
            q, j, buf = c, i + 1, []
            while s[j] != q:
                if s[j] == '\\':
                    nx = s[j + 1]
                    buf.append("'" if nx == "'" else '\\' + nx); j += 2; continue
                buf.append('\\"' if s[j] == '"' else s[j]); j += 1
            out.append('"' + ''.join(buf) + '"'); i = j + 1; continue
        if c == '!' and s[i + 1] in '01':
            out.append('true' if s[i + 1] == '0' else 'false'); i += 2; continue
        if c == '.' and s[i + 1].isdigit() and not (out and out[-1][-1:].isdigit()):
            out.append('0.'); i += 1; continue
        m = re.match(r'[A-Za-z_$][\w$]*', s[i:i + 80])
        if m:
            w = m.group(0); k = i + len(w)
            if s[k:k + 1] == ':' and out and out[-1].rstrip()[-1:] in '{,':
                out.append('"' + w + '"')
            elif w == 'void' and s[k:k + 2] == ' 0':
                out.append('null'); k += 2
            else:
                out.append(w)
            i = k; continue
        out.append(c); i += 1
    return ''.join(out)


AGUA = {'low': 'Poco', 'medium': 'Medio', 'high': 'Mucho'}
SOL = {'direct': 'Sol directo', 'full': 'Sol directo', 'partial': 'Semisombra', 'shade': 'Sombra'}
CICLO = {'annual': 'Anual', 'biennial': 'Bienal', 'perennial': 'Vivaz (perenne)'}
HOJA = {'evergreen': 'Perenne', 'deciduous': 'Caduco'}
PORTE = {'bushy': 'Arbustivo', 'upright': 'Erguido', 'trailing': 'Rastrero', 'climbing': 'Trepador'}
DIFIC = {'easy': 'Fácil', 'medium': 'Media', 'hard': 'Difícil'}
NIVEL = {'low': 'Bajo', 'medium': 'Medio', 'high': 'Alto'}
POLI = {'autogamous': 'Autógama', 'entomophilous': 'Por insectos', 'anemophilous': 'Por el viento'}
MES = {'ene': 'Ene', 'jan': 'Ene', 'feb': 'Feb', 'mar': 'Mar', 'abr': 'Abr', 'apr': 'Abr', 'may': 'May', 'jun': 'Jun', 'jul': 'Jul',
       'ago': 'Ago', 'aug': 'Ago', 'sep': 'Sep', 'oct': 'Oct', 'nov': 'Nov', 'dic': 'Dic', 'dec': 'Dic'}
ORDEN = list(dict.fromkeys(MES.values()))


def lista(v, sep=', '):
    return sep.join(str(x).strip() for x in (v if isinstance(v, list) else [v] if v not in (None, '') else []) if str(x).strip())


def rango(r, u=''):
    if not isinstance(r, dict) or r.get('min') is None: return ''
    a, b = r.get('min'), r.get('max')
    f = lambda x: str(x).replace('.', ',')
    return (f'{f(a)}–{f(b)}' if b is not None and b != a else f(a)) + u


def ficha(o):
    meses = lambda t: ', '.join(sorted({MES.get(str(m).lower()[:3], m) for x in o.get('methods') or [] if x.get('type') == t for m in x.get('months') or []},
                                      key=lambda m: ORDEN.index(m) if m in ORDEN else 99))
    num = lambda v: ((str(int(v)) if float(v).is_integer() else str(round(v, 1)).replace('.', ',')) if isinstance(v, (int, float)) and not isinstance(v, bool) and v > 0 else '')
    hel = o.get('frostResistant')
    r = {
        'plSci': o.get('scientificName') or o.get('botanicalName') or '', 'plFamily': o.get('family') or '',
        'plSpace': num(o.get('plantingSpaceCm')), 'plWater': AGUA.get(o.get('water'), ''), 'plSun': SOL.get(o.get('sun'), ''),
        'plSow': meses('seed'), 'plTrans': meses('transplant'),
        'plFriends': lista(o.get('companions')), 'plFoes': lista(o.get('antagonists')),
        'plCycle': CICLO.get(o.get('lifecycle'), ''), 'plLeaf': HOJA.get(o.get('foliage'), ''), 'plFlower': lista(o.get('flowerColor')),
        'plHabit': PORTE.get(o.get('habit'), ''), 'plUsda': rango(o.get('usdaZones')),
        'plExotic': {True: 'Sí', False: 'No'}.get(o.get('exotic'), ''),
        'plSpecial': lista(o.get('specialTreatment'), '; '), 'plCare': lista(o.get('care'), '; '), 'plTips': lista(o.get('tips'), '; '),
        'plDiff': DIFIC.get(o.get('cultivationDifficulty'), ''), 'plMaint': NIVEL.get(o.get('maintenanceLevel'), ''),
        'plEnv': o.get('recommendedEnvironment') or '', 'plSoil': o.get('idealSoil') or '', 'plPh': rango(o.get('phRange')),
        'plTemp': rango(o.get('optimalTempRange'), ' °C'), 'plMinTemp': (num(o.get('minTemp')) + ' °C') if num(o.get('minTemp')) else '',
        'plFrost': {True: 'Sí', False: 'No'}.get(hel, ''), 'plDepth': num(o.get('seedDepthCm')), 'plHeight': num(o.get('heightCm')),
        'plWaterL': num(o.get('waterLitersPerM2PerWeek')), 'plUse': o.get('utility') or '', 'plPolli': POLI.get(o.get('pollinationDetail'), ''),
        'plPests': lista(o.get('pests')), 'plDiseases': lista(o.get('diseases')), 'plHarvest': o.get('harvestNote') or '',
        'plDesc': (o.get('description') or '').strip(), 'plGpId': o.get('id'),
    }
    r = {k: v for k, v in r.items() if v}
    r['n'] = (o.get('name') or '').strip()
    if str(o.get('photoUrl') or '').startswith('/fotos/'):
        r['img'] = o['photoUrl']
    return r


def main():
    html = baja(BASE)
    m = re.search(r'/assets/(data-crops-[\w-]+\.js)', html)
    if not m:
        sys.exit('No encuentro el archivo de la enciclopedia en la web.')
    js = baja(BASE + 'assets/' + m.group(1))
    a, b = js.index('['), js.rindex(']')
    crops = json.loads(js_a_json(js[a:b + 1]))
    out = [ficha(o) for o in crops if o.get('id') and o.get('name')]
    os.makedirs(os.path.dirname(DEST), exist_ok=True)
    with open(DEST, 'w', encoding='utf-8') as f:
        json.dump({'from': BASE, 'file': m.group(1), 'plants': out}, f, ensure_ascii=False, separators=(',', ':'))
    print(f'{len(out)} plantas → data/plantas.json ({os.path.getsize(DEST)//1024} KB)')


if __name__ == '__main__':
    main()
