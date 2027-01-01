// Pedido por Carlos (1 ene 2027): 1) recoger en la tienda sin portes, por artículo (`pick`) o siempre en una tienda (`pickup:'yo'`);
// 2) en la ficha de la tienda: favorita, vendedores favoritos y notas de portes; 3) la ficha de la tienda a mano: junto a «Tienda» en el
// editor, en cada oferta y en Inicio («Mis tiendas»). Comparte el ámbito global con el resto (ver js/LEEME.md).
  // ---------- recoger en la tienda ----------
  // Lo marcado en el artículo manda ('1' recojo, '0' me lo envían); si no, lo que diga la tienda. Lo ya comprado no cambia por la tienda.
  const isPick=it=>it.pick==='1'||(it.pick!=='0'&&it.status!=='bought'&&(shopRec(it)||{}).pickup==='yo');
  const pickForm=()=>{const on=F('fPick').checked,yo=(shopRec({store:F('fStore').value,url:F('fUrl').value})||{}).pickup==='yo';return on?'1':yo?'0':'';};
  let pickTouched=false;
  function pickSync(it){pickTouched=!!(it&&it.product);F('fPick').checked=!!(it&&it.product)&&isPick(it);}
  F('fPick').addEventListener('change',()=>{pickTouched=true;shipShopHint();});
  F('fStore').addEventListener('input',()=>{if(!pickTouched)F('fPick').checked=(shopRec({store:F('fStore').value,url:F('fUrl').value})||{}).pickup==='yo';});
  // ---------- ficha de la tienda: favorita y vendedores ----------
  const sellersOf=s=>(s&&Array.isArray(s.sellers)?s.sellers:[]).filter(x=>x&&clean(x.name));
  const slRow=x=>`<div class="sl-row"><div class="sl-top"><input class="sl-name" value="${esc(x.name||'')}" placeholder="Nombre" aria-label="Nombre del vendedor"><label class="spchip"><input type="checkbox" class="sl-fav" ${x.fav?'checked':''}><span>⭐ Favorito</span></label><button class="btn small" type="button" data-sldel aria-label="Quitar vendedor">✕</button></div><input class="sl-contact" value="${esc(x.contact||'')}" placeholder="Teléfono, WhatsApp, correo o usuario" aria-label="Contacto"><textarea class="sl-note" rows="2" placeholder="Notas: qué lleva, horario, trato, descuentos…" aria-label="Notas del vendedor">${esc(x.note||'')}</textarea></div>`;
  const shopFavHtml=r=>`<label class="selbox" style="grid-column:1/-1"><input type="checkbox" id="td_fav" ${r.fav==='1'?'checked':''}> ⭐ Tienda favorita (sale la primera en Inicio y en Tiendas)</label>`;
  const shopSellersHtml=r=>`<div style="grid-column:1/-1"><h3 class="lh">👤 Vendedores favoritos</h3><div id="sl_list">${sellersOf(r).map(slRow).join('')}</div><div class="actions" style="margin-top:8px"><button class="btn small" type="button" id="slAdd">+ Vendedor</button></div></div>`;
  function shopExtraSave(rec){if($('#td_fav'))rec.fav=$('#td_fav').checked?'1':'';
    if($('#sl_list'))rec.sellers=[...document.querySelectorAll('#sl_list .sl-row')].map(r=>({name:clean(r.querySelector('.sl-name').value),contact:clean(r.querySelector('.sl-contact').value),note:r.querySelector('.sl-note').value.trim(),fav:r.querySelector('.sl-fav').checked})).filter(x=>x.name);}
  // Resumen en «Tiendas»: recogida, dirección (con mapa), notas de portes y vendedores (favoritos primero)
  function shopExtraChips(r){const l=sellersOf(r).slice().sort((a,b)=>(b.fav?1:0)-(a.fav?1:0));const o=[];
    if(r.pickup==='yo'||r.pickup==='si')o.push(`🏬 ${r.pickup==='yo'?'Recoges tú: sin portes':'Se puede recoger en tienda'}`);
    if(r.address)o.push(`📍 <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.address)}" target="_blank" rel="noopener">${esc(r.address)}</a>`);
    if(r.support)o.push(`🕒 ${esc(r.support)}`);if(r.shipNotes)o.push(`🚚 ${esc(r.shipNotes)}`);
    l.forEach(x=>o.push(`${x.fav?'⭐':'👤'} <b>${esc(x.name)}</b>${x.contact?' · '+esc(x.contact):''}${x.note?' · '+esc(x.note):''}`));
    return o.length?`<div class="shopx">${o.map(x=>`<div>${x}</div>`).join('')}</div>`:'';}
  document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;
    if(t.closest('#slAdd')){$('#sl_list').insertAdjacentHTML('beforeend',slRow({fav:true}));const i=[...document.querySelectorAll('.sl-name')].pop();if(i)i.focus();return;}
    if(t.closest('[data-sldel]')){t.closest('.sl-row').remove();return;}
    if(t.closest('#fShopCard')){const d={store:F('fStore').value,url:F('fUrl').value},k=shopKey(d);if(!k){F('fStore').focus();setStatus('Escribe primero la tienda.','err');return;}openShop(k,false);
      if(!clean($('#td_name').value))$('#td_name').value=clean(d.store);navEnsure();return;}
    if(t.closest('#hShopsAll')){setNav('explore');tab='shops';render();window.scrollTo(0,0);return;}
    if(t.closest('#hShopNew')){openShop('',true);navEnsure();}});
  // ---------- Inicio: «Mis tiendas» (favoritas y, después, donde más cosas tienes pendientes) ----------
  function shopsHome(){const n=new Map();items.forEach(i=>{if((i.status||'pending')!=='pending')return;const k=shopKey(i);if(k)n.set(k,(n.get(k)||0)+1);});
    const nm=k=>(shopRecK(k)||{}).name||shopOf(items.find(i=>shopKey(i)===k)||{store:k}),fav=k=>(shopRecK(k)||{}).fav==='1'?1:0;
    const l=[...new Set([...n.keys(),...Object.keys(shops).filter(k=>shopRecK(k)&&fav(k))])].sort((a,b)=>fav(b)-fav(a)||(n.get(b)||0)-(n.get(a)||0)).slice(0,Math.max(6,Object.keys(shops).filter(k=>shopRecK(k)&&fav(k)).length));
    return `<section class="hmod"><h2>Mis tiendas<button type="button" id="hShopsAll">Ver todas</button></h2><div class="shrow">${l.map(k=>{const r=shopRecK(k);return `<button type="button" class="shcard" data-shopcard="${esc(k)}"><b>${fav(k)?'⭐ ':''}${esc(nm(k))}</b><small>${n.get(k)?`${n.get(k)} por comprar`:'nada pendiente'}${r?r.pickup==='yo'?' · recoges tú':num(r.shipping)?` · portes ${eur(num(r.shipping))}`:'':' · sin ficha'}</small></button>`;}).join('')}<button type="button" class="shcard add" id="hShopNew"><b>＋ Nueva</b><small>Portes, dirección, vendedores…</small></button></div></section>`;}
