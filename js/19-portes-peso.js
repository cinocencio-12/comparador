// Comparador · 19-portes-peso.js
// Tarifas de envío por tramos de peso (y peso volumétrico), por zona y forma de pago, en la ficha de la tienda.
// Ejemplo típico (tiendas checas y polacas): «World 4: España, Portugal… · 0-3 kg 29 € · 3,01-10 kg 32,80 €…».
// Si la tienda cobra «según peso» y tiene tabla, los portes de cada artículo salen de su peso; y en «Tiendas»
// se calcula lo que costaría el envío de todo lo pendiente junto (un solo paquete, un solo tramo).
// Todo se calcula en el móvil: no usa Claude ni ningún servicio de fuera.

  // País al que se envía (por ahora siempre España; se puede cambiar con localStorage 'destCountry').
  const destCountry=()=>{try{return clean(localStorage.getItem('destCountry')||'').toUpperCase()||'ES';}catch(e){return 'ES';}};

  // «818 g», «1,33 kg», «1.2kg», «2 lb», «0,9» (se entiende kg) → kg. 0 si no se entiende.
  function kgOf(v){if(typeof v==='number')return v>0?v:0;const t=clean(v).toLowerCase().replace(/\s+/g,' ');if(!t)return 0;
    const m=t.match(/(\d+(?:[.,]\d+)?)\s*(kg|kilos?|g|gr|gramos?|grams?|lbs?|libras?|oz)?\b/);if(!m)return 0;
    const n=parseFloat(m[1].replace(',','.'));if(!(n>0))return 0;const u=m[2]||'kg';
    if(/^(g|gr|gramos?|grams?)$/.test(u))return n/1000;if(/^(lbs?|libras?)$/.test(u))return n*0.4536;if(u==='oz')return n*0.02835;return n;}
  // «60x40x30», «60 × 40 × 30 cm» → [60,40,30] (cm).
  function dimsOf(v){const m=clean(v).replace(/,/g,'.').match(/(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)/i);return m?[+m[1],+m[2],+m[3]]:null;}

  // Peso real del artículo: el «peso para envío» que se haya puesto, o el de la ficha técnica.
  function itemKg(it){const a=kgOf(it.shipKg);if(a>0)return {kg:a,src:'peso para envío'};const b=kgOf((it.specs||{}).weight);if(b>0)return {kg:b,src:'peso de la ficha técnica'};return null;}
  // Peso que cobra la tienda: el mayor entre el real y el volumétrico (si hay medidas y divisor), más el embalaje.
  function billKg(it,s){const r=itemKg(it);if(!r)return null;let kg=r.kg,vol=0;const d=dimsOf(it.shipDims),div=num((s||{}).volDiv);
    if(d&&div>0){vol=d[0]*d[1]*d[2]/div;if(vol>kg)kg=vol;}
    return {kg:kg+Math.max(0,num((s||{}).tareKg)),real:r.kg,vol,src:r.src,tare:Math.max(0,num((s||{}).tareKg))};}

  // Zonas de la tienda que valen para el país de destino (una zona sin países vale para todos).
  const ratesOf=s=>(s&&Array.isArray(s.shipRates)?s.shipRates:[]).filter(z=>z&&Array.isArray(z.bands)&&z.bands.length);
  function zonesFor(s,dest){dest=dest||destCountry();const zs=ratesOf(s);const own=zs.filter(z=>(z.countries||[]).map(c=>String(c).toUpperCase()).includes(dest));
    return own.length?own:zs.filter(z=>!(z.countries||[]).length);}
  // Precio del tramo para un peso: el primer tramo cuyo «hasta» cubre el peso. null si pasa del último.
  function bandFor(z,kg){const b=[...z.bands].filter(x=>num(x.to)>0).sort((a,b)=>num(a.to)-num(b.to));const prev=i=>i?num(b[i-1].to):0;
    for(let i=0;i<b.length;i++)if(kg<=num(b[i].to)+1e-9)return {from:prev(i),to:num(b[i].to),price:num(b[i].price)};return null;}
  // Portes para un peso en una tienda: entre las zonas que valen (p. ej. prepago y contra reembolso), la más barata.
  function weightShip(s,kg){let best=null;for(const z of zonesFor(s)){const b=bandFor(z,kg);if(b&&(!best||b.price<best.price))best={...b,zone:z.name||'',pay:z.pay||''};}return best;}
  // Portes de un artículo por la tabla de su tienda (solo si la tienda cobra «según peso» y tiene tabla).
  function shipByTable(it){const s=shopRec(it);if(!s||s.shipMode!=='weight'||!zonesFor(s).length)return null;const w=billKg(it,s);if(!w)return null;
    const b=weightShip(s,w.kg);return b?{...b,...w}:{over:true,...w};}
  const hasTable=it=>{const s=shopRec(it);return !!s&&s.shipMode==='weight'&&zonesFor(s).length>0;};
  const kgN=n=>fmtNum(n,2).replace(/,00$/,'').replace(/(,\d)0$/,'$1');
  const kgTxt=kg=>kgN(kg)+' kg';
  const PAY_TXT={pre:'prepago',cod:'contra reembolso'};
  function tableSrc(t){if(!t)return '';if(t.over)return `sin dato: ${kgTxt(t.kg)} pasa del último tramo de la tabla`;
    return `tabla por peso: ${kgTxt(t.kg)}${t.vol>t.real?' (volumétrico)':''}${t.tare?` con embalaje`:''} → tramo ${kgN(t.from)}–${kgN(t.to)} kg${t.zone?` · ${t.zone}`:''}${t.pay?` · ${PAY_TXT[t.pay]||t.pay}`:''}`;}

  // Envío de un pedido con varios artículos de la misma tienda: se suman los pesos y se cobra un solo tramo.
  // Devuelve {price, kg, n, sep (lo que costarían por separado), sinPeso: artículos sin peso} o null.
  function orderShip(list){if(!list.length)return null;const s=shopRec(list[0]);if(!s||s.shipMode!=='weight'||!zonesFor(s).length)return null;
    let kg=0,sep=0,n=0;const sinPeso=[];for(const i of list){const w=billKg(i,s);if(!w){sinPeso.push(i);continue;}const real=w.kg-w.tare;kg+=real;n++;const b=weightShip(s,w.kg);sep+=b?b.price:0;}
    if(!n)return {sinPeso,n:0};kg+=Math.max(0,num(s.tareKg));const b=weightShip(s,kg);return {price:b?b.price:null,band:b,kg,n,sep,sinPeso};}

  // ---------- Leer una tabla pegada (texto copiado de la web de la tienda) ----------
  // Entiende «0-3 kg 29,00 €», «3,01-10 kg 32,80 €», «hasta 2 kg: 5,90 €», «< 1 kg 4,50 €» y bloques por zona
  // («World 4: Delivery to Latvia, …, Spain, Portugal using payment in advance»). Sin internet ni Claude.
  const CTRY=[['ES',/\b(spain|espa[ñn]a|españa)\b/],['PT',/\bportugal\b/],['FR',/\b(france|francia)\b/],['DE',/\b(germany|alemania|deutschland)\b/],['IT',/\b(italy|italia)\b/],
    ['NL',/\b(netherlands|holland|pa[íi]ses bajos|holanda)\b/],['BE',/\b(belgium|b[ée]lgica)\b/],['LU',/\b(luxembourg|luxemburgo)\b/],['IE',/\b(ireland|irlanda)\b/],['AT',/\b(austria)\b/],
    ['PL',/\b(poland|polonia)\b/],['CZ',/\b(czech|czechia|chequia|rep[úu]blica checa)\b/],['SK',/\b(slovakia|eslovaquia)\b/],['HU',/\b(hungary|hungr[íi]a)\b/],['SI',/\b(slovenia|eslovenia)\b/],
    ['HR',/\b(croatia|croacia)\b/],['RO',/\b(romania|ruman[íi]a)\b/],['BG',/\b(bulgaria)\b/],['GR',/\b(greece|grecia)\b/],['CY',/\b(cyprus|chipre)\b/],['MT',/\b(malta)\b/],
    ['DK',/\b(denmark|dinamarca)\b/],['SE',/\b(sweden|suecia)\b/],['FI',/\b(finland|finlandia)\b/],['EE',/\b(estonia)\b/],['LV',/\b(latvia|letonia)\b/],['LT',/\b(lithuania|lituania)\b/]];
  const n2=x=>parseFloat(String(x).replace(/\s/g,'').replace(',','.'));
  function parseBands(t){const out=[];const re=/(?:(?:hasta|up to|до|do|<|≤|max\.?)\s*)?(?:(\d+(?:[.,]\d+)?)\s*(?:kg)?\s*[-–—]\s*)?(\d+(?:[.,]\d+)?)\s*kg\b[\s:|\t]*(?:[^\d\n]{0,12})?(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:€|eur|euros?)?/gi;let m;
    while((m=re.exec(t))){const to=n2(m[2]),price=n2(m[3]);if(to>0&&price>=0&&!out.some(b=>b.to===to))out.push({to,price});}
    return out.sort((a,b)=>a.to-b.to);}
  function parseRates(text){const t=String(text||'').replace(/ /g,' ');
    // Bloques por zona: «World 4: …», «Zona 2 …», «Zone 1 …». Si no hay, todo es una sola tabla.
    const parts=t.split(/(?=\b(?:world|zone|zona|z[óo]na)\s*\d+\b)/i).filter(p=>p.trim());
    const zones=[];for(const p of parts){const bands=parseBands(p);if(!bands.length)continue;
      const head=(p.match(/^\s*((?:world|zone|zona|z[óo]na)\s*\d+)/i)||[])[1]||'';
      const low=p.toLowerCase();const countries=CTRY.filter(([,r])=>r.test(low)).map(([c])=>c);
      const pay=/(cash on delivery|reembolso|dob[íi]rk|pobranie|\bcod\b)/i.test(p)?'cod':/(in advance|prepago|card payment|bank transfer|tarjeta|transferencia|prepaid)/i.test(p)?'pre':'';
      zones.push({name:clean(head),countries,pay,bands});}
    return zones;}

  // ---------- Hoja «Ficha de la tienda»: editor de la tabla ----------
  const zoneHtml=(z,i,on)=>`<div class="ratezone" data-zone="${i}" style="border:1px solid ${on?'var(--accent,#a78bfa)':'var(--line,#8884)'};border-radius:12px;padding:10px;margin-top:8px">
    ${on?`<div class="chip" style="display:inline-block;margin-bottom:6px">✓ Es la que se usa para ${esc(destCountry())}</div>`:''}<div class="fg"><div class="f c2"><label>Zona</label><input class="rz-name" value="${esc(z.name||'')}" placeholder="World 4"></div>
    <div class="f c2"><label>Países (códigos)</label><input class="rz-ctry" value="${esc((z.countries||[]).join(', '))}" placeholder="ES, PT (vacío = todos)"></div>
    <div class="f c2"><label>Forma de pago</label><select class="rz-pay">${[['','Cualquiera'],['pre','Prepago'],['cod','Contra reembolso']].map(([v,l])=>`<option value="${v}"${(z.pay||'')===v?' selected':''}>${l}</option>`).join('')}</select></div></div>
    <div class="rz-bands">${(z.bands||[]).map(b=>bandRow(b)).join('')}</div>
    <div class="actions" style="margin-top:6px"><button class="btn small" type="button" data-rzadd>+ Tramo</button><button class="btn small" type="button" data-rzdel>Quitar zona</button></div></div>`;
  const bandRow=b=>`<div class="rz-band" style="display:flex;gap:6px;align-items:center;margin-top:6px"><span class="hint">hasta</span><input class="rz-to" inputmode="decimal" style="width:80px" value="${b&&num(b.to)?esc(numIn(num(b.to))):''}"><span class="hint">kg</span><input class="rz-price" inputmode="decimal" style="width:90px" value="${b&&b.price!==''&&b.price!=null?esc(numIn(num(b.price))):''}"><span class="hint">€</span><button class="btn small" type="button" data-rzx aria-label="Quitar tramo">✕</button></div>`;
  // Primero las zonas que se usan para el destino, marcadas; luego el resto.
  function zonesSorted(zs){const act=new Set(zonesFor({shipRates:zs}));return [...zs.filter(z=>act.has(z)).map(z=>[z,true]),...zs.filter(z=>!act.has(z)).map(z=>[z,false])];}
  function ratesHtml(r){const zs=Array.isArray(r.shipRates)?r.shipRates:[];
    return `<div id="td_rates" style="grid-column:1/-1"${r.shipMode==='weight'?'':' hidden'}>
      <span class="lbl"><b>Tarifa por peso</b></span><p class="hint">Cada tramo: hasta cuántos kg y cuánto cuesta. Se usa la zona de España (${esc(destCountry())}); si hay varias (prepago y contra reembolso), la más barata.</p>
      <div id="td_zones">${zonesSorted(zs).map(([z,on],i)=>zoneHtml(z,i,on)).join('')}</div>
      <div class="actions" style="margin-top:8px"><button class="btn small" type="button" id="td_zoneAdd">+ Zona</button></div>
      <details style="margin-top:8px"><summary class="hint">Pegar la tabla de la web</summary><textarea id="td_paste" rows="4" placeholder="Copia la tabla de portes de la web (con sus zonas) y pégala aquí"></textarea><button class="btn small" type="button" id="td_pasteGo" style="margin-top:6px">Leer tabla</button></details>
      <div class="fg" style="margin-top:8px"><div class="f c3"><label for="td_tareKg">Embalaje (kg, opcional)</label><input id="td_tareKg" inputmode="decimal" value="${esc(r.tareKg||'')}" placeholder="0"></div>
      <div class="f c3"><label for="td_volDiv">Divisor volumétrico (opcional)</label><input id="td_volDiv" inputmode="numeric" value="${esc(r.volDiv||'')}" placeholder="5000"></div></div></div>`;}
  function ratesRead(){return [...document.querySelectorAll('#td_zones .ratezone')].map(z=>({name:clean(z.querySelector('.rz-name').value),
    countries:clean(z.querySelector('.rz-ctry').value).toUpperCase().split(/[\s,;]+/).filter(c=>/^[A-Z]{2}$/.test(c)),pay:z.querySelector('.rz-pay').value,
    bands:[...z.querySelectorAll('.rz-band')].filter(b=>clean(b.querySelector('.rz-price').value)!=='').map(b=>({to:parseIn(b.querySelector('.rz-to').value),price:parseIn(b.querySelector('.rz-price').value)})).filter(b=>num(b.to)>0).sort((a,b)=>a.to-b.to)}))
    .filter(z=>z.bands.length);}
  document.addEventListener('change',e=>{if(e.target.id!=='td_shipMode')return;const box=$('#td_rates');if(box)box.hidden=e.target.value!=='weight';});
  document.addEventListener('click',e=>{const t=e.target;
    if(t.closest('#td_zoneAdd')){$('#td_zones').insertAdjacentHTML('beforeend',zoneHtml({name:'',countries:[destCountry()],bands:[{},{}]},$('#td_zones').children.length));return;}
    if(t.closest('[data-rzadd]')){t.closest('.ratezone').querySelector('.rz-bands').insertAdjacentHTML('beforeend',bandRow());return;}
    if(t.closest('[data-rzdel]')){t.closest('.ratezone').remove();return;}
    if(t.closest('[data-rzx]')){t.closest('.rz-band').remove();return;}
    if(t.closest('#td_pasteGo')){const zs=parseRates($('#td_paste').value);if(!zs.length){setStatus('No he encontrado tramos en el texto («0-3 kg 29,00 €»…).','err');return;}
      $('#td_zones').innerHTML=zonesSorted(zs).map(([z,on],i)=>zoneHtml(z,i,on)).join('');const ok=zonesFor({shipRates:zs}).length;
      setStatus(`Leídas ${zs.length} ${zs.length===1?'zona':'zonas'} con ${zs.reduce((s,z)=>s+z.bands.length,0)} tramos.${ok?'':' Ninguna es para España: revisa los países.'} Revisa y guarda.`,ok?'':'err');}});

  // Resumen para «Tiendas»: tabla y envío de todo lo pendiente junto.
  function ratesChips(k){const s=shopRecK(k);if(!s||s.shipMode!=='weight')return '';const zs=zonesFor(s);
    if(!zs.length)return `<div class="hint" style="margin-top:4px">Portes según peso: añade la tabla en «Ficha de la tienda» para calcularlos.</div>`;
    const z=zs[0];const first=[...z.bands].sort((a,b)=>a.to-b.to);
    const pend=items.filter(i=>shopKey(i)===k&&(i.status||'pending')==='pending'&&!isUnread(i)&&canBuy(i));const o=orderShip(pend);
    return `<div class="hint" style="margin-top:4px">📦 ${esc(z.name||'Tarifa')}: ${first.map(b=>`hasta ${kgN(b.to)} kg ${eur(b.price)}`).join(' · ')}</div>${o&&o.n?`<div class="hint" style="margin-top:2px">Todo lo pendiente junto (${o.n} con peso, ${kgTxt(o.kg)}): <b>${o.price!=null?eur(o.price):'pasa del último tramo'}</b>${o.price!=null&&o.n>1&&o.sep>o.price?` en vez de ${eur(o.sep)} por separado`:''}${o.sinPeso.length?` · ${o.sinPeso.length} sin peso`:''}</div>`:''}`;}

  // Editor del artículo: al escribir el peso, enseña los portes que salen de la tabla de su tienda.
  function shipKgHint(){const h=$('#shipKgHint');if(!h)return;const it={store:F('fStore').value,url:F('fUrl').value,shipKg:F('fShipKg').value,shipDims:F('fShipDims').value,specs:{weight:(F('sp_weight')||{}).value}};
    const t=hasTable(it)?shipByTable(it):null;h.textContent=t?(t.over?`Pasa del último tramo de la tabla (${kgTxt(t.kg)})`:`Portes por tabla: ${eur(t.price)} (${kgTxt(t.kg)} → hasta ${kgN(t.to)} kg)`):'';}
  ['fShipKg','fShipDims','fStore'].forEach(id=>{const el=F(id);if(el)el.addEventListener('input',shipKgHint);});
