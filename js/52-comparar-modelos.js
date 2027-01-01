// Comparador entre modelos (pedido por Carlos, 1 ene 2027): hasta 4 productos de la misma categoría, uno por columna, con todos los datos de su
// ficha técnica (catálogo 44–45). Distinto de comparar tiendas: aquí cada columna es un modelo, con su mejor precio. Sin Claude.
// Se abre desde la ficha («⚖️ Comparar modelos») o desde su categoría en Explorar. Comparte el ámbito global (ver js/LEEME.md).
  const MD_MAX=4;let mdSel=[],mdOnly=false,mdPick=false;
  // Datos en los que más (1) o menos (-1) es claramente mejor: se marca el ganador. Lo demás depende del uso y no se marca.
  const MD_BEST={'Apertura':1,'Magnitud límite':1,'Captación de luz (veces el ojo)':1,'Objetos en memoria':1,'Velocidades del motor':1,'Garantía':1,'Depósito de agua':1,'Ruido':-1,'Resolución (Dawes)':-1,'Obstrucción central (por área)':-1,'Peso total':-1};
  function mdProds(cat){const m=new Map();for(const i of items){if(i._owner||i.mergedInto||i.status==='discarded'||isUnread(i)||catOf(i)!==cat)continue;const k=key(groupName(i));if(!m.has(k))m.set(k,[]);m.get(k).push(i);}return m;}
  function mdProd(k){const v=items.filter(i=>!i._owner&&!i.mergedInto&&i.status!=='discarded'&&key(groupName(i))===k);if(!v.length)return null;
    const buy=v.filter(o=>(o.status||'pending')==='pending'&&num(o.price)>0),best=buy.length?buy.reduce((a,b)=>calc(b).total<calc(a).total?b:a):null,own=v.find(o=>o.status==='bought'),ref=best||own||v[0];
    return {k,v,ref,best,own,price:best?calc(best).total:own?num(own.paid)||calc(own).total:calc(ref).total};}
  // Valor de un dato en un producto: lo de cualquiera de sus tiendas (o lo que diga el nombre); «Desconocido» solo si no hay otra cosa.
  function mdVal(p,l,keyS){const s=new Set();p.v.forEach(i=>(facetsOf(i).get(l)||[]).forEach(x=>s.add(x)));if(s.size)return [...s].join(', ');
    for(const i of p.v){const r=clean((i.specs||{})[keyS||xSlug(l)]);if(r)return r;}return '';}
  function mdRows(ps){const L=new Map();
    ps.forEach(p=>{const i=p.ref,t=xTxt([i.product,i.variant,i.sub].join(' '));detailsFor(catOf(i),xSubOf(catOf(i),i.sub,t)).forEach(f=>{if(!L.has(f.label))L.set(f.label,f.key);});});
    const have=new Set([...L.values()]);specDefs(...ps.flatMap(p=>p.v.map(i=>i.specs))).forEach(([k,l])=>{if(!have.has(k)&&!L.has(l))L.set(l,k);});
    const rows=[['Marca',ps.map(p=>p.v.map(i=>clean(i.brand)).find(Boolean)||'')],['Modelo',ps.map(p=>p.v.map(i=>clean(i.platform)).find(Boolean)||'')],...[...L].map(([l,k])=>[l,ps.map(p=>mdVal(p,l,k))])];
    return rows.filter(([,v])=>v.some(Boolean)).map(([l,v])=>{const set=new Set(v.map(x=>norm(x)));const dif=set.size>1;let win=[];
      if(MD_BEST[l]&&dif){const n=v.map(x=>x?xN(x):NaN),ok=n.filter(x=>!isNaN(x));if(ok.length>1){const b=MD_BEST[l]>0?Math.max(...ok):Math.min(...ok);win=n.map(x=>x===b);if(win.filter(Boolean).length===ok.length)win=[];}}
      return {l,v,dif,win};});}
  function mdDraw(){const ps=mdSel.map(mdProd).filter(Boolean);mdSel=ps.map(p=>p.k);const cat=ps[0]?catOf(ps[0].ref):'';const all=cat?mdProds(cat):new Map();
    $('#mdTitle').textContent='Comparar modelos';$('#mdSub').textContent=cat?`${cat} · ${ps.length} de ${Math.min(MD_MAX,Math.max(all.size,ps.length))}`:'';
    const rows=mdRows(ps),show=mdOnly&&ps.length>1?rows.filter(r=>r.dif):rows,min=Math.min(...ps.map(p=>p.price).filter(x=>x>0));
    $('#mdOnly').setAttribute('aria-pressed',String(mdOnly));$('#mdOnly').hidden=ps.length<2;$('#mdAdd').hidden=ps.length>=MD_MAX;$('#mdAdd').setAttribute('aria-expanded',String(mdPick));
    $('#mdTable').innerHTML=ps.length?`<table class="cmp mdt"><thead><tr><th></th>${ps.map(p=>`<td>${thumb(p.ref)}<button type="button" class="mdname" data-mdopen="${esc(p.k)}">${esc(groupName(p.ref))}</button>${ps.length>1?`<button type="button" class="btn small" data-mddel="${esc(p.k)}">Quitar</button>`:''}</td>`).join('')}</tr></thead><tbody>
      <tr><th>Mejor precio</th>${ps.map(p=>`<td class="${ps.length>1&&p.price>0&&p.price<=min+0.001?'win':''}">${p.price>0?eur(p.price):'—'}<br><small>${p.best?`en ${esc(shopOf(p.best))}, con portes`:p.own?`lo tienes (${esc(shopOf(p.own))})`:''}</small></td>`).join('')}</tr>
      ${show.map(r=>`<tr class="${r.dif&&ps.length>1?'dif':''}"><th>${esc(r.l)}</th>${r.v.map((x,i)=>`<td class="${r.win[i]?'win':''}">${x?esc(x):'<span class="hint">—</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'';
    $('#mdHint').textContent=ps.length<2?(all.size>1?'Añade otro modelo para comparar.':`Es el único de «${cat}» que tienes guardado. Guarda otro (comparte su página con el Comparador o pega su enlace) y saldrá aquí.`):mdOnly&&!show.length?'No hay datos distintos entre ellos.':'En color, lo que gana. El guion es un dato que falta en la ficha.';
    const q=norm($('#mdQ').value),me=ps[0]&&ps[0].ref,cand=[...all].filter(([k,v])=>!mdSel.includes(k)&&(!q||norm(v.map(fullName).join(' ')).includes(q))).sort((a,b)=>((norm(b[1][0].sub)===norm(me&&me.sub))-(norm(a[1][0].sub)===norm(me&&me.sub)))||groupName(a[1][0]).localeCompare(groupName(b[1][0]),'es'));
    $('#mdPick').hidden=!mdPick||ps.length>=MD_MAX;$('#mdList').innerHTML=cand.slice(0,40).map(([k,v])=>`<button type="button" class="cpt" data-mdadd="${esc(k)}">${thumb(v[0])||`<span class="ph">${svgI(catIcon(catOf(v[0])))}</span>`}<span style="min-width:0"><b>${esc(groupName(v[0]))}</b><small>${esc(v[0].sub||catOf(v[0]))}${v.some(i=>i.status==='bought')?' · lo tienes':''}</small></span></button>`).join('')||'<p class="hint">No hay más en esta categoría con ese nombre.</p>';}
  function openModels(ks){mdSel=ks.slice(0,MD_MAX);mdOnly=false;$('#mdQ').value='';const p=mdProd(mdSel[0]);mdPick=ks.length<2&&!!p&&mdProds(catOf(p.ref)).size>1;mdDraw();$('#mdBg').hidden=$('#mdSheet').hidden=false;$('#mdSheet').scrollTop=0;navEnsure();}
  const closeModels=()=>{$('#mdBg').hidden=$('#mdSheet').hidden=true;};
  const mdBtn=it=>isUnread(it)?'':`<button class="btn small" type="button" data-models="${esc(key(groupName(it)))}">⚖️ Comparar modelos</button>`;
  // En una categoría de Explorar: abre con los dos primeros que se ven.
  const mdCatBtn=gs=>{const c=flt.cat;const l=c?gs.filter(g=>!isUnread(g.offers[0])).map(g=>key(g.name)):[];return l.length>1?`<button type="button" class="upsort" data-models="${esc(l.slice(0,2).join('\n'))}">⚖️ Comparar modelos</button>`:'';};
  (()=>{document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-models]');if(b)openModels(b.dataset.models.split('\n'));});
    $('#mdBg').addEventListener('click',closeModels);$('#mdClose').addEventListener('click',closeModels);$('#mdQ').addEventListener('input',mdDraw);
    $('#mdNew').addEventListener('click',()=>{closeModels();openAdd();});
    $('#mdSheet').addEventListener('click',e=>{const g=x=>e.target.closest(x);let b;
      if(g('#mdOnly')){mdOnly=!mdOnly;mdDraw();}else if(g('#mdAdd')){mdPick=!mdPick;mdDraw();}
      else if(b=g('[data-mddel]')){mdSel=mdSel.filter(k=>k!==b.dataset.mddel);mdDraw();}
      else if(b=g('[data-mdadd]')){mdSel.push(b.dataset.mdadd);mdPick=false;$('#mdQ').value='';mdDraw();}
      else if(b=g('[data-mdopen]')){closeModels();openProd(b.dataset.mdopen);}});})();
