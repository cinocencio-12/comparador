#!/usr/bin/env python3
"""Árbol de categorías con flechas y dependencias: docs/ARBOL.md (texto) y docs/arbol.html (plegable, para el móvil).
Sale de la propia app (TAXONOMY, DETAILS y REQ), así que siempre cuadra con ella. Uso: python3 tools/arbol_doc.py"""
import asyncio, html, os, re, subprocess, sys, time
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(R, 'tests'))
import run as T
from playwright.async_api import async_playwright

JS = """()=>{const viejas=new Set(Object.keys(CAT_SPLIT).map(norm));const extra={Airsoft:[...X_IDX.keys()].filter(k=>!viejas.has(k)&&!Object.keys(TAXONOMY).some(c=>norm(c)===k)&&!['replicas','subfusiles','rifles de francotirador'].includes(k))};
  const real={};Object.keys(DETAILS).forEach(k=>k.split(';').forEach(c=>real[norm(c)]=c));
  const val=f=>f.bool?['Sí','No']:f.opts?f.opts.map(o=>o.o):f.calc==='magprop'?fiOpts(f):f.num?[(f.cuts&&f.cuts.length?f.cuts.map(n=>fmtNum(n,Number.isInteger(n)?0:1).replace('.','')).join(' · ')+(f.unit?' '+f.unit:''):'número'+(f.unit?' en '+f.unit:''))]:['texto libre'];
  const flds=(c,s,only)=>{const fs=detailsFor(c,s),rq=reqFor(c,s);const key=l=>rq.find(r=>r.alts.some(a=>a.label===l));const have=new Set(fs.map(f=>f.label));
    const all=[...fs,...rq.flatMap(r=>r.alts).filter(f=>!have.has(f.label))].filter((f,i,a)=>a.findIndex(g=>g.label===f.label)===i);
    const deps={};rq.forEach(r=>{if(r.cond){(deps[r.cond.label]=deps[r.cond.label]||[]).push({si:r.cond.vals,f:r.alts.map(a=>a.label)});}});
    return all.map(f=>{const r=key(f.label);return {l:f.label,v:val(f),req:!!r,alt:!!(r&&r.alts.length>1),cond:!!(r&&r.cond),deps:deps[f.label]||[]};});};
  return DEPTS.map(([e,d,cs])=>({e,d,up:DEPT_UP[d]||'',also:Object.keys(DEPT_ALSO).filter(c=>DEPT_ALSO[c]===d).map(c=>[c,DEPT_OF.get(c)]),cats:[...cs,...(extra[d]||[]).map(k=>real[k])].map(c=>{const base=flds(c,'');const bl=new Set(base.map(f=>JSON.stringify(f)));
    return {c,tuya:!TAXONOMY[c],base,subs:(TAXONOMY[c]||[]).map(s=>({s,f:flds(c,s).filter(f=>!bl.has(JSON.stringify(f)))}))};})}));}"""


async def datos():
    p0 = T.libre(); srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(p0), '--bind', '127.0.0.1'], cwd=R, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.8)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path=T.CHROME, args=['--no-sandbox']); a = T.App(await (await b.new_context()).new_page(), f'http://127.0.0.1:{p0}')
            await a.abrir(); d = await a.pg.evaluate(JS); await b.close(); return d
    finally:
        srv.terminate()


MODA = {'Ropa', 'Calzado', 'Complementos'}
star = lambda f: '' if not f['req'] or f['cond'] else ' ★ (basta una)' if f.get('alt') else ' ★'


def deps_txt(f, idx, ind, seen=()):
    out = []
    for d in f['deps']:
        for l in d['f']:
            out.append(f"{ind}└─ si es {' / '.join(d['si'])} ──► {l} ★")
            g = idx.get(l)
            if g and l not in seen: out += deps_txt(g, idx, ind + '     ', (*seen, l))
    return out


def md_fields(fs, idx, ind):
    out = []
    for f in fs:
        if f['cond']: continue  # sale colgando del dato del que depende
        out.append(f"{ind}├─► {f['l']}{star(f)}"); out += deps_txt(f, idx, ind + '│    ')
    return out


def hfield(f, idx, seen=()):
    d = ''.join(f'<li class="dep"><i>si es {html.escape(" / ".join(x["si"]))}</i> <b class="ar">→</b> ' + ', '.join(sub(l, idx, (*seen, f['l'])) for l in x['f']) + '</li>' for x in f['deps'])
    v = f'<div class="v">{html.escape(" · ".join(f["v"]))}</div>'
    return f'<li><details{" open" if d and not seen else ""}><summary>{html.escape(f["l"])}{" <b class=st>★</b>" + (" <span class=n>(basta una)</span>" if f.get("alt") else "") if f["req"] else ""}</summary>{v}{"<ul>" + d + "</ul>" if d else ""}</details></li>'


def sub(l, idx, seen):
    f = idx.get(l)
    if not f or l in seen: return f'<b>{html.escape(l)}</b> <b class=st>★</b>'
    return '<ul>' + hfield(f, idx, seen) + '</ul>'


CSS = """:root{color-scheme:light dark;--bg:#f6f4fb;--sf:#fff;--fg:#1d1830;--mu:#6b6480;--ln:#d9d2ea;--ac:#6d3fd6;--wa:#b45309}
@media(prefers-color-scheme:dark){:root{--bg:#120e1f;--sf:#1c1630;--fg:#f1eefb;--mu:#a79fc2;--ln:#3a3157;--ac:#b79bff;--wa:#fbbf24}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.45 system-ui,sans-serif;padding:16px;max-width:860px;margin:auto}
h1{font-size:1.4rem;margin:0 0 4px}p{color:var(--mu);margin:4px 0 12px}.top{position:sticky;top:0;background:var(--bg);padding:8px 0;z-index:2;display:flex;gap:8px;flex-wrap:wrap}
input{flex:1 1 200px;font:inherit;padding:10px 14px;border-radius:12px;border:1px solid var(--ln);background:var(--sf);color:var(--fg)}button{font:600 .9rem system-ui;padding:10px 14px;border-radius:12px;border:1px solid var(--ln);background:var(--sf);color:var(--fg)}
ul{list-style:none;margin:0;padding:0 0 0 14px;border-left:2px solid var(--ln)}li{position:relative;padding:3px 0 3px 12px}li:before{content:"→";position:absolute;left:-8px;color:var(--ac);background:var(--bg);font-weight:700;line-height:1.4}
summary{cursor:pointer;padding:5px 0;overflow-wrap:anywhere}.dept>summary{font-weight:800;font-size:1.12rem}.cat>summary{font-weight:700}.v{color:var(--mu);font-size:.88rem;padding:0 0 4px 18px;overflow-wrap:anywhere}
.st{color:var(--wa)}.ar{color:var(--ac)}.dep{color:var(--fg)}.dep i{color:var(--wa);font-style:normal;font-weight:600}.n{color:var(--mu);font-weight:500;font-size:.85rem}.gr{color:var(--mu);font-size:.85rem;font-weight:700}[hidden]{display:none!important}"""
JSX = """const q=document.querySelector('input'),nz=s=>s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');
q.oninput=()=>{const t=nz(q.value.trim());document.querySelectorAll('.dept').forEach(d=>{let any=false;d.querySelectorAll('.cat').forEach(c=>{const h=!t||nz(c.textContent).includes(t);c.parentElement.hidden=!h;any=any||h;const own=t&&h&&!nz(c.querySelector('summary').textContent).includes(t);c.open=!!own;c.querySelectorAll('.sub').forEach(s=>s.open=!!own&&nz(s.textContent).includes(t));});d.hidden=!any;d.open=!!t&&any;});};
document.querySelector('#x').onclick=e=>{const o=e.target.dataset.o!=='1';e.target.dataset.o=o?'1':'';e.target.textContent=o?'Plegar':'Abrir categorías';document.querySelectorAll('.dept').forEach(d=>d.open=o);};"""


def main():
    D = asyncio.run(datos()); nc = sum(len(d['cats']) for d in D); ns = sum(len(c['subs']) for d in D for c in d['cats'])
    m = [f'# Árbol de categorías del Comparador\n\n{len(D)} departamentos · {nc} categorías · {ns} subcategorías. Generado con `python3 tools/arbol_doc.py`: no se edita a mano. Versión plegable con los valores: `docs/arbol.html`.\n\n`├─►` cuelga de · `★` dato imprescindible · `si es X ──► Y` Y solo se pide cuando el dato de arriba vale X. Todas filtran además por marca, color, talla, material, «Aplica a» y etiquetas.\n']
    h = []
    for d in D:
        m.append(f"\n## {(d['up'] + ' › ') if d['up'] else ''}{d['e']} {d['d']}\n\n```text"); hc = []
        for c in d['cats']:
            base = c['base'] + ([{'l': x, 'v': ['la que tenga'], 'req': False, 'cond': False, 'deps': []} for x in ('Talla', 'Color')] if c['c'] in MODA else [])
            idx = {f['l']: f for f in base}
            m.append(f"{c['c']}{' (la usas tú; fuera de la lista general)' if c['tuya'] else ''}")
            if base: m.append('│  [en todas]'); m += md_fields(base, idx, '│   ')
            hs = ''
            if base: hs += '<li><details class="sub"><summary class="gr">En todas sus subcategorías</summary><ul>' + ''.join(hfield(f, idx) for f in base if not f['cond']) + '</ul></details></li>'
            for s in c['subs']:
                ix = {**idx, **{f['l']: f for f in s['f']}}; m.append(f"├─► {s['s']}"); m += md_fields(s['f'], ix, '│   ')
                hs += f'<li><details class="sub"><summary>{html.escape(s["s"])}</summary><ul>' + ''.join(hfield(f, ix) for f in s['f'] if not f['cond']) + '</ul></details></li>' if s['f'] else f'<li>{html.escape(s["s"])}</li>'
            m.append('')
            hc.append(f'<li><details class="cat"><summary>{html.escape(c["c"])} <span class="n">{len(c["subs"]) or ""}{" · la usas tú" if c["tuya"] else ""}</span></summary><ul>{hs}</ul></details></li>')
        for c, en in d['also']:
            m.append(f'{c}  (enlazada: está en {en})'); hc.append(f'<li>{html.escape(c)} <span class="n">enlazada · está en {html.escape(en)}</span></li>')
        m.append('```')
        h.append((d['up'], d['d'], f'<details class="dept"><summary>{d["e"]} {html.escape(d["d"])} <span class="n">{len(d["cats"])} categorías</span></summary><ul>{"".join(hc)}@@{d["d"]}@@</ul></details>'))
    kids = {}
    for up, n, t in h: kids.setdefault(up, []).append((n, t))
    def arma(up): return ''.join(re.sub('@@.*?@@', lambda _: ''.join(f'<li>{x}</li>' for x in [arma(n)] if x), t) for n, t in kids.get(up, []))
    h = [arma('')]
    open(os.path.join(R, 'docs/ARBOL.md'), 'w', encoding='utf-8').write('\n'.join(m) + '\n')
    open(os.path.join(R, 'docs/arbol.html'), 'w', encoding='utf-8').write(f'<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Árbol de categorías</title><style>{CSS}</style></head><body><h1>Árbol de categorías</h1><p>{nc} categorías y {ns} subcategorías. Toca para abrir cada rama. <b class="st">★</b> imprescindible · <b class="ar">→</b> depende de.</p><div class="top"><input type="search" placeholder="Buscar: blowback, montura, hierros…" aria-label="Buscar"><button id="x" type="button">Abrir categorías</button></div>{"".join(h)}<script>{JSX}</script></body></html>')
    print(len(D), nc, ns)


main()
