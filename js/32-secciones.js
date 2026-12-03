// Comparador · 32-secciones.js
// Secciones (aficiones) por encima de las categorías: Airsoft, Golf… Inicio y Explorar enseñan primero las secciones;
// al tocar una salen sus categorías. Cada categoría va a una sección: por defecto las de golf a «Golf» y el resto a «Airsoft»;
// se cambia manteniendo pulsada la categoría (junto a la portada). Se guarda en localStorage 'catSec' y en la nube (perfil).
  try{window.__noSec=localStorage.getItem('noSec')==='1';}catch(e){}
  let catSec={};try{catSec=JSON.parse(localStorage.getItem('catSec')||'{}')||{};}catch(e){catSec={};}
  const DEF_SEC='Airsoft';
  const secOf=c=>{const s=catSec[c];if(s&&s.sec)return s.sec;return /golf/i.test(c||'')?'Golf':DEF_SEC;};
  const secList=()=>[...new Set([DEF_SEC,'Golf',...Object.values(catSec).map(x=>x&&x.sec).filter(Boolean)])];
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
