// Comparador · 16-arranque.js
// Parte del código de la app, que se carga en orden desde index.html (ver js/LEEME.md).
  // ---------- arranque ----------
  (async()=>{
    // Versión nueva: al arrancar se actualiza sola; si estás usando la app, aviso con botón «Actualizar».
    const APP_V='2027-01-01c';
    async function hardUpdate(v){try{const rs=await navigator.serviceWorker.getRegistrations();for(const r of rs)await r.update().catch(()=>{});}catch(e){}
      try{if(window.caches){for(const k of await caches.keys())await caches.delete(k);}}catch(e){}
      location.replace(location.pathname+'?v='+encodeURIComponent(v||Date.now()));}
    function showUpdate(v,stuck){const b=$('#updBar');$('#updTxt').textContent=stuck?'No se ha podido cargar la versión nueva sola.':'Hay una versión nueva de la app.';b.hidden=false;
      $('#updBtn').onclick=()=>{$('#updBtn').disabled=true;$('#updBtn').textContent='Actualizando…';hardUpdate(v);};$('#updLater').onclick=()=>{b.hidden=true;sessionStorage.setItem('updLater',v);};}
    window.APP_V=APP_V;{const e=document.getElementById('appVer');if(e)e.textContent='Versión '+APP_V;}
    async function checkVersion(boot){try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=(await r.json()).v;if(!v||v===APP_V)return;
      const tried=sessionStorage.getItem('reloadedFor')===v;const busy=!$('#form').hidden||!$('#shareSheet').hidden||!$('#linkSheet').hidden;
      if(boot&&!tried&&!busy){sessionStorage.setItem('reloadedFor',v);hardUpdate(v);return;}
      if(sessionStorage.getItem('updLater')===v&&!boot)return;
      showUpdate(v,tried);
      try{if(document.visibilityState!=='visible'&&Notification.permission==='granted'){const reg=await navigator.serviceWorker.getRegistration();reg&&reg.showNotification('Comparador',{body:'Hay una versión nueva. Toca para actualizar.',icon:'icons/icon-192.png',badge:'icons/icon-96.png',tag:'upd'});}}catch(e){}
    }catch(e){}}
    checkVersion(true);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkVersion(false);});setInterval(()=>checkVersion(false),5*60*1000);
    items=await getAll('items').catch(()=>[]);
    initCloud();
    try{await Promise.race([loadFx(),new Promise(r=>setTimeout(r,4000))]);}catch(e){}
    render();
    if(!cfg.key){$('#settings').hidden=false;setStatus('Pega tu clave de API en Ajustes para que todo se lea solo.');}
    if('serviceWorker' in navigator){try{await navigator.serviceWorker.register('sw.js');}catch(e){}}

    await drainInbox();
    await importFromHash();
    batchBar();
    autoFuseSameUrl().then(n=>{if(n){render();setStatus(`He juntado ${n} ${n===1?'oferta repetida':'ofertas repetidas'} (misma tienda y mismo enlace). Las viejas están en Descartados.`);}}).catch(()=>{});
    if(typeof seedDreams==='function'){const nd=await seedDreams().catch(()=>0);await patchDreams().catch(()=>0);if(nd){render();setStatus(`✨ ${nd} ${nd===1?'cosa':'cosas'} en Sueños imposibles (Listas › Sueños).`);}}
    if(typeof seedShopsGolf==='function'){const ng=await seedShopsGolf().catch(()=>0);if(ng)render();}
    if(typeof plantRecat==='function'){const np=await plantRecat().catch(()=>0);if(np)setStatus(`🌱 ${np} ${np===1?'producto de Huerto ordenado':'productos de Huerto ordenados'} en sus categorías y subcategorías (Plantones, Semillas, Bonsái…).`);}
    if(typeof astroRecat==='function'){const na=await astroRecat().catch(()=>0);if(na)setStatus(`🔭 ${na} ${na===1?'cosa':'cosas'} de astronomía en sus categorías (Telescopios, Accesorios…).`);}
    if(typeof fixCharTags==='function'){const nt=await fixCharTags().catch(()=>0);if(nt)render();}
    if(typeof legoAutoFill==='function'){const nl=await legoAutoFill().catch(()=>0);if(nl)render();}
    if(typeof seedRec7==='function'){await seedRec7().catch(()=>{});}
    if(typeof shopImport==='function'){await shopImport().catch(()=>0);}
    if(typeof myImport==='function'){await myImport().catch(()=>0);}
    if(typeof csImportSoon==='function')csImportSoon();
    if(typeof gpAutoFill==='function')gpAutoFill().then(n=>{if(n){setStatus(`🌱 ${n} ${n===1?'planta completada':'plantas completadas'} con la enciclopedia del Garden Planner.`);render();}}).catch(()=>{});
    await scanPhotos();render();
    fixPhantomDiscounts().catch(()=>{}).finally(()=>autoWatch());// agrupar ya no va solo al abrir: botón «Agrupar productos iguales» (Filtros y herramientas)
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)drainInbox();});
  })();
