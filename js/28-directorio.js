// Comparador · 28-directorio.js
// Parte del código de la app, que se carga en orden desde index.html (ver js/LEEME.md).
  // ---------- Directorio de tiendas por temas ----------
  // Cada ficha de tienda puede llevar «Temas» (airsoft, golf, huerto…). En «Tiendas» sale un directorio plegable
  // con las tiendas de cada tema. Si una tienda no tiene temas, se deducen de las categorías de sus artículos (en gris).
  const TOPICS=['Airsoft','Golf','Huerto','LEGO','Ropa y calzado','Juguetes','Hogar','Tecnología','Radio'];
  const CAT_TOPIC=[[/^golf$/i,'Golf'],[/^huerto|jard[ií]n|semilla|riego/i,'Huerto'],[/^lego$/i,'LEGO'],[/^ropa|calzado|complementos/i,'Ropa y calzado'],[/^juguetes/i,'Juguetes'],
    [/pistol|rev[oó]lver|rifle|munici|cargador|gas y bater|lanzagranad|ametrallad|equipamiento|airsoft|r[ée]plica/i,'Airsoft'],[/radio|walkie/i,'Radio']];
  const topicsOf=r=>String((r&&r.topics)||'').split(',').map(clean).filter(Boolean);
  function guessTopics(k){const s=new Set();items.filter(i=>shopKey(i)===k&&i.status!=='discarded').forEach(i=>{const c=catOf(i);for(const [re,t] of CAT_TOPIC)if(re.test(c)){s.add(t);break;}});return [...s];}
  let dirOpen=false;try{dirOpen=localStorage.getItem('dirOpen')==='1';}catch(e){}
  function dirHtml(){
    const keys=new Set(Object.keys(shops).filter(k=>shopRecK(k)));items.filter(i=>i.status!=='discarded').forEach(i=>keys.add(shopKey(i)));
    const by=new Map();
    for(const k of keys){const r=shopRecK(k);let t=topicsOf(r),guess=false;if(!t.length){t=guessTopics(k);guess=true;}if(!t.length)t=['Sin tema'];
      const name=(r&&r.name)||(items.find(i=>shopKey(i)===k)?shopOf(items.find(i=>shopKey(i)===k)):k);
      const url=safeUrl(r&&r.url)||'';
      t.forEach(x=>{if(!by.has(x))by.set(x,[]);by.get(x).push({k,name,url,guess,r});});}
    const order=[...by.keys()].sort((a,b)=>(a==='Sin tema')-(b==='Sin tema')||(TOPICS.indexOf(a)<0?99:TOPICS.indexOf(a))-(TOPICS.indexOf(b)<0?99:TOPICS.indexOf(b))||a.localeCompare(b,'es'));
    const n=keys.size;
    return `<details class="dirbox" id="dirBox" ${dirOpen?'open':''} style="margin:0 0 12px;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:10px 14px"><summary style="font-weight:800;cursor:pointer">📒 Directorio de tiendas por temas <span class="hint">(${n} ${n===1?'tienda':'tiendas'})</span></summary>
      ${order.map(t=>{const l=by.get(t).sort((a,b)=>(num((b.r||{}).rating)-num((a.r||{}).rating))||a.name.localeCompare(b.name,'es'));
        return `<h4 style="margin:12px 0 6px">${esc(t)} <span class="hint">${l.length}</span></h4><div class="dirlist" style="display:flex;flex-direction:column;gap:6px">${l.map(x=>{const r=x.r||{};const ctry=r.country?(SHOP_COUNTRIES.find(c=>c[0]===r.country)||[0,r.country])[1]:'';
          const bits=[ctry,num(r.rating)?'★'.repeat(num(r.rating)):'',r.freeAlways==='1'?'envío gratis':num(r.freeFrom)?'gratis desde '+eur(num(r.freeFrom)):'',x.guess?'tema deducido':''].filter(Boolean);
          return `<div style="display:flex;gap:8px;align-items:center;justify-content:space-between"><span style="min-width:0"><b>${esc(x.name)}</b>${bits.length?`<br><small class="hint">${esc(bits.join(' · '))}</small>`:''}</span><span style="display:flex;gap:6px;flex:none">${x.url?`<a class="btn small" href="${esc(x.url)}" target="_blank" rel="noopener">Web ↗</a>`:''}<button class="btn small" type="button" data-shopcard="${esc(x.k)}">Ficha</button></span></div>`;}).join('')}</div>`;}).join('')}
      <p class="hint" style="margin:10px 0 0">Pon los temas de cada tienda en su ficha («Temas»). Las que no tienen salen por las categorías de sus artículos.</p></details>`;}
  document.addEventListener('toggle',e=>{if(e.target&&e.target.id==='dirBox'){dirOpen=e.target.open;try{localStorage.setItem('dirOpen',dirOpen?'1':'0');}catch(x){}}},true);
  // Chips de temas en la ficha de la tienda: añaden o quitan el tema del campo.
  document.addEventListener('click',e=>{const b=e.target.closest('[data-addtopic]');if(!b)return;e.preventDefault();const inp=$('#td_topics');if(!inp)return;
    const t=b.dataset.addtopic;let l=inp.value.split(',').map(clean).filter(Boolean);l=l.some(x=>norm(x)===norm(t))?l.filter(x=>norm(x)!==norm(t)):[...l,t];inp.value=l.join(', ');
    b.setAttribute('aria-pressed',String(l.some(x=>norm(x)===norm(t))));});
  const topicsField=v=>`<div class="f c6"><label for="td_topics">Temas (directorio)</label><input id="td_topics" value="${esc(v)}" placeholder="Airsoft, Golf…"><div class="spchips" style="margin-top:6px">${TOPICS.map(t=>`<button type="button" class="spchip" data-addtopic="${esc(t)}" aria-pressed="${topicsOf({topics:v}).some(x=>norm(x)===norm(t))}"><span>${esc(t)}</span></button>`).join('')}</div></div>`;

  // ---------- Tiendas y primeros artículos que dejó apuntados Claude (30 nov 2026) ----------
  // Una vez por aparato. A una ficha que ya existe solo se le añaden los temas (y lo que le falte); nada de lo tuyo se pisa.
  const SHOP_SEED=[
    {name:'Decathlon',url:'https://www.decathlon.es',country:'ES',ships:'si',pickup:'si',topics:'Golf'},
    {name:'AirsoftPro',url:'https://airsoftpro.es',country:'CZ',ships:'si',topics:'Airsoft',notes:'Buen trato. Pedidos antes de las 13 h con stock salen el mismo día.'},
    {name:'AFG',url:'https://www.afg-defense.eu',country:'SK',ships:'si',topics:'Airsoft'},
    {name:'Gunfire',url:'https://gunfire.com/es',country:'PL',ships:'si',topics:'Airsoft'},
    {name:'Evike Europe',url:'https://evike-europe.com/es',ships:'si',topics:'Airsoft'},
    {name:'Hobby Expert',url:'https://www.hobbyexpert.es',country:'ES',ships:'si',topics:'Airsoft'},
    {name:'Airsoftshop.cz',url:'https://airsoftshop.cz/en',country:'CZ',topics:'Airsoft'},
    {name:'Catus Airsoft',url:'https://www.catus-airsoft.eu',country:'SK',topics:'Airsoft'},
    {name:'Dismatac Terrassa',url:'https://dismatacterrassa.com',country:'ES',ships:'si',freeFrom:'100',topics:'Airsoft'},
    {name:'Suministros Airsoft',url:'https://suministrosairsoft.com',country:'ES',ships:'si',topics:'Airsoft'},
    {name:'Taiwangun',url:'https://www.taiwangun.com',country:'PL',ships:'si',topics:'Airsoft'},
  ];
  const GOLF_SEED=[
    {id:'golf1-bolas-inesis-distance-100',product:'Bolas golf x12 - Inesis Distance 100 blanco',brand:'Inesis',store:'Decathlon',url:'https://www.decathlon.es/es/p/bolas-golf-x12-inesis-distance-100-blanco/122085/c227m8334028',price:8.99,units:12,category:'Golf',sub:'Bolas',color:'Blanco',sku:'8334028',availability:'En stock',img:'https://contents.mediadecathlon.com/p2040469/k$7d169965f73ad9883c54db14f248d2ea/picture.jpg?format=auto&f=3000x0',description:'Bola de iniciación de 2 capas (núcleo de caucho, cubierta Surlyn), compresión 95, 440 hoyuelos. También en amarillo.',specs:{color:'Blanco'}},
    {id:'golf1-red-practica-inesis',product:'Red de práctica golf - Inesis',brand:'Inesis',store:'Decathlon',url:'https://www.decathlon.es/es/p/red-de-practica-golf-inesis/170714/c1c130m8489477',price:69.99,category:'Golf',sub:'Entrenamiento',color:'Negro / verde flúor',sku:'8489477',availability:'En stock',shipKg:3.6,img:'https://contents.mediadecathlon.com/p2492928/k$eb60a2bc33d3cbfbcfbe0a2eb88aaf6a/picture.jpg?format=auto&f=3000x0',description:'Red para golpear con maderas y hierros y bolas de verdad en casa. Abierta 300 × 250 × 200 cm; cerrada 56 × 24 × 16 cm; 3,6 kg. Poliéster y varillas de fibra de vidrio, con piquetas. Garantía 3 años. Altura no regulable.',specs:{material:'Poliéster y fibra de vidrio',weight:'3,6 kg',color:'Negro / verde flúor'}},
  ];
  async function seedShopsGolf(){
    try{if(localStorage.getItem('seed_shopsgolf1'))return 0;}catch(e){return 0;}
    let n=0;
    for(const s of SHOP_SEED){const k=shopKeyName(s.name);const r=shopRecK(k);
      if(!r){await shopSave(k,s);continue;}
      const patch={};const t=new Set([...topicsOf(r),...topicsOf(s)]);if(t.size!==topicsOf(r).length)patch.topics=[...t].join(', ');
      for(const f of Object.keys(s))if(f!=='topics'&&!clean(r[f]))patch[f]=s[f];
      if(Object.keys(patch).length)await shopSave(k,patch);}
    const now=new Date().toISOString();
    for(const d of GOLF_SEED){if(items.some(i=>i.id===d.id))continue;
      const it=JSON.parse(JSON.stringify(d));const img=it.img;delete it.img;
      Object.assign(it,{status:'pending',createdAt:now,checkedAt:now,shipping:0,discount:0,discountType:'eur',images:img?[img]:[]});
      it.history=[{at:now,price:it.price,total:calc(it).total}];
      await put('items',it);items.push(it);n++;}
    try{localStorage.setItem('seed_shopsgolf1',now);}catch(e){}
    return n;}
