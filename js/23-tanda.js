// Comparador · 23-tanda.js
// Parte del código de la app, que se carga en orden desde index.html (ver js/LEEME.md).
  // ---------- Leer en tanda las tiendas que bloquean ----------
  // Cola de artículos pendientes con enlace que la app no pudo leer (tienda que bloquea o «Sin leer»).
  // Cada uno: «Abrir siguiente» abre su página → tocas el marcador «Guardar en Comparador» → vuelves aquí actualizado.
  const batchNeeds=i=>(i.status||'pending')==='pending'&&!!safeUrl(i.url)&&(i.checkErr==='blocked'||isUnread(i));
  const batchList=()=>items.filter(batchNeeds);
  function batchGet(){try{const b=JSON.parse(localStorage.getItem('batchQ')||'null');return b&&Array.isArray(b.ids)?b:null;}catch(e){return null;}}
  function batchSet(b){try{b?localStorage.setItem('batchQ',JSON.stringify(b)):localStorage.removeItem('batchQ');}catch(e){}batchBar();}
  // Siguiente de la cola que siga necesitando lectura (los ya arreglados o borrados se saltan).
  function batchNext(b){while(b.i<b.ids.length){const it=items.find(x=>x.id===b.ids[b.i]);if(it&&batchNeeds(it))return it;b.i++;}return null;}
  function batchStart(){const ids=batchList().map(i=>i.id);if(!ids.length){setStatus('No hay nada que leer en tanda.');return;}batchSet({ids,i:0,done:0});batchOpen();}
  function batchOpen(){const b=batchGet();if(!b)return;const it=batchNext(b);
    if(!it){const n=b.ids.length;batchSet(null);setStatus(`Tanda terminada: ${n} ${n===1?'artículo revisado':'artículos revisados'}.`);render();return;}
    b.cur=it.id;b.i++;localStorage.setItem('batchQ',JSON.stringify(b));batchBar();
    const u=safeUrl(it.url);
    // En la app instalada se abre en Chrome (allí está el marcador); en una pestaña de Chrome, en la misma pestaña.
    if(matchMedia('(display-mode: standalone)').matches)window.open(u,'_blank','noopener');else location.href=u;}
  function batchBar(){let el=$('#batchBar');const b=batchGet();
    if(!b){if(el)el.remove();return;}
    if(!el){el=document.createElement('div');el.id='batchBar';el.className='batchbar';document.body.appendChild(el);}
    const left=b.ids.slice(b.i).filter(id=>{const it=items.find(x=>x.id===id);return it&&batchNeeds(it);}).length;
    const cur=items.find(x=>x.id===b.cur);
    el.innerHTML=`<div class="bb-t"><b>Leer en tanda</b> · ${Math.min(b.i,b.ids.length)}/${b.ids.length}${cur?` · ${esc(fullName(cur))} (${esc(shopOf(cur))})${batchNeeds(cur)?'':' ✓'}`:''}<br><small>En la página de la tienda toca el marcador «Guardar en Comparador».${left?` Quedan ${left}.`:''}</small></div>
      <div class="bb-a"><button class="btn small primary" type="button" data-batch="next">${left?'Abrir siguiente':'Terminar'}</button><button class="btn small" type="button" data-batch="stop">Parar</button></div>`;}
  document.addEventListener('click',e=>{const b=e.target.closest('[data-batch]');if(!b)return;const a=b.dataset.batch;
    if(a==='start')batchStart();else if(a==='next')batchOpen();else if(a==='stop'){batchSet(null);setStatus('Tanda parada.');}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)batchBar();});
