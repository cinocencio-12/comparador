// Comparador · 21-precio-manual.js
// «Anotar precio»: para las tiendas que no se dejan leer (o para apuntar un precio visto otro día), se escribe a mano
// el precio o el % de descuento y la fecha. Va al historial como cualquier comprobación, marcado «a mano»,
// y si es el más reciente pasa a ser el precio actual. Así el historial sirve para ver cuándo baja (22-rebajas.js).

  let mpId=null;
  const todayIn=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
  // Fecha del formulario (aaaa-mm-dd) → ISO a mediodía local (así no cambia de día por la zona horaria).
  const dayIso=v=>{const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return '';return new Date(+m[1],+m[2]-1,+m[3],12,0,0).toISOString();};
  // Precio «normal» para aplicar un %: el más alto de los últimos 90 días, o el actual.
  function regularOf(it){const h=histPts(it).filter(x=>x.t>=Date.now()-90*DAYMS);const hi=h.length?Math.max(...h.map(x=>x.p)):0;return Math.max(hi,num(it.price)>0?num(it.price):0);}

  // Calcula lo que se va a guardar con lo escrito: precio directo o «precio normal − %».
  function mpRead(){const it=items.find(i=>i.id===mpId);if(!it)return null;const date=dayIso($('#mpDate').value);
    const pct=parseIn($('#mpPct').value),base=parseIn($('#mpBase').value);let p=parseIn($('#mpPrice').value),how='precio';
    if(!(p>0)&&pct>0&&pct<100&&base>0){p=Math.round(base*(1-pct/100)*100)/100;how='pct';}
    return {it,date,p,pct:how==='pct'?pct:0,base:how==='pct'?base:0,name:$('#mpName')?clean($('#mpName').value):''};}
  function mpPreview(){const r=mpRead();const el=$('#mpPrev');if(!el||!r)return;
    if(!(r.p>0)||!r.date){el.textContent='Escribe el precio, o el % de descuento y el precio normal.';return;}
    const tot=calc({...r.it,price:String(r.p)}).total;const ev=typeof eventsAt==='function'?eventsAt(new Date(r.date).getTime(),r.it):[];
    el.innerHTML=`Quedará: <b>${eur(r.p)}</b>${r.pct?` (−${fmtNum(r.pct,0)} % sobre ${eur(r.base)})`:''}${Math.abs(tot-r.p)>0.005?` · ${eur(tot)} con portes`:''} · ${esc(new Date(r.date).toLocaleDateString('es-ES'))}${ev.length?` · <span class="chip">${esc(ev.join(', '))}</span>`:''}`;}

  function openManual(id){const it=items.find(i=>i.id===id);if(!it)return;mpId=id;
    $('#mpTitle').textContent=`Anotar precio · ${shopOf(it)}`;
    $('#mpBody').innerHTML=`<p class="hint" style="margin:0 0 8px">${esc(fullName(it))}. Para tiendas que no se dejan leer o un precio que viste otro día. Queda en el historial como «a mano».</p><div class="fg">
      ${isUnread(it)?`<div class="f c6"><label for="mpName">Nombre del producto</label><input id="mpName" value="" placeholder="Pistola WE P08 4 pulgadas"></div>`:''}
      <div class="f c3"><label for="mpDate">Fecha</label><input id="mpDate" type="date" value="${todayIn()}" max="${todayIn()}"></div>
      <div class="f c3"><label for="mpPrice">Precio (€)</label><input id="mpPrice" inputmode="decimal" placeholder="129,95"></div>
      <div class="f c3"><label for="mpPct">o descuento (%)</label><input id="mpPct" inputmode="decimal" placeholder="20"></div>
      <div class="f c3"><label for="mpBase">sobre el precio normal (€)</label><input id="mpBase" inputmode="decimal" value="${regularOf(it)>0?esc(numIn(regularOf(it))):''}"></div></div>
      <p class="hint" id="mpPrev" style="margin:10px 0 0"></p>`;
    mpPreview();$('#mpBg').hidden=$('#mpSheet').hidden=false;navEnsure&&navEnsure();setTimeout(()=>{const f=$('#mpName')||$('#mpPrice');if(f)f.focus();},50);}
  function closeManual(){$('#mpBg').hidden=$('#mpSheet').hidden=true;mpId=null;}

  async function saveManual(){const r=mpRead();if(!r)return;if(!r.date){setStatus('Pon la fecha.','err');return;}
    if(!(r.p>0)){setStatus('Escribe el precio, o el % de descuento y el precio normal.','err');return;}
    const it=r.it,t=new Date(r.date).getTime();if(t>Date.now()+DAYMS){setStatus('La fecha no puede ser futura.','err');return;}
    if(r.name&&/^Sin leer/.test(it.product||'')){it.product=r.name;if(!clean(it.group)||/^Sin leer/.test(it.group))it.group=r.name;}
    const last=histPts(it).reduce((m,x)=>Math.max(m,x.t),0);const isNow=t>=last;
    const entry={at:r.date,price:Math.round(calc({...it,price:String(r.p)}).after*100)/100,total:Math.round(calc({...it,price:String(r.p)}).total*100)/100,avail:'',src:'manual'};
    if(r.pct){entry.pct=r.pct;entry.base=r.base;}
    // Mismo día ya anotado a mano: se sustituye (corregir un error sin duplicar).
    it.history=(it.history||[]).filter(h=>!(h.src==='manual'&&String(h.at).slice(0,10)===r.date.slice(0,10)));
    it.history.push(entry);it.history.sort((a,b)=>new Date(a.at)-new Date(b.at));
    if(isNow){it.price=numIn(r.p);it.checkedAt=new Date().toISOString();it.manualAt=r.date;it.incomplete=false;}
    await put('items',it);closeManual();render();
    setStatus(`Anotado: ${eur(r.p)} el ${new Date(r.date).toLocaleDateString('es-ES')}${isNow?' (precio actual)':' (al historial)'}.`);}

  // Quitar un registro anotado a mano desde «Ver registros».
  async function delManual(id,at){const it=items.find(i=>i.id===id);if(!it)return;const n=(it.history||[]).length;
    it.history=(it.history||[]).filter(h=>!(h.src==='manual'&&h.at===at));if(it.history.length===n)return;
    if(it.manualAt===at){const l=histPts(it).pop();if(l)it.price=numIn(l.p);it.manualAt='';}
    await put('items',it);render();setStatus('Registro quitado.');}

  document.addEventListener('click',e=>{const t=e.target;
    const a=t.closest('[data-act=manual]');if(a){openManual(a.dataset.id);return;}
    const d=t.closest('[data-mpdel]');if(d){const [id,...at]=d.dataset.mpdel.split('|');delManual(id,at.join('|'));return;}
    if(t.closest('#mpCancel')||t.id==='mpBg'){closeManual();return;}
    if(t.closest('#mpSave')){saveManual();return;}});
  document.addEventListener('input',e=>{if(e.target.closest&&e.target.closest('#mpBody')){
    if(e.target.id==='mpPrice'&&clean(e.target.value))$('#mpPct').value='';if(e.target.id==='mpPct'&&clean(e.target.value))$('#mpPrice').value='';mpPreview();}});
  document.addEventListener('change',e=>{if(e.target.id==='mpDate')mpPreview();});
