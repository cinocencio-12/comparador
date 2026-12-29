// Comparador · 36-carrito.js
// «Pegar carrito» (24 dic 2026): se copia el carrito de la web de una tienda (seleccionar todo y copiar) y se pega aquí.
// Se lee EN EL MÓVIL, sin Claude: cada línea con su precio, cantidad y subtotal, el total y, si viene, el cambio a euros
// («EUR € 260.12»). Cada línea se empareja con lo que ya tienes en tu lista (mismas palabras; primero su tienda).
// Con los portes que te pide la tienda da el total real (importación e IVA si es de fuera de la UE, como en `calc`)
// y deja: actualizar precios (historial `src:'carrito'`), añadir lo que no tenías y marcar comprado con lo pagado
// repartido (precio de la línea + su parte de portes e importación).

  // ---------- leer el texto ----------
  const CT_CUR={'NTD':'TWD','NT$':'TWD','TWD':'TWD','USD':'USD','US$':'USD','$':'USD','EUR':'EUR','€':'EUR','GBP':'GBP','£':'GBP','CZK':'CZK','KČ':'CZK','PLN':'PLN','ZŁ':'PLN','JPY':'JPY','¥':'JPY','HKD':'HKD','CHF':'CHF'};
  // Primero «NTD 3190» (moneda delante); solo si no hay ninguno, «29,00 €» (detrás, sin saltar tabuladores: «31	NTD 3190» son puntos + precio).
  const CT_PRE=/(NTD|NT\$|TWD|US\$|USD|EUR|GBP|CZK|PLN|JPY|HKD|CHF|€|£|¥|\$)\s*(\d[\d.,]*)/gi;
  const CT_POST=/(\d[\d.,]*)[ \u00a0]?(€|EUR|USD|Kč|CZK|zł|PLN|NTD|TWD|GBP)(?![a-z])/gi;
  // «1.234,56», «1,234.56», «9270», «260.12», «29,00»
  function ctNum(s){s=String(s||'').trim().replace(/[.,]$/,'');if(!s)return 0;const c=s.lastIndexOf(','),d=s.lastIndexOf('.');
    if(c>=0&&d>=0)return parseFloat(c>d?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,''));
    const sep=c>=0?',':d>=0?'.':'';if(!sep)return parseFloat(s);const parts=s.split(sep);
    if(parts.length>2)return parseFloat(parts.join(''));// 1.234.567
    if(parts[1].length===3)return parseFloat(parts.join(''));// 9,270 · 1.299 = miles
    return parseFloat(parts[0]+'.'+parts[1]);}
  function ctAmounts(line){const run=(re,ci,ni)=>{const out=[];let m;re.lastIndex=0;
      while((m=re.exec(line))){const sym=(m[ci]||'').toUpperCase();const v=ctNum(m[ni]);if(v>0)out.push({v,cur:CT_CUR[sym]||'EUR',at:m.index,len:m[0].length});}return out;};
    const pre=run(CT_PRE,1,2);return pre.length?pre:run(CT_POST,2,1);}
  const ctStrip=t=>{const am=ctAmounts(t);let s=t;am.slice().reverse().forEach(a=>{s=s.slice(0,a.at)+s.slice(a.at+a.len);});return s.replace(/\s+/g,' ').trim();};
  const CT_HEAD=/^(nombre del producto|producto|productos|product|item|art[ií]culo|precio|price|cantidad|qty|quantity|total parcial|subtotal|bono|cancelar|carro de la compra|carrito|shopping cart|cart|informaci[oó]n de env[ií]o|finalizaci[oó]n|mi cesta|cesta|resumen)\b/i;
  const CT_DEL=/^(取消|删除|eliminar|quitar|borrar|remove|delete|cancelar|✕|×|x)$/i;
  const CT_TOTAL=/^(total|importe total|total a pagar|grand total|order total|total del pedido)\b/i;
  const CT_SHIP=/^(env[ií]o|gastos de env[ií]o|portes|shipping|delivery|ems|ups|dhl|fedex|correos|gls|seur)\b/i;

  function parseCart(text){
    const lines=String(text||'').replace(/\r/g,'').split('\n').map(l=>l.replace(/\s+$/,'')).map(l=>l.trim()).filter(Boolean);
    const out={lines:[],total:0,cur:'',eur:0,ship:[]};let names=[],cur=null,done=false;
    const close=()=>{if(!cur)return;const q=cur.sub&&cur.price?Math.max(1,Math.round(cur.sub/cur.price)):(cur.qty||1);
      out.lines.push({name:cur.name,variant:cur.variant,price:cur.price,cur:cur.cur,qty:q,sub:cur.sub||cur.price*q});cur=null;};
    for(const raw of lines){const l=raw.replace(/\t+/g,' \t ');const am=ctAmounts(l);const text=l.replace(/\t/g,' ').replace(/\s+/g,' ').trim();
      if(done){// tras el total: el cambio a euros y los portes que vengan
        if(am.length&&am[0].cur==='EUR'&&out.cur&&out.cur!=='EUR'&&!out.eur&&!CT_SHIP.test(text))out.eur=am[0].v;
        else if(am.length&&CT_SHIP.test(text))out.ship.push({label:ctStrip(text)||'Envío',v:am[0].v,cur:am[0].cur});
        continue;}
      if(CT_TOTAL.test(text)&&am.length){close();out.total=am[am.length-1].v;out.cur=am[am.length-1].cur;done=true;continue;}
      if(CT_SHIP.test(text)&&am.length){close();out.ship.push({label:ctStrip(text)||'Envío',v:am[0].v,cur:am[0].cur});names=[];continue;}
      if(am.length){
        if(!cur){const a0=ctAmounts(text)[0];const before=text.slice(0,a0?a0.at:0).trim();
          const name=names.length?names[names.length-1]:before;if(!name){continue;}
          cur={name,variant:names.length?before:'',price:am[0].v,cur:am[0].cur,qty:null,sub:0};names=[];
          if(am.length>1)cur.sub=am[am.length-1].v;continue;}
        cur.sub=am[am.length-1].v;continue;}
      if(/^\d{1,3}$/.test(text)){if(cur&&cur.qty==null)cur.qty=+text;continue;}
      if(CT_DEL.test(text)){close();continue;}
      if(CT_HEAD.test(text)||text.split('\t').length>3){names=[];if(cur)close();continue;}
      if(cur)close();names.push(text);}
    close();
    if(!out.cur&&out.lines.length)out.cur=out.lines[0].cur;
    if(!out.total)out.total=out.lines.reduce((s,x)=>s+x.sub,0);
    return out;}

  // ---------- emparejar con la lista ----------
  const ctToks=s=>new Set(norm(s).replace(/[^a-z0-9.\s-]/g,' ').split(/[\s-]+/).filter(t=>t&&(t.length>1||/\d/.test(t))&&!STOP.has(t)));
  function ctScore(line,it,sk){const A=ctToks(line.name+' '+line.variant),B=ctToks([it.brand,it.product,it.variant,it.group].join(' '));if(!A.size||!B.size)return 0;
    let inter=0;A.forEach(t=>{if(B.has(t))inter++;});if(inter<2)return 0;
    // un número distinto (4 pulgadas frente a 6) pesa en contra
    const nA=[...A].filter(t=>/\d/.test(t)),nB=[...B].filter(t=>/\d/.test(t));const nBad=nA.filter(t=>!B.has(t)).length&&nB.filter(t=>!A.has(t)).length;
    let s=inter/Math.min(A.size,B.size)*0.6+inter/Math.max(A.size,B.size)*0.4;if(nBad)s-=0.25;if(sk&&shopKey(it)===sk)s+=0.3;
    if((it.status||'pending')==='pending')s+=0.05;return s;}
  function ctMatch(cart,sk){const pool=items.filter(i=>i.status!=='discarded'&&!i.mergedInto&&!isUnread(i));
    const pairs=[];cart.lines.forEach((l,ix)=>pool.forEach(it=>{const s=ctScore(l,it,sk);if(s>=0.45)pairs.push({ix,id:it.id,s});}));
    pairs.sort((a,b)=>b.s-a.s);const used=new Set(),got={};
    for(const p of pairs){if(got[p.ix]!=null||used.has(p.id))continue;got[p.ix]=p.id;used.add(p.id);}
    cart.lines.forEach((l,ix)=>{l.match=got[ix]||'';l.cands=pairs.filter(p=>p.ix===ix).slice(0,5).map(p=>p.id);if(l.match&&!l.cands.includes(l.match))l.cands.unshift(l.match);});}
  function ctGuessShop(text){const t=norm(text).replace(/[^a-z0-9]/g,'');const ks=new Set(items.map(shopKey));try{Object.keys(shops||{}).forEach(k=>ks.add(k));}catch(e){}
    return [...ks].filter(k=>k&&k.length>=4&&t.includes(k)).sort((a,b)=>b.length-a.length)[0]||'';}
  const ctShopName=k=>{const it=items.find(i=>shopKey(i)===k);return it?shopOf(it):(typeof shops!=='undefined'&&shops[k]&&shops[k].name)||k;};

  // ---------- cálculo ----------
  let CT=null;// {cart,sk,rate,shipV,shipCur,out}
  const ctRate=cur=>{if(!CT)return 1;if(cur==='EUR')return 1;if(cur===CT.cart.cur&&CT.cart.eur>0)return CT.cart.total/CT.cart.eur;return FX[cur]||1;};
  function ctCalc(){const c=CT.cart,sel=c.lines.filter(l=>l.pick!=='skip');
    const goods=sel.reduce((s,l)=>s+l.sub/ctRate(l.cur),0);const ship=num(CT.shipV)>0?num(CT.shipV)/ctRate(CT.shipCur):0;
    const base=goods+ship;let vat=0,fee=0,bank=0;
    if(CT.out&&goods>0){const k=impCfg();vat=base*k.vat/100;fee=k.fee;bank=(c.cur!=='EUR')?base*k.bank/100:0;}
    const total=base+vat+fee+bank;
    sel.forEach(l=>{const g=l.sub/ctRate(l.cur);l.eurSub=g;l.share=goods?g+(total-goods)*g/goods:g;});
    return {goods,ship,vat,fee,bank,total,n:sel.length};}

  // ---------- hoja ----------
  function openCart(sk){CT={cart:null,sk:sk||'',shipV:'',shipCur:'',out:false};
    $('#ctBody').innerHTML=`<p class="hint" style="margin:0 0 8px">En la web de la tienda, abre el carrito, selecciona toda la página, copia y pégala aquí. Se lee en el móvil, sin Claude.</p>
      <textarea id="ctText" rows="6" style="width:100%" placeholder="Nombre del producto · Precio · Cantidad · Total…"></textarea>
      <div class="actions" style="margin-top:8px"><button class="btn primary small" type="button" id="ctRead">Leer carrito</button></div><div id="ctRes"></div>`;
    $('#ctBg').hidden=$('#ctSheet').hidden=false;navEnsure&&navEnsure();setTimeout(()=>{const f=$('#ctText');if(f)f.focus();},50);}
  function closeCart(){$('#ctBg').hidden=$('#ctSheet').hidden=true;CT=null;}
  function ctRead(){const txt=$('#ctText').value;const cart=parseCart(txt);
    if(!cart.lines.length){$('#ctRes').innerHTML=`<p class="miss">No he encontrado líneas con precio. Copia toda la página del carrito (con los precios) y vuelve a probar.</p>`;return;}
    CT.cart=cart;if(!CT.sk)CT.sk=ctGuessShop(txt);ctMatch(cart,CT.sk);
    const ref=items.find(i=>shopKey(i)===CT.sk);{const sr=shopRecK(CT.sk),sc=sr?clean(sr.country).toUpperCase():'';CT.out=sc&&sc!=='XX'?!EU.has(sc):!EU_CUR.has(cart.cur)||(ref?outsideEU(ref):false);}
    if(cart.ship.length){CT.shipV=numIn(cart.ship[0].v);CT.shipCur=cart.ship[0].cur;}else CT.shipCur=cart.cur;
    ctDraw();}
  function ctDraw(){const c=CT.cart;const r=ctCalc();const curs=[...new Set(['EUR',c.cur,...Object.keys(FX)])].filter(Boolean);
    const shopsK=[...new Set(items.map(shopKey))].filter(Boolean).sort((a,b)=>ctShopName(a).localeCompare(ctShopName(b)));
    const opt=(l)=>{const o=[`<option value="new"${l.pick==='new'?' selected':''}>＋ Añadir como nuevo</option>`,`<option value="skip"${l.pick==='skip'?' selected':''}>— No contar esta línea</option>`];
      const ids=[...new Set([...(l.cands||[])])];
      return ids.map(id=>{const it=items.find(i=>i.id===id);return it?`<option value="${esc(id)}"${(l.pick||l.match)===id?' selected':''}>${esc(fullName(it))} · ${esc(shopOf(it))}${it.status==='bought'?' (comprado)':it.status==='dream'?' (sueño)':''}</option>`:'';}).join('')+o.join('');};
    c.lines.forEach(l=>{if(!l.pick)l.pick=l.match||'new';});
    const rate=c.cur!=='EUR'?ctRate(c.cur):1;
    $('#ctRes').innerHTML=`<div class="fg" style="margin-top:10px"><div class="f c6"><label for="ctShop">Tienda</label><select id="ctShop"><option value="">(elige)</option>${shopsK.map(k=>`<option value="${esc(k)}"${k===CT.sk?' selected':''}>${esc(ctShopName(k))}</option>`).join('')}</select></div></div>
      <p class="hint" style="margin:8px 0">${c.lines.length} ${c.lines.length===1?'línea':'líneas'} · total del carrito ${esc(fmtNum(c.total,2))} ${esc(c.cur)}${c.cur!=='EUR'?` = ${eur(c.total/rate)} (1 € = ${esc(fmtNum(rate,2))} ${esc(c.cur)}${c.eur?', el cambio que da la tienda':', cambio de la app'})`:''}</p>
      <div class="list">${c.lines.map((l,ix)=>`<div class="buyrow" style="display:block"><div class="name">${esc(l.name)}${l.variant?` <span class="meta">· ${esc(l.variant)}</span>`:''}</div>
        <div class="meta">${l.qty} × ${esc(fmtNum(l.price,2))} ${esc(l.cur)} = <b>${eur(l.sub/ctRate(l.cur))}</b>${l.pick!=='skip'&&l.share?` · con su parte de portes e importación <b>${eur(l.share)}</b>`:''}</div>
        <select data-ctpick="${ix}" style="width:100%;margin-top:4px">${opt(l)}</select></div>`).join('')}</div>
      <div class="fg" style="margin-top:10px"><div class="f c3"><label for="ctShip">Portes que te pide</label><input id="ctShip" inputmode="decimal" value="${esc(CT.shipV)}" placeholder="2750"></div>
        <div class="f c3"><label for="ctShipCur">Moneda</label><select id="ctShipCur">${curs.map(k=>`<option${k===CT.shipCur?' selected':''}>${esc(k)}</option>`).join('')}</select></div></div>
      ${c.ship.length>1?`<div class="actions" style="margin-top:6px">${c.ship.map((s,i)=>`<button class="btn small" type="button" data-ctship="${i}">${esc(s.label)} ${esc(fmtNum(s.v,2))} ${esc(s.cur)}</button>`).join('')}</div>`:''}
      ${ctSamples()}
      <label class="selbox" style="margin-top:8px"><input type="checkbox" id="ctOut"${CT.out?' checked':''}> Fuera de la UE: sumar importación (IVA ${esc(fmtNum(impCfg().vat,0))} % + aduana ${eur(impCfg().fee)}${c.cur!=='EUR'?` + banco ${esc(fmtNum(impCfg().bank,0))} %`:''}, como en Ajustes)</label>
      <div class="miss" style="border-color:var(--tag);color:var(--fg);margin-top:8px">Productos ${eur(r.goods)} · portes ${r.ship?eur(r.ship):'<b>sin poner</b>'}${r.vat?` · IVA ${eur(r.vat)}`:''}${r.fee?` · aduana ${eur(r.fee)}`:''}${r.bank?` · banco ${eur(r.bank)}`:''} = <b>${eur(r.total)}</b> en total (estimado)</div>
      <div class="actions" style="margin-top:10px"><button class="btn small" type="button" id="ctUpd">Actualizar precios en mi lista</button><button class="btn primary small" type="button" id="ctBuy">Marcar comprado (${r.n})</button></div>`;}

  // Portes de otros pedidos de esta tienda (guardados al usar «Pegar carrito»)
  function ctSamples(){const rec=CT&&CT.sk&&shops[CT.sk];const L=rec&&Array.isArray(rec.shipSamples)?rec.shipSamples:[];if(!L.length)return '';
    return `<p class="hint" style="margin:6px 0 0">Otros pedidos aquí: ${L.slice(-3).reverse().map(x=>`${esc(new Date(x.at).toLocaleDateString('es-ES'))}: ${x.n} art. (${eur(x.goods)}) → portes ${eur(x.ship)}`).join(' · ')}</p>`;}

  // ---------- guardar ----------
  async function ctApply(buy){const c=CT.cart;if(!CT.sk){setStatus('Elige la tienda del carrito.','err');return;}
    const r=ctCalc();const now=new Date().toISOString();const store=ctShopName(CT.sk);const order='carrito-'+now.slice(0,10)+'-'+CT.sk;
    let upd=0,add=0,bought=0;
    for(const l of c.lines){if(l.pick==='skip')continue;
      const unitEur=Math.round(l.price/ctRate(l.cur)*100)/100;let it=l.pick&&l.pick!=='new'?items.find(i=>i.id===l.pick):null;
      if(it&&shopKey(it)!==CT.sk){// otra tienda: se añade la oferta de esta tienda al mismo producto
        const ref=it;it={id:uid(),product:l.name,variant:l.variant,store,group:groupName(ref),category:ref.category||'',sub:ref.sub||'',brand:ref.brand||'',platform:ref.platform||'',compat:ref.compat||'',status:'pending',images:(ref.images||[]).filter(x=>typeof x==='string'||(x&&x.u)).slice(0,1),createdAt:now,history:[]};items.push(it);add++;}
      else if(!it){it={id:uid(),product:l.name,variant:l.variant,store,group:'',status:'pending',images:[],createdAt:now,history:[]};
        const ref=items.find(i=>shopKey(i)===CT.sk);if(ref)it.url='';it.group=fullName(it);items.push(it);add++;}
      else upd++;
      it.price=numIn(unitEur);it.discount='';it.code='';
      if(l.cur!=='EUR')it.orig={...(it.orig||{}),currency:l.cur,price:l.price,rate:ctRate(l.cur),at:now};
      if(CT.out&&typeof it.outsideEU!=='boolean')it.outsideEU=true;
      it.checkedAt=now;it.checkErr='';
      (it.history=it.history||[]).push({at:now,price:unitEur,total:Math.round(calc(it).total*100)/100,avail:it.availability||'',src:'carrito'});
      if(buy){it.status='bought';it.boughtAt=now;it.qty=l.qty;it.paid=Math.round(l.share*100)/100;it.fromOrder=order;
        it.buyNote=`Carrito ${store} ${new Date().toLocaleDateString('es-ES')}: ${c.lines.length} líneas, ${eur(r.total)} en total${r.ship?` (portes ${eur(r.ship)})`:''}`;bought++;}
      await put('items',it);}
    // Los portes reales del pedido quedan en la ficha de la tienda (sirven para la próxima vez; iGUN no publica tabla)
    if(r.ship>0&&typeof shopSave==='function'){const rec=shops[CT.sk]||{};const ex=Array.isArray(rec.shipSamples)?rec.shipSamples:[];
      const smp={at:now,n:r.n,goods:Math.round(r.goods*100)/100,ship:Math.round(r.ship*100)/100,shipOrig:num(CT.shipV),cur:CT.shipCur};
      await shopSave(CT.sk,{...(rec.name?{}:{name:store}),shipSamples:[...ex,smp].slice(-10)});}
    closeCart();render();
    setStatus(buy?`Comprado: ${bought} ${bought===1?'artículo':'artículos'} de ${store} por ${eur(r.total)} en total (lo pagado repartido con portes e importación)${add?` · ${add} nuevos en tu lista`:''}.`
      :`Carrito de ${store}: ${upd} precios actualizados${add?` · ${add} añadidos`:''} · total estimado ${eur(r.total)}.`);}

  const cartBtn=()=>`<div class="actions" style="margin:0 0 10px"><button class="btn small" type="button" data-ctopen="">🛒 Pegar carrito</button></div>`;

  document.addEventListener('click',e=>{const t=e.target;
    const o=t.closest('[data-ctopen]');if(o){openCart(o.dataset.ctopen);return;}
    if(t.closest('#ctCancel')||t.id==='ctBg'){closeCart();return;}
    if(!CT)return;
    if(t.closest('#ctRead')){ctRead();return;}
    const s=t.closest('[data-ctship]');if(s){const x=CT.cart.ship[+s.dataset.ctship];CT.shipV=numIn(x.v);CT.shipCur=x.cur;ctDraw();return;}
    if(t.closest('#ctUpd')){ctApply(false);return;}
    if(t.closest('#ctBuy')){ctApply(true);return;}});
  document.addEventListener('change',e=>{if(!CT||!CT.cart)return;const t=e.target;
    if(t.dataset&&t.dataset.ctpick!=null){CT.cart.lines[+t.dataset.ctpick].pick=t.value;ctDraw();return;}
    if(t.id==='ctShop'){CT.sk=t.value;ctMatch(CT.cart,CT.sk);CT.cart.lines.forEach(l=>{l.pick=l.match||'new';});ctDraw();return;}
    if(t.id==='ctShipCur'){CT.shipCur=t.value;ctDraw();return;}
    if(t.id==='ctOut'){CT.out=t.checked;ctDraw();return;}
    if(t.id==='ctShip'){CT.shipV=t.value;ctDraw();return;}});
