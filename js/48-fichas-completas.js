// Comparador · 48-fichas-completas.js
// «Ficha incompleta»: qué datos imprescindibles (js/47) faltan en cada producto, y la hoja para rellenarlos de uno en uno,
// marcarlos como dato desconocido o ignorar la ficha. Un dato vale si está en la ficha de cualquiera de sus tiendas o lo dice el nombre.
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).
  const UNK='Desconocido',NAP='No aplica';
  const R_IDX=new Map();Object.entries(REQ).forEach(([cs,d])=>cs.split(';').forEach(c=>{const subs=new Map();Object.entries(d).forEach(([ss,t])=>{if(ss!=='*')ss.split(';').forEach(s=>subs.set(norm(s),t));});R_IDX.set(norm(c),{base:d['*']||'',subs});}));
  catInherit(R_IDX);
  const rMemo=new Map();
  // [{alts:[campo…], cond:{label,vals}}]
  function reqFor(cat,sub){const k=norm(cat)+'|'+norm(sub);if(rMemo.has(k))return rMemo.get(k);const d=R_IDX.get(norm(cat));let out=[];
    if(d){let s=d.subs.get(norm(sub))||'';const only=s.startsWith('=');if(only)s=s.slice(1);const fs=detailsFor(cat,sub);
      out=[...(only?'':d.base).split(' · '),...s.split(' · ')].map(clean).filter(Boolean).map(x=>{const m=x.match(/^(.*?) <(.+)=(.+)>$/);const cond=m?{label:m[2].replace(/!$/,''),not:/!$/.test(m[2]),vals:m[3].split('|')}:null;
        const alts=(m?m[1]:x).split(' || ').map(l=>l[0]==='@'?xField(l):fs.find(f=>f.label===l)).filter(Boolean);return alts.length?{alts,cond}:null;}).filter(Boolean);}
    rMemo.set(k,out);return out;}
  const reqKey=f=>f.calc==='blow'?'blowback':f.key;// el blowback vive en su dato de siempre
  // Índice de productos válido solo durante la pintada en curso (para no recorrer toda la lista por cada tarjeta)
  let pMap=null;const prodMap=()=>{if(!pMap){pMap=new Map();items.forEach(i=>{if(i._owner||i.status==='discarded')return;const k=key(groupName(i));if(!pMap.has(k))pMap.set(k,[]);pMap.get(k).push(i);});Promise.resolve().then(()=>{pMap=null;});}return pMap;};
  const prodAll=k=>(prodMap().get(k)||[]).slice();
  function fiSub(v){const f=v.find(i=>clean(i.sub))||v[0];const c=catOf(f);return xSubOf(c,f.sub,xTxt([f.product,f.variant].join(' ')));}
  function fiHas(v,f){const rk=reqKey(f);return v.some(i=>clean((i.specs||{})[rk])||(facetsOf(i).get(f.label)||[]).size||(rk==='bbGrams'&&facetsOf(i).has('Peso de la bola'))||(rk==='bbBio'&&/\bbio|biodegrad/.test(xTxt(i.product))));}
  const fiVals=(v,l)=>{const s=new Set();v.forEach(i=>(facetsOf(i).get(l)||[]).forEach(x=>s.add(x)));return s;};
  // Datos imprescindibles que faltan (v = todas las ofertas del producto; draft = lo que se está rellenando)
  function fiMissing(v,draft){const c=catOf(v[0]),D=draft||{};if(!v.length||!R_IDX.has(norm(c)))return [];
    const w=v.map(i=>draft?{...i,specs:{...(i.specs||{}),...D}}:i);
    return reqFor(c,fiSub(v)).filter(r=>{if(r.cond){const h=fiVals(w,r.cond.label);if(r.cond.vals.some(x=>h.has(x))===r.cond.not)return false;}return !r.alts.some(f=>fiHas(v,f));});}
  const fiSkip=v=>v.some(i=>i.fichaIgn)||v.every(isUnread);
  const fiLbl=r=>r.alts.map(f=>f.label).join(' o ');
  // Productos con la ficha incompleta: pendientes y comprados (no sueños, alternativas ni lo «Sin leer», que ya sale aparte)
  function fiList(){const m=new Map();items.forEach(i=>{const s=i.status||'pending';if(i._owner||(s!=='pending'&&s!=='bought'))return;const k=key(groupName(i));if(!m.has(k))m.set(k,[]);m.get(k).push(i);});
    const out=[];m.forEach((v0,k)=>{const v=prodAll(k);if(fiSkip(v))return;const miss=fiMissing(v);if(miss.length)out.push({k,f:v0.find(o=>!isUnread(o))||v0[0],v,miss});});
    return out.sort((a,b)=>catOf(a.f).localeCompare(catOf(b.f),'es')||a.miss.length-b.miss.length);}
  // ---------- avisos ----------
  const fiTxt=m=>m.slice(0,4).map(fiLbl).join(', ')+(m.length>4?` y ${m.length-4} más`:'');
  function fiBox(all){if(space!=='mine')return '';const v=all.filter(i=>i.status!=='discarded');if(!v.length||v.every(isUnread))return '';const k=key(groupName(v[0]));const miss=fiMissing(v);if(!miss.length)return '';
    if(v.some(i=>i.fichaIgn))return `<p class="hint fiign">Ficha incompleta ignorada. <button type="button" class="linkb" data-fiign="${esc(k)}" data-off="1">Volver a pedir los datos</button></p>`;
    return `<div class="alertbox fibox"><b>📋 Ficha incompleta</b><span>Falta: ${esc(fiTxt(miss))}.</span><div class="pacts"><button class="btn small primary" type="button" data-fi="${esc(k)}">Rellenar ${miss.length===1?'el dato':`los ${miss.length} datos`}</button><button class="btn small" type="button" data-fiign="${esc(k)}">Ignorar</button></div></div>`;}
  const fiChip=v=>{if(space!=='mine'||!v||!v.length)return '';const a=prodAll(key(groupName(v[0])));return !a.length||fiSkip(a)||!fiMissing(a).length?'':'<span class="chip fichip">Ficha incompleta</span>';};
  let fiCat='';
  function fiReview(list){const cs=new Map();list.forEach(r=>cs.set(catOf(r.f),(cs.get(catOf(r.f))||0)+1));if(fiCat&&!cs.has(fiCat))fiCat='';const L=fiCat?list.filter(r=>catOf(r.f)===fiCat):list;
    return `<div class="subchips"><button type="button" data-ficat="" aria-pressed="${!fiCat}">Todas <b>${list.length}</b></button>${[...cs].sort((a,b)=>b[1]-a[1]).map(([c,n])=>`<button type="button" data-ficat="${esc(c)}" aria-pressed="${fiCat===c}">${esc(c)} <b>${n}</b></button>`).join('')}</div>
      <div class="pacts" style="margin:8px 0 12px"><button class="btn primary" type="button" data-fi="">Rellenar de una en una (${L.length})</button></div><div class="rvlist">${L.slice(0,120).map(r=>`<div class="rvrow firow"><span class="rvpic" data-open="${esc(r.k)}" role="link" tabindex="0">${(r.v.find(o=>(o.images||[])[0])||{}).images?imgTag(r.v.find(o=>(o.images||[])[0]).images[0],''):`<span class="ph">${svgI(catIcon(catOf(r.f)))}</span>`}</span><div class="t"><b class="rvname" data-open="${esc(r.k)}" role="link" tabindex="0">${esc(groupName(r.f))}</b><small>${esc(catOf(r.f))}${clean(r.f.sub)?' › '+esc(r.f.sub):''}</small><small class="fim">Falta: ${esc(fiTxt(r.miss))}</small></div><div class="a"><button class="btn small primary" type="button" data-fi="${esc(r.k)}">Rellenar</button><button class="btn small" type="button" data-fiign="${esc(r.k)}">Ignorar</button></div></div>`).join('')}${L.length>120?`<p class="hint">Se ven las 120 primeras de ${L.length}.</p>`:''}</div>`;}
  // ---------- hoja para rellenar ----------
  let fiQ=[],fiK='',fiD={},fiOne=false,fiShow=[];
  const fiOpts=f=>f.bool?SN:f.calc==='blow'?['Sí','No']:f.opts?f.opts.map(o=>o.o):f.calc==='magprop'?['Gas','CO₂','Muelle (sin gas)','Eléctrico']:((SPECS.find(s=>s[0]===f.key)||[])[3]||null);
  function fiDraw(){const v=prodAll(fiK);if(!v.length){fiNext();return;}const f=v.find(o=>!isUnread(o))||v[0];
    // lo que falta con lo ya elegido (aparecen los que dependen: batería si es eléctrica…) + lo elegido, para poder cambiarlo
    const need=fiMissing(v,fiD);fiShow=need;const u=safeUrl((v.find(o=>safeUrl(o.url))||{}).url);const img=(v.find(o=>(o.images||[])[0])||{}).images;
    const fld=x=>{const k=reqKey(x),cur=fiD[k]||'',ops=fiOpts(x);const b=(o,c)=>`<button type="button" class="${c||''}" data-fiv="${esc(o)}" data-fik="${esc(k)}" aria-pressed="${x.multi&&!c?splitList(cur.replace(/, /g,',')).includes(o)||cur===o:cur===o}">${esc(o)}</button>`;
      return `<div class="fifld"><h4>${esc(x.calc==='blow'?'¿Tiene blowback?':x.label)}${x.unit?` <small>(${esc(x.unit)})</small>`:''}${x.multi?' <small>(puedes marcar varios)</small>':''}</h4>${ops?`<div class="fvals">${ops.map(o=>b(o)).join('')}`:`<input data-fin="${esc(k)}" value="${esc(cur===UNK||cur===NAP?'':cur)}" ${x.num?'inputmode="decimal"':''} placeholder="${esc(x.unit?'Número en '+x.unit:(SPECS.find(s=>s[0]===k)||[])[2]||'')}" aria-label="${esc(x.label)}"><div class="fvals">`}${b(UNK,'unk')}${b(NAP,'unk')}</div></div>`;};
    $('#fiBody').innerHTML=`<div class="mc-it">${img&&img[0]?imgTag(img[0],''):`<span>📋</span>`}<div><b>${esc(groupName(f))}</b><small>${esc(catOf(f))}${clean(f.sub)?' › '+esc(f.sub):''}${fiQ.length?` · quedan ${fiQ.length} más`:''}</small></div></div>
      <div class="pacts" style="margin:10px 0 4px">${u?`<a class="btn small" href="${esc(u)}" target="_blank" rel="noopener">Mirarlo en la tienda ↗</a>`:''}${u&&cfg.key?'<button class="btn small" type="button" id="fiRead">Leer la web y rellenar</button>':''}</div>
      ${need.map(r=>r.alts.length>1?`<div class="fialt"><p class="hint">Vale con uno de estos:</p>${r.alts.map(fld).join('')}</div>`:fld(r.alts[0])).join('')}`;
    const left=need.filter(r=>!r.alts.some(x=>clean(fiD[reqKey(x)])));$('#fiUnk').hidden=!left.length;$('#fiUnk').textContent=left.length===1?'El que falta, desconocido':`Los ${left.length} que faltan, desconocidos`;
    const n=Object.values(fiD).filter(clean).length;$('#fiGo').disabled=!n;$('#fiGo').textContent=fiQ.length?'Guardar y siguiente':'Guardar';$('#fiSkip').textContent=fiQ.length?'Saltar':'Cerrar';}
  function openFicha(k,queue){fiK=k;fiQ=queue||[];fiD={};fiDraw();if(!fiK)return;$('#fiBg').hidden=$('#fiSheet').hidden=false;$('#fiSheet').scrollTop=0;setTimeout(navEnsure,0);}
  function closeFicha(){$('#fiBg').hidden=$('#fiSheet').hidden=true;fiK='';fiQ=[];render();}
  function fiNext(){while(fiQ.length){const k=fiQ.shift();const v=prodAll(k);if(v.length&&!fiSkip(v)&&fiMissing(v).length){fiK=k;fiD={};fiDraw();$('#fiSheet').scrollTop=0;return;}}closeFicha();}
  // Se guarda en todas sus tiendas, sin pisar lo que ya tuviera cada una
  async function fiSave(k,d){const add={};Object.entries(d).forEach(([a,b])=>{if(clean(b))add[a]=clean(b);});if(!Object.keys(add).length)return 0;let n=0;
    for(const i of prodAll(k)){const sp={...(i.specs||{})};let ch=false;Object.entries(add).forEach(([a,b])=>{if(!clean(sp[a])){sp[a]=b;ch=true;}});if(ch){i.specs=cleanSpecs(sp);i.updatedAt=Date.now();await put('items',i);n++;}}return n;}
  async function fiIgnore(k,off){for(const i of prodAll(k)){if(off)delete i.fichaIgn;else i.fichaIgn='1';i.updatedAt=Date.now();await put('items',i);}}
  $('#fiSheet').addEventListener('click',async e=>{const b=e.target.closest('[data-fiv]');
    if(b){const k=b.dataset.fik,o=b.dataset.fiv;const f=fiShow.flatMap(r=>r.alts).find(x=>reqKey(x)===k);const cur=fiD[k]||'';
      if(f&&f.multi&&o!==UNK&&o!==NAP){const ops=fiOpts(f)||[];const s=new Set(ops.filter(x=>splitList(cur.replace(/, /g,',')).includes(x)||cur===x));if(s.has(o))s.delete(o);else s.add(o);fiD[k]=[...s].join(', ');}else fiD[k]=cur===o?'':o;
      const y=$('#fiSheet').scrollTop;fiDraw();$('#fiSheet').scrollTop=y;return;}
    if(e.target.closest('#fiSkip')){if(fiQ.length)fiNext();else closeFicha();return;}
    if(e.target.closest('#fiIgn')){const k=fiK;await fiIgnore(k);setStatus('Ficha ignorada: no volverá a salir como incompleta. Se puede deshacer en su ficha.');fiNext();return;}
    if(e.target.closest('#fiUnk')){fiMissing(prodAll(fiK),fiD).forEach(r=>{if(!r.alts.some(x=>clean(fiD[reqKey(x)])))fiD[reqKey(r.alts[0])]=UNK;});await fiSave(fiK,fiD);fiNext();return;}
    if(e.target.closest('#fiGo')){const k=fiK,left=fiMissing(prodAll(k),fiD).filter(r=>!r.alts.some(x=>clean(fiD[reqKey(x)]))).length;await fiSave(k,fiD);setStatus(left?`Guardado. A esa ficha aún le ${left===1?'falta 1 dato':`faltan ${left} datos`}.`:'Ficha completa ✓');fiNext();return;}
    const rd=e.target.closest('#fiRead');if(rd){const k=fiK,it=prodAll(k).find(o=>safeUrl(o.url));rd.disabled=true;rd.textContent='Leyendo la web…';
      try{const p=(await askClaude({url:safeUrl(it.url)}))[0]||{};const sp=cleanSpecs({...(p.specs||{}),...xFromDetails({...p,category:catOf(it),sub:fiSub(prodAll(k))})});
        const ks=new Set(reqFor(catOf(it),fiSub(prodAll(k))).flatMap(r=>r.alts.map(reqKey)));let n=0;Object.entries(sp).forEach(([a,b])=>{if(!clean(fiD[a])&&!prodAll(k).some(o=>clean((o.specs||{})[a]))){fiD[a]=b;if(ks.has(a))n++;}});
        if(fiK===k){fiDraw();setStatus(n?`La web da ${n} ${n===1?'dato':'datos'} de los que faltaban. Revísalos y pulsa Guardar.`:'La web no dice ninguno de los datos que faltan.',n?'':'err');}}
      catch(err){setStatus('No se ha podido leer la web: '+(err.message||err),'err');if(fiK===k)fiDraw();}}});
  $('#fiSheet').addEventListener('input',e=>{const t=e.target.closest('[data-fin]');if(!t)return;fiD[t.dataset.fin]=clean(t.value);const n=Object.values(fiD).filter(clean).length;$('#fiGo').disabled=!n;t.parentElement.querySelectorAll('[data-fiv]').forEach(b=>b.setAttribute('aria-pressed','false'));});
  $('#fiSheet').addEventListener('change',e=>{if(e.target.closest('[data-fin]')){const y=$('#fiSheet').scrollTop;setTimeout(()=>{if(fiK){fiDraw();$('#fiSheet').scrollTop=y;}},150);}});
  $('#fiBg').addEventListener('click',closeFicha);
  document.addEventListener('click',async e=>{const c=e.target.closest('[data-ficat]');if(c){fiCat=c.dataset.ficat;render();return;}
    const g=e.target.closest('[data-fiign]');if(g){await fiIgnore(g.dataset.fiign,!!g.dataset.off);render();setStatus(g.dataset.off?'Vuelve a pedirse lo que falta.':'Ficha ignorada: no volverá a salir como incompleta. Se puede deshacer en su ficha.');return;}
    const b=e.target.closest('[data-fi]');if(!b)return;if(b.dataset.fi){openFicha(b.dataset.fi);return;}const q=fiList().filter(r=>!fiCat||catOf(r.f)===fiCat).map(r=>r.k);if(q.length)openFicha(q[0],q.slice(1));});
  // Detalles de la ficha: lo que solo dice el nombre también se ve, avisando de dónde sale
  function xNameRows(offers){const c=catOf(offers[0]);if(!X_IDX.has(norm(c)))return [];const out=[];detailsFor(c,fiSub(offers)).forEach(f=>{const rk=reqKey(f);if(offers.some(i=>clean((i.specs||{})[rk])))return;const s=fiVals(offers,f.label);if(s.size&&!(f.calc==='prop'&&offers.some(i=>clean((i.specs||{}).system))))out.push([f.label,[...s].join(', ')+' (por el nombre)']);});return out;}
