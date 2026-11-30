// Comparador · 26-mis-cosas.js
// Parte del código de la app, que se carga en orden desde index.html (ver js/LEEME.md).
  // ---------- Mis cosas (30 nov 2026) ----------
  // El «parque» de lo que ya tienes: cada réplica (o cosa) comprada con sus mejoras y accesorios
  // por comprar, los que ya tienes y sus consumibles; abajo, los consumibles generales (gas, bolas,
  // tees, guantes…). Sin anidar: un accesorio sale aquí porque su «Aplica a» describe la cosa comprada.
  const GEAR_TXT='Lo que ya tienes y lo que le puedes ir añadiendo: mejoras, accesorios y consumibles.';
  // Cosas compradas que forman el parque: réplicas/bases y cualquier comprado al que le sirva algún accesorio tuyo
  function gearBases(){const seen=new Map();
    items.filter(i=>i.status==='bought'&&matches(i)).sort((a,b)=>(b.boughtAt||'').localeCompare(a.boughtAt||'')).forEach(i=>{
      const k=key(groupName(i));if(seen.has(k))return;
      if(isBase(i)||accessoriesFor(i).length)seen.set(k,i);});
    return [...seen.values()];}
  // Accesorios de una cosa comprada, por estado: por comprar (pendiente o sueño), ya los tienes, consumibles
  function gearOf(b){const ac=accessoriesFor(b);const all=k=>items.filter(i=>key(groupName(i))===k&&i.status!=='discarded');
    const out={todo:[],have:[],cons:[]};
    ac.forEach(a=>{const offs=all(key(groupName(a)));const bought=offs.find(o=>o.status==='bought');const open=offs.filter(o=>(o.status||'pending')==='pending'||o.status==='dream');
      const r={i:bought||open[0]||a,offs:open,bought:!!bought,dream:!bought&&open.length&&open.every(o=>o.status==='dream'),cons:offs.some(o=>o.consumable)};
      if(r.cons)out.cons.push(r);else if(r.bought)out.have.push(r);else if(open.length)out.todo.push(r);});
    return out;}
  const gearBest=offs=>{const v=offs.filter(o=>canBuy(o)&&num(o.price)>0);return v.length?v.reduce((a,b)=>calc(b).total<calc(a).total?b:a):null;};
  function gearRow(r){const b=gearBest(r.offs);const chip=r.bought?'<span class="chip">ya lo tienes</span>':r.dream?'<span class="chip">✨ sueño</span>':'<span class="chip low">por comprar</span>';
    const pr=r.i.prio!=null&&r.i.prio!==''&&!r.bought?prioChip(r.i):'';
    return `<button type="button" class="cpt" data-open="${esc(key(groupName(r.i)))}">${thumb(r.i)||`<span class="ph">${svgI(catIcon(catOf(r.i)))}</span>`}<span><b>${esc(groupName(r.i))}</b><small>${esc(catOf(r.i))}${b?' · '+eur(calc(b).total)+' en '+esc(shopOf(b)):''} ${chip}${pr}</small></span></button>`;}
  function renderGear(){
    const bases=gearBases();
    const consAll=items.filter(i=>i.consumable&&i.status!=='discarded'&&matches(i));
    if(!bases.length&&!consAll.length)return `<div class="empty">Aquí verás lo que ya tienes con sus mejoras, accesorios y consumibles. Marca algo como comprado y pon en sus accesorios «Aplica a».</div>`;
    let todoN=0,todoSum=0;
    const cards=bases.map(b=>{const g=gearOf(b);g.todo.forEach(r=>{const x=gearBest(r.offs);if(!r.dream){todoN++;if(x)todoSum+=calc(x).total;}});
      const k=key(groupName(b));
      return `<details class="acc gear" ${g.todo.length?'open':''}><summary><span class="ic">${thumb(b)||svgI(catIcon(catOf(b)))}</span><span class="tx"><b>${esc(groupName(b))}</b><small>${esc(catOf(b))}${b.boughtAt?' · desde '+new Date(b.boughtAt).toLocaleDateString('es-ES'):''} · ${g.todo.length} por comprar · ${g.have.length} ya tienes${g.cons.length?' · '+g.cons.length+' consumibles':''}</small></span></summary><div class="in">
        ${g.todo.length?`<h3 class="lh">Mejoras y accesorios por comprar</h3><div class="cpts">${g.todo.map(gearRow).join('')}</div>`:''}
        ${g.cons.length?`<h3 class="lh">Consumibles</h3><div class="cpts">${g.cons.map(gearRow).join('')}</div>`:''}
        ${g.have.length?`<h3 class="lh">Ya los tienes</h3><div class="cpts">${g.have.map(gearRow).join('')}</div>`:''}
        <div class="row-actions"><button class="btn small" type="button" data-open="${esc(k)}">Ver ficha</button><button class="btn small primary" type="button" data-gearadd="${esc(b.id)}">+ Apuntar accesorio o mejora</button><button class="btn small" type="button" data-vincacc="${esc(b.id)}">🔗 Vincular accesorios</button></div></div></details>`;}).join('');
    // Consumibles generales: los que no son de una cosa concreta (gas, bolas, tees, guantes…)
    const tied=new Set();bases.forEach(b=>gearOf(b).cons.forEach(r=>tied.add(key(groupName(r.i)))));
    const gen=new Map();consAll.filter(i=>!tied.has(key(groupName(i)))).forEach(i=>{const k=key(groupName(i));if(!gen.has(k))gen.set(k,[]);gen.get(k).push(i);});
    const genRows=[...gen.values()].map(offs=>{const bought=offs.filter(o=>o.status==='bought').sort((a,b)=>(b.boughtAt||'').localeCompare(a.boughtAt||''))[0];const open=offs.filter(o=>(o.status||'pending')==='pending'||o.status==='dream');
      return gearRow({i:bought||open[0]||offs[0],offs:open,bought:!!bought&&!open.length,dream:false,cons:true});}).join('');
    return `<p class="hint" style="margin:2px 2px 10px">${esc(GEAR_TXT)} ${bases.length} ${bases.length===1?'cosa':'cosas'}${todoN?` · ${todoN} ${todoN===1?"mejora":"mejoras"} por comprar${todoSum?' ('+eur(todoSum)+')':''}`:''}</p>
      ${cards}${genRows?`<details class="acc gear" open><summary><span class="tx"><b>Consumibles generales</b><small>Gas, bolas, baterías, tees, guantes… lo que se gasta y se vuelve a comprar</small></span></summary><div class="in"><div class="cpts">${genRows}</div></div></details>`:''}
      ${renderRebuy()}`;}
  // «+ Apuntar accesorio o mejora»: abre el editor con «Aplica a» ya puesto para esa cosa
  const gearCompat=b=>clean(splitList(b.platform)[0]||'')||clean([b.brand,b.product].filter(Boolean).join(' '));
  document.addEventListener('click',e=>{const b=e.target.closest('[data-gearadd]');if(!b)return;e.stopPropagation();
    const base=items.find(i=>i.id===b.dataset.gearadd);if(!base)return;
    openForm({compat:gearCompat(base),category:'Accesorios',prio:3});});
