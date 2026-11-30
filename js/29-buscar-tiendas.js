// Comparador · 29-buscar-tiendas.js
// Parte del código de la app, que se carga en orden desde index.html (ver js/LEEME.md).
  // ---------- Buscar en mis tiendas (30 nov 2026) ----------
  // Busca un producto (p. ej. «cargador KJ Works G23») solo en las tiendas que ya conoces (las de tus
  // artículos), con la búsqueda web de Claude limitada a sus dominios. Enseña precio, stock y enlace de
  // cada tienda que lo tenga; «＋ Añadir» lo lee y lo guarda como siempre (processShared).
  // Sin clave de Claude, o además, «Buscar en Google» abre la misma búsqueda restringida a esas webs.
  const KS_MAX=30; // dominios por búsqueda
  const ksHost=u=>{try{return new URL(u).hostname.replace(/^www\./,'').toLowerCase();}catch(e){return '';}};
  // Tiendas conocidas: dominio de los enlaces de tus artículos, ordenadas por cuántos tienes y cuántos compraste
  function knownShops(){const m=new Map();
    items.forEach(i=>{const h=ksHost(safeUrl(i.url||''));if(!h||!h.includes('.'))return;if(/google\.|amazon\.|aliexpress\.|ebay\.|wallapop\.|milanuncios\./.test(h))return;
      const e=m.get(h)||{host:h,name:shopOf(i)||h,n:0,b:0,noShip:false};e.n++;if(i.status==='bought')e.b++;
      if(typeof shopRec==='function'){const r=shopRec(i)||{};if(r.noShip||r.ship===false)e.noShip=true;}m.set(h,e);});
    return [...m.values()].filter(e=>!e.noShip).sort((a,b)=>(b.b*3+b.n)-(a.b*3+a.n));}
  // Códigos de un producto (de todas sus ofertas): referencia del fabricante (mpn) y EAN/JAN.
  // Tokyo Marui: su referencia de 6 cifras es el final del JAN 4952839xxxxxx.
  function ksCodes(offs){const out=new Set();
    (offs||[]).forEach(o=>{const m=clean(o.mpn||''),e=clean(o.ean||'');if(e&&/^\d{8,14}$/.test(e))out.add(e);
      if(m){out.add(m);if(/tokyo\s*marui|tokio\s*marui/i.test(o.brand||'')&&/^\d{6}$/.test(m))out.add('4952839'+m);}});
    return [...out].slice(0,6);}
  const KS_PROMPT=(q,list,codes)=>`Busca con web_search el producto «${q}»${codes&&codes.length?` (códigos: ${codes.join(', ')})`:''} en estas tiendas online (solo en ellas): ${list.map(s=>s.name+' ('+s.host+')').join(', ')}.
Las tiendas lo llaman de formas distintas y en idiomas distintos: busca por el nombre en español y en inglés (y como lo llama el fabricante), con y sin la marca${codes&&codes.length?', y también por cada código (referencia del fabricante, EAN/JAN)':''}. Usa varias búsquedas.
Quédate solo con fichas de producto que sean ese mismo artículo o equivalentes directos (mismo modelo y compatibilidad); descarta otras cosas.
Responde SOLO con un objeto JSON, sin texto alrededor: {"offers":[{"shop":"nombre de la tienda","product":"nombre del producto","price":número en su moneda o null,"currency":"EUR"|"USD"|…,"orig":precio tachado o null,"availability":"En stock"|"Agotado"|"Reserva"|"","url":"enlace a la ficha","match":"nombre"|"código"}]}
Usa solo precios y stock que veas en los resultados; si no los ves, pon null y "". No inventes enlaces.`;
  async function searchKnownShops(q,codes){
    if(!cfg.key)throw new Error('falta la clave de API (ponla en Ajustes)');
    const list=knownShops().slice(0,KS_MAX);if(!list.length)throw new Error('aún no tienes tiendas con enlace');
    const body={model:cfg.model,max_tokens:4000,messages:[{role:'user',content:[{type:'text',text:KS_PROMPT(q,list,codes)}]}],
      tools:[{type:'web_search_20250305',name:'web_search',max_uses:8,allowed_domains:list.map(s=>s.host)}]};
    const headers={'content-type':'application/json','x-api-key':cfg.key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'};
    const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers,body:JSON.stringify(body)});
    const j=await r.json().catch(()=>({}));
    if(!r.ok){const m=(j.error&&j.error.message)||('error '+r.status);throw new Error(r.status===401?'la clave de API no es válida':m);}
    const txt=(j.content||[]).filter(c=>c.type==='text').map(c=>c.text).join('\n');
    const d=parseJSON(txt);let offs=(d&&Array.isArray(d.offers)?d.offers:Array.isArray(d)?d:[]);
    // Si la respuesta llega cortada, rescata cada oferta completa
    if(!offs.length)offs=(txt.match(/\{[^{}]*"url"[^{}]*\}/g)||[]).map(x=>{try{return JSON.parse(x);}catch(e){return null;}}).filter(Boolean);
    const hosts=new Set(list.map(s=>s.host));
    return ksClean(offs,hosts);}
  // Total estimado como en la app: portes de la ficha de la tienda (o de sus artículos) e IVA de importación fuera de la UE
  function ksTotal(o){try{const ref=items.find(i=>ksHost(i.url||'')===o.host);
      const it={store:ref?ref.store:o.shop,url:o.url,price:o.eur,shipping:0,discount:0,discountType:'eur',category:ref?ref.category:'',status:'pending'};
      if(o.cur&&o.cur!=='EUR')it.orig={currency:o.cur,price:o.price};else if(ref&&typeof ref.outsideEU==='boolean')it.outsideEU=ref.outsideEU;
      const t=calc(it).total;return {total:t,known:typeof hasShipInfo==='function'?hasShipInfo(it):false,imp:outsideEU(it)};}catch(e){return {total:o.eur,known:false,imp:false};}}
  // Limpia lo que devuelve Claude: solo enlaces http(s) de tus tiendas, sin repetir, con el precio en €
  function ksClean(offs,hosts){const seen=new Set();
    return (offs||[]).filter(o=>o&&typeof o==='object').map(o=>{const url=safeUrl(clean(o.url||''));const h=ksHost(url);
      const cur=clean(o.currency||'EUR').toUpperCase()||'EUR';const p=num(o.price);const eurP=p>0?(typeof toEUR==='function'?toEUR(p,cur):(cur==='EUR'?p:p/((FX&&FX[cur])||1))):0;
      return {match:/c[oó]d/i.test(o.match||'')?'código':'',shop:clean(o.shop||'')||h,product:clean(o.product||''),price:p,cur,eur:eurP,orig:num(o.orig)||0,avail:clean(o.availability||''),url,host:h};})
      .filter(o=>o.url&&o.product&&(!hosts||[...hosts].some(x=>o.host===x||o.host.endsWith('.'+x)))&&!seen.has(urlKey(o.url))&&seen.add(urlKey(o.url)))
      .map(o=>{if(o.eur){const t=ksTotal(o);o.total=t.total;o.shipKnown=t.known;o.imp=t.imp;}return o;})
      .sort(ksSort);}
  const ksSort=(a,b)=>{const sa=/agotad|sin stock|out of stock|fuera de exist/i.test(a.avail),sb=/agotad|sin stock|out of stock|fuera de exist/i.test(b.avail);if(sa!==sb)return sa?1:-1;return (a.total||a.eur||1e9)-(b.total||b.eur||1e9);};
  const ksGoogle=q=>{const hs=knownShops().slice(0,KS_MAX).map(s=>'site:'+s.host);return 'https://www.google.com/search?q='+encodeURIComponent(q+' ('+hs.join(' OR ')+')');};
  // Hoja de resultados
  let ksQ='',ksBusy=false,ksCodesNow=[],ksKeyNow='';
  function ksOpen(q,codes,k){ksQ=clean(q||'');ksCodesNow=codes||[];ksKeyNow=k||'';$('#ksQ').value=ksQ;$('#ksRes').innerHTML=`<p class="hint">Busca solo en tus ${knownShops().length} tiendas conocidas (las de los enlaces de tus artículos, sin las que no te envían).</p>`;
    $('#ksBg').hidden=$('#ksSheet').hidden=false;navEnsure&&navEnsure();if(ksQ)ksRun();else setTimeout(()=>$('#ksQ').focus(),50);}
  function ksClose(){$('#ksBg').hidden=$('#ksSheet').hidden=true;}
  async function ksRun(){const q=clean($('#ksQ').value);if(!q||ksBusy)return;if(q!==ksQ){ksCodesNow=[];ksKeyNow='';}ksQ=q;ksBusy=true;const b=$('#ksGo');b.disabled=true;
    $('#ksRes').innerHTML=`<p class="hint">Buscando «${esc(q)}»${ksCodesNow.length?' y los códigos '+esc(ksCodesNow.join(', ')):''} en tus tiendas, en español e inglés… (unos segundos)</p>`;
    try{const offs=await searchKnownShops(q,ksCodesNow);$('#ksRes').innerHTML=ksHtml(offs,q);}
    catch(e){$('#ksRes').innerHTML=`<p class="hint">No se pudo: ${esc(e.message||String(e))}</p><p><a class="btn small" href="${esc(ksGoogle(q))}" target="_blank" rel="noopener">Buscar en Google en mis tiendas ↗</a></p>`;}
    finally{ksBusy=false;b.disabled=false;}}
  // Lo que ya tienes en la ficha de ese producto entra en la lista (la búsqueda web no siempre lo encuentra)
  function ksMine(found){if(!ksKeyNow)return found;const seen=new Set(found.map(o=>urlKey(o.url)));
    const mine=items.filter(i=>key(groupName(i))===ksKeyNow&&(i.status||'pending')==='pending'&&num(i.price)>0&&safeUrl(i.url||'')&&!seen.has(urlKey(i.url)))
      .map(i=>({shop:shopOf(i),product:fullName(i),price:num(i.price),cur:'EUR',eur:num(i.price),orig:0,avail:i.availability||'',url:safeUrl(i.url),host:ksHost(i.url),total:calc(i).total,shipKnown:hasShipInfo(i),imp:outsideEU(i),mine:true}));
    return [...found,...mine].sort(ksSort);}
  function ksHtml(offs,q){offs=ksMine(offs);
    const g=`<p style="margin-top:10px"><a class="btn small" href="${esc(ksGoogle(q))}" target="_blank" rel="noopener">Ver también en Google ↗</a></p>`;
    if(!offs.length)return `<p class="hint">No lo he encontrado en tus tiendas.</p>`+g;
    return `<p class="hint">${offs.length} ${offs.length===1?'resultado':'resultados'}, ordenados por total (precio + portes de la tienda + IVA de importación si es de fuera de la UE)${ksKeyNow?'; incluye las tiendas que ya tienes en esta ficha':''}.</p><div class="ksl">${offs.map((o,ix)=>{
      const have=o.mine||items.some(i=>i.url&&urlKey(i.url)===urlKey(o.url)&&(i.status!=='discarded'||i.mergedInto));
      const out=/agotad|sin stock|out of stock|fuera de exist/i.test(o.avail);
      return `<div class="ksr${out?' out':''}${ix===0&&!out&&o.price?' best':''}"><div>${ix===0&&!out&&o.price?'<span class="chip good">★ el más barato</span> ':''}<b>${esc(o.shop)}</b> · ${esc(o.product)}<small>${o.price?`${o.cur==='EUR'?eur(o.price):esc(o.price+' '+o.cur)+(o.eur?' ≈ '+eur(o.eur):'')}`:'precio no visto'}${o.orig>o.price&&o.price?` <s>${o.cur==='EUR'?eur(o.orig):esc(o.orig+' '+o.cur)}</s>`:''}${o.avail?' · '+esc(o.avail):''}${o.match?' · encontrado por código':''}${o.total?` · <b>total ${eur(o.total)}</b>${o.imp?' con IVA de importación':''}${o.shipKnown?'':' (sin portes conocidos)'}`:''}</small></div>
        <div class="ksa"><a class="btn small" href="${esc(o.url)}" target="_blank" rel="noopener">Ver ↗</a>${have?'<span class="chip">ya en tu lista</span>':`<button class="btn small primary" type="button" data-ksadd="${esc(o.url)}">＋ Añadir</button>`}</div></div>`;}).join('')}</div>`+g;}
  document.addEventListener('click',async e=>{
    const o=e.target.closest('[data-ksopen]');if(o){e.preventDefault();const k=o.dataset.kskey;const offs=k?items.filter(i=>key(groupName(i))===k):[];ksOpen(o.dataset.ksopen||(typeof flt!=='undefined'&&flt.q)||'',ksCodes(offs),k||'');return;}
    const a=e.target.closest('[data-ksadd]');if(a){a.disabled=true;a.textContent='Añadiendo…';try{await processShared([],a.dataset.ksadd);a.replaceWith(Object.assign(document.createElement('span'),{className:'chip',textContent:'añadido'}));}catch(err){a.disabled=false;a.textContent='＋ Añadir';}}
  });
  (()=>{const g=$('#ksGo');if(!g)return;g.addEventListener('click',ksRun);$('#ksQ').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ksRun();}});
    $('#ksCancel').addEventListener('click',ksClose);$('#ksBg').addEventListener('click',ksClose);})();
  // Botón en la ficha y debajo de la búsqueda de Explorar
  const ksBtn=(q,k)=>`<button class="btn small" type="button" data-ksopen="${esc(q)}"${k?` data-kskey="${esc(k)}"`:''}>🔎 Buscar en mis tiendas</button>`;
