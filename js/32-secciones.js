// Comparador · 32-secciones.js
// Secciones (aficiones) por encima de las categorías: Airsoft, Golf… Inicio y Explorar enseñan primero las secciones;
// al tocar una salen sus categorías. Cada categoría va a una sección: por defecto las de golf a «Golf» y el resto a «Airsoft»;
// se cambia manteniendo pulsada la categoría (junto a la portada). Se guarda en localStorage 'catSec' y en la nube (perfil).
  try{window.__noSec=localStorage.getItem('noSec')==='1';}catch(e){}
  let catSec={};try{catSec=JSON.parse(localStorage.getItem('catSec')||'{}')||{};}catch(e){catSec={};}
  const DEF_SEC='Airsoft';
  // Sección por defecto de una categoría nueva: 1) por palabras del nombre; 2) por los «Temas» de las tiendas de sus artículos;
  // 3) si sus artículos son réplicas, Airsoft; 4) si no, la propia categoría es su sección (así Huerto, LEGO… salen solas).
  const SEC_WORDS=[['Golf',/golf|tee\b|tees|palo|hierro|driver|putter/i],['Huerto',/huert|jard[ií]n|planta|plant[oó]n|bons[aá]i|esqueje|semill|maceta|riego|abono|sustrato|arom[aá]tic|frutal/i],
    ['LEGO',/lego/i],['Radio',/radio|walkie|baofeng|antena/i],['Ropa y calzado',/ropa|calzado|zapat|botas/i],
    ['Airsoft',/airsoft|explosiv|\bc4\b|claymore|\bminas?\b|humo|smoke|pirot|thunder|cohete|cargador|munici|\bbbs?\b|bolas|granad|lanza|gas\b|bater|lipo|hop.?up|ca[ñn][oó]n|mira|[oó]ptic|visor|silenci|bocacha|funda|chaleco|t[aá]ctic|pieza|accesorio|repuesto|culata|ra[ií]l|linterna|b[ií]pode|vaina|cartucho|r[eé]plica|pistola|rifle|escopeta|subfusil|revólver|revolver/i]];
  let secCache=null,secCacheT=0;
  function secAuto(c){const now=Date.now();if(!secCache||now-secCacheT>1500){secCache=new Map();secCacheT=now;}if(secCache.has(c))return secCache.get(c);
    if(c===NOCAT){secCache.set(c,NOCAT);return NOCAT;}// sin categoría: aparte, para que se vea y se arregle
    if(isOwnCat(c)){secCache.set(c,OWN_SEC);return OWN_SEC;}// las propias, aparte de las generales
    if(DEPT_OF.has(c)&&!SEC_KEEP.has(c)){const s=DEPT_OF.get(c);secCache.set(c,s);return s;}
    if(CAT_SPLIT[c]&&!DEPT_OF.has(c))return secAuto(CAT_SPLIT[c][0]);// nombre antiguo, hasta que se mueva solo
    let r=null;for(const [s,re] of SEC_WORDS)if(re.test(c||'')){r=s;break;}
    if(!r){const its=items.filter(i=>catOf(i)===c);const cnt=new Map();
      its.forEach(i=>{const t=String(((typeof shopRecK==='function'&&shopRecK(shopKey(i)))||{}).topics||'').split(',').map(x=>clean(x)).filter(Boolean)[0];if(t)cnt.set(t,(cnt.get(t)||0)+1);});
      if(cnt.size)r=[...cnt.entries()].sort((a,b)=>b[1]-a[1])[0][0];
      else if(its.some(isBase)||WEAPON_RE.test(c||''))r=DEF_SEC;
      else r=its.length?(c===NOCAT?DEF_SEC:c):DEF_SEC;}
    secCache.set(c,r);return r;}
  const secOf=c=>{const s=catSec[c];if(s&&s.sec)return s.sec;return secAuto(c);};
  const secList=()=>[...new Set([DEF_SEC,'Golf','Huerto',...Object.values(catSec).map(x=>x&&x.sec).filter(Boolean),...[...new Set(items.map(catOf))].map(secOf)])];
  function setSec(c,sec){catSec[c]={sec:clean(sec)||DEF_SEC,at:Date.now()};try{localStorage.setItem('catSec',JSON.stringify(catSec));}catch(e){}
    try{window.__cloud&&window.__cloud.saveCatSec&&window.__cloud.saveCatSec(catSec);}catch(e){}}
  function secMerge(remote){let ch=false;for(const [c,r] of Object.entries(remote||{})){if(r&&(!catSec[c]||(r.at||0)>(catSec[c].at||0))){catSec[c]=r;ch=true;}}
    if(ch)try{localStorage.setItem('catSec',JSON.stringify(catSec));}catch(e){}return ch;}
  // Rejilla de secciones (solo si hay más de una con artículos)
  function secGrid(list){const m=new Map();list.forEach(i=>{const s=secOf(catOf(i));if(!m.has(s))m.set(s,[]);m.get(s).push(i);});
    if(m.size<2||window.__noSec)return '';
    const cover=v=>{for(const c of [...new Set(v.map(catOf))]){const u=catCoverOf(c);if(u)return u;}return '';};
    return `<div class="catgrid secgrid">${[...m.entries()].sort((a,b)=>b[1].length-a[1].length).map(([s,v])=>{const u=cover(v);const nc=new Set(v.map(catOf)).size;
      return `<button type="button" class="cattile${u?' photo':''} sq" style="${hueOf(s)}" data-sec="${esc(s)}">${u?`<img src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:''}<span class="ic">${svgI(catIcon(s))}</span><span class="tx"><b>${esc(s)}</b><small>${nc} ${nc===1?'categoría':'categorías'} · ${v.length} ${v.length===1?'artículo':'artículos'}</small></span></button>`;}).join('')}</div>`;}
  // Cabecera cuando estás dentro de una sección
  const secBack=()=>flt.sec?`<div class="secback"><button type="button" class="btn small" data-sec="">‹ Secciones</button><b>${esc(flt.sec)}</b></div>`:'';
  document.addEventListener('click',e=>{const t=e.target.closest('[data-sec]');if(!t)return;e.preventDefault();e.stopPropagation();
    flt.sec=t.dataset.sec;flt.cat='';flt.sub='';flt.fac='';if(typeof allMode!=='undefined')allMode=false;render();window.scrollTo({top:0,behavior:'smooth'});},true);
  // En la hoja de la portada (mantener pulsada la categoría): elegir su sección
  document.addEventListener('change',e=>{const s=e.target.closest('#ccSec');if(!s)return;let v=s.value;
    if(v==='__new'){v=clean(prompt('Nombre de la nueva sección (p. ej. Pesca):')||'');if(!v){s.value=secOf(s.dataset.c);return;}}
    setSec(s.dataset.c,v);$('#ccPick').hidden=true;render();setStatus(`«${s.dataset.c}» va ahora en la sección ${v}.`);});
  const secSelect=c=>`<div class="f" style="margin:6px 0 10px"><label for="ccSec">Sección</label><select id="ccSec" data-c="${esc(c)}">${secList().map(s=>`<option${secOf(c)===s?' selected':''}>${esc(s)}</option>`).join('')}<option value="__new">+ Nueva sección…</option></select></div>`;
