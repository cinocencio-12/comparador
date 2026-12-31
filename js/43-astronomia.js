// Comparador · 43-astronomia.js
// Astronomía con sus propias categorías (como airsoft) y ordenado automático de lo guardado con otra: «Astronomía» (suelta),
// «Telescopios y prismáticos» (la de antes) o cosas de telescopio que cayeron en «Ópticas», que es de airsoft.
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).
  // Clasificación basada en cómo ordenan las tiendas de astronomía (capturas de Carlos, 30 dic 2026).
  const ASTRO_OLD=/^(astronom[ií]a|telescopios y prism[aá]ticos)$/i,ASTRO_OPT=/^[oó]pticas( *[/·] *filtros)?$/i;
  const ASTRO_WORD=/telescop|astron|celestron|sky-?watcher|\bzwo\b|\basi ?\d{3}|baader|\bbarlow\b|uv[ /-]*ir\b|nexstar|x-?cel lx/i;
  const AC='Accesorios de telescopio',MT='Monturas de telescopio',AF='Astrofotografía',PR='Prismáticos',SO='Observación solar',MN='Mantenimiento de telescopio',MI='Microscopía';
  // Nombres de la primera versión (duró unas horas) → los de ahora. Clave: categoría o categoría|subcategoría.
  const ASTRO_MOVED={'Microscopios':[MI],[AC+'|Filtros solares']:[SO,'Filtros solares'],[AC+'|Colimadores']:[MN,'Colimadores'],[AC+'|Máscaras de enfoque']:[AF,'Máscaras de enfoque'],[AC+'|Parasoles']:[AC,'Parasoles, tapas y fundas'],[AC+'|Kits de accesorios']:[AC,'Kits y packs']};
  // [patrón, categoría, subcategoría]: gana el primero, así que lo concreto y los accesorios van antes que «telescopio».
  const ASTRO_RULES=[[/microscop/i,MI,''],[/espectr[oó]gra|espectrosc/i,'Espectrografía',''],[/fot[oó]metro|\bsqm\b/i,'Fotometría',''],[/planisferio|atlas|\blibro\b/i,'Libros de astronomía','Libros y atlas'],[/gafas.*(eclipse|solar)/i,SO,'Gafas de eclipse'],[/telescopio solar|lunt|coronado/i,SO,'Telescopios solares'],[/cabezal(es)? binocular/i,AC,'Cabezales binoculares'],
    [/filtros? solar|eclipsmart|astrosolar/i,SO,'Filtros solares'],[/starsense|autoalign|\bgps\b/i,AC,'GPS y alineación automática'],[/wi-?fi|skyportal|skyq/i,AC,'Módulos wifi'],
    [/cu[ñn]a ecuatorial/i,MT,'Cuñas ecuatoriales'],[/contrapeso/i,MT,'Contrapesos'],[/motor/i,MT,'Motores'],
    [/filtro.*(wratten|de color)/i,AC,'Filtros de colores'],[/filtro.*(50,8|\b2 ?("|''|pulg))/i,AC,'Filtros de 2" (50,8 mm)'],[/filtro/i,AC,'Filtros de 1,25" (31,8 mm)'],
    [/barlow/i,AC,'Lentes Barlow'],[/reductor/i,AC,'Reductores de focal'],[/colimador/i,MN,'Colimadores'],[/kit de limpieza|limpia ?lentes|limpieza/i,MN,'Limpieza'],[/bahtinov|m[aá]scara de enfoque/i,AF,'Máscaras de enfoque'],[/antirroc|anti-?roc[ií]o|calentador/i,AF,'Antirrocío y refrigeración'],
    [/powertank|bater[ií]a|alimentaci|transformador/i,AC,'Baterías y alimentación'],[/linterna/i,AC,'Linternas rojas'],[/l[aá]ser/i,AC,'Láser'],
    [/portaocular|\bocular(es)?\b/i,AC,'Oculares y portaoculares'],[/diagonal|\bprisma\b/i,AC,'Prismas y diagonales'],[/buscador/i,AC,'Buscadores'],[/parasol/i,AC,'Parasoles, tapas y fundas'],
    [/maleta|malet[ií]n|bolsa|funda/i,AC,'Maletas y bolsas'],[/\bcables?\b|programa/i,AC,'Cables y programas'],
    [/c[aá]mara.*gu[ií]a|guiado/i,'Astrofotografía','Guiado'],[/c[aá]mara|\basi ?\d{3}/i,'Astrofotografía','Cámaras planetarias'],[/portafiltros/i,AF,'Ruedas portafiltros'],[/enfocador/i,AC,'Enfocadores'],[/adaptador|extensor|anilla t/i,AC,'Adaptadores y extensores'],
    [/visi[oó]n nocturna|t[eé]rmic/i,'Visión nocturna',''],[/monocular|catalejo/i,'Monoculares','Monoculares y catalejos'],[/telescopio terrestre/i,'Monoculares','Telescopios terrestres'],[/prism[aá]tico|binocular/i,PR,''],[/star ?(tracker|adventurer)/i,MT,'Star trackers'],
    [/dobson/i,'Telescopios','Dobson'],[/inteligente|seestar|dwarf ?(ii|3|lab)|vespera|unistellar/i,'Telescopios','Inteligentes'],
    [/nexstar|astro ?-?fi|\bcpc\b|altazimut.*goto|goto.*altazimut/i,'Telescopios','Altazimutales GoTo (siguen solos)'],[/ecuatorial|\bavx\b|\bcgem|\bcgx|\bn?eq-?\d/i,'Telescopios','Ecuatoriales (giran con el cielo)'],
    [/tubo [oó]ptico/i,'Telescopios','Tubos ópticos'],[/tr[ií]pode/i,MT,'Trípodes y pilares'],[/montura/i,MT,''],[/telescop/i,'Telescopios','']];
  function astroFor(txt){const r=ASTRO_RULES.find(([re])=>re.test(txt||''));return r?{c:r[1],s:r[2]}:null;}
  const astroHost=u=>{try{return /astro|telescop/i.test(new URL(u).hostname);}catch(e){return false;}};
  let astroBusy=false,astroTimer=0;
  async function astroRecat(){if(astroBusy)return 0;astroBusy=true;let n=0;try{
    await catSplitRecat();// lo guardado con un nombre antiguo («Gas y baterías») pasa al nuevo
    for(const i of items.filter(i=>!i._owner&&!i.mergedInto)){const c=clean(i.category),txt=[i.product,i.brand].join(' ');
      const mv=ASTRO_MOVED[c+'|'+clean(i.sub)]||ASTRO_MOVED[c];if(mv){i.category=mv[0];i.sub=mv[1]||'';await put('items',i);n++;continue;}
      if(!ASTRO_OLD.test(c)&&!(ASTRO_OPT.test(c)&&(ASTRO_WORD.test(txt)||astroHost(i.url))))continue;
      const f=astroFor(i.product)||{c:AC,s:'Otros accesorios'};i.category=f.c;i.sub=f.s;delete i.catIdea;await put('items',i);n++;}
    }finally{astroBusy=false;}return n;}
  function astroSoon(){clearTimeout(astroTimer);astroTimer=setTimeout(()=>astroRecat().then(n=>{if(n){secCache=null;render();}}).catch(()=>{}),1500);}
