// Comparador · 25-suenos.js
// Parte del código de la app, que se carga en orden desde index.html (ver js/LEEME.md).
  // ---------- Sueños imposibles ----------
  // Lo que Carlos quiere tener pero duda mucho que compre (miniguns, lanzagranadas de tambor…).
  // Estado propio: status 'dream'. No cuenta como pendiente: queda fuera de totales, avisos, consejos,
  // comprobaciones masivas y Revisión. Se ve en Listas › Sueños y su ficha funciona como siempre.
  const DREAM_TAB_TXT='Lo que me encantaría tener… aunque dudo mucho que lo compre.';
  const isDream=i=>i&&i.status==='dream';
  function dreamGroups(){return groups('dream');}
  function renderDreams(){
    const gs=dreamGroups();
    if(!gs.length)return `<div class="empty">Aquí van tus sueños imposibles: lo que te encantaría tener aunque dudes mucho que lo compres. Desde la ficha de cualquier producto, «Pasar a Sueños».</div>`;
    const best=g=>{const v=g.offers.filter(canBuy);return v.length?v.reduce((a,b)=>calc(b).total<calc(a).total?b:a):null;};
    const sum=gs.reduce((s,g)=>{const b=best(g);return s+(b?calc(b).total:0);},0);
    return `<p class="hint" style="margin:2px 2px 10px">${esc(DREAM_TAB_TXT)} ${gs.length} ${gs.length===1?'sueño':'sueños'} · cumplirlos todos: <b>${eur(sum)}</b></p><div class="list">${gs.map(g=>{
      const b=best(g);const f=g.offers.find(o=>(o.images||[]).length)||g.offers[0];const k=key(g.name);
      const shops=[...new Set(g.offers.map(shopOf))];const stock=g.offers.filter(o=>canBuy(o)&&/stock|disponible|últimas|ultimas|unidades|available/i.test(o.availability||'')&&!/agotad|sin stock|no disponible|descatalog|out of stock|unavailable/i.test(o.availability||''));
      const mat=clean((g.offers.find(o=>o.specs&&o.specs.material)||{specs:{}}).specs.material);
      return `<div class="buyrow dreamrow"><div class="who" data-open="${esc(k)}" style="cursor:pointer">${thumb(f)}<div style="min-width:0"><div class="name">✨ ${esc(g.name)}</div><div class="meta">${shops.length} ${shops.length===1?'tienda':'tiendas'}${b?` · mejor: ${esc(shopOf(b))}`:''} · ${stock.length?`<b style="color:var(--accent)">${stock.length} con stock</b>`:'sin stock ahora'}${mat?` · ${esc(mat)}`:''}</div></div></div><div class="total">${b?'desde '+eur(calc(b).total):'—'}</div>
        <div class="row-actions"><button class="btn small" type="button" data-open="${esc(k)}">Ver ficha</button><button class="btn small primary" type="button" data-dreamk="${esc(k)}" data-dto="pending">¡Lo quiero de verdad!</button><button class="btn small danger" type="button" data-dreamk="${esc(k)}" data-dto="discarded">Descartar</button></div></div>`;}).join('')}</div>`;
  }
  // Botón de la ficha: pasar a Sueños o sacar de Sueños (todas sus ofertas pendientes / soñadas).
  function dreamBtn(all){const d=all.filter(isDream).length,p=all.filter(i=>(i.status||'pending')==='pending').length;
    if(d&&!p)return `<button class="btn small primary" type="button" data-dreamk="${esc(key(groupName(all[0])))}" data-dto="pending">Sacar de Sueños</button>`;
    if(p)return `<button class="btn small" type="button" data-dreamk="${esc(key(groupName(all[0])))}" data-dto="dream">✨ Pasar a Sueños</button>`;
    return '';}
  async function moveDream(k,to){
    const from=to==='dream'?'pending':'dream';const now=new Date().toISOString();let n=0;
    for(const it of items.filter(i=>key(groupName(i))===k&&(i.status||'pending')===from)){
      it.status=to;if(to==='dream')it.dreamAt=now;if(to==='discarded'){it.discardedAt=now;it.discardReason='sueño descartado';}
      await put('items',it);n++;}
    return n;}
  document.addEventListener('click',async e=>{const b=e.target.closest('[data-dreamk]');if(!b)return;e.stopPropagation();
    const k=b.dataset.dreamk,to=b.dataset.dto;const name=(items.find(i=>key(groupName(i))===k)||{}).product||'';
    const n=await moveDream(k,to);if(!n)return;
    render();setStatus(to==='dream'?`✨ ${name} está ahora en Sueños.`:to==='pending'?`${name} vuelve a tu lista: ¡a por él!`:`Sueño descartado. Está en «Descartados».`);});

  // ---------- Sueños que dejó apuntados Claude (30 nov 2026) ----------
  // Se añaden una sola vez por aparato, con id fijo: si otro aparato ya los subió a la nube, no se duplican.
  // Precios y stock comprobados el 30 nov 2026 en tiendas europeas (la app los irá actualizando).
  const DREAM_SEED='dreams1';
  const MGL={category:'Lanzagranadas',sub:'De tambor (revólver)',brand:'ICS',group:'Lanzagranadas ICS MGL (tambor de 6)',specs:{material:'Polímero con piezas de metal (no full metal)',length:'630–725 mm',weight:'2,2 kg',magCap:'6 granadas de 40 mm',magType:'Tambor de revólver',fireMode:'Semi',license:'Sí (marcajes oficiales)'},description:'Réplica con licencia Milkor del lanzagranadas de tambor MGL / M32. Sirve cualquier granada de gas de 40 mm estándar.'};
  const M134={category:'Ametralladoras',sub:'Miniguns',brand:'Classic Army',group:'Minigun Classic Army M134-A2',specs:{system:'HPA (aire a presión)',gas:['HPA'],material:'Full metal (CNC)',weight:'≈12 kg',length:'≈950 mm',magCap:'2000 BBs',fps:'350–400 fps'},description:'La de Terminator 2 y Depredador. 6 cañones que giran con motor de 12 V; dispara con HPA o CO₂ externo.'};
  const DREAM_ITEMS=[
    {id:'dream1-mgl-hobbyexpert-tan',img:'https://www.hobbyexpert.es/media/amasty/webp/catalog/product/cache/3fba745dcec88e97bfe808bedc471260/H/E/HE0011939_LANZA_GRANADAS_40MM_ICS_MGL_CRANE_STOCK_TAN_01_jpeg.webp',...MGL,product:'Lanza granadas 40mm ICS MGL Crane Stock tan',variant:'ICS-191 · Tan',store:'Hobby Expert',url:'https://www.hobbyexpert.es/lanza-granadas-40mm-ics-mgl-crane-stock-tan-negro',price:197.79,availability:'En stock'},
    {id:'dream1-mgl-hobbyexpert-negro',img:'https://www.hobbyexpert.es/media/catalog/product/cache/b48b5e5571b60dfbc6d9829230741f04/H/E/HE0011938_LANZA_GRANADAS_40MM_ICS_MGL_RETRACTABLE_STOCK_NEGRO_01.jpeg',...MGL,product:'Lanza granadas 40mm ICS MGL Retractable Stock negro',variant:'ICS-190 · Negro',store:'Hobby Expert',url:'https://www.hobbyexpert.es/lanza-granadas-40mm-ics-mgl-retractable-stock-negro',price:197.79,availability:'Agotado'},
    {id:'dream1-mgl-gunfire',img:'https://gunfire.com/hpeciai/f485b033a4fbf7e265c4c33c53117c0e/spa_pl_Airsoft-lanzagranadas-ICS-190-MGL-1152209446_1.webp',...MGL,product:'Airsoft lanzagranadas ICS-190 MGL',variant:'ICS-190 · Negro',store:'Gunfire',url:'https://gunfire.com/es/products/airsoft-lanzagranadas-ics-190-mgl-1152209446.html',price:307.5,availability:'En stock'},
    {id:'dream1-mgl-dismatac',img:'https://dismatacterrassa.com/119752-thickbox_default/lanzagranadas-ics-190-mgl-de-tambor-ics-.jpg',...MGL,product:'Lanzagranadas ICS-190 MGL de tambor',variant:'ICS-190 · Negro',store:'Dismatac Terrassa',url:'https://dismatacterrassa.com/es/lanzagranadas/32223-lanzagranadas-ics-190-mgl-de-tambor-ics--000000850933.html',price:255,freeFrom:100,availability:'Últimas unidades en stock'},
    {id:'dream1-mgl-evike-tan',img:'https://evike-europe.com/media/catalog/product/i/c/ics-191_01.png',...MGL,product:'MGL - Tan - ICS',variant:'ICS-191 · Tan',store:'Evike Europe',url:'https://evike-europe.com/es/ics-191.html',price:239.9,availability:'No disponible'},
    {id:'dream1-mgl-evike-asg',img:'https://evike-europe.com/media/catalog/product/l/g/lg1027_left.jpg',...MGL,brand:'ASG (ICS)',product:'MGL Multiple Grenade Launcher - Black - ASG',variant:'Negro',store:'Evike Europe',url:'https://evike-europe.com/es/lg1027',price:229.9,availability:'No disponible'},
    {id:'dream1-mgl-catus',img:'https://www.catus-airsoft.eu/www/upload/products/variantimages/20220315080343800.jpg',...MGL,product:'ICS airsoft grenade launcher MGL Multiple Black',variant:'ICS-190 · Negro',store:'Catus Airsoft',url:'https://www.catus-airsoft.eu/airsoft-granatomet-mgl-multiple-ics/black',price:249.4,availability:'Agotado'},
    {id:'dream1-mgl-suministros',...MGL,product:'ICS Lanza granadas ICS-190 MGL',variant:'ICS-190 · Negro',store:'Suministros Airsoft',url:'https://suministrosairsoft.com/746-lanzagranadas-milkor',price:165,availability:'Agotado'},
    {id:'dream1-caw-revolver',img:'https://www.evike.com/images/gl_mtx_revolver_b_sm.jpg',category:'Lanzagranadas',sub:'De tambor (revólver)',brand:'Matrix / Craft Apple Works',group:'Lanzagranadas Matrix / CAW revólver de 6 cartuchos',product:'Matrix X Craft Apple Works 6 Shell Revolver Launcher',variant:'Negro',store:'Evike (EE. UU.)',url:'https://www.evike.com/products/32268/',price:180,cur:'USD',availability:'Descatalogado (solo segunda mano)',specs:{material:'Casi full metal (salvo empuñaduras)',weight:'≈3,4 kg',magCap:'6 granadas de 40 mm',magType:'Tambor de revólver'},description:'La única de tambor casi toda de metal. Ya no se fabrica: buscar de segunda mano.'},
    {id:'dream1-m134-airsoftshopcz',img:'https://airsoftshop.cz/data/image/w1024h1024/6/ca-m134-a2-57846.jpg',...M134,product:'CA M134-A2',variant:'Sin funda de cañones',store:'Airsoftshop.cz',url:'https://airsoftshop.cz/en/ca-m134-a2',price:63356,cur:'CZK',availability:'En stock (2 uds.)'},
    {id:'dream1-m134-evike-sin',img:'https://evike-europe.com/media/catalog/product/3/4/34905_extra_1.jpg',...M134,product:'M134-A2 Minigun CO2 / HPA - versión sin barrel shroud - Classic Army',variant:'Sin funda de cañones',store:'Evike Europe',url:'https://evike-europe.com/34905.html',price:2299.9,availability:'No disponible'},
    {id:'dream1-m134-evike-con',img:'https://evike-europe.com/media/catalog/product/5/7/57627_extra_1.jpg',...M134,product:'M134-A2 Minigun CO2 / HPA - versión con barrel shroud - Classic Army',variant:'Con funda de cañones',store:'Evike Europe',url:'https://evike-europe.com/es/57627.html',price:2399.9,availability:'No disponible'},
    {id:'dream1-m134-gunfire',img:'https://gunfire.com/hpeciai/8160f31e91d381741e83adedcde52288/spa_pl_Replica-del-canon-minanigun-M134-A2-Vulcan-1152213565_1.webp',...M134,product:'Réplica del cañón minigun M134-A2 Vulcan',variant:'Con funda de cañones',store:'Gunfire',url:'https://gunfire.com/es/products/replica-del-canon-minanigun-m134-a2-vulcan-1152213565.html',price:4250,availability:'Sin stock (avisar cuando haya)',specs:{...M134.specs,length:'1040 mm',fps:'≈400 fps'}},
    {id:'dream1-m132-evike',img:'https://evike-europe.com/media/catalog/product/7/1/71996_front34left.jpeg',category:'Ametralladoras',sub:'Miniguns',brand:'Classic Army',group:'Minigun Classic Army M132 Microgun',product:'M132 Minigun HPA - Negro - Classic Army',store:'Evike Europe',url:'https://evike-europe.com/es/71996.html',price:619.9,availability:'En stock',specs:{system:'HPA (aire a presión)',gas:['HPA'],material:'Polímero reforzado con nylon (no full metal)',weight:'≈4 kg'},description:'Hermana pequeña del M134, de 4 cañones y manejable a mano. Diseño propio de Classic Army.'},
    {id:'dream1-m132-gunfire',img:'https://gunfire.com/hpeciai/bdea20685dc81acf60a34eff5943127c/spa_pl_Replica-de-la-ametralladora-M132-Microgun-1152216022_1.webp',category:'Ametralladoras',sub:'Miniguns',brand:'Classic Army',group:'Minigun Classic Army M132 Microgun',product:'Réplica de la ametralladora M132 Microgun',store:'Gunfire',url:'https://gunfire.com/es/products/replica-de-la-ametralladora-m132-microgun-1152216022.html',price:880,availability:'En stock',specs:{system:'HPA (aire a presión)',gas:['HPA'],material:'Polímero reforzado con nylon (no full metal)',weight:'≈4 kg'}},
    {id:'dream1-m133-evike',img:'https://evike-europe.com/media/catalog/product/1/4/14712.png',category:'Ametralladoras',sub:'Miniguns',brand:'Classic Army',group:'Minigun Classic Army M133 Mini Vulcan',product:'M133 Mini Vulcan AEG - Negro - Classic Army',store:'Evike Europe',url:'https://evike-europe.com/es/14712.html',price:529.9,availability:'En stock',specs:{system:'Eléctrica (AEG)',material:'Polímero y metal (no full metal)',magCap:'2000 BBs',fps:'≈290 fps'},description:'Minigun eléctrica, sin gas ni HPA. Oferta del 30 nov 2026 (antes 799,90 €).'},
    {id:'dream1-m133-gunfire',img:'https://gunfire.com/hpeciai/7b353cfdbbee55ae71eb2af25774719e/spa_pl_Replica-del-canon-M133-Mini-Vulcan-1152231698_1.webp',category:'Ametralladoras',sub:'Miniguns',brand:'Classic Army',group:'Minigun Classic Army M133 Mini Vulcan',product:'Réplica del cañón M133 Mini Vulcan',store:'Gunfire',url:'https://gunfire.com/es/products/replica-del-canon-m133-mini-vulcan-1152231698.html',price:1512.5,availability:'Sin stock (avisar cuando haya)',specs:{system:'Eléctrica (AEG)',material:'Polímero y metal (no full metal)'}},
    {id:'dream1-sam23-gunfire',img:'https://gunfire.com/hpeciai/715dfb88b01b16a18902e3c2cc5286f1/spa_pl_Rotativa-ametralladora-de-airsoft-Specna-Arms-SA-M23-CORE-TM-1152238488_1.webp',category:'Ametralladoras',sub:'Miniguns',brand:'Specna Arms',group:'Minigun Specna Arms SA-M23 CORE',product:'Rotativa ametralladora de airsoft Specna Arms SA-M23 CORE',store:'Gunfire',url:'https://gunfire.com/es/products/rotativa-ametralladora-de-airsoft-specna-arms-sa-m23-core-tm-1152238488.html',price:625,availability:'Sin stock',specs:{system:'Eléctrica (AEG)',material:'Polímero (cañones de metal)',weight:'3,75 kg',length:'690 mm',fps:'290 fps',magCap:'2800 BBs'},description:'Minigun eléctrica de 5 cañones, la más barata y ligera.'},
  ];
  async function seedDreams(){
    try{if(localStorage.getItem('seed_'+DREAM_SEED))return 0;}catch(e){return 0;}
    const now=new Date().toISOString();let n=0;
    for(const d of DREAM_ITEMS){if(items.some(i=>i.id===d.id))continue;
      const it=JSON.parse(JSON.stringify(d));const cur=it.cur||'EUR';delete it.cur;
      const img=it.img;delete it.img;
      Object.assign(it,{status:'dream',dreamAt:now,createdAt:now,shipping:it.shipping||0,discount:0,discountType:'eur',images:img?[img]:[],tags:['sueño']});
      if(cur!=='EUR'&&typeof convertItem==='function')convertItem(it,cur,cur);
      if(num(it.price)>0){it.checkedAt=now;it.history=[{at:now,price:it.price,total:calc(it).total}];}
      await put('items',it);items.push(it);n++;}
    // Lo que ya tenías apuntado de estas mismas réplicas también pasa a Sueños (solo las réplicas, no sus accesorios ni granadas).
    const RE=/\bmini\s?-?gun\b|\bmicro\s?gun\b|\bM13[234]\b|\bMGL\b|\bM32\b|SA-?M23|\bvulcan\b|revolver\s+(grenade\s+)?launcher|lanzagranadas\s+(de\s+)?tambor/i;
    for(const it of items.filter(i=>(i.status||'pending')==='pending'&&RE.test([i.product,i.group].join(' '))&&!/granada\s+de|cartucho|shell|bater|funda|correa|conector|adaptador|repuesto/i.test([i.product,i.category,i.sub].join(' ')))){
      it.status='dream';it.dreamAt=now;await put('items',it);n++;}
    try{localStorage.setItem('seed_'+DREAM_SEED,now);}catch(e){}
    return n;}
  // Segunda pasada (30 nov 2026): fotos y datos corregidos para los sueños que ya se añadieron sin foto.
  // Solo toca lo que sigue como se sembró: foto si no tiene ninguna; precio, stock y enlace si nadie lo ha comprobado después.
  async function patchDreams(){
    try{if(localStorage.getItem('seed_dreams2'))return 0;}catch(e){return 0;}
    let n=0;
    for(const d of DREAM_ITEMS){const it=items.find(i=>i.id===d.id);if(!it)continue;let ch=false;
      if(d.img&&!(it.images||[]).length){it.images=[d.img];ch=true;}
      const fresh=!it.checkedAt||!it.dreamAt||it.checkedAt<=it.dreamAt;
      if(fresh&&(d.cur||'EUR')==='EUR'){for(const f of ['url','availability','freeFrom']){if(d[f]!==undefined&&it[f]!==d[f]){it[f]=d[f];ch=true;}}
        if(num(d.price)>0&&num(it.price)!==num(d.price)){it.price=d.price;const now=new Date().toISOString();it.checkedAt=it.dreamAt||now;it.history=[{at:it.checkedAt,price:it.price,total:calc(it).total}];ch=true;}
        if(d.specs){it.specs=Object.assign({},it.specs||{},d.specs);}}
      if(ch){await put('items',it);n++;}}
    try{localStorage.setItem('seed_dreams2',new Date().toISOString());}catch(e){}
    return n;}
