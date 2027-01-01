#!/usr/bin/env python3
"""Pruebas automáticas del Comparador.

Uso:  python3 tests/run.py            (todas)
      python3 tests/run.py ficha foto (solo esas)

Arranca un servidor local, carga la app en Chrome sin pantalla con datos de prueba
(tests/datos.json, nunca datos reales) y comprueba que cada parte sigue funcionando.
Las capturas quedan en tests/capturas/ (no se suben al repositorio).
"""
import asyncio, json, os, socket, subprocess, sys, time
from playwright.async_api import async_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAPT = os.path.join(RAIZ, 'tests', 'capturas')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
DATOS = json.load(open(os.path.join(RAIZ, 'tests', 'datos.json'), encoding='utf-8'))

EXTRA = [  # casos concretos que han dado guerra
    {"id": "x1", "product": "VFC Saab Carl Gustaf M3", "variant": "Versión Estándar", "brand": "VFC", "store": "iGUN Airsoft", "url": "https://igun.es/cg", "price": 407.18, "shipping": 0, "discount": 0, "discountType": "eur", "category": "Lanzacohetes", "status": "pending", "createdAt": "2026-10-01T00:00:00Z", "images": []},
    {"id": "x2", "product": "Carl Gustaf M3 lanzagranadas de gas", "brand": "VFC", "store": "Quimera", "url": "https://quimera.es/cg", "price": 449, "shipping": 5, "discount": 0, "discountType": "eur", "category": "Réplicas", "status": "pending", "createdAt": "2026-11-16T00:00:00Z", "images": []},
    {"id": "f1", "product": "Acetech Quark R", "store": "Rangertienda", "url": "https://r.es/q", "price": 33, "shipping": 4.95, "discount": 0, "discountType": "eur", "category": "Pistolas", "status": "pending", "group": "Quark R Ranger", "images": [], "history": [{"at": "2026-10-01T10:00:00Z", "price": 35, "total": 39.95}], "checkedAt": "2026-10-01T10:00:00Z"},
    {"id": "f2", "product": "Acetech Quark R", "store": "Rangertienda", "url": "https://r.es/q2", "price": 34, "shipping": 4.95, "discount": 0, "discountType": "eur", "category": "Pistolas", "status": "pending", "group": "Quark R Ranger", "images": []},
    {"id": "rot", "product": "Foto rota de prueba", "store": "Tienda", "url": "https://t.es/r", "price": 10, "shipping": 0, "discount": 0, "discountType": "eur", "category": "Lanzacohetes", "status": "pending", "images": ["http://127.0.0.1:1/no-existe.jpg"]},
    {"id": "blk", "product": "M3 Harris Bipode", "store": "VSGun", "url": "https://vsgun.es/b", "price": 30, "shipping": 5, "discount": 0, "discountType": "eur", "category": "Accesorios", "status": "pending", "images": [], "checkErr": "blocked"},
    {"id": "cd1", "product": "Speedloader Dan Wesson", "store": "Adeportes", "url": "https://a.es/s", "price": 12, "shipping": 4, "discount": 0, "discountType": "eur", "category": "Cargadores", "status": "pending", "group": "Speedloader Dan Wesson", "images": []},
    {"id": "cd2", "product": "Speedloader Dan Wesson 715", "store": "Tienda B", "url": "https://b.es/s", "price": 11, "shipping": 4, "discount": 0, "discountType": "eur", "category": "Accesorios", "status": "pending", "group": "Speedloader Dan Wesson", "images": []},
]


def libre():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p


class App:
    def __init__(self, pg, base):
        self.pg, self.base, self.errores = pg, base, []
        pg.on('pageerror', lambda e: self.errores.append(str(e)))
        pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))

    async def abrir(self, tema='dark', extra=()):
        pg = self.pg
        await pg.goto(self.base + '/index.html'); await pg.wait_for_timeout(600)
        await pg.evaluate("""async(items)=>{await new Promise(res=>{const r=indexedDB.open('comparador',1);r.onsuccess=()=>{const t=r.result.transaction('items','readwrite');t.objectStore('items').clear();items.forEach(i=>t.objectStore('items').put(i));t.oncomplete=res;};});}""", DATOS + list(extra))
        await pg.evaluate(f"localStorage.clear();localStorage.setItem('pref_theme','{tema}');localStorage.setItem('seed_shopsgolf1','pruebas');localStorage.setItem('noSec','1')")
        await pg.reload(); await pg.wait_for_timeout(1500)
        await pg.evaluate("for(const id of ['settings','authBar','status']){const e=document.getElementById(id);if(e)e.hidden=true;}")

    async def item(self, id):
        return await self.pg.evaluate("""id=>new Promise(res=>{const r=indexedDB.open('comparador',1);r.onsuccess=()=>{const q=r.result.transaction('items').objectStore('items').get(id);q.onsuccess=()=>res(q.result||null)}})""", id)

    async def n(self, sel):
        return await self.pg.evaluate("s=>document.querySelectorAll(s).length", sel)

    async def foto(self, nombre, completa=False):
        os.makedirs(CAPT, exist_ok=True)
        await self.pg.screenshot(path=os.path.join(CAPT, nombre + '.png'), full_page=completa)


def comprobar(cond, msg):
    if not cond:
        raise AssertionError(msg)


# ---------------- pruebas ----------------
async def p_inicio(a):
    for tema in ('dark', 'light'):
        await a.abrir(tema)
        comprobar(await a.n('.hbanner') == 1, 'falta el banner de Inicio')
        comprobar(await a.n('.kpi') == 4, 'faltan las cifras de Inicio')
        comprobar(await a.n('.hmod .cattile.sq') >= 5, 'faltan categorías en mosaico')
        await a.foto('inicio-' + tema, True)


async def p_categoria(a):
    await a.abrir()
    await a.pg.click('.hmod .cattile[data-cat=Munición]'); await a.pg.wait_for_timeout(300)
    comprobar(await a.n('.catback.hero') == 1, 'falta la cabecera de categoría')
    comprobar(await a.n('[data-fac=Trazadora]') == 1, 'falta el filtro Trazadora')
    await a.pg.click('[data-fac=Trazadora]'); await a.pg.wait_for_timeout(200)
    comprobar(await a.n('[data-open]') == 3, 'el filtro Trazadora no filtra bien')
    ups = await a.pg.evaluate("[...document.querySelectorAll('.upr')].map(x=>x.textContent)")
    comprobar('5,00 €/1000' in ups, f'precio por unidad incorrecto: {ups}')
    await a.foto('categoria')
    await a.pg.click('[data-nav=home]'); await a.pg.wait_for_timeout(300); await a.pg.click('.hmod .cattile[data-cat=Golf]'); await a.pg.wait_for_timeout(300)
    await a.pg.click('[data-upsort]'); await a.pg.wait_for_timeout(200)
    ups = await a.pg.evaluate("[...document.querySelectorAll('.upr')].map(x=>x.textContent)")
    comprobar(ups[:2] == ['0,05 €/ud', '0,13 €/ud'], f'orden por €/ud incorrecto: {ups}')


async def p_ficha(a):
    await a.abrir(extra=EXTRA)
    await a.pg.click('[data-nav=explore]'); await a.pg.wait_for_timeout(200)
    await a.pg.click('.cattile[data-cat=Pistolas]'); await a.pg.wait_for_timeout(300)
    await a.pg.evaluate("[...document.querySelectorAll('[data-open]')].find(x=>x.querySelector('img')).click()"); await a.pg.wait_for_timeout(400)
    comprobar(await a.n('.ptabs [data-ptab]') == 5, 'faltan las pestañas de la ficha (Comparativa, Histórico, Detalles, Compras, Mi ficha)')
    await a.pg.click('[data-ptab=hist]'); await a.pg.wait_for_timeout(150)
    vis = await a.pg.evaluate("[...document.querySelectorAll('.ptab')].map(p=>!p.hidden)")
    comprobar(vis == [False, True, False, False, False], 'las pestañas no cambian')
    # foto principal desde el visor
    await a.pg.click('.pgal [data-lb]', button='right'); await a.pg.wait_for_timeout(300)
    comprobar(not await a.pg.evaluate("document.getElementById('lb').hidden"), 'mantener pulsada la foto no abre el visor')
    await a.pg.click('#lbClose')
    # atrás: editor -> ficha -> lista, sin salir de la app
    await a.pg.click('#view [data-act=edit]'); await a.pg.wait_for_timeout(400)
    comprobar(await a.pg.evaluate("!document.getElementById('form').hidden"), 'Editar no abre el editor')
    await a.pg.go_back(); await a.pg.wait_for_timeout(300)
    comprobar(await a.pg.evaluate("document.getElementById('form').hidden"), 'atrás no cierra el editor')
    comprobar(await a.n('#pfBack') == 1, 'atrás desde el editor no vuelve a la ficha')
    await a.pg.go_back(); await a.pg.wait_for_timeout(300)
    comprobar(await a.n('#pfBack') == 0, 'atrás no cierra la ficha')
    comprobar(a.pg.url.startswith(a.base), 'atrás ha salido de la app')


async def p_fusion(a):
    await a.abrir(extra=EXTRA)
    await a.pg.click('[data-nav=explore]'); await a.pg.click('.cattile[data-cat=Pistolas]'); await a.pg.wait_for_timeout(300)
    await a.pg.evaluate("[...document.querySelectorAll('[data-open]')].find(x=>/Ranger/.test(x.textContent)).click()"); await a.pg.wait_for_timeout(300)
    comprobar(await a.n('[data-fuse]') == 1, 'no avisa de dos ofertas de la misma tienda')
    await a.pg.click('[data-fuse]'); await a.pg.wait_for_timeout(600)
    f1, f2 = await a.item('f1'), await a.item('f2')
    queda, otra = (f1, f2) if f1['status'] == 'pending' else (f2, f1)
    comprobar(otra['status'] == 'discarded' and otra.get('mergedInto') == queda['id'], 'la fusión no deja la otra en Descartados')
    comprobar(len(queda.get('history') or []) >= 1, 'la fusión pierde el historial')


async def p_vincular(a):
    await a.abrir(extra=EXTRA)
    await a.pg.click('[data-nav=explore]'); await a.pg.click('.cattile[data-cat=Réplicas]'); await a.pg.wait_for_timeout(300)
    await a.pg.click('[data-open]'); await a.pg.wait_for_timeout(400)
    comprobar(await a.n('.sugbox') == 1, 'no sugiere vincular el Carl Gustaf')
    await a.pg.click('.sugbox [data-dupa]'); await a.pg.wait_for_timeout(300); await a.pg.click('#lkGo'); await a.pg.wait_for_timeout(500)
    x2 = await a.item('x2')
    comprobar(x2['category'] == 'Lanzacohetes', 'al vincular no toma la categoría del más antiguo')


async def p_foto(a):
    await a.abrir(extra=EXTRA)
    await a.pg.click('[data-nav=explore]'); await a.pg.click('.cattile[data-cat=Lanzacohetes]'); await a.pg.wait_for_timeout(300)
    await a.pg.evaluate("[...document.querySelectorAll('[data-open]')].find(x=>/rota/.test(x.textContent)).click()"); await a.pg.wait_for_timeout(1500)
    comprobar(await a.n('.badbox [data-rmbad]') == 1, 'no avisa de la foto rota')
    await a.pg.click('[data-rmbad]'); await a.pg.wait_for_timeout(400)
    comprobar((await a.item('rot'))['images'] == [], 'no quita la foto rota')


async def p_revision(a):
    await a.abrir(extra=EXTRA)
    await a.pg.click('[data-nav=review]'); await a.pg.wait_for_timeout(400)
    comprobar(await a.n('.rvcard') >= 5, 'faltan secciones en Revisión')
    comprobar(await a.pg.evaluate("document.getElementById('navRevN').hidden"), 'tras visitar Revisión el globo no se vacía')
    # algo nuevo: el globo cuenta solo eso
    await a.pg.evaluate("localStorage.setItem('revSeen',JSON.stringify([]))"); await a.pg.click('[data-nav=home]'); await a.pg.wait_for_timeout(300)
    n = await a.pg.inner_text('#navRevN')
    comprobar(n == '+🥚' or n.isdigit(), f'globo raro: {n}')
    await a.foto('revision')
    await a.pg.click('[data-nav=review]'); await a.pg.wait_for_timeout(300)
    await a.pg.click('[data-rv=catdiff]'); await a.pg.wait_for_timeout(300)
    cds = await a.pg.evaluate("[...document.querySelectorAll('.rvrow')].filter(r=>/Speedloader/.test(r.textContent)).map(r=>r.querySelectorAll('.cdiff .cd').length)")
    comprobar(cds == [2], f'Categorías distintas no enseña las dos categorías: {cds}')
    await a.pg.evaluate("[...document.querySelectorAll('.rvrow')].find(r=>/Speedloader/.test(r.textContent)).querySelector('[data-setcat]').click()"); await a.pg.wait_for_timeout(500)
    comprobar((await a.item('cd1'))['category'] == (await a.item('cd2'))['category'], 'no unifica la categoría desde Revisión')
    await a.pg.click('#rvBack'); await a.pg.wait_for_timeout(200); await a.pg.click('[data-rv=err]'); await a.pg.wait_for_timeout(300)
    await a.pg.click('[data-clrerr=blk]'); await a.pg.wait_for_timeout(400)
    blk = await a.item('blk')
    comprobar(not blk.get('checkErr') and blk.get('noAuto') == '1', '«Los datos están bien» no quita el aviso')


async def p_listas(a):
    await a.abrir()
    await a.pg.click('[data-nav=lists]'); await a.pg.wait_for_timeout(300)
    comprobar(await a.n('.lcard') >= 3, 'faltan listas')
    await a.pg.click('[data-list=p] >> nth=0'); await a.pg.wait_for_timeout(300)
    comprobar(await a.n('.prog') >= 1, 'falta la barra de progreso de regalos')


async def p_paneles(a):
    await a.abrir(extra=EXTRA)
    import glob, re
    nombres = set()
    for f in glob.glob(os.path.join(RAIZ, 'js', '*.js')):
        for m in re.finditer(r'^  (?:const|let|var|async function|function)\s+([A-Za-z_$][\w$]*)', open(f, encoding='utf-8').read(), re.M):
            nombres.add(m.group(1))
    p2 = await a.pg.context.new_page(); await p2.goto('about:blank')
    choques = await p2.evaluate("ns=>ns.filter(n=>n in window)", sorted(nombres)); await p2.close()
    comprobar(not choques, 'nombres que pisan funciones del navegador: ' + ', '.join(choques))
    comprobar(await a.pg.evaluate("!document.getElementById('cloudTop').hidden"), 'falta la nube de sincronización')
    await a.pg.click('#cloudTop'); await a.pg.wait_for_timeout(200)
    comprobar(await a.pg.evaluate("!document.getElementById('settings').hidden"), 'la nube no abre Ajustes')
    await a.foto('nube-ajustes')
    await a.pg.click('#openSettings'); await a.pg.wait_for_timeout(100)
    await a.pg.click('[data-nav=add]'); await a.pg.wait_for_timeout(200)
    comprobar(await a.pg.evaluate("!document.getElementById('addSheet').hidden"), 'Añadir no se abre')
    await a.pg.click('#addLink'); await a.pg.wait_for_timeout(300)
    comprobar(await a.pg.evaluate("!document.getElementById('form').hidden"), 'el formulario nuevo no se abre')
    await a.pg.fill('#fProduct', 'Bolsa 4000 BBs'); await a.pg.fill('#fPrice', '20'); await a.pg.wait_for_timeout(100)
    comprobar('€/1000' in await a.pg.inner_text('#unitsHint'), 'el editor no calcula el precio por unidad')


async def p_html(a):
    from html.parser import HTMLParser
    class P(HTMLParser):
        def __init__(s): super().__init__(); s.st = []; s.mal = []
        def handle_starttag(s, t, at):
            if t in ('div', 'nav', 'details', 'form', 'section', 'header', 'main', 'label', 'select'): s.st.append((t, s.getpos()[0]))
        def handle_endtag(s, t):
            if t in ('div', 'nav', 'details', 'form', 'section', 'header', 'main', 'label', 'select'):
                if not s.st or s.st[-1][0] != t: s.mal.append(f'</{t}> en línea {s.getpos()[0]}')
                else: s.st.pop()
    pr = P(); pr.feed(open(os.path.join(RAIZ, 'index.html'), encoding='utf-8').read())
    comprobar(not pr.mal and not pr.st, 'index.html mal cerrado: ' + ', '.join(pr.mal[:3] + [f'<{t}> línea {l} sin cerrar' for t, l in pr.st[:3]]))


def _hist(precios, dias_atras):
    import datetime
    hoy = datetime.datetime(2026, 11, 16)
    return [{"at": (hoy - datetime.timedelta(days=d)).isoformat() + 'Z', "price": p, "total": p} for p, d in zip(precios, dias_atras)]


CONSEJOS = [
    {"id": "h1", "product": "Pistola en mínimo", "store": "Tienda A", "url": "https://a.es/h1", "price": 80, "shipping": 0, "discount": 0, "discountType": "eur", "category": "Pruebas", "status": "pending", "images": [], "history": _hist([100, 95, 90, 80], [60, 40, 20, 1])},
    {"id": "h2", "product": "Pistola cara ahora", "store": "Tienda A", "url": "https://a.es/h2", "price": 120, "shipping": 0, "discount": 0, "discountType": "eur", "category": "Pruebas", "status": "pending", "images": [], "history": _hist([100, 95, 110, 120], [60, 40, 20, 1])},
    {"id": "k1", "product": "Gafas de tiro", "store": "Cestashop", "url": "https://c.es/1", "price": 20, "shipping": 5, "freeFrom": 30, "discount": 0, "discountType": "eur", "category": "Pruebas", "status": "pending", "images": []},
    {"id": "k2", "product": "Cinta de tela", "store": "Cestashop", "url": "https://c.es/2", "price": 15, "shipping": 5, "freeFrom": 30, "discount": 0, "discountType": "eur", "category": "Pruebas", "status": "pending", "group": "Cinta de tela", "images": []},
    {"id": "k3", "product": "Cinta de tela", "store": "Otra tienda", "url": "https://o.es/2", "price": 14, "shipping": 4, "discount": 0, "discountType": "eur", "category": "Pruebas", "status": "pending", "group": "Cinta de tela", "images": []},
    {"id": "v1", "product": "Vainas reductoras", "brand": "iGUN", "store": "iGUN", "url": "https://i.es/v", "price": 25, "shipping": 0, "discount": 0, "discountType": "eur", "category": "Cargadores", "sub": "Vainas", "compat": "Chiappa Rhino 50DS 6 mm, Chiappa Rhino 60DS 6 mm", "status": "pending", "images": []},
    {"id": "r6", "product": "Chiappa Rhino 50DS 6mm CO2", "brand": "Chiappa", "store": "iGUN", "url": "https://i.es/r6", "price": 180, "shipping": 0, "discount": 0, "discountType": "eur", "category": "Revólveres", "status": "pending", "images": []},
    {"id": "r4", "product": "Chiappa Rhino 50DS 4,5 mm balines", "brand": "Chiappa", "store": "iGUN", "url": "https://i.es/r4", "price": 170, "shipping": 0, "discount": 0, "discountType": "eur", "category": "Revólveres", "status": "pending", "images": []},
]


async def p_consejos(a):
    await a.abrir(extra=CONSEJOS)
    tips = await a.pg.inner_text('#view'); await a.foto('inicio-cesta', True)
    comprobar('Cestashop' in tips and '8,00 €' in tips, 'la cesta óptima no propone juntar en Cestashop (ahorro 8 €)')
    await a.pg.click('[data-nav=explore]'); await a.pg.click('.cattile[data-cat=Pruebas]'); await a.pg.wait_for_timeout(300)
    txt = await a.pg.inner_text('#view')
    await a.foto('buen-momento', True)
    comprobar('Mínimo de 90 días' in txt, 'no marca el mínimo de 90 días')
    comprobar('Caro ahora' in txt, 'no avisa de que está caro ahora')


async def p_compatibles(a):
    await a.abrir(extra=CONSEJOS)
    await a.pg.click('[data-nav=explore]'); await a.pg.click('.cattile[data-cat=Cargadores]'); await a.pg.wait_for_timeout(300)
    await a.pg.evaluate("[...document.querySelectorAll('[data-open]')].find(x=>/Vainas/.test(x.textContent)).click()"); await a.pg.wait_for_timeout(400)
    sirve = await a.pg.evaluate("[...document.querySelectorAll('.cpt b')].map(b=>b.textContent)")
    await a.foto('vainas', True)
    comprobar(sirve == ['Chiappa Rhino 50DS 6mm CO2'], f'«Sirve para» debe ser solo el Rhino de 6 mm: {sirve}')
    await a.pg.click('.cpt'); await a.pg.wait_for_timeout(400)
    acc = await a.pg.evaluate("[...document.querySelectorAll('.cpt b')].map(b=>b.textContent)")
    comprobar(acc == ['Vainas reductoras'], f'el Rhino de 6 mm no enseña sus vainas: {acc}')


async def p_compartir(a):
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""()=>{const it={id:'nuevo',product:'Saab Carl Gustaf M3 VFC gas',brand:'VFC',store:'Gunfire',price:430,shipping:9,discount:0,discountType:'eur',category:'Lanzacohetes',status:'pending',images:[]};it.group=autoGroup(it);items.push(it);afterShare(it);}""")
    await a.pg.wait_for_timeout(400)
    comprobar(await a.n('#pfBack') == 1, 'tras compartir algo que ya tenías no abre su ficha')
    st = await a.pg.inner_text('#statusTxt')
    comprobar('Carl Gustaf' in st, f'no avisa de que ya lo tenías: {st}')


async def p_comprobar(a):
    await a.abrir(extra=EXTRA)
    # Claude simulado: tarda 2,5 s y devuelve un precio
    await a.pg.route('https://api.anthropic.com/**', lambda r: asyncio.ensure_future(asyncio.sleep(2.5)).add_done_callback(lambda _: asyncio.ensure_future(r.fulfill(status=200, content_type='application/json', body=json.dumps({"content": [{"type": "text", "text": json.dumps({"products": [{"product": "VFC Saab Carl Gustaf M3", "price": 399, "currency": "EUR", "availability": "En stock"}]})}], "usage": {"input_tokens": 1000, "output_tokens": 100}})))))
    await a.pg.evaluate("localStorage.setItem('apiKey','clave-de-prueba')")
    await a.pg.click('[data-nav=explore]'); await a.pg.click('.cattile[data-cat=Lanzacohetes]'); await a.pg.wait_for_timeout(300)
    await a.pg.evaluate("[...document.querySelectorAll('[data-open]')].find(x=>/Carl/.test(x.textContent)).click()"); await a.pg.wait_for_timeout(300)
    await a.pg.click('#pfCheck'); await a.pg.wait_for_timeout(1300)
    st = await a.pg.inner_text('#statusTxt'); vis = await a.pg.evaluate("!document.getElementById('status').hidden")
    comprobar(vis and 'iGUN' in st and ' s' in st, f'mientras comprueba no dice qué hace: {st}')
    await a.foto('comprobando')
    await a.pg.wait_for_timeout(2500)
    st = await a.pg.inner_text('#statusTxt')
    comprobar('399' in st, f'al acabar no dice el resultado: {st}')
    # Botón aparte de stock: solo toca la disponibilidad, no el precio ni el histórico
    comprobar(await a.n('#pfStockChk') == 1, 'falta el botón «Comprobar stock» en la ficha')
    antes = await a.pg.evaluate("(()=>{const it=items.find(i=>/Carl/.test(i.product)&&i.url);it.availability='Agotado';it.price=777;return (it.history||[]).length})()")
    await a.pg.click('#pfStockChk'); await a.pg.wait_for_timeout(150)
    comprobar('Ya se comprobó hace' in await a.pg.inner_text('#statusTxt'), 'no avisa de que se comprobó hace menos de 24 h')
    await a.pg.click('#pfStockChk'); await a.pg.wait_for_timeout(3200)
    st = await a.pg.inner_text('#statusTxt')
    r = await a.pg.evaluate("(()=>{const it=items.find(i=>/Carl/.test(i.product)&&i.url);return [it.price,(it.history||[]).length,it.availability]})()")
    comprobar(r[0] == 777 and r[1] == antes and r[2] == 'En stock', f'«Comprobar stock» ha tocado el precio o el histórico: {r}')
    comprobar('stock' in st.lower() and 'vuelve a haber' in st, f'«Comprobar stock» no dice el resultado: {st}')


async def p_iva_y_tienda(a):
    await a.abrir(extra=EXTRA)
    # IVA no incluido: tienda de la UE suma el 21 %; fuera de la UE no se duplica (ya va en importación)
    r = await a.pg.evaluate("""()=>[calc({price:100,shipping:10,vatExcl:true,country:'DE'}).total,calc({price:100,shipping:10,country:'DE'}).total,
        calc({price:100,shipping:10,vatExcl:true,country:'US'}).total===calc({price:100,shipping:10,country:'US'}).total]""")
    comprobar(abs(r[0]-133.1) < 0.01 and abs(r[1]-110) < 0.01 and r[2], f'IVA no incluido mal calculado: {r}')
    # Rellenar con lo de esta tienda: copia portes, envío gratis y cupón de otro artículo de la misma tienda
    await a.pg.evaluate("""()=>{items.push({id:'t1',product:'Bolas 0,25',store:'TiendaPrueba',price:10,shipping:4.95,freeFrom:60,code:'HOLA10',vatExcl:true,status:'pending',images:[],checkedAt:new Date().toISOString()});}""")
    await a.pg.click('[data-nav=add]'); await a.pg.wait_for_timeout(200); await a.pg.click('#addLink'); await a.pg.wait_for_timeout(300)
    await a.pg.evaluate("document.getElementById('form').querySelectorAll('details').forEach(d=>d.open=true)")
    await a.pg.fill('#fStore', 'TiendaPrueba'); await a.pg.click('#shopCopy'); await a.pg.wait_for_timeout(200)
    v = await a.pg.evaluate("['fShip','fFree','fCode'].map(i=>document.getElementById(i).value).concat(document.getElementById('fVatExcl').checked)")
    comprobar(v[0] == '4,95' and v[1].startswith('60') and v[2] == 'HOLA10' and v[3] is True, f'«Rellenar con lo de esta tienda» no copia: {v}')
    await a.foto('rellenar-tienda')


async def p_ficha_tecnica(a):
    await a.abrir(extra=EXTRA)
    # Rangos de FPS / julios y listas de Claude (array) se guardan como texto
    r = await a.pg.evaluate("""()=>cleanSpecs({fps:'120 - 250',joules:'hasta 1,5 J',gas:['Green gas','CO₂ 12 g'],ms:'de 90 a 110 m/s'})""")
    comprobar(r.get('fps') == '120–250 fps' and r.get('ms') == '90–110 m/s' and r.get('gas') == 'Green gas, CO₂ 12 g', f'rangos o listas mal: {r}')
    # Editor: listas fijas, casillas múltiples y valores antiguos que no están en la lista se conservan
    await a.pg.click('[data-nav=add]'); await a.pg.wait_for_timeout(200); await a.pg.click('#addLink'); await a.pg.wait_for_timeout(300)
    await a.pg.evaluate("document.getElementById('form').querySelectorAll('details').forEach(d=>d.open=true)")
    v = await a.pg.evaluate("""()=>{fillSpecs({system:'1x 12 g CO₂',gas:'Top gas / Red gas, Green gas',fireMode:'Semi, ráfaga y Full',battery:'LiPo',batC:'25C',stock:'Retráctil / telescópica',rails:'Sí',railType:'M-LOK',fps:'120-250'});
        const o=readSpecs();return [document.getElementById('sp_battery').tagName,o.system,o.gas,o.fireMode,o.batC,o.stock,o.railType,o.fps]}""")
    comprobar(v[0] == 'SELECT' and v[1] == '1x 12 g CO₂' and set(v[2].split(', ')) == {'Top gas / Red gas', 'Green gas'} and v[3] == 'Semi, ráfaga y Full' and v[4] == '25C' and v[5].startswith('Retráctil') and v[6] == 'M-LOK' and v[7] == '120–250 fps', f'ficha técnica del editor mal: {v}')
    await a.pg.evaluate("document.getElementById('specBox').scrollIntoView()")
    await a.foto('ficha-tecnica')


async def p_no_envia(a):
    await a.abrir(extra=EXTRA)
    # Una tienda que no envía no cuenta como mejor precio, aunque sea la más barata; vale también para artículos nuevos de esa tienda
    r = await a.pg.evaluate("""()=>{const A={id:'ne1',product:'Réplica X',group:'Réplica X',store:'Airsoft Galicia',price:100,shipping:0,status:'pending',images:[],noShip:true};
      const B={id:'ne2',product:'Réplica X',group:'Réplica X',store:'Otra Tienda',price:150,shipping:0,status:'pending',images:[]};
      const C={id:'ne3',product:'Réplica Y',group:'Réplica Y',store:'Airsoft Galicia',price:50,shipping:0,status:'pending',images:[]};
      items.push(A,B,C);return [canBuy(A),canBuy(B),canBuy(C),[A,B].sort(byBuyable)[0].id]}""")
    comprobar(r == [False, True, False, 'ne2'], f'«no envía» mal: {r}')
    html = await a.pg.evaluate("availChip(items.find(i=>i.id==='ne3'))")
    comprobar('No envía' in html, 'no se ve «No envía» en la oferta')


async def p_editar_a_la_vez(a):
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""()=>{items.push({id:'bk1',product:'Bolas A',store:'T1',price:5,status:'pending',images:[],tags:'viejo'},{id:'bk2',product:'Bolas B',store:'T2',price:6,status:'pending',images:[]});}""")
    # En Revisión se puede seleccionar
    await a.pg.click('[data-nav=review]'); await a.pg.wait_for_timeout(300)
    await a.pg.click('#checkTop'); await a.pg.wait_for_timeout(300)
    await a.pg.evaluate("document.querySelectorAll('[data-nav]')")
    await a.pg.evaluate("""()=>{['bk1','bk2'].forEach(id=>sel.add(id));render();}""")
    nsel = await a.pg.evaluate("""()=>{const b=document.querySelector('[data-rv]');if(b)b.click();return document.querySelectorAll('.rvrow [data-sel]').length}""")
    comprobar(nsel > 0, 'en Revisión no salen casillas para seleccionar')
    rv = await a.pg.evaluate("revOpen||navTab==='review'")
    comprobar(rv, 'al pulsar seleccionar en Revisión se sale de Revisión')
    await a.pg.click('#selBulk'); await a.pg.wait_for_timeout(200)
    await a.pg.fill('#bkCat', 'Munición'); await a.pg.fill('#bkTags', 'trazadora')
    await a.pg.select_option('#bkSpec1', 'bbTracer'); await a.pg.wait_for_timeout(100); await a.pg.select_option('#bkVal1', 'Sí')
    await a.foto('editar-a-la-vez')
    await a.pg.click('#bkApply'); await a.pg.wait_for_timeout(300)
    r = await a.pg.evaluate("['bk1','bk2'].map(id=>{const i=items.find(x=>x.id===id);return [i.category,i.tags,(i.specs||{}).bbTracer]})")
    comprobar(r == [['Munición', 'viejo, trazadora', 'Sí'], ['Munición', 'trazadora', 'Sí']], f'editar a la vez mal: {r}')


async def p_misma_tienda(a):
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""()=>{const A={id:'mt1',product:'Luger',store:'iGUN Airsoft',price:200,shipping:6.9,freeFrom:150,status:'pending',images:[],checkedAt:new Date().toISOString()};
      const B={id:'mt2',product:'Vainas',store:'',url:'https://www.igunairsoft.com/x',price:20,status:'pending',images:[]};
      const C={id:'mt3',product:'Casquillos',store:'Igunairsoft',price:25,status:'pending',images:[]};items.push(A,B,C);
      return [shopKey(A),shopKey(B),shopKey(C)]}""")
    comprobar(len(set(r)) == 1, f'la misma tienda con nombres distintos no se reconoce: {r}')
    await a.pg.evaluate("()=>{selMode=true;['mt2','mt3'].forEach(id=>sel.add(id));render();}")
    await a.pg.click('#selBulk'); await a.pg.wait_for_timeout(200)
    await a.pg.fill('#bkStore', 'iGUN Airsoft'); await a.pg.check('#bkShip'); await a.pg.wait_for_timeout(100)
    await a.pg.select_option('#bkShipPick select', 'mt1')
    await a.pg.click('#bkApply'); await a.pg.wait_for_timeout(400)
    r = await a.pg.evaluate("['mt2','mt3'].map(id=>{const i=items.find(x=>x.id===id);return [i.store,i.shipping,i.freeFrom]})")
    comprobar(r == [['iGUN Airsoft', 6.9, 150], ['iGUN Airsoft', 6.9, 150]], f'no unifica tienda o no copia portes: {r}')
    # Portes escritos a mano para varios a la vez, y elegir de cuál copiar si hay varios distintos
    await a.pg.evaluate("""()=>{items.push({id:'mt4',product:'Otro',store:'iGUN Airsoft',price:9,shipping:4.5,status:'pending',images:[]},{id:'mt5',product:'Nuevo',store:'igunairsoft',price:9,status:'pending',images:[]},
      {id:'mt6',product:'X',store:'Nadie',price:3,status:'pending',images:[]},{id:'mt7',product:'Y',store:'Nadie',price:4,status:'pending',images:[]});selMode=true;sel.clear();sel.add('mt5');render();}""")
    await a.pg.click('#selBulk'); await a.pg.wait_for_timeout(200); await a.pg.check('#bkShip'); await a.pg.wait_for_timeout(100)
    n = await a.pg.evaluate("document.querySelectorAll('#bkShipPick select option[value]:not([value=\"\"])').length")
    comprobar(n >= 2, f'con dos portes distintos en la tienda no deja elegir: {n}')
    await a.pg.select_option('#bkShipPick select', 'mt4'); await a.pg.click('#bkApply'); await a.pg.wait_for_timeout(300)
    comprobar(await a.pg.evaluate("items.find(i=>i.id==='mt5').shipping") == 4.5, 'no copia los portes elegidos')
    await a.pg.evaluate("()=>{selMode=true;sel.clear();['mt6','mt7'].forEach(id=>sel.add(id));render();}")
    await a.pg.click('#selBulk'); await a.pg.wait_for_timeout(200); await a.pg.fill('#bkShipV', '5,95'); await a.pg.fill('#bkFreeV', '100')
    await a.foto('portes-a-la-vez')
    await a.pg.click('#bkApply'); await a.pg.wait_for_timeout(300)
    r = await a.pg.evaluate("['mt6','mt7'].map(id=>{const i=items.find(x=>x.id===id);return [i.shipping,i.freeFrom]})")
    comprobar(r == [[5.95, 100], [5.95, 100]], f'portes a mano para varios mal: {r}')


async def p_mantener_y_borrar(a):
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""()=>{items.push({id:'lp1',product:'Sin leer · prueba 1',store:'Amzn',status:'pending',images:[]},{id:'lp2',product:'Sin leer · prueba 2',store:'Amazon',status:'pending',images:[]});}""")
    await a.pg.click('[data-nav=review]'); await a.pg.wait_for_timeout(300)
    await a.pg.evaluate("document.querySelector('[data-rv]')&&document.querySelector('[data-rv]').click()"); await a.pg.wait_for_timeout(300)
    box = await a.pg.evaluate("(()=>{const r=document.querySelector('[data-lp=lp1]');if(!r)return null;r.scrollIntoView({block:'center'});const b=r.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()")
    comprobar(box is not None, 'la fila de Revisión no se puede mantener pulsada')
    await a.pg.mouse.move(box[0], box[1]); await a.pg.mouse.down(); await a.pg.wait_for_timeout(700); await a.pg.mouse.up(); await a.pg.wait_for_timeout(200)
    r = await a.pg.evaluate("[selMode,sel.has('lp1')]")
    comprobar(r == [True, True], f'mantener pulsado no empieza a seleccionar: {r}')
    # Sigue donde estaba: no vuelve arriba al empezar a seleccionar
    await a.pg.evaluate("()=>{for(let i=0;i<30;i++)items.push({id:'lpx'+i,product:'Sin leer · relleno '+i,store:'T',status:'pending',images:[]});selMode=false;sel.clear();render();}")
    await a.pg.wait_for_timeout(200)
    box = await a.pg.evaluate("(()=>{const r=document.querySelectorAll('[data-lp]');const el=r[r.length-3];el.scrollIntoView({block:'center'});const b=el.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,window.scrollY]})()")
    await a.pg.mouse.move(box[0], box[1]); await a.pg.mouse.down(); await a.pg.wait_for_timeout(700); await a.pg.mouse.up(); await a.pg.wait_for_timeout(200)
    y = await a.pg.evaluate("window.scrollY")
    comprobar(box[2] > 300 and abs(y - box[2]) < 80, f'al marcar el primero vuelve arriba: antes {box[2]}, después {y}')
    await a.pg.evaluate("()=>{sel.clear();sel.add('lp1');}")
    await a.pg.evaluate("()=>{sel.add('lp2');render();}")
    await a.pg.click('#selDel'); await a.pg.wait_for_timeout(100)
    comprobar(await a.pg.evaluate("items.some(i=>i.id==='lp1')"), 'borra al primer toque')
    await a.pg.click('#selDel'); await a.pg.wait_for_timeout(400)
    comprobar(await a.pg.evaluate("!items.some(i=>i.id==='lp1'||i.id==='lp2')"), 'no borra los seleccionados')


async def p_seguridad_xss(a):
    # Datos maliciosos (de una web leída, de una lista compartida o de un enlace #import=) no pueden ejecutar código:
    # si lo hicieran podrían robar la clave de Anthropic del dispositivo.
    P = '<img src=x onerror="window.__xss=1">'
    mal = {'id': 'xss1', 'product': 'Malo ' + P, 'group': 'Malo ' + P, 'variant': P, 'brand': P, 'store': P, 'url': 'javascript:window.__xss=2',
           'price': 10, 'shipping': 1, 'code': P, 'category': P, 'sub': P, 'platform': P, 'tags': P, 'compat': P, 'description': P, 'notes': P,
           'availability': P, 'people': [P], 'status': 'pending', 'images': ['javascript:window.__xss=3', '" onerror="window.__xss=4'],
           'specs': {'system': P, 'gas': P, 'included': P}, 'history': [{'at': '2026-11-01T00:00:00Z', 'price': 12}]}
    mal2 = dict(mal, id='xss2', store='Otra', price=9)
    await a.abrir(extra=EXTRA + [mal, mal2])
    for nav in ['home', 'explore', 'lists', 'review', 'buys']:
        if await a.n(f'[data-nav={nav}]'):
            await a.pg.click(f'[data-nav={nav}]'); await a.pg.wait_for_timeout(250)
    await a.pg.evaluate("()=>{prodKey=key(groupName(items.find(i=>i.id==='xss1')));navTab='explore';render();}"); await a.pg.wait_for_timeout(300)
    for t in await a.pg.query_selector_all('[data-ptab]'):
        try: await t.click(); await a.pg.wait_for_timeout(150)
        except Exception: pass
    await a.pg.click('[data-act=edit]') if await a.n('[data-act=edit]') else None
    await a.pg.wait_for_timeout(300)
    r = await a.pg.evaluate("[window.__xss||0, [...document.querySelectorAll('a[href^=\"javascript\" i]')].length, [...document.querySelectorAll('img')].filter(i=>/__xss/.test(i.getAttribute('onerror')||'')).length]")
    comprobar(r == [0, 0, 0], f'se ha podido inyectar código: {r}')


async def p_tiendas(a):
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""()=>{items.push({id:'td1',product:'Luger',store:'iGUN Airsoft',price:200,status:'pending',images:[],category:'Pistolas'},
      {id:'td2',product:'Vainas',store:'Igunairsoft',price:20,status:'pending',images:[],category:'Vainas'},
      {id:'td3',product:'Propio',store:'iGUN Airsoft',price:30,shipping:3,status:'pending',images:[],category:'Vainas'});render();}""")
    comprobar(await a.pg.evaluate("missingList(items.find(i=>i.id==='td2')).some(m=>m[0]==='envío')"), 'sin ficha debería faltar el envío')
    await a.pg.click('[data-nav=explore]'); await a.pg.wait_for_timeout(200); await a.pg.click('#tab-shops'); await a.pg.wait_for_timeout(300)
    await a.pg.click('article.product [data-shopcard=igunairsoft]'); await a.pg.wait_for_timeout(200)
    await a.pg.fill('#td_shipping', '5,95'); await a.pg.fill('#td_freeFrom', '150'); await a.pg.fill('#td_phone', '600 000 000')
    await a.pg.select_option('#td_rating', '5'); await a.pg.fill('#td_people', 'Toni, el de las Luger')
    await a.foto('tienda-ficha')
    await a.pg.click('#tdSave'); await a.pg.wait_for_timeout(300)
    r = await a.pg.evaluate("['td1','td2','td3'].map(id=>calc(items.find(i=>i.id===id)).total)")
    comprobar(abs(r[0]-200) < 0.01 and abs(r[1]-25.95) < 0.01 and abs(r[2]-33) < 0.01, f'los portes de la tienda no se aplican bien (el del artículo manda; gratis desde 150): {r}')
    comprobar(await a.pg.evaluate("!missingList(items.find(i=>i.id==='td2')).some(m=>m[0]==='envío')"), 'con ficha de tienda sigue faltando el envío')
    comprobar(await a.pg.evaluate("JSON.parse(localStorage.getItem('shops')).igunairsoft.people") == 'Toni, el de las Luger', 'no se guarda la ficha')
    await a.foto('tiendas')
    # No envía, sin IVA y país de fuera de la UE desde la ficha
    await a.pg.evaluate("shopSave('igunairsoft',{ships:'no',vat:'no'})")
    r = await a.pg.evaluate("[canBuy(items.find(i=>i.id==='td2')), calc(items.find(i=>i.id==='td2')).vatAdd>0]")
    comprobar(r == [False, True], f'«no envía» o «sin IVA» de la tienda no se aplican: {r}')
    await a.pg.evaluate("shopSave('igunairsoft',{ships:'si',country:'TW'})")
    r = await a.pg.evaluate("[canBuy(items.find(i=>i.id==='td2')), outsideEU(items.find(i=>i.id==='td2'))]")
    comprobar(r == [True, True], f'país de la tienda o «sí envía» mal: {r}')
    # Nueva tienda sin artículos sale en «Otras tiendas guardadas»
    await a.pg.evaluate("()=>{shopSave('tiendanueva',{name:'Tienda Nueva',rating:'4'});render();}"); await a.pg.wait_for_timeout(200)
    comprobar(await a.n('article.product [data-shopcard=tiendanueva]') == 1, 'una tienda sin artículos no aparece en Tiendas')


async def p_tiendas_sugerencias(a):
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""()=>{const b={status:'pending',images:[],store:'Sug Shop',category:'Vainas'};
      items.push({...b,id:'sg1',product:'A',price:10,shipping:6.9},{...b,id:'sg2',product:'B',price:11,shipping:6.9,freeFrom:100},{...b,id:'sg3',product:'C',price:12,shipping:4.5},
                 {...b,id:'sg4',product:'D',price:13},{...b,id:'sg5',product:'E',price:14});render();}""")
    s = await a.pg.evaluate("shopSuggest('sugshop').map(x=>[x.f,x.val,x.n,x.missing,x.other])")
    comprobar(['shipping', '6.9', 2, 2, 1] in s, f'no propone el valor mayoritario de portes: {s}')
    await a.pg.click('[data-nav=explore]'); await a.pg.wait_for_timeout(200); await a.pg.click('#tab-shops'); await a.pg.wait_for_timeout(300)
    await a.pg.evaluate("document.querySelector('[data-sugfill=\"sugshop|shipping\"]').scrollIntoView({block:'center'})")
    await a.foto('tiendas-sugerencias')
    await a.pg.click('[data-sugfill="sugshop|shipping"]'); await a.pg.wait_for_timeout(300)
    r = await a.pg.evaluate("['sg3','sg4'].map(id=>calc(items.find(i=>i.id===id)).ship)")
    comprobar(r == [4.5, 6.9], f'«aplicar a los sin dato» mal (el que tiene otro valor no se toca): {r}')
    comprobar(await a.n('[data-sugfill="sugshop|shipping"]') == 0, 'tras aplicar sigue proponiendo «aplicar a los sin dato»')
    # Listado de la tienda plegado; se despliega al tocar
    comprobar(await a.pg.evaluate("!document.querySelector('[data-shopdet=sugshop]').open"), 'el listado de la tienda no sale plegado')
    await a.pg.click('[data-shopdet=sugshop] > summary'); await a.pg.wait_for_timeout(100); await a.pg.evaluate("render()"); await a.pg.wait_for_timeout(100)
    comprobar(await a.pg.evaluate("document.querySelector('[data-shopdet=sugshop]').open"), 'el listado no se despliega o se vuelve a plegar al redibujar')
    await a.foto('tiendas-plegado')
    await a.pg.click('[data-sugall="sugshop|shipping"]'); await a.pg.wait_for_timeout(100); await a.pg.click('[data-sugall="sugshop|shipping"]'); await a.pg.wait_for_timeout(300)
    comprobar(await a.pg.evaluate("items.find(i=>i.id==='sg3').shipping") == 6.9, '«aplicar a todos» no cambia el que tenía otro valor')


async def p_comprobar_seleccion(a):
    await a.abrir(extra=EXTRA)
    # Sin nada marcado, el segundo toque avisa; con marcados, mensaje final aunque falle la lectura
    await a.pg.click('[data-nav=explore]'); await a.pg.wait_for_timeout(200)
    await a.pg.click('#checkTop'); await a.pg.wait_for_timeout(150); await a.pg.click('#checkTop'); await a.pg.wait_for_timeout(150)
    st = await a.pg.inner_text('#statusTxt')
    comprobar('No has marcado nada' in st, f'segundo toque sin selección no avisa: {st}')
    await a.pg.evaluate("""()=>{localStorage.setItem('apiKey','clave-de-prueba');window.__ck=checkItem;checkItem=async()=>{throw new Error('red caída')};
      items.push({id:'cs1',product:'Prueba',store:'T',url:'https://ejemplo.com/a',price:5,status:'pending',images:[]});sel.add('cs1');render();}""")
    await a.pg.click('#selCheck'); await a.pg.wait_for_timeout(400)
    st = await a.pg.inner_text('#statusTxt')
    comprobar('Terminado' in st and 'no se pudieron leer' in st, f'sin mensaje final al comprobar marcados: {st}')
    await a.pg.evaluate("()=>{checkItem=window.__ck;localStorage.removeItem('apiKey');}")


async def p_tendencias(a):
    await a.abrir(extra=EXTRA)
    d = lambda n: f"new Date(Date.now()-{n}*864e5).toISOString()"
    await a.pg.evaluate(f"""()=>{{const b={{status:'pending',images:[],store:'T'}};items.push(
      {{...b,id:'tn1',product:'Baja mes',price:80,history:[{{at:{d(40)},price:120}},{{at:{d(20)},price:100}},{{at:{d(0)},price:80}}]}},
      {{...b,id:'tn2',product:'Sube',price:60,history:[{{at:{d(10)},price:50}},{{at:{d(0)},price:60}}]}},
      {{...b,id:'tn3',product:'Engaño',price:90,history:[{{at:{d(25)},price:70}},{{at:{d(5)},price:110}},{{at:{d(0)},price:90}}]}});render();}}""")
    r = await a.pg.evaluate("[trendOf(items.find(i=>i.id==='tn1'),'30').pct, trendOf(items.find(i=>i.id==='tn1'),'all').pct, trendOf(items.find(i=>i.id==='tn1'),'7').pct, trendOf(items.find(i=>i.id==='tn1'),'all').atLow]")
    comprobar(abs(r[0]+33.33) < 0.1 and abs(r[1]+33.33) < 0.1 and abs(r[2]+20) < 0.01 and r[3] is True, f'variación por periodo mal: {r}')
    await a.pg.click('[data-nav=explore]'); await a.pg.wait_for_timeout(200); await a.pg.click('#tab-trends'); await a.pg.wait_for_timeout(300)
    comprobar(await a.n('.trrow') >= 2, 'la pestaña Tendencias no muestra las bajadas')
    await a.foto('tendencias')
    await a.pg.click('[data-trord=fake]'); await a.pg.wait_for_timeout(200)
    t = await a.pg.inner_text('#view')
    comprobar('Engaño' in t and 'Baja mes' not in t, 'el apartado «bajada engañosa» no filtra bien')
    await a.pg.click('[data-trper=all]'); await a.pg.click('[data-trord=up]'); await a.pg.wait_for_timeout(200)
    comprobar('Sube' in await a.pg.inner_text('#view'), 'subidas no aparecen')


async def p_comprobar_masiva(a):
    await a.abrir(extra=EXTRA)
    # La masiva salta lo comprobado hace <24 h y las tiendas que bloquean, y va de 3 en 3
    await a.pg.evaluate("""()=>{localStorage.setItem('apiKey','clave-de-prueba');window.__ck=checkItem;window.__vivos=0;window.__max=0;window.__hechos=[];
      checkItem=async it=>{__vivos++;__max=Math.max(__max,__vivos);await new Promise(r=>setTimeout(r,150));__vivos--;__hechos.push(it.id);it.checkedAt=new Date().toISOString();return{ok:true}};
      const b={status:'pending',images:[],store:'T',price:5};const h=new Date(Date.now()-2*36e5).toISOString(),v=new Date(Date.now()-48*36e5).toISOString();
      items.push({...b,id:'mz1',product:'Reciente',url:'https://e.com/1',checkedAt:h},{...b,id:'mz2',product:'Bloqueada',url:'https://e.com/2',checkErr:'blocked',checkedAt:v});
      for(let i=3;i<10;i++)items.push({...b,id:'mz'+i,product:'Viejo '+i,url:'https://e.com/'+i,checkedAt:v});
      selMode=true;sel.clear();for(let i=1;i<10;i++)sel.add('mz'+i);render();}""")
    await a.pg.click('#selCheck'); await a.pg.wait_for_timeout(1500)
    r = await a.pg.evaluate("[__hechos.slice().sort(),__max]")
    st = await a.pg.inner_text('#statusTxt')
    comprobar('mz1' not in r[0] and 'mz2' not in r[0] and len(r[0]) == 7, f'la masiva no salta recientes o bloqueadas: {r}')
    comprobar(r[1] == 3, f'no comprueba de 3 en 3: {r[1]}')
    comprobar('Saltados' in st and 'menos de 24 h' in st and 'bloquean' in st, f'el mensaje final no dice lo saltado: {st}')
    await a.pg.evaluate("()=>{checkItem=window.__ck;localStorage.removeItem('apiKey');}")
    # La comprobación usa la lectura rápida (página recortada, respuesta corta)
    body = await a.pg.evaluate("""async()=>{localStorage.setItem('apiKey','clave-de-prueba');let b=null;const f=window.fetch;window.fetch=async(u,o)=>{b=JSON.parse(o.body);throw new Error('x')};
      try{await askClaude({url:'https://e.com/z',quick:true});}catch(e){}window.fetch=f;localStorage.removeItem('apiKey');return b}""")
    comprobar(body and body['max_tokens'] == 1500 and body['tools'][0].get('max_content_tokens') == 30000 and body['tools'][0]['max_uses'] == 1, f'la comprobación no usa la lectura rápida: {body and body.get("tools")}')


async def p_inicio_seguimiento(a):
    await a.abrir(extra=EXTRA)
    d = lambda n: f"new Date(Date.now()-{n}*864e5).toISOString()"
    await a.pg.evaluate(f"""()=>{{items.push({{id:'hs1',product:'Bajó en inicio',store:'T',price:80,status:'pending',images:[],history:[{{at:{d(5)},price:100}},{{at:{d(0)},price:80}}]}});setNav('home');render();}}""")
    await a.pg.wait_for_timeout(200)
    await a.pg.evaluate("[...document.querySelectorAll('.track li[data-open]')].find(x=>/Bajó en inicio/.test(x.textContent)).click()"); await a.pg.wait_for_timeout(300)
    comprobar(await a.pg.evaluate("!!prodKey"), 'pulsar una bajada en Inicio no abre el producto')
    await a.pg.evaluate("()=>{prodKey=null;setNav('home');render();}"); await a.pg.wait_for_timeout(200)
    await a.pg.click('[data-trgo=down]'); await a.pg.wait_for_timeout(300)
    comprobar(await a.pg.evaluate("[navTab,tab,trOrd]") == ['explore', 'trends', 'down'], 'pulsar «bajadas» en Inicio no lleva a Tendencias')


async def p_portes_peso(a):
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""()=>{const b={status:'pending',images:[],store:'Peso Shop',country:'TW',outsideEU:true};
      items.push({...b,id:'pw1',product:'Réplica grande',price:200,shipping:75.66},{...b,id:'pw2',product:'Cargador KP03',price:16.23,shipping:75.66,inherited:{shipping:'pw1'}},{...b,id:'pw3',product:'Otro cargador',price:16.23});
      shopSave('pesoshop',{name:'Peso Shop',shipping:'75,66'});}""")
    r = await a.pg.evaluate("['pw2','pw3'].map(id=>calc(items.find(i=>i.id===id)).ship)")
    comprobar(r == [75.66, 75.66], f'antes del cambio deberían aplicarse los portes de la tienda: {r}')
    await a.pg.evaluate("shopSave('pesoshop',{shipMode:'weight'})")
    r = await a.pg.evaluate("['pw1','pw2','pw3'].map(id=>calc(items.find(i=>i.id===id)).ship)")
    comprobar(r == [75.66, 0, 0], f'con «según peso» no se deben aplicar portes de la tienda ni copiados: {r}')
    comprobar(await a.pg.evaluate("missingList(items.find(i=>i.id==='pw3')).some(m=>m[0]==='envío')"), 'con «según peso» debería faltar el envío')
    # Desglose en la ficha
    await a.pg.evaluate("()=>{openProd(key(groupName(items.find(i=>i.id==='pw1'))));}"); await a.pg.wait_for_timeout(300)
    t = await a.pg.inner_text('.costbreak')
    comprobar('portes 75,66' in t and 'del artículo' in t and 'importación' in t, f'desglose del coste mal: {t}')
    await a.foto('desglose')


TABLA_AFG = """World 3: Delivery to Germany, Austria using payment in advance (card payment or bank transfer):
Parcel weight	Price (incl. VAT)
0-3 kg	19,90 €
3,01-10 kg	24,00 €
World 4: Delivery to Latvia, Lithuania, Estonia, Sweden, Finland, Spain, Portugal using payment in advance (card payment or bank transfer):
Parcel weight	Price (incl. VAT)
0-3 kg	29,00 €
3,01-10 kg	32,80 €
10,01-20 kg	37,80 €
20,01-31,5 kg	41,85 €
World 5: Delivery to Greece using payment in advance (card payment or bank transfer):
0-3 kg	88,60 €"""


async def p_portes_tabla(a):
    """Tarifa por tramos de peso y zona (caso de prueba: la tabla pública de A.F.G., zona World 4 = España)."""
    await a.abrir(extra=EXTRA)
    z = await a.pg.evaluate("t=>parseRates(t)", TABLA_AFG)
    comprobar(len(z) == 3, f'debería leer 3 zonas: {z}')
    w4 = [x for x in z if 'ES' in x['countries']]
    comprobar(len(w4) == 1 and w4[0]['name'] == 'World 4' and w4[0]['pay'] == 'pre', f'zona de España mal: {w4}')
    comprobar([(b['to'], b['price']) for b in w4[0]['bands']] == [(3, 29), (10, 32.8), (20, 37.8), (31.5, 41.85)], f'tramos mal: {w4[0]["bands"]}')
    comprobar(await a.pg.evaluate("[kgOf('818 g'),kgOf('1,33 kg'),kgOf('1.2kg'),kgOf('0,9')]") == [0.818, 1.33, 1.2, 0.9], 'kgOf no entiende los pesos')
    await a.pg.evaluate("""t=>{const b={status:'pending',images:[],store:'A.F.G. (prueba)',country:'CZ'};
      shopSave(shopKeyName('A.F.G. (prueba)'),{name:'A.F.G. (prueba)',shipMode:'weight',shipRates:parseRates(t)});
      items.push({...b,id:'tw1',product:'Cargador de prueba',price:30,shipKg:'0,83'},
        {...b,id:'tw2',product:'Réplica de prueba',price:120,specs:{weight:'3,4 kg'}},
        {...b,id:'tw3',product:'Caja de prueba',price:60,shipKg:'2',shipDims:'60 x 40 x 30'},
        {...b,id:'tw4',product:'Palé de prueba',price:10,shipKg:'40'},
        {...b,id:'tw5',product:'Sin peso de prueba',price:10});}""", TABLA_AFG)
    r = await a.pg.evaluate("['tw1','tw2','tw3','tw4','tw5'].map(id=>calc(items.find(i=>i.id===id)).ship)")
    comprobar(r == [29, 32.8, 29, 0, 0], f'portes por tabla mal (sin volumétrico aún): {r}')
    comprobar(await a.pg.evaluate("hasShipInfo(items.find(i=>i.id==='tw1'))&&!hasShipInfo(items.find(i=>i.id==='tw4'))&&!hasShipInfo(items.find(i=>i.id==='tw5'))"), 'hasShipInfo no respeta la tabla')
    comprobar(await a.pg.evaluate("missingList(items.find(i=>i.id==='tw5')).some(m=>m[0]==='peso para envío')"), 'sin peso debería pedir «peso para envío»')
    s = await a.pg.evaluate("shipSrc(items.find(i=>i.id==='tw1'))")
    comprobar('tabla por peso' in s and 'World 4' in s and '0–3 kg' in s, f'origen de los portes mal: {s}')
    comprobar('pasa del último tramo' in await a.pg.evaluate("shipSrc(items.find(i=>i.id==='tw4'))"), 'más de 31,5 kg debería avisar de que pasa del último tramo')
    # Peso volumétrico (60×40×30/5000 = 14,4 kg) y embalaje (+0,5 kg)
    await a.pg.evaluate("shopSave(shopKeyName('A.F.G. (prueba)'),{volDiv:'5000',tareKg:'0,5'})")
    r = await a.pg.evaluate("['tw1','tw2','tw3'].map(id=>calc(items.find(i=>i.id===id)).ship)")
    comprobar(r == [29, 32.8, 37.8], f'volumétrico o embalaje mal: {r}')
    # Pedido junto: 0,83 + 3,4 kg + 0,5 de embalaje = 4,73 kg → un solo tramo de 32,80 en vez de 29 + 32,80
    o = await a.pg.evaluate("orderShip(['tw1','tw2'].map(id=>items.find(i=>i.id===id)))")
    comprobar(o['price'] == 32.8 and abs(o['kg'] - 4.73) < 0.001 and abs(o['sep'] - 61.8) < 0.001, f'envío del pedido junto mal: {o}')
    # Destino fuera de la tabla: sin zona, no se inventan portes
    await a.pg.evaluate("localStorage.setItem('destCountry','IT')")
    comprobar(await a.pg.evaluate("calc(items.find(i=>i.id==='tw1')).ship") == 0, 'sin zona para el destino no debe poner portes')
    await a.pg.evaluate("localStorage.removeItem('destCountry')")
    # Hoja de la tienda: pegar la tabla, guardar y que se conserve
    await a.pg.evaluate("shopSave('tablanueva',{name:'Tabla Nueva',shipMode:'weight'})")
    await a.pg.evaluate("openShop('tablanueva',false)"); await a.pg.wait_for_timeout(200)
    comprobar(await a.pg.evaluate("!document.getElementById('td_rates').hidden"), 'con «según peso» debería verse la tarifa')
    await a.pg.evaluate("document.querySelector('#td_rates details').open=true")
    await a.pg.fill('#td_paste', TABLA_AFG); await a.pg.click('#td_pasteGo'); await a.pg.wait_for_timeout(150)
    comprobar(await a.n('#td_zones .ratezone') == 3 and await a.n('#td_zones .rz-band') == 7, 'pegar la tabla no rellena zonas y tramos')
    comprobar('se usa para ES' in await a.pg.inner_text('#td_zones .ratezone'), 'la zona de España debería ir primera y marcada')
    await a.pg.locator('#td_rates').screenshot(path=os.path.join(CAPT, 'tarifa-peso-ficha.png'))
    await a.pg.click('#tdSave'); await a.pg.wait_for_timeout(200)
    g = await a.pg.evaluate("shops.tablanueva.shipRates.map(z=>[z.name,z.countries.join(','),z.bands.length])")
    comprobar(g[0][0] == 'World 4' and 'ES' in g[0][1].split(',') and g[0][2] == 4, f'la tabla no se guarda: {g}')
    # Un nombre de zona malicioso (p. ej. de un perfil compartido) no ejecuta código
    await a.pg.evaluate("()=>{window.__x=0;shopSave(shopKeyName('A.F.G. (prueba)'),{shipRates:[{name:'<img src=x onerror=window.__x=1>',countries:['ES'],bands:[{to:3,price:29}]}]});openProd(key(groupName(items.find(i=>i.id==='tw1'))));}")
    await a.pg.wait_for_timeout(300)
    comprobar(await a.pg.evaluate("window.__x") == 0 and '<img' in await a.pg.inner_text('.costbreak'), 'el nombre de la zona no se escapa en el desglose')
    await a.pg.evaluate("openShop('tablanueva',false)"); await a.pg.wait_for_timeout(150)
    comprobar(await a.n('#td_zones .rz-band') == 7, 'al reabrir la ficha la tabla no está')
    await a.pg.evaluate("document.getElementById('tdCancel').click()")
    # Editor: el peso enseña los portes de la tabla
    await a.pg.evaluate("openForm(items.find(i=>i.id==='tw5'))"); await a.pg.wait_for_timeout(250)
    await a.pg.fill('#fShipKg', '1,2'); await a.pg.wait_for_timeout(100)
    h = await a.pg.inner_text('#shipKgHint')
    comprobar('29,00' in h, f'el editor no enseña los portes de la tabla: {h!r}')


async def p_releer_ficha(a):
    """Ficha de un artículo «Sin leer»: el botón principal es «Volver a leer», no comprobar precio o stock."""
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""()=>{localStorage.setItem('apiKey','clave-de-prueba');const b={status:'pending',images:[],store:'Tienda Lectura',category:'',group:'Sin leer · prueba'};
      items.push({...b,id:'ul1',product:'Sin leer · 27/11, 01:57',url:'https://tienda.example/a',price:''},{...b,id:'ul2',product:'Sin leer · 27/11, 01:58',url:'https://tienda.example/b',price:''});
      window.rereadItem=async it=>{it.product='Leído de prueba';it.price='25';it.group='Sin leer · prueba';await put('items',it);return it;};
      render();openProd(key('Sin leer · prueba'));}""")
    await a.pg.wait_for_timeout(300)
    comprobar(await a.n('#pfReread') == 1, 'falta «Volver a leer» en la ficha sin leer')
    comprobar('(2)' in await a.pg.inner_text('#pfReread'), 'el botón debería contar las 2 ofertas sin leer')
    comprobar(await a.n('#pfCheck') == 0 and await a.n('#pfStockChk') == 0, 'con todo sin leer no tiene sentido «Comprobar precio/stock»')
    comprobar(await a.n('.row-actions [data-act=reread].primary') >= 1, 'la oferta sin leer debería tener «Volver a leer» a la vista')
    await a.foto('ficha-sin-leer')
    await a.pg.click('#pfReread'); await a.pg.wait_for_timeout(500)
    r = await a.pg.evaluate("['ul1','ul2'].map(id=>items.find(i=>i.id===id).price)")
    comprobar(r == ['25', '25'], f'no ha vuelto a leer las ofertas: {r}')
    comprobar(await a.n('#pfReread') == 0 and await a.n('#pfCheck') == 1, 'una vez leído debería volver «Comprobar precio»')
    await a.pg.evaluate("localStorage.removeItem('apiKey')")


async def p_familias(a):
    """Otras versiones del mismo modelo: P08 de WE, KWC y Umarex juntas; un cargador o una Hi-Capa «KP-08» no se mezclan."""
    await a.abrir(extra=EXTRA)
    f = await a.pg.evaluate("""()=>[{product:'Luger P08 GBB',brand:'WE'},{product:'Pistola Parabellum CO2'},{product:'KP-08 Hi-Capa'},{platform:'M4A1'},
      {product:'Beretta 92FS'},{product:'Umarex M9 A3'},{product:'Rhino 50DS',platform:'Rhino 50DS'},{product:'Cosa rara'}].map(famOf)""")
    comprobar(f == ['Luger P08', 'Luger P08', 'Hi-Capa / 2011', 'M4 / AR-15', 'Beretta 92 / M9', 'Beretta 92 / M9', 'Rhino 50DS', ''], f'familias mal: {f}')
    await a.pg.evaluate("""()=>{const b={status:'pending',images:[],category:'Pistolas',platform:'Luger P08'};
      items.push({...b,id:'fa1',product:'P08 4 pulgadas',group:'WE P08 de prueba',brand:'WE',store:'Tienda A',price:'110',shipping:'5',specs:{system:'Gas con blowback (GBB)',magCap:'15 rds',license:'No (sin licencia)'}},
        {...b,id:'fa2',product:'P08 CO2',group:'KWC P08 de prueba',brand:'KWC',store:'Tienda B',price:'120',shipping:'0',specs:{system:'CO₂',magCap:'15 rds',license:'No (sin licencia)'}},
        {...b,id:'fa3',product:'Legends P08',group:'Umarex P08 de prueba',brand:'Umarex',store:'Tienda C',price:'99',shipping:'4',specs:{system:'CO₂',oem:'KWC',magCap:'21 rds',license:'Sí (marcajes oficiales)'}},
        {...b,id:'fa4',product:'Cargador P08',group:'Cargador P08 de prueba',category:'Cargadores',brand:'WE',store:'Tienda A',price:'30'},
        {...b,id:'fa5',product:'Rifle M4',group:'M4 de prueba',platform:'M4',brand:'Specna',store:'Tienda A',price:'200'});
      render();openProd(key('WE P08 de prueba'));}""")
    await a.pg.wait_for_timeout(300)
    t = await a.pg.inner_text('.famlist')
    comprobar(all(x in t for x in ('WE P08 de prueba', 'KWC P08 de prueba', 'Umarex P08 de prueba')), f'faltan versiones de la P08: {t}')
    comprobar(await a.n('.famlist .famrow.me') == 1 and 'WE P08 de prueba' in await a.pg.inner_text('.famlist .famrow.me'), 'la propia debería ir primera y marcada como «esta»')
    comprobar('Cargador P08' not in t and 'M4' not in t, 'mezcla otra categoría o familia')
    h = await a.pg.evaluate("[...document.querySelectorAll('.lh')].map(x=>x.textContent).find(x=>/versiones/.test(x))")
    comprobar(h == 'Otras versiones de Luger P08', f'título mal: {h}')
    hint = await a.pg.evaluate("document.querySelector('.famlist').previousElementSibling.textContent")
    comprobar('marca' in hint and 'sistema' in hint and 'licencia' in hint and 'cargador' in hint, f'no dice en qué cambian: {hint}')
    comprobar('Licencia: Sí' in t and '103,00' in t, f'faltan licencia o mejor total de la Umarex: {t}')
    await a.pg.locator('.famlist').screenshot(path=os.path.join(CAPT, 'familias-p08.png'))
    await a.pg.click('.famlist .famrow[data-open]'); await a.pg.wait_for_timeout(300)
    comprobar(await a.pg.evaluate("prodKey") != await a.pg.evaluate("key('WE P08 de prueba')"), 'tocar otra versión no abre su ficha')


async def p_prioridad(a):
    """Prioridad de 0 a 9: «alta» antigua vale 8, la ficha la guarda en todas las ofertas y «Listo para comprar» ordena por ella."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("[prioV({prio:'alta'}),prioV({prio:'baja'}),prioV({prio:'7'}),prioV({prio:''}),prioV({prio:'x'})]")
    comprobar(r == [8, 2, 7, None, None], f'valores de prioridad mal: {r}')
    await a.pg.evaluate("""()=>{const b={status:'pending',images:[],category:'Pruebas',store:'Tienda P',shipping:'0'};
      items.push({...b,id:'pr1',product:'Uno',group:'Prio uno',price:'10'},{...b,id:'pr2',product:'Dos',group:'Prio dos',price:'20',prio:'3'},
        {...b,id:'pr3',product:'Dos',group:'Prio dos',store:'Tienda Q',price:'25'});render();openProd(key('Prio dos'));}""")
    await a.pg.wait_for_timeout(300)
    comprobar(await a.n('#pfPrio') == 1, 'falta el selector de prioridad en la ficha')
    await a.pg.select_option('#pfPrio', '9'); await a.pg.wait_for_timeout(300)
    r = await a.pg.evaluate("['pr2','pr3'].map(id=>items.find(i=>i.id===id).prio)")
    comprobar(r == ['9', '9'], f'la prioridad debería ir a todas las ofertas: {r}')
    comprobar('Prioridad 9' in await a.pg.inner_text('#view'), 'falta el chip «Prioridad 9»')
    await a.pg.evaluate("()=>{prodKey=null;navTab='lists';listHome=false;tab='buy';render();}")
    await a.pg.wait_for_timeout(300)
    nombres = await a.pg.evaluate("[...document.querySelectorAll('#view .buyrow .name')].map(x=>x.textContent)")
    comprobar(nombres.index('Prio dos') < nombres.index('Prio uno'), f'«Listo para comprar» no ordena por prioridad: {nombres}')
    await a.foto('prioridad')


async def p_tiendas_bloquean(a):
    """Revisión › errores: resumen de cuántas tiendas bloquean la lectura y cuántos artículos."""
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""()=>{const b={status:'pending',images:[],category:'Pruebas',price:'10'};
      items.push({...b,id:'bq1',product:'A',store:'Tienda Cerrada',checkErr:'blocked'},{...b,id:'bq2',product:'B',store:'tiendacerrada.com',checkErr:'blocked'},
        {...b,id:'bq3',product:'C',store:'Otra Cerrada',checkErr:'blocked'},{...b,id:'bq4',product:'D',store:'Tienda Abierta',checkErr:'error'});
      revOpen=true;revKind='err';render();}""")
    await a.pg.wait_for_timeout(300)
    t = await a.pg.inner_text('#view')
    comprobar('Te bloquean 3 tiendas (4 artículos)' in t, f'falta el resumen de tiendas que bloquean (datos: VSGun + las 2 de la prueba): {t[:300]}')
    comprobar('Tienda Cerrada (2)' in t and 'Otra Cerrada (1)' in t, 'el recuento por tienda está mal')


async def p_marcador_actualiza(a):
    """Marcador «Guardar en Comparador» en un artículo que ya tenías (mismo enlace, con utm): se actualiza, no se duplica."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{localStorage.setItem('apiKey','clave-de-prueba');cfg.key='clave-de-prueba';
      items.push({id:'mk1',status:'pending',images:[],product:'Culata de prueba',group:'Culata de prueba',store:'Tienda Bloqueo',url:'https://www.tienda-bloqueo.example/culata/',price:'71.45',shipping:'5',checkErr:'blocked',
        history:[{at:'2026-11-01T12:00:00.000Z',price:71.45,total:76.45}]});
      window.askClaude=async o=>{if(!o.page)throw new Error('debería leer el texto de la página, no la web');return [{product:'Culata de prueba',price:'64,90',shipping:'5',availability:'En stock'}];};
      const n=items.length;location.hash='#import='+encodeURIComponent(JSON.stringify({u:'https://tienda-bloqueo.example/culata?utm_source=x',t:'Culata',x:'Culata de prueba 64,90 €',i:[]}));
      await new Promise(r=>setTimeout(r,800));const it=items.find(i=>i.id==='mk1');
      return [items.length-n,num(it.price),it.checkErr,(it.history||[]).length,it.availability];}""")
    comprobar(r[0] == 0, f'no debería crear otro artículo: {r}')
    comprobar(r[1] == 64.9 and r[2] == '' and r[3] == 2 and r[4] == 'En stock', f'no se ha actualizado bien: {r}')
    await a.pg.evaluate("localStorage.removeItem('apiKey')")


async def p_marcador_sustituye(a):
    """Guardar algo que ya tenías de la misma tienda (mismo enlace, o la vieja sin leer): se queda lo nuevo y la vieja va a Descartados, sin preguntar."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{localStorage.setItem('apiKey','clave-de-prueba');cfg.key='clave-de-prueba';
      items.push({id:'ms1',status:'pending',images:[],product:'Sin leer · 29/11',store:'Tienda Cartucho',url:'https://tienda-cartucho.example/cartucho',price:0,incomplete:true,notes:'No se pudo leer',createdAt:'2026-11-20T10:00:00.000Z'});
      window.askClaude=async o=>[{product:'Cartucho de prueba',price:'1,61',shipping:'4',store:'Tienda Cartucho'}];
      location.hash='#import='+encodeURIComponent(JSON.stringify({u:'https://www.tienda-cartucho.example/cartucho/',t:'Cartucho',x:'Cartucho de prueba 1,61 €',i:[]}));
      await new Promise(r=>setTimeout(r,1500));
      const old=items.find(i=>i.id==='ms1');const nuevos=items.filter(i=>i.id!=='ms1'&&(i.status||'pending')==='pending'&&shopKey(i)===shopKey(old));
      return [old.status,!!old.mergedInto,nuevos.length,nuevos[0]&&num(nuevos[0].price),nuevos[0]&&(nuevos[0].notes||'')];}""")
    comprobar(r[0] == 'discarded' and r[1], f'la oferta vieja debería ir a Descartados fusionada: {r}')
    comprobar(r[2] == 1 and r[3] == 1.61 and 'No se pudo leer' not in r[4], f'debería quedar solo la nueva, limpia: {r}')
    await a.pg.evaluate("localStorage.removeItem('apiKey')")


async def p_tanda(a):
    """«Leer en tanda»: Revisión › Errores ofrece la cola; la barra avanza, salta lo ya arreglado y termina."""
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""()=>{localStorage.removeItem('batchQ');const b={status:'pending',images:[],category:'Pruebas',price:'10'};
      items.splice(0,items.length,...items.filter(i=>!batchNeeds(i)));
      items.push({...b,id:'tq1',product:'Uno',store:'Tienda T',url:'https://tienda-t.example/uno',checkErr:'blocked'},
        {...b,id:'tq2',product:'Sin leer · 1',price:0,store:'Tienda T',url:'https://tienda-t.example/dos'},
        {...b,id:'tq3',product:'Tres',store:'Tienda T',checkErr:'blocked'});
      revOpen=true;revKind='err';render();}""")
    await a.pg.wait_for_timeout(300)
    comprobar('Leer en tanda (2)' in await a.pg.inner_text('#view'), 'falta «Leer en tanda (2)» (el que no tiene enlace no cuenta)')
    # sin salir de la página: se simula abrir la tienda
    await a.pg.evaluate("window.__abiertas=[];window.open=u=>{__abiertas.push(u)};Object.defineProperty(window,'matchMedia',{value:()=>({matches:true})})")
    await a.pg.click('[data-batch="start"]'); await a.pg.wait_for_timeout(200)
    r = await a.pg.evaluate("[__abiertas.slice(), document.querySelector('#batchBar')&&document.querySelector('#batchBar').innerText]")
    comprobar(r[0] == ['https://tienda-t.example/uno'] and '1/2' in r[1], f'la tanda no abre el primero: {r}')
    # el segundo se arregla por otro lado: se salta y la tanda termina
    await a.pg.evaluate("Object.assign(items.find(i=>i.id==='tq2'),{product:'Dos',price:'12'});batchBar()")
    await a.pg.click('[data-batch="next"]'); await a.pg.wait_for_timeout(200)
    r = await a.pg.evaluate("[__abiertas.length, !!document.querySelector('#batchBar'), localStorage.getItem('batchQ')]")
    comprobar(r == [1, False, None], f'debería saltar lo arreglado y terminar: {r}')


async def p_fusion_clara(a):
    """Ofertas repetidas de una tienda: mismo enlace se fusionan solas; si no, el aviso enseña las diferencias, «Ver 1/2» y «Son distintos»."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{const b={status:'pending',images:[],category:'Pruebas',store:'Tienda F',shipping:'4',group:'Bola F'};
      items.push({...b,id:'fz1',product:'Bola F',price:'10',url:'https://tienda-f.example/bola?utm_source=a',createdAt:'2026-11-01T00:00:00Z'},
                 {...b,id:'fz2',product:'Bola F',price:'11',url:'https://www.tienda-f.example/bola/',createdAt:'2026-11-02T00:00:00Z'},
                 {...b,id:'fz3',product:'Bola F',price:'12',color:'Negro',url:'https://tienda-f.example/bola-negra',createdAt:'2026-11-03T00:00:00Z'});
      const n=await autoFuseSameUrl();const st=id=>items.find(i=>i.id===id).status||'pending';return [n,st('fz1'),st('fz2'),st('fz3')];}""")
    comprobar(r == [1, 'discarded', 'pending', 'pending'], f'mismo enlace debería fusionarse solo (se queda la más reciente): {r}')
    await a.pg.evaluate("openProd(key('Bola F'))"); await a.pg.wait_for_timeout(300)
    t = await a.pg.inner_text('.fusebox')
    comprobar('Enlaces distintos' in t and 'Color: — / Negro' in t and 'Ver 1' in t and 'Ver 2' in t, f'el aviso no enseña las diferencias: {t}')
    await a.pg.eval_on_selector('.fusebox', 'e=>e.scrollIntoView()'); await a.foto('fusion_clara')
    await a.pg.click('.fusebox [data-notsame]'); await a.pg.wait_for_timeout(300)
    comprobar(await a.n('.fusebox') == 0, '«Son distintos» debería quitar el aviso')


async def p_clave_nube(a):
    """Clave de API en tu cuenta: un aparato sin clave la baja; guardarla la sube; quitarla la borra. Nunca en el perfil."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{const store={};
      const doc=p=>({get:async()=>({exists:p in store,data:()=>store[p]}),set:async v=>{store[p]=v},delete:async()=>{delete store[p]}});
      fs={doc};me={uid:'u1'};store['users/u1/private/keys']={anthropic:'clave-de-prueba-1'};
      localStorage.removeItem('apiKey');localStorage.removeItem('keyCloud');
      await keyCloudSync();const bajada=cfg.key;
      localStorage.setItem('apiKey','clave-de-prueba-2');await keyCloudSave(cfg.key);const subida=store['users/u1/private/keys'].anthropic;
      await keyCloudSave('');const borrada=!('users/u1/private/keys' in store);
      ls.set('keyCloud','0');localStorage.removeItem('apiKey');store['users/u1/private/keys']={anthropic:'x'};await keyCloudSync();const apagada=cfg.key;
      me=null;fs=null;localStorage.removeItem('apiKey');localStorage.removeItem('keyCloud');
      return [bajada,subida,borrada,apagada,Object.keys(store)];}""")
    comprobar(r[:4] == ['clave-de-prueba-1', 'clave-de-prueba-2', True, ''], f'la clave no se sincroniza bien: {r}')
    comprobar(all(k.startswith('users/u1/private/') for k in r[4]), f'la clave no debe ir a otro sitio: {r[4]}')
    reglas = open('firestore.rules', encoding='utf-8').read()
    comprobar('match /users/{uid}/private/{doc}' in reglas and 'request.auth.uid == uid' in reglas, 'falta la regla de users/{uid}/private')


async def p_revision_fila(a):
    """Revisión: tocar la foto o el nombre abre la ficha; en lugar de «Ficha», un enlace a la web de la tienda."""
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""()=>{items.push({id:'rf1',status:'pending',images:[],category:'Pruebas',product:'Fila de prueba',group:'Fila de prueba',store:'Tienda R',price:'10',url:'https://www.tienda-r.example/fila?x=1'});
      revOpen=true;revKind='missing';render();}""")
    await a.pg.wait_for_timeout(300)
    fila = a.pg.locator('.rvrow[data-lp="rf1"]')
    comprobar(await fila.locator('button', has_text='Ficha').count() == 0, 'sigue saliendo el botón «Ficha»')
    web = fila.locator('a.rvweb')
    comprobar(await web.count() == 1 and 'tienda-r.example' in await web.inner_text() and await web.get_attribute('href') == 'https://www.tienda-r.example/fila?x=1', 'falta el enlace a la web')
    await fila.locator('.rvname').click(); await a.pg.wait_for_timeout(300)
    comprobar(await a.pg.evaluate("prodKey===key('Fila de prueba')"), 'tocar el nombre no abre la ficha')


async def p_borrar_a_la_vista(a):
    """«Borrar» en rojo y dentro de la pantalla en Revisión (también con error de lectura) y en la ficha; al borrar se vuelve a Revisión."""
    await a.pg.set_viewport_size({'width': 380, 'height': 860})
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""()=>{const b={status:'pending',images:[],category:'Pruebas',store:'Tienda V',price:'10'};
      items.push({...b,id:'bv1',product:'Con error V',group:'Con error V',url:'https://v.example/1',checkErr:'blocked'},{...b,id:'bv2',product:'Dos V',group:'Dos V',url:'https://v.example/2'},{...b,id:'bv3',product:'Dos V',group:'Dos V',store:'Tienda W',url:'https://w.example/2'});
      revOpen=true;revKind='err';render();}""")
    await a.pg.wait_for_timeout(300)
    b = a.pg.locator('.rvrow[data-lp="bv1"] [data-act="del"]')
    caja = await b.bounding_box()
    comprobar(caja and caja['x'] >= 0 and caja['x'] + caja['width'] <= 380, f'«Borrar» se sale de la pantalla: {caja}')
    comprobar(await b.evaluate("e=>getComputedStyle(e).backgroundColor") == 'rgb(198, 40, 40)', '«Borrar» no está en rojo')
    await a.foto('revision-borrar')
    await a.pg.locator('.rvrow[data-lp="bv1"] .rvname').click(); await a.pg.wait_for_timeout(300)
    f = a.pg.locator('#view .pacts [data-act="del"][data-id="bv1"]')
    comprobar(await f.count() == 1 and await f.is_visible(), 'la ficha no enseña «Borrar»')
    await a.foto('ficha-borrar')
    await f.click(); comprobar(await a.pg.evaluate("items.some(i=>i.id==='bv1')"), 'se borra al primer toque')
    await f.click(); await a.pg.wait_for_timeout(400)
    r = await a.pg.evaluate("[items.some(i=>i.id==='bv1'),prodKey,revOpen,!!document.querySelector('#rvBack')]")
    comprobar(r == [False, None, True, True], f'no borra o no vuelve a Revisión: {r}')
    await a.pg.evaluate("()=>{prodKey=key('Dos V');render();}"); await a.pg.wait_for_timeout(200)
    comprobar(await a.pg.locator('#view .pacts .delred').count() == 0, 'con dos tiendas no debe salir un «Borrar» ambiguo arriba')


async def p_cestas_por_tienda(a):
    """Cestas: chips por tienda en la lista y dentro de la cesta; el filtro se conserva y se quita solo si la tienda ya no está."""
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""()=>{const b={status:'pending',images:[],category:'Pruebas',shipping:'0',currency:'EUR'};
      items.push({...b,id:'ct1',product:'Uno',group:'Uno',store:'Astro A',price:'10'},{...b,id:'ct2',product:'Dos',group:'Dos',store:'Astro B',price:'20'},{...b,id:'ct3',product:'Tres',group:'Tres',store:'Astro B',price:'5'});
      baskets={k1:{id:'k1',name:'Cesta uno',month:'',lines:[{i:'ct1',q:1},{i:'ct2',q:1}],at:1,c:1},k2:{id:'k2',name:'Cesta dos',month:'',lines:[{i:'ct3',q:1}],at:1,c:2}};csSwapNav();}""")
    await a.pg.wait_for_timeout(300)
    v = a.pg.locator('#view')
    comprobar(await v.locator('.cs-fchip').count() == 3, 'faltan chips de tienda en Mis cestas')
    await v.locator('.cs-fchip', has_text='Astro A').click(); await a.pg.wait_for_timeout(200)
    t = [x.strip() for x in await v.locator('.cs-card .cs-tx>b').all_inner_texts()]
    comprobar(t == ['Cesta uno'], f'la lista no filtra por tienda: {t}')
    await a.foto('cestas-por-tienda')
    await v.locator('[data-csopen="k1"]').click(); await a.pg.wait_for_timeout(200)
    t = await v.locator('.cs-shop h3').all_inner_texts()
    comprobar(t == ['Astro A'], f'la cesta no conserva el filtro: {t}')
    await a.foto('cesta-por-tienda')
    await v.locator('.cs-fchip', has_text='Todas').click(); await a.pg.wait_for_timeout(200)
    comprobar(await v.locator('.cs-shop').count() == 2, '«Todas» no quita el filtro')
    await v.locator('.cs-fchip', has_text='Astro A').click()
    r = await a.pg.evaluate("()=>{items.find(i=>i.id==='ct1').status='bought';render();return [csShopF,document.querySelectorAll('#view .cs-shop').length];}")
    comprobar(r == ['', 2], f'al comprar lo último de la tienda, el filtro deja la cesta vacía: {r}')


async def p_incompleto_viejo(a):
    """Un artículo con la marca «incompleto» antigua pero sin nada que falte no sale en «Datos incompletos»."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""()=>{const b={status:'pending',images:['data:image/png;base64,iVBORw0KGgo='],category:'Pruebas',store:'Tienda I',url:'https://tienda-i.example/x',description:'algo',shipping:'5',price:'10'};
      items.push({...b,id:'iv1',product:'Completo',incomplete:true},{...b,id:'iv2',product:'Sin portes',incomplete:true,shipping:''});
      const L=revData(true).find(r=>r.k==='missing').list.map(i=>i.id);return [L.includes('iv1'),L.includes('iv2')];}""")
    comprobar(r == [False, True], f'la marca vieja de incompleto cuenta mal: {r}')


async def p_urlkey_seguimiento(a):
    """El mismo enlace con parámetros de seguimiento distintos (_gl de Google, gclid…) es el mismo artículo."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""[urlKey('https://www.anareus.cz/gb/x/19815-bls.html?_gl=1*abc*_ga*MTI'),urlKey('https://anareus.cz/gb/x/19815-bls.html'),urlKey('https://t.example/p?id=3&gclid=z&gad_source=1')]""")
    comprobar(r[0] == r[1] and r[2] == 't.example/p?id=3', f'urlKey no limpia el seguimiento: {r}')


async def p_mismo_enlace_otro_nombre(a):
    """Mismo enlace aunque la tienda se lea con otro nombre: se sustituye y se queda el nombre que ya usabas."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{localStorage.setItem('apiKey','clave-de-prueba');cfg.key='clave-de-prueba';
      items.push({id:'mo1',status:'pending',images:[],product:'Sin leer · 1',store:'Tiendaitaca',url:'https://www.tienda-itaca.example/item/S1.html',price:0});
      window.askClaude=async o=>[{product:'Réplica S1',price:'349',shipping:'5',store:'Tienda Itaca Madrid'}];
      window.__log=[];const ss=window.setStatus;window.setStatus=(m,k)=>{__log.push(m);return ss(m,k);};
      location.hash='#import='+encodeURIComponent(JSON.stringify({u:'https://www.tienda-itaca.example/item/S1.html',t:'S1',x:'Réplica S1 349 €',i:[]}));
      await new Promise(r=>setTimeout(r,5000));const v=items.filter(i=>(i.url||'').includes('S1.html')&&(i.status||'pending')==='pending');
      localStorage.removeItem('apiKey');return [items.find(i=>i.id==='mo1').status,v.length,v[0]&&v[0].store,v.map(i=>[i.id,i.notes]),__log];}""")
    comprobar(r[:3] == ['discarded', 1, 'Tiendaitaca'], f'no sustituye con otro nombre de tienda: {r}')


async def p_monedas_revisadas(a):
    """«Revisar monedas»: lo convertido y ya revisado no vuelve a salir; lo convertido sin revisar sí."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""()=>{const b={status:'pending',images:[],category:'Pruebas',store:'Tienda M',price:'10'};
      items.push({...b,id:'mr1',product:'Revisado',orig:{currency:'USD',price:11,rate:1.1},curChecked:true},{...b,id:'mr2',product:'Sin revisar',orig:{currency:'USD',price:11,rate:1.1}});
      const ids=curSuspects().map(i=>i.id);return [ids.includes('mr1'),ids.includes('mr2')];}""")
    comprobar(r == [False, True], f'monedas revisadas mal: {r}')


async def p_marcador_alternativa(a):
    """El marcador en la página de una alternativa (status alt) la actualiza; no crea un pendiente repetido."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{localStorage.setItem('apiKey','clave-de-prueba');cfg.key='clave-de-prueba';
      items.push({id:'ma1',status:'alt',images:[],product:'Manija',store:'Tienda A',url:'https://tienda-a.example/manija',price:'18',shipping:'5',history:[]});
      window.askClaude=async o=>[{product:'Manija',price:'27,19',shipping:'5',availability:'Disponible'}];
      const n=items.length;location.hash='#import='+encodeURIComponent(JSON.stringify({u:'https://tienda-a.example/manija',t:'Manija',x:'Manija 27,19 €',i:[]}));
      await new Promise(r=>setTimeout(r,1500));localStorage.removeItem('apiKey');const it=items.find(i=>i.id==='ma1');return [items.length-n,it.status,num(it.price)];}""")
    comprobar(r == [0, 'alt', 27.19], f'la alternativa no se actualiza bien: {r}')


async def p_version_ajustes(a):
    """Ajustes enseña la versión de la app."""
    await a.abrir(extra=EXTRA)
    t = await a.pg.evaluate("document.getElementById('appVer').textContent")
    comprobar(t.startswith('Versión 20'), f'no se ve la versión: {t}')


async def p_diag_sync(a):
    """Diagnóstico de sincronización: guarda versión, nº de artículos y los que solo están en este aparato."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{const store={};fs={doc:p=>({set:async v=>{store[p]=v}})};me={uid:'u1'};
      const inCloud=new Set(items.slice(1).map(i=>i.id));await syncDiag(inCloud,1);const k=Object.keys(store)[0];const d=store[k];me=null;fs=null;
      return [k.startsWith('users/u1/private/diag_'),d.items===items.length,d.soloAqui.length,!!d.ver,typeof d.rev.missing];}""")
    comprobar(r == [True, True, 1, True, 'number'], f'diagnóstico mal: {r}')


async def p_precio_manual(a):
    """Anotar precio a mano (tiendas que no se leen): precio o % y fecha → historial; rebajas detectadas por fecha."""
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""()=>{items.push({id:'pm1',status:'pending',images:[],store:'Tienda Manual',category:'Pistolas',product:'Sin leer · 27/11, 01:57',group:'Sin leer · 27/11, 01:57',url:'https://tienda.example/pm',price:''});
      render();openProd(key('Sin leer · 27/11, 01:57'));}""")
    await a.pg.wait_for_timeout(300)
    comprobar(await a.n('.pacts [data-act=manual]') == 1, 'falta «Anotar precio» arriba en la ficha sin leer')
    await a.pg.click('.pacts [data-act=manual]'); await a.pg.wait_for_timeout(150)
    comprobar(not await a.pg.evaluate("document.getElementById('mpSheet').hidden"), 'no se abre la hoja de anotar precio')
    await a.pg.fill('#mpName', 'Pistola de prueba manual'); await a.pg.fill('#mpPrice', '129,95')
    comprobar('129,95' in await a.pg.inner_text('#mpPrev'), 'la vista previa no enseña el precio')
    await a.foto('precio-manual')
    await a.pg.click('#mpSave'); await a.pg.wait_for_timeout(250)
    it = await a.pg.evaluate("(({product,price,history})=>({product,price,n:history.length,src:history[0].src}))(items.find(i=>i.id==='pm1'))")
    comprobar(it == {'product': 'Pistola de prueba manual', 'price': '129,95', 'n': 1, 'src': 'manual'}, f'no guarda el precio a mano: {it}')
    comprobar(await a.pg.evaluate("!isUnread(items.find(i=>i.id==='pm1'))"), 'con nombre y precio ya no debería estar «sin leer»')
    # Registros de otros días: uno normal y el Black Friday de 2025 con un 20 % sobre el precio normal
    async def anotar(fecha, precio='', pct=''):
        await a.pg.evaluate("openManual('pm1')"); await a.pg.wait_for_timeout(100)
        await a.pg.fill('#mpDate', fecha)
        if precio: await a.pg.fill('#mpPrice', precio)
        if pct: await a.pg.fill('#mpPct', pct)
        await a.pg.click('#mpSave'); await a.pg.wait_for_timeout(200)
    await anotar('2025-10-15', precio='129,95')
    await anotar('2025-11-28', pct='20')
    h = await a.pg.evaluate("items.find(i=>i.id==='pm1').history.map(x=>[x.at.slice(0,10),x.price,x.pct||0])")
    comprobar([x[0] for x in h] == sorted(x[0] for x in h) and len(h) == 3, f'historial desordenado o incompleto: {h}')
    comprobar(any(x[0] == '2025-11-28' and abs(x[1] - 103.96) < 0.01 and x[2] == 20 for x in h), f'el % no se aplica sobre el precio normal: {h}')
    comprobar(await a.pg.evaluate("items.find(i=>i.id==='pm1').price") == '129,95', 'un registro antiguo no debe cambiar el precio actual')
    # Mismo día otra vez: corrige, no duplica
    await anotar(await a.pg.evaluate("todayIn()"), precio='119,95')
    comprobar(await a.pg.evaluate("items.find(i=>i.id==='pm1').history.length") == 3 and await a.pg.evaluate("items.find(i=>i.id==='pm1').price") == '119,95', 'anotar el mismo día debería corregir, no duplicar')
    # Fechas de rebajas
    ev = await a.pg.evaluate("""()=>{localStorage.setItem('birthday','10/03');shopSave(shopKeyName('Tienda Manual'),{name:'Tienda Manual',anniv:'15/09'});const it=items.find(i=>i.id==='pm1');
      return [bfDay(2025),eventsAt(new Date(2025,10,28,12).getTime(),it),eventsAt(new Date(2026,2,12,12).getTime(),it),eventsAt(new Date(2025,8,20,12).getTime(),it),eventsAt(new Date(2025,3,20,12).getTime(),it)];}""")
    comprobar(ev[0] == 28 and 'Black Friday' in ev[1] and 'Tu cumpleaños' in ev[2] and 'Aniversario de Tienda Manual' in ev[3] and ev[4] == [], f'fechas de rebajas mal: {ev}')
    await a.pg.evaluate("render();pTab='hist';openProd(key('Pistola de prueba manual'))"); await a.pg.wait_for_timeout(300)
    r = await a.pg.inner_text('.ptab[data-pt=hist]')
    comprobar('Black Friday 2025: −20 %' in r, f'no detecta la bajada de Black Friday: {r[:300]}')
    comprobar('Black Friday' in r.split('−20 %')[1], 'debería decir cuándo es el próximo Black Friday')
    # Quitar un registro anotado a mano
    await a.pg.evaluate("document.querySelectorAll('.ptab[data-pt=hist] details').forEach(d=>d.open=true)")
    vis = await a.pg.evaluate("(()=>{const b=document.querySelector('.hlist [data-mpdel]');const r=b.getBoundingClientRect();return [r.width,r.height,getComputedStyle(b).visibility]})()")
    comprobar(vis[0] > 0 and vis[1] > 0, f'el botón ✕ de quitar no se ve: {vis}')
    await a.pg.evaluate("document.querySelector('.hlist [data-mpdel]').click()"); await a.pg.wait_for_timeout(250)
    comprobar(await a.pg.evaluate("items.find(i=>i.id==='pm1').history.length") == 2, 'no quita el registro a mano')
    await a.pg.evaluate("localStorage.removeItem('birthday')")


async def p_accesorios_y_compra(a):
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""()=>{const b={status:'pending',images:[],store:'Taiwangun'};
      items.push({...b,id:'ac1',product:'Double Eagle M401',variant:'Negro',brand:'Double Eagle',category:'Escopetas',price:42},
        {...b,id:'ac2',product:'Magazine for shotgun M401',brand:'Double Eagle',category:'Cargadores',price:25},
        {...b,id:'ac3',product:'Double Eagle M401',variant:'Tan',brand:'Double Eagle',category:'Escopetas',price:44},
        {...b,id:'ac4',product:'Linterna táctica',category:'Accesorios',price:20,compat:'todas'});}""")
    # Comprar el cargador no propone la escopeta como alternativa
    r = await a.pg.evaluate("relation(items.find(i=>i.id==='ac2'),items.find(i=>i.id==='ac1'))")
    comprobar(r == '', f'el cargador y su escopeta salen como alternativas: {r!r}')
    comprobar(await a.pg.evaluate("relation(items.find(i=>i.id==='ac1'),items.find(i=>i.id==='ac3'))") == 'version', 'dos colores de la misma escopeta deberían ser versiones')
    # Detectar «Aplica a» por el modelo citado en el nombre
    p = await a.pg.evaluate("inferCompat().filter(x=>x.a.id==='ac2').map(x=>x.models)")
    comprobar(p and 'm401' in p[0], f'no detecta que el cargador es de la M401: {p}')
    await a.pg.evaluate("()=>{items.find(i=>i.id==='ac2').compat='M401';}")
    k = await a.pg.evaluate("[accKind(items.find(i=>i.id==='ac2')).k, accKind(items.find(i=>i.id==='ac4')).k, accessoriesFor(items.find(i=>i.id==='ac1')).map(x=>x.id)]")
    comprobar(k[0] == 'exclusive' and k[1] == 'general' and 'ac2' in k[2], f'clasificación de accesorios mal: {k}')
    # Comprar la escopeta: por defecto no mueve nada y avisa de sus accesorios pendientes
    await a.pg.evaluate("openBuy(items.find(i=>i.id==='ac1'))"); await a.pg.wait_for_timeout(200)
    comprobar(await a.pg.evaluate("buySel.size") == 0, 'al comprar, las versiones no deben venir marcadas')
    await a.pg.click('#buyOnly'); await a.pg.wait_for_timeout(300)
    st = await a.pg.inner_text('#statusTxt')
    comprobar(await a.pg.evaluate("items.find(i=>i.id==='ac2').status") == 'pending' and 'accesorio' in st, f'comprar la base ha tocado sus accesorios o no avisa: {st}')


async def p_descuento_fantasma(a):
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""()=>[fromClaude0({product:'Volcano',price:154.98,discount:84,discountType:'eur',code:''},'https://e.com/v').discount,
      fromClaude0({product:'X',price:100,discount:10,discountType:'pct',code:'HOLA10'},'https://e.com/x').discount]""")
    comprobar(r == [0, 10], f'la rebaja ya aplicada se cuenta como descuento: {r}')
    await a.pg.evaluate("""async()=>{localStorage.removeItem('fixDisc1');items.push({id:'df1',product:'Volcano',store:'AirsoftPro',price:154.98,discount:84,discountType:'eur',status:'pending',images:[],
      history:[{at:'2026-11-01T00:00:00Z',price:154.98},{at:'2026-11-26T00:00:00Z',price:70.98}]});await fixPhantomDiscounts();}""")
    r = await a.pg.evaluate("(()=>{const i=items.find(x=>x.id==='df1');return [calc(i).after,i.history.map(h=>h.price)]})()")
    comprobar(r == [154.98, [154.98, 154.98]], f'no corrige el precio ni el histórico: {r}')


async def p_vincular_comprado(a):
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""()=>{items.push({id:'vc1',product:'Chiappa Rhino Gold',store:'Action Army24',price:200,status:'bought',boughtAt:new Date().toISOString(),images:[]},
      {id:'vc2',product:'Chiappa Rhino 60DS Gold',store:'Zulu Tactical',price:190,status:'pending',images:[]});openLink(items.find(i=>i.id==='vc2'));}""")
    await a.pg.wait_for_timeout(200); await a.pg.fill('#lkQ', 'rhino gold'); await a.pg.wait_for_timeout(150)
    t = await a.pg.inner_text('#lkList')
    comprobar('Action Army24' in t and 'ya comprado' in t, f'al vincular no salen los ya comprados: {t[:200]}')
    await a.pg.evaluate("document.querySelector('#lkList [data-lk]').click()"); await a.pg.click('#lkGo'); await a.pg.wait_for_timeout(300)
    r = await a.pg.evaluate("(()=>{const a=items.find(i=>i.id==='vc1'),b=items.find(i=>i.id==='vc2');return [key(groupName(a))===key(groupName(b)),a.status]})()")
    comprobar(r == [True, 'bought'], f'no vincula con el comprado o le cambia el estado: {r}')


async def p_secciones(a):
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""()=>{window.__noSec=0;localStorage.removeItem('catSec');catSec={};const b={status:'pending',images:[],store:'T',price:10};
      items.push({...b,id:'sc1',product:'Bolas de golf',category:'Golf'},{...b,id:'sc2',product:'Tees',category:'Golf · Tees'},{...b,id:'sc3',product:'Glock',category:'Pistolas'});setNav('home');render();}""")
    await a.pg.wait_for_timeout(200)
    secs = await a.pg.evaluate("[...document.querySelectorAll('[data-sec]')].map(x=>x.dataset.sec)")
    comprobar('Golf' in secs and 'Airsoft' in secs, f'Inicio no enseña las secciones: {secs}')
    await a.foto('secciones')
    await a.pg.click('[data-sec=Golf]'); await a.pg.wait_for_timeout(200)
    cats = await a.pg.evaluate("[...document.querySelectorAll('.cattile[data-cat]')].map(x=>x.dataset.cat)")
    comprobar('Golf' in cats and 'Pistolas' not in cats, f'dentro de Golf salen categorías de airsoft: {cats}')
    await a.pg.click('[data-sec=""]'); await a.pg.wait_for_timeout(200)
    comprobar(await a.n('[data-sec=Airsoft]') == 1, 'el botón «Secciones» no vuelve')
    # Cambiar la sección de una categoría
    await a.pg.evaluate("()=>{setSec('Pistolas','Golf');render();}")
    comprobar(await a.pg.evaluate("secOf('Pistolas')") == 'Golf', 'no cambia la sección')
    # Categoría nueva sin reglas: Huerto se reconoce por el nombre; una desconocida de tienda sin temas es su propia sección
    await a.pg.evaluate("()=>{items.push({id:'sc4',product:'Romero',category:'Huerto',store:'Planeta Huerto',price:2.95,status:'pending',images:[]},{id:'sc5',product:'Taza',category:'Cachivaches',store:'X',price:5,status:'pending',images:[]});secCache=null;}")
    r = await a.pg.evaluate("[secOf('Huerto'),secOf('Cachivaches'),secOf('Cargadores'),secOf('Explosivos'),secOf('Bonsái')]")
    comprobar(r == ['Huerto', 'Cachivaches', 'Airsoft', 'Airsoft', 'Huerto'], f'secciones automáticas mal: {r}')
    comprobar(await a.pg.evaluate("secOf(NOCAT)") == 'Sin categoría', 'lo sin categoría acaba en una sección (Airsoft)')


async def p_importes(a):
    await a.abrir(extra=EXTRA)
    await a.pg.click('[data-nav=add]'); await a.pg.wait_for_timeout(200); await a.pg.click('#addLink'); await a.pg.wait_for_timeout(300)
    await a.pg.evaluate("document.getElementById('form').querySelectorAll('details').forEach(d=>d.open=true)")
    casos = {'fPrice': ('1299,5', '1.299,50'), 'fShip': ('6,250', '6,25'), 'fFree': ('1.000', '1.000'), 'fDisc': ('6.5', '6,50')}
    for id, (escrito, visto) in casos.items():
        await a.pg.evaluate("""([id,v])=>{const e=document.getElementById(id);e.scrollIntoView();e.focus();e.value=v;e.blur();}""", [id, escrito])
        r = await a.pg.input_value('#' + id)
        comprobar(r == visto, f'{id}: escrito «{escrito}» queda «{r}», debía ser «{visto}»')
    ancho = await a.pg.evaluate("document.getElementById('fShip').getBoundingClientRect().width")
    comprobar(ancho > 150, f'la casilla del envío es demasiado estrecha ({ancho:.0f}px)')
    await a.foto('importes')


async def p_costes(a):
    await a.abrir()
    await a.pg.evaluate("logUse('claude-haiku-4-5',{input_tokens:100000,output_tokens:20000,server_tool_use:{web_search_requests:2}})")
    await a.pg.click('#openSettings'); await a.pg.wait_for_timeout(300)
    t = await a.pg.inner_text('#costBox')
    comprobar('1 lectura' in t and '≈' in t, f'Ajustes no enseña el gasto de Claude: {t[:120]}')


async def p_suenos(a):
    extra = [
        {"id": "sx1", "product": "Minigun M134 de prueba", "store": "Tienda X", "url": "https://x.es/m", "price": 999, "shipping": 0, "discount": 0, "discountType": "eur", "category": "Ametralladoras", "status": "pending", "images": []},
        {"id": "sx2", "product": "Granada de 40 mm para MGL", "store": "Tienda X", "url": "https://x.es/g", "price": 20, "shipping": 0, "discount": 0, "discountType": "eur", "category": "Munición", "status": "pending", "images": []},
    ]
    await a.abrir(extra=extra)
    await a.pg.wait_for_timeout(800)
    n = await a.pg.evaluate("items.filter(i=>i.status==='dream').length")
    comprobar(n >= 19, f'no se han añadido los sueños: {n}')
    comprobar((await a.item('sx1'))['status'] == 'dream', 'la minigun que ya tenía apuntada no pasa a Sueños')
    comprobar((await a.item('sx2'))['status'] == 'pending', 'una granada (accesorio) no debe ir a Sueños')
    cz = await a.item('dream1-m134-airsoftshopcz')
    comprobar(cz['orig']['currency'] == 'CZK' and 1500 < cz['price'] < 4000, f'el precio en coronas no se convierte: {cz.get("price")}')
    pend = await a.pg.evaluate("groups('pending').some(g=>/M134-A2|ICS MGL/.test(g.name))")
    comprobar(not pend, 'los sueños no deben salir como pendientes')
    # Listas › Sueños
    await a.pg.click('#bnav [data-nav="lists"]'); await a.pg.wait_for_timeout(300)
    comprobar(await a.n('[data-list="dreams"]') == 1, 'falta la tarjeta Sueños en Listas')
    await a.pg.click('[data-list="dreams"]'); await a.pg.wait_for_timeout(300)
    filas = await a.n('.dreamrow')
    comprobar(filas >= 6, f'la pestaña Sueños enseña {filas} filas')
    await a.foto('suenos')
    # Sacar uno: vuelve a la lista
    k = await a.pg.evaluate("key('Minigun Classic Army M133 Mini Vulcan')")
    await a.pg.click(f'[data-dreamk="{k}"][data-dto="pending"]'); await a.pg.wait_for_timeout(300)
    comprobar((await a.item('dream1-m133-evike'))['status'] == 'pending', '«¡Lo quiero de verdad!» no lo devuelve a la lista')
    # Ficha: pasar a Sueños otra vez
    await a.pg.evaluate(f"openProd('{k}')"); await a.pg.wait_for_timeout(300)
    await a.pg.click(f'#view [data-dreamk="{k}"][data-dto="dream"]'); await a.pg.wait_for_timeout(300)
    comprobar((await a.item('dream1-m133-evike'))['status'] == 'dream', 'la ficha no lo pasa a Sueños')
    comprobar(await a.n(f'#view [data-dreamk="{k}"][data-dto="pending"]') == 1, 'la ficha no ofrece «Sacar de Sueños»')
    # Solo una vez: al recargar no se duplica ni se vuelve a añadir lo borrado
    await a.pg.evaluate("(async()=>{const it=items.find(i=>i.id==='dream1-m132-gunfire');it.status='discarded';await put('items',it);})()")
    await a.pg.reload(); await a.pg.wait_for_timeout(1500)
    n2 = await a.pg.evaluate("items.filter(i=>i.id.startsWith('dream1-')).length")
    comprobar(n2 == 18, f'al recargar hay {n2} sueños con id fijo (deberían seguir siendo 18)')
    comprobar((await a.item('dream1-m132-gunfire'))['status'] == 'discarded', 'al recargar se recupera un sueño descartado')


async def p_mis_cosas(a):
    base = {"shipping": 0, "discount": 0, "discountType": "eur", "images": [], "store": "Tienda X"}
    extra = [
        {**base, "id": "mc1", "product": "Rifle Kar98K de prueba", "platform": "Kar98K", "url": "https://x.es/k", "price": 200, "category": "Rifles", "status": "bought", "boughtAt": "2026-11-27T10:00:00Z"},
        {**base, "id": "mc2", "product": "Montura de visor de prueba", "compat": "Kar98K", "url": "https://x.es/m", "price": 45, "category": "Accesorios", "status": "pending", "prio": 1},
        {**base, "id": "mc3", "product": "Vainas de prueba", "compat": "Kar98K", "url": "https://x.es/v", "price": 10, "category": "Accesorios", "status": "bought", "boughtAt": "2026-11-27T10:00:00Z"},
        {**base, "id": "mc4", "product": "Bolas 0,30 de prueba", "url": "https://x.es/b", "price": 15, "category": "Munición", "status": "pending", "consumable": True},
        {**base, "id": "mc5", "product": "Tees de golf de prueba", "url": "https://x.es/t", "price": 5, "category": "Golf", "status": "bought", "consumable": True, "boughtAt": "2026-11-01T10:00:00Z"},
    ]
    await a.abrir(extra=extra)
    await a.pg.click('#bnav [data-nav="buys"]'); await a.pg.wait_for_timeout(300)
    comprobar(await a.n('#tab-gear:not([hidden])') == 1, 'falta la pestaña «Mis cosas» en Compras')
    await a.pg.click('#tab-gear'); await a.pg.wait_for_timeout(300)
    t = await a.pg.inner_text('#view')
    comprobar('Rifle Kar98K de prueba' in t, 'el rifle comprado no sale en Mis cosas')
    comprobar('Mejoras y accesorios por comprar' in t and 'Montura de visor de prueba' in t, 'la montura pendiente no sale como mejora del rifle')
    comprobar('Ya los tienes' in t and 'Vainas de prueba' in t, 'las vainas compradas no salen como «ya los tienes»')
    comprobar('Consumibles generales' in t and 'Bolas 0,30 de prueba' in t and 'Tees de golf de prueba' in t, 'faltan los consumibles generales')
    await a.foto('mis_cosas')
    await a.pg.click('[data-gearadd="mc1"]'); await a.pg.wait_for_timeout(400)
    comprobar(await a.pg.input_value('#fCompat') == 'Kar98K', 'el editor no trae «Aplica a» de la cosa')


async def p_buscar_todo(a):
    base = {"shipping": 0, "discount": 0, "discountType": "eur", "images": [], "store": "Tienda X", "category": "Granadas"}
    extra = [
        {**base, "id": "bt1", "product": "Mina Zorblax pendiente", "url": "https://x.es/1", "price": 30, "status": "pending"},
        {**base, "id": "bt2", "product": "Mina Zorblax comprada", "url": "https://x.es/2", "price": 40, "status": "bought", "boughtAt": "2026-11-20T10:00:00Z"},
        {**base, "id": "bt3", "product": "Mina Zorblax alternativa", "url": "https://x.es/3", "price": 41, "status": "alt", "altOf": "bt2"},
        {**base, "id": "bt4", "product": "Mina Zorblax descartada", "url": "https://x.es/4", "price": 50, "status": "discarded", "discardReason": "cara"},
    ]
    await a.abrir(extra=extra)
    await a.pg.click('#bnav [data-nav="explore"]'); await a.pg.wait_for_timeout(300)
    await a.pg.fill('#q', 'zorblax'); await a.pg.wait_for_timeout(600)
    t = await a.pg.inner_text('#view')
    comprobar('Mina Zorblax pendiente' in t and 'Ya lo tienes' in t and 'Mina Zorblax comprada' in t and 'descartada' not in t, 'al buscar, lo comprado debe salir siempre y lo descartado solo con su casilla')
    await a.pg.evaluate("document.querySelector('#moreF').open=true")
    await a.pg.check('#inclOwned'); await a.pg.wait_for_timeout(300)
    t = await a.pg.inner_text('#view')
    comprobar('Ya lo tienes' in t and 'Mina Zorblax comprada' in t and 'Mina Zorblax alternativa' in t, 'no salen comprados y alternativas')
    comprobar('descartada' not in t, 'no deben salir descartados sin su casilla')
    await a.pg.click('[data-incldisc]'); await a.pg.wait_for_timeout(300)
    t = await a.pg.inner_text('#view')
    comprobar('En descartados' in t and 'Mina Zorblax descartada' in t and 'cara' in t, 'no salen los descartados')
    await a.foto('buscar_todo')
    await a.pg.reload(); await a.pg.wait_for_timeout(1200)
    comprobar(await a.pg.evaluate("document.querySelector('#inclOwned').checked&&document.querySelector('#inclDisc').checked"), 'las casillas no se recuerdan')
async def p_suenos_fotos(a):
    viejo = {"id": "dream1-m133-gunfire", "product": "Réplica del cañón M133 Mini Vulcan", "store": "Gunfire", "url": "https://gunfire.com/es/products/replica-del-canon-m133-mini-vulcan-1152231698.html", "price": 0, "shipping": 0, "discount": 0, "discountType": "eur", "category": "Ametralladoras", "group": "Minigun Classic Army M133 Mini Vulcan", "status": "dream", "dreamAt": "2026-11-30T16:50:00Z", "images": []}
    await a.abrir(extra=[viejo])
    await a.pg.wait_for_timeout(800)
    it = await a.item('dream1-m133-gunfire')
    comprobar(len(it.get('images') or []) == 1 and abs(it['price'] - 1512.5) < 0.01, f'el sueño sembrado sin foto no se completa: {it.get("images")} {it.get("price")}')
    nuevo = await a.item('dream1-m134-airsoftshopcz')
    comprobar(len(nuevo.get('images') or []) == 1, 'los sueños nuevos no traen foto')
    sin = await a.pg.evaluate("items.filter(i=>i.id.startsWith('dream1-')&&!(i.images||[]).length).map(i=>i.id)")
    comprobar(sin == ['dream1-mgl-suministros'], f'sueños sin foto: {sin}')


async def p_directorio(a):
    await a.abrir()
    await a.pg.evaluate("(async()=>{localStorage.removeItem('seed_shopsgolf1');await seedShopsGolf();render();})()")
    await a.pg.wait_for_timeout(800)
    dec = await a.pg.evaluate("shopRecK('decathlon')")
    comprobar(dec and dec.get('topics') == 'Golf', f'Decathlon no queda en Golf: {dec}')
    for gid in ('golf1-bolas-inesis-distance-100', 'golf1-red-practica-inesis'):
        it = await a.item(gid)
        comprobar(it and it['status'] == 'pending' and it['category'] == 'Golf' and len(it['images']) == 1, f'falta el artículo de golf {gid}')
    # Una ficha que ya existe no se pisa: solo se le añaden temas
    await a.pg.evaluate("(async()=>{await shopSave('airsoftpro',{notes:'mi nota',topics:'Radio'});localStorage.removeItem('seed_shopsgolf1');await seedShopsGolf();})()")
    await a.pg.wait_for_timeout(300)
    ap = await a.pg.evaluate("shopRecK('airsoftpro')")
    comprobar(ap['notes'] == 'mi nota' and 'Radio' in ap['topics'] and 'Airsoft' in ap['topics'], f'se pisa la ficha de la tienda: {ap}')
    n = await a.pg.evaluate("items.filter(i=>i.id.startsWith('golf1-')).length")
    comprobar(n == 2, f'los de golf se duplican: {n}')
    # Directorio en Tiendas
    await a.pg.click('#bnav [data-nav="explore"]'); await a.pg.wait_for_timeout(200)
    await a.pg.click('#tab-shops'); await a.pg.wait_for_timeout(300)
    await a.pg.evaluate("document.getElementById('dirBox').open=true")
    t = await a.pg.inner_text('#dirBox')
    comprobar('Golf' in t and 'Decathlon' in t and 'Airsoft' in t, f'el directorio no enseña los temas: {t[:200]}')
    await a.foto('directorio')
    await a.pg.click('[data-shopcard="decathlon"]'); await a.pg.wait_for_timeout(300)
    v = await a.pg.input_value('#td_topics')
    comprobar(v == 'Golf', f'la ficha no enseña los temas: {v}')
    await a.pg.click('[data-addtopic="Huerto"]')
    await a.pg.click('#tdSave'); await a.pg.wait_for_timeout(300)
    comprobar((await a.pg.evaluate("shopRecK('decathlon').topics")) == 'Golf, Huerto', 'no se guardan los temas elegidos')


async def p_buscar_tiendas(a):
    base = {"shipping": 0, "discount": 0, "discountType": "eur", "images": [], "category": "Cargadores"}
    extra = [
        {**base, "id": "ks1", "product": "Cargador Zorblax G23 pendiente", "brand": "Tokyo Marui", "mpn": "173607", "store": "Tienda Uno", "url": "https://tiendauno.es/cargador-g23", "price": 22, "status": "pending"},
        {**base, "id": "ks9", "product": "Otra cosa", "store": "Tienda USA", "url": "https://tiendausa.com/otra", "price": 10, "status": "bought", "outsideEU": True},
        {**base, "id": "ks2", "product": "Pistola Zorblax", "store": "Tienda Dos", "url": "https://www.tiendados.com/pistola", "price": 90, "status": "bought", "category": "Pistolas"},
    ]
    sent = {}
    offers = {"offers": [
        {"shop": "Tienda Dos", "product": "Cargador Zorblax G23", "price": 19.5, "currency": "EUR", "orig": 24, "availability": "En stock", "url": "https://www.tiendados.com/cargador-g23"},
        {"shop": "Tienda Uno", "product": "Cargador Zorblax G23", "price": 22, "currency": "EUR", "availability": "Agotado", "url": "https://tiendauno.es/cargador-g23"},
        {"shop": "Tienda USA", "product": "Cargador Zorblax G23 USA", "price": 15, "currency": "USD", "availability": "En stock", "url": "https://tiendausa.com/cargador"},
        {"shop": "Ajena", "product": "Cargador pirata", "price": 5, "currency": "EUR", "url": "https://ajena.com/x"},
        {"shop": "Mala", "product": "Truco <img src=x onerror=alert(1)>", "price": 1, "currency": "EUR", "url": "javascript:alert(1)"},
    ]}
    async def fake(route):
        sent['body'] = route.request.post_data
        await route.fulfill(status=200, content_type='application/json', body=json.dumps({"content": [{"type": "text", "text": json.dumps(offers)}]}))
    await a.abrir(extra=extra)
    await a.pg.route('https://api.anthropic.com/**', fake)
    await a.pg.evaluate("localStorage.setItem('apiKey','clave-de-prueba');cfg.key='clave-de-prueba'")
    await a.pg.click('#bnav [data-nav="explore"]'); await a.pg.wait_for_timeout(300)
    await a.pg.fill('#q', 'cargador g23'); await a.pg.wait_for_timeout(500)
    comprobar(await a.n('[data-ksopen]') >= 1, 'no sale «Buscar en mis tiendas» al buscar')
    await a.pg.click('.ksbar [data-ksopen]'); await a.pg.wait_for_timeout(900)
    body = json.loads(sent.get('body') or '{}')
    tool = (body.get('tools') or [{}])[0]
    comprobar(tool.get('type', '').startswith('web_search') and set(tool.get('allowed_domains', [])) >= {'tiendauno.es', 'tiendados.com'}, f'no busca solo en mis tiendas: {tool}')
    comprobar('cargador g23' in json.dumps(body), 'no busca lo escrito')
    t = await a.pg.inner_text('#ksRes')
    comprobar('Tienda Dos' in t and '19,50' in t, f'no enseña el resultado de la tienda: {t}')
    comprobar('pirata' not in t and 'Truco' not in t, 'enseña tiendas que no son mías o enlaces no válidos')
    comprobar(t.index('Tienda Dos') < t.index('Tienda Uno'), 'lo agotado debe ir después')
    comprobar('ya en tu lista' in t, 'no marca lo que ya tengo')
    comprobar('con IVA de importación' in t, 'a lo de fuera de la UE no le suma el IVA de importación')
    await a.foto('buscar_tiendas')
    comprobar(await a.n('#ksRes [data-ksadd]') == 2, 'falta el botón Añadir')
    # desde la ficha: busca también por código (Tokyo Marui: referencia de 6 cifras → JAN)
    await a.pg.click('#ksCancel'); await a.pg.wait_for_timeout(200)
    await a.pg.evaluate("[...document.querySelectorAll('[data-open]')].find(x=>/Zorblax G23/.test(x.textContent)).click()"); await a.pg.wait_for_timeout(400)
    sent.clear()
    await a.pg.click('.pacts [data-ksopen]'); await a.pg.wait_for_timeout(900)
    b = sent.get('body') or ''
    comprobar('173607' in b and '4952839173607' in b, 'desde la ficha no busca por código')
    comprobar('inglés' in b, 'no pide buscar en varios idiomas')
    t = await a.pg.inner_text('#ksRes')
    comprobar('el más barato' in t and t.index('el más barato') < t.index('Tienda Dos'), 'no marca el más barato')


async def p_mismo_producto(a):
    base = {"shipping": 0, "discount": 0, "discountType": "eur", "images": [], "category": "Subfusiles", "status": "pending"}
    extra = [
        {**base, "id": "mp1", "product": "FULL AUTO MAC11", "brand": "Tokyo Marui", "variant": "Retroceso eléctrico (EBB)", "store": "Tienda Cara", "url": "https://cara.es/mac11", "price": 54.18, "shipping": 11.43},
        {**base, "id": "mp2", "product": "Réplica EBB MAC11 Tokyo Marui", "brand": "Tokyo Marui", "variant": "Negra", "store": "Tienda Barata", "url": "https://barata.es/mac11", "price": 36.79, "shipping": 5},
        {**base, "id": "mp3", "product": "Cargador MAC11 Tokyo Marui", "brand": "Tokyo Marui", "store": "Tienda Barata", "url": "https://barata.es/cargador-mac11", "price": 12, "category": "Cargadores"},
    ]
    await a.abrir(extra=extra)
    await a.pg.evaluate("openProd(key(groupName(items.find(i=>i.id==='mp1'))))"); await a.pg.wait_for_timeout(400)
    t = await a.pg.inner_text('#view')
    comprobar('¿Es el mismo producto?' in t and 'Réplica EBB MAC11' in t, 'no propone el mismo producto con otro nombre')
    comprobar('más barato' in t, 'no dice que el otro es más barato')
    comprobar('Cargador MAC11' not in t.split('¿Es el mismo producto?')[1].split('Avísame')[0], 'propone un accesorio como si fuera la réplica')
    await a.foto('mismo_producto')
    await a.pg.click('[data-samelink]'); await a.pg.wait_for_timeout(400)
    g = await a.pg.evaluate("[groupName(items.find(i=>i.id==='mp1')),groupName(items.find(i=>i.id==='mp2'))]")
    comprobar(g[0] == g[1], f'no los vincula: {g}')
    t = await a.pg.inner_text('#view')
    comprobar('41,79' in t, 'la ficha no enseña el total más barato tras vincular')
    comprobar('¿Es el mismo producto?' not in t, 'sigue proponiendo tras vincular')


async def p_categoria_todas(a):
    base = {"shipping": 0, "discount": 0, "discountType": "eur", "images": []}
    extra = [
        {**base, "id": "ct1", "product": "Fusil Zorblax", "group": "Fusil Zorblax", "store": "A", "url": "https://a.es/z", "price": 300, "category": "Rifles", "status": "pending"},
        {**base, "id": "ct2", "product": "Fusil Zorblax", "group": "Fusil Zorblax", "store": "B", "url": "https://b.es/z", "price": 280, "category": "Rifles", "status": "alt"},
        {**base, "id": "ct3", "product": "Fusil Zorblax", "group": "Fusil Zorblax", "store": "C", "url": "https://c.es/z", "price": 290, "category": "Fusiles de asalto", "sub": "AEG", "status": "pending"},
    ]
    await a.abrir(extra=extra)
    await a.pg.evaluate("openProd(key('Fusil Zorblax'))"); await a.pg.wait_for_timeout(400)
    comprobar('Categorías distintas' in await a.pg.inner_text('#view'), 'no avisa de categorías distintas')
    await a.pg.evaluate("[...document.querySelectorAll('.badbox button')].find(b=>/Fusiles de asalto/.test(b.textContent)).click()"); await a.pg.wait_for_timeout(400)
    comprobar('Categorías distintas' not in await a.pg.inner_text('#view'), 'tras elegir categoría el aviso no se va (no cambia las compradas/alternativas)')


async def p_fusion_comprados(a):
    base = {"shipping": 0, "discount": 0, "discountType": "eur", "images": [], "category": "Rifles", "store": "Tienda X"}
    extra = [
        {**base, "id": "fc1", "product": "Fusil Zorblax", "url": "https://x.es/fusil", "price": 349, "paid": 349, "status": "bought", "boughtAt": "2026-10-27T10:00:00Z"},
        {**base, "id": "fc2", "product": "FUSIL ZORBLAX", "url": "https://www.x.es/fusil/", "price": 349, "paid": 349, "status": "bought", "boughtAt": "2026-11-30T10:00:00Z"},
        {**base, "id": "fc3", "product": "Bolas", "url": "https://x.es/bolas", "price": 10, "paid": 10, "status": "bought", "buyNote": "Pedido 1", "category": "Munición"},
        {**base, "id": "fc4", "product": "Bolas", "url": "https://x.es/bolas", "price": 10, "paid": 10, "status": "bought", "buyNote": "Pedido 2", "category": "Munición"},
    ]
    await a.abrir(extra=extra)
    r = await a.pg.evaluate("""async()=>{await autoFuseSameUrl();const live=items.filter(i=>i.status!=='discarded');
      const f=live.filter(i=>/zorblax/i.test(i.product));const b=live.filter(i=>i.product==='Bolas');return [f.length,f[0]&&f[0].status,f[0]&&f[0].boughtAt,b.length];}""")
    comprobar(r[0] == 1 and r[1] == 'bought' and r[2].startswith('2026-10-27'), f'dos compradas con el mismo enlace no se juntan bien: {r}')
    comprobar(r[3] == 2, 'junta dos compras de verdad (pedidos distintos)')


async def p_vincular_accesorios(a):
    base = {"shipping": 0, "discount": 0, "discountType": "eur", "images": [], "store": "Tienda X"}
    extra = [
        {**base, "id": "va1", "product": "Pistola Zorblax P08", "platform": "Zorblax P08", "url": "https://x.es/p1", "price": 100, "category": "Pistolas", "status": "bought"},
        {**base, "id": "va2", "product": "Pistola Quimby M9", "platform": "Quimby M9", "url": "https://x.es/p2", "price": 120, "category": "Pistolas", "status": "pending"},
        {**base, "id": "va3", "product": "Cargador universal Frodo", "url": "https://x.es/c1", "price": 20, "category": "Cargadores", "status": "pending"},
        {**base, "id": "va4", "product": "Funda Gandalf", "url": "https://x.es/c2", "price": 15, "category": "Accesorios", "status": "pending", "compat": "Zorblax P08"},
    ]
    await a.abrir(extra=extra)
    await a.pg.evaluate("openProd(key(groupName(items.find(i=>i.id==='va1'))))"); await a.pg.wait_for_timeout(300)
    await a.pg.click('.pacts [data-vincacc]'); await a.pg.wait_for_timeout(300)
    comprobar(await a.pg.is_visible('#vaSheet'), 'no abre la hoja de vincular accesorios')
    pre = await a.pg.evaluate("[...document.querySelectorAll('#vaAccList input:checked')].map(i=>i.value)")
    comprobar(any('gandalf' in v for v in pre), f'no marca los accesorios ya vinculados: {pre}')
    await a.pg.evaluate("[...document.querySelectorAll('#vaAccList label')].find(l=>/Frodo/.test(l.textContent)).querySelector('input').click()")
    await a.pg.evaluate("[...document.querySelectorAll('#vaRepList label')].find(l=>/Quimby/.test(l.textContent)).querySelector('input').click()")
    await a.foto('vincular_accesorios')
    await a.pg.click('#vaGo'); await a.pg.wait_for_timeout(400)
    c = await a.pg.evaluate("[items.find(i=>i.id==='va3').compat,items.find(i=>i.id==='va4').compat]")
    comprobar('Zorblax P08' in c[0] and 'Quimby M9' in c[0], f'el cargador no queda vinculado a las dos réplicas: {c}')
    t = await a.pg.inner_text('#view')
    comprobar('accesorios ↓' in t and 'Sus accesorios en tu lista' in t and 'Frodo' in t.split('Sus accesorios en tu lista')[1], 'la ficha de la réplica no enseña sus accesorios (ni el atajo arriba)')
    comprobar('Quimby M9' in c[1] and 'Zorblax P08' in c[1], f'la funda pierde o no gana vínculos: {c}')
    # desmarcar desde una réplica lo desvincula
    await a.pg.evaluate("openVincAcc(items.find(i=>i.id==='va2'))"); await a.pg.wait_for_timeout(200)
    await a.pg.evaluate("[...document.querySelectorAll('#vaAccList label')].find(l=>/Gandalf/.test(l.textContent)).querySelector('input').click()")
    await a.pg.click('#vaGo'); await a.pg.wait_for_timeout(300)
    c = await a.pg.evaluate("items.find(i=>i.id==='va4').compat")
    comprobar('Quimby' not in c and 'Zorblax P08' in c, f'desmarcar no desvincula bien: {c}')


async def p_cupon_aparte(a):
    base = {"shipping": 0, "discount": 0, "discountType": "eur", "images": [], "category": "Subfusiles", "store": "Tienda X"}
    extra = [
        {**base, "id": "cp1", "product": "Subfusil Zorblax", "url": "https://x.es/z", "price": 100, "discount": 5, "discountType": "pct", "code": "ZORB5", "status": "pending"},
        {**base, "id": "cp2", "product": "Subfusil Quimby", "url": "https://x.es/q", "price": 100, "discount": 5, "discountType": "pct", "code": "QUIM5", "status": "bought", "paid": 95},
    ]
    await a.abrir(extra=extra)
    r = await a.pg.evaluate("[calc(items.find(i=>i.id==='cp1')).total, calc(items.find(i=>i.id==='cp1')).coupon&&calc(items.find(i=>i.id==='cp1')).coupon.total, calc(items.find(i=>i.id==='cp2')).total]")
    comprobar(abs(r[0]-100) < 0.01 and abs(r[1]-95) < 0.01, f'el cupón no debe entrar en el total de lo pendiente: {r}')
    comprobar(abs(r[2]-95) < 0.01, f'en lo comprado el cupón sí cuenta: {r}')
    await a.pg.evaluate("openProd(key('Subfusil Zorblax'))"); await a.pg.wait_for_timeout(300)
    t = await a.pg.inner_text('#view')
    comprobar('ZORB5' in t and 'sujeto a comprobar' in t and '95,00' in t, 'la ficha no enseña el cupón aparte')
    await a.pg.evaluate("openProd(key('Subfusil Quimby'))"); await a.pg.wait_for_timeout(300)
    comprobar('Lo compraste por' in await a.pg.inner_text('#view'), 'en algo ya comprado debe decir lo que pagaste')


async def p_ficha_comprada_botones(a):
    base = {"shipping": 0, "discount": 0, "discountType": "eur", "images": [], "store": "Tienda X"}
    extra = [
        {**base, "id": "fb1", "product": "Subfusil Zorblax 1928", "platform": "Zorblax 1928", "url": "https://x.es/s", "price": 120, "paid": 114, "category": "Subfusiles", "status": "bought"},
        {**base, "id": "fb2", "product": "Subfusil Zorblax 1928", "url": "https://y.es/s", "price": 200, "category": "Subfusiles", "status": "alt"},
        {**base, "id": "fb3", "product": "Tambor Frodo", "compat": "Zorblax 1928", "url": "https://x.es/t", "price": 30, "category": "Cargadores", "status": "pending"},
    ]
    await a.abrir(extra=extra)
    await a.pg.evaluate("openProd(key('Subfusil Zorblax 1928'))"); await a.pg.wait_for_timeout(400)
    comprobar(await a.n('[data-vincacc]') >= 1, 'en una réplica comprada no sale «Vincular accesorios»')
    comprobar(await a.n('[data-accjump]') == 1, 'en una réplica comprada no sale el atajo a sus accesorios')
    await a.foto('ficha_comprada')


async def p_compra_ver_ficha(a):
    base = {"shipping": 0, "discount": 0, "discountType": "eur", "images": [], "store": "Tienda X"}
    extra = [{**base, "id": "cv1", "product": "Fusil Quimbo 44", "url": "https://x.es/q", "price": 90, "paid": 85, "category": "Fusiles", "status": "bought", "boughtAt": "2026-11-20T10:00:00Z"}]
    await a.abrir(extra=extra)
    await a.pg.click('#bnav [data-nav="buys"]'); await a.pg.wait_for_timeout(300)
    await a.pg.click('#tab-done'); await a.pg.wait_for_timeout(300)
    b = a.pg.locator('.buyrow:has-text("Fusil Quimbo 44") [data-open]')
    comprobar(await b.count() >= 1, 'una compra no tiene botón «Ver ficha»')
    await b.first.click(); await a.pg.wait_for_timeout(400)
    comprobar(await a.pg.evaluate("prodKey===key('Fusil Quimbo 44')"), '«Ver ficha» no abre la ficha')


async def p_ficha_planta(a):
    await a.abrir(extra=EXTRA)
    await a.pg.click('[data-nav=add]'); await a.pg.wait_for_timeout(200); await a.pg.click('#addLink'); await a.pg.wait_for_timeout(300)
    await a.pg.evaluate("()=>{F('fCategory').value='Huerto';F('fCategory').dispatchEvent(new Event('input'));}")
    vis = await a.pg.evaluate("[!$('#specBox').hidden,$('#specTitle').textContent,!$('#gpPaste').hidden,F('sp_plSun').closest('.f').hidden,F('sp_system').closest('.f').hidden]")
    comprobar(vis == [True, 'Ficha de la planta', True, False, True], f'Huerto no enseña la ficha de planta: {vis}')
    txt = """{
  // === IDENTIFICACIÓN ===
  id: 'romero',   // ID único interno
  name: 'Romero', scientificName: 'Salvia rosmarinus', family: 'Lamiaceae',
  plantingSpaceCm: 60, water: 'low', sun: 'direct',
  methods: [ { type: 'seed', months: ['Feb', 'Mar'] }, { type: 'transplant', months: ['Mar', 'Abr', 'Sep', 'Oct'] } ],
  companions: ['tomillo', 'salvia'], antagonists: [],
  lifecycle: 'perennial', foliage: 'evergreen', flowerColor: ["Azul", "Lila"], habit: 'bushy', usdaZones: { min: 8, max: 10 },
  specialTreatment: ["Poda de formacion anual"], exotic: false,
  care: [ "Minimo riego", "Suelo pobre y drenado", "Tolera sequia" ],
  tips: [ "Repele plagas", "Atrae polinizadores", "Puede vivir 15+ anos" ],
  color: '#65a30d'
}"""
    ok = await a.pg.evaluate("t=>gpApply(t)", txt)
    comprobar(ok, 'no lee la ficha pegada')
    sp = await a.pg.evaluate("readSpecs()")
    esper = {'plSci': 'Salvia rosmarinus', 'plSpace': '60', 'plWater': 'Poco', 'plSun': 'Sol directo', 'plSow': 'Feb, Mar', 'plTrans': 'Mar, Abr, Sep, Oct',
             'plFriends': 'tomillo, salvia', 'plCycle': 'Vivaz (perenne)', 'plUsda': '8–10', 'plExotic': 'No', 'plCare': 'Minimo riego; Suelo pobre y drenado; Tolera sequia', 'plGpId': 'romero'}
    mal = {k: sp.get(k) for k, v in esper.items() if sp.get(k) != v}
    comprobar(not mal, f'campos mal: {mal}')
    comprobar(await a.pg.input_value('#fProduct') == 'Romero', 'no pone el nombre')
    await a.foto('ficha_planta')
    # En la ficha del producto: datos y enlace
    await a.pg.evaluate("()=>{items.push({id:'pl1',product:'Romero',category:'Huerto',store:'T',price:3,status:'pending',images:[],specs:readSpecs()});closeForm();setNav('home');openProd(key(groupName(items.find(i=>i.id==='pl1'))));pTab='tech';render();}")
    await a.pg.wait_for_timeout(300)
    html = await a.pg.evaluate("document.body.innerHTML")
    comprobar('Salvia rosmarinus' in html and 'Garden Planner' in html, 'la ficha del producto no enseña la planta')


async def p_huerto_categorias(a):
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{window.__noSec=0;const b={status:'pending',images:[],store:'Planeta Huerto',price:3};
      items.push({...b,id:'hc1',product:'Ficus Ginseng bonsái 8 años',category:'Huerto'},{...b,id:'hc2',product:'Semillas de tomate cherry',category:'Huerto'},
        {...b,id:'hc3',product:'Romero en maceta 13 cm',category:'Huerto'},{...b,id:'hc4',product:'Manguera extensible 15 m',category:'Huerto'});
      await plantRecat();secCache=null;return ['hc1','hc2','hc3','hc4'].map(id=>items.find(i=>i.id===id).category).concat(['Plantones','Semillas','Bonsái'].map(secOf));}""")
    comprobar(r == ['Bonsái', 'Semillas', 'Plantones', 'Huerto', 'Huerto', 'Huerto', 'Huerto'], f'reparto de Huerto mal: {r}')
    subs = await a.pg.evaluate("['hc1','hc2','hc3','hc4'].map(id=>items.find(i=>i.id===id).sub)")
    comprobar(subs == ['Árboles formados', 'Hortícolas', 'Aromáticas', 'Riego'], f'subcategorías de Huerto mal: {subs}')
    await a.pg.evaluate("async()=>{items.push({id:'hc5',product:'Maceta de barro 30 cm',category:'Huerto',status:'pending',images:[],store:'T',price:4});await plantRecat();}")
    comprobar(await a.pg.evaluate("[items.find(i=>i.id==='hc5').category,items.find(i=>i.id==='hc5').sub]") == ['Huerto', 'Macetas y jardineras'], 'una maceta vacía acaba en Plantones')
    # Borrar desde Editar (doble toque)
    await a.pg.evaluate("()=>{setNav('home');openForm(items.find(i=>i.id==='hc4'));}")
    await a.pg.click('#fDel'); await a.pg.click('#fDel'); await a.pg.wait_for_timeout(200)
    comprobar(await a.pg.evaluate("!items.some(i=>i.id==='hc4')&&$('#form').hidden"), 'Borrar en Editar no borra')
    comprobar(await a.pg.evaluate("isPlantCat('Bonsái')&&isPlantCat('Plantones')"), 'Bonsái/Plantones no sacan la ficha de planta')


async def p_reservas_dos_cuentas(a):
    """Reservas «Lo compro yo» con dos cuentas (nube simulada): Bea reserva un regalo de Ana; Carmen lo ve reservado; Ana solo lo ve si el regalo es para otra persona."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{const store={};
      const col=(p)=>({doc:id=>({collection:c=>col(p+'/'+id+'/'+c),set:async v=>{store[p+'/'+id]=v},delete:async()=>{delete store[p+'/'+id]}})});
      fs={collection:c=>col(c)};
      const regalo={id:'rg1',product:'Juego de mesa',store:'Tienda',price:30,shipping:0,discount:0,discountType:'eur',category:'Juguetes',status:'pending',images:[],people:'Davinia',_viewers:['bea@ejemplo.es','carmen@ejemplo.es']};
      const deseo={id:'rg2',product:'Libro de Ana',store:'Tienda',price:20,shipping:0,discount:0,discountType:'eur',category:'Libros',status:'pending',images:[],_viewers:['bea@ejemplo.es','carmen@ejemplo.es']};
      const o={name:'Ana',items:new Map([['rg1',regalo],['rg2',deseo]]),resv:new Map()};
      sharedOwners.clear();sharedOwners.set('uAna',o);
      me={uid:'uBea',email:'Bea@Ejemplo.es',displayName:'Bea López'};setNav('lists');tab='shared';listHome=false;space='mine';render();await new Promise(r=>setTimeout(r,50));
      const out={};out.botones=document.querySelectorAll('[data-resv]').length;
      document.querySelector('[data-resv][data-rid="rg1"]').click();await new Promise(r=>setTimeout(r,80));
      document.querySelector('[data-resv][data-rid="rg2"]').click();await new Promise(r=>setTimeout(r,80));
      out.r1=store['reservations/uAna/items/rg1'];out.r2=store['reservations/uAna/items/rg2'];
      Object.entries(store).forEach(([k,v])=>o.resv.set(k.split('/').pop(),v));render();
      out.miBoton=document.querySelector('[data-resv][data-rid="rg1"]').textContent;
      // Carmen (otra cuenta que ve lo mismo)
      me={uid:'uCar',email:'carmen@ejemplo.es',displayName:'Carmen'};render();
      out.carmen=[...document.querySelectorAll('.chip.resv')].map(x=>x.textContent);out.carmenBotones=document.querySelectorAll('[data-resv]').length;
      // Ana (dueña): solo recibe las reservas con hideOwner==false (lo hace la consulta de listenMyResv y la regla)
      me={uid:'uAna',email:'ana@ejemplo.es',displayName:'Ana'};
      myResv.clear();Object.entries(store).filter(([k,v])=>v.hideOwner===false).forEach(([k,v])=>myResv.set(k.split('/').pop(),v));
      out.ana=[myResvChip({id:'rg1'}),myResvChip({id:'rg2'})];
      // Bea quita su reserva
      me={uid:'uBea',email:'bea@ejemplo.es',displayName:'Bea López'};render();document.querySelector('[data-resv][data-rid="rg1"]').click();await new Promise(r=>setTimeout(r,80));
      out.quitada=!('reservations/uAna/items/rg1' in store);
      sharedOwners.clear();me=null;fs=null;setNav('home');return out;}""")
    comprobar(r['botones'] == 2, f'no salen los botones «Lo compro yo»: {r}')
    comprobar(r['r1'] and r['r1']['by'] == 'bea@ejemplo.es' and r['r1']['byName'] == 'Bea' and r['r1']['hideOwner'] is False and r['r1']['viewers'] == ['bea@ejemplo.es', 'carmen@ejemplo.es'], f'reserva del regalo mal: {r["r1"]}')
    comprobar(sorted(r['r1'].keys()) == ['at', 'by', 'byName', 'hideOwner', 'viewers'], 'la reserva lleva campos que la regla no deja')
    comprobar(r['r2'] and r['r2']['hideOwner'] is True, f'el deseo de Ana no se reserva en secreto: {r["r2"]}')
    comprobar('quitar' in r['miBoton'], f'Bea no ve su reserva: {r["miBoton"]}')
    comprobar(r['carmen'] == ['Reservado por Bea', 'Reservado por Bea'] and r['carmenBotones'] == 0, f'Carmen no ve que está reservado: {r}')
    comprobar('Lo compra Bea' in r['ana'][0] and r['ana'][1] == '', f'Ana ve lo que no debe (o no ve el regalo): {r["ana"]}')
    comprobar(r['quitada'], 'Bea no puede quitar su reserva')


async def p_avisos_notificacion(a):
    """Avisos: precio objetivo y vuelta de stock lanzan una notificación del sistema (una vez) y quedan en el registro."""
    await a.pg.context.grant_permissions(['notifications'])
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{const sent=[];
      const fake={showNotification:async(t,o)=>{sent.push([t,o.tag])}};navigator.serviceWorker.getRegistration=async()=>fake;
      localStorage.removeItem('alertLog');
      const it=items.find(i=>i.id==='f1');it.target=30;it.price=25;it.shipping=4.95;it.lastAlert=null;
      evalAlerts(it,false);await new Promise(r=>setTimeout(r,50));
      evalAlerts(it,false);await new Promise(r=>setTimeout(r,50)); // mismo precio: no repite
      it.alertStock=true;it.availability='En stock';evalAlerts(it,true);await new Promise(r=>setTimeout(r,50));
      const log=JSON.parse(localStorage.getItem('alertLog')||'[]');
      return {perm:Notification.permission,sent,log:log.map(x=>x.title)};}""")
    comprobar(r['perm'] == 'granted', f'permiso: {r["perm"]}')
    comprobar([s[0].split(':')[0] for s in r['sent']] == ['Precio objetivo', 'Vuelve a haber stock'], f'notificaciones mal (o repetidas): {r["sent"]}')
    comprobar(r['sent'][0][1] == 'tf1' and r['sent'][1][1] == 'sf1', f'etiquetas de notificación: {r["sent"]}')
    comprobar(len(r['log']) == 2, f'registro de avisos: {r["log"]}')


async def p_precio_pagado(a):
    """Comprados: editar el precio realmente pagado cambia el total gastado, la ficha («Lo compraste por») y se guarda."""
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""async()=>{const it=items.find(i=>i.id==='cd1');it.status='bought';it.boughtAt='2026-11-20T10:00:00Z';it.paid=16;await put('items',it);setNav('buys');}""")
    inp = a.pg.locator('[data-bpaid="cd1"]')
    await a.pg.evaluate("document.querySelector('[data-bpaid=\"cd1\"]').closest('details').open=true")
    await inp.fill('13,50'); await inp.dispatch_event('change'); await a.pg.wait_for_timeout(300)
    it = await a.item('cd1')
    comprobar(abs(float(it['paid']) - 13.5) < 0.001, f'el precio pagado no se guarda: {it.get("paid")}')
    txt = await a.pg.evaluate("document.querySelector('#view').innerText")
    comprobar('13,50' in txt, 'la lista de comprados no enseña lo pagado')
    await a.pg.evaluate("()=>{const i=items.find(i=>i.id==='cd2');i.status='discarded';setNav('home');openProd(key(groupName(items.find(i=>i.id==='cd1'))));}")
    await a.pg.wait_for_timeout(300)
    head = await a.pg.evaluate("(document.querySelector('.phead')||{}).innerText||''")
    comprobar('Lo compraste por' in head and '13,50' in head, f'la ficha no dice lo pagado: {head!r}')


async def p_comprar_otra_vez(a):
    """«Volver a comprar» / «Comprar otra vez»: crea una oferta pendiente nueva (sin tocar la compra) con su historial."""
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""async()=>{const it=items.find(i=>i.id==='f1');it.status='bought';it.boughtAt='2026-11-01T10:00:00Z';it.paid=37.95;it.consumable='1';it.buyNote='Pedido 123';
      it.url='';await put('items',it);setNav('buys');}""")
    comprobar(await a.n('[data-act="rebuy"][data-id="f1"]') >= 1, 'no sale «Comprar otra vez»')
    await a.pg.click('[data-act="rebuy"][data-id="f1"] >> nth=0'); await a.pg.wait_for_timeout(400)
    r = await a.pg.evaluate("""()=>{const o=items.find(i=>i.id==='f1');const c=items.filter(i=>i.id!=='f1'&&i.product==='Acetech Quark R'&&i.status==='pending'&&i.store==='Rangertienda'&&i.id!=='f2');
      return {orig:[o.status,o.paid,o.boughtAt],n:c.length,copia:c[0]&&{paid:c[0].paid,boughtAt:c[0].boughtAt,hist:(c[0].history||[]).length,group:c[0].group,note:c[0].buyNote||'',lastAlert:c[0].lastAlert||null}};}""")
    comprobar(r['orig'] == ['bought', 37.95, '2026-11-01T10:00:00Z'], f'la compra original ha cambiado: {r["orig"]}')
    comprobar(r['n'] == 1, f'no se ha creado la oferta pendiente: {r}')
    c = r['copia']
    comprobar(c['paid'] is None and c['boughtAt'] is None and c['hist'] >= 1 and c['group'] == 'Quark R Ranger', f'la copia está mal: {c}')
    comprobar(c['note'] == '' and c['lastAlert'] is None, f'la copia arrastra datos de la compra: {c}')


async def p_enciclopedia(a):
    """Enciclopedia del Garden Planner (data/plantas.json): buscar en el editor, reconocer por el nombre, completar solo lo vacío y «De qué va» en la ficha."""
    await a.abrir(extra=EXTRA)
    d = json.load(open(os.path.join(RAIZ, 'data', 'plantas.json'), encoding='utf-8'))
    comprobar(len(d['plants']) > 1000 and all('n' in p and p.get('plGpId') for p in d['plants']), 'data/plantas.json vacío o sin nombres')
    rom = next(p for p in d['plants'] if p['plGpId'] == 'romero')
    comprobar(rom.get('plSpace') == '60' and rom.get('plSci') == 'Salvia rosmarinus', f'romero mal copiado: {rom}')
    await a.pg.click('[data-nav=add]'); await a.pg.wait_for_timeout(200); await a.pg.click('#addLink'); await a.pg.wait_for_timeout(300)
    await a.pg.evaluate("()=>{F('fCategory').value='Plantones';F('fCategory').dispatchEvent(new Event('input'));}")
    comprobar(await a.pg.evaluate("!$('#gpFind').hidden&&!F('sp_plDiff').closest('.f').hidden&&F('sp_system').closest('.f').hidden"), 'no sale el buscador o los campos nuevos')
    await a.pg.evaluate("$('#specBox').open=true;$('#specBox').closest('details:not(#specBox)').open=true"); await a.pg.fill('#gpQ', 'romer'); await a.pg.wait_for_timeout(600)
    comprobar(await a.n('#gpRes [data-gpid="romero"]') == 1, 'no encuentra el romero')
    await a.pg.click('#gpRes [data-gpid="romero"]'); await a.pg.wait_for_timeout(200)
    sp = await a.pg.evaluate("readSpecs()")
    comprobar(sp.get('plSci') == 'Salvia rosmarinus' and sp.get('plWater') == 'Poco' and sp.get('plDiff') and sp.get('plGpId') == 'romero', f'no rellena desde la enciclopedia: {sp}')
    comprobar(await a.pg.input_value('#fProduct') == 'Romero', 'no pone el nombre')
    await a.pg.evaluate("closeForm()")
    # Reconocer por el nombre: lo concreto gana; plural; nada si no es una planta
    m = await a.pg.evaluate("""async()=>{await gpLoad();const f=t=>(gpMatch(t)||{}).plGpId||'';
      return [f('Plantón de Romero en maceta 10,5 cm'),f('Tomates cherry ecológicos M-10'),f('Fresa Albion maceta 1 L'),f('Tijeras de podar Bahco'),f('Salvia rosmarinus 3 L')];}""")
    comprobar(m[0] == 'romero' and m[1].startswith('tomate') and 'albion' in m[2] and m[3] == '' and m[4] == 'romero', f'reconocimiento por nombre mal: {m}')
    # Al abrir: solo lo vacío; lo que ya tenías manda
    n = await a.pg.evaluate("""async()=>{localStorage.removeItem('gpTried');const b={store:'T',price:3,status:'pending',images:[],shipping:0,discount:0,discountType:'eur'};
      items.push({...b,id:'ep1',product:'Plantón de Romero',category:'Plantones',specs:{plWater:'Mucho'}},{...b,id:'ep2',product:'Tijeras de bonsái',category:'Bonsái'},{...b,id:'ep3',product:'Romero',category:'Pistolas'});
      const n=await gpAutoFill();const g=id=>items.find(i=>i.id===id).specs||{};return [n,g('ep1').plWater,g('ep1').plSci,!!g('ep2').plGpId,!!g('ep3').plGpId,await gpAutoFill(),items.find(i=>i.id==='ep1').images[0]];}""")
    comprobar(n[:6] == [1, 'Mucho', 'Salvia rosmarinus', False, False, 0], f'completar al abrir mal: {n}')
    comprobar(n[6] == 'https://garden.12segundos.es/fotos/cropids/romero.jpg', f'no pone la foto de la enciclopedia: {n[6]}')
    await a.pg.evaluate("()=>{setNav('home');openProd(key(groupName(items.find(i=>i.id==='ep1'))));pTab='tech';render();}"); await a.pg.wait_for_timeout(300)
    txt = await a.pg.evaluate("document.querySelector('#view').innerText")
    comprobar('Dificultad' in txt and 'Salvia rosmarinus' in txt, 'la ficha no enseña la ficha completa de la planta')
    await a.foto('enciclopedia')


async def p_lego(a):
    """LEGO: ficha del set en el editor, datos sacados del nombre, subcategoría = tema, €/pieza, filtros (tema, edad, piezas) y PVP oficial en la ficha."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""()=>[legoFromName({product:'LEGO Star Wars 75192 Halcón Milenario Millennium Falcon, 7.541 piezas, 18+'}),
      legoFromName({product:'LEGO Icons Ramo de flores (10280) 756 pcs adultos'}),legoFromName({product:'LEGO Technic 42115 Lamborghini Sián FKP 37, a partir de 18 años'}),
      legoFromName({product:'Minifigura LEGO Harry Potter 2024'})]""")
    comprobar(r[0].get('legoSet') == '75192' and r[0].get('legoPieces') == '7541' and r[0].get('legoAge') == '18+' and r[0].get('legoTheme') == 'Star Wars', f'nombre 1 mal: {r[0]}')
    comprobar(r[1].get('legoSet') == '10280' and r[1].get('legoPieces') == '756' and r[1].get('legoTheme') == 'Icons', f'nombre 2 mal: {r[1]}')
    comprobar(r[2].get('legoSet') == '42115' and r[2].get('legoAge') == '18+' and r[2].get('legoTheme') == 'Technic', f'nombre 3 mal: {r[2]}')
    comprobar('legoSet' not in r[3] and r[3].get('legoType') == 'Minifigura', f'un año no es un número de set: {r[3]}')
    # Editor: con categoría LEGO sale la ficha del set (y no la de réplicas ni la de plantas)
    await a.pg.click('[data-nav=add]'); await a.pg.wait_for_timeout(200); await a.pg.click('#addLink'); await a.pg.wait_for_timeout(300)
    await a.pg.evaluate("()=>{F('fCategory').value='LEGO';F('fCategory').dispatchEvent(new Event('input'));F('fProduct').value='LEGO Technic 42115 Lamborghini Sián, 3696 piezas';F('fProduct').dispatchEvent(new Event('change'));}")
    v = await a.pg.evaluate("[!$('#specBox').hidden,$('#specTitle').textContent,F('sp_legoPieces').closest('.f').hidden,F('sp_system').closest('.f').hidden,F('sp_plSun').closest('.f').hidden,getSpec('legoPieces'),getSpec('legoSet'),F('fSub').value]")
    comprobar(v == [True, 'Ficha del set LEGO', False, True, True, '3696', '42115', 'Technic'], f'editor LEGO mal: {v}')
    await a.pg.evaluate("closeForm()")
    # Al abrir: completa lo vacío; €/pieza; filtros; PVP
    r = await a.pg.evaluate("""async()=>{const b={price:600,shipping:0,discount:0,discountType:'eur',status:'pending',images:[],category:'LEGO'};
      items.push({...b,id:'lg1',product:'LEGO Star Wars 75192 Millennium Falcon 7541 piezas 18+',store:'Amazon',specs:{legoRrp:'849,99',legoMinifigs:'8'}},
        {...b,id:'lg2',product:'LEGO City Comisaría 60316',store:'T',price:40,specs:{legoPieces:'668',legoAge:'6+'}});
      const n=await legoAutoFill();const g=id=>items.find(i=>i.id===id);
      return {n,sp:g('lg1').specs,sub:g('lg1').sub,sub2:g('lg2').sub,up:upTxt(unitPrice(g('lg1'))),at1:attrsOf(g('lg1')),at2:attrsOf(g('lg2'))};}""")
    comprobar(r['n'] == 2 and r['sp'].get('legoSet') == '75192' and r['sp'].get('legoMinifigs') == '8' and r['sub'] == 'Star Wars' and r['sub2'] == 'City', f'completar al abrir mal: {r}')
    comprobar(r['up'] == '0,08 €/pieza', f'precio por pieza mal: {r["up"]}')
    comprobar({'Star Wars', 'Edad 18+', '2000+ piezas', 'Con minifiguras'} <= set(r['at1']) and {'Edad 6+', '500–999 piezas'} <= set(r['at2']), f'filtros LEGO mal: {r["at1"]} {r["at2"]}')
    await a.pg.evaluate("()=>{setNav('home');openProd(key(groupName(items.find(i=>i.id==='lg1'))));pTab='tech';render();}"); await a.pg.wait_for_timeout(300)
    txt = await a.pg.evaluate("document.querySelector('#view').innerText")
    comprobar('PVP oficial LEGO' in txt and '29 % por debajo' in txt and 'Brickset' in txt and '7541 piezas'.replace('7541', '7.541') in txt, f'la ficha no enseña el set: {txt[:600]!r}')
    await a.foto('lego')


async def p_cola_compartir(a):
    """Compartir varios seguidos: la cola se vacía entera (también lo que llega mientras lee), cada aviso se borra solo tras guardarse,
    lo que se cortó 3 veces se guarda «Sin leer», y las fotos que no se pudieron copiar se reintentan después."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{const leidos=[];const orig=processShared;
      const add=(id,url,at,extra)=>putLocal('inbox',{id,url,text:'',title:'',files:[],at,...(extra||{})});
      await add('e1','https://t.es/a','2026-12-04T10:00:00Z');await add('e2','https://t.es/b','2026-12-04T10:00:01Z');
      await add('e0','https://t.es/z','2026-12-04T09:59:00Z',{tries:3,title:'Cosa cortada'});
      processShared=async(files,url)=>{const enCola=(await getAll('inbox')).map(e=>e.id);leidos.push([url,enCola.length]);
        if(url==='https://t.es/a'){await add('e3','https://t.es/c','2026-12-04T10:00:02Z');drainInbox();}
        const it={id:'q'+leidos.length,product:'Leído '+url,store:'T',url,price:5,shipping:0,discount:0,discountType:'eur',status:'pending',images:[],createdAt:new Date().toISOString()};await put('items',it);items.push(it);return [it];};
      await drainInbox();await new Promise(r=>setTimeout(r,100));processShared=orig;
      const resto=(await getAll('inbox')).length;const cortada=items.find(i=>i.url==='https://t.es/z');
      // reintento de fotos: una con foto como enlace y otra sin ninguna (sin clave no se relee)
      const it={id:'pf1',product:'Con foto en la web',store:'T',url:'https://t.es/f',price:5,status:'pending',images:['https://t.es/foto.jpg']};items.push(it);await put('items',it);
      photoLater(it);const vc=viaCopy;viaCopy=async u=>new Blob([new Uint8Array(3000)],{type:'image/jpeg'});
      const ok=await photoRetry();viaCopy=vc;
      return {leidos,resto,cortada:cortada&&[cortada.product,cortada.incomplete],ok,blob:items.find(i=>i.id==='pf1').images[0] instanceof Blob,q:localStorage.getItem('photoQ')};}""")
    urls = [u for u, _ in r['leidos']]
    comprobar(urls == ['https://t.es/a', 'https://t.es/b', 'https://t.es/c'], f'la cola no se lee entera y en orden: {r["leidos"]}')
    comprobar(r['leidos'][0][1] == 2, f'el aviso se borra antes de guardarse: {r["leidos"]}')
    comprobar(r['resto'] == 0, 'la cola no queda vacía')
    comprobar(r['cortada'] == ['Sin leer · Cosa cortada', True], f'lo que se cortó varias veces se pierde: {r["cortada"]}')
    comprobar(r['ok'] == 1 and r['blob'] and r['q'] == '{}', f'el reintento de fotos no va: {r}')


async def p_texto_compartido(a):
    """Tienda que no se deja leer (Armería Nassar, enlace corto de AliExpress): el título y el texto que vienen al compartir se usan de pista;
    si Claude tampoco puede, el artículo queda «Sin leer · <nombre>» (no con la fecha) y apunta el precio que venía."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{
      const h1=shareHint({title:'AliExpress',text:'¡Mira esto! 3,45€ | Colimador láser rojo universal para rifle https://a.aliexpress.com/_EjuxeeO'},'https://a.aliexpress.com/_EjuxeeO');
      const h2=shareHint({title:'Colimador láser rojo universal - Armería Nassar',text:'https://armerianassar.net/es/complementos/4092-colimador-laser-rojo-universal.html'},'');
      const h3=shareHint({title:'AliExpress',text:'https://a.aliexpress.com/_x'},'');
      const g=hintGuess(h1);
      // Claude no responde: se guarda sin leer con el nombre de la pista
      localStorage.removeItem('apiKey');const saved=await processShared([],'https://a.aliexpress.com/_EjuxeeO',null,h1);
      // Claude responde desde el texto (la web falló)
      const f=window.fetch;let prompt='';window.fetch=async(u,o)=>{prompt=JSON.parse(o.body).messages[0].content.at(-1).text;
        return new Response(JSON.stringify({content:[{type:'web_fetch_tool_result',content:{type:'web_fetch_tool_result_error',error_code:'url_not_accessible'}},{type:'text',text:'{"products":[{"product":"Colimador láser rojo universal","price":"3,45","currency":"EUR","store":"AliExpress","fromShareText":true}]}'}]}),{status:200});};
      localStorage.setItem('apiKey','sk-prueba');let got=null;try{got=await askClaude({url:'https://a.aliexpress.com/_EjuxeeO',hint:h1});}catch(e){got=String(e);}localStorage.removeItem('apiKey');window.fetch=f;
      return {h1,h2,h3,g,saved:saved&&[saved[0].product,saved[0].notes],got,pista:prompt.includes('3,45€')};}""")
    comprobar('Colimador' in r['h1'] and 'http' not in r['h1'] and 'Nassar' in r['h2'] and r['h3'] == '', f'pista mal: {r}')
    comprobar(r['g']['name'].startswith('Colimador') and abs(r['g']['price'] - 3.45) < 0.001, f'nombre/precio de la pista mal: {r["g"]}')
    comprobar(r['saved'][0].startswith('Sin leer · Colimador') and '3,45' in r['saved'][1], f'lo no leído no lleva el nombre: {r["saved"]}')
    comprobar(r['pista'] and isinstance(r['got'], list) and r['got'][0]['fromShareText'], f'Claude no recibe la pista o no se usa: {r}')


async def p_vincular_radios_y_vainas(a):
    """Vincular: las radios son base (las antenas van con ellas) y un accesorio puede ir con otro (cargador rápido ↔ vainas), visible en las dos fichas; desmarcar lo quita."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""()=>{const b={store:'T',price:10,shipping:0,discount:0,discountType:'eur',status:'pending',images:[]};
      items.push({...b,id:'rd1',product:'Baofeng UV-5R walkie talkie',category:'Radio'},{...b,id:'rd2',product:'Baofeng UV-5R con batería y cargador',category:'Radio'},
        {...b,id:'rd3',product:'Baofeng Tactical Folding Antenna SMA-Female 72 cm',category:'Radio'},{...b,id:'rd4',product:'Cable USB de programación Baofeng',category:'Radio'},
        {...b,id:'vn1',product:'Vainas Chiappa Rhino 6 mm x6',category:'Munición'},{...b,id:'sl1',product:'Cargador rápido Rhino',category:'Accesorios'},
        {...b,id:'rh1',product:'Chiappa Rhino 50DS',category:'Revólveres',platform:'Chiappa Rhino'});
      const g=id=>items.find(i=>i.id===id);return [isBase(g('rd1')),isBase(g('rd2')),isBase(g('rd3')),isBase(g('rd4'))];}""")
    comprobar(r == [True, True, False, False], f'radios / accesorios de radio mal: {r}')
    # antena con la radio
    await a.pg.evaluate("()=>{setNav('home');openVincAcc(items.find(i=>i.id==='rd3'));}"); await a.pg.wait_for_timeout(200)
    await a.pg.fill('#vaRepQ', 'uv-5r'); await a.pg.wait_for_timeout(150)
    lab = await a.pg.evaluate("[...document.querySelectorAll('#vaRepList label')].map(l=>l.innerText.split('\\n')[0])")
    comprobar(any('walkie' in x for x in lab), f'no sale la radio a la derecha: {lab}')
    await a.pg.evaluate("()=>{const c=[...document.querySelectorAll('#vaRepList [data-va=r]')].find(x=>x.closest('label').innerText.includes('walkie'));c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}));}")
    await a.pg.click('#vaGo'); await a.pg.wait_for_timeout(200)
    r = await a.pg.evaluate("[items.find(i=>i.id==='rd3').compat,accessoriesFor(items.find(i=>i.id==='rd1')).map(x=>x.id)]")
    comprobar(r[1] == ['rd3'], f'la antena no queda con la radio: {r}')
    # cargador rápido con las vainas y con el revólver
    await a.pg.evaluate("()=>openVincAcc(items.find(i=>i.id==='sl1'))"); await a.pg.wait_for_timeout(150)
    await a.pg.fill('#vaRepQ', 'rhino'); await a.pg.wait_for_timeout(150)
    names = await a.pg.evaluate("[...document.querySelectorAll('#vaRepList label')].map(l=>l.innerText)")
    comprobar(any('Vainas' in x for x in names) and any('50DS' in x for x in names) and not any('Cargador rápido' in x for x in names), f'a la derecha faltan vainas/revólver o sale él mismo: {names}')
    await a.pg.evaluate("()=>{for(let k=0;k<5;k++){const c=document.querySelector('#vaRepList [data-va=r]:not(:checked)');if(!c)break;c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}));}}")
    await a.pg.click('#vaGo'); await a.pg.wait_for_timeout(200)
    r = await a.pg.evaluate("()=>{const g=id=>items.find(i=>i.id===id);return [g('sl1').links,g('sl1').compat,goesWith(g('vn1')).map(x=>x.id),goesWith(g('sl1')).map(x=>x.id),accessoriesFor(g('rh1')).map(x=>x.id)];}")
    comprobar(r[2] == ['sl1'] and r[3] == ['vn1'] and 'sl1' in r[4], f'cargador rápido ↔ vainas / revólver mal: {r}')
    await a.pg.evaluate("()=>{openProd(key(groupName(items.find(i=>i.id==='vn1'))));render();}"); await a.pg.wait_for_timeout(250)
    t = await a.pg.evaluate("document.querySelector('#view').innerText")
    comprobar('Va con' in t and 'Cargador rápido Rhino' in t, 'la ficha de las vainas no enseña el cargador rápido')
    # desde las vainas, desmarcar el cargador rápido lo desvincula en los dos
    await a.pg.evaluate("()=>openVincAcc(items.find(i=>i.id==='vn1'))"); await a.pg.wait_for_timeout(150)
    await a.pg.evaluate("()=>{const c=document.querySelector('#vaRepList [data-va=r]:checked');c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}));}")
    await a.pg.click('#vaGo'); await a.pg.wait_for_timeout(200)
    comprobar(await a.pg.evaluate("goesWith(items.find(i=>i.id==='vn1')).length===0&&goesWith(items.find(i=>i.id==='sl1')).length===0"), 'no se desvincula')



async def p_son_distintos_nube(a):
    """«Son distintos» se suma desde la nube (perfil.notSame) y deja de salir en Posibles duplicados."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""()=>{localStorage.removeItem('notSame');const b={status:'pending',images:[],store:'T',price:10,category:'Cargadores'};
      items.push({...b,id:'nd1',product:'Cargador KJW G23 gas 21 bolas'},{...b,id:'nd2',product:'Cargador KJW G23 CO2 21 bolas'});
      const antes=dupPairs().some(p=>p.map(x=>x.id).sort().join()==='nd1,nd2');
      const k=pairK(items.find(i=>i.id==='nd1'),items.find(i=>i.id==='nd2'));
      const c1=notSameMerge([k]),c2=notSameMerge([k]);
      const despues=dupPairs().some(p=>p.map(x=>x.id).sort().join()==='nd1,nd2');
      return [antes,c1,c2,despues,JSON.parse(localStorage.getItem('notSame')).includes(k)]}""")
    comprobar(r[1:] == [True, False, False, True], f'notSame de la nube no se aplica: {r}')


async def p_nube_quita_campos(a):
    """Si en la nube desaparece un campo (supuestos, error de lectura), también se quita en el aparato."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""()=>{const loc={id:'qc1',product:'X',inherited:{freeFrom:'z'},checkErr:'blocked',updatedAt:1};const it={id:'qc1',product:'X',updatedAt:2};
      Object.assign(loc,it);for(const k of CLOUD_CLEARABLE)if(!(k in it))delete loc[k];return [!!loc.inherited,!!loc.checkErr,loc.product]}""")
    comprobar(r == [False, False, 'X'], f'no se quitan los campos borrados en la nube: {r}')

async def p_fotos_por_producto(a):
    """Revisión › Sin fotografías: si otra tienda del mismo producto tiene foto buena, no se pide; una foto marcada rota que vuelve a cargar deja de estarlo."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{const b={price:9,shipping:0,discount:0,discountType:'eur',status:'pending',category:'Gas y baterías',group:'ASG CO2 x10'};
      const png=await (await fetch('icons/icon-192.png')).blob();
      items.push({...b,id:'fp1',product:'ASG CO2 x10',store:'AFG',url:'https://afg.es/co2',images:['https://127.0.0.1:1/rota.jpg']},{...b,id:'fp2',product:'ASG CO2 x10',store:'Tienda',url:'https://t.es/co2',images:[png]},
        {...b,id:'fp3',product:'Otra cosa sin foto',group:'',store:'T',url:'https://t.es/x',images:[]});
      BAD.add('https://127.0.0.1:1/rota.jpg');await scanPhotos();const a1=[noPhoto.has('fp1'),noPhoto.has('fp3'),missingList(items.find(i=>i.id==='fp1')).some(m=>m[0]==='fotos')];
      const ok=location.origin+'/icons/icon-192.png';BAD.add(ok);const n=await reprobeBad(5);return [...a1,n>=1,BAD.has(ok),BAD.has('https://127.0.0.1:1/rota.jpg')];}""")
    comprobar(r == [False, True, False, True, False, True], f'fotos por producto mal: {r}')


async def p_foto_vertical(a):
    """Una foto vertical de tienda (2:3) cuenta como foto; una captura del móvil (larga), no."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{const f=(w,h)=>new Promise(k=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').fillRect(0,0,w,h);c.toBlob(k,'image/jpeg');});
      const b={price:9,status:'pending',category:'Plantones',store:'T',group:'',url:'https://t.es/x'};const M=[[1080,1620],[900,1200],[179,889],[1080,2376],[1080,6327]];
      for(let i=0;i<M.length;i++)items.push({...b,id:'fv'+i,product:'Foto vertical '+'abcde'[i],images:[await f(...M[i])]});await scanPhotos();return M.map((_,i)=>noPhoto.has('fv'+i));}""")
    comprobar(r == [False, False, False, True, True], f'foto vertical o captura mal: {r}')


async def p_portes_de_la_tienda(a):
    """Editor: «De la tienda» copia los portes de la ficha; si la ficha ya los tiene, el campo vacío no sale en rojo; la moneda se lee entera."""
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("""()=>{const t={updatedAt:1};shops.fija={...t,name:'Fija',shipping:'75,66',country:'TW'};shops.peso={...t,name:'Peso',shipMode:'weight',shipRates:[{name:'Z',countries:['ES'],bands:[{to:3,price:29},{to:10,price:32.8}]}]};shops.nada={...t,name:'Nada'};
      openForm(null);document.querySelectorAll('#form details').forEach(d=>d.open=true);}""")
    async def prueba(tienda, peso=''):
        await a.pg.fill('#fShip', ''); await a.pg.fill('#fShipKg', peso); await a.pg.fill('#fStore', tienda); await a.pg.evaluate("F('fShipCur').value='TWD'")
        antes = await a.pg.evaluate("[F('fShip').classList.contains('missing'),$('#shipShopHint').textContent]")
        await a.pg.click('#shipShop')
        return antes + await a.pg.evaluate("[F('fShip').value,F('fShipCur').value,$('#shipShopHint').textContent]")
    r = await prueba('Fija')
    comprobar(r[0] is False and '75,66' in r[1] and r[2] == '75,66' and r[3] == 'EUR' and 'Copiado' in r[4], f'portes fijos: {r}')
    w = await a.pg.evaluate("""()=>{const s=F('fShipCur');s.value='TWD';const c=getComputedStyle(s),x=document.createElement('canvas').getContext('2d');x.font=c.font;return s.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)-x.measureText('TWD').width;}""")
    comprobar(w >= 0, f'la moneda sale cortada ({w})'); await a.foto('portes-de-la-tienda')
    r = await prueba('Peso'); comprobar(r[0] is True and r[2] == '' and 'Peso para envío' in r[4], f'sin peso: {r}')
    r = await prueba('Peso', '4'); comprobar(r[2].startswith('32,8') and 'tramo' in r[4], f'con peso: {r}')
    r = await prueba('Nada'); comprobar(r[0] is True and r[2] == '' and 'no tiene portes' in r[4], f'sin portes: {r}')


async def p_etiquetas(a):
    """Etiquetas: la fusión no las parte en letras, lo roto se recupera, sugerencias sin números sueltos y hoja para cambiar, juntar, borrar y deshacer."""
    b = {"price": 9, "status": "pending", "images": [], "category": "Cargadores", "store": "T"}
    await a.abrir(extra=[{**b, "id": "et1", "product": "Trazadora Uno", "url": "https://t.es/1", "tags": ["T", "r", "a", "z", "d", "o"]},
        {**b, "id": "et2", "product": "Trazadora Uno", "url": "https://t.es/1b", "tags": "Trazador, luz", "status": "discarded", "mergedInto": "et1"},
        {**b, "id": "et3", "product": "Vaina Dos", "url": "https://t.es/3", "tags": "vaina latón, 1100mm, 0, Otra", "compat": "Rhino Zeta, 123499"},
        {**b, "id": "et4", "product": "Vaina Tres", "url": "https://t.es/4", "tags": "vaina laton mal", "compat": "Rhino Zeta"},
        {**b, "id": "et5", "product": "Vaina Cuatro", "url": "https://t.es/5", "tags": "roja"}])
    comprobar((await a.item('et1'))['tags'] == 'Trazador, luz', f"no recupera las etiquetas: {(await a.item('et1'))['tags']}")
    r = await a.pg.evaluate("async()=>{const g=i=>items.find(x=>x.id===i);const k=await fuseItems({...g('et3'),id:'z1'},{...g('et5'),id:'z2'});return k.tags;}")
    comprobar(set(r.split(', ')) == {'vaina latón', '1100mm', '0', 'Otra', 'roja'}, f'la fusión rompe las etiquetas: {r}')
    await a.pg.evaluate("()=>{items=items.filter(i=>!['z1','z2'].includes(i.id));openForm(items.find(i=>i.id==='et5'));}"); await a.pg.wait_for_timeout(300); await a.pg.evaluate("document.querySelectorAll('#form details').forEach(d=>d.open=true)")
    s = await a.pg.evaluate("['fTags','fCompat'].map(f=>[...document.querySelectorAll(`.chipbox[data-for=${f}] .sug`)].map(b=>b.dataset.add))")
    comprobar('vaina latón' in s[0] and not {'0', '1100mm'} & set(s[0]) and s[1][0] == 'Rhino Zeta' and '123499' not in s[1], f'sugerencias malas: {s}')
    await a.pg.click('.lblrow [data-ettags=tags]'); await a.pg.wait_for_timeout(200); await a.foto('etiquetas')
    await a.pg.click('[data-etopen="vaina laton mal"]'); await a.pg.fill('#etNew', 'vaina latón'); await a.pg.click('[data-etsave]'); await a.pg.wait_for_timeout(300)
    comprobar((await a.item('et4'))['tags'] == 'vaina latón', 'no cambia el nombre')
    await a.pg.check('[data-etsel="0"]'); await a.pg.check('[data-etsel="1100mm"]'); await a.pg.click('#etDel'); await a.pg.click('#etDel'); await a.pg.wait_for_timeout(300)
    comprobar((await a.item('et3'))['tags'] == 'vaina latón, Otra', f"no borra: {(await a.item('et3'))['tags']}")
    await a.pg.click('#etUndo'); await a.pg.wait_for_timeout(300)
    comprobar((await a.item('et3'))['tags'] == 'vaina latón, 1100mm, 0, Otra', 'no deshace')
    await a.pg.click('[data-etk=applies]'); await a.pg.check('[data-etsel="123499"]'); await a.pg.click('#etDel'); await a.pg.click('#etDel'); await a.pg.wait_for_timeout(300)
    comprobar((await a.item('et3'))['compat'] == 'Rhino Zeta', 'no borra el modelo erróneo')
    await a.pg.go_back(); await a.pg.wait_for_timeout(300)
    comprobar(await a.pg.evaluate("$('#etSheet').hidden&&!$('#form').hidden"), 'Atrás no cierra la hoja dejando el editor')


async def p_recogida_y_vendedores(a):
    """Recoger en la tienda quita los portes (por artículo o siempre en la tienda); ficha con favorita, vendedores y notas; «Mis tiendas» en Inicio y «Ficha» en el editor."""
    b = {"price": 100, "images": [], "discount": 0, "category": "Telescopios", "store": "Tienda Cielo", "shipping": 20}
    await a.abrir(extra=[{**b, "id": "rc1", "product": "Tubo Uno", "status": "pending", "url": "https://cielo.test/1"}, {**b, "id": "rc2", "product": "Tubo Dos", "status": "pending", "url": "https://cielo.test/2"},
        {**b, "id": "rc3", "product": "Tubo Tres", "status": "bought", "url": "https://cielo.test/3"}])
    tot = "['rc1','rc2','rc3'].map(i=>calc(items.find(x=>x.id===i)).total)"
    await a.pg.evaluate("openForm(items.find(i=>i.id==='rc1'))"); await a.pg.wait_for_timeout(300)
    await a.pg.evaluate("document.querySelectorAll('#form details').forEach(d=>d.open=true)"); await a.pg.check('#fPick')
    comprobar('recoges' in await a.pg.inner_text('#shipShopHint'), 'no dice que no se suman los portes'); await a.pg.locator('#fPick').scroll_into_view_if_needed(); await a.foto('recogida')
    await a.pg.evaluate("$('#form').requestSubmit()"); await a.pg.wait_for_timeout(400)
    r = await a.pg.evaluate(tot); comprobar(r == [100, 120, 120], f'recogida por artículo: {r}')
    r = await a.pg.evaluate("[costBreak(items.find(i=>i.id==='rc1')),missingList(items.find(i=>i.id==='rc1')).some(m=>m[0]==='envío')]")
    comprobar('lo recoges en la tienda' in r[0] and r[1] is False, str(r))
    await a.pg.evaluate("openForm(items.find(i=>i.id==='rc2'))"); await a.pg.wait_for_timeout(300)
    await a.pg.evaluate("document.querySelectorAll('#form details').forEach(d=>d.open=true)"); await a.pg.click('#fShopCard'); await a.pg.wait_for_timeout(200)
    await a.pg.check('#td_fav'); await a.pg.select_option('#td_pickup', 'yo'); await a.pg.fill('#td_address', 'Calle Falsa 1, Madrid'); await a.pg.fill('#td_shipNotes', 'Pequeños 10 €')
    await a.pg.click('#slAdd'); await a.pg.fill('.sl-name', 'Lola <img src=x onerror=window.__x=1>'); await a.pg.fill('.sl-contact', '600 000 000'); await a.pg.fill('.sl-note', 'Sabe de oculares')
    await a.pg.locator('#sl_list').scroll_into_view_if_needed(); await a.foto('vendedores'); await a.pg.click('#tdSave'); await a.pg.wait_for_timeout(300)
    comprobar(await a.pg.is_visible('#form'), 'guardar la ficha de la tienda cierra el editor'); await a.pg.evaluate("closeForm();setNav('home')"); await a.pg.wait_for_timeout(200)
    r = await a.pg.evaluate(tot); comprobar(r == [100, 100, 120], f'recojo siempre en la tienda (lo comprado no cambia): {r}')
    r = await a.pg.evaluate("[shops.tiendacielo.sellers,shopChips('tiendacielo'),document.querySelector('.shcard b').textContent,!!window.__x]")
    comprobar(r[0][0]['note'] == 'Sabe de oculares' and 'Calle%20Falsa' in r[1] and '<img' not in r[1] and 'Pequeños 10' in r[1] and r[2] == '⭐ Tienda Cielo' and not r[3], str(r))
    await a.pg.locator('.shrow').scroll_into_view_if_needed(); await a.foto('mis-tiendas')
    await a.pg.click('#hShopsAll'); comprobar(await a.pg.evaluate("tab") == 'shops', '«Ver todas» no abre Tiendas')


async def p_comparar_modelos(a):
    """Comparador entre modelos: una columna por modelo, datos de la ficha de telescopio, ganador marcado, solo lo que cambia, añadir y quitar."""
    b = {"images": [], "discount": 0, "shipping": 0, "category": "Telescopios", "status": "pending", "store": "T"}
    await a.abrir(extra=[{**b, "id": "md1", "product": "Telescopio NexStar 8SE", "price": 2000, "url": "https://t.es/1", "brand": "Marca", "specs": {"x_apertura": "203", "x_distancia_focal": "2032", "x_peso_total": "15", "x_alimentacion": "Pilas AA, Transformador 12 V"}},
        {**b, "id": "md2", "product": "Telescopio NexStar 6SE", "price": 1200, "url": "https://t.es/2", "brand": "Marca", "specs": {"x_apertura": "150", "x_distancia_focal": "1500", "x_peso_total": "13"}},
        {**b, "id": "md3", "product": "Dobson 10 pulgadas", "price": 700, "url": "https://t.es/3", "specs": {"x_apertura": "254"}}, {**b, "id": "md4", "product": "Otra cosa", "category": "Golf", "price": 7, "url": "https://t.es/4"}])
    await a.pg.evaluate("openProd(key(groupName(items.find(i=>i.id==='md1'))))"); await a.pg.wait_for_timeout(300)
    await a.pg.click('.pacts [data-models]'); await a.pg.wait_for_timeout(200)
    c = await a.pg.eval_on_selector_all('#mdList b', 'l=>l.map(x=>x.textContent)'); comprobar(sorted(c) == ['Dobson 10 pulgadas', 'Telescopio NexStar 6SE'], f'candidatos: {c}')
    await a.pg.click('#mdList [data-mdadd*="6se"]'); await a.pg.click('#mdAdd'); await a.pg.click('#mdList [data-mdadd*="dobson"]')
    r = await a.pg.evaluate("Object.fromEntries([...document.querySelectorAll('.mdt tbody tr')].map(t=>[t.cells[0].textContent,[...t.cells].slice(1).map(c=>c.textContent+(c.classList.contains('win')?'*':''))]))")
    comprobar(r['Apertura'] == ['203 mm', '150 mm', '254 mm*'] and r['Aumento máximo útil'] == ['406x', '300x', '508x'] and r['Peso total'][1] == '13 kg*' and r['Mejor precio'][2].endswith('*') and 'Pilas AA' in r['Alimentación'][0], str(r))
    await a.foto('comparar-modelos'); comprobar('Marca' in r, 'falta la marca')
    await a.pg.click('#mdSheet [data-mddel] >> nth=2'); await a.pg.click('#mdOnly')
    l = await a.pg.eval_on_selector_all('.mdt tbody th', 'l=>l.map(x=>x.textContent)'); comprobar('Apertura' in l and 'Marca' not in l, f'solo lo que cambia: {l}')
    await a.pg.go_back(); await a.pg.wait_for_timeout(200); comprobar(await a.pg.evaluate("$('#mdSheet').hidden&&!!prodKey"), 'Atrás no cierra solo la hoja')


async def p_monedas_en_la_fila(a):
    """Revisar monedas: cada fila dice por qué sale y se confirma o corrige ahí; lo que ya está en euros no sale."""
    b = {"status": "pending", "images": [], "category": "Pruebas", "store": "Tienda M", "discount": 0, "shipping": 0}
    await a.abrir(extra=[{**b, "id": "mf1", "product": "Dolar", "price": 17.28, "orig": {"currency": "USD", "shipCurrency": "USD", "price": 18.49, "shipping": 0, "freeFrom": 0, "rate": 1.07}},
        {**b, "id": "mf2", "product": "Euro", "price": 3.72, "orig": {"currency": "EUR", "shipCurrency": "EUR", "price": 3.76, "shipping": 0, "freeFrom": 0, "rate": 1}},
        {**b, "id": "mf3", "product": "Coronas mal", "price": 49, "orig": {"currency": "PLN", "shipCurrency": "PLN", "price": 210, "shipping": 0, "freeFrom": 0, "rate": 4.3}, "history": [{"at": "2026-12-01", "price": 49, "total": 49}]}])
    await a.pg.evaluate("openReview('cur')"); await a.pg.wait_for_timeout(300)
    ids = await a.pg.eval_on_selector_all('[data-curid]', 'l=>l.map(x=>x.dataset.curid).filter(x=>!x.startsWith("dream"))'); comprobar(sorted(ids) == ['mf1', 'mf3'], f'filas: {ids}')
    t = await a.pg.inner_text('[data-curid=mf1]'); comprobar('18,49' in t and '17,28' in t and 'Está bien' in t, t); await a.foto('monedas-fila')
    await a.pg.click('[data-curid=mf1] [data-curok]'); await a.pg.wait_for_timeout(300); i = await a.item('mf1'); comprobar(i['curChecked'] and i['price'] == 17.28, f'confirmar cambia el precio: {i}')
    await a.pg.select_option('[data-curid=mf3] .cur-c', 'EUR'); await a.pg.fill('[data-curid=mf3] .cur-p', '21'); comprobar(await a.pg.inner_text('[data-curid=mf3] [data-curok]') == 'Corregir', 'no cambia el botón')
    await a.pg.click('[data-curid=mf3] [data-curok]'); await a.pg.wait_for_timeout(300); i = await a.item('mf3')
    comprobar(abs(i['price'] - 21) < 0.001 and not i.get('orig') and await a.n('[data-curid^=mf]') == 0, f'corregir: {i}')


async def p_precio_portes_total(a):
    # Tarjeta: precio del artículo, portes y total por separado (pedido por Carlos, 19 dic 2026).
    await a.abrir()
    await a.pg.click('[data-nav=explore]'); await a.pg.wait_for_timeout(200)
    await a.pg.click('.cattile[data-cat=Cargadores]'); await a.pg.wait_for_timeout(300)
    tx = await a.pg.evaluate("[...document.querySelectorAll('.ccard .ptrio')].map(x=>x.innerText.replace(/\\s+/g,' '))")
    comprobar(tx and all('Artículo' in x and 'Portes' in x and 'Total' in x for x in tx), f'faltan artículo/portes/total: {tx}')
    comprobar(any('35,90' in x and '9,90' in x and '45,80' in x for x in tx), f'desglose incorrecto: {tx}')
    await a.foto('precio-portes-total')


async def p_comprobar_ahora(a):
    # Ficha: «Comprobar precio» y «Comprobar stock» también en lo comprado, y precio de hoy frente a lo pagado (19 dic 2026).
    it = {"id": "cpa1", "product": "Granada Hexa T238", "store": "Quimera Airsoft", "url": "https://q.es/h", "price": 80, "shipping": 5.75, "discount": 0, "discountType": "eur", "category": "Granadas", "status": "bought", "paid": 92.70, "boughtAt": "2026-12-01T10:00:00Z", "checkedAt": "2026-12-19T10:00:00Z", "images": []}
    await a.abrir(extra=[it])
    await a.pg.evaluate("openProd('granada hexa t238')"); await a.pg.wait_for_timeout(400)
    comprobar(await a.n('#pfCheck') == 1 and await a.n('#pfStockChk') == 1, 'faltan «Comprobar precio/stock» en lo comprado')
    tx = await a.pg.evaluate("document.querySelector('.phead .pnow')?.innerText||''")
    comprobar('85,75' in tx and '6,95' in tx, f'precio de hoy incorrecto: {tx}')
    await a.foto('comprobar-ahora')


async def p_agrupar_rapido(a):
    """Agrupar al abrir: solo con artículos nuevos, pide solo los grupos de 2 o más, respeta «Son distintos», no separa lo ya vinculado y un fallo no se repite en cada arranque."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{const sent=[];let reply={groups:[]};const of=window.fetch;
      window.fetch=async(u,o)=>{if(String(u).includes('api.anthropic.com')){sent.push(JSON.parse(o.body).messages[0].content);
        return new Response(JSON.stringify({content:[{type:'text',text:JSON.stringify(reply)}]}),{status:200});}return of(u,o);};
      localStorage.setItem('apiKey','clave-de-prueba');const b={price:10,shipping:0,discount:0,discountType:'eur',status:'pending',images:[],category:'Pistolas'};
      const old='2026-01-01T00:00:00Z';
      items.push({...b,id:'ag1',product:'WE Luger P08 4 pulgadas',store:'iGUN',group:'Luger P08 4"',createdAt:old},{...b,id:'ag2',product:'Luger P08 WE 4"',store:'Gunfire',group:'Luger P08 4"',createdAt:old},
        {...b,id:'ag4',product:'Pistola rara',store:'X',group:'Rara',createdAt:old});
      localStorage.setItem('regroup',JSON.stringify({t:Date.now()-30*3600e3,n:1}));
      // 1) sin nada nuevo: no llama a Claude
      items.forEach(i=>{if(!i.createdAt||i.createdAt>old)i.createdAt=old;});
      await autoRegroup();const llamadas0=sent.length;
      // 2) algo nuevo: llama, pide solo grupos de 2+, junta con el nombre que ya tenía el grupo
      localStorage.setItem('regroup',JSON.stringify({t:Date.now()-30*3600e3,n:1}));
      items.push({...b,id:'ag3',product:'Luger P08 de WE (4 inch)',store:'Taiwangun',group:'Luger WE 4 inch',createdAt:new Date().toISOString()});
      reply={groups:[{name:'WE P08 4',ids:['ag1','ag3']}]};await autoRegroup();
      const g=id=>items.find(i=>i.id===id).group;const out={llamadas0,llamadas1:sent.length,pide:/SOLO los grupos de 2 o más/.test(sent[0]||'')&&/ofertas nuevas/.test(sent[0]||''),
        grupos:[g('ag1'),g('ag2'),g('ag3')]};
      // 3) «Son distintos» se respeta
      const s=JSON.parse(localStorage.getItem('notSame')||'[]');s.push(pairK(items.find(i=>i.id==='ag4'),items.find(i=>i.id==='ag1')));localStorage.setItem('notSame',JSON.stringify(s));
      reply={groups:[{name:'x',ids:['ag4','ag1']}]};await regroup(true);out.rara=g('ag4');
      // 4) si falla, no se repite en el siguiente arranque
      localStorage.setItem('regroup',JSON.stringify({t:Date.now()-30*3600e3,n:1}));items.push({...b,id:'ag5',product:'Nueva',store:'Y',createdAt:new Date().toISOString()});
      window.fetch=async()=>new Response('{}',{status:500});await autoRegroup();const t1=JSON.parse(localStorage.getItem('regroup')).t;
      window.fetch=of;return {...out,apuntado:Date.now()-t1<60000};}""")
    comprobar(r['llamadas0'] == 0, f'llama a Claude sin nada nuevo: {r}')
    comprobar(r['llamadas1'] == 1 and r['pide'], f'no pide solo lo nuevo y los grupos de 2+: {r}')
    comprobar(r['grupos'] == ['Luger P08 4"'] * 3, f'al juntar separa lo vinculado o cambia el nombre: {r["grupos"]}')
    comprobar(r['rara'] == 'Rara', 'junta parejas marcadas «Son distintos»')
    comprobar(r['apuntado'], 'un fallo hace que se repita en cada arranque')


async def p_atras_foto(a):
    """Atrás de Android con una foto ampliada abierta: cierra la foto y deja la ficha (y donde estaba)."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{const it=items.find(i=>(i.images||[]).length&&(i.status||'pending')==='pending');
      setNav('explore');openProd(key(groupName(it)));await new Promise(r=>setTimeout(r,50));
      const t=document.querySelector('[data-lb]');if(!t)return {sinFoto:true};t.click();await new Promise(r=>setTimeout(r,50));
      const abierta=!document.getElementById('lb').hidden;history.back();await new Promise(r=>setTimeout(r,300));
      const r1={abierta,foto:!document.getElementById('lb').hidden,ficha:!!prodKey};history.back();await new Promise(r=>setTimeout(r,300));
      return {...r1,fichaDespues:!!prodKey};}""")
    comprobar(not r.get('sinFoto'), 'no hay foto en la ficha de prueba')
    comprobar(r['abierta'] and not r['foto'] and r['ficha'], f'atrás no cierra primero la foto: {r}')
    comprobar(not r['fichaDespues'], f'el segundo atrás no cierra la ficha: {r}')


async def p_comprobar_agotado(a):
    """Comprobar en una web agotada sin precio: vale el stock; si la lectura rápida no saca nada, prueba una completa."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{localStorage.setItem('apiKey','clave-de-prueba');const of=window.fetch;let n=0;const quickIs=[];
      let resp=[{text:'{"products":[{"availability":"Agotado (falta temporal)"}]}'}];
      window.fetch=async(u,o)=>{if(String(u).includes('api.anthropic.com')){const b=JSON.parse(o.body);quickIs.push(b.max_tokens);const t=resp[Math.min(n++,resp.length-1)];
        return new Response(JSON.stringify({content:[{type:'text',text:t.text}]}),{status:200});}return of(u,o);};
      const it={id:'cag1',product:'Correa Kar98k',store:'TaiwanGun',url:'https://tienda.example/correa',price:17.38,status:'pending',images:[],availability:'En stock'};items.push(it);
      const a1=await checkItem(it,'stock');const a2=await checkItem(it,'price');const av=it.availability;
      // la rápida no da nada; la completa sí
      n=0;resp=[{text:'{"products":[]}'},{text:'{"products":[{"product":"Correa Kar98k","price":15,"availability":"En stock"}]}'}];
      const a3=await checkItem(it,'price');window.fetch=of;
      return {a1:a1.ok,a2:a2.ok,av,a3:a3.ok,precio:it.price,llamadas:n};}""")
    comprobar(r['a1'] and r['a2'] and 'Agotado' in r['av'], f'un agotado sin precio da error: {r}')
    comprobar(r['a3'] and r['precio'] == 15 and r['llamadas'] == 2, f'no reintenta con lectura completa: {r}')


async def p_pegar_carrito(a):
    """Pegar carrito: se lee sin Claude (líneas, cantidad por subtotal, total y cambio a €), se empareja con la lista, suma portes e importación y marca comprado repartiendo lo pagado."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{let llamadas=0;const of=window.fetch;window.fetch=async(u,o)=>{if(String(u).includes('anthropic'))llamadas++;return of(u,o);};
      const b={status:'pending',images:[],shipping:'',discount:'',history:[]};
      items.push({...b,id:'ct1',product:'Pistola Prueba P10 4 pulgadas',variant:'madera',store:'Tienda Formosa',price:'95'},
        {...b,id:'ct2',product:'Pistola Prueba P10 6 pulgadas',variant:'madera',store:'Tienda Formosa',price:'99'},
        {...b,id:'ct3',product:'Cargador de gas Prueba P10',store:'Otra Tienda',price:'20'});
      const txt=['TIENDA FORMOSA Shopping cart','1','Carro de la compra','2','Información de envío',
        'Nombre del producto\tPrecio\tCantidad\tBono total\tTotal parcial\tCancelar',
        'Pistola Prueba P10 Edición 4 Pulgadas','Cachas de madera S\tNTD 3190\t','1','31\tNTD 3190\t','取消',
        'Pistola Prueba P10 Versión de 6 pulgadas','Madera M\tNTD 3440\t','1','34\tNTD 3440\t','取消',
        'Cargador de gas Prueba P10','BK\tNTD 500\t','2','10\tNTD 1000\t','取消',
        'Correa de cuero marrón rara','Única\tNTD 640\t','1','6\tNTD 640\t','取消',
        'Total:\tNTD 8270\t','La conversión de moneda es solo como referencia','EUR € 232.07\t','Tenga en cuenta que los gastos de envío no incluyen aranceles'].join('\\n');
      const c=parseCart(txt);
      openCart('');$('#ctText').value=txt;ctRead();
      const picks=CT.cart.lines.map(l=>l.pick);const sk=CT.sk;
      CT.shipV='2750';CT.shipCur='TWD';ctDraw();const tot=ctCalc();
      const html=$('#ctRes').innerHTML;
      await ctApply(true);
      const g=id=>items.find(i=>i.id===id);const nuevo=items.filter(i=>/Correa de cuero/.test(i.product));const otra=items.filter(i=>i.product==='Cargador de gas Prueba P10'&&shopKey(i)===sk);
      window.fetch=of;
      return {n:c.lines.length,qtys:c.lines.map(l=>l.qty),total:c.total,cur:c.cur,eur:c.eur,precio1:c.lines[0].price,nombre1:c.lines[0].name,var1:c.lines[0].variant,
        picks,sk,tot:Math.round(tot.total*100)/100,goods:Math.round(tot.goods*100)/100,hayTotal:html.includes('en total'),
        st1:g('ct1').status,paid1:g('ct1').paid,pr1:g('ct1').price,src:(g('ct1').history.slice(-1)[0]||{}).src,qty3:otra.length?otra[0].qty:0,
        nuevo:nuevo.length?nuevo[0].status:'',ct3:g('ct3').status,llamadas,
        muestra:(shops[sk]&&shops[sk].shipSamples||[]).length,
        suma:Math.round(items.filter(i=>i.fromOrder&&i.fromOrder.startsWith('carrito-')).reduce((s,i)=>s+num(i.paid),0)*100)/100};}""")
    comprobar(r['n'] == 4 and r['qtys'] == [1, 1, 2, 1], f'no lee bien las líneas o cantidades (el bono no es cantidad): {r}')
    comprobar(r['total'] == 8270 and r['cur'] == 'TWD' and r['eur'] == 232.07, f'no lee el total o el cambio: {r}')
    comprobar(r['nombre1'].startswith('Pistola Prueba P10 Edición 4') and r['var1'] == 'Cachas de madera S' and r['precio1'] == 3190, f'nombre/variante/precio mal: {r}')
    comprobar(r['sk'] == 'tiendaformosa', f'no reconoce la tienda: {r}')
    comprobar(r['picks'][0] == 'ct1' and r['picks'][1] == 'ct2' and r['picks'][2] == 'ct3' and r['picks'][3] == 'new', f'empareja mal (4 frente a 6 pulgadas): {r["picks"]}')
    comprobar(r['goods'] == 232.07, f'no usa el cambio de la tienda: {r}')
    # 232,07 + 2750/35,635 (77,17) = 309,24 → IVA 21 % 64,94 + aduana 10 + banco 2 % 6,18 = 390,36
    comprobar(abs(r['tot'] - 390.36) < 0.05 and r['hayTotal'], f'total con portes e importación mal: {r["tot"]}')
    comprobar(r['st1'] == 'bought' and r['src'] == 'carrito' and abs(r['suma'] - r['tot']) < 0.05, f'no marca comprado o lo pagado no suma el total: {r}')
    comprobar(r['qty3'] == 2 and r['ct3'] == 'pending' and r['nuevo'] == 'bought', f'cargador de otra tienda o línea nueva mal: {r}')
    comprobar(r['muestra'] == 1, 'no guarda los portes del pedido en la ficha de la tienda')
    comprobar(r['llamadas'] == 0, 'pegar carrito llama a Claude')


async def p_grafica_comparativa(a):
    """Histórico: gráfica con una línea por tienda, eje de euros, meses, selector de año, precio/con portes, ocultar tiendas y aviso del punto tocado."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{const y=new Date().getFullYear();const d=(m,dd)=>new Date(y,m,dd,12).toISOString();
      const h=(arr)=>arr.map(([m,dd,p])=>({at:d(m,dd),price:p,total:p+9.5}));
      const b={status:'pending',images:[],group:'Pistola Gráfica'};
      items.push({...b,id:'gr1',product:'Pistola Gráfica',store:'Tienda Uno',price:'90',history:h([[0,20,150],[3,1,150],[8,19,120],[11,5,90]])},
        {...b,id:'gr2',product:'Pistola Gráfica',store:'Tienda Dos',price:'110',history:h([[1,10,140],[6,2,125],[10,1,110]])});
      setNav('explore');openProd(key('Pistola Gráfica'));pTab='hist';render();await new Promise(r=>setTimeout(r,60));
      const box=document.querySelector('.pchart');if(!box)return {sin:true};
      const circ=box.querySelectorAll('svg circle:not(.hl)').length,paths=box.querySelectorAll('svg path').length;
      const txt=box.querySelector('svg').textContent;const per=[...box.querySelectorAll('[data-pcper]')].map(x=>x.textContent);
      const leg=box.querySelectorAll('[data-pchide]').length;
      // tocar un punto
      const svg=box.querySelector('svg');const rc=svg.getBoundingClientRect();const D=PC_DATA[key('Pistola Gráfica')];const p0=D.pts.find(p=>p.v===120);
      svg.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:rc.left+p0.cx/D.W*rc.width,clientY:rc.top+p0.cy/D.H*rc.height}));
      const tip=document.querySelector('.pctip');const tipT=tip.hidden?'':tip.textContent;
      // con portes
      document.querySelector('[data-pcmode][data-v="tot"]').click();const vTot=PC_DATA[key('Pistola Gráfica')].pts.map(p=>p.v);
      // ocultar una tienda
      document.querySelector('[data-pchide][data-id="gr2"]').click();const n1=PC_DATA[key('Pistola Gráfica')].pts.length;
      document.querySelector('[data-pchide][data-id="gr1"]').click();const n2=PC_DATA[key('Pistola Gráfica')].pts.length;// no deja ocultar la última
      return {circ,paths,meses:/ene/.test(txt)&&/dic/.test(txt),euros:/€/.test(txt),per,leg,tipT,maxTot:Math.max(...vTot),n1,n2};}""")
    comprobar(not r.get('sin'), 'no sale la gráfica en el Histórico')
    comprobar(r['circ'] == 7 and r['paths'] >= 2, f'no dibuja los puntos y líneas de las dos tiendas: {r}')
    comprobar(r['meses'] and r['euros'], f'faltan meses o euros en los ejes: {r}')
    comprobar('12 meses' in r['per'] and 'Todo' in r['per'] and r['leg'] == 2, f'faltan periodos o leyenda: {r}')
    comprobar('Tienda Uno' in r['tipT'] and '120' in r['tipT'], f'al tocar no dice fecha/tienda/precio: {r["tipT"]}')
    comprobar(r['maxTot'] == 159.5, f'«Con portes» no usa el total: {r}')
    comprobar(r['n1'] == 4 and r['n2'] == 4, f'ocultar tiendas mal: {r}')
    await a.pg.set_viewport_size({'width': 420, 'height': 900})
    await a.pg.evaluate("""async()=>{document.querySelector('[data-pchide][data-id="gr2"]').click();document.querySelector('[data-pcmode][data-v="p"]').click();
      const box=document.querySelector('.pchart');box.scrollIntoView();await new Promise(r=>setTimeout(r,50));const svg=box.querySelector('svg');const rc=svg.getBoundingClientRect();
      const D=PC_DATA[key('Pistola Gráfica')];const p0=D.pts.find(p=>p.v===120);
      svg.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:rc.left+p0.cx/D.W*rc.width,clientY:rc.top+p0.cy/D.H*rc.height}));}""")
    await a.pg.screenshot(path=os.path.join(CAPT, 'grafica-comparativa.png'))


async def p_astronomia(a):
    """Lo de telescopio guardado en «Astronomía», «Telescopios y prismáticos» u «Ópticas» pasa a su categoría; lo de airsoft no se toca."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{const b={status:'pending',images:[],price:9,store:'T'};const L=[['Telescopio Celestron NexStar 8SE','Astronomía'],['Ocular Celestron X-Cel LX 12 mm','Astronomía'],['Cámara ZWO ASI662MC','Astronomía'],
      ['Filtro UV-IR de 1,25" CMOS Optimized','Ópticas'],['Filtro solar Celestron EclipSmart 8"','Astronomía'],['Módulo WiFi Celestron SkyPortal','Astronomía'],['Celestron Cuña Ecuatorial HD PRO','Telescopios y prismáticos'],['Batería Celestron PowerTank Litio','Astronomía'],['Visor red dot táctico','Ópticas'],['Cosa rara','Astronomía'],['Colimador láser','Accesorios de telescopio','Colimadores'],['Prismáticos 10x50','Prismáticos','Compactos']];
      L.forEach(([p,c,s],i)=>items.push({...b,id:'as'+i,product:p,category:c,sub:s||'',brand:i===3?'Baader Planetarium':''}));const n=await astroRecat(),n2=await astroRecat();const g=L.map((_,i)=>{const x=items.find(y=>y.id==='as'+i);return x.category+'|'+(x.sub||'');});
      const bad=ASTRO_RULES.filter(([,c,s])=>!TAXONOMY[c]||(s&&!TAXONOMY[c].includes(s))).map(x=>x[1]+'|'+x[2]);
      return {n,n2,g,bad,sec:secOf('Telescopios'),lee:catFromRead({product:'Filtro UV/IR 1,25',brand:'ZWO',category:'Ópticas'}).category};}""")
    comprobar(r['n'] == 10 and r['n2'] == 0 and not r['bad'], f'cuenta mal o reglas a subcategorías que no existen: {r}')
    ac = 'Accesorios de telescopio|'
    comprobar(r['g'] == ['Telescopios|Altazimutales GoTo (siguen solos)', ac + 'Oculares y portaoculares', 'Astrofotografía|Cámaras planetarias', ac + 'Filtros de 1,25" (31,8 mm)', 'Observación solar|Filtros solares', ac + 'Módulos wifi', 'Monturas de telescopio|Cuñas ecuatoriales', ac + 'Baterías y alimentación', 'Ópticas|', ac + 'Otros accesorios', 'Mantenimiento de telescopio|Colimadores', 'Prismáticos|Compactos'], f'mal ordenado: {r}')
    await a.pg.evaluate("()=>{items.forEach(i=>{if(!/^as/.test(i.id))i.status='discarded'});flt.cat='';flt.sec='Astronomía';['Espectrografía','Observatorios','Libros de astronomía','Fotometría'].forEach((c,j)=>items.push({id:'ax'+j,product:'P'+j,category:c,status:'pending',images:[],price:1,store:'T'}));secCache=null;setNav('explore');render();}")
    await a.pg.wait_for_timeout(300); await a.foto('astronomia')
    comprobar(r['sec'] == 'Astronomía' and r['lee'] == 'Accesorios de telescopio', f'sección o lectura mal: {r}')


async def p_comprados_filtro(a):
    """Comprados vacío por el filtro: lo dice y lleva a lo que hay sin comprar (antes: «Lo que marques como comprado aparecerá aquí»)."""
    await a.abrir(extra=EXTRA)
    await a.pg.evaluate("()=>{items.push({id:'cf1',product:'Cámara de prueba',store:'Astrotienda',category:'Astrofotografía',status:'pending',images:[],price:9});setNav('buys');flt.q='Astrotienda';flt.cat='Hogar';render();}")
    t = await a.pg.inner_text('#view'); comprobar('No has comprado nada con ese filtro' in t and 'Ver 1 sin comprar' in t, f'no explica el vacío: {t[:200]}')
    await a.pg.click('[data-doneexp]'); await a.pg.wait_for_timeout(300)
    comprobar('Cámara de prueba' in await a.pg.inner_text('#view') and await a.pg.evaluate("flt.q+'|'+flt.cat") == 'Astrotienda|', 'no lleva a lo pendiente')


async def p_cesta_notas(a):
    """«Cesta: nombre | mes» en las notas (conector): crea la cesta una vez, mete los artículos y quita la línea."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{baskets={};const b={status:'pending',images:[],price:9,store:'T'};items.push({...b,id:'cn1',product:'Ocular de prueba',notes:'Hola\\nCesta: Mañana <b> | 2026-12'},{...b,id:'cn2',product:'Filtro de prueba',notes:'Cesta: mañana <b>'},{...b,id:'cn3',product:'Otro',notes:'No es la cesta: nada de nada | x | y'});
      const n=await csImport(),n2=await csImport();const l=csList();return {n,n2,l:l.map(x=>[x.name,x.month,x.lines.map(y=>y.i).sort().join()]),notes:['cn1','cn2','cn3'].map(i=>items.find(x=>x.id===i).notes)};}""")
    comprobar(r == {'n': 2, 'n2': 0, 'l': [['Mañana <b>', '2026-12', 'cn1,cn2']], 'notes': ['Hola', '', 'No es la cesta: nada de nada | x | y']}, f'cesta por notas mal: {r}')


async def p_mi_ficha_notas(a):
    """Enlaces «Mi ficha: título | https://…» escritos en las notas (conector): pasan a Mi ficha de todas las ofertas, sin repetir, y salen de la nota."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{const g=id=>items.find(i=>i.id===id);const b={images:[],group:'Pistola Prueba MN'};
      items.push({...b,status:'bought',id:'mn1',product:'Pistola Prueba MN',store:'Tienda A',price:'100',myNotes:'mía',myLinks:'Viejo | https://ejemplo.test/viejo',myAt:'2026-01-01',
        notes:'Garantía 2 años\\n\\nMi ficha: Manual (PDF) | https://ejemplo.test/manual.pdf\\nMi ficha: Viejo | https://ejemplo.test/viejo\\nMi ficha: Malo | javascript:alert(1)'},
        {...b,status:'pending',id:'mn2',product:'Pistola Prueba MN',store:'Tienda B',price:'110',notes:'otra'});
      const n=await myImport();const n2=await myImport();
      return {n,n2,l1:g('mn1').myLinks,l2:g('mn2').myLinks,mine:g('mn2').myNotes,notes:g('mn1').notes,otra:g('mn2').notes};}""")
    bien = 'Viejo | https://ejemplo.test/viejo\nManual (PDF) | https://ejemplo.test/manual.pdf'
    comprobar(r['n'] == 1 and r['n2'] == 0, f'cuenta mal o repite: {r}')
    comprobar(r['l1'] == bien and r['l2'] == bien and r['mine'] == 'mía', f'enlaces o notas mal: {r}')
    comprobar(r['notes'].startswith('Garantía 2 años') and 'manual.pdf' not in r['notes'] and 'javascript:' in r['notes'] and r['otra'] == 'otra', f'nota mal: {r}')


async def p_mi_ficha(a):
    """Mi ficha: notas y enlaces propios del producto, guardados en todas sus ofertas, solo enlaces http(s), texto escapado; sembrado del REC7 una vez."""
    await a.abrir(extra=EXTRA)
    r = await a.pg.evaluate("""async()=>{window.__x=0;const b={status:'pending',images:[],group:'Fusil Prueba MF'};
      items.push({...b,id:'mf1',product:'Fusil Prueba MF',store:'Tienda A',price:'100'},{...b,id:'mf2',product:'Fusil Prueba MF',store:'Tienda B',price:'110'});
      setNav('explore');openProd(key('Fusil Prueba MF'));pTab='mine';render();await new Promise(r=>setTimeout(r,50));
      const tab=!!document.querySelector('[data-ptab="mine"]')&&!document.querySelector('.ptab[data-pt="mine"]').hidden;
      $('#myNotes').value='Muelle M120 <img src=x onerror="window.__x=1">';$('#mySaveNotes').click();await new Promise(r=>setTimeout(r,80));
      $('#myLT').value='Manual';$('#myLU').value='https://ejemplo.test/manual.pdf';$('#myAddLink').click();await new Promise(r=>setTimeout(r,80));
      $('#myLT').value='Malo';$('#myLU').value='javascript:alert(1)';$('#myAddLink').click();await new Promise(r=>setTimeout(r,80));
      $('#myLU').value='https://ejemplo.test/otra';$('#myAddLink').click();await new Promise(r=>setTimeout(r,80));
      const a1=[...document.querySelectorAll('.mylink a')].map(x=>x.getAttribute('href'));
      const g=id=>items.find(i=>i.id===id);const igual=g('mf1').myLinks===g('mf2').myLinks&&g('mf1').myNotes===g('mf2').myNotes;
      document.querySelector('[data-mydel="0"]').click();await new Promise(r=>setTimeout(r,80));
      const a2=[...document.querySelectorAll('.mylink a')].map(x=>x.getAttribute('href'));const notas=$('#myNotes').value;
      // sembrado del REC7 (réplica de prueba)
      localStorage.removeItem('seed_rec7a');
      items.push({status:'bought',images:[],id:'mfr',product:'Fusil Prueba REC7',platform:'REC7 DI',category:'Fusiles de asalto',store:'Tienda C',price:'600'});
      await seedRec7();const sem=g('mfr').myLinks.split('\\n').length;const semN=/KA194-10U/.test(g('mfr').myNotes);
      g('mfr').myNotes='mío';await seedRec7();
      return {tab,a1,a2,igual,notas,x:window.__x,sem,semN,noRepite:g('mfr').myNotes==='mío'};}""")
    comprobar(r['tab'], 'no sale la pestaña Mi ficha')
    comprobar(r['a1'] == ['https://ejemplo.test/manual.pdf', 'https://ejemplo.test/otra'], f'enlaces mal (o deja javascript:): {r["a1"]}')
    comprobar(r['igual'], 'no se guarda en todas las ofertas del producto')
    comprobar(r['a2'] == ['https://ejemplo.test/otra'], f'quitar enlace mal: {r["a2"]}')
    comprobar(r['notas'].startswith('Muelle M120') and r['x'] == 0, f'notas mal o ejecuta código: {r}')
    comprobar(r['sem'] >= 20 and r['semN'] and r['noRepite'], f'sembrado del REC7 mal: {r}')


async def p_aduana_por_pais(a):
    await a.abrir()
    r = await a.pg.evaluate("""()=>{const o=(c,sc,sh)=>({currency:c,shipCurrency:sc,shipping:sh,price:10,rate:1,shipRate:1});
      const b={price:10,shipping:0,status:'pending',product:'x',url:'https://x.test/a'};
      shops.checa={name:'Checa',country:'CZ'};shops.suiza={name:'Suiza',country:'CH'};
      const f=i=>{const c=calc({...b,...i});return [c.out,Math.round(c.imp*100)/100];};
      return {cero:f({store:'Checa',orig:o('EUR','CZK',0),outsideEU:true}),czk:f({store:'Checa',orig:o('CZK','CZK',0)}),
        sinficha:f({store:'Otra',country:'PL',orig:o('PLN','PLN',0),outsideEU:true}),sek:f({store:'Otra',orig:o('SEK','SEK',0)}),
        usd:f({store:'Otra',orig:o('USD','USD',0)})[0],chf:f({store:'Suiza'})[0],no:f({store:'Otra',country:'NO'})[0],mano:f({store:'Otra',outsideEU:true})[0]};}""")
    comprobar(r['cero'] == [False, 0], f'tienda checa en euros con importación: {r}')
    comprobar(r['czk'] == [False, 0.2] and r['sinficha'] == [False, 0.2] and r['sek'] == [False, 0.2], f'UE en otra moneda: solo el banco: {r}')
    comprobar(r['usd'] and r['chf'] and r['no'] and r['mano'], f'fuera de la UE sin importación: {r}')


async def p_envios_promos(a):
    b = {"status": "pending", "images": [], "store": "Tienda Envios", "country": "CZ", "discount": 0, "discountType": "eur", "category": "Accesorios"}
    await a.abrir(extra=[{**b, "id": "ev1", "product": "Tapones de prueba", "url": "https://envios.test/1", "price": 20, "shipping": 0},
        {**b, "id": "ev2", "product": "Correa de prueba", "url": "https://envios.test/2", "price": 30, "shipping": 5},
        {**b, "id": "ev3", "product": "Gorra de prueba", "url": "https://envios.test/3", "price": 30, "shipping": 5, "status": "bought"}])
    await a.pg.evaluate("openShop('tiendaenvios',false)")
    for i, (n, t, p) in enumerate((('GLS', 'casa', '19,17'), ('GLS Punto', 'punto', '9,77'), ('Local', 'tienda', '0'))):
        await a.pg.click('#soAdd'); f = a.pg.locator('#so_list .so-row').nth(i)
        await f.locator('.so-name').fill(n); await f.locator('.so-type').select_option(t); await f.locator('.so-price').fill(p)
    await a.pg.click('#prAdd')
    await a.pg.fill('.pr-name', 'Navidad'); await a.pg.fill('.pr-code', '<img src=x onerror=window.__x=1>'); await a.pg.fill('.pr-disc', '10 %')
    await a.pg.locator('#td_opts').scroll_into_view_if_needed(); await a.foto('envios-promos')
    await a.pg.click('#tdSave'); await a.pg.wait_for_timeout(300)
    r = await a.pg.evaluate("""()=>{const g=i=>items.find(x=>x.id===i);return {t:['ev1','ev2'].map(i=>calc(g(i)).total),br:costBreak(g('ev1')),p:promoFor(g('ev1')).total,s:shops.tiendaenvios,chips:enviosChips('tiendaenvios')};}""")
    comprobar([round(x, 2) for x in r['t']] == [29.77, 35], f'portes de la agencia más barata mal (el propio del artículo manda): {r["t"]}')
    comprobar('GLS Punto' in r['br'] and abs(r['p'] - 27.77) < 0.01, f'desglose o promo mal: {r["br"]} {r["p"]}')
    comprobar('<img' not in r['br'] + r['chips'] and '19,17' in r['chips'], 'promo sin escapar o faltan agencias en el resumen')
    # Otra agencia y portes iguales para todos
    await a.pg.evaluate("openShop('tiendaenvios',false)")
    await a.pg.locator('.so-use').nth(0).check()
    comprobar(await a.pg.input_value('#td_shipping') == '19,17', 'el campo Portes no sigue a la agencia marcada')
    await a.pg.check('#td_shipAll'); await a.pg.click('#tdSave'); await a.pg.wait_for_timeout(400)
    r = await a.pg.evaluate("['ev1','ev2','ev3'].map(i=>calc(items.find(x=>x.id===i)).ship)")
    comprobar(r == [19.17, 19.17, 5], f'portes para todos mal (lo comprado no se toca): {r}')
    # Caducada y futura no cuentan; notas del conector
    r = await a.pg.evaluate("""async()=>{const g=items.find(x=>x.id==='ev1');const T=p=>{shops.tiendaenvios.promos=[p];return !!promoFor(g);};
      const v=[T({name:'a',disc:'10',to:'2020-01-01'}),T({name:'a',disc:'10',from:'2999-01-01'}),T({name:'a',disc:'5 €',min:50}),T({name:'a',disc:'5 €'})];
      await shopSave('notas',{name:'Notas',notes:'Hola\\nEnvío: GLS | casa | 19,17\\nEnvío: GLS Punto | punto | 9,77\\nPromo: Navidad | XMAS10 | 10 % | 2026-12-01 | 2026-12-31'});
      const n=await shopImport(),n2=await shopImport();return {v,n,n2,s:shops.notas};}""")
    comprobar(r['v'] == [False, False, False, True], f'vigencia de promos mal: {r["v"]}')
    comprobar(r['n'] == 3 and r['n2'] == 0 and r['s']['notes'] == 'Hola' and r['s']['shipping'] == '9,77' and r['s']['promos'][0]['to'] == '2026-12-31', f'notas del conector mal: {r}')
    comprobar(not await a.pg.evaluate("window.__x||0"), 'una promo ejecuta código')


async def p_cestas(a):
    """Cestas por meses y sueltas: portes una vez por tienda, mover, comprado, nube privada y copia."""
    img = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect width='200' height='200' fill='white'/%3E%3Ccircle cx='100' cy='100' r='60' fill='%23COL'/%3E%3C/svg%3E"
    b = {"status": "pending", "discount": 0, "discountType": "eur", "category": "Accesorios", "country": "ES", "freeFrom": 0}
    its = [{**b, "id": "ce1", "product": "Linterna", "store": "Tienda Uno", "url": "https://uno.test/1", "price": 20, "shipping": 5, "images": [img.replace('COL', 'f59e0b')]},
        {**b, "id": "ce2", "product": "Correa táctica", "store": "Tienda Uno", "url": "https://uno.test/2", "price": 10, "shipping": 5, "images": [img.replace('COL', '10b981')]},
        {**b, "id": "ce3", "product": "Guantes", "store": "Tienda Dos", "url": "https://dos.test/3", "price": 30, "shipping": 4, "freeFrom": 50, "images": [img.replace('COL', '6366f1')]},
        {**b, "id": "ce4", "product": "Linterna", "store": "Tienda Dos", "url": "https://dos.test/4", "price": 22, "shipping": 4, "images": []}]
    await a.abrir(extra=its)
    comprobar(await a.n('.hmod .cs-card.add') >= 1, 'Inicio no enseña Mis cestas')
    r = await a.pg.evaluate("""()=>{const m=csNow();const x=csCreate(m,'Airsoft <img src=x onerror=window.__x=1>'),y=csCreate(m,''),z=csCreate(m,'');delete baskets[z.id];const f=[1,2,3].map(()=>csCreate('',''));
      csAddTo(x,csBestIds(['ce1','ce4','ce2','ce3']));csPut(x);window.cx=x.id;window.cy=y.id;const c=csCalc(x);
      return {z:typeof z,f:f.every(o=>o.id)&&new Set(f.map(o=>o.name)).size,n:c.n,tot:c.total,ship:c.ship,dif:x.name!==y.name};}""")
    comprobar(r['z'] == 'object' and r['f'] == 3, f'no deja más de 2 por mes: {r}')
    comprobar(r['n'] == 3 and abs(r['ship'] - 9) < 0.01 and abs(r['tot'] - 69) < 0.01, f'portes una vez por tienda mal: {r}')
    await a.pg.evaluate("setNav('lists')"); await a.pg.click('[data-list=baskets]'); await a.pg.wait_for_timeout(300)
    await a.foto('cestas', True)
    comprobar(await a.n('.cs-card[data-csopen]') == 5, 'no salen las cestas')
    await a.pg.locator('.cs-card[data-csopen]').first.click(); await a.pg.wait_for_timeout(300)
    await a.foto('cesta-abierta', True)
    # Cantidad y envío gratis al llegar al mínimo (30 × 2 ≥ 50)
    await a.pg.locator('.cs-it', has_text='Guantes').locator('[data-csq="1"]').click()
    r = await a.pg.evaluate("(()=>{const c=csCalc(csGet(cx));return [c.total,c.ship]})()")
    comprobar(abs(r[0] - 95) < 0.01 and r[1] == 5, f'cantidad o envío gratis mal: {r}')
    # Cambiar de tienda la linterna
    await a.pg.select_option('[data-csswap="ce1"]', 'ce4')
    comprobar(await a.pg.evaluate("csGet(cx).lines.some(l=>l.i==='ce4')&&!csGet(cx).lines.some(l=>l.i==='ce1')"), 'no cambia de tienda')
    # Mover conserva la cantidad
    await a.pg.locator('.cs-it', has_text='Guantes').locator('[data-csto]').click(); await a.pg.wait_for_timeout(150); await a.foto('cesta-mover')
    await a.pg.evaluate("document.querySelector(`[data-cspick='${cy}']`).click()")
    r = await a.pg.evaluate("[csGet(cy).lines,csGet(cx).lines.length,vis('csSheet')]")
    comprobar(r == [[{'i': 'ce3', 'q': 2}], 2, False], f'mover mal: {r}')
    # Comprado sale del total; borrar no toca los artículos; atrás vuelve a la lista de cestas
    r = await a.pg.evaluate("""()=>{const g=i=>items.find(x=>x.id===i);g('ce2').status='bought';render();const c=csCalc(csGet(cx));const out=[c.done.length,c.total,document.querySelectorAll('.cs-it.done').length];navBack();out.push(csCur,listHome);return out;}""")
    comprobar(r[0] == 1 and abs(r[1] - 26) < 0.01 and r[2] == 1 and r[3] is None and r[4] is False, f'comprado o atrás mal: {r}')
    # Ficha: botón y hoja
    await a.pg.evaluate("openProd(key('Linterna'))"); await a.pg.wait_for_timeout(200)
    comprobar('En 1 cesta' in await a.pg.inner_text('[data-csadd]'), 'la ficha no dice que está en una cesta')
    await a.pg.click('[data-csadd]'); await a.pg.select_option('#csNMon', ''); await a.pg.fill('#csNName', 'Regalos'); await a.pg.click('[data-cscreate]')
    comprobar(await a.pg.evaluate("csList().some(b=>b.name==='Regalos'&&b.lines.length===1)"), 'no crea la cesta desde la ficha')
    # Nube (simulada): solo en la parte privada, gana lo más reciente y el borrado viaja
    r = await a.pg.evaluate("""async()=>{const S={};const d=p=>({get:async()=>({exists:!!S[p],data:()=>S[p]}),set:async v=>{S[p]={b:{...((S[p]||{}).b||{}),...v.b}}},onSnapshot:()=>()=>{}});
      const f0=fs,m0=me;fs={doc:d};me={uid:'u1',email:'a@ejemplo.es'};const n=csList().length;await csCloudSync();const rutas=Object.keys(S);
      const viejo=JSON.parse(JSON.stringify(csGet(cy)));csPut({id:cy,del:true,at:viejo.at});await new Promise(r=>setTimeout(r,20));csMerge({[cy]:viejo});items.push({id:'cesta_v',kind:'basket',status:'basket',product:'x',images:[]});
      const out={rutas,n,subidas:Object.keys(S[rutas[0]].b).length,borrada:!csGet(cy),nube:S[rutas[0]].b[cy].del,art:!!items.find(i=>i.id==='ce3')};csForget();out.vacio=csList().length;await csCloudSync();out.vuelve=csList().length;out.limpia=!items.some(i=>i.id==='cesta_v');fs=f0;me=m0;return out;}""")
    comprobar(r['rutas'] == ['users/u1/private/baskets'] and r['subidas'] == r['n'] and r['borrada'] and r['nube'] and r['art'], f'nube de cestas mal: {r}')
    comprobar(r['limpia'] and r['vacio'] == 0 and r['vuelve'] == r['n'] - 1, f'no se recuperan de la nube: {r}')
    await a.pg.reload(); await a.pg.wait_for_timeout(1200)
    comprobar(await a.pg.evaluate("csList().length") == r['n'] - 1, 'no se guardan al recargar')
    comprobar(not await a.pg.evaluate("window.__x||0"), 'el nombre de una cesta ejecuta código')
    await a.pg.evaluate("setPref('theme','light');setNav('home')"); await a.pg.wait_for_timeout(300)
    await a.pg.locator('.cs-row').scroll_into_view_if_needed(); await a.foto('cestas-inicio-claro')


async def p_cestas_compartidas(a):
    """Dos cuentas (nube simulada con las reglas de visibleTo): cada una mete cosas en la misma cesta, regalos ocultos, comprado, salir y dejar de compartir."""
    b = {"status": "pending", "discount": 0, "discountType": "eur", "category": "Accesorios", "country": "ES", "freeFrom": 0, "images": []}
    await a.abrir(extra=[{**b, "id": "sc1", "product": "Linterna", "store": "Tienda Uno", "url": "https://uno.test/1", "price": 20, "shipping": 5},
        {**b, "id": "sc2", "product": "Collar sorpresa", "store": "Tienda Uno", "url": "https://uno.test/2", "price": 40, "shipping": 5, "people": "Bea"},
        {**b, "id": "sc3", "product": "Bolso <img src=x onerror=window.__x=1>", "store": "Tienda Uno", "url": "https://uno.test/3", "price": 30, "shipping": 5}])
    r = await a.pg.evaluate("""async()=>{const S={};const w=ms=>new Promise(r=>setTimeout(r,ms));
      const ref=p=>({get:async()=>({exists:!!S[p],data:()=>S[p]}),set:async(v,o)=>{if(v===undefined||JSON.stringify(v)===undefined)throw 1;S[p]=o&&o.merge?{...(S[p]||{}),...v,...(v.b?{b:{...((S[p]||{}).b||{}),...v.b}}:{})}:v;},delete:async()=>{delete S[p];},onSnapshot:()=>()=>{},collection:c=>col(p+'/'+c)});
      const col=p=>({doc:i=>ref(p+'/'+i)});fs={doc:ref,collection:col};
      const ana={uid:'uA',email:'ana@ejemplo.es',displayName:'Ana López'},bea={uid:'uB',email:'bea@ejemplo.es',displayName:'Bea Ruiz'};
      const sesiones={};const guarda=()=>{sesiones[me.uid]={baskets:JSON.parse(JSON.stringify(baskets)),profile};};
      // Entra como u: recibe los documentos de los demás solo si el perfil del otro lo permite y está en visibleTo
      const entra=u=>{if(me)guarda();me=u;csShForget();const s=sesiones[u.uid]||{baskets:{},profile:{contacts:[],defShare:[]}};baskets=s.baskets;profile=s.profile;csReady=csMineReady=true;recibe();};
      const recibe=()=>{csSh.clear();for(const o of [ana,bea])if(o.uid!==me.uid&&((S['profiles/'+o.uid]||{}).sharedWith||[]).includes(me.email))for(const [p,d] of Object.entries(S))if(p.startsWith('users/'+o.uid+'/items/')&&(d.visibleTo||[]).includes(me.email))csShSet(o.uid,o.email,p.split('/').pop(),JSON.parse(JSON.stringify(d)));};
      const out={};
      entra(ana);profile={contacts:[{name:'Bea',email:'bea@ejemplo.es'}],defShare:[]};await saveProfile();
      const c=csCreate('2027-03','Marzo juntos');csAddTo(c,['sc1','sc2']);csPut(c);csSwapNav(c.id);
      document.querySelector('[data-cspeople]').click();document.querySelector('[data-csper="bea@ejemplo.es"]').click();document.querySelector('[data-cspsave]').click();await w(30);await csPublish();
      const docA=S['users/uA/items/cesta_'+c.id];out.ve=docA.visibleTo;out.regaloOculto=!JSON.stringify(docA).includes('Collar');out.anaVe=csCalc(csGet(c.id)).n;out.avisa=/solo lo ves tú/.test(document.querySelector('#view').textContent);
      // Bea la recibe, mete algo (se ve en su contacto) y compra lo de Ana
      entra(bea);out.aviso=document.querySelector('#status').textContent;const g=csGet(c.id);out.beaVe=[g.name,g.month,csCalc(g).n,csCalc(g).total];
      csAddTo(g,['sc3']);csPut(g);await w(30);out.contacto=(S['profiles/uB'].sharedWith||[]).join();
      csSwapNav(c.id);out.portes=[csCalc(csGet(c.id)).ship,csCalc(csGet(c.id)).total];out.sinEditar=!document.querySelector('[data-csedit],[data-cspeople]');window.__foto=1;
      document.querySelector('[data-csgot]').click();await csPublish();out.enItems=items.some(i=>i.kind==='basket'||i._ext);
      // Ana ve lo de Bea y que ha comprado la linterna; no puede quitar lo de Bea
      entra(ana);csSwapNav(c.id);out.ana=[csCalc(csGet(c.id)).n,csCalc(csGet(c.id)).done.length];out.txt=document.querySelector('#view').textContent;out.quitar=document.querySelectorAll('[data-csrm]').length;out.linternaPend=items.find(i=>i.id==='sc1').status;
      // Un tercero que no está en la cesta no cuela líneas
      csShSet('uX','malo@ejemplo.es','cesta_'+c.id,{kind:'basket',bid:c.id,ownerE:'malo@ejemplo.es',members:[{e:'ana@ejemplo.es'}],lines:[{i:'z',name:'Intruso',price:1}],got:[]});out.intruso=csCalc(csGet(c.id)).n;out.sigueMia=!csGet(c.id).guest;
      window.__ana=()=>{};guarda();
      // Bea sale; Ana deja de compartir
      entra(bea);csPut({id:c.id,del:true,guest:true,pub:true,at:csGet(c.id).at});await csPublish();out.beaFuera=[csList().length,!S['users/uB/items/cesta_'+c.id]];
      entra(ana);const m=csGet(c.id);m.shared=[];csPut(m);await csPublish();out.anaDeja=[!S['users/uA/items/cesta_'+c.id],csCalc(csGet(c.id)).n];
      m.shared=[{e:'bea@ejemplo.es',n:'Bea'}];csPubLast.clear();csPut(m);await csPublish();out.vuelve=!!S['users/uA/items/cesta_'+c.id];
      csSwapNav(c.id);return out;}""")
    comprobar(r['ve'] == ['bea@ejemplo.es'] and r['regaloOculto'] and r['anaVe'] == 2 and r['avisa'], f'compartir o regalo oculto mal: {r}')
    comprobar(r['beaVe'][:3] == ['Marzo juntos', '2027-03', 1] and abs(r['beaVe'][3] - 25) < 0.01 and 'Ana ha compartido contigo' in r['aviso'], f'Bea no la recibe bien: {r}')
    comprobar(r['contacto'] == 'ana@ejemplo.es' and r['portes'][0] == 5 and abs(r['portes'][1] - 55) < 0.01, f'portes una vez entre los dos, o contacto, mal: {r}')
    comprobar(r['sinEditar'] and not r['enItems'], f'el invitado edita lo que no debe o la cesta entra en los artículos: {r}')
    comprobar(r['ana'] == [3, 1] and 'Lo ha comprado Bea' in r['txt'] and 'De Bea' in r['txt'] and r['quitar'] == 2 and r['linternaPend'] == 'pending', f'Ana no ve lo de Bea: {r}')
    comprobar(r['intruso'] == 3 and r['sigueMia'], f'un tercero cuela cosas: {r}')
    comprobar(r['beaFuera'] == [0, True] and r['anaDeja'][0] and r['vuelve'], f'salir o dejar de compartir mal: {r}')
    comprobar(not await a.pg.evaluate("window.__x||0"), 'una línea compartida ejecuta código')
    await a.pg.evaluate("""()=>{const id=csCur;csShSet('uB','bea@ejemplo.es','cesta_'+id,{kind:'basket',bid:id,byN:'Bea Ruiz',ownerE:'ana@ejemplo.es',members:[{e:'bea@ejemplo.es',n:'Bea'}],lines:[{i:'q1',q:1,name:'Bolso de cuero',store:'Tienda Dos',price:45,ship:4,cur:'EUR'}],got:[csKey('ana@ejemplo.es','sc1')]});$('#status').hidden=true;render();window.scrollTo(0,0);}""")
    await a.pg.wait_for_timeout(200); await a.foto('cesta-compartida', True)
    await a.pg.evaluate("openCsPeople(csCur)"); await a.pg.wait_for_timeout(200); await a.foto('cesta-personas')
    await a.pg.evaluate("me=null;fs=null")


async def p_categorias_propias(a):
    """Al guardar algo sin categoría conocida se pregunta: generales, propias aparte y crear; sin preguntar si se reconoce."""
    b = {"status": "pending", "images": [], "discount": 0, "discountType": "eur", "shipping": 3, "price": 10, "store": "Tienda Cat"}
    await a.abrir(extra=[{**b, "id": "mc1", "product": "Señuelo flotante", "url": "https://cat.test/1", "category": "Inventos"}])
    await a.pg.evaluate("""()=>{cfg.key='x';window.__lee={};askClaude=async o=>[{product:'Caña telescópica',store:'Tienda Cat',price:25,shipping:3,images:[],...window.__lee,url:o.url}];}""")
    lee = lambda d, u: a.pg.evaluate("async([d,u])=>{window.__lee=d;await processShared([],u);await new Promise(r=>setTimeout(r,400));return [vis('mcSheet'),items[items.length-1].category,items[items.length-1].id]}", [d, u])
    r = await lee({"product": "Pistola de prueba", "category": "pistolas"}, "https://cat.test/a")
    comprobar(r[:2] == [False, 'Pistolas'], f'una reconocida no debe preguntar: {r}')
    r = await lee({"category": "Cetrería <img src=x onerror=window.__x=1>"}, "https://cat.test/b")
    comprobar(r[0] and r[1] == '', f'no pregunta con una desconocida: {r}'); cid = r[2]
    comprobar((await a.pg.input_value('#mcName')).startswith('Cetrería'), 'no propone la idea leída')
    await a.pg.fill('#mcName', 'Cetrería'); await a.foto('categoria-pregunta')
    await a.pg.click('#mcNew button'); await a.pg.wait_for_timeout(400)
    r = await a.pg.evaluate("id=>[vis('mcSheet'),items.find(i=>i.id===id).category,ownCats(),genCats().includes('Cetrería'),secOf('Cetrería'),secOf('Pistolas')]", cid)
    comprobar(r[:5] == [False, 'Cetrería', ['Cetrería'], False, '⭐ Propias'] and r[5] != '⭐ Propias', f'la propia se mezcla con las generales: {r}')
    # Otra tienda del mismo producto: se copia sin preguntar. General con subcategoría. Cola de dos.
    r = await lee({"category": ""}, "https://cat2.test/c"); comprobar(r[:2] == [False, 'Cetrería'], f'no copia la del mismo producto: {r}')
    await a.pg.evaluate("()=>{const b={status:'pending',images:[],price:5,store:'T',category:''};items.push({...b,id:'q1',product:'Cosa rara uno'},{...b,id:'q2',product:'Artilugio dos'});askCats(items.slice(-2));}")
    await a.pg.wait_for_timeout(200); await a.pg.click('#mcBody [data-mccat="Hogar"]'); await a.pg.click('[data-mcsub="Cocina"]'); await a.pg.wait_for_timeout(500)
    comprobar(await a.pg.evaluate("[items.find(i=>i.id==='q1').category,items.find(i=>i.id==='q1').sub,mcCur&&mcCur.id].join()") == 'Hogar,Cocina,q2', 'subcategoría o cola mal')
    await a.pg.evaluate("navBack()"); await a.pg.wait_for_timeout(400)
    comprobar(not await a.pg.evaluate("vis('mcSheet')"), 'atrás no cierra la hoja')
    await a.pg.evaluate("openProd(key(groupName(items.find(i=>i.id==='q2'))))")
    comprobar(await a.n('[data-askcat=q2]') == 1, 'la ficha no deja poner la categoría')
    # Grandes almacenes: buscador por subcategoría, departamentos y sección de las nuevas sin mover las de siempre
    await a.pg.evaluate("openCatAsk({id:'q2'})"); await a.pg.wait_for_timeout(200)
    comprobar(await a.n('#mcGen h4') >= 8, 'faltan departamentos'); await a.foto('categoria-departamentos')
    await a.pg.fill('#mcFind', 'guiado'); await a.foto('categoria-buscar'); await a.pg.click('[data-mcboth="Astrofotografía|Guiado"]'); await a.pg.wait_for_timeout(300)
    r = await a.pg.evaluate("""()=>{const i=items.find(i=>i.id==='q2');const h=q=>{const d=document.createElement('div');d.innerHTML=mcGen(q);return d.textContent;};const rep=Object.entries(TAXONOMY).filter(([c,v])=>new Set(v).size!==v.length).map(x=>x[0]);
      return {q:[i.category,i.sub],cam:h('camiseta').includes('Ropa › Camisetas'),wal:h('walkie').includes('Radio › Walkies'),beb:h('bebes').includes('Bebés'),afi:['numismática','aeromodelismo','filatelia','monedas','astronomía','radioafición','minerales','supervivencia','domótica','zigbee','electricidad','química','kayak','náutica','pegatinas','regalos personalizados','broma','minigolf','superthings','maquetas','oficina','pijamas','cuello','fundas de mandos','piezas','decoración','tablets','filtros solares','barlow','oculares','dardos','vóley','voleibol','esgrima','balonmano','fútbol sala','baloncesto','gimnasia rítmica','gimnasia deportiva','baile','ganchillo','amigurumi','diamond','marquetería','hama','fofuchas','manga','funko','camping','acampada','sony','xbox','steam','nintendo','flores','guitarra','martillo','sierra','dremel','taladro','perfumería','perfumes','cremas','cosmética','binoculares','microscopio','colimador','eclipse','espectrógrafo','observatorio','planisferio','compex','electrodos','arte','pintura','ferretería','tornillos','fontanería','nutrición','proteínas','cuchillos','chef','vinos','electrodomésticos','boda','comunión','bautizo','porteo','gatos','conejos','reptiles','exóticas'].filter(q=>/Ninguna/.test(h(q))),sec:[secOf('Fotografía'),secOf('Golf'),secOf('LEGO'),secOf('Pistolas')],rep,sinDep:Object.keys(TAXONOMY).filter(c=>!DEPT_OF.has(c)),mal:[...DEPT_OF.keys()].filter(c=>!TAXONOMY[c])};}""")
    comprobar(r['q'] == ['Astrofotografía', 'Guiado'] and r['cam'] and r['wal'] and r['beb'] and not r['afi'], f'buscar en subcategorías mal: {r}')
    comprobar(r['sec'] == ['Fotografía', 'Golf', 'LEGO', 'Airsoft'] and not r['rep'] and not r['sinDep'] and not r['mal'], f'departamentos o secciones mal: {r}')
    await a.pg.evaluate("items.find(i=>i.id==='q2').category=''")
    # Escrita en Editar = propia; renombrar y borrar; pasar una inventada a propias; nube privada
    await a.pg.evaluate("openForm(items.find(i=>i.id==='q2'))"); await a.pg.fill('#fCategory', 'Canicros'); await a.pg.evaluate("$('#form').requestSubmit()"); await a.pg.wait_for_timeout(500)
    r = await a.pg.evaluate("""async()=>{const o1=ownCats().join();await mcRename('Canicros','Acampada');const o2=[ownCats().join(),items.find(i=>i.id==='q2').category];mcPut('Inventos');const o3=secOf('Inventos');
      const S={};fs={doc:p=>({get:async()=>({exists:!!S[p],data:()=>S[p]}),set:async v=>{S[p]={c:{...((S[p]||{}).c||{}),...v.c}}},onSnapshot:()=>()=>{}})};me={uid:'u1',email:'a@ejemplo.es'};await mcCloudSync();const antes=ownCats().join();mcForget();const vacio=ownCats().length;await mcCloudSync();const des=ownCats().join();fs=null;me=null;return {o1,o2,o3,rutas:Object.keys(S),antes,vacio,des};}""")
    comprobar(r['o1'] == 'Canicros,Cetrería' and r['o2'] == ['Acampada,Cetrería', 'Acampada'] and r['o3'] == '⭐ Propias', f'crear en Editar, renombrar o pasar a propia mal: {r}')
    comprobar(r['rutas'] == ['users/u1/private/cats'] and r['vacio'] == 0 and r['antes'] == r['des'], f'nube de categorías mal: {r}')
    comprobar(not await a.pg.evaluate("window.__x||0"), 'el nombre de una categoría ejecuta código')
    await a.pg.evaluate("()=>{window.__noSec=false;closeProd();setNav('explore');}"); await a.pg.wait_for_timeout(300)
    comprobar(await a.n('[data-sec="⭐ Propias"]') == 1, 'no sale la sección Propias'); await a.foto('categorias-secciones')


async def p_detalles_catalogo(a):
    """Catálogo de detalles: todas las categorías tienen los suyos, las subcategorías existen y cada línea se entiende."""
    await a.abrir()
    r = await a.pg.evaluate("""()=>{const all=Object.keys(TAXONOMY),mal=[],subs=[],OLD_EPO=['Visión nocturna y térmica','Aikido y kendo','Zapatillas de ciclismo','Caravana y furgoneta','Segway y autoequilibrados'];const sin=all.filter(c=>c!=='LEGO'&&!X_IDX.has(norm(c)));
      X_IDX.forEach((d,c)=>[d.base,...d.subs.values()].forEach(t=>xLines(t).forEach(l=>{const f=xField(l);if(!f||(!f.bool&&!f.num&&!f.opts&&!f.at&&!f.calc&&!f.free)||!/^[a-zA-Z_0-9]+$/.test(f.key))mal.push(c+': '+l);})));
      Object.entries(DETAILS).forEach(([cs,d])=>Object.keys(d).filter(k=>k!=='*').forEach(k=>k.split(';').forEach(s=>{const c=cs.split(';').flatMap(c=>CAT_SPLIT[c]||[c]).filter(c=>TAXONOMY[c]);if(!c.some(x=>norm(x)===norm(s)||TAXONOMY[x].some(y=>norm(y)===norm(s)))&&!OLD_EPO.includes(s)&&!['Tees','Ebb'].includes(s))subs.push(cs+' > '+s);})));
      return {sin,mal,subs,n:X_LABEL.size};}""")
    comprobar(not r['sin'] and not r['mal'] and not r['subs'] and r['n'] > 500, f'catálogo mal: {r}')
    # Se reconocen por el nombre, y lo guardado en la ficha manda
    v = await a.pg.evaluate("""()=>{const f=(category,product,sub,specs)=>Object.fromEntries([...facetsOf({category,product,sub:sub||'',specs:specs||{}})].map(([g,s])=>[g,[...s].join('+')]));
      return [f('Pistolas','WE M92 GBB CO2 negra'),f('Pistolas','Pistola green gas blowback'),f('Rifles','M4 AEG mosfet','AEG'),f('Pistolas','Pistola X','',{system:'Gas sin blowback (NBB)'}),
        f('Golf','Hierros forjados 5-PW acero stiff zurdo','Hierros'),f('Golf','Driver 10.5° grafito','Drivers',{x_flex:'Senior',x_loft:'12'}),f('Golf','Bolas recuperadas 3 capas x24'),f('Golf','Red de práctica','Entrenamiento'),
        f('Accesorios de telescopio','Ocular Plössl 25 mm 1,25"','Oculares y portaoculares'),f('Hogar','Freidora sin grill')];}""")
    comprobar(v[0].get('Propulsión') == 'CO₂' and v[0].get('Blowback') == 'Con blowback' and v[0].get('Color') == 'Negro', f'GBB de CO₂ mal: {v[0]}')
    comprobar(v[1].get('Propulsión') == 'Gas' and v[2].get('Propulsión') == 'Eléctrica' and v[2].get('Mosfet / gatillo electrónico') == 'Sí', f'gas o eléctrica mal: {v[1]} {v[2]}')
    comprobar(v[3].get('Blowback') == 'Sin blowback' and v[3].get('Propulsión') == 'Gas', f'la ficha no cuenta: {v[3]}')
    comprobar(v[4].get('Mano') == 'Zurdo' and v[4].get('Flex') == 'Stiff (S)' and v[4].get('Juego') == '5-PW' and v[4].get('Fabricación') == 'Forjado', f'hierros mal: {v[4]}')
    comprobar(v[5].get('Flex') == 'Senior (A)' and v[5].get('Loft') == '12°', f'lo de la ficha debe mandar sobre el nombre: {v[5]}')
    comprobar(v[6].get('Estado') == 'Recuperadas' and v[6].get('Capas') == '3 capas' and v[6].get('Bolas por caja') == '24', f'bolas mal: {v[6]}')
    r = await a.pg.evaluate("""()=>{const f=(p,s)=>{const i={category:'Ropa',sub:s,product:p,specs:{}};return [Object.fromEntries([...facetsOf(i)].map(([g,x])=>[g,[...x].join('+')])),fiMissing([i]).map(fiLbl)];};
      return [f('Pantalón super skinny tiro alto mujer','Pantalones'),f('Pantalón de esquí hombre recto','Pantalones'),f('Vaquero campana cintura baja','Vaqueros'),f('Pantalón chino Dockers de pinzas','Pantalones'),f('Sobretodo cruzado de lana hombre','Abrigos'),f('Cazadora bomber','Chaquetas'),f('Levita novio','Trajes')];}""")
    comprobar(r[0][0].get('Corte') == 'Súper skinny' and r[0][0].get('Tiro (cintura)') == 'Alto' and r[2][0].get('Corte') == 'Campana' and r[2][0].get('Tiro (cintura)') == 'Bajo', f'pantalones mal: {r[0]} {r[2]}')
    comprobar({'Impermeable', 'Forro / abrigo'} <= set(r[1][1]) and 'Impermeable' not in r[3][1] and 'Pinzas' in r[3][1] and 'Chino / Docker' in r[3][0].get('Estilo'), f'dependencias de pantalón mal: {r[1]} {r[3]}')
    comprobar(r[4][0].get('Tipo de abrigo') == 'Sobretodo' and r[5][0].get('Tipo de chaqueta') == 'Cazadora bomber' and r[6][0].get('Tipo de prenda') == 'Levita', f'abrigos mal: {r[4:]}')
    r = await a.pg.evaluate("""()=>[['Polvos traslúcidos sueltos mate','Polvos'],['Polvos compactos tono medio','Polvos'],['Eyeliner rotulador negro waterproof','Eyeliners y lápices de ojos'],['Barra de labios roja mate','Labios']].map(([p,s])=>{const i={category:'Maquillaje',sub:s,product:p,specs:{}};return [Object.fromEntries([...facetsOf(i)].map(([g,x])=>[g,[...x].join('+')])),fiMissing([i]).map(fiLbl)];})""")
    comprobar(r[0][0].get('Tipo de polvo') == 'Traslúcidos' and not r[0][1] and r[1][0].get('Tono') == 'Medio', f'polvos mal: {r[:2]}')
    comprobar(r[2][0].get('Formato') == 'Rotulador' and r[2][1] == ['Punta'] and not r[3][1], f'ojos o labios mal: {r[2:]}')
    r = await a.pg.evaluate("""()=>{const f=(category,sub,product,specs)=>{const i={category,sub,product,specs:specs||{}};return [Object.fromEntries([...facetsOf(i)].map(([g,x])=>[g,[...x].join('+')])),fiMissing([i]).map(fiLbl)];};
      return [f('Perfumes','Hombre','Colonia hombre whisky y madera 100 ml'),f('Perfumes','Hombre','Eau de toilette cítrica marina 50 ml'),f('Perfumes','Hombre','Colonia X',{x_color_del_frasco:'Azul'}),f('Perfumes','Hombre','Colonia X',{x_color_del_frasco:'Azul',x_momento:'Noche'}),
        f('Cuidado masculino','Afeitado','Afeitadora eléctrica'),f('Cuidado masculino','Afeitado','Espuma de afeitar'),f('Cuidado masculino','Aftershave','Bálsamo aftershave piel sensible 100 ml')];}""")
    comprobar([x[0].get('Momento') for x in r[:4]] == ['Noche', 'Día', 'Día', 'Noche'] and 'Licorosa' in r[0][0].get('Familia', ''), f'perfumes mal: {r[:4]}')
    comprobar('Tipo de afeitadora' in r[4][1] and 'Tipo de afeitadora' not in r[5][1] and 'Tipo de piel' in r[5][1] and not r[6][1], f'cuidado masculino mal: {r[4:]}')
    r = await a.pg.evaluate("()=>['Cambiador portátil de viaje','Mueble cambiador con cajones'].map(p=>{const i={category:'Bebés',sub:'Cambiadores',product:p,specs:{}};return fiMissing([i]).map(fiLbl);})")
    comprobar('Bolsillos (pañales, toallitas)' in r[0] and 'Peso máximo' not in r[0] and 'Peso máximo' in r[1] and 'Colchoneta incluida' in r[1], f'cambiadores mal: {r}')
    r = await a.pg.evaluate("""()=>{const f=(category,sub,product,price)=>{const i={category,sub,product,price,specs:{}};return [Object.fromEntries([...facetsOf(i)].map(([g,x])=>[g,[...x].join('+')])),fiMissing([i]).map(fiLbl)];};
      return [f('Whisky','Escocés de malta (single malt)','Macallan 18 años Sherry Oak single malt 43 % 70 cl estuche',350),f('Whisky','Escocés blended','Whisky blended 70 cl',12),f('Tequila y mezcal','Mezcal','Mezcal espadín joven 100% agave 70 cl',60),f('Vinos','Tintos','Vega Sicilia Único 2012 gran reserva tempranillo 75 cl',400),
        f('Perros','Salud y antiparasitarios','Pipeta antiparasitaria pulgas y garrapatas'),f('Perros','Pienso y comida','Pienso cachorro raza grande pollo 12 kg'),f('Bebés','Tronas','Trona portátil de viaje plegable'),f('Bebés','Tronas','Trona fija de madera')];}""")
    w = r[0][0]
    comprobar(w.get('Origen') == 'Escocia' and w.get('Región escocesa') == 'Speyside' and w.get('Edad') == '18 años' and w.get('Barrica') == 'Jerez (sherry)' and w.get('Gama (por precio)') == 'Colección' and r[1][0].get('Gama (por precio)') == 'De diario', f'whisky mal: {r[:2]}')
    comprobar(r[2][0].get('Destilado') == 'Mezcal' and r[2][0].get('Agave') == 'Espadín' and not r[2][1] and r[3][0].get('Añada') == '2012' and r[3][0].get('Gama (por precio)') == 'Colección', f'mezcal o vino mal: {r[2:4]}')
    comprobar(r[4][0].get('Formato') == 'Pipeta' and r[4][1] == ['Peso del animal'] and not r[5][1], f'mascotas mal: {r[4:6]}')
    comprobar(r[6][0].get('Tipo de trona') == 'Portátil / de viaje' and 'Plegada cabe en el bolso o el coche' in r[6][1] and 'Plegada cabe en el bolso o el coche' not in r[7][1], f'tronas mal: {r[6:]}')
    comprobar('Color' not in v[7] and v[8].get('Diseño') == 'Plössl' and v[8].get('Focal') == '25 mm', f'red u ocular mal: {v[7]} {v[8]}')


async def p_filtros_grupos(a):
    """Filtros por grupos: dentro de un grupo suma, entre grupos cruza, recuentos al día, subcategorías, atrás y «Todo Airsoft»."""
    b = {'price': 100, 'shipping': 0, 'discount': 0, 'discountType': 'eur', 'status': 'pending', 'images': [], 'store': 'T'}
    X = [dict(b, id=f'fg{n}', product=p, category=c, sub=s) for n, (p, c, s) in enumerate([
        ('Hierros Uno 5-PW acero regular diestro', 'Golf', 'Hierros'), ('Hierros Dos 5-PW grafito stiff zurdo', 'Golf', 'Hierros'), ('Hierros Tres 6-SW acero stiff diestro', 'Golf', 'Hierros'),
        ('Rifle A AEG mosfet', 'Rifles', 'AEG'), ('Rifle B GBBR green gas', 'Rifles', ''), ('Pistola C CO2 sin blowback', 'Pistolas', ''), ('Pistola D green gas blowback', 'Pistolas', '')])]
    await a.abrir(extra=X)
    n = lambda: a.pg.evaluate("[...document.querySelectorAll('#view [data-open]')].map(x=>x.textContent).filter(t=>/Hierros|Rifle|Pistola [CD]/.test(t)).length")
    await a.pg.click('.hmod .cattile[data-cat=Golf]'); await a.pg.wait_for_timeout(300)
    await a.pg.click('[data-sub=Hierros]'); await a.pg.wait_for_timeout(200)
    await a.pg.click('[data-fopen=Flex]'); await a.pg.wait_for_timeout(200)
    await a.foto('filtros-golf')
    await a.pg.click('.fpanel [data-fac="Flex¦Stiff (S)"]'); await a.pg.wait_for_timeout(200)
    comprobar(await n() == 2, 'Flex no filtra')
    await a.pg.click('[data-fopen=Mano]'); await a.pg.wait_for_timeout(200)
    t = await a.pg.evaluate("[...document.querySelectorAll('.fpanel [data-fac]')].map(x=>x.textContent)")
    comprobar(t == ['Diestro 1', 'Zurdo 1'], f'recuentos sin tener en cuenta lo demás: {t}')
    await a.pg.click('.fpanel [data-fac="Mano¦Zurdo"]'); await a.pg.wait_for_timeout(200)
    comprobar(await n() == 1, 'dos grupos no cruzan')
    await a.pg.click('.fpanel [data-fac="Mano¦Diestro"]'); await a.pg.wait_for_timeout(200)
    comprobar(await n() == 2, 'dos valores del mismo grupo no suman')
    await a.pg.click('[data-fopen="*"]'); await a.pg.wait_for_timeout(200)
    comprobar(await a.n('.fgrp') >= 3, 'el panel «Filtros» no enseña todos los grupos'); await a.foto('filtros-panel')
    ancho = await a.pg.evaluate("document.documentElement.scrollWidth<=innerWidth")
    comprobar(ancho, 'la pantalla se desborda a lo ancho')
    await a.pg.click('.facs [data-fac=""]'); await a.pg.wait_for_timeout(200)
    comprobar(await n() == 3, '«Quitar» no quita')
    # Toda la sección: propulsión y blowback a la vez en pistolas y rifles
    await a.pg.evaluate("()=>{facOpen='';flt.cat='';flt.sub='';flt.sec='Airsoft';allMode=true;flt.fac='Propulsión¦Gas';render();}"); await a.pg.wait_for_timeout(200)
    comprobar(await n() == 2 and await a.n('[data-fopen="Propulsión"]') == 1, 'en «Todo Airsoft» no filtra por propulsión')
    await a.pg.evaluate("()=>{flt.fac='Propulsión¦Gas\\nPropulsión¦CO₂\\nBlowback¦Sin blowback';render();}"); await a.pg.wait_for_timeout(200)
    comprobar(await n() == 1, 'propulsión y blowback no cruzan')
    await a.foto('filtros-airsoft')


async def p_detalles_editor(a):
    """Editor: campos propios según categoría y subcategoría, se guardan, no se pierden al cambiar y lo que lee Claude cae en su sitio."""
    await a.abrir()
    await a.pg.click('[data-nav=add]'); await a.pg.wait_for_timeout(200); await a.pg.click('#addLink'); await a.pg.wait_for_timeout(300)
    r = await a.pg.evaluate("""()=>{const set=(k,v)=>{F(k).value=v;F(k).dispatchEvent(new Event('input'));F(k).dispatchEvent(new Event('change'));};
      set('fProduct','Driver 10.5° stiff');set('fCategory','Golf');set('fSub','Drivers');document.getElementById('form').querySelectorAll('details').forEach(d=>d.open=true);
      const o={t:$('#specTitle').textContent,box:!$('#specBox').hidden,sys:F('sp_system').closest('.f').hidden,loft:F('x_x_loft').placeholder,flex:F('x_x_flex').options[0].text};
      F('x_x_mano').value='Zurdo';F('x_x_loft').value='9';set('fSub','Bolas');o.capas=!!F('x_x_capas');o.sigue=readSpecs();set('fSub','Drivers');o.vuelve=F('x_x_mano').value;
      set('fCategory','Pistolas');set('fSub','');o.arma=!F('sp_system').closest('.f').hidden;o.prop=!!F('x_x_propulsion');return o;}""")
    comprobar(r['t'] == 'Detalles de Golf · Drivers' and r['box'] and r['sys'] and '10,5°' in r['loft'] and 'Stiff' in r['flex'], f'editor de golf mal: {r}')
    comprobar(r['capas'] and r['sigue'] == {'x_mano': 'Zurdo', 'x_loft': '9'} and r['vuelve'] == 'Zurdo', f'al cambiar de subcategoría se pierden datos: {r}')
    comprobar(r['arma'] and not r['prop'], f'en armas debe salir la ficha de siempre: {r}')
    r = await a.pg.evaluate("""()=>[xFromDetails({category:'Golf',sub:'Drivers',product:'Driver',details:{Flex:'Regular',Loft:'10,5°','Cabeza ajustable':true,Invento:'x','<b>':'y'}}),cleanSpecs({x_flex:'S','x_<b>':'1',otra:'2',x_mano:{a:1}}),xPromptHint(['Golf','LEGO']),specsHtml({specs:{x_flex:'<img src=x>'}})]""")
    comprobar(r[0] == {'x_flex': 'Regular (R)', 'x_loft': '10,5°', 'x_cabeza_ajustable': 'Sí'}, f'lo leído no cae en su sitio: {r[0]}')
    comprobar(r[1] == {'x_flex': 'S'} and 'Loft' in r[2] and 'LEGO' not in r[2] and '<img' not in r[3], f'limpieza mal: {r[1:]}')
    await a.pg.evaluate("()=>{F('fCategory').value='Golf';F('fSub').value='Drivers';specVis();$('#specBox').scrollIntoView();}"); await a.foto('detalles-editor')


async def p_datos_imprescindibles(a):
    """Lista de datos imprescindibles: cada uno existe en los detalles de su categoría, se puede rellenar y las condiciones tienen sentido."""
    await a.abrir()
    r = await a.pg.evaluate("""()=>{const bad=[];Object.entries(REQ).forEach(([cs,d])=>cs.split(';').forEach(c=>Object.entries(d).forEach(([ss,t])=>ss.split(';').forEach(s=>{
        if(s!=='*'&&!['Réplica decorativa (no dispara)','Vainas','Tees'].includes(s)&&!cs.split(';').flatMap(x=>CAT_SPLIT[x]||[x]).some(x=>norm(x)===norm(s)||(TAXONOMY[x]||[]).some(y=>norm(y)===norm(s))||['Zapatillas de ciclismo','Visión nocturna y térmica'].includes(s)))bad.push('sub '+c+'>'+s);
        String(t).replace(/^=/,'').split(' · ').map(clean).filter(Boolean).forEach(x=>{const m=x.match(/^(.*?) <(.+)=(.+)>$/);const fs=detailsFor(c,s==='*'?'':s);
          (m?m[1]:x).split(' || ').forEach(l=>{const f=l[0]==='@'?xField(l):fs.find(f=>f.label===l);if(!f)bad.push(c+'>'+s+': '+l);});
          if(m){m[2]=m[2].replace(/!$/,'');const f=fs.find(f=>f.label===m[2]);if(!f)bad.push('cond '+c+'>'+s+': '+m[2]);else{const o=(fiOpts(f)||[]).concat(['Gas','CO₂','Eléctrica','Muelle','HPA']);m[3].split('|').forEach(v=>{if(!o.includes(v))bad.push('valor '+c+': '+v);});}}});}))));
      return [bad,Object.keys(TAXONOMY).filter(c=>!R_IDX.has(norm(c)))];}""")
    comprobar(not r[0], f'imprescindibles mal: {r[0]}')
    comprobar(set(r[1]) == {'Chorradas', 'Bodas', 'Comuniones', 'Bautizos', 'Aniversarios', 'Regalos personalizados', 'Pegatinas', 'Vinilos decorativos', 'Imanes'}, f'categorías sin decidir: {r[1]}')


async def p_ficha_incompleta(a):
    """Ficha incompleta: qué falta (según lo que ya se sabe), rellenar, desconocido, ignorar, Revisión y una detrás de otra."""
    b = {'price': 100, 'shipping': 0, 'discount': 0, 'discountType': 'eur', 'status': 'pending', 'images': [], 'url': 'https://t.example/x'}
    X = [dict(b, id='fi1', product='Pistola Prueba', group='Pistola Prueba', category='Pistolas', store='T1'), dict(b, id='fi2', product='Pistola Prueba', group='Pistola Prueba', category='Pistolas', store='T2', url='https://t2.example/x', specs={'color': 'Negro'}),
         dict(b, id='fi3', product='Objetivo Nikon AF-S 50mm f/1.8G FX', group='Objetivo Nikon', category='Fotografía', sub='Objetivos', store='T1', url='https://t.example/o'),
         dict(b, id='fi4', product='Velero RC', group='Velero RC', category='Modelismo y radiocontrol', sub='Aeromodelismo', store='T1', url='https://t.example/v')]
    await a.abrir(extra=X)
    m = await a.pg.evaluate("""()=>{const f=(d,n)=>fiMissing(prodAll(key(n||'Pistola Prueba')),d).map(fiLbl);
      return [f(),f({x_propulsion:'Gas'}),f({x_propulsion:'Eléctrica',battery:'LiPo'}),f({x_propulsion:'Eléctrica',battery:'Pilas'}),f({x_propulsion:'Muelle'}),f(null,'Objetivo Nikon'),f(null,'Velero RC')];}""")
    comprobar('Propulsión' in m[0] and 'Calibre' in m[0] and 'Blowback' not in m[0], f'pistola sin datos mal: {m[0]}')
    comprobar('Blowback' in m[1] and 'Gas compatible' in m[1] and 'Batería: tipo' not in m[1], f'de gas mal: {m[1]}')
    comprobar('Batería: voltaje' in m[2] and 'Batería: conector' in m[2] and 'Pilas: tipo' not in m[2] and 'Gas compatible' not in m[2], f'con batería mal: {m[2]}')
    comprobar('Pilas: tipo' in m[3] and 'Batería: voltaje' not in m[3], f'con pilas mal: {m[3]}')
    comprobar('Blowback' not in m[4], f'de muelle no se pregunta el blowback: {m[4]}')
    comprobar(not {'Montura', 'Enfoque', 'Focal', 'Apertura', 'Cubre sensor'} & set(m[5]) and 'Estado' in m[5], f'objetivo mal: {m[5]}')
    comprobar({'Envergadura', 'Motor', 'Canales'} <= set(m[6]) and 'Tipo de avión' not in m[6], f'avión mal: {m[6]}')
    v = await a.pg.evaluate("()=>[...facetsOf(items.find(i=>i.id==='fi3'))].map(([g,s])=>g+'='+[...s].join('+'))")
    comprobar({'Sistema (marca de cámara)=Nikon', 'Montura=Nikon F', 'Enfoque=Automático (AF)', 'Focal=50 mm', 'Cubre sensor=Full frame (FX)'} <= set(v), f'fotografía mal: {v}')
    # Revisión → rellenar
    await a.pg.click('[data-nav=review]'); await a.pg.wait_for_timeout(300); await a.pg.click('[data-rv=ficha]'); await a.pg.wait_for_timeout(300)
    comprobar(await a.n('.firow') >= 3, 'Revisión no enseña las fichas incompletas'); await a.foto('fichas-incompletas')
    await a.pg.click(".firow [data-fi='pistola prueba']"); await a.pg.wait_for_timeout(300)
    await a.pg.click('[data-fik=x_propulsion][data-fiv=Gas]'); await a.pg.wait_for_timeout(150)
    comprobar(await a.n('[data-fik=blowback]') == 4, 'al decir gas no pregunta el blowback')
    await a.foto('ficha-rellenar')
    await a.pg.click('[data-fik=blowback][data-fiv=No]'); await a.pg.click('[data-fik=caliber][data-fiv="6 mm BB"]'); await a.pg.wait_for_timeout(150)
    ancho = await a.pg.evaluate("document.querySelector('#fiSheet').scrollWidth<=innerWidth"); comprobar(ancho, 'la hoja se desborda')
    await a.pg.click('#fiUnk'); await a.pg.wait_for_timeout(500)
    s1, s2 = (await a.item('fi1'))['specs'], (await a.item('fi2'))['specs']
    comprobar(s1.get('x_propulsion') == 'Gas' and s1.get('blowback') == 'No' and s1.get('joules') == 'Desconocido' and s2.get('caliber') == '6 mm BB' and s2.get('color') == 'Negro', f'no se guarda en todas las tiendas: {s1} {s2}')
    r = await a.pg.evaluate("()=>{const i=items.find(i=>i.id==='fi1');return [fiMissing(prodAll('pistola prueba')).length,[...(facetsOf(i).get('Blowback')||[])],facetsOf(i).has('Potencia máxima (J)'),mergeSpecs({joules:'Desconocido',gas:'x'},{joules:'1 J',gas:'y'})];}")
    comprobar(r[0] == 0 and r[1] == ['Sin blowback'] and r[2] is False, f'tras rellenar sigue incompleta o filtra por «Desconocido»: {r}')
    comprobar(r[3]['joules'].startswith('1') and r[3]['gas'] == 'x', f'lo leído debe ganar a Desconocido: {r[3]}')
    # Ignorar y volver a pedir, desde la ficha; atrás cierra la hoja
    await a.pg.evaluate("()=>{revOpen=false;setNav('home');openProd('velero rc');}"); await a.pg.wait_for_timeout(300)
    comprobar(await a.n('.fibox') == 1, 'la ficha no avisa de que está incompleta')
    await a.pg.click('.fibox [data-fi]'); await a.pg.wait_for_timeout(200); await a.pg.evaluate("history.back()"); await a.pg.wait_for_timeout(300)
    comprobar(await a.pg.evaluate("$('#fiSheet').hidden&&prodKey==='velero rc'"), 'atrás no cierra solo la hoja')
    await a.pg.click('.fibox [data-fiign]'); await a.pg.wait_for_timeout(400)
    comprobar(await a.n('.fibox') == 0 and (await a.item('fi4')).get('fichaIgn') == '1' and not await a.pg.evaluate("fiList().some(r=>r.k==='velero rc')"), 'ignorar no funciona')
    await a.pg.click('.fiign [data-fiign]'); await a.pg.wait_for_timeout(400)
    comprobar(await a.n('.fibox') == 1, 'no se puede deshacer el ignorar')
    # Una detrás de otra
    await a.pg.evaluate("()=>{const q=['velero rc','objetivo nikon'];openFicha(q[0],q.slice(1));}"); await a.pg.click('#fiSkip'); await a.pg.wait_for_timeout(200)
    comprobar('Objetivo Nikon' in await a.pg.inner_text('#fiBody'), 'saltar no pasa a la siguiente')


async def p_motor_hobbies_calzado(a):
    """Motor separado (coches, motos, equipación, accesorios, recambios, quads), slot y maquetas, y calzado: subcategoría y filtros salen del nombre."""
    await a.abrir()
    r = await a.pg.evaluate("""()=>{const f=(c,p,s)=>{const i={category:c,product:p,sub:s||'',status:'pending',price:1,specs:{}};return [xSubOf(c,i.sub,xTxt(p)),...[...facetsOf(i)].map(([g,v])=>g+'='+[...v].join('+'))];};
      return {z:f('Calzado','Zapato de salón de piel con tacón de aguja y puntera almendrada'),m:f('Calzado','Manoletinas de charol negras'),b:f('Calzado','Botas mosqueteras de ante tacón bloque'),c:f('Calzado','Botín chelsea de piel'),
        cr:f('Motos','Moto cross 250 cc 4T'),ch:f('Motos','Chopper bicilíndrica 750 cc'),q:f('Quads y buggies','Quad ATV 500 cc 4x4 matrícula agrícola'),k:f('Equipación de moto','Casco integral carbono ECE 22.06 Pinlock'),ab:f('Equipación de moto','Chaleco airbag electrónico'),
        s:f('Slot (Scalextric)','Porsche 911 GT3 slot 1/32 digital Scalextric'),ci:f('Slot (Scalextric)','Circuito Carrera Go 1:43 5,3 m'),t:f('Maquetas','Maqueta tanque Tiger I 1/35 Tamiya'),g:f('Maquetas','Gunpla MG 1/100 Freedom'),
        sec:['Motos','Quads','Slot (Scalextric)','Maquetas','Calzado'].map(secOf),ic:catIcon('Motos'),
        mun:[fiMissing([{category:'Munición',product:'Cartuchos 6 mm para revólver',specs:{}}]).map(fiLbl),fiMissing([{category:'Munición',product:'Bolsa de bolas 6 mm',specs:{}}]).map(fiLbl)],
        car:[fiMissing([{category:'Cargadores',product:'Válvula de cargador para P08',specs:{}}]).map(fiLbl),fiMissing([{category:'Cargadores',product:'Cargador de pistola',specs:{}}]).map(fiLbl)],
        gas:f('Cargadores','Cargador GBB de gas para Glock 6 mm')};}""")
    def tiene(k, *v): comprobar(set(v) <= set(r[k]), f'{k}: faltan {set(v) - set(r[k])} en {r[k]}')
    tiene('z', 'zapatos de salon', 'Material=Piel', 'Forma del tacón=Aguja', 'Puntera=Almendrada', 'Altura del tacón=Alto (más de 7 cm)')
    tiene('m', 'manoletinas y bailarinas', 'Material=Charol'); tiene('b', 'botas mosqueteras', 'Caña=Por encima de la rodilla', 'Forma del tacón=Bloque / ancho')
    tiene('c', 'botines', 'Tipo de bota=Chelsea (elásticos)', 'Caña=Tobillo (botín)')
    tiene('cr', 'motocross (cross)', 'Cilindrada=250 cc', 'Motor=Gasolina 4 tiempos'); tiene('ch', 'chopper', 'Estilo custom=Chopper')
    tiene('q', 'Cilindrada=500 cc', 'Tracción=4x4 conectable', 'Matrícula=Agrícola'); tiene('k', 'cascos de moto', 'Tipo de casco=Integral', 'Calota=Carbono', 'Homologación=ECE 22.06', 'Pinlock (antivaho)=Sí')
    tiene('ab', 'airbags', 'Airbag se dispara=Electrónico'); tiene('s', 'coches de slot', 'Sistema=Scalextric / SCX', 'Escala=1:32', 'Tecnología=Digital', 'Tipo de coche=GT / resistencia')
    tiene('ci', 'circuitos completos', 'Sistema=Carrera', 'Escala=1:43 (Compact / Go)'); tiene('t', 'tanques y vehiculos militares', 'Escala=1:35', 'Marca de la maqueta=Tamiya', 'Época=Segunda Guerra Mundial'); tiene('g', 'gunpla y mechas', 'Grado=MG (1/100)')
    comprobar(r['sec'][:4] == ['Motor', 'Motor', 'Hobbies', 'Hobbies'] and r['sec'][4] == 'Ropa y calzado' and r['ic'] == 'moto', f'secciones o icono mal: {r["sec"]} {r["ic"]}')
    comprobar(r['mun'][0] == [] and 'Peso de cada BB' in r['mun'][1], f'a un cartucho no se le pide peso ni bio: {r["mun"]}')
    comprobar(not {'Bolas', 'Calibre', 'Funciona con'} & set(r['car'][0]) and {'Bolas', 'Calibre'} <= set(r['car'][1]), f'condición «salvo» mal: {r["car"]}')
    tiene('gas', 'Tipo=Normal (gas / CO₂)')


async def p_puntuaciones_vino(a):
    """Vinos: puntos de cada crítico escritos de varias formas, mejor nota, bodega de referencia; un año o los cl no son una nota."""
    await a.abrir()
    r = await a.pg.evaluate("""()=>{const f=(p,s,c)=>{const i={category:c||'Vinos',product:p,status:'pending',price:90,specs:s||{}};return [...facetsOf(i)].map(([g,v])=>g+'='+[...v].join('+'));};
      return [f('Viña Tondonia Reserva 2013 tinto 97 Tim Atkin'),f('Aalto 2023 Magnum 94+ puntos Parker, Peñín 95'),f('Tinto Ribera 2019 75 cl RP 98'),f('Rioja reserva 2017 91 puntos'),f('Vino sin nota 2020 75 cl'),f('Pingus 2020',{x_puntos_parker:'100'}),f('Rioja 2018',{x_puntos_parker:'Desconocido'}),f('Lagavulin 16 años 43 % Whisky Bible 95',null,'Whisky'),fiMissing([{category:'Vinos',product:'Rioja tinto 2018 magnum 93 Peñín',specs:{}}]).map(fiLbl),fiMissing([{category:'Vinos',product:'Rioja tinto 2018 magnum',specs:{}}]).map(fiLbl)];}""")
    def t(n, *v): comprobar(set(v) <= set(r[n]), f'{n}: faltan {set(v) - set(r[n])} en {r[n]}')
    t(0, 'Puntos Tim Atkin=97', 'Puntuación más alta=95–97 (extraordinario)', 'Bodega de referencia=López de Heredia (Tondonia)', 'Añada=2013')
    t(1, 'Puntos Parker=94', 'Puntos Peñín=95', 'Bodega de referencia=Aalto'); t(2, 'Puntos Parker=98', 'Puntuación más alta=98–100 (excepcional)'); t(3, 'Puntos otra guía=91')
    comprobar(not any(x.startswith('Punt') for x in r[4] + r[6]), f'inventa una nota: {r[4]} {r[6]}')
    t(5, 'Puntuación más alta=98–100 (excepcional)'); t(7, 'Puntos Whisky Bible=95', 'Edad=16 años')
    comprobar(not any('Parker' in x for x in r[8]) and any('Parker' in x for x in r[9]), f'pide la nota mal: {r[8]} {r[9]}')


async def p_coleccionismo_y_fichas(a):
    """Coleccionismo por categorías (Funko, monedas, sellos, militaria…) y fichas como las de las tiendas de referencia (vino, casco, maqueta)."""
    await a.abrir()
    r = await a.pg.evaluate("""()=>{const f=(c,p,s)=>{const i={category:c,product:p,status:'pending',price:20,specs:s||{}};return [xSubOf(c,'',xTxt(p)),...[...facetsOf(i)].map(([g,v])=>g+'='+[...v].join('+'))];};
      return {fu:f('Funko Pop','Funko Pop Batman #144 Chase glow in the dark'),mo:f('Numismática','Moneda 5 pesetas 1949 plata Estado Español MBC'),mc:f('Numismática','Year of the Goat 2027 silver 999 1/2 oz proof tirada 500'),
        se:f('Filatelia','Serie completa sellos España 1935 República nuevos sin fijasellos Edifil 690'),mi:f('Efectos militares','Casco alemán M40 segunda guerra original de época con guarnición'),sa:f('Efectos militares','Sable de caballería 1880 Toledo con vaina reproducción'),
        me:f('Medallas e insignias','Cruz al mérito militar distintivo blanco con estuche'),cr:f('Cartas Pokémon','Charizard Pokémon PSA 9 japonés'),
        ca:f('Champagne y espumosos','Bollinger La Grande Année 2014 champagne brut 96 Parker'),v:f('Vinos','Tinto Rioja 2013 13% 24 meses en barrica'),vt:f('Vinos','Viña X',{x_enologo:'Ana Pérez',x_consumo_optimo:'2026-2032'}),
        k:f('Equipación de moto','Casco modular touring fibra cierre micrométrico 1.390 g'),q:f('Maquetas','Maqueta barco 1/700 370 piezas 14+ para montar y pintar'),
        sec:['Funko Pop','Numismática','Efectos militares','Champagne'].map(secOf)};}""")
    def tiene(k, *v): comprobar(set(v) <= set(r[k]), f'{k}: faltan {set(v) - set(r[k])} en {r[k]}')
    tiene('fu', 'Licencia=DC', 'Número=144', 'Chase=Sí', 'Acabado especial=Brilla en la oscuridad'); tiene('mo', 'monedas espanolas', 'Metal=Plata', 'Año=1949', 'Conservación=MBC', 'Periodo=Estado Español (Franco)', 'Valor facial=Pesetas')
    tiene('mc', 'coleccion moderna y tematicas', 'Ley=999', 'Peso=1/2 oz', 'Conservación=Proof', 'Tirada=500', 'Tema=Zodiaco lunar'); tiene('se', 'Estado del sello=Nuevo sin fijasellos', 'Periodo=República', 'Número de catálogo Edifil=690')
    tiene('mi', 'cascos', 'Modelo de casco=M35 / M40 / M42 (alemán)', 'Época=Segunda Guerra Mundial', 'Autenticidad=Original de época'); tiene('sa', 'armas blancas', 'Pieza=Sable', 'Con vaina=Sí', 'Autenticidad=Reproducción')
    tiene('me', 'Pieza=Medalla', 'Tema=Militar', 'Distintivo=Blanco'); tiene('cr', 'Graduada por=PSA', 'Nota=9', 'Idioma=Japonés')
    tiene('ca', 'champagne', 'Dulzor=Brut (6–12 g/l)', 'Puntos Parker=96', 'Bodega de referencia=Bollinger', 'País=Francia'); tiene('v', 'Graduación=13%', 'Meses en barrica=24', 'País=España'); tiene('vt', 'Enólogo=Ana Pérez')
    tiene('k', 'Tipo de casco=Modular', 'Estilo=Touring', 'Calota=Fibra', 'Cierre=Micrométrico', 'Peso=1390 g'); tiene('q', 'Escala=1:700', 'Piezas=370', 'Edad desde=14 años', 'Se monta=Para montar y pintar')
    comprobar(r['sec'] == ['Hobbies', 'Coleccionismo', 'Coleccionismo', 'Bodega'], f'departamentos mal: {r["sec"]}')


async def p_cultura_y_joyeria(a):
    """Libros, cómic, música, cine y joyería: subcategoría y filtros salen del nombre; el oro pide ley y el diamante, quilates."""
    await a.abrir()
    r = await a.pg.evaluate("""()=>{const f=(c,p,s)=>{const i={category:c,product:p,status:'pending',price:20,specs:s||{}};return [xSubOf(c,'',xTxt(p)),...[...facetsOf(i)].map(([g,v])=>g+'='+[...v].join('+'))];};const m=(c,p)=>fiMissing([{category:c,product:p,specs:{}}]).map(fiLbl);
      return {l:f('Libros de ficción','Novela tapa dura 544 páginas 2026 cantos pintados',{x_autor:'Autora Inventada'}),mg:f('Cómic y manga','Manga One Piece tomo 104 shonen'),v:f('Música (CD y vinilo)','Queen Greatest Hits 2 LP vinilo 180g remasterizado'),p:f('Películas y series','Star Wars 4K UHD steelbook castellano'),
        a:f('Joyería y bisutería','Anillo solitario oro blanco 18k diamante 0,5 ct talla 14'),c:f('Joyería y bisutería','Collar plata 925 circonita 45 cm grabado'),r:f('Relojes','Reloj automático diver 41 mm zafiro 200 m correa caucho'),
        m1:m('Joyería y bisutería','Pulsera de oro amarillo'),m2:m('Joyería y bisutería','Pulsera de plata'),sec:['Manga','Relojes','Arte'].map(secOf)};}""")
    def tiene(k, *v): comprobar(set(v) <= set(r[k]), f'{k}: faltan {set(v) - set(r[k])} en {r[k]}')
    tiene('l', 'Formato=Tapa dura', 'Páginas=544', 'Año de edición=2026', 'Edición especial=Cantos pintados', 'Autor=Autora Inventada'); tiene('mg', 'manga', 'Serie=One Piece', 'Tomo=104', 'Demografía=Shonen')
    tiene('v', 'Soporte=Vinilo LP', 'Discos=2', 'Edición=180 gramos+Remasterizada'); tiene('p', 'Formato=4K UHD', 'Edición=Steelbook', 'Audio en español=Sí')
    tiene('a', 'alianzas y compromiso', 'Metal=Oro blanco', 'Ley del oro=18 k (750)', 'Piedra=Diamante', 'Quilates de la piedra=0,5 ct', 'Talla del anillo=14'); tiene('c', 'collares y colgantes', 'Metal=Plata de ley', 'Longitud=45 cm')
    tiene('r', 'Movimiento=Automático', 'Tipo de reloj=Buceo (diver)', 'Caja=41 mm', 'Cristal=Zafiro', 'Resistencia al agua=200 m')
    comprobar('Ley del oro' in r['m1'] and 'Ley del oro' not in r['m2'], f'la ley solo se pide en oro: {r["m1"]} {r["m2"]}')
    comprobar(r['sec'] == ['Libros', 'Relojes', 'Arte'], f'departamentos mal: {r["sec"]}')


async def p_deporte_y_etsy(a):
    """Deporte por categorías (Decathlon) y árbol de Etsy (bolsos, muebles, arte, regalos): subcategoría y filtros salen del nombre."""
    await a.abrir()
    r = await a.pg.evaluate("""()=>{const f=(c,p,s)=>{const i={category:c,product:p,status:'pending',price:20,specs:s||{}};return [xSubOf(c,'',xTxt(p)),...[...facetsOf(i)].map(([g,v])=>g+'='+[...v].join('+'))];};
      return {r:f('Running y atletismo','Zapatillas running mujer asfalto neutra placa de carbono drop 8 mm'),p:f('Pádel, tenis y raqueta','Pala de pádel diamante carbono 12k 365 g'),f:f('Fútbol','Botas de fútbol FG niño sin cordones'),c:f('Fitness, cardio y musculación','Cinta de correr plegable 16 km/h bluetooth'),
        e:f('Esquí y nieve','Esquís all mountain 165 cm con fijación'),b:f('Boxeo y artes marciales','Guantes de boxeo cuero 14 oz'),bo:f('Bolsos y carteras','Bolso bandolera piel pequeño'),m:f('Muebles','Sofá 3 plazas tapizado gris'),k:f('Bicicletas eléctricas','Bicicleta eléctrica MTB 29" motor central Bosch 85 Nm 625 Wh'),
        v:f('Decoración','Vela de soja aroma lavanda 40 horas','' ),g:f('Regalos','Taza para profesores con nombre'),sec:['Fútbol','Sujeciones','Carteras','Muebles','Golf'].map(secOf),n:DEPTS.find(d=>d[1]==='Deporte')[2].length};}""")
    def tiene(k, *v): comprobar(set(v) <= set(r[k]), f'{k}: faltan {set(v) - set(r[k])} en {r[k]}')
    tiene('r', 'zapatillas de running', 'Pisada=Neutra', 'Terreno=Asfalto', 'Placa de carbono=Sí', 'Drop=8 mm', 'Para=Mujer'); tiene('p', 'Artículo=Pala', 'Forma de la pala=Diamante (potencia)', 'Cara=Carbono', 'Peso=365 g')
    tiene('f', 'botas de futbol', 'Suela (terreno)=FG (césped natural seco)', 'Sin cordones=Sí'); tiene('c', 'maquinas de cardio', 'Máquina=Cinta de correr', 'Plegable=Sí', 'Velocidad máxima=16 km/h')
    tiene('e', 'esquis y fijaciones', 'Modalidad=All mountain', 'Longitud=165 cm', 'Fijaciones incluidas=Sí'); tiene('b', 'Disciplina=Boxeo', 'Artículo=Guantes', 'Peso de los guantes=14 oz', 'Material=Cuero')
    tiene('bo', 'Forma=Bandolera', 'Material=Piel', 'Tamaño=Pequeño'); tiene('m', 'salon', 'Mueble=Sofá', 'Plazas=3', 'Material=Tela'); tiene('k', 'montana electrica', 'Batería=625 Wh', 'Motor=Central', 'Par=85 Nm'); tiene('g', 'Para=Profesores', 'Se puede personalizar=Sí')
    comprobar(r['sec'] == ['Deporte', 'Salud', 'Moda', 'Casa', 'Golf'] and r['n'] > 60, f'departamentos mal: {r["sec"]} {r["n"]}')


async def p_terrarios_y_kokedamas(a):
    """Terrarios cerrados y kokedamas como categorías; el reparto de Huerto las reconoce y no saca nada de donde ya estaba bien."""
    await a.abrir()
    r = await a.pg.evaluate("""async()=>{const b={status:'pending',images:[],price:9,store:'T'};const L=[['Kokedama de helecho colgante','Huerto'],['Terrario cerrado en botella con musgo y fittonia','Huerto'],['Planta de interior 12 cm','Plantas y flores'],['Alambre de aluminio para bonsái','Bonsái']];
      L.forEach(([p,c],i)=>items.push({...b,id:'tk'+i,product:p,group:p,category:c}));await plantRecat();const g=L.map((_,i)=>{const x=items.find(y=>y.id==='tk'+i);return x.category+'|'+(x.sub||'');});
      const f=(c,p)=>[...facetsOf({category:c,product:p,status:'pending',price:20,specs:{}})].map(([g,v])=>g+'='+[...v].join('+'));
      return {g,t:f('Terrarios y ecosistemas cerrados','Terrario cerrado en garrafa 8 L con musgo, fittonia y luz LED'),k:f('Kokedamas','Kokedama de orquídea con plato 12 cm'),b:f('Bonsái','Bonsái arce shohin estilo cascada 25 cm 12 años'),sec:[secOf('Kokedamas'),secOf('Terrarios cerrados'),secOf('Escopetas')],q:mcGen('biom')};}""")
    comprobar(r['g'] == ['Kokedamas|', 'Terrarios cerrados|', 'Plantas|', 'Bonsái|Alambre y modelado'], f'reparto mal: {r["g"]}')
    comprobar({'Tipo de terrario=Cerrado (ecosistema)', 'Recipiente=Botella o garrafa', 'Capacidad=8 L', 'Plantas=Musgo+Fittonia', 'Con luz=Sí'} <= set(r['t']), f'terrario mal: {r["t"]}')
    comprobar({'Planta=Orquídea', 'Se coloca=Sobre plato', 'Diámetro de la bola=12 cm'} <= set(r['k']), f'kokedama mal: {r["k"]}')
    comprobar({'Especie=Arce', 'Tamaño del árbol=Shohin (hasta 25 cm)', 'Estilo de bonsái=Cascada (kengai)', 'Edad=12 años'} <= set(r['b']), f'bonsái mal: {r["b"]}')
    comprobar(r['sec'][0] == r['sec'][1] == 'Jardín' and r['sec'][2] == 'Airsoft' and 'Terrarios cerrados' in r['q'], f'sección o buscador mal: {r["sec"]}')


async def p_musica_ciclismo_movilidad(a):
    """Instrumentos (Thomann), ciclismo y movilidad personal: subcategoría y filtros salen del nombre, y no se ha perdido ninguna categoría vieja."""
    await a.abrir()
    r = await a.pg.evaluate("""()=>{const f=(c,p)=>{const i={category:c,product:p,status:'pending',price:20,specs:{}};return [xSubOf(c,'',xTxt(p)),...[...facetsOf(i)].map(([g,v])=>g+'='+[...v].join('+'))];};
      return {g:f('Guitarras y bajos','Guitarra eléctrica tipo Stratocaster HSS para zurdos'),p:f('Teclados y pianos','Piano digital 88 teclas contrapesadas bluetooth'),m:f('Micrófonos','Micrófono dinámico cardioide USB podcast'),c:f('Componentes de bici','Cassette Shimano 12v 10-51 MTB'),b:f('Bicicletas','Bicicleta gravel carbono 700c frenos hidráulicos GRX'),
        v:f('Patinetes eléctricos','Patinete eléctrico certificado DGT 25 km/h 350 W 10" plegable doble suspensión'),w:f('Carga del coche eléctrico','Wallbox tipo 2 trifásico 11 kW wifi'),sec:['Guitarras','Bicicletas','Patinetes eléctricos','Granadas','Motos'].map(secOf),viejas:['Ciclismo','Movilidad','Instrumentos musicales'].filter(c=>TAXONOMY[c]),dup:DEPTS.flatMap(d=>d[2]).filter((c,i,l)=>l.indexOf(c)!==i),sin:DEPTS.flatMap(d=>d[2]).filter(c=>!TAXONOMY[c]),fuera:Object.keys(TAXONOMY).filter(c=>!DEPT_OF.has(c))};}""")
    def tiene(k, *v): comprobar(set(v) <= set(r[k]), f'{k}: faltan {set(v) - set(r[k])} en {r[k]}')
    tiene('g', 'guitarras electricas', 'Forma del cuerpo=Stratocaster', 'Pastillas=HSS', 'Para zurdos=Sí'); tiene('p', 'Tipo=Piano digital', 'Teclas=88', 'Mecánica=Contrapesada (martillo)', 'Bluetooth=Sí')
    tiene('m', 'Cápsula=Dinámico', 'Patrón=Cardioide', 'Uso=Podcast o streaming', 'Conexión=USB'); tiene('c', 'transmision', 'Pieza=Cassette', 'Marca del grupo=Shimano', 'Rango del cassette=10-51 / 10-52'); tiene('b', 'gravel', 'Cuadro=Carbono', 'Rueda=700c', 'Frenos=Disco hidráulico', 'Grupo=Shimano')
    tiene('v', 'Certificado para circular (DGT)=Sí', 'Velocidad máxima=25 km/h', 'Plegable=Sí', 'Suspensión=Doble'); tiene('w', 'Conector=Tipo 2 (Mennekes)', 'Potencia=11 kW', 'Fases=Trifásico')
    comprobar(r['sec'] == ['Instrumentos', 'Ciclismo', 'Movilidad', 'Airsoft', 'Motor'] and not (r['viejas'] or r['dup'] or r['sin'] or r['fuera']), f'departamentos mal: {r["sec"]} {r["viejas"]} {r["dup"]} {r["sin"]} {r["fuera"]}')


async def p_cartas_peluches_balines(a):
    """Cartas Pokémon, cromos, peluches, squishies, Funko por tamaño y armas de balines; explosivos y lanzacohetes en la lista general de airsoft."""
    await a.abrir()
    r = await a.pg.evaluate("""()=>{const f=(c,p)=>{const i={category:c,product:p,status:'pending',price:20,specs:{}};return [xSubOf(c,'',xTxt(p)),...[...facetsOf(i)].map(([g,v])=>g+'='+[...v].join('+'))];};
      return {p:f('Cartas Pokémon','Caja de Entrenador Élite Escarlata y Púrpura 151 español precintada'),g:f('Cartas Pokémon','Charizard ex 151 PSA 10 japonés'),t:f('Otros juegos de cartas (TCG)','Magic Commander deck inglés'),c:f('Cromos y trading cards','Álbum Panini LaLiga 2026-27'),
        pe:f('Peluches','Squishmallow ajolote 40 cm'),sq:f('Squishies y antiestrés','Pack 12 squishies mochi animales'),b:f('Funko Pop','Funko Bitty Pop Marvel pack 4'),j:f('Funko Pop','Funko Pop Jumbo Groot 10" #1000'),n:f('Funko Pop','Funko Pop Goku #9'),
        pi:f('Pistolas de balines','Umarex Beretta 92 FS CO2 blowback BBs 4,5 mm full metal'),ca:f('Carabinas de balines','Carabina Gamo IGT Mach 1 5,5 mm 24 J con visor'),ba:f('Balines y munición de aire','JSB Exact 4,5 mm punta redonda 500 uds'),ex:f('Explosivos','Simulador C4 airsoft con temporizador'),la:f('Lanzacohetes','Matrix RPG-7'),
        sec:['Cartas Pokémon','Peluches','Carabinas de balines','Explosivos','Lanzacohetes'].map(secOf),base:[isBase({category:'Pistolas de balines',product:'x'}),isBase({category:'Accesorios para balines',product:'Bomba'}),isBase({category:'Balines y munición de aire',product:'JSB'})],
        mina:reqFor('Granadas','').some(x=>x.cond&&x.cond.not)};}""")
    def tiene(k, *v): comprobar(set(v) <= set(r[k]), f'{k}: faltan {set(v) - set(r[k])} en {r[k]}')
    tiene('p', 'caja de entrenador elite (etb)', 'Producto=Caja de Entrenador Élite', 'Idioma=Español', 'Era / bloque=Escarlata y Púrpura', 'Precintado=Sí'); tiene('g', 'cartas graduadas (psa, cgc…)', 'Graduada por=PSA', 'Nota=10', 'Idioma=Japonés')
    tiene('t', 'Juego=Magic', 'Producto=Mazo', 'Idioma=Inglés'); tiene('c', 'Producto=Álbum', 'Editorial=Panini', 'Tema=Fútbol'); tiene('pe', 'squishmallows', 'Marca=Squishmallows', 'Tamaño=40 cm'); tiene('sq', 'mochis')
    tiene('b', 'bitty pop (mini 2 cm)', 'Tamaño=Bitty (0,9")'); tiene('j', 'jumbo (10", 25 cm)', 'Tamaño=Jumbo (10")'); comprobar(not any(x.startswith('Tamaño=Jumbo') for x in r['n']), str(r['n']))
    tiene('pi', 'co2 con blowback', 'Mecanismo=CO₂', 'Blowback=Sí', 'Dispara=BBs de acero', 'Calibre del balín=4,5 mm (.177)'); tiene('ca', 'nitro piston (gas)', 'Energía=24 J', 'Mecanismo=Nitro piston', 'Visor incluido=Sí', 'Marca=Gamo'); tiene('ba', 'Punta=Redonda (precisión)', 'Marca=JSB', 'balines 4,5 mm (.177)')
    tiene('ex', 'c4 y simuladores', 'Artefacto=C4', 'Se activa con=Cuenta atrás'); tiene('la', 'rpg')
    comprobar(r['sec'] == ['Coleccionismo', 'Niños', 'Balines', 'Airsoft', 'Airsoft'] and r['base'] == [True, False, False] and r['mina'], f"{r['sec']} {r['base']} {r['mina']}")


async def p_deporte_completo(a):
    """Los 92 deportes del menú de Decathlon: escalada, buceo, pesca, tiro al plato… con su subcategoría y sus filtros."""
    await a.abrir()
    r = await a.pg.evaluate("""()=>{const f=(c,p)=>{const i={category:c,product:p,status:'pending',price:20,specs:{}};return [xSubOf(c,'',xTxt(p)),...[...facetsOf(i)].map(([g,v])=>g+'='+[...v].join('+'))];};
      return {g:f('Escalada','Pies de gato hombre velcro suela Vibram'),c:f('Escalada','Cuerda simple escalada 9,8 mm 70 m dry'),b:f('Buceo, snorkel y apnea','Ordenador de buceo nitrox pantalla color'),s:f('Buceo, snorkel y apnea','Máscara snorkel Easybreath'),p:f('Pesca','Boilies carpfishing 1 kg'),t:f('Tiro, dardos y juegos de precisión','Tiro al plato: platos caja 150 uds'),
        subs:['Teqball:Fútbol','Libros y revistas de modelismo:Maquetas','Roundnet:Beach tennis','Rollerski:Esquí','Pole dance:Baile','Deporte y aventura con perro:Perros'].filter(x=>{const [a,b]=x.split(':');return !TAXONOMY[b].includes(a);}),sec:['Escalada','Buceo'].map(secOf),rep:Object.entries(TAXONOMY).filter(([,v])=>new Set(v).size!==v.length).map(x=>x[0])};}""")
    def tiene(k, *v): comprobar(set(v) <= set(r[k]), f'{k}: faltan {set(v) - set(r[k])} en {r[k]}')
    tiene('g', 'pies de gato', 'Cierre=Velcro', 'Goma=Vibram'); tiene('c', 'cuerdas y cordinos', 'Tipo de cuerda=Simple', 'Longitud=70 m', 'Tratamiento seco (dry)=Sí'); tiene('b', 'ordenadores de buceo', 'Nitrox=Sí', 'Pantalla=Color'); tiene('s', 'snorkel y easybreath')
    tiene('p', 'carpfishing'); tiene('t', 'tiro al plato', 'Artículo=Platos'); comprobar(not r['subs'] and not r['rep'] and r['sec'] == ['Deporte', 'Deporte'], f"{r['subs']} {r['rep']} {r['sec']}")


async def p_belleza_masaje_compex(a):
    """Máscaras LED, luz pulsada, masajeadores y Compex: cada uno en su categoría, con subcategoría y filtros."""
    await a.abrir()
    r = await a.pg.evaluate("""()=>{const f=(c,p)=>{const i={category:c,product:p,status:'pending',price:20,specs:{}};return [xSubOf(c,'',xTxt(p)),...[...facetsOf(i)].map(([g,v])=>g+'='+[...v].join('+'))];};
      return {m:f('Aparatos de belleza','Máscara LED facial silicona luz roja 633 nm e infrarroja 830 nm 132 LEDs 30 mW/cm2'),i:f('Aparatos de belleza','Depiladora luz pulsada IPL 500000 disparos refrigeración zafiro'),
        p:f('Masajeadores','Pistola de masaje 12 mm 3200 rpm 6 cabezales'),b:f('Masajeadores','Botas de presoterapia 6 cámaras'),c:f('Electroestimulación (Compex)','Compex SP 8.0 inalámbrico 40 programas 4 canales'),e:f('Electroestimulación (Compex)','Electrodos snap 5x5 cm 4 unidades'),
        sec:['Aparatos de belleza','Masajeadores','Electroestimulación (Compex)'].map(secOf)};}""")
    def tiene(k, *v): comprobar(set(v) <= set(r[k]), f'{k}: faltan {set(v) - set(r[k])} en {r[k]}')
    tiene('m', 'mascaras y paneles led', 'Tecnología=LED (luz roja, azul…)', 'Formato=Máscara flexible (silicona)', 'Luz=Roja (≈630 nm)+Infrarroja (≈830 nm)', 'Zona=Cara')
    tiene('i', 'luz pulsada (ipl)', 'Refrigeración=Sí'); tiene('p', 'pistolas de masaje', 'Aparato=Pistola', 'Tipo de masaje=Percusión'); tiene('b', 'botas de presoterapia', 'Aparato=Botas de presoterapia')
    tiene('c', 'electroestimuladores deportivos', 'Modelo Compex=SP 8.0', 'Inalámbrico=Sí', 'Marca=Compex'); tiene('e', 'electrodos', 'Tamaño del electrodo=5×5 cm', 'Artículo=Electrodos')
    comprobar(r['sec'] == ['Belleza', 'Salud', 'Salud'], str(r['sec']))


async def p_domotica_por_tecnologia(a):
    """Domótica: primero la tecnología (categoría) y luego el tipo (subcategoría), con compatibilidades; seguridad y redes aparte."""
    await a.abrir()
    r = await a.pg.evaluate("""()=>{const f=(c,p)=>{const i={category:c,product:p,status:'pending',price:20,specs:{}};return [xSubOf(c,'',xTxt(p)),...[...facetsOf(i)].map(([g,v])=>g+'='+[...v].join('+'))];};
      const T=['Domótica Zigbee','Domótica Z-Wave','Domótica Matter','Domótica wifi','Domótica LoRaWAN','Domótica Thread','Domótica KNX'];
      return {c:T.slice(0,5).map(c=>f(c,'Contacto de puerta y ventana')),s:f('Domótica Zigbee','Interruptor de pared SwitchMan 1 módulo compatible con Alexa, Google Home y Home Assistant'),m:f('Domótica Matter y Thread','Sensor de presencia mmWave Matter over Thread Apple Home'),
        w:f('Domótica wifi','Relé Shelly 1PM Mini 16 A'),e:f('Domótica Zigbee','Contador de consumo trifásico carril DIN Tuya'),v:f('Videovigilancia','Cámara IP PoE 4K exterior domo ONVIF'),n:f('Redes y wifi','Switch PoE 8 puertos gigabit gestionable'),b:f('Componentes electrónicos','Placa ESP32-C6 USB-C'),
        sec:[...T,'Centralitas domóticas','Alarmas','Redes','Instrumentos de medida'].map(secOf),bases:T.filter(c=>isBase({category:c,product:'Sensor'})),viejas:['Domótica','Seguridad del hogar'].filter(c=>TAXONOMY[c]),dup:DEPTS.flatMap(d=>d[2]).filter((c,i,l)=>l.indexOf(c)!==i),fuera:Object.keys(TAXONOMY).filter(c=>!DEPT_OF.has(c))};}""")
    def tiene(k, *v): comprobar(set(v) <= set(r[k]), f'{k}: faltan {set(v) - set(r[k])} en {r[k]}')
    comprobar(all('contactos de puerta y ventana' in x and 'Tipo de aparato=Contactos de puerta y ventana' in x for x in r['c']), f"contactos: {r['c']}")
    comprobar([next((y for y in x if y.startswith('Tecnología=')), '') for x in r['c']] == ['Tecnología=Zigbee', 'Tecnología=Z-Wave', 'Tecnología=Matter', 'Tecnología=Wifi', 'Tecnología=LoRaWAN'], f"tecnología: {r['c']}")
    tiene('s', 'interruptores de pared', 'Compatible con=Home Assistant+Alexa+Google Home', 'Canales=1'); tiene('m', 'movimiento y presencia', 'Tecnología=Matter+Thread', 'Detección=Radar mmWave (presencia)')
    comprobar(any(x.startswith('Compatible con=Apple Home') for x in r['m']), str(r['m'])); tiene('w', 'reles y micromodulos', 'Corriente máxima=16 A'); tiene('e', 'contadores de luz, agua y gas', 'Fases=Trifásico', 'Compatible con=Tuya / Smart Life')
    tiene('v', 'Resolución=4K (8 MP)', 'Dónde=Exterior', 'RTSP / ONVIF=Sí'); tiene('n', 'switches poe', 'Puertos=8', 'Gestionable=Sí'); tiene('b', 'esp32 y esp8266', 'Placa=ESP32-C6 (Zigbee/Thread)')
    comprobar(r['sec'] == ['Domótica'] * 8 + ['Seguridad', 'Tecnología', 'Ferretería'] and not (r['bases'] or r['viejas'] or r['dup'] or r['fuera']), f"{r['sec']} {r['bases']} {r['viejas']} {r['dup']} {r['fuera']}")


async def p_categorias_separadas(a):
    """Nada con «y»: lo que iba junto es independiente, lo guardado con el nombre antiguo pasa solo a su sitio, y Armas y Deporte agrupan (con enlaces dobles)."""
    await a.abrir()
    r = await a.pg.evaluate("""async()=>{const b={status:'pending',images:[],price:9,store:'T'};const L=[['Cápsulas CO2 12 g','Gas y baterías','CO2'],['Batería LiPo 11.1V 1200 mAh','Gas y baterías',''],['Green gas 1000 ml','Gas y baterías',''],['Cargador LiPo IMAX B6','Gas y baterías',''],['Silla de oficina ergonómica','Papelería y oficina','Sillas y mesas de oficina'],['Raqueta de tenis','Pádel, tenis y raqueta',''],['Heno para conejos','Roedores, conejos y hurones','Heno y lecho'],['Matraz','Química y laboratorio','Material de vidrio']];
      L.forEach(([p,c,s],i)=>items.push({...b,id:'cs'+i,product:p,category:c,sub:s}));await catSplitRecat();const g=L.map((_,i)=>{const x=items.find(y=>y.id==='cs'+i);return x.category+'|'+(x.sub||'');});
      const cats=Object.keys(TAXONOMY),old=Object.keys(CAT_SPLIT);const perdidas=[];Object.entries(DETAILS).forEach(([cs,d])=>cs.split(';').filter(c=>CAT_SPLIT[c]).forEach(c=>Object.keys(d).filter(k=>k!=='*').flatMap(k=>k.split(';')).forEach(s=>{if(!cs.split(';').flatMap(x=>CAT_SPLIT[x]||[x]).some(n=>norm(n)===norm(s)||(TAXONOMY[n]||[]).some(y=>norm(y)===norm(s)))&&!['Visión nocturna y térmica','Aikido y kendo','Zapatillas de ciclismo','Caravana y furgoneta','Segway y autoequilibrados'].includes(s))perdidas.push(c+'>'+s);})));
      const h=mcGen('');const all=DEPTS.flatMap(d=>d[2]);
      return {g,y:cats.filter(c=>/ (y|e) /.test(c)),sinSub:cats.filter(c=>!TAXONOMY[c].length),perdidas,viejas:old.filter(c=>TAXONOMY[c]&&!CAT_SPLIT[c].includes(c)),dep:DEPTS.map(d=>d[1]).filter(d=>/ y |,/.test(d)),dup:all.filter((c,i)=>all.indexOf(c)!==i),fuera:cats.filter(c=>!DEPT_OF.has(c)),sobra:all.filter(c=>!TAXONOMY[c]),
        arm:h.includes('Armas › Airsoft')&&h.includes('Deporte › Ciclismo'),sec:['Laboratorio','Manualidades','Oficina','Papelería','Caza','Armas históricas','Gas'].map(secOf),caza:(h.match(/data-mcset="Caza"|>Caza</g)||[]).length,
        padel:[...facetsOf({category:'Pádel',product:'Pala de pádel diamante carbono 12k 365 g',specs:{},status:'pending'}).keys()].length>1,prompt:catHint().length};}""")
    comprobar(r['g'] == ['Gas|CO2', 'Baterías|Baterías LiPo', 'Gas|Green gas', 'Baterías|Cargadores de batería', 'Oficina|Sillas y mesas de oficina', 'Tenis|', 'Conejos|Heno y lecho', 'Laboratorio|Material de vidrio'], f"mal repartido: {r['g']}")
    comprobar(not (r['y'] or r['sinSub'] or r['perdidas'] or r['viejas'] or r['dep'] or r['dup'] or r['fuera'] or r['sobra']), str({k: r[k] for k in ('y', 'sinSub', 'perdidas', 'viejas', 'dep', 'dup', 'fuera', 'sobra')}))
    comprobar(r['arm'] and r['padel'] and r['caza'] >= 2 and r['sec'] == ['Ciencias', 'Manualidades', 'Oficina', 'Papelería', 'Armas', 'Armas', 'Airsoft'], f"{r['arm']} {r['caza']} {r['sec']} {r['padel']}")
    comprobar(r['prompt'] < 16000, f"la lista para Claude vuelve a ser enorme: {r['prompt']}")


async def p_replica_decorativa(a):
    """Lo que no dispara (Denix, réplica decorativa) no es airsoft: pasa solo a Armas históricas; una pistola de airsoft no se mueve."""
    await a.abrir()
    r = await a.pg.evaluate("""async()=>{const b={status:'pending',images:[],price:9,store:'T',category:'Pistolas'};
      [{product:'Denix Parabellum P08',sub:'Réplica decorativa (no dispara)'},{product:'Pistola C96',brand:'Denix',sub:''},{product:'WE P08 GBB 6 mm',brand:'WE',sub:'GBB'}].forEach((x,i)=>items.push({...b,...x,id:'dc'+i}));await catSplitRecat();
      const g=[0,1,2].map(i=>items.find(y=>y.id==='dc'+i));return {c:g.map(i=>i.category+'|'+i.sub),sec:secOf('Armas históricas'),base:isBase(g[0]),falta:fiMissing([g[0]]).map(fiLbl),fac:[...facetsOf(g[0])].map(([k,v])=>k+'='+[...v].join('+'))};}""")
    comprobar(r['c'] == ['Armas históricas|Réplicas decorativas'] * 2 + ['Pistolas|GBB'] and r['sec'] == 'Armas' and not r['base'], str(r))
    comprobar('Situación=Réplica que no dispara' in r['fac'] and r['falta'] == [], str(r))


async def p_cafeteras_y_mascaras_led(a):
    """Cafeteras con bares, tipo de café, cápsula, leche… y máscaras LED con longitudes de onda, protocolo, modos y FDA: filtros, datos que faltan y comparador entre modelos."""
    b = {"images": [], "discount": 0, "shipping": 0, "status": "pending", "store": "T"}
    c = {**b, "category": "Electrodomésticos", "sub": "Cafeteras"}; m = {**b, "category": "Aparatos de belleza", "sub": "Máscaras y paneles LED"}
    await a.abrir(extra=[{**c, "id": "cf1", "product": "Cafetera superautomática Uno", "price": 400, "url": "https://t.es/c1", "specs": {"x_tipo_de_cafe": "Grano, Molido, Descafeinado", "x_presion": "15", "x_deposito_de_agua": "1,8", "x_sistema_de_leche": "Automático (jarra o tubo)"}},
        {**c, "id": "cf2", "product": "Cafetera de cápsulas Dos Dolce Gusto 15 bar", "price": 60, "url": "https://t.es/c2", "specs": {"x_deposito_de_agua": "0,8"}},
        {**m, "id": "ml1", "product": "Máscara LED Dos", "price": 400, "url": "https://t.es/m1", "specs": {"x_longitudes_de_onda": "633 nm (rojo), 830 nm (infrarrojo cercano)", "x_modos_predefinidos": "1", "x_aprobacion_fda": "Sí", "x_protocolo_de_tratamiento": "10 min, 3-5 veces por semana"}},
        {**m, "id": "ml2", "product": "Máscara LED Tres", "price": 500, "url": "https://t.es/m2", "specs": {"x_longitudes_de_onda": "415 nm (azul), 633 nm (rojo)", "x_modos_predefinidos": "4", "x_aprobacion_fda": "No"}}])
    r = await a.pg.evaluate("""()=>{const f=p=>[...facetsOf({category:'Electrodomésticos',sub:'Cafeteras',product:p,status:'pending',price:20,specs:{}})].map(([g,v])=>g+'='+[...v].join('+'));const g=id=>items.find(i=>i.id===id);
      return {s:f('Cafetera superautomática 15 bar molinillo cerámico 1450 W depósito 1,8 L'),c:f('Cafetera Nespresso Vertuo Pop 1500 W'),e:f('Cafetera espresso 20 bares vaporizador'),d:f('Cafetera superautomática'),
        falta:[fiMissing([g('cf1')]),fiMissing([g('cf2')]),fiMissing([{category:'Electrodomésticos',sub:'Cafeteras',product:'Cafetera italiana moka',specs:{},status:'pending'}])].map(l=>l.map(fiLbl)),fac:[...facetsOf(g('cf1')).get('Tipo de café')]};}""")
    def tiene(k, *v): comprobar(set(v) <= set(r[k]), f'{k}: faltan {set(v) - set(r[k])} en {r[k]}')
    tiene('s', 'Tipo=Superautomática', 'Tipo de café=Grano', 'Presión=15 bar', 'Con molinillo=Sí', 'Molinillo de=Cerámica', 'Potencia=1450 W'); tiene('c', 'Tipo=Cápsulas', 'Tipo de café=Cápsulas', 'Sistema de cápsula=Nespresso Vertuo')
    tiene('e', 'Tipo=Espresso manual', 'Presión=20 bar', 'Sistema de leche=Vaporizador manual')
    comprobar(r['falta'][0] == [] and r['falta'][1] == [] and 'Presión' not in r['falta'][2] and 'Depósito de agua' in r['falta'][2], f"faltan: {r['falta']}"); comprobar(r['fac'] == ['Grano', 'Molido', 'Descafeinado'], str(r['fac']))
    for ids, filas in ((('cf1', 'cf2'), {'Presión': ['15 bar', '15 bar'], 'Tipo de café': ['Grano, Molido, Descafeinado', 'Cápsulas'], 'Depósito de agua': ['1,8 L*', '0,8 L']}), (('ml1', 'ml2'), {'Modos predefinidos': ['1', '4'], 'Aprobación FDA': ['Sí', 'No'], 'Longitudes de onda': ['633 nm (rojo), 830 nm (infrarrojo cercano)', '415 nm (azul), 633 nm (rojo)']})):
        await a.pg.evaluate("l=>openModels(l.map(x=>key(groupName(items.find(i=>i.id===x)))))", list(ids)); await a.pg.wait_for_timeout(200)
        t = await a.pg.evaluate("Object.fromEntries([...document.querySelectorAll('.mdt tbody tr')].map(t=>[t.cells[0].textContent,[...t.cells].slice(1).map(c=>c.textContent+(c.classList.contains('win')?'*':''))]))")
        for k, v in filas.items(): comprobar(t.get(k) == v, f'{k}: {t.get(k)}')
        await a.foto('comparar-' + ids[0])


PRUEBAS = {k[2:]: v for k, v in globals().items() if k.startswith('p_')}


async def main(sel):
    puerto = libre()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(puerto), '--bind', '127.0.0.1'], cwd=RAIZ, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    fallos = 0
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
            for nombre in (sel or PRUEBAS):
                ctx = await b.new_context(viewport={'width': 400, 'height': 860}, device_scale_factor=2)
                a = App(await ctx.new_page(), f'http://127.0.0.1:{puerto}')
                t = time.time()
                try:
                    await PRUEBAS[nombre](a)
                    comprobar(not a.errores, 'errores de JavaScript: ' + ' | '.join(a.errores[:3]))
                    print(f'  ✓ {nombre} ({time.time()-t:.1f}s)')
                except Exception as e:
                    fallos += 1
                    print(f'  ✗ {nombre}: {e}')
                    try: await a.foto('FALLO-' + nombre)
                    except Exception: pass
                await ctx.close()
            await b.close()
    finally:
        srv.terminate()
    print('Todo bien.' if not fallos else f'{fallos} prueba(s) fallan.')
    return fallos


if __name__ == '__main__':
    sys.exit(1 if asyncio.run(main(sys.argv[1:])) else 0)
