// Revisión › «Revisar monedas»: cada fila dice por qué sale y se arregla ahí mismo (pedido por Carlos, 1 ene 2027: «no veo dónde editar»).
// Lo que decide qué sale es curSuspects (js/10). Comparte el ámbito global con el resto (ver js/LEEME.md).
  // Pone precio y moneda como los da la web, convierte a euros y corrige el historial en la misma proporción.
  async function curApply(it,price,cur){const o=it.orig,before=calc(it).total,ship=o?num(o.shipping):num(it.shipping),free=o?num(o.freeFrom):num(it.freeFrom);
    const sc=o&&o.shipCurrency&&o.shipCurrency!==o.currency?o.shipCurrency:cur,same=Math.abs((o?num(o.price):num(it.price))-price)<0.005&&(o?o.currency:'EUR')===cur;
    if(!same){it.price=price;it.shipping=ship;it.freeFrom=free;if(it.discountType==='eur'&&o)it.discount=o.discount||it.discount;
      if(cur==='EUR'&&sc==='EUR')it.orig=null;convertItem(it,cur,sc);const f=before>0?calc(it).total/before:1;
      if(Math.abs(f-1)>0.0001){(it.history||[]).forEach(h=>{h.price=r2(h.price*f);if(h.total)h.total=r2(h.total*f);});if(it.status==='bought'&&it.paid)it.paid=r2(it.paid*f);}}
    it.curChecked=true;await put('items',it);return !same;}
  function curWhy(it){const o=it.orig,g=o?'':guessCur(it);
    if(o)return `La web lo da en <b>${fmtCur(o.price,o.currency)}</b> y lo he pasado a <b>${eur(num(it.price))}</b>. ¿Es correcto?`;
    return g?`Está guardado como <b>${eur(num(it.price))}</b>, pero parece que la tienda cobra en <b>${esc(g)}</b>.`:`<b>${eur(num(it.price))}</b> es un precio muy alto: comprueba que sean euros.`;}
  const curBox=it=>{const o=it.orig,c=o?o.currency:(guessCur(it)||'EUR');
    return `<div class="curbox" data-curid="${it.id}"><p>${curWhy(it)}</p><div class="cured"><label>En la web pone <input inputmode="decimal" class="cur-p" value="${esc(numIn(o?o.price:it.price))}" aria-label="Precio que pone en la web"></label><select class="cur-c" aria-label="Moneda de la web">${curOpts(c)}</select><span class="cur-e" role="status">= ${eur(o||c==='EUR'?num(it.price):toEur(num(it.price),c))}</span></div><div class="pacts"><button class="btn small primary" type="button" data-curok>${g0(it)}</button></div></div>`;};
  const g0=it=>it.orig||!guessCur(it)?'Está bien':'Corregir';
  (()=>{const upd=e=>{const b=e.target.closest&&e.target.closest('.curbox');if(!b)return;const p=parseIn(b.querySelector('.cur-p').value),c=b.querySelector('.cur-c').value,it=items.find(i=>i.id===b.dataset.curid);if(!it)return;
      const o=it.orig,same=Math.abs((o?num(o.price):num(it.price))-p)<0.005&&(o?o.currency:'EUR')===c;b.querySelector('.cur-e').textContent='= '+eur(same?num(it.price):toEur(p,c));b.querySelector('[data-curok]').textContent=same?'Está bien':'Corregir';};
    document.addEventListener('input',upd);document.addEventListener('change',upd);
    document.addEventListener('click',async e=>{const k=e.target.closest&&e.target.closest('[data-curok]');if(!k)return;const b=k.closest('.curbox'),it=items.find(i=>i.id===b.dataset.curid);if(!it)return;
      const p=parseIn(b.querySelector('.cur-p').value);if(!(p>0)){setStatus('Escribe el precio que pone en la web.','err');return;}k.disabled=true;
      const ch=await curApply(it,p,b.querySelector('.cur-c').value);render();setStatus(ch?`Corregido: ${fullName(it)} · ${eur(num(it.price))}.`:`Moneda revisada: ${fullName(it)}. No volverá a salir.`);});})();
