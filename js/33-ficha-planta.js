  // Ficha de planta (Huerto). Campos = enciclopedia del Garden Planner (garden.12segundos.es).
  // «Pegar ficha del Garden Planner»: acepta el objeto tal cual se copia (con comentarios // y comillas simples).
  const GP_URL='https://garden.12segundos.es/';
  const NO_PLANT=/^(jard[ií]n( y terraza)?|terraza|barbacoas|piscinas)$/i;// de jardín, pero no son plantas
  const isPlantCat=c=>!NO_PLANT.test(c||'')&&/huert|jard[ií]n|planta|plant[oó]n|bons[aá]i|semill|arom[aá]tic|frutal|bulbo|kokedama|^flores$/i.test(c||'')||(!NO_PLANT.test(c||'')&&typeof secOf==='function'&&!!c&&secOf(c)==='Huerto');
  const GP_MAP={water:{low:'Poco',medium:'Medio',high:'Mucho'},sun:{direct:'Sol directo',full:'Sol directo',partial:'Semisombra',shade:'Sombra'},
    lifecycle:{annual:'Anual',biennial:'Bienal',perennial:'Vivaz (perenne)'},foliage:{evergreen:'Perenne',deciduous:'Caduco'},
    habit:{bushy:'Arbustivo',upright:'Erguido',trailing:'Rastrero',climbing:'Trepador'},diff:{easy:'Fácil',medium:'Media',hard:'Difícil'},
    level:{low:'Bajo',medium:'Medio',high:'Alto'},polli:{autogamous:'Autógama',entomophilous:'Por insectos',anemophilous:'Por el viento'}};
  const GP_MES={jan:'Ene',ene:'Ene',feb:'Feb',mar:'Mar',apr:'Abr',abr:'Abr',may:'May',jun:'Jun',jul:'Jul',aug:'Ago',ago:'Ago',sep:'Sep',oct:'Oct',nov:'Nov',dec:'Dic',dic:'Dic'};
  const gpMes=m=>GP_MES[norm(m).slice(0,3)]||clean(m);
  // Objeto JS → JSON sin eval: quita comentarios, comillas simples, claves sin comillas y comas finales.
  function gpParse(txt){let s=String(txt||'').trim();const a=s.indexOf('{'),b=s.lastIndexOf('}');if(a<0||b<a)throw new Error('No encuentro la ficha ({ … })');s=s.slice(a,b+1);
    let out='',q=null;for(let i=0;i<s.length;i++){const c=s[i];
      if(q){if(c==='\\'){out+=c+s[++i];continue;}if(c===q){out+='"';q=null;continue;}out+=c==='"'?'\\"':c;continue;}
      if(c==='"'||c==="'"){q=c;out+='"';continue;}
      if(c==='!'&&(s[i+1]==='0'||s[i+1]==='1')&&!/\w/.test(s[i+2]||'')){out+=s[i+1]==='0'?'true':'false';i++;continue;}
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
    m('plSpecial',gpList(o.specialTreatment,'; '));m('plCare',gpList(o.care,'; '));m('plTips',gpList(o.tips,'; '));
    const X=GP_MAP,n1=v=>{v=num(v);return v>0?String(Math.round(v*10)/10).replace('.',','):'';},rg=(r,u)=>r&&r.min!=null?(r.max!=null&&r.max!==r.min?`${n1(r.min)||r.min}–${n1(r.max)||r.max}`:String(r.min).replace('.',','))+(u||''):'';
    m('plDiff',X.diff[o.cultivationDifficulty]);m('plMaint',X.level[o.maintenanceLevel]);m('plEnv',o.recommendedEnvironment);m('plSoil',o.idealSoil);
    m('plPh',rg(o.phRange));m('plTemp',rg(o.optimalTempRange,' °C'));if(n1(o.minTemp))m('plMinTemp',n1(o.minTemp)+' °C');if(typeof o.frostResistant==='boolean')m('plFrost',o.frostResistant?'Sí':'No');
    m('plDepth',n1(o.seedDepthCm));m('plHeight',n1(o.heightCm));m('plWaterL',n1(o.waterLitersPerM2PerWeek));m('plUse',o.utility);m('plPolli',X.polli[o.pollinationDetail]);
    m('plPests',gpList(o.pests));m('plDiseases',gpList(o.diseases));m('plHarvest',o.harvestNote);m('plDesc',o.description);m('plGpId',o.id);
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
  const PLANT_CAT_RE=[['Kokedamas',/kokedama/i],['Terrarios cerrados',/terrario (?!para (?:reptil|gecko|serpiente|tortuga))|musgario|paludario|ecosistema (?:cerrado|en botella)/i],['Bonsái',/bons[aá]i/i],['Semillas',/semill|\bseeds?\b|sobre de/i],['Plantones',/plant[oó]n|plantel|esqueje|planta\b|plantas\b|maceta \d|\bm\d{1,2}\b|\d+\s*cm|\bpot\b|\bplug\b/i]];
  const plantCatFor=txt=>{for(const [c,re] of PLANT_CAT_RE)if(re.test(txt))return c;return '';};
  const AROM=/romero|tomillo|lavanda|salvia|menta|hierbabuena|albahaca|or[eé]gano|perejil|cilantro|eneldo|estrag[oó]n|melisa|cebollino|laurel|stevia|arom[aá]tic|lim[oó]n ?hierba|hierba ?luisa|manzanilla|ruda|santolina|curry/i;
  const HORT=/tomate|pimiento|lechuga|calabac|pepino|berenjena|cebolla|\bajos?\b|puerro|zanahoria|jud[ií]a|guisante|\bhabas?\b|\bcol\b|coles|br[oó]coli|coliflor|espinaca|acelga|r[aá]bano|calabaza|mel[oó]n|sand[ií]a|ma[ií]z|alcachofa|apio|remolacha|\bkale\b|r[uú]cula|hort[ií]col|huerta/i;
  const FRUT=/manzano|peral|cerezo|limonero|naranjo|mandarino|olivo|higuera|almendro|ciruelo|melocotonero|albaricoquero|granado|aguacate|kiwi|\bvid\b|parra|ar[aá]ndano|frambues|\bmoras?\b|fresa|frutal|n[ií]spero|caqui|pistacho|nogal|feijoa|mango/i;
  const FLOR=/rosal|\brosas?\b|geranio|petunia|tulip[aá]n|girasol|clavel|margarita|orqu[ií]dea|hortensia|buganvilla|jazm[ií]n|dalia|lirio|\bflor(es)?\b|camelia|azalea|begonia|cal[eé]ndula|tagete|zinnia|cosmos/i;
  const BULBO=/bulbo|rizoma|tub[eé]rculo/i;
  const INTERIOR=/interior|potus|monstera|sansevieria|ficus elastica|calathea|suculent|cactus/i;
  const BONSAI_SUB=[['Alambre y modelado',/alambre/i],['Herramientas de bonsái',/tijera|alicate|pinza|cortarama|herramienta|kit de herramientas/i],['Macetas y bandejas',/maceta|bandeja|tiesto/i],['Sustratos y abonos',/akadama|kiryu|pumita|sustrato|abono|fertiliz/i],['Prebonsái y plantones',/prebons|plant[oó]n|esqueje|semilla/i]];
  const HUERTO_SUB=[['Riego',/riego|manguera|goteo|aspersor|programador|regadera|difusor/i],['Herramientas',/tijera|azada|rastrillo|pala\b|palas\b|horca|escardill|podadera|serrucho|guantes|carretilla|plantador|herramienta|cuchillo/i],
    ['Abonos y fertilizantes',/abono|fertiliz|humus|guano|estiércol|estiercol/i],['Sustratos y tierra',/sustrato|tierra|turba|fibra de coco|perlita|vermiculita|arlita/i],['Tratamientos y fitosanitarios',/insectic|fungic|fitosanit|plaga|jab[oó]n pot|aceite de neem|neem|trampa|cobre|azufre|herbicid/i],
    ['Macetas y jardineras',/maceta|jardinera|tiesto|macetero|plato/i],['Mesas de cultivo',/mesa de cultivo|bancal|huerto urbano/i],['Invernaderos y túneles',/invernadero|t[uú]nel|cubierta|manta t[eé]rmica/i],['Compostaje',/compost/i],['Mallas, tutores y entutorado',/malla|tutor|entutor|ca[ñn]a|red\b|celos[ií]a/i]];
  function plantSubFor(cat,txt){
    if(cat==='Bonsái'){for(const [s,re] of BONSAI_SUB)if(re.test(txt))return s;return 'Árboles formados';}
    if(!['Plantones','Semillas','Huerto'].includes(cat))return '';
    if(cat==='Plantones'||cat==='Semillas'){if(AROM.test(txt))return 'Aromáticas';if(FRUT.test(txt))return 'Frutales';if(FLOR.test(txt))return 'Flores';if(HORT.test(txt))return 'Hortícolas';
      if(cat==='Plantones'){if(BULBO.test(txt))return 'Bulbos';if(INTERIOR.test(txt))return 'De interior';}return '';}
    for(const [s,re] of HUERTO_SUB)if(re.test(txt))return s;return '';}
  // Al abrir: lo de la sección Huerto (que no sea ya Plantones/Semillas/Bonsái) se reparte en esas categorías por el nombre,
  // y todo lo de Huerto sin subcategoría (o con una antigua de la lista vieja) recibe la suya. Por producto, todas sus ofertas a la vez.
  async function plantRecat(){await catSplitRecat();const groups=new Map();const TGT=['Plantones','Semillas','Bonsái','Kokedamas','Terrarios cerrados','Plantas','Flores'];// lo que ya está en una de estas no se mueve
    items.forEach(i=>{if((i.status||'pending')==='discarded')return;const c=catOf(i);if(c===NOCAT||!(norm(c)==='huerto'||TGT.includes(c)||isPlantCat(c)))return;
      const k=key(groupName(i));if(!groups.has(k))groups.set(k,[]);groups.get(k).push(i);});
    let n=0;for(const its of groups.values()){const txt=its.map(i=>[i.product,i.sub,i.platform,i.brand,i.description&&i.description.slice(0,200)].join(' ')).join(' ');
      const c0=catOf(its[0]);const tool=HUERTO_SUB.some(([,re])=>re.test(txt))&&!/plant[oó]n|plantel|esqueje|semill|bons[aá]i/i.test(txt)&&![AROM,HORT,FRUT,FLOR].some(re=>re.test(txt));const c=TGT.includes(c0)?c0:((!tool&&plantCatFor(txt))||c0);
      const subOk=s=>!!s&&(TAXONOMY[c]||[]).some(x=>norm(x)===norm(s));
      const sub=its.map(i=>clean(i.sub)).find(subOk)||plantSubFor(c,txt);
      let ch=false;for(const i of its){const s0=clean(i.sub);const ns=subOk(s0)?s0:(sub||(/plant[oó]n|plantel|semill|bons/i.test(s0)?'':s0));
        if(catOf(i)!==c||s0!==ns){i.category=c;i.sub=ns;await put('items',i);ch=true;}}
      if(ch)n++;}
    return n;}
