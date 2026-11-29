// Comparador · 20-familias.js
// Familias de modelos: el mismo arma real (Luger P08, M4, MP5, Glock 17…) hecha por varias marcas o en varias versiones
// (WE, KWC, Umarex; con o sin licencia; culata fija o retráctil; cargador low/mid/hi-cap; colores…).
// La ficha de cada producto enseña «Otras versiones de este modelo» con lo que las diferencia y el mejor total de cada una.
// Solo junta productos de la misma categoría (una pistola con pistolas, un cargador con cargadores).

  // Alias → familia. El orden importa: lo más concreto primero (HK416 antes que M4, MP5K dentro de MP5…).
  const FAMILIES=[
    ['Luger P08',/\b(p\s?-?08|luger|parabellum)\b/],
    ['Mauser C96 / M712',/\b(c\s?-?96|m\s?712|broomhandle|schnellfeuer|astra 900)\b/],
    ['Walther P38',/\b(p\s?-?38)\b/],['Walther PPK',/\b(ppk\/?s?)\b/],
    ['Beretta 92 / M9',/\b(m9a?[13]?|m\s?92\s?f?s?|92\s?fs?|beretta 92|px?4? storm)\b/],
    ['Desert Eagle',/\b(desert eagle|deagle|d\.?e\.? ?\.?50)\b/],
    ['Hi-Capa / 2011',/\b(hi-?capa|2011)\b/],['1911',/\b(m?1911(a1)?|meu|colt government)\b/],
    ['Glock',/\b(glock|g\s?-?1[79]x?|g\s?-?1[78]c?|g\s?-?(19|26|34|45)|g-series|serie g)\b/],
    ['SIG P226 / P320',/\b(p\s?226|p\s?229|p\s?320|m\s?1[78]\b|sig ?sauer)\b/],['CZ 75 / Shadow',/\b(cz\s?-?75|shadow 2|sp-?01|cz p-?0[79])\b/],
    ['HK USP',/\b(usp)\b/],['Colt SAA / Peacemaker',/\b(saa|peacemaker|single action army)\b/],['Colt Python',/\b(python)\b/],
    ['HK416',/\b(hk\s?-?416|416a5|m27 iar)\b/],['M4 / AR-15',/\b(m4a?1?|ar\s?-?15|m16a?[1-4]?|cqbr|mk\s?18|urg-?i|sopmod|ar15)\b/],
    ['MP5',/\b(mp\s?-?5\w*)\b/],['MP7',/\b(mp\s?-?7a?1?)\b/],['UMP',/\b(ump\s?-?\d*)\b/],['P90',/\b(p\s?-?90)\b/],
    ['AK',/\b(ak\s?-?(47|74|74u|74m|103|105|12|104|s-?74u)?|akm[sn]?|aks-?\d*)\b/],['G36',/\b(g\s?-?36[kcev]?)\b/],['G3',/\b(g\s?-?3a?[34]?|mc51)\b/],
    ['SCAR',/\b(scar-?[lh]?|mk\s?1[67])\b/],['AUG',/\b(aug a?\d?|steyr aug)\b/],['FAMAS',/\b(famas)\b/],['SA80 / L85',/\b(l85a?\d?|sa80)\b/],
    ['Kar98k',/\b(kar\s?-?98k?|k98k?|mauser 98)\b/],['Mosin-Nagant',/\b(mosin)\b/],['M1 Garand',/\b(garand|m1 rifle)\b/],['M1 Carbine',/\b(m1 carbine|carabina m1)\b/],
    ['Thompson',/\b(thompson|m1a1 smg|tommy gun)\b/],['MP40',/\b(mp\s?-?40)\b/],['STEN',/\b(sten)\b/],['PPSh',/\b(ppsh|pps-?43)\b/],['StG 44',/\b(stg\s?-?44|mp\s?-?44)\b/],
    ['VSR-10',/\b(vsr\s?-?10)\b/],['L96 / AW',/\b(l96|aw\s?308|aws)\b/],['SVD',/\b(svd|dragunov)\b/],['M24 / M40',/\b(m24|m40a?\d?)\b/],
    ['M870',/\b(m?870|cam\s?870)\b/],['M1887',/\b(m?1887)\b/],['Uzi',/\b(uzi)\b/],['MAC-10 / MAC-11',/\b(mac\s?-?1[01]|m11)\b/],['Vz. 61 Skorpion',/\b(skorpion|vz\.?\s?61)\b/]];

  // Familia de un artículo: primero por «Modelo / plataforma», luego por el nombre. Sin coincidencia en la tabla,
  // la plataforma escrita sirve de familia propia (si dos artículos ponen «Rhino 50DS», son la misma familia).
  function famOf(it){const tries=[clean(it.platform),[it.product,it.variant,it.group].map(clean).join(' ')];
    for(const t of tries){if(!t)continue;const n=norm(t);for(const [f,re] of FAMILIES)if(re.test(n))return f;}
    const p=clean(splitList(it.platform)[0]||'');return p&&norm(p)!=='todos'?p:'';}
  const famKey=it=>norm(famOf(it));

  // Datos que distinguen unas versiones de otras (en este orden).
  const FAM_ATTRS=[['brand','Marca',i=>clean(i.brand)],['oem','Fabricado por',i=>sp(i,'oem')],['system','Sistema',i=>sp(i,'system')],['license','Licencia',i=>sp(i,'license').replace(/ \(.*\)$/,'')],
    ['caliber','Calibre',i=>sp(i,'caliber')],['magCap','Cargador',i=>[sp(i,'magCap'),sp(i,'magType')].filter(Boolean).join(' · ')],['stock','Culata',i=>sp(i,'stock')],
    ['barrel','Cañón',i=>sp(i,'barrel')],['length','Longitud',i=>sp(i,'length')],['color','Color',i=>clean(i.color)||sp(i,'color')],['variant','Versión',i=>clean(i.variant)],
    ['material','Material',i=>sp(i,'material')||sp(i,'body')],['fps','Potencia',i=>sp(i,'joules')||sp(i,'fps')]];
  const sp=(i,k)=>clean((i.specs||{})[k]);

  // Otras versiones: grupos distintos, misma familia y misma categoría, no descartados.
  function familyOf(offers){const f=offers[0];if(!f)return null;const fk=famKey(f);if(!fk)return null;const me=key(groupName(f)),cat=catOf(f);
    const g=new Map();for(const i of items){if(i.status==='discarded'||catOf(i)!==cat||famKey(i)!==fk)continue;const k=key(groupName(i));if(!g.has(k))g.set(k,[]);g.get(k).push(i);}
    if(!g.has(me))g.set(me,offers);if(g.size<2)return null;
    // Por grupo: la mejor oferta comprable (o la primera) y sus datos combinados entre ofertas.
    const rows=[...g.entries()].map(([k,os])=>{const buy=os.filter(o=>(o.status||'pending')==='pending'&&canBuy(o));const best=buy.length?buy.reduce((a,b)=>calc(b).total<calc(a).total?b:a):null;
      const ref=best||os[0];const val={};for(const [a,,fn] of FAM_ATTRS){val[a]=fn(ref)||os.map(fn).find(Boolean)||'';}
      return {k,me:k===me,ref,best,bought:os.some(o=>o.status==='bought'),val};});
    // Solo los datos que cambian entre versiones (los iguales no ayudan a elegir).
    const diff=FAM_ATTRS.filter(([a])=>new Set(rows.map(r=>norm(r.val[a])).filter(Boolean)).size>1);
    rows.sort((a,b)=>(b.me-a.me)||((a.best?calc(a.best).total:1e9)-(b.best?calc(b.best).total:1e9)));
    return {fam:famOf(f),rows,diff};}

  function familyHtml(offers){const fm=familyOf(offers);if(!fm)return '';
    const cell=(r,a,l)=>r.val[a]?`<span class="chip${a==='license'&&/^s[ií]/i.test(r.val[a])?' lowtot':''}">${esc(l)}: ${esc(r.val[a])}</span>`:'';
    const row=r=>`<${r.me?'div':'button type="button"'} class="cpt famrow${r.me?' me':''}"${r.me?'':` data-open="${esc(r.k)}"`}>${thumb(r.ref)||`<span class="ph">${svgI(catIcon(catOf(r.ref)))}</span>`}<span style="min-width:0"><b>${esc(groupName(r.ref))}${r.me?' <small>(esta)</small>':''}</b>
      <small>${r.best?`${eur(calc(r.best).total)} en ${esc(shopOf(r.best))}`:r.bought?'ya la tienes':'sin precio todavía'}${r.bought&&r.best?' · ya la tienes':''}</small>
      <span class="chips" style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">${(fm.diff.length?fm.diff:FAM_ATTRS.slice(0,3)).map(([a,l])=>cell(r,a,l)).join('')}</span></span></${r.me?'div':'button'}>`;
    return `<h3 class="lh">Otras versiones de ${esc(fm.fam)}</h3><p class="hint" style="margin:-4px 2px 8px">${fm.rows.length} en tu lista${fm.diff.length?` · cambian en: ${fm.diff.map(([,l])=>l.toLowerCase()).join(', ')}`:''}.</p><div class="cpts famlist">${fm.rows.map(row).join('')}</div>`;}
