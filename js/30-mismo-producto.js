// Comparador · 30-mismo-producto.js
// Parte del código de la app, que se carga en orden desde index.html (ver js/LEEME.md).
  // ---------- «¿Es el mismo producto?» en la ficha (30 nov 2026) ----------
  // Cada tienda llama distinto al mismo artículo («Tokyo Marui FULL AUTO MAC11» / «Réplica EBB MAC11
  // Tokyo Marui Negra») y quedaban en fichas separadas: la ficha decía «1 tienda» y no veías la más barata.
  // Ahora la ficha enseña los productos de tu lista que parecen el mismo (`likely`: misma marca, mismos
  // números de modelo, colores compatibles, palabras en común; o mismo EAN/referencia) y si salen más
  // baratos. «Vincular aquí» los junta en esta ficha; «Son distintos» no lo vuelve a proponer.
  const SAME_ST=['pending','alt','bought','dream'];
  const samePair=(a,b)=>'same:'+[key(groupName(a)),key(groupName(b))].sort().join('|');
  function sameCands(all){
    if(!all||!all.length||space!=='mine')return [];
    const me=all.find(o=>(o.status||'pending')==='pending')||all[0];const myK=key(groupName(me));const NS=notSame();
    const base=isBase(me);const m=new Map();
    items.filter(i=>SAME_ST.includes(i.status||'pending')&&key(groupName(i))!==myK).forEach(i=>{const k=key(groupName(i));if(!m.has(k))m.set(k,[]);m.get(k).push(i);});
    const out=[];
    m.forEach((offs,k)=>{const f=offs.find(o=>(o.status||'pending')==='pending')||offs[0];
      if(isBase(f)!==base||NS.has(samePair(me,f)))return;
      let ok=false;try{ok=all.some(a=>offs.some(o=>likely(a,o)));}catch(e){}
      if(ok)out.push({k,offs,f});});
    return out.slice(0,4);}
  const bestTot=offs=>{const v=offs.filter(o=>(o.status||'pending')==='pending'&&num(o.price)>0);return v.length?Math.min(...v.map(o=>calc(o).total)):null;};
  function sameBoxHtml(all){const c=sameCands(all);if(!c.length)return '';
    const mine=bestTot(all);
    const rows=c.map(r=>{const t=bestTot(r.offs);const shops=[...new Set(r.offs.map(shopOf))].join(', ');
      const st=r.offs.some(o=>o.status==='bought')?'ya comprado':r.offs.every(o=>o.status==='dream')?'sueño':r.offs.every(o=>o.status==='alt')?'alternativa':'';
      const cheaper=t!=null&&mine!=null&&t<mine-0.01?`<b class="good"> · ${eur(mine-t)} más barato</b>`:'';
      const img=(r.offs.find(o=>(o.images||[])[0])||{}).images;
      return `<div class="samer">${img&&img[0]?`<img src="${esc(img[0])}" alt="">`:'<span class="ph"></span>'}<div class="t"><b>${esc(groupName(r.f))}</b><small>${esc(shops)}${t!=null?' · '+eur(t):''}${st?' · '+st:''}${cheaper}</small>
        <div class="pacts"><button class="btn small" type="button" data-open="${esc(r.k)}">Ver</button><button class="btn small primary" type="button" data-samelink="${esc(r.k)}">Es el mismo: vincular aquí</button><button class="btn small" type="button" data-notsame="${esc(samePair(all[0],r.f))}">Son distintos</button></div></div></div>`;}).join('');
    return `<div class="samebox"><b>¿Es el mismo producto?</b> En tu lista hay ${c.length===1?'otro que parece':c.length+' que parecen'} el mismo con otro nombre. Vincúlalos para comparar todas las tiendas en esta ficha.${rows}</div>`;}
  // Vincular: los del otro producto pasan a esta ficha (nombre, categoría y subcategoría de esta)
  async function sameLink(k){const all=prodItems();if(!all.length)return 0;const ref=all.find(i=>clean(i.category))||all[0];const name=groupName(ref);let n=0;
    for(const it of items)if(key(groupName(it))===k&&SAME_ST.includes(it.status||'pending')){it.group=name;if(clean(ref.category)){it.category=ref.category;it.sub=ref.sub||'';}it.updatedAt=Date.now();await put('items',it);n++;}
    return n;}
  document.addEventListener('click',async e=>{const b=e.target.closest('[data-samelink]');if(!b)return;e.stopPropagation();b.disabled=true;
    const n=await sameLink(b.dataset.samelink);render();setStatus(`Vinculado: ${n} ${n===1?'oferta pasa':'ofertas pasan'} a esta ficha. Si te equivocas, pulsa «Desvincular» en la oferta.`);});
