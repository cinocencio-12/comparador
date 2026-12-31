// Comparador · 42-mis-categorias.js
// Categorías propias, aparte de las generales, y hoja «¿En qué categoría va?» al guardar algo que no se reconoce.
// Generales = las de fábrica (TAXONOMY) y las que ya se usaban. Propias = las que crea cada persona: van en su sección «⭐ Propias».
// Se guardan en localStorage 'myCats' {clave:{name,at,del}} y, con sesión, en users/{uid}/private/cats: son de cada cuenta, nadie más las recibe.
  const OWN_SEC='⭐ Propias';
  let myCats={};try{myCats=JSON.parse(localStorage.getItem('myCats')||'{}')||{};}catch(e){myCats={};}
  let mcUnsub=null;
  const ownCats=()=>Object.values(myCats).filter(c=>c&&!c.del&&clean(c.name)).map(c=>clean(c.name)).sort((a,b)=>a.localeCompare(b,'es'));
  const isOwnCat=c=>{const r=myCats[norm(c)];return !!r&&!r.del;};
  const genCats=()=>{const m=new Map();[...Object.keys(TAXONOMY),...allCats().map(c=>c[0])].forEach(c=>{const k=norm(c);if(c!==NOCAT&&!GENERIC.test(c)&&!isOwnCat(c)&&!m.has(k))m.set(k,c);});return [...m.values()].sort((a,b)=>a.localeCompare(b,'es'));};
  // Nombre tal como ya existe (sin mirar mayúsculas ni tildes), o '' si no se conoce.
  function catKnown(c){const k=norm(c);if(!k||k===norm(NOCAT)||GENERIC.test(clean(c)))return '';return ownCats().find(x=>norm(x)===k)||genCats().find(x=>norm(x)===k)||'';}
  function mcSaveLocal(){secCache=null;try{localStorage.setItem('myCats',JSON.stringify(myCats));}catch(e){}}
  const mcDoc=()=>{try{return fs&&me?fs.doc(`users/${me.uid}/private/cats`):null;}catch(e){return null;}};
  function mcPut(name,del){const k=norm(name);if(!k)return;myCats[k]={name:clean(name),at:Math.max(Date.now(),((myCats[k]||{}).at||0)+1),del:!!del};mcSaveLocal();
    const d=mcDoc();if(d)Promise.resolve(d.set({c:{[k]:myCats[k]}},{merge:true})).catch(e=>console.warn('categorías',e));}
  function mcMerge(rem){let ch=false;for(const [k,r] of Object.entries(rem||{}))if(r&&norm(r.name)===k&&(!myCats[k]||(r.at||0)>(myCats[k].at||0))){myCats[k]=r;ch=true;}if(ch)mcSaveLocal();return ch;}
  async function mcCloudSync(){const d=mcDoc();if(!d)return;try{const s=await d.get(),rem=(s.exists&&(s.data()||{}).c)||{};mcMerge(rem);const up={};for(const [k,r] of Object.entries(myCats))if(!rem[k]||(r.at||0)>(rem[k].at||0))up[k]=r;
      if(Object.keys(up).length)await d.set({c:up},{merge:true});if(mcUnsub)mcUnsub();mcUnsub=d.onSnapshot(x=>{if(mcMerge((x.exists&&(x.data()||{}).c)||{}))render();},()=>{});render();}catch(e){console.warn('categorías',e);}}
  function mcForget(){if(mcUnsub){try{mcUnsub();}catch(e){}mcUnsub=null;}myCats={};mcQ.length=0;mcSaveLocal();}
  // Escrita a mano y desconocida: se apunta como propia. Devuelve el nombre bueno.
  function catEnsure(c){c=clean(c).slice(0,40);if(!c||GENERIC.test(c)||norm(c)===norm(NOCAT))return norm(c)===norm(NOCAT)?'':c;const k=catKnown(c);if(k)return k;mcPut(c);return c;}
  // Lo leído por Claude: solo vale una categoría que ya exista; si propone otra, queda como idea y se pregunta.
  function catFromRead(d){const c=clean(d.category),k=catKnown(c);const txt=[d.product,d.brand].join(' ');if((ASTRO_OLD.test(c)||ASTRO_OPT.test(c)&&ASTRO_WORD.test(txt))&&astroFor(d.product)){const f=astroFor(d.product);d.category=f.c;d.sub=f.s;return d;}if(k){d.category=k;return d;}d.catIdea=GENERIC.test(c)?'':c.slice(0,40);d.category='';return d;}

  // ---------- hoja «¿En qué categoría va?» ----------
  // mcCur = {id} (un artículo) o {field:true} (campo del formulario). mcQ = los que esperan turno al compartir varios.
  const mcQ=[];let mcCur=null;
  const mcNeeds=it=>!!it&&(it.status||'pending')==='pending'&&!catKnown(it.category)&&!/^Sin leer · \d/.test(it.product||'');
  const mcGroup=it=>items.filter(i=>i.status!=='discarded'&&key(groupName(i))===key(groupName(it)));
  // Tras guardar: si otra tienda del mismo producto ya tiene categoría, se copia; si no, se pregunta.
  async function askCats(list){for(const it of list){if(!items.includes(it)||!mcNeeds(it))continue;const o=mcGroup(it).find(i=>i!==it&&catKnown(i.category));
      if(o){it.category=o.category;if(!clean(it.sub))it.sub=o.sub||'';delete it.catIdea;await put('items',it);render();continue;}if(!mcQ.includes(it.id))mcQ.push(it.id);}
    mcNext();}
  function mcNext(){if(mcCur)return;while(mcQ.length){const id=mcQ.shift(),it=items.find(i=>i.id===id);if(mcNeeds(it)){openCatAsk({id});return;}}}
  function openCatAsk(c){mcCur={...c,manage:false,sub:''};mcDraw();$('#mcBg').hidden=$('#mcSheet').hidden=false;$('#mcSheet').scrollTop=0;setTimeout(navEnsure,0);}
  function closeCatAsk(){$('#mcBg').hidden=$('#mcSheet').hidden=true;mcCur=null;setTimeout(mcNext,250);}
  // Hasta 3 generales o propias de artículos con nombre parecido.
  function mcGuess(it){const T=x=>new Set(norm([x.product,x.brand].join(' ')).split(/[^a-z0-9]+/).filter(w=>w.length>3&&!/^\d+$/.test(w)));const A=T(it),S=new Map();if(!A.size)return [];
    items.forEach(i=>{const c=catKnown(i.category);if(i===it||!c)return;let n=0;T(i).forEach(w=>{if(A.has(w))n++;});if(n)S.set(c,Math.max(S.get(c)||0,n));});
    return [...S.entries()].sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);}
  const mcChip=(c,cls)=>`<button type="button" class="mc-chip${cls||''}" data-mccat="${esc(c)}" style="${hueOf(c)}"><span class="ic">${svgI(catIcon(c))}</span>${esc(c)}</button>`;
  function mcDraw(){const c=mcCur;if(!c)return;const it=c.id?items.find(i=>i.id===c.id):{product:F('fProduct').value,brand:F('fBrand').value};if(!it){closeCatAsk();return;}
    if(c.sub){const subs=[...new Set([...subsFor(c.sub),...subsUsed(c.sub)])];$('#mcTitle').textContent=`${c.sub}: ¿qué tipo?`;
      $('#mcBody').innerHTML=`<p class="hint">Ya está en «${esc(c.sub)}». Si quieres, afina con una subcategoría.</p><div class="mc-chips">${subs.map(s=>`<button type="button" class="mc-chip" data-mcsub="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;$('#mcLater').textContent='Así está bien';return;}
    const own=ownCats(),idea=clean(it.catIdea),g=mcGuess(it),p=it.id?csPic(it):'';
    $('#mcTitle').textContent='¿En qué categoría va?';$('#mcLater').textContent=c.id?'Luego':'Cerrar';
    $('#mcBody').innerHTML=`${c.id?`<div class="mc-it">${p?`<img src="${esc(p)}" alt="" referrerpolicy="no-referrer">`:'<span>📦</span>'}<div><b>${esc(fullName(it))}</b><small>${esc(shopOf(it))}${mcQ.length?` · quedan ${mcQ.length} más`:''}</small></div></div>`:''}
      ${g.length?`<h3>Se parece a lo que tienes en</h3><div class="mc-chips">${g.map(x=>mcChip(x,' hot')).join('')}</div>`:''}
      <h3>⭐ Mis categorías propias${own.length?`<button type="button" class="mc-man" data-mcman>${c.manage?'Listo':'Gestionar'}</button>`:''}</h3>
      ${own.length?(c.manage?own.map(x=>{const n=items.filter(i=>norm(i.category)===norm(x)).length;return `<div class="mc-row"><b>${esc(x)}</b><small>${n} ${n===1?'artículo':'artículos'}</small><button type="button" class="btn small" data-mcren="${esc(x)}">Cambiar nombre</button><button type="button" class="btn small danger" data-mcdel="${esc(x)}">Borrar</button></div>`;}).join(''):`<div class="mc-chips">${own.map(x=>mcChip(x)).join('')}</div>`):'<p class="hint">Aún no tienes. Van aparte de las generales y solo están en tu cuenta.</p>'}
      <form class="mc-new" id="mcNew"><input id="mcName" maxlength="40" autocomplete="off" placeholder="Nueva categoría propia" aria-label="Nueva categoría propia" value="${esc(idea)}"><button class="btn primary" type="submit">Crear</button></form>
      <h3>Generales</h3><input class="mc-find" id="mcFind" type="search" autocomplete="off" placeholder="Buscar: camiseta, walkie, telescopio…" aria-label="Buscar categoría"><div id="mcGen">${mcGen('')}</div>`;}
  // Generales por departamentos; al escribir, también busca en las subcategorías («camiseta» → Ropa › Camisetas).
  // Otras palabras con las que se busca lo mismo.
  const CAT_ALIAS=[['Telescopios','astronomia planetas celestron'],['Astrofotografía','zwo astronomia'],['Accesorios de telescopio','astronomia'],['Coleccionismo','coleccion coleccionista moneda sello euros'],['Modelismo y radiocontrol','rc avion avioneta teledirigido maqueta hobby'],['Radio','radioaficion baofeng'],['Imagen y sonido','tele tv altavoz'],['Informática','ordenador pc portatil'],
    ['Fitness y running','gimnasio gym correr'],['Ciclismo','bici'],['Baile y danza','bailar zumba'],['Deportes','voley volley ping pong karate futbol'],['Domótica','smart home casa inteligente zigbee tuya shelly sonoff'],['Herramientas y bricolaje','taladro'],['Cocina','chef cocinero menaje'],['Vinos','bebidas alcohol bodega'],['Whisky','bebidas alcohol whiskey'],['Ron','bebidas alcohol'],['Ginebra','bebidas alcohol gin'],['Vodka','bebidas alcohol'],['Tequila y mezcal','bebidas alcohol'],['Brandy, coñac y armañac','bebidas alcohol cognac'],['Licores, vermut y aperitivos','bebidas alcohol'],['Cerveza artesana','bebidas alcohol'],['Perros','mascotas animales'],['Gatos','mascotas animales'],['Aves','mascotas animales pajaros loros'],['Peces y acuarios','mascotas animales'],['Roedores, conejos y hurones','mascotas animales hamster cobaya'],['Reptiles y exóticas','mascotas animales tortuga'],['Maletas','viaje equipaje'],['Maquillaje','pintalabios colorete rimel'],['Cuidado masculino','barba afeitar hombre'],['Perfumes','perfumeria colonia fragancia'],['Cosmética y cremas','perfumeria belleza facial'],['Belleza','peluqueria'],['Prismáticos y monoculares','binoculares'],['Observación solar','eclipse sol'],['Electroestimulación (Compex)','electroestimulador'],['Labores y costura','tejer croche crochet coser merceria'],['Manualidades','fofucha hammer beads'],['Arte','pintura pintar cuadro dibujar'],['Nutrición deportiva','suplementos dietetica fitness'],['Ferretería','tornilleria'],['Montaña y senderismo','montañismo trekking bushcraft'],['Camping y acampada','campero'],['PlayStation','sony ps5 ps4'],['Xbox','microsoft'],['PC gaming','steam ordenador'],['Plantas y flores','floristeria'],['Slot (Scalextric)','escalextric scalectrix superslot ninco carrera scx slot hobby hobbies'],['Maquetas','modelismo tamiya revell gundam diorama hobby hobbies'],['Miniaturas a escala','burago modelismo hobby hobbies'],['Pinturas y herramientas de modelismo','vallejo aerografo maqueta hobby hobbies'],['Trenes y maquetas ferroviarias','modelismo marklin renfe hobby hobbies'],['Coches','auto automovil vehiculo motor'],['Motos','motocicleta motor campo enduro cross trial chopper custom naked sport scooter vespa'],['Equipación de moto','motorista casco motero'],['Accesorios de moto','motorista motero topcase'],['Recambios de moto','motero taller'],['Quads y buggies','quad atv utv motor campo'],['Calzado','zapatos botas zapatillas manoletinas'],['Complementos','joyas joyeria bisuteria'],['Juegos','ajedrez'],['Chorradas','friki capricho broma'],['Bodas y celebraciones','novia novio matrimonio casamiento'],['Bebés','recien nacido embarazo'],['Electricidad','electrico electricista enchufe'],['Química y laboratorio','quimico producto acido'],['Náutica y kayak','barco piragua canoa'],['Pegatinas y vinilos','adhesivo sticker calcomania'],['Regalos personalizados','personalizado grabado']];
  function mcGen(q){const gen=genCats(),n=norm(q).replace(/(es|s)$/,'');
    if(n){const own=ownCats().filter(c=>norm(c).includes(n)),hit=gen.filter(c=>norm(c).includes(n)||(n.length>1&&CAT_ALIAS.some(([a,w])=>a===c&&w.split(' ').some(x=>x.startsWith(n))))),subs=gen.flatMap(c=>subsFor(c).filter(s=>norm(s).includes(n)).map(s=>[c,s])).slice(0,24);
      return own.length+hit.length+subs.length?`<div class="mc-chips">${[...own,...hit].map(x=>mcChip(x,' hot')).join('')}${subs.map(([c,s])=>`<button type="button" class="mc-chip" data-mcboth="${esc(c)}|${esc(s)}" style="${hueOf(c)}"><span class="ic">${svgI(catIcon(c))}</span>${esc(c)} › ${esc(s)}</button>`).join('')}</div>`:'<p class="hint">Ninguna. Puedes crearla arriba como propia.</p>';}
    const D=DEPTS.map(([e,t,l])=>[e,t,l.filter(c=>gen.includes(c))]),rest=gen.filter(c=>!DEPT_OF.has(c)),air=D.find(d=>d[1]==='Airsoft');air[2].push(...rest.filter(c=>secOf(c)==='Airsoft'));const otras=rest.filter(c=>secOf(c)!=='Airsoft');if(otras.length)D.push(['📦','Otras que ya usabas',otras]);
    return D.filter(d=>d[2].length).map(([e,t,l])=>`<h4>${e} ${esc(t)}</h4><div class="mc-chips">${l.map(x=>mcChip(x)).join('')}</div>`).join('');}
  // Pone la categoría en todas las ofertas del producto (o en el campo del formulario).
  async function mcSet(cat,sub){const c=mcCur;if(!c)return;if(!c.id){F('fCategory').value=cat;F('fCategory').dispatchEvent(new Event('input',{bubbles:true}));if(sub!=null)F('fSub').value=sub;return;}
    const it=items.find(i=>i.id===c.id);if(!it)return;for(const o of new Set([it,...mcGroup(it).filter(i=>!catKnown(i.category)||norm(i.category)===norm(cat))])){if(norm(o.category)!==norm(cat)){o.category=cat;if(sub==null&&!subsFor(cat).some(s=>norm(s)===norm(o.sub)))o.sub='';}if(sub!=null)o.sub=sub;delete o.catIdea;await put('items',o);}render();}
  async function mcChoose(cat){await mcSet(cat);if(!mcCur)return;if(subsFor(cat).length){mcCur.sub=cat;mcDraw();$('#mcSheet').scrollTop=0;return;}closeCatAsk();setStatus(`Categoría: ${cat}.`);}
  async function mcRename(a,b){b=clean(b).slice(0,40);if(!b||b===a)return;if(norm(b)!==norm(a)&&catKnown(b)){setStatus(`«${catKnown(b)}» ya existe.`,'err');return;}
    if(norm(a)!==norm(b))mcPut(a,true);mcPut(b);for(const i of items.filter(i=>norm(i.category)===norm(a))){i.category=b;await put('items',i);}if(catSec[a]&&a!==b)setSec(b,catSec[a].sec);render();mcDraw();setStatus(`«${a}» se llama ahora «${b}».`);}
  $('#mcLater').addEventListener('click',closeCatAsk);$('#mcBg').addEventListener('click',closeCatAsk);
  $('#catPickBtn').addEventListener('click',()=>openCatAsk({field:true}));
  document.addEventListener('input',e=>{if(e.target.id==='mcFind')$('#mcGen').innerHTML=mcGen(e.target.value);});
  document.addEventListener('submit',async e=>{if(e.target.id!=='mcNew')return;e.preventDefault();const v=clean($('#mcName').value);if(!v){$('#mcName').focus();return;}if(GENERIC.test(v)||norm(v)===norm(NOCAT)){setStatus('Ponle un nombre más concreto.','err');return;}const n=catEnsure(v);await mcChoose(n);});
  document.addEventListener('click',async e=>{const t=e.target;if(!t.closest)return;let x;
    if(x=t.closest('[data-askcat]')){openCatAsk({id:x.dataset.askcat});return;}
    if(x=t.closest('[data-mcown]')){const c=x.dataset.mcown,own=isOwnCat(c);mcPut(c,own);if(catSec[c]&&!own)setSec(c,OWN_SEC);if(catSec[c]&&own&&catSec[c].sec===OWN_SEC)setSec(c,secAuto(c));$('#ccPick').hidden=true;render();setStatus(own?`«${c}» vuelve a las generales.`:`«${c}» es ahora una categoría propia.`);return;}
    if(!mcCur)return;
    if(x=t.closest('[data-mcboth]')){const [c,s]=x.dataset.mcboth.split('|');await mcSet(c,s);closeCatAsk();setStatus(`Categoría: ${c} › ${s}.`);return;}
    if(x=t.closest('[data-mccat]')){await mcChoose(x.dataset.mccat);return;}
    if(x=t.closest('[data-mcsub]')){const c=mcCur.sub,s=x.dataset.mcsub;await mcSet(c,s);closeCatAsk();setStatus(`Categoría: ${c} › ${s}.`);return;}
    if(t.closest('[data-mcman]')){mcCur.manage=!mcCur.manage;mcDraw();return;}
    if(x=t.closest('[data-mcren]')){const a=x.dataset.mcren,b=prompt(`Nuevo nombre para «${a}»:`,a);if(b)await mcRename(a,b);return;}
    if(x=t.closest('[data-mcdel]')){const a=x.dataset.mcdel,l=items.filter(i=>norm(i.category)===norm(a));if(!x.classList.contains('armed')){x.classList.add('armed');x.textContent=l.length?`¿Borrar? ${l.length} sin categoría`:'¿Borrar?';setTimeout(()=>{x.classList.remove('armed');x.textContent='Borrar';},4000);return;}
      mcPut(a,true);for(const i of l){i.category='';await put('items',i);}render();mcDraw();setStatus(`Categoría «${a}» borrada.${l.length?` Sus ${l.length} artículos siguen en tu lista, sin categoría.`:''}`);}});
  const mcOwnBtn=c=>c===NOCAT||Object.keys(TAXONOMY).some(k=>norm(k)===norm(c))?'':`<button type="button" class="btn small" data-mcown="${esc(c)}" style="margin-bottom:8px">${isOwnCat(c)?'Pasar a las generales':'⭐ Pasar a mis propias'}</button>`;
