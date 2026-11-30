// Comparador · 27-buscar-todo.js
// Parte del código de la app, que se carga en orden desde index.html (ver js/LEEME.md).
  // ---------- Buscar también en comprados, alternativas y descartados (30 nov 2026) ----------
  // Explorar enseña solo lo pendiente. Con las casillas de «Filtros y herramientas», al buscar o filtrar
  // salen debajo también lo que ya tienes (comprado y sus alternativas) y lo descartado: útil al buscar
  // accesorios («¿ya tengo algo para la Volcano?», «¿por qué descarté esta mina?»).
  const inclGet=k=>{try{return localStorage.getItem(k)==='1';}catch(e){return false;}};
  const inclSet=(k,v)=>{try{localStorage.setItem(k,v?'1':'0');}catch(e){}};
  const anyFilter=()=>!!(flt.q||flt.cat||flt.plat||flt.shop||flt.tag||flt.person);
  const INCL_LBL={bought:'Comprado',alt:'Alternativa',discarded:'Descartado'};
  function extraResults(gs){
    // Con texto buscado, lo que ya tienes sale siempre (si no, «no está» cuando sí lo tienes comprado)
    const own=inclGet('inclOwned')||!!flt.q,dis=inclGet('inclDisc');if((!own&&!dis)||!anyFilter())return '';
    const tg=`<p class="ksbar"><button class="btn small" type="button" data-incldisc>${dis?'Ocultar descartados':'Ver también descartados'}</button></p>`;
    const seen=new Set((gs||[]).map(g=>key(g.name)));
    const pick=sts=>{const m=new Map();items.filter(i=>sts.includes(i.status)&&!(i.status==='discarded'&&i.mergedInto)&&matches(i)).forEach(i=>{const k=key(groupName(i));if(seen.has(k))return;if(!m.has(k))m.set(k,[]);m.get(k).push(i);});return [...m.entries()];};
    const row=([k,offs])=>{const f=offs.find(o=>o.status==='bought')||offs.find(o=>(o.images||[]).length)||offs[0];const st=offs.some(o=>o.status==='bought')?'bought':f.status;
      const when=st==='bought'&&f.boughtAt?' · '+new Date(f.boughtAt).toLocaleDateString('es-ES'):st==='discarded'&&f.discardedAt?' · '+new Date(f.discardedAt).toLocaleDateString('es-ES'):'';
      return `<button type="button" class="cpt" data-open="${esc(k)}">${thumb(f)||`<span class="ph">${svgI(catIcon(catOf(f)))}</span>`}<span><b>${esc(groupName(f))}</b><small>${esc(catOf(f))} · ${esc(shopOf(f))}${when} <span class="chip">${INCL_LBL[st]||st}</span>${st==='discarded'&&f.discardReason?' · '+esc(f.discardReason):''}</small></span></button>`;};
    let h='';
    if(own){const r=pick(['bought','alt']);if(r.length||inclGet('inclOwned'))h+=`<h3 class="lh">Ya lo tienes (${r.length})</h3>${r.length?`<div class="cpts">${r.map(row).join('')}</div>`:'<p class="hint">Nada comprado ni de alternativa con esta búsqueda.</p>'}`;}
    if(dis){const r=pick(['discarded']);h+=`<h3 class="lh">En descartados (${r.length})</h3>${r.length?`<div class="cpts">${r.map(row).join('')}</div>`:'<p class="hint">Nada descartado con esta búsqueda.</p>'}`;}
    return `<div class="incres">${h}${tg}</div>`;}
  document.addEventListener('click',e=>{if(!e.target.closest('[data-incldisc]'))return;const v=!inclGet('inclDisc');inclSet('inclDisc',v);const d=$('#inclDisc');if(d)d.checked=v;render();});
  (()=>{const o=$('#inclOwned'),d=$('#inclDisc');if(!o||!d)return;o.checked=inclGet('inclOwned');d.checked=inclGet('inclDisc');
    o.addEventListener('change',()=>{inclSet('inclOwned',o.checked);render();});d.addEventListener('change',()=>{inclSet('inclDisc',d.checked);render();});})();
