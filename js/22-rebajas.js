// Comparador · 22-rebajas.js
// ¿Cuándo baja? Marca en el historial las fechas de rebajas (Black Friday, Navidad, rebajas de enero y verano, 11.11,
// tu cumpleaños, el aniversario de la tienda) y, con lo registrado (comprobaciones y precios anotados a mano),
// dice en qué fechas bajó este artículo o esta tienda y cuándo es la próxima.

  // Fechas de cada año. Black Friday = 4.º viernes de noviembre; se cuenta la semana anterior hasta el Cyber Monday.
  function bfDay(y){const d=new Date(y,10,1);return 1+((5-d.getDay()+7)%7)+21;}
  const dd=(s)=>{const m=clean(s).match(/^(\d{1,2})[\/\-.](\d{1,2})/);return m&&+m[2]>=1&&+m[2]<=12&&+m[1]>=1&&+m[1]<=31?[+m[1],+m[2]]:null;};
  const birthday=()=>{try{return dd(localStorage.getItem('birthday')||'');}catch(e){return null;}};
  function eventsOfYear(y,it){const D=(m,d,h=0)=>new Date(y,m,d,h).getTime(),bf=bfDay(y);
    const ev=[['Black Friday',D(10,bf-7),D(10,bf+3,23)],['11.11',D(10,10),D(10,12,23)],['Navidad',D(11,1),D(11,24,23)],
      ['Rebajas de enero',D(0,7),D(1,28,23)],['Rebajas de verano',D(6,1),D(7,31,23)]];
    const b=birthday();if(b)ev.push(['Tu cumpleaños',D(b[1]-1,b[0]-7),D(b[1]-1,b[0]+7,23)]);
    const s=it&&typeof shopRec==='function'?shopRec(it):null;const a=s&&dd(s.anniv);if(a)ev.push([`Aniversario de ${shopOf(it)}`,D(a[1]-1,a[0]-7),D(a[1]-1,a[0]+7,23)]);
    return ev;}
  // Nombres de las fechas de rebajas que caen en un momento dado.
  function eventsAt(t,it){const y=new Date(t).getFullYear();return [...eventsOfYear(y-1,it),...eventsOfYear(y,it)].filter(([,a,b])=>t>=a&&t<=b).map(([n])=>n);}

  // Bajadas del artículo en fechas de rebajas: al menos un 3 % por debajo del precio más alto de los 90 días anteriores
  // (el precio «de antes de la oferta»).
  function dropsOf(it){const h=histPts(it);if(h.length<2)return [];const out=new Map();
    for(const x of h){const prev=h.filter(y=>y.t<x.t&&y.t>=x.t-90*DAYMS);if(!prev.length)continue;const ref=Math.max(...prev.map(y=>y.p));const pct=(ref-x.p)/ref*100;if(pct<3)continue;
      for(const n of eventsAt(x.t,it)){const k=n+'|'+new Date(x.t).getFullYear();const o=out.get(k);if(!o||pct>o.pct)out.set(k,{ev:n,year:new Date(x.t).getFullYear(),pct,p:x.p,t:x.t});}}
    return [...out.values()].sort((a,b)=>b.t-a.t);}
  // Próxima vez de una fecha de rebajas (o «ahora», si estamos dentro).
  function nextOf(name,it){const now=Date.now(),y=new Date().getFullYear();for(const yy of [y-1,y,y+1]){const e=eventsOfYear(yy,it).find(([n])=>n===name);if(e&&e[2]>=now)return e[1]<=now?{now:true,t:e[1]}:{t:e[1]};}return null;}

  // Para la ficha (pestaña Histórico): qué fechas le sientan bien a esta oferta y cuándo es la próxima.
  function rebajasHtml(it){const d=dropsOf(it);
    // Si este artículo aún no tiene historial suficiente, lo que haya hecho su tienda con otros artículos.
    let shopD=[];if(!d.length){const k=shopKey(it);items.filter(i=>i!==it&&shopKey(i)===k&&i.status!=='discarded').forEach(i=>dropsOf(i).forEach(x=>shopD.push(x)));}
    const src=d.length?d:shopD;if(!src.length)return '';
    const best=new Map();src.forEach(x=>{const o=best.get(x.ev);if(!o||x.pct>o.pct)best.set(x.ev,x);});
    const nexts=[...best.values()].map(x=>({...x,next:nextOf(x.ev,it)})).filter(x=>x.next).sort((a,b)=>a.next.t-b.next.t);
    const f=t=>new Date(t).toLocaleDateString('es-ES',{day:'numeric',month:'short'});
    return `<div class="rebajas"><b>${d.length?'Ha bajado en':`En ${esc(shopOf(it))} suele bajar en`}</b> ${[...best.values()].map(x=>`<span class="chip lowtot">${esc(x.ev)} ${x.year}: −${fmtNum(x.pct,0)} %</span>`).join(' ')}
      ${nexts.length?`<div class="hint" style="margin-top:4px">${nexts[0].next.now?`Ahora es <b>${esc(nexts[0].ev)}</b>: buen momento para comprobarlo.`:`Próxima: <b>${esc(nexts[0].ev)}</b>, desde el ${f(nexts[0].next.t)}.`}</div>`:''}</div>`;}

  // Ajustes: tu cumpleaños (día/mes), solo en este móvil.
  document.addEventListener('change',e=>{if(e.target.id!=='birthday')return;const v=clean(e.target.value);
    if(v&&!dd(v)){setStatus('Escribe el cumpleaños como día/mes, p. ej. 14/03.','err');return;}try{v?localStorage.setItem('birthday',v):localStorage.removeItem('birthday');}catch(_){}setStatus(v?'Cumpleaños guardado (solo en este móvil).':'Cumpleaños quitado.');});
  {const b=$('#birthday');if(b)try{b.value=localStorage.getItem('birthday')||'';}catch(e){}}
