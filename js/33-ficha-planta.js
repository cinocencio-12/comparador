  // Ficha de planta (Huerto). Campos = enciclopedia del Garden Planner (garden.12segundos.es).
  // «Pegar ficha del Garden Planner»: acepta el objeto tal cual se copia (con comentarios // y comillas simples).
  const GP_URL='https://garden.12segundos.es/';
  const isPlantCat=c=>/huert|jard[ií]n|planta|plant[oó]n|bons[aá]i|semill|arom[aá]tic|frutal|bulbo/i.test(c||'')||(typeof secOf==='function'&&!!c&&secOf(c)==='Huerto');
  const GP_MAP={water:{low:'Poco',medium:'Medio',high:'Mucho'},sun:{direct:'Sol directo',full:'Sol directo',partial:'Semisombra',shade:'Sombra'},
    lifecycle:{annual:'Anual',biennial:'Bienal',perennial:'Vivaz (perenne)'},foliage:{evergreen:'Perenne',deciduous:'Caduco'},
    habit:{bushy:'Arbustivo',upright:'Erguido',trailing:'Rastrero',climbing:'Trepador'}};
  const GP_MES={jan:'Ene',ene:'Ene',feb:'Feb',mar:'Mar',apr:'Abr',abr:'Abr',may:'May',jun:'Jun',jul:'Jul',aug:'Ago',ago:'Ago',sep:'Sep',oct:'Oct',nov:'Nov',dec:'Dic',dic:'Dic'};
  const gpMes=m=>GP_MES[norm(m).slice(0,3)]||clean(m);
  // Objeto JS → JSON sin eval: quita comentarios, comillas simples, claves sin comillas y comas finales.
  function gpParse(txt){let s=String(txt||'').trim();const a=s.indexOf('{'),b=s.lastIndexOf('}');if(a<0||b<a)throw new Error('No encuentro la ficha ({ … })');s=s.slice(a,b+1);
    let out='',q=null;for(let i=0;i<s.length;i++){const c=s[i];
      if(q){if(c==='\\'){out+=c+s[++i];continue;}if(c===q){out+='"';q=null;continue;}out+=c==='"'?'\\"':c;continue;}
      if(c==='"'||c==="'"){q=c;out+='"';continue;}
      if(c==='/'&&s[i+1]==='/'){while(i<s.length&&s[i]!=='\n')i++;out+='\n';continue;}
      if(c==='/'&&s[i+1]==='*'){i=s.indexOf('*/',i+2);if(i<0)break;i++;continue;}
      out+=c;}
    out=out.replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g,'$1"$2":').replace(/,(\s*[}\]])/g,'$1');
    return JSON.parse(out);}
  const gpList=(v,sep)=>(Array.isArray(v)?v:v==null?[]:[v]).map(x=>clean(String(x))).filter(Boolean).join(sep||', ');
  function gpToSpecs(o){const r={};const m=(k,v)=>{v=clean(v==null?'':String(v));if(v)r[k]=v;};
    m('plSci',o.scientificName);m('plFamily',o.family);if(num(o.plantingSpaceCm)>0)m('plSpace',Math.round(num(o.plantingSpaceCm)));
    m('plWater',GP_MAP.water[o.water]||o.water);m('plSun',GP_MAP.sun[o.sun]||o.sun);
    const meses=t=>[...new Set((o.methods||[]).filter(x=>x&&x.type===t).flatMap(x=>x.months||[]).map(gpMes))].sort((a,b)=>MESES.indexOf(a)-MESES.indexOf(b)).join(', ');
    m('plSow',meses('seed'));m('plTrans',meses('transplant'));
    m('plFriends',gpList(o.companions));m('plFoes',gpList(o.antagonists));
    m('plCycle',GP_MAP.lifecycle[o.lifecycle]||o.lifecycle);m('plLeaf',GP_MAP.foliage[o.foliage]||o.foliage);m('plFlower',gpList(o.flowerColor));
    m('plHabit',GP_MAP.habit[o.habit]||o.habit);if(o.usdaZones&&o.usdaZones.min!=null)m('plUsda',o.usdaZones.max!=null&&o.usdaZones.max!==o.usdaZones.min?`${o.usdaZones.min}–${o.usdaZones.max}`:o.usdaZones.min);
    if(typeof o.exotic==='boolean')m('plExotic',o.exotic?'Sí':'No');
    m('plSpecial',gpList(o.specialTreatment,'; '));m('plCare',gpList(o.care,'; '));m('plTips',gpList(o.tips,'; '));m('plGpId',o.id);
    return {specs:r,name:clean(o.name)};}
  function gpApply(txt){let o;try{o=gpParse(txt);}catch(e){setStatus('No he podido leer la ficha: '+e.message);return false;}
    const {specs,name}=gpToSpecs(o);if(!Object.keys(specs).length){setStatus('La ficha no trae datos de planta');return false;}
    Object.entries(specs).forEach(([k,v])=>setSpec(k,v));
    if(!clean(F('fCategory').value))F('fCategory').value='Huerto';
    if(name&&!clean(F('fProduct').value))F('fProduct').value=name;
    specVis();$('#specBox').open=true;setStatus(`Ficha de ${name||'la planta'} pegada (${Object.keys(specs).length} datos)`);return true;}
  $('#gpPaste').addEventListener('click',async()=>{let t='';try{t=await navigator.clipboard.readText();}catch(e){}
    if(!/\{[\s\S]*\}/.test(t))t=prompt('Pega aquí la ficha copiada del Garden Planner:')||'';if(t)gpApply(t);});
  // En la ficha del producto, enlace a la enciclopedia.
  function gpLinkHtml(specs){return specs&&(specs.plSci||specs.plGpId)?`<p class="hint"><a href="${GP_URL}" target="_blank" rel="noopener">🌱 Abrir en Garden Planner ↗</a></p>`:'';}
  // Huerto por dentro: Plantones, Semillas y Bonsái son categorías de la sección Huerto.
  // Lo guardado como «Huerto» (o sus subcategorías antiguas) se reparte por el nombre de todo el producto; lo que no encaja se queda en Huerto.
  const PLANT_CAT_RE=[['Bonsái',/bons[aá]i/i],['Semillas',/semill|\bseeds?\b|sobre de/i],['Plantones',/plant[oó]n|plantel|esqueje|planta\b|plantas\b|maceta \d|\bm\d{1,2}\b|\d+\s*cm|\bpot\b|\bplug\b/i]];
  const plantCatFor=txt=>{for(const [c,re] of PLANT_CAT_RE)if(re.test(txt))return c;return '';};
  async function plantRecat(){const groups=new Map();
    items.forEach(i=>{if((i.status||'pending')==='discarded')return;if(norm(catOf(i))!=='huerto')return;const k=key(groupName(i));if(!groups.has(k))groups.set(k,[]);groups.get(k).push(i);});
    let n=0;for(const its of groups.values()){const txt=its.map(i=>[i.product,i.sub,i.platform,i.description&&i.description.slice(0,200)].join(' ')).join(' ');
      const c=plantCatFor(txt);if(!c)continue;
      for(const i of its){const old=clean(i.sub);i.category=c;if(/semill|plant[oó]n|plantel|bons/i.test(old))i.sub='';await put('items',i);}n++;}
    return n;}
