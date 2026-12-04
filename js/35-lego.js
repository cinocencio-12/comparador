  // LEGO: ficha del set (número, tema, piezas, edad, minifiguras… como los filtros de lego.com), €/pieza, filtros y enlaces.
  // Lo que se deduce del nombre («LEGO Star Wars 75192 Halcón Milenario, 7541 piezas, 18+») se completa solo, sin pisar lo escrito.
  const legoN=v=>num(String(v||'').replace(/[.\s](?=\d{3}\b)/g,''));
  function legoFromName(it){const t=' '+[it.product,it.variant].map(clean).join(' ')+' ';const r={};
    let m=t.match(/(?:\bset\s*|\bref\.?\s*|n[ºo°]\s*|#|\(|\s)(\d{4,6})(?:-\d)?(?=[\s),.:;-])/i);if(m&&!/^(19|20)\d\d$/.test(m[1])||m&&/(?:set|ref|n[ºo°]|#)\s*$/i.test(t.slice(0,m.index+m[0].length-m[1].length)))r.legoSet=m[1];
    m=t.match(/(\d{1,2}(?:[.\s]\d{3})|\d{2,5})\s*(?:piezas|pzs?\.?|pcs|pieces|elementos)\b/i);if(m&&legoN(m[1])>1)r.legoPieces=String(legoN(m[1]));
    m=t.match(/(?:edad\s*)?(\d{1,2}(?:[,.]5)?|1½)\s*\+(?!\d)/i)||t.match(/(?:a partir de|desde|\+)\s*(\d{1,2})\s*a[ñn]os/i);if(m){const a=String(m[1]).replace(/[,.]5$/,'½');if(+a.replace('½','')<=18||a==='1½')r.legoAge=a+'+';}
    m=t.match(/(\d{1,2})\s*minifig/i);if(m)r.legoMinifigs=m[1];
    const tt=norm(t);const th=LEGO_THEMES.find(x=>x!=='Otro'&&new RegExp('\\b'+norm(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/ /g,'\\s*')+'\\b').test(tt));if(th)r.legoTheme=th;
    if(/minifig/i.test(t)&&!r.legoPieces)r.legoType='Minifigura';else if(/polybag/i.test(t))r.legoType='Polybag';else if(/llavero|key ?chain/i.test(t))r.legoType='Llavero';
    else if(/vitrina|expositor|display case/i.test(t))r.legoType='Expositor o vitrina';else if(/\bluz|luces|led\b|iluminaci/i.test(t)&&!/\d{4,6}\s/.test(t))r.legoType='Iluminación';
    return r;}
  // Subcategoría desde el tema (la lista de LEGO en TAXONOMY agrupa algunos: «Batman y DC», «Icons y Creator Expert»…).
  function legoSubFor(theme){if(!theme)return '';const subs=(TAXONOMY.LEGO||[]);const n=norm(theme);
    return subs.find(s=>norm(s)===n)||subs.find(s=>norm(s).split(/ y | /).includes(n)||norm(s).includes(n))||(theme==='Otro'?'':theme);}
  const LEGO_AGE=[[18,'18+'],[13,'13+'],[9,'9+'],[6,'6+'],[4,'4+'],[0,'1½+']];
  const legoAgeBucket=a=>{const v=num(String(a||'').replace('½','.5'));if(!a||isNaN(v))return '';return (LEGO_AGE.find(([x])=>v>=x)||[])[1]||'';};
  const legoPiecesBucket=p=>{p=legoN(p);return !p?'':p<100?'1–99 piezas':p<250?'100–249 piezas':p<500?'250–499 piezas':p<1000?'500–999 piezas':p<2000?'1000–1999 piezas':'2000+ piezas';};
  function legoAttrs(i){const sp=i.specs||{},out=[];if(sp.legoTheme&&sp.legoTheme!=='Otro')out.push(sp.legoTheme);const ag=legoAgeBucket(sp.legoAge);if(ag)out.push('Edad '+ag);
    const pc=legoPiecesBucket(sp.legoPieces);if(pc)out.push(pc);if(num(sp.legoMinifigs)>0)out.push('Con minifiguras');if(sp.legoStatus==='Se retira pronto'||sp.legoStatus==='Retirado')out.push(sp.legoStatus);
    if(sp.legoExcl==='Sí')out.push('Exclusivo LEGO');splitList(sp.legoInterest).forEach(x=>out.push(x));if(sp.legoType&&sp.legoType!=='Set')out.push(sp.legoType);return out;}
  // Al abrir: completa la ficha y la subcategoría de lo que ya es LEGO (solo lo vacío). Devuelve cuántos cambian.
  async function legoAutoFill(){let n=0;for(const it of items){if(it.status==='discarded'||!isLegoCat(it.category))continue;
      const sp=it.specs||{},r=legoFromName(it);let ch=0;Object.entries(r).forEach(([k,v])=>{if(!clean(sp[k])){sp[k]=v;ch++;}});
      if(!clean(it.sub)&&sp.legoTheme){const s=legoSubFor(sp.legoTheme);if(s){it.sub=s;ch++;}}
      if(ch){it.specs=sp;it.updatedAt=Date.now();await put('items',it);n++;}}
    return n;}
  // Editor: al escribir el nombre de algo LEGO, rellena lo vacío de la ficha (sin pisar).
  (function(){const go=()=>{if(!isLegoCat(F('fCategory').value))return;const r=legoFromName({product:F('fProduct').value,variant:F('fVariant').value});
      Object.entries(r).forEach(([k,v])=>{if(!clean(getSpec(k)))setSpec(k,v);});if(!clean(F('fSub').value)&&r.legoTheme)F('fSub').value=legoSubFor(r.legoTheme);};
    F('fProduct').addEventListener('change',go);F('fCategory').addEventListener('change',go);})();
  // Ficha del producto: resumen del set, comparación con el PVP oficial y enlaces a LEGO.com y Brickset.
  function legoAboutHtml(specs,total){if(!specs||!Object.keys(specs).some(isLegoKey))return '';const s=specs;
    const chips=[s.legoTheme,s.legoSet&&'Set '+s.legoSet,num(s.legoPieces)&&fmtNum(legoN(s.legoPieces),0)+' piezas',s.legoAge&&'Edad '+s.legoAge,num(s.legoMinifigs)&&s.legoMinifigs+' minifiguras',s.legoYear,s.legoStatus].filter(Boolean);
    const rrp=num(String(s.legoRrp||'').replace(/[^\d,.]/g,'').replace(/\.(?=\d{3})/g,'').replace(',','.'));
    const vs=rrp>0&&total>0?` · aquí ${total<rrp?`<b style="color:var(--accent)">${Math.round((1-total/rrp)*100)} % por debajo</b>`:`<b style="color:var(--danger)">${Math.round((total/rrp-1)*100)} % por encima</b>`}`:'';
    const set=/^\d{3,7}$/.test(clean(s.legoSet))?clean(s.legoSet):'';
    return `<div class="gpabout legoabout"><p>${chips.map(c=>`<span class="chip">${esc(String(c))}</span>`).join(' ')}</p>${rrp>0?`<p>PVP oficial LEGO: <b>${eur(rrp)}</b>${vs}</p>`:''}
      ${set?`<p class="hint"><a href="https://www.lego.com/es-es/search?q=${set}" target="_blank" rel="noopener">LEGO.com ↗</a> · <a href="https://brickset.com/sets/${set}-1" target="_blank" rel="noopener">Brickset ↗</a></p>`:''}</div>`;}
