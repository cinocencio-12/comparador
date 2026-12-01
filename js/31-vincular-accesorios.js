// Comparador · 31-vincular-accesorios.js
// Parte del código de la app, que se carga en orden desde index.html (ver js/LEEME.md).
  // ---------- «🔗 Vincular accesorios» (1 dic 2026) ----------
  // Hoja para decir qué accesorios sirven para qué réplicas, varios con varios a la vez.
  // No anida: a cada accesorio marcado se le añade en «Aplica a» el modelo de cada réplica marcada
  // (su «Modelo / plataforma» o, si no tiene, su nombre). Si se abre desde una réplica, sus accesorios
  // ya vinculados salen marcados y desmarcar uno se lo quita.
  let vaAcc=new Set(),vaRep=new Set(),vaFrom=null,vaPre=new Set();
  const vaToken=b=>clean(splitList(b.platform)[0]||'')||clean(groupName(b));
  function vaGroups(base){const m=new Map();
    items.filter(i=>(i.status||'pending')!=='discarded'&&isBase(i)===base).forEach(i=>{const k=key(groupName(i));if(!m.has(k))m.set(k,[]);m.get(k).push(i);});
    return [...m.entries()].map(([k,v])=>({k,v,f:v.find(o=>o.status==='bought')||v.find(o=>(o.status||'pending')==='pending')||v[0]}));}
  const vaSt=v=>v.some(o=>o.status==='bought')?'ya lo tienes':v.every(o=>o.status==='dream')?'sueño':v.every(o=>o.status==='alt')?'alternativa':'';
  function vaList(base,q,sel){const qs=norm(q||'').split(' ').filter(Boolean);
    const rows=vaGroups(base).filter(r=>sel.has(r.k)||!qs.length||qs.every(t=>norm([groupName(r.f),catOf(r.f),r.f.brand,r.f.platform,r.f.compat].join(' ')).includes(t)))
      .sort((a,b)=>(sel.has(b.k)-sel.has(a.k))||groupName(a.f).localeCompare(groupName(b.f),'es')).slice(0,80);
    return rows.map(r=>{const img=(r.v.find(o=>(o.images||[])[0])||{}).images;const st=vaSt(r.v);
      return `<label class="${sel.has(r.k)?'on':''}"><input type="checkbox" data-va="${base?'r':'a'}" value="${esc(r.k)}" ${sel.has(r.k)?'checked':''}>${img&&img[0]?`<img src="${esc(img[0])}" alt="">`:'<span class="ph"></span>'}<span class="t"><b>${esc(groupName(r.f))}</b><small>${esc(catOf(r.f))}${base?' · modelo: '+esc(vaToken(r.f)):(r.f.compat?' · ahora: '+esc(splitList(r.f.compat).join(', ')):'')}${st?' · '+st:''}</small></span></label>`;}).join('')||'<span class="hint">Nada con esas palabras.</span>';}
  function vaDraw(){$('#vaAccList').innerHTML=vaList(false,$('#vaAccQ').value,vaAcc);$('#vaRepList').innerHTML=vaList(true,$('#vaRepQ').value,vaRep);
    const n=vaAcc.size,m=vaRep.size,rm=[...vaPre].filter(k=>!vaAcc.has(k)).length;
    $('#vaGo').disabled=!(m&&(n||rm));$('#vaGo').textContent=!m?'Marca al menos una réplica':`Vincular ${n} ${n===1?'accesorio':'accesorios'} con ${m} ${m===1?'réplica':'réplicas'}${rm?` · quitar ${rm}`:''}`;}
  // Abre la hoja; it = réplica o accesorio desde cuya ficha se abre (o nada)
  function openVincAcc(it){vaAcc=new Set();vaRep=new Set();vaPre=new Set();vaFrom=it||null;
    if(it){const k=key(groupName(it));if(isBase(it)){vaRep.add(k);accessoriesFor(it).forEach(a=>{const ak=key(groupName(a));vaAcc.add(ak);vaPre.add(ak);});}else vaAcc.add(k);}
    $('#vaAccQ').value='';$('#vaRepQ').value='';vaDraw();$('#vaBg').hidden=$('#vaSheet').hidden=false;navEnsure&&navEnsure();}
  function closeVincAcc(){$('#vaBg').hidden=$('#vaSheet').hidden=true;}
  async function vaSave(){const reps=vaGroups(true).filter(r=>vaRep.has(r.k));const toks=[...new Set(reps.map(r=>vaToken(r.f)).filter(Boolean))];let n=0,q=0;
    for(const it of items){if((it.status||'pending')==='discarded'||isBase(it))continue;const k=key(groupName(it));
      if(vaAcc.has(k)){const cur=splitList(it.compat);const add=toks.filter(t=>!cur.some(c=>norm(c)===norm(t)));if(add.length){it.compat=[...cur,...add].join(', ');it.updatedAt=Date.now();await put('items',it);n++;}}
      else if(vaPre.has(k)&&reps.length===1){const cur=splitList(it.compat);const left=cur.filter(c=>!reps.some(r=>fits(c,r.f)));if(left.length!==cur.length){it.compat=left.join(', ');it.updatedAt=Date.now();await put('items',it);q++;}}}
    closeVincAcc();render();setStatus(`Vinculados: ${vaAcc.size} ${vaAcc.size===1?'accesorio':'accesorios'} con ${toks.join(', ')} (${n} ofertas cambiadas${q?`, ${q} desvinculadas`:''}). Lo ves en «Sus accesorios» de cada réplica y en Mis cosas.`);}
  (()=>{if(!$('#vaSheet'))return;
    $('#vaAccQ').addEventListener('input',vaDraw);$('#vaRepQ').addEventListener('input',vaDraw);
    $('#vaSheet').addEventListener('change',e=>{const c=e.target.closest('[data-va]');if(!c)return;const S=c.dataset.va==='r'?vaRep:vaAcc;if(c.checked)S.add(c.value);else S.delete(c.value);vaDraw();});
    $('#vaGo').addEventListener('click',vaSave);$('#vaCancel').addEventListener('click',closeVincAcc);$('#vaBg').addEventListener('click',closeVincAcc);})();
  document.addEventListener('click',e=>{const b=e.target.closest('[data-vincacc]');if(!b)return;e.preventDefault();const it=b.dataset.vincacc?items.find(i=>i.id===b.dataset.vincacc):null;openVincAcc(it);});
  const vincAccBtn=it=>`<button class="btn small" type="button" data-vincacc="${it?esc(it.id):''}">🔗 ${it&&!isBase(it)?'Sirve para…':'Vincular accesorios'}</button>`;
  document.addEventListener('click',e=>{if(!e.target.closest('[data-accjump]'))return;const t=$('#pfAcc');if(t)t.scrollIntoView({behavior:'smooth',block:'start'});});
