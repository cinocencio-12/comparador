// Comparador · 37-grafica.js
// Gráfica comparativa del producto (24 dic 2026), en la pestaña Histórico de la ficha, al estilo de la de hopup.store
// que le gustó a Carlos: una línea por tienda, eje de euros con rejilla, meses abajo, selector de año (o 12 meses / todo),
// precio o total con portes, y al tocar (o pasar el dedo) un punto sale su fecha, tienda y precio. Se pueden ocultar
// tiendas tocando la leyenda. Se dibuja en el móvil con el historial que ya hay (sin Claude ni librerías).

  const PC_COLORS=['#f59e0b','#38bdf8','#a78bfa','#34d399','#f472b6','#f87171','#facc15','#60a5fa','#c084fc','#4ade80'];
  const PC={};// estado por producto: {per, mode, hide:Set}
  const PC_DATA={};// puntos dibujados, para el toque
  const pcMonths=['ene','feb','mar','abr','may','jun','jul','ago','sept','oct','nov','dic'];
  function pcNice(lo,hi){const span=Math.max(hi-lo,1);const raw=span/5;const p=Math.pow(10,Math.floor(Math.log10(raw)));
    const step=[1,2,2.5,5,10].map(m=>m*p).find(s=>s>=raw)||10*p;return {lo:Math.floor(lo/step)*step,hi:Math.ceil(hi/step)*step,step};}
  function pcSeries(offers,mode){return offers.map((o,i)=>({o,color:PC_COLORS[i%PC_COLORS.length],pts:histPts(o).map(x=>({t:x.t,v:mode==='tot'&&x.tot>0?x.tot:x.p,p:x.p,tot:x.tot,src:x.src}))})).filter(s=>s.pts.length);}

  function prodChartHtml(gk,offers){const all=pcSeries(offers,'p');if(!all.length)return '';
    const st=PC[gk]||(PC[gk]={per:'',mode:'p',hide:new Set()});
    const years=[...new Set(all.flatMap(s=>s.pts.map(x=>new Date(x.t).getFullYear())))].sort();
    const yNow=new Date().getFullYear();if(!st.per)st.per=years.includes(yNow)?String(yNow):'all';
    const chip=(v,t)=>`<button type="button" class="chip" data-pcper="${esc(gk)}" data-v="${v}" aria-pressed="${st.per===v}">${t}</button>`;
    const legend=all.map(s=>`<button type="button" class="chip pcleg" data-pchide="${esc(gk)}" data-id="${esc(s.o.id)}" aria-pressed="${!st.hide.has(s.o.id)}"><i style="background:${s.color}"></i>${esc(shopOf(s.o))}</button>`).join('');
    return `<div class="pchart" data-pc="${esc(gk)}"><div class="pchead"><b>📈 Comparativa de precios</b>
        <span class="pcmode"><button type="button" class="chip" data-pcmode="${esc(gk)}" data-v="p" aria-pressed="${st.mode==='p'}">Precio</button><button type="button" class="chip" data-pcmode="${esc(gk)}" data-v="tot" aria-pressed="${st.mode==='tot'}">Con portes</button></span></div>
      <div class="pcper">${years.map(y=>chip(String(y),y)).join('')}${chip('12','12 meses')}${chip('all','Todo')}</div>
      <div class="pcsvg">${pcSvg(gk,offers)}</div><div class="pctip" hidden></div>
      ${all.length>1?`<div class="pclegend">${legend}</div>`:''}
      <p class="hint" style="margin:4px 0 0">Cada punto es un precio registrado ese día. Toca un punto para verlo.</p></div>`;}

  function pcSvg(gk,offers){const st=PC[gk];const ser=pcSeries(offers,st.mode).filter(s=>!st.hide.has(s.o.id));
    const now=Date.now();let t0,t1;
    if(/^\d{4}$/.test(st.per)){const y=+st.per;t0=new Date(y,0,1).getTime();t1=new Date(y+1,0,1).getTime();}
    else if(st.per==='12'){t1=now;t0=now-365*DAYMS;}
    else{const ts=ser.flatMap(s=>s.pts.map(x=>x.t));t0=ts.length?Math.min(...ts):now-30*DAYMS;t1=Math.max(now,ts.length?Math.max(...ts):now);if(t1-t0<20*DAYMS)t0=t1-20*DAYMS;}
    // cada tienda: los puntos del periodo y, si hay uno anterior, su valor al empezar (la línea no empieza en el aire)
    const vis=ser.map(s=>{const inP=s.pts.filter(x=>x.t>=t0&&x.t<=t1);const prev=s.pts.filter(x=>x.t<t0).pop();return {...s,inP,prev};}).filter(s=>s.inP.length||s.prev);
    if(!vis.length){PC_DATA[gk]=null;return `<p class="hint" style="margin:10px 0">Sin registros en este periodo.</p>`;}
    const vals=vis.flatMap(s=>[...s.inP.map(x=>x.v),...(s.prev?[s.prev.v]:[])]);const n=pcNice(Math.min(...vals)*0.95,Math.max(...vals)*1.03);
    const W=360,H=210,L=48,R=10,T=10,B=26;const X=t=>L+(t-t0)/(t1-t0)*(W-L-R),Y=v=>T+(1-(v-n.lo)/(n.hi-n.lo))*(H-T-B);
    let g='';for(let v=n.lo;v<=n.hi+1e-6;v+=n.step){const y=Y(v).toFixed(1);g+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" class="gr"/><text x="${L-5}" y="${+y+3.5}" text-anchor="end">${esc(fmtNum(v,n.step<1?2:0))} €</text>`;}
    // marcas del eje X: meses en un año o 12 meses; si es más largo, cada pocos meses con el año
    const span=(t1-t0)/DAYMS;const d0=new Date(t0);let m=new Date(d0.getFullYear(),d0.getMonth()+(d0.getDate()>1?1:0),1);const every=span>800?6:span>400?3:span>100?1:0;
    if(every){for(;m.getTime()<t1-DAYMS;m=new Date(m.getFullYear(),m.getMonth()+every,1)){const x=X(m.getTime());if(x<L-1||x>W-R+1)continue;
      g+=`<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${T}" y2="${H-B}" class="gr v"/><text x="${x.toFixed(1)}" y="${H-8}" text-anchor="middle">${pcMonths[m.getMonth()]}${span>400&&m.getMonth()===0?' '+String(m.getFullYear()).slice(2):''}</text>`;}}
    else{[t0,(t0+t1)/2,t1].forEach((t,i)=>{g+=`<text x="${X(t).toFixed(1)}" y="${H-8}" text-anchor="${['start','middle','end'][i]}">${esc(fd(t))}</text>`;});}
    const pts=[];let lines='';
    vis.forEach(s=>{const P=[...(s.prev?[{...s.prev,t:t0,ghost:true}]:[]),...s.inP];
      const path=P.map((x,i)=>`${i?'L':'M'}${X(x.t).toFixed(1)} ${Y(x.v).toFixed(1)}`).join('');
      const last=P[P.length-1];const endT=Math.min(t1,now);
      const area=vis.length===1?`<path d="${path}L${X(last.t).toFixed(1)} ${H-B}L${X(P[0].t).toFixed(1)} ${H-B}Z" fill="${s.color}" opacity=".14"/>`:'';
      lines+=area+`<path d="${path}" fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`;
      if(endT>last.t+DAYMS)lines+=`<line x1="${X(last.t).toFixed(1)}" x2="${X(endT).toFixed(1)}" y1="${Y(last.v).toFixed(1)}" y2="${Y(last.v).toFixed(1)}" stroke="${s.color}" stroke-width="2" stroke-dasharray="5 4" opacity=".7"/>`;
      s.inP.forEach(x=>{const cx=X(x.t),cy=Y(x.v);lines+=`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.2" fill="${s.color}"/>`;pts.push({cx,cy,t:x.t,v:x.v,p:x.p,tot:x.tot,src:x.src,shop:shopOf(s.o),color:s.color});});});
    PC_DATA[gk]={pts,W,H};
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Comparativa de precios"><rect x="${L}" y="${T}" width="${W-L-R}" height="${H-T-B}" class="bx"/>${g}${lines}<circle class="hl" r="7" cx="-20" cy="-20"/></svg>`;}

  function pcRedraw(gk){const box=document.querySelector(`.pchart[data-pc="${CSS.escape(gk)}"]`);if(!box)return;
    const offers=pcOffers(gk);const tmp=document.createElement('div');tmp.innerHTML=prodChartHtml(gk,offers);box.replaceWith(tmp.firstElementChild);}
  // ofertas del producto que se ven en su ficha (sin descartadas)
  const pcOffers=gk=>items.filter(i=>key(groupName(i))===gk&&i.status!=='discarded'&&!i.mergedInto);

  // toque o dedo encima: el punto más cercano
  function pcTip(e){const box=e.target.closest&&e.target.closest('.pchart');if(!box)return;const svg=box.querySelector('svg');const D=PC_DATA[box.dataset.pc];if(!svg||!D||!D.pts.length)return;
    const r=svg.getBoundingClientRect();const pt=e.touches?e.touches[0]:e;const x=(pt.clientX-r.left)/r.width*D.W,y=(pt.clientY-r.top)/r.height*D.H;
    let best=null,bd=1e9;D.pts.forEach(p=>{const d=Math.pow((p.cx-x)*1,2)+Math.pow((p.cy-y)*0.35,2);if(d<bd){bd=d;best=p;}});if(!best)return;
    const hl=svg.querySelector('.hl');hl.setAttribute('cx',best.cx);hl.setAttribute('cy',best.cy);hl.setAttribute('stroke',best.color);
    const tip=box.querySelector('.pctip');tip.hidden=false;
    tip.innerHTML=`<b>${esc(new Date(best.t).toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'}))}</b><span><i style="background:${best.color}"></i>${esc(best.shop)}: ${eur(best.p)}${best.tot&&Math.abs(best.tot-best.p)>0.005?` · ${eur(best.tot)} con portes`:''}${best.src==='manual'?' · a mano':best.src==='carrito'?' · del carrito':''}</span>`;
    const wrap=box.querySelector('.pcsvg').getBoundingClientRect(),bx=box.getBoundingClientRect();
    const px=wrap.left-bx.left+best.cx/D.W*wrap.width,py=wrap.top-bx.top+best.cy/D.H*wrap.height;
    tip.style.left=Math.max(4,Math.min(bx.width-tip.offsetWidth-4,px-tip.offsetWidth/2))+'px';tip.style.top=Math.max(0,py-tip.offsetHeight-12)+'px';}
  document.addEventListener('pointerdown',pcTip);document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'&&!e.buttons)return;pcTip(e);});

  document.addEventListener('click',e=>{const t=e.target;
    const a=t.closest('[data-pcper]');if(a){PC[a.dataset.pcper].per=a.dataset.v;pcRedraw(a.dataset.pcper);return;}
    const b=t.closest('[data-pcmode]');if(b){PC[b.dataset.pcmode].mode=b.dataset.v;pcRedraw(b.dataset.pcmode);return;}
    const c=t.closest('[data-pchide]');if(c){const S=PC[c.dataset.pchide].hide;const id=c.dataset.id;
      if(S.has(id))S.delete(id);else{const n=pcSeries(pcOffers(c.dataset.pchide),'p').filter(s=>!S.has(s.o.id)).length;if(n>1)S.add(id);}pcRedraw(c.dataset.pchide);return;}});
