  // Enciclopedia del Garden Planner dentro del Comparador: copia en data/plantas.json (tools/gp_sync.py), cargada solo si hace falta.
  // - Editor (Huerto): «🔎 Buscar en la enciclopedia» rellena la ficha de la planta con la elegida.
  // - Al abrir: los productos de Huerto sin ficha que se reconocen por el nombre se completan solos (solo lo vacío).
  // - Ficha del producto: «De qué va», su ficha completa y «Abrir en Garden Planner».
  let gpDb=null,gpLoading=null;
  const GP_STOP=new Set(['de','del','la','el','los','las','y','en','con','para','generico','generica','variedad']);
  const gpWords=t=>norm(t).replace(/\([^)]*\)/g,' ').replace(/[^a-z0-9ñ]+/g,' ').split(' ').filter(w=>w&&!GP_STOP.has(w));
  const gpSing=w=>w.length<4||!/s$/.test(w)?w:/[lnrdj]es$/.test(w)?w.slice(0,-2):w.slice(0,-1);
  function gpLoad(){if(gpDb)return Promise.resolve(gpDb);if(gpLoading)return gpLoading;
    gpLoading=fetch('data/plantas.json?v='+(window.APP_V||'')).then(r=>r.ok?r.json():null).then(d=>{
      gpDb=(d&&d.plants||[]).map(p=>({...p,_w:[...new Set(gpWords(p.n).map(gpSing))],_s:gpWords(p.plSci||'').slice(0,2)}));return gpDb;}).catch(()=>{gpLoading=null;return [];});
    return gpLoading;}
  // La planta de la enciclopedia que nombra el texto: todas sus palabras están (singular/plural da igual); gana la más concreta.
  function gpMatch(txt){if(!gpDb)return null;const w=new Set(gpWords(txt).map(gpSing));const ws=gpWords(txt);let best=null,bs=0;
    for(const p of gpDb){let sc=0;if(p._w.length&&p._w.every(x=>w.has(x)))sc=p._w.length*10+(/\((gen[eé]ric[oa])\)/i.test(p.n)?1:2);
      if(p._s.length===2&&ws.join(' ').includes(p._s.join(' ')))sc=Math.max(sc,25+(/\(gen[eé]ric[oa]\)/i.test(p.n)?0:1));
      if(sc>bs){bs=sc;best=p;}}
    return best;}
  function gpSearch(q,n){if(!gpDb)return [];const t=norm(q);if(t.length<2)return [];const ws=t.split(' ');
    return gpDb.map(p=>{const h=norm(p.n+' '+(p.plSci||''));if(!ws.every(w=>h.includes(w)))return null;return [p,(norm(p.n).startsWith(t)?0:1)+(/\(gen[eé]ric[oa]\)/i.test(p.n)?0:0.5)+p.n.length/100];})
      .filter(Boolean).sort((a,b)=>a[1]-b[1]).slice(0,n||8).map(x=>x[0]);}
  const gpSpecsOf=p=>Object.fromEntries(Object.entries(p).filter(([k])=>/^pl[A-Z]/.test(k)));
  // Editor: buscador.
  (function(){const box=$('#specBox');if(!box||$('#gpFind'))return;
    const d=document.createElement('div');d.id='gpFind';d.hidden=true;d.style.margin='6px 0';
    d.innerHTML=`<input id="gpQ" placeholder="🔎 Buscar en la enciclopedia del Garden Planner (romero, tomate cherry…)" autocomplete="off"><div id="gpRes" class="gpres"></div>`;
    $('#gpPaste').after(d);
    $('#gpQ').addEventListener('focus',()=>gpLoad());
    $('#gpQ').addEventListener('input',async()=>{await gpLoad();const r=gpSearch($('#gpQ').value);
      $('#gpRes').innerHTML=r.map(p=>`<button class="btn small" type="button" data-gpid="${esc(p.plGpId)}" style="margin:3px 4px 0 0">${esc(p.n)}${p.plSci?` <i class="hint">${esc(p.plSci)}</i>`:''}</button>`).join('')||($('#gpQ').value.length>1?'<span class="hint">No está en la enciclopedia.</span>':'');});
    $('#gpRes').addEventListener('click',e=>{const b=e.target.closest('[data-gpid]');if(!b)return;const p=(gpDb||[]).find(x=>x.plGpId===b.dataset.gpid);if(!p)return;
      const sp=gpSpecsOf(p);Object.entries(sp).forEach(([k,v])=>setSpec(k,v));if(!clean(F('fProduct').value))F('fProduct').value=p.n.replace(/\s*\(gen[eé]ric[oa]\)/i,'');
      specVis();box.open=true;$('#gpRes').innerHTML='';$('#gpQ').value='';setStatus(`Ficha de ${p.n} puesta desde la enciclopedia (${Object.keys(sp).length} datos)`);});
  })();
  // Al abrir: completa lo vacío de los productos de Huerto (cada producto se intenta una vez; se recuerda en gpTried).
  async function gpAutoFill(){const cand=items.filter(i=>i.status!=='discarded'&&typeof isPlantCat==='function'&&isPlantCat(i.category)&&!(i.specs&&i.specs.plGpId));
    if(!cand.length)return 0;const tried=new Set(JSON.parse(localStorage.getItem('gpTried')||'[]'));const todo=cand.filter(i=>!tried.has(i.id));if(!todo.length)return 0;
    await gpLoad();if(!gpDb||!gpDb.length)return 0;let n=0;
    for(const it of todo){tried.add(it.id);if(/bons[aá]i|herramient|maceta|sustrato|abono|riego|tijera/i.test((it.sub||'')+' '+(it.category==='Huerto'?it.product:'')))continue;
      const p=gpMatch([it.product,it.variant,it.brand].filter(Boolean).join(' '));if(!p)continue;
      const sp=gpSpecsOf(p),cur=it.specs||{};let ch=0;Object.entries(sp).forEach(([k,v])=>{if(!clean(cur[k])){cur[k]=v;ch++;}});
      if(!(it.images||[]).length&&p.img&&/^\/fotos\/[\w./-]+$/.test(p.img)){it.images=[GP_URL+p.img.slice(1)];ch++;}
      if(ch){it.specs=cur;it.updatedAt=Date.now();await put('items',it);n++;}}
    localStorage.setItem('gpTried',JSON.stringify([...tried].slice(-3000)));return n;}
  // Ficha del producto: «De qué va» y enlace. Para la ficha completa, el apartado Ficha técnica ya enseña todos los datos.
  function gpAboutHtml(specs){if(!specs||!(specs.plDesc||specs.plGpId))return '';
    const chips=[specs.plDiff&&'Dificultad '+specs.plDiff.toLowerCase(),specs.plSun,specs.plWater&&'Riego '+specs.plWater.toLowerCase(),specs.plCycle,specs.plSpace&&'Marco '+specs.plSpace+' cm'].filter(Boolean);
    return `<div class="gpabout">${specs.plDesc?`<p><b>🌱 De qué va:</b> ${esc(specs.plDesc)}</p>`:''}${chips.length?`<p>${chips.map(c=>`<span class="chip">${esc(c)}</span>`).join(' ')}</p>`:''}</div>`;}
