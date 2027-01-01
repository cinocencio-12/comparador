// Comparador · 40-cestas.js
// Cestas de la compra: agrupar cosas pendientes por meses o en cestas sueltas, solas o compartidas (41-cestas-compartidas.js), con el total real por tienda.
// Una cesta = {id,name,month:'2027-01'|'',lines:[{i:id de la oferta,q}],at,del}. Se guarda en localStorage 'baskets' y, con sesión, en
// users/{uid}/private/baskets (solo la ve su dueño: el perfil lo leen las personas con las que compartes y aquí puede haber regalos).
// Los portes se cuentan UNA vez por tienda; lo comprado se tacha y sale del total. No cambia el estado de ningún artículo.
  const CS_MAX=300;// tope de seguridad: todas van en un solo documento de la nube (máx. 1 MB)
  const CS_M=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const CS_E=['❄️','💜','🌱','🌧️','🌸','☀️','🏖️','🌊','🍂','🎃','🍁','🎄'];
  let baskets={};try{baskets=JSON.parse(localStorage.getItem('baskets')||'{}')||{};}catch(e){baskets={};}
  let csCur=null,csShopF='',csAdd=null,csEdit=false,csUnsub=null;
  const csOk=m=>/^\d{4}-(0[1-9]|1[0-2])$/.test(m||'')?m:'';
  const csMonthTxt=m=>csOk(m)?`${CS_M[+m.slice(5)-1]} ${m.slice(0,4)}`:'Sin mes';
  const csNow=()=>dayStr(Date.now()).slice(0,7);
  const csPlus=(m,n)=>{const t=+m.slice(0,4)*12+ +m.slice(5)-1+n;return `${Math.floor(t/12)}-${String(t%12+1).padStart(2,'0')}`;};
  const csList=()=>[...Object.values(baskets).filter(b=>b&&!b.del&&b.id&&!b.guest),...csGuests()];
  const csGet=id=>csList().find(b=>b.id===id)||null;
  const csIn=m=>csList().filter(b=>csOk(b.month)===m);
  const csHue=b=>csOk(b.month)?[210,265,130,190,320,38,18,195,28,280,350,150][+b.month.slice(5)-1]:255;
  const csEmo=b=>csOk(b.month)?CS_E[+b.month.slice(5)-1]:'🧺';
  // Este mes y los dos siguientes siempre, y los demás con cestas, por orden, luego las sueltas y al final los meses pasados (el más reciente primero).
  function csMonths(){const now=csNow();const ms=[...new Set(csList().map(b=>csOk(b.month)))];const f=ms.filter(m=>m&&m>=now).sort(),p=ms.filter(m=>m&&m<now).sort().reverse();for(let i=0;i<3;i++){const m=csPlus(now,i);if(!f.includes(m))f.push(m);}return {next:f.sort(),past:p};}

  function csSaveLocal(){try{localStorage.setItem('baskets',JSON.stringify(baskets));}catch(e){setStatus('No queda sitio en el móvil para guardar la cesta.','err');}}
  const csDoc=()=>{try{return fs&&me?fs.doc(`users/${me.uid}/private/baskets`):null;}catch(e){return null;}};
  function csPut(b){if(b.guest&&!b.del)csJoin(b);b.at=Math.max(Date.now(),(b.at||0)+1);baskets[b.id]=b;csSaveLocal();const d=csDoc();
    if(d)Promise.resolve(d.set({b:{[b.id]:JSON.parse(JSON.stringify(b))}},{merge:true})).catch(e=>{console.warn('cestas',e);setStatus('Cesta guardada en este aparato, pero no en tu cuenta. Se reintentará al abrir la app.','err');});
    csPubSoon(300);}
  function csMerge(remote){let ch=false;for(const [k,r] of Object.entries(remote||{})){if(!r||r.id!==k)continue;if(!baskets[k]||(r.at||0)>(baskets[k].at||0)){baskets[k]=r;ch=true;}}if(ch)csSaveLocal();return ch;}
  // Al entrar: mezcla (gana lo más reciente de cada cesta), sube lo que solo estaba aquí y escucha los cambios de tus otros aparatos.
  async function csCloudSync(){const d=csDoc();if(!d)return;
    for(const i of items.filter(i=>csIsDoc(i.id,i)))await delLocal('items',i.id);items=items.filter(i=>!csIsDoc(i.id,i));// los guardó como artículo una versión antigua
    try{const s=await d.get();const rem=(s.exists&&(s.data()||{}).b)||{};csMerge(rem);
      const up={};for(const [k,b] of Object.entries(baskets))if(!rem[k]||(b.at||0)>(rem[k].at||0))up[k]=b;
      if(Object.keys(up).length)await d.set({b:up},{merge:true});
      if(csUnsub)csUnsub();csUnsub=d.onSnapshot(x=>{if(csMerge((x.exists&&(x.data()||{}).b)||{}))render();},()=>{});csReady=true;csImportSoon();render();
    }catch(e){console.warn('cestas',e);if(csList().length&&/permission/i.test(String(e&&(e.code||e.message)||'')))setStatus('Tus cestas solo están en este aparato: falta publicar en Firebase la regla de users/{uid}/private.','err');}}
  function csForget(){if(csUnsub){try{csUnsub();}catch(e){}csUnsub=null;}baskets={};csCur=null;csShForget();csSaveLocal();}

  // Devuelve la cesta nueva o un texto con el motivo por el que no se puede.
  function csCreate(month,name){month=csOk(month);const l=csIn(month);
    if(csList().length>=CS_MAX)return `Ya tienes ${CS_MAX} cestas: borra alguna antigua.`;
    let nm=clean(name).slice(0,60);if(!nm){const base=month?csMonthTxt(month):'Cesta';let n=month?1:l.length+1;nm=month?base:`${base} ${n}`;while(l.some(b=>b.name===nm))nm=`${base}${month?' ·':''} ${++n}`;}
    const b={id:'cs'+uid(),name:nm,month,lines:[],c:Math.max(Date.now(),...csList().map(x=>(x.c||0)+1))};csPut(b);return b;}

  // El conector mete cosas en una cesta con una línea en las notas del artículo: «Cesta: nombre» o «Cesta: nombre | 2026-12».
  // Con sesión espera a tener las cestas de la nube, para no pisar una que ya exista. El id sale del nombre: dos aparatos a la vez no la duplican.
  const CS_LINE=/^\s*cesta:\s*([^|]{1,60}?)\s*(?:\|\s*(\d{4}-\d{2})?\s*)?$/i;let csImpTimer=0,csImpBusy=false;
  async function csImport(){if(csImpBusy||(csDoc()&&!csReady))return 0;csImpBusy=true;let n=0;try{const todo=new Map(),its=[];
    for(const it of items.filter(i=>!i._owner&&i.status!=='discarded'&&/cesta:/i.test(String(i.notes||'')))){const keep=[];let hit=false;
      for(const l of String(it.notes).split('\n')){const m=l.match(CS_LINE);if(!m){keep.push(l);continue;}hit=true;const k=norm(m[1]);if(!todo.has(k))todo.set(k,{name:m[1],month:csOk(m[2]||''),ids:[]});todo.get(k).ids.push(it.id);}
      if(hit)its.push([it,keep.join('\n').replace(/\n{3,}/g,'\n\n').trim()]);}
    for(const [k,t] of todo){const b=csList().find(x=>!x.guest&&norm(x.name)===k)||{id:'csn'+k.replace(/[^a-z0-9]/g,'').slice(0,40),name:clean(t.name),month:t.month,lines:[],c:Date.now()};if(baskets[b.id]&&baskets[b.id].del){delete b.del;}
      const a=csAddTo(b,t.ids);if(a){csPut(b);n+=a;}}
    for(const [it,nt] of its){it.notes=nt;await put('items',it);}
    }finally{csImpBusy=false;}return n;}
  function csImportSoon(){clearTimeout(csImpTimer);csImpTimer=setTimeout(()=>csImport().then(n=>{if(n)render();}).catch(()=>{}),1300);}

  // ---------- cuentas ----------
  // Si la oferta se fusionó con otra, se sigue a la que quedó.
  function csItem(id){let it=items.find(i=>i.id===id),n=0;while(it&&it.mergedInto&&n++<5){const x=items.find(i=>i.id===it.mergedInto);if(!x)break;it=x;}return it||null;}
  // Líneas propias y, si es compartida, las de los demás (x.ext = quién la puso). x.st = estado; x.got = quién dice que ya lo ha comprado.
  const csLines=b=>[...(b.lines||[]).map(l=>({l,it:csItem(l.i),q:Math.max(1,Math.round(num(l.q))||1),k:csKey(csMyMail(),l.i)})).filter(x=>x.it),...csExtLines(b)].map(x=>{const st=csState(x.it);x.got=csGotBy(b,x.k);x.st=st==='buy'&&x.got?'done':st;return x;});
  // 'buy' por comprar · 'done' comprado (aquí o en otra tienda) · 'off' descartado
  const csState=it=>it.status==='bought'||(it.status==='alt'&&it.altOf)?'done':it.status==='discarded'?'off':'buy';
  function csCalc(b){const L=csLines(b),M=new Map();L.filter(x=>x.st==='buy').forEach(x=>{const k=shopKey(x.it)||'?';if(!M.has(k))M.set(k,{k,name:(shopRecK(k)||{}).name||shopOf(x.it),list:[]});M.get(k).list.push(x);});
    const c=impCfg();const shopsL=[...M.values()].map(s=>{
      const its=s.list.map(x=>x.it),goods=s.list.reduce((a,x)=>a+calc(x.it).after*x.q,0);
      const w=orderShip(s.list.filter(x=>!isPick(x.it)).flatMap(x=>Array(Math.min(x.q,200)).fill(x.it)));
      const ship0=w&&w.price!=null&&!w.sinPeso.length?w.price:Math.max(0,...its.map(shipOf));const free=Math.max(0,...its.map(freeOf));
      const waived=free>0&&goods>=free-0.005,ship=waived?0:ship0,known=waived||ship0>0||its.some(i=>hasShipInfo(i)&&!(num(freeOf(i))>0));
      const out=its.some(outsideEU),fx=its.some(foreignCur);let tax=0;
      if(out&&goods>0)tax=(goods+ship)*c.vat/100+c.fee+(fx?(goods+ship)*c.bank/100:0);
      else tax=s.list.reduce((a,x)=>a+calc(x.it).after*x.q*((vatExclOf(x.it)?c.vat:0)+(foreignCur(x.it)?c.bank:0))/100,0)+(its.some(vatExclOf)?ship*c.vat/100:0);
      return {...s,goods,ship,free,waived,known,out,tax,falta:free>0&&!waived?free-goods:0,total:goods+ship+tax};}).sort((a,z)=>z.total-a.total);
    const S=f=>shopsL.reduce((a,s)=>a+s[f],0);const done=L.filter(x=>x.st==='done');
    return {L,shops:shopsL,done,off:L.filter(x=>x.st==='off'),n:L.length,goods:S('goods'),ship:S('ship'),tax:S('tax'),total:S('total'),pct:L.length?Math.round(done.length/L.length*100):0,sin:shopsL.filter(s=>!s.known).length,sinPrecio:shopsL.reduce((a,s)=>a+s.list.filter(x=>isUnread(x.it)).length,0)};}

  // ---------- vistas ----------
  const csThing=n=>`${n} ${n===1?'cosa':'cosas'}`;
  const csPic=it=>{const im=(it.images||[])[0];try{return im?src(im):'';}catch(e){return '';}};
  // Filtro por tienda (csShopF = clave de tienda): vale en «Mis cestas» y dentro de cada cesta, y se conserva al pasar de una a otra.
  function csShopBar(calcs){const m=new Map();calcs.forEach(c=>c.shops.forEach(s=>{const e=m.get(s.k)||{k:s.k,name:s.name,n:0,t:0};e.n+=s.list.length;e.t+=s.total;m.set(s.k,e);}));
    if(csShopF&&!m.has(csShopF))csShopF='';if(m.size<2)return '';const l=[...m.values()].sort((a,z)=>a.name.localeCompare(z.name,'es'));
    const chip=(k,t,x)=>`<button type="button" class="cs-fchip${csShopF===k?' on':''}" data-csshopf="${esc(k)}" aria-pressed="${csShopF===k}"><b>${esc(t)}</b><small>${x}</small></button>`;
    return `<div class="cs-fbar" role="group" aria-label="Filtrar por tienda">${chip('','Todas',`${m.size} tiendas`)}${l.map(e=>chip(e.k,e.name,`${e.n} · ${eur(e.t)}`)).join('')}</div>`;}
  function csCard(b){const c=csCalc(b);const fs1=csShopF&&!csCur&&tab==='baskets'&&navTab==='lists'?c.shops.find(s=>s.k===csShopF):null;const ph=c.L.map(x=>csPic(x.it)).filter(Boolean).slice(0,4);
    return `<button type="button" class="cs-card" data-csopen="${esc(b.id)}" style="--cs:${csHue(b)}"><span class="cs-cov n${ph.length}">${ph.length?ph.map(p=>`<img src="${esc(p)}" alt="" loading="lazy" referrerpolicy="no-referrer">`).join(''):`<span class="em">${csEmo(b)}</span>`}</span>
      <span class="cs-tx"><b>${esc(b.name)}</b><small>${c.n?`${csThing(c.n)} · ${c.shops.length} ${c.shops.length===1?'tienda':'tiendas'}`:'Vacía'}</small>${csWho(b)?`<small class="cs-who">👥 ${esc(csWho(b))}</small>`:''}${fs1?`<small class="cs-inshop">En ${esc(fs1.name)}: <b>${eur(fs1.total)}</b> (${fs1.list.length})</small>`:''}<span class="cs-tot">${c.n&&c.done.length+c.off.length===c.n?'✓ Hecha':eur(c.total)}</span>${c.done.length?`<span class="cs-bar" style="display:block"><i style="width:${c.pct}%"></i></span>`:''}</span></button>`;}
  const csAddCard=(m,t)=>`<button type="button" class="cs-card add" data-csnew="${m}"><span>＋</span>${t}</button>`;
  function renderBaskets(){const cur=csCur&&csGet(csCur);if(cur)return csView(cur);csCur=null;
    const all=csList(),{next,past}=csMonths(),free=csIn('');const cs=all.map(csCalc),tot=cs.reduce((a,c)=>a+c.total,0);const bar=csShopBar(cs);
    if(csShopF){const on=all.filter((b,i)=>cs[i].shops.some(s=>s.k===csShopF)).sort((a,b)=>(a.month||'9')<(b.month||'9')?-1:1);const hero=`<div class="cs-hero"><h2>🧺 Mis cestas</h2><p>Lo que te queda por comprar en una tienda.</p></div>`;
      return `${hero}${bar}<div class="cs-grid" style="margin-top:14px">${on.map(csCard).join('')}</div>`;}
    const sec=(m)=>{const l=csIn(m).sort((a,b)=>(a.c||0)-(b.c||0));return `<div class="cs-month"><h3>${csEmo({month:m})} ${csMonthTxt(m)}</h3><span>${[m===csNow()?'este mes':'',l.length?`${l.length} ${l.length===1?'cesta':'cestas'} · ${eur(l.reduce((a,b)=>a+csCalc(b).total,0))}`:''].filter(Boolean).join(' · ')}</span></div><div class="cs-grid">${l.map(csCard).join('')}${m>=csNow()?csAddCard(m,'Nueva cesta'):''}</div>`;};
    return `<div class="cs-hero"><h2>🧺 Mis cestas</h2><p>Reparte lo que quieres comprar por meses y mira lo que costará de verdad, con portes.</p>${all.length?`<div class="cs-nums"><span><b>${all.length}</b><small>${all.length===1?'cesta':'cestas'}</small></span><span><b>${cs.reduce((a,c)=>a+c.n-c.done.length-c.off.length,0)}</b><small>por comprar</small></span><span><b>${eur(tot)}</b><small>en total</small></span></div>`:''}<button type="button" class="cs-new" data-csnew="pick">＋ Nueva cesta</button></div>${bar}
      ${next.map(sec).join('')}
      <div class="cs-month"><h3>🧺 Sin mes</h3><span>${free.length?`${free.length} ${free.length===1?'guardada':'guardadas'}`:'para ir agrupando ideas'}</span></div><div class="cs-grid">${free.sort((a,b)=>(a.c||0)-(b.c||0)).map(csCard).join('')}${csAddCard('','Cesta suelta')}</div>
      ${past.length?`<details class="acc" style="margin-top:22px"><summary><span class="tx"><b>Meses anteriores</b><small>${past.reduce((a,m)=>a+csIn(m).length,0)} guardadas</small></span></summary><div class="in">${past.map(sec).join('')}</div></details>`:''}`;}
  function csRow(b,x){if(x.ext)return csExtRow(b,x);const it=x.it,st=x.st,p=csPic(it),k=key(groupName(it));
    const alts=st==='buy'?items.filter(i=>key(groupName(i))===k&&csState(i)==='buy'&&!isUnread(i)&&canBuy(i)):[];if(alts.length&&!alts.includes(it))alts.unshift(it);
    return `<div class="cs-it ${st==='buy'?'':'done'}">${p?`<img class="ph" src="${esc(p)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'<span class="ph">📦</span>'}
      <div style="min-width:0"><div class="nm" data-open="${esc(k)}">${esc(fullName(it))}</div>${isOut(it)&&st==='buy'?'<span class="chip err">Agotado</span>':''}${st!=='buy'?`<small class="hint">${st==='off'?'Descartado':x.got&&csState(it)==='buy'?`Lo ha comprado ${esc(x.got)}`:it.status==='alt'?'Comprado en otra tienda':`Comprado en ${esc(shopOf(it))}`}</small>`:''}${csSecret(b,it)?'<small class="hint">🎁 Es un regalo para alguien de la cesta: solo lo ves tú</small>':''}</div>
      <div class="pr">${st==='done'?'✓':st==='off'?'—':isUnread(it)?'Sin precio':eur(calc(it).after*x.q)}</div>
      <div class="ct">${st==='buy'?`<span class="cs-q"><button type="button" data-csq="-1" data-l="${esc(x.l.i)}" aria-label="Quitar una unidad">−</button><b>${x.q}</b><button type="button" data-csq="1" data-l="${esc(x.l.i)}" aria-label="Añadir una unidad">+</button></span>${alts.length>1?`<select data-csswap="${esc(x.l.i)}" aria-label="Tienda">${alts.map(o=>`<option value="${esc(o.id)}"${o===it?' selected':''}>${esc(shopOf(o))} · ${eur(calc(o).after)}</option>`).join('')}</select>`:''}${safeUrl(it.url)?`<a class="btn small primary" href="${esc(safeUrl(it.url))}" target="_blank" rel="noopener">Ir ↗</a>`:''}`:''}${csState(it)==='buy'?`<button class="btn small" type="button" data-act="bought" data-id="${esc(it.id)}">${st==='buy'?'Comprado':'Marcar también en mi lista'}</button>`:''}<button class="btn small" type="button" data-csto="${esc(it.id)}">Mover</button></div><button class="cs-x" type="button" data-csrm="${esc(x.l.i)}" aria-label="Quitar de la cesta">✕</button></div>`;}
  const csMonthOpts=sel=>{const now=csNow();const ms=[];for(let i=0;i<18;i++)ms.push(csPlus(now,i));if(csOk(sel)&&!ms.includes(sel))ms.unshift(sel);
    return `<option value="">Sin mes</option>${ms.map(m=>`<option value="${m}"${m===sel?' selected':''}>${csMonthTxt(m)}</option>`).join('')}`;};
  function csView(b){const c=csCalc(b);const bar=csShopBar([c]),inF=x=>!csShopF||(shopKey(x.it)||'?')===csShopF;const shopsV=c.shops.filter(s=>!csShopF||s.k===csShopF),endV=[...c.done,...c.off].filter(inF);const parts=[`Artículos ${eur(c.goods)}`,`portes ${eur(c.ship)}`];if(c.tax>0.005)parts.push(`${c.shops.some(s=>s.out)?'importación e IVA':'IVA y cambio'} ${eur(c.tax)}`);
    return `<div class="cs-top" style="--cs:${csHue(b)}"><button type="button" class="cs-back" data-csback>‹ Mis cestas</button><h2>${csEmo(b)} ${esc(b.name)}</h2><div class="mt">${csMonthTxt(b.month)} · ${csThing(c.n)}${csWho(b)?`<br>👥 ${esc(csWho(b))}`:''}</div><span class="big">${eur(c.total)}</span><div class="br">${parts.join(' · ')}${c.sin?` · faltan portes de ${c.sin} ${c.sin===1?'tienda':'tiendas'}`:''}${c.sinPrecio?` · ${c.sinPrecio} sin precio`:''}</div>${c.n?`<div class="cs-bar"><i style="width:${c.pct}%"></i></div><div class="br">${c.done.length} de ${c.n} comprado</div>`:''}</div>
      <div class="actions" style="margin-top:12px"><button class="btn small primary" type="button" data-csfind>＋ Añadir cosas</button>${b.guest?'':`<button class="btn small" type="button" data-cspeople>👥 ${(b.shared||[]).length?'Personas':'Compartir con…'}</button>`}${c.n?'<button class="btn small" type="button" data-csshare>Enviar lista</button>':''}${b.guest?'':'<button class="btn small" type="button" data-csedit>Nombre y mes</button>'}<button class="btn small danger" type="button" data-csdel>${b.guest?'Salir de la cesta':'Borrar cesta'}</button></div>
      ${csEdit?`<div class="cs-form"><label>Nombre<input id="csName" maxlength="60" value="${esc(b.name)}"></label><label>Mes<select id="csMon">${csMonthOpts(csOk(b.month))}</select></label><button class="btn small primary" type="button" data-cssave>Guardar</button></div>`:''}
      ${c.n?'':`<div class="empty" style="margin-top:14px">Esta cesta está vacía. Abre cualquier producto y pulsa <b>🧺 A una cesta</b>, o selecciona varios a la vez en Explorar.</div>`}
      ${bar}${shopsV.map(s=>`<section class="cs-shop"><header><h3>${esc(s.name)}</h3><b>${eur(s.total)}</b></header><div class="cost">${s.waived?'Envío gratis ✓':s.ship>0?`Portes ${eur(s.ship)}, una sola vez`:s.known?'Envío gratis':'Portes sin dato'}${s.falta>0?` · faltan ${eur(s.falta)} para envío gratis`:''}${s.tax>0.005?` · ${s.out?'importación':'IVA y cambio'} ${eur(s.tax)}`:''}</div>${s.list.map(x=>csRow(b,x)).join('')}</section>`).join('')}
      ${endV.length?`<section class="cs-shop"><header><h3>Ya está</h3></header>${endV.map(x=>csRow(b,x)).join('')}</section>`:''}`;}
  // Módulo de Inicio: las de este mes en adelante y las sueltas.
  function csHome(){const now=csNow();const l=csList().filter(b=>!csOk(b.month)||b.month>=now).sort((a,b)=>(a.month||'9')<(b.month||'9')?-1:(a.month||'9')>(b.month||'9')?1:(a.c||0)-(b.c||0)).slice(0,8);
    return `<section class="hmod"><h2>Mis cestas</h2><div class="cs-row">${l.map(csCard).join('')}${csAddCard('pick','Nueva cesta')}${l.length?'<button type="button" class="cs-card add" data-list="baskets"><span>›</span>Ver todas</button>':''}</div></section>`;}
  function csListCard(card,cov){const l=csList();return card('data-list="baskets"',cov(l.flatMap(b=>csLines(b).map(x=>x.it)).slice(0,6),'cestas','🧺'),'Mis cestas',l.length?`${l.length} ${l.length===1?'cesta':'cestas'} · por meses o sueltas`:'Reparte tus compras por meses',l.length?eur(l.reduce((a,b)=>a+csCalc(b).total,0)):'');}

  // ---------- hoja «A una cesta» ----------
  // csAdd = {ids:[ofertas], from: cesta de la que se mueve} · sin ids, solo crea una cesta.
  function csBestIds(ids){const m=new Map();ids.map(id=>items.find(i=>i.id===id)).filter(i=>i&&['pending','dream'].includes(i.status||'pending')).forEach(i=>{const k=key(groupName(i));if(!m.has(k))m.set(k,[]);m.get(k).push(i);});
    return [...m.values()].map(l=>{const v=l.filter(i=>!isUnread(i)&&canBuy(i));return (v.length?v:l).sort((a,b)=>calc(a).total-calc(b).total)[0].id;});}
  const csGid=id=>{const it=csItem(id);return it?key(groupName(it)):'';};
  const csHas=(b,id)=>{const g=csGid(id);return !!g&&(b.lines||[]).some(l=>csGid(l.i)===g);};
  function openCs(ids,from,month){csAdd={ids,from:from||null,month:month==null?csNow():month};csDraw();$('#csBg').hidden=$('#csSheet').hidden=false;setTimeout(navEnsure,0);}
  function closeCs(){$('#csBg').hidden=$('#csSheet').hidden=true;csAdd=null;}
  function csDraw(){const a=csAdd;if(!a)return;if(a.people){csPeopleDraw(a.people);return;}const now=csNow();const l=csList().filter(b=>b.id!==a.from&&(!csOk(b.month)||b.month>=now)).sort((x,y)=>(x.month||'9')<(y.month||'9')?-1:(x.month||'9')>(y.month||'9')?1:(x.c||0)-(y.c||0));
    $('#csTitle').textContent=!a.ids.length?'Nueva cesta':a.from?'Mover a otra cesta':a.ids.length>1?`A una cesta: ${a.ids.length} productos`:'A una cesta';
    const mo=csOk(a.month);
    $('#csBody').innerHTML=`${a.ids.length?l.map(b=>{const on=a.ids.every(i=>csHas(b,i));return `<button type="button" class="cs-pick${on?' on':''}" data-cspick="${esc(b.id)}" aria-pressed="${on}" style="--cs:${csHue(b)}"><span class="dot">${csEmo(b)}</span><span class="tx"><b>${esc(b.name)}</b><small>${csMonthTxt(b.month)} · ${csThing(csLines(b).length)} · ${eur(csCalc(b).total)}${csWho(b)?` · 👥 ${esc(csWho(b))}`:''}</small></span><span class="ok">${on?'✓ Está':'＋'}</span></button>`;}).join(''):''}
      ${a.ids.length?'<h3 style="margin:18px 0 0">O en una cesta nueva</h3>':''}<div class="cs-form"><label>Mes<select id="csNMon">${csMonthOpts(mo)}</select></label><label>Nombre (opcional)<input id="csNName" maxlength="60" placeholder="Airsoft, golf…"></label></div><p class="hint">Puedes tener varias en el mismo mes o dejarla sin mes.</p>
      <button class="btn primary" type="button" data-cscreate>${a.ids.length?'Crear y añadir':'Crear cesta'}</button>`;}
  function csAddTo(b,ids){let n=0;b.lines=b.lines||[];for(const id of ids)if(!csHas(b,id)){b.lines.push({i:id,q:1});n++;}return n;}
  // Al mover, se conserva la cantidad y sale de la cesta de origen.
  function csPut2(b,a){const o=a.from&&csGet(a.from);let n=0;for(const id of a.ids){const g=csGid(id),ol=o&&(o.lines||[]).find(l=>csGid(l.i)===g);const k=csAddTo(b,[id]);if(k&&ol)b.lines[b.lines.length-1].q=ol.q||1;n+=k;}
    csPut(b);if(o){const gs=new Set(a.ids.map(csGid));o.lines=(o.lines||[]).filter(l=>!gs.has(csGid(l.i)));csPut(o);}return n;}
  function csSwapNav(id){prodKey=null;revOpen=false;space='mine';navTab='lists';listHome=false;tab='baskets';csCur=id||null;csEdit=false;render();window.scrollTo({top:0});setTimeout(navEnsure,0);}
  // Botón de la ficha del producto.
  function csBtn(all){if(space!=='mine')return '';const ids=csBestIds(all.map(i=>i.id));if(!ids.length)return '';const n=csList().filter(b=>csHas(b,ids[0])).length;
    return `<button class="btn small${n?' primary':''}" type="button" data-csto="${esc(ids[0])}" data-csadd="1">🧺 ${n?`En ${n} ${n===1?'cesta':'cestas'}`:'A una cesta'}</button>`;}
  const csText=b=>{const c=csCalc(b);return [`🧺 ${b.name}${csOk(b.month)&&!b.name.includes(csMonthTxt(b.month))?` (${csMonthTxt(b.month)})`:''}`,...c.shops.flatMap(s=>['',`${s.name} — ${eur(s.total)}${s.ship>0?` (portes ${eur(s.ship)})`:''}`,...s.list.map(x=>`• ${x.q>1?x.q+' × ':''}${fullName(x.it)} — ${eur(calc(x.it).after*x.q)}${safeUrl(x.it.url)?'\n  '+safeUrl(x.it.url):''}`)]),'',`Total: ${eur(c.total)}`].join('\n');};

  $('#csCancel').addEventListener('click',closeCs);$('#csBg').addEventListener('click',closeCs);
  $('#selBasket').addEventListener('click',()=>{const ids=csBestIds([...sel]);if(!ids.length){setStatus('Marca algún producto pendiente para meterlo en una cesta.','err');return;}openCs(ids);});
  document.addEventListener('click',async e=>{const t=e.target;if(!t.closest)return;const q=s=>t.closest(s);let x;
    if(x=q('[data-csshopf]')){csShopF=x.dataset.csshopf;const sc=document.querySelector('.cs-fbar'),lx=sc?sc.scrollLeft:0;render();const n=document.querySelector('.cs-fbar');if(n)n.scrollLeft=lx;return;}
    if(x=q('[data-csopen]')){csSwapNav(x.dataset.csopen);return;}
    if(x=q('[data-csnew]')){const m=x.dataset.csnew;openCs([],null,m==='pick'?csNow():m);return;}
    if(q('[data-csback]')){csCur=null;csEdit=false;render();window.scrollTo({top:0});return;}
    if(x=q('[data-csto]')){openCs([x.dataset.csto],x.dataset.csadd?null:csCur);return;}
    if((x=q('[data-cspick]'))&&csAdd){const b=csGet(x.dataset.cspick);if(!b)return;const a=csAdd;
      if(a.from){csPut2(b,a);closeCs();render();setStatus(`Movido a «${b.name}».`);return;}
      if(a.ids.every(i=>csHas(b,i))){const gs=new Set(a.ids.map(csGid));b.lines=b.lines.filter(l=>!gs.has(csGid(l.i)));csPut(b);setStatus(`Quitado de «${b.name}».`);}
      else{const n=csAddTo(b,a.ids);csPut(b);setStatus(`🧺 ${n>1?`${n} productos añadidos`:'Añadido'} a «${b.name}»: ${eur(csCalc(b).total)} en total.`);}
      csDraw();render();return;}
    if(q('[data-cscreate]')&&csAdd){const a=csAdd,b=csCreate($('#csNMon').value,$('#csNName').value);if(typeof b==='string'){setStatus(b,'err');return;}
      if(a.ids.length)csPut2(b,a);closeCs();
      if(!a.ids.length)csSwapNav(b.id);else{if(selMode){selMode=false;sel.clear();}render();}
      setStatus(a.ids.length?`🧺 «${b.name}» creada con ${csThing(b.lines.length)}.`:`🧺 «${b.name}» creada.`);return;}
    const b=csCur&&csGet(csCur);if(!b)return;
    if(x=q('[data-csq]')){const l=b.lines.find(l=>l.i===x.dataset.l);if(l){l.q=Math.min(99,Math.max(1,(Math.round(num(l.q))||1)+ +x.dataset.csq));csPut(b);render();}return;}
    if(x=q('[data-csrm]')){b.lines=b.lines.filter(l=>l.i!==x.dataset.csrm);csPut(b);render();setStatus('Quitado de la cesta (sigue en tu lista).');return;}
    if(q('[data-csfind]')){setNav('explore');tab='compare';render();setStatus('Abre un producto y pulsa «🧺 A una cesta», o mantén pulsados varios para meterlos a la vez.');return;}
    if(q('[data-csedit]')){csEdit=!csEdit;render();return;}
    if(q('[data-cssave]')){const m=csOk($('#csMon').value);b.name=clean($('#csName').value).slice(0,60)||b.name;b.month=m;csEdit=false;csPut(b);render();setStatus('Cesta guardada.');return;}
    if(x=q('[data-csdel]')){if(!x.classList.contains('armed')){x.classList.add('armed');x.textContent=b.guest?'¿Salir? Pulsa otra vez':'¿Borrar? Pulsa otra vez';setTimeout(()=>{x.classList.remove('armed');x.textContent=b.guest?'Salir de la cesta':'Borrar cesta';},4000);return;}
      csPut({id:b.id,del:true,at:b.at,...(b.guest?{guest:true}:{}),...(b.guest||(b.shared||[]).length||b.pub?{pub:true}:{})});csCur=null;render();setStatus(b.guest?'Has salido de la cesta. Tus artículos siguen en tu lista.':'Cesta borrada. Sus artículos siguen en tu lista.');return;}
    if(q('[data-csshare]')){const text=csText(b);try{if(navigator.share){await navigator.share({title:b.name,text});return;}}catch(err){if(err&&err.name==='AbortError')return;}
      try{await navigator.clipboard.writeText(text);setStatus('Cesta copiada: pégala donde quieras.');}catch(err){setStatus('No se ha podido compartir la cesta.','err');}}});
  document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('[data-csswap]');const b=csCur&&csGet(csCur);if(!s||!b)return;const l=b.lines.find(l=>l.i===s.dataset.csswap);if(l){l.i=s.value;csPut(b);render();}});
