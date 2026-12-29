// Comparador · 39-envios-y-promos.js
// Ficha de la tienda: varias agencias de envío (punto de recogida, a domicilio…) y promociones propias con fechas
// (Navidad, Black Friday…). Se guarda en shops[k].shipOpts = [{name,type,price,use}] y shops[k].promos = [{name,code,disc,min,from,to}].
// La agencia marcada como «la que uso» pone los portes de la tienda (rec.shipping), así vale en toda la app sin cambiar nada más.
// Las promociones no entran en el total (caducan): se enseña aparte cuánto quedaría, como los cupones.
  const SO_TYPES=[['punto','Punto de recogida'],['casa','A domicilio'],['tienda','Recogida en tienda']];
  const soTypeTxt=t=>(SO_TYPES.find(x=>x[0]===t)||['',''])[1];
  const shipOptsOf=s=>(s&&Array.isArray(s.shipOpts)?s.shipOpts:[]).filter(o=>o&&clean(o.name));
  const shipOptUsed=s=>shipOptsOf(s).find(o=>o.use)||null;
  const promosOf=s=>(s&&Array.isArray(s.promos)?s.promos:[]).filter(p=>p&&(clean(p.name)||clean(p.code)));
  const dayStr=t=>{const d=new Date(t);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
  const okDay=v=>/^\d{4}-\d{2}-\d{2}$/.test(clean(v))?clean(v):'';
  const dayTxt=v=>okDay(v)?v.slice(8)+'/'+v.slice(5,7)+'/'+v.slice(0,4):'';
  // 'on' (vigente), 'soon' (aún no empieza) u 'off' (caducada)
  function promoState(p,now){const d=dayStr(now||Date.now());if(okDay(p.to)&&d>p.to)return 'off';if(okDay(p.from)&&d<p.from)return 'soon';return 'on';}
  // «10 %», «10» → tanto por ciento; «5 €» → euros
  function promoDisc(p){const t=clean(p.disc);const n=parseIn(t.replace(/[%€\s]|eur(os)?/gi,''));if(!(n>0))return null;return /€|eur/i.test(t)?{type:'eur',n}:n<=100?{type:'pct',n}:null;}
  const promoTxt=p=>[clean(p.name),clean(p.code)&&`código ${clean(p.code)}`,promoDisc(p)?`−${clean(p.disc)}${/[%€]|eur/i.test(p.disc)?'':' %'}`:clean(p.disc),num(p.min)>0&&`desde ${eur(num(p.min))}`,okDay(p.to)&&`hasta ${dayTxt(p.to)}`].filter(Boolean).join(' · ');
  // La mejor promoción vigente de la tienda para un artículo sin comprar: {p, total}. null si no hay.
  function promoFor(it){if(it.status==='bought'||isUnread(it))return null;const after=calc(it).after;let best=null;
    for(const p of promosOf(shopRec(it))){const d=promoDisc(p);if(!d||promoState(p)!=='on'||num(p.min)>after)continue;
      const total=calc({...it,price:after,discount:d.n,discountType:d.type,code:''}).total;if(!best||total<best.total)best={p,total};}
    return best;}
  const promoLine=it=>{const b=promoFor(it);return b?`<div class="pmeta couponln promoln">🎁 Promo de la tienda: ${esc(promoTxt(b.p))} → se quedaría en <b>${eur(b.total)}</b> · comprueba que siga activa</div>`:'';};

  // ---------- hoja «Ficha de la tienda» ----------
  const soRow=(o,i)=>`<div class="so-row" style="border:1px solid var(--line,#8884);border-radius:12px;padding:10px;margin-top:8px"><div class="fg">
    <div class="f c3"><label>Agencia</label><input class="so-name" value="${esc(o.name||'')}" placeholder="GLS, PPL, Correos…"></div>
    <div class="f c2"><label>Tipo</label><select class="so-type">${[['','—'],...SO_TYPES].map(([v,l])=>`<option value="${v}"${(o.type||'')===v?' selected':''}>${l}</option>`).join('')}</select></div>
    <div class="f c1"><label>Precio €</label><input class="so-price" inputmode="decimal" value="${o.price!==''&&o.price!=null?esc(num(o.price)?numIn(num(o.price)):'0'):''}"></div></div>
    <div class="actions" style="margin-top:6px"><label class="selbox"><input type="radio" name="so_use" class="so-use"${o.use?' checked':''}> La que uso</label><button class="btn small" type="button" data-soxdel>Quitar</button></div></div>`;
  const prRow=p=>{const st=promoState(p);const has=clean(p.name)||clean(p.code);return `<div class="pr-row" style="border:1px solid var(--line,#8884);border-radius:12px;padding:10px;margin-top:8px">${has&&st!=='on'?`<span class="chip">${st==='off'?'Caducada':'Aún no empieza'}</span>`:''}<div class="fg">
    <div class="f c3"><label>Promoción</label><input class="pr-name" list="prNames" value="${esc(p.name||'')}" placeholder="Navidad, Black Friday…"></div>
    <div class="f c3"><label>Código</label><input class="pr-code" autocapitalize="characters" value="${esc(p.code||'')}"></div>
    <div class="f c3"><label>Descuento (10 % o 5 €)</label><input class="pr-disc" value="${esc(p.disc||'')}"></div>
    <div class="f c3"><label>Compra mínima €</label><input class="pr-min" inputmode="decimal" value="${num(p.min)?esc(numIn(num(p.min))):''}"></div>
    <div class="f c3"><label>Desde</label><input class="pr-from" type="date" value="${okDay(p.from)}"></div>
    <div class="f c3"><label>Hasta</label><input class="pr-to" type="date" value="${okDay(p.to)}"></div></div>
    <div class="actions" style="margin-top:6px"><button class="btn small" type="button" data-prdel>Quitar</button></div></div>`;};
  const enviosHtml=r=>`<div id="td_opts" style="grid-column:1/-1"><span class="lbl"><b>Agencias de envío a España</b></span><p class="hint">Apunta lo que cobra cada una y marca la que usas: su precio pasa a ser los portes de la tienda.</p>
      <div id="so_list">${shipOptsOf(r).map(soRow).join('')}</div><div class="actions" style="margin-top:8px"><button class="btn small" type="button" id="soAdd">+ Agencia</button></div></div>`;
  const promosHtml=r=>`<div id="td_promos" style="grid-column:1/-1"><span class="lbl"><b>Promociones y códigos</b></span><p class="hint">Con fechas, avisa sola en sus artículos mientras esté vigente. No entra en el total.</p>
      <datalist id="prNames">${['Navidad','Black Friday','Cyber Monday','Rebajas de enero','Rebajas de verano','Aniversario','Primera compra','Newsletter'].map(x=>`<option value="${x}">`).join('')}</datalist>
      <div id="pr_list">${promosOf(r).map(prRow).join('')}</div><div class="actions" style="margin-top:8px"><button class="btn small" type="button" id="prAdd">+ Promoción</button></div></div>`;
  const shipAllHtml=n=>n?`<label class="selbox" style="grid-column:1/-1"><input type="checkbox" id="td_shipAll"> Usar estos portes en TODOS sus artículos sin comprar, también en los que tienen otros apuntados</label>`:'';
  function enviosRead(){const l=[...document.querySelectorAll('#so_list .so-row')].map(r=>{const g=c=>r.querySelector(c);const pv=clean(g('.so-price').value);return {name:clean(g('.so-name').value),type:g('.so-type').value,price:pv===''?'':parseIn(pv),use:g('.so-use').checked};}).filter(o=>o.name);
    return soPick(l);}
  // Si no hay ninguna marcada, la más barata con precio que no sea recoger en la propia tienda.
  function soPick(l){if(l.length&&!l.some(o=>o.use&&o.price!=='')){l.forEach(o=>{o.use=false;});const c=l.filter(o=>o.price!==''&&o.type!=='tienda').sort((a,b)=>num(a.price)-num(b.price))[0];if(c)c.use=true;}return l;}
  const promosRead=()=>[...document.querySelectorAll('#pr_list .pr-row')].map(r=>{const v=c=>clean(r.querySelector(c).value);return {name:v('.pr-name'),code:v('.pr-code'),disc:v('.pr-disc'),min:v('.pr-min')?parseIn(v('.pr-min')):0,from:okDay(v('.pr-from')),to:okDay(v('.pr-to'))};}).filter(p=>p.name||p.code);
  // Pone en `rec` lo de la hoja (lo llama «Guardar» de la ficha).
  function enviosSave(rec){if($('#td_opts')){rec.shipOpts=enviosRead();const u=shipOptUsed(rec);if(u&&u.price!==''&&num(u.price)>0)rec.shipping=numIn(num(u.price));}if($('#td_promos'))rec.promos=promosRead();}
  // Quita los portes propios (y el envío gratis desde, si la tienda lo tiene) para que manden los de la tienda. Lo comprado no se toca.
  async function shipToAll(k){const s=shopRecK(k);if(!s||!(num(s.shipping)>0||s.freeAlways==='1'||s.shipMode==='weight'))return 0;let n=0;
    for(const i of items.filter(i=>!i._owner&&shopKey(i)===k&&!['bought','discarded'].includes(i.status))){const fs=['shipping',...(num(s.freeFrom)>0?['freeFrom']:[])].filter(f=>num(i[f])>0);if(!fs.length)continue;
      for(const f of fs){i[f]=0;if(i.orig){i.orig[f]=0;if(f==='shipping'){i.orig.shipCurrency='EUR';i.orig.shipRate=1;}}if(i.inherited)delete i.inherited[f];}
      if(i.inherited&&!Object.keys(i.inherited).length)delete i.inherited;await put('items',i);n++;}
    return n;}
  document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;
    if(t.closest('#soAdd')){$('#so_list').insertAdjacentHTML('beforeend',soRow({}));return;}
    if(t.closest('#prAdd')){$('#pr_list').insertAdjacentHTML('beforeend',prRow({}));return;}
    if(t.closest('[data-soxdel]')){t.closest('.so-row').remove();return;}
    if(t.closest('[data-prdel]'))t.closest('.pr-row').remove();});
  // El campo «Portes» enseña al momento el precio de la agencia marcada.
  document.addEventListener('input',e=>{const r=e.target.closest&&e.target.closest('.so-row');if(!r)return;const u=document.querySelector('#so_list .so-use:checked');if(!u)return;const v=clean(u.closest('.so-row').querySelector('.so-price').value);if(v&&$('#td_shipping'))$('#td_shipping').value=v;});

  // Resumen en «Tiendas»: agencias y promociones (las caducadas no salen).
  function enviosChips(k){const s=shopRecK(k);if(!s)return '';const o=shipOptsOf(s).filter(x=>x.price!==''&&x.price!=null),p=promosOf(s).filter(x=>promoState(x)!=='off');
    return (o.length?`<div class="hint so-sum" style="margin-top:4px">🚚 ${o.map(x=>`${x.use?'<b>':''}${esc(x.name)}${x.type&&x.type!=='casa'?` (${esc(soTypeTxt(x.type).toLowerCase())})`:''} ${num(x.price)>0?eur(num(x.price)):'gratis'}${x.use?' ✓</b>':''}`).join(' · ')}</div>`:'')
      +p.map(x=>`<div class="hint pr-sum" style="margin-top:4px">🎁 ${promoState(x)==='soon'?`Desde el ${esc(dayTxt(x.from))}: `:''}${esc(promoTxt(x))}</div>`).join('');}

  // ---------- por las notas (para el conector, que aún no tiene estos campos) ----------
  // «Envío: GLS ParcelShop | punto | 9,77» y «Promo: Navidad | XMAS10 | 10 % | 2026-12-01 | 2026-12-31» en las notas de una tienda
  // pasan solas a sus agencias y promociones y se quitan de la nota.
  let shopImpBusy=false,shopImpTimer=null;
  async function shopImport(){if(shopImpBusy)return 0;shopImpBusy=true;let n=0;try{
    for(const k of Object.keys(shops)){const s=shopRecK(k);if(!s||!/^\s*(env[ií]o|promo):.*\|/im.test(String(s.notes||'')))continue;
      const opts=shipOptsOf(s).map(o=>({...o})),promos=promosOf(s).map(p=>({...p})),keep=[];let c=0,so=0;
      for(const l of String(s.notes).split('\n')){const m=l.match(/^\s*(env[ií]o|promo):\s*(.+\|.+)$/i);const f=m?m[2].split('|').map(clean):[];
        if(m&&/^env/i.test(m[1])&&f.length>=3&&f[0]&&/^\d+([.,]\d+)?\s*€?$/.test(f[2])){const o={name:f[0],type:SO_TYPES.some(t=>t[0]===f[1])?f[1]:'',price:parseIn(f[2].replace('€','').trim()),use:false};
          const ix=opts.findIndex(x=>norm(x.name)===norm(o.name)&&(x.type||'')===o.type);if(ix>=0)opts[ix]={...opts[ix],price:o.price};else opts.push(o);c++;so++;}
        else if(m&&/^promo/i.test(m[1])&&f[0]){const p={name:f[0],code:f[1]||'',disc:f[2]||'',min:0,from:okDay(f[3]),to:okDay(f[4])};
          const ix=promos.findIndex(x=>norm(x.name)===norm(p.name)&&norm(x.code)===norm(p.code));if(ix>=0)promos[ix]=p;else promos.push(p);c++;}
        else keep.push(l);}
      if(!c)continue;const patch={notes:keep.join('\n').trim(),shipOpts:soPick(opts),promos};const u=shipOptUsed(patch);if(so&&u&&num(u.price)>0)patch.shipping=numIn(num(u.price));
      await shopSave(k,patch);n+=c;}
    }finally{shopImpBusy=false;}return n;}
  function shopImportSoon(){clearTimeout(shopImpTimer);shopImpTimer=setTimeout(()=>shopImport().then(n=>{if(n)render();}).catch(()=>{}),1200);}
