// Editor, campo «Envío»: botón «De la tienda» que copia los portes de la ficha de la tienda (pedido por Carlos, 1 ene 2027), y una línea
// que dice qué se aplica si se deja vacío. Con tarifa por peso usa el peso escrito en el formulario. No toca nada hasta pulsar.
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).
  const shipDraft=()=>({store:F('fStore').value,url:F('fUrl').value,shipKg:F('fShipKg').value,shipDims:F('fShipDims').value,specs:{weight:(F('sp_weight')||{}).value}});
  // Lo que da la ficha de la tienda para lo que hay en el formulario: {price} | {free} | {why: por qué no hay dato}
  function shipFromShop(){const d=shipDraft(),name=clean(d.store);if(!name)return {why:'Escribe primero la tienda.'};
    const s=shopRec(d);if(!s)return {why:`${name} no tiene ficha de tienda todavía.`};const n=clean(s.name)||name;
    if(s.freeAlways==='1')return {free:true,n};
    if(s.shipMode==='weight'){const t=tableOf(d);if(t&&!t.over)return {price:t.price,n,how:tableSrc(t)};
      return {n,why:!hasTable(d)?`${n} cobra según el peso y su ficha no tiene tabla.`:t?`El peso pasa del último tramo de ${n}.`:`${n} cobra según el peso: escribe «Peso para envío».`};}
    if(num(s.shipping)>0){const u=shipOptUsed(s);return {price:num(s.shipping),n,how:u&&Math.abs(num(u.price)-num(s.shipping))<0.005?u.name:''};}
    return {n,why:`La ficha de ${n} no tiene portes.`};}
  const shipShopCovers=()=>{const r=shipFromShop();return !!(r.free||r.price>0);};
  function shipShopHint(){const h=$('#shipShopHint');if(!h)return;const r=shipFromShop(),own=num(F('fShip').value)>0;$('#shipShop').hidden=!clean(F('fStore').value);
    h.textContent=F('fPick').checked?'Lo recoges tú: 0 € de portes'+(own?' (el importe escrito no se suma).':'.'):own?'':r.free?`Envío gratis según la ficha de ${r.n}.`:r.price>0?`Vacío = ${eur(r.price)} de la ficha de ${r.n}.`:'';}
  $('#shipShop').addEventListener('click',()=>{const r=shipFromShop(),h=$('#shipShopHint');
    if(r.price>0){F('fShip').value=fmtIn(r.price);F('fShipCur').value='EUR';cpInh.delete('shipping');curPreview();markMissing();h.textContent=`Copiado de la ficha de ${r.n}: ${eur(r.price)}${r.how?` (${r.how})`:''}. Pulsa Guardar.`;return;}
    h.textContent=r.free?`Envío gratis según la ficha de ${r.n}: déjalo vacío.`:r.why;});
  ['fStore','fUrl','fShip','fShipKg','fShipDims'].forEach(id=>F(id).addEventListener('input',shipShopHint));
