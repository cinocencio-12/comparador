// Comparador · 38-mi-ficha.js
// «📝 Mi ficha» (24 dic 2026, pedido por Carlos): pestaña de la ficha del producto con dos apartados propios,
// Notas (texto libre) y Enlaces (manuales, despieces, tiendas, vídeos…). Es del producto: se guarda en todas sus
// ofertas (`myNotes`, `myLinks` = una línea por enlace «Título | https://…», `myAt`), así sigue aunque cambie la tienda
// y viaja con la nube. Se lee la más reciente. Enlaces solo http(s) (`safeUrl`) y texto siempre con `esc`.

  function myOf(all){const w=all.filter(o=>clean(o.myNotes)||clean(o.myLinks));if(!w.length)return {notes:'',links:''};
    const o=w.slice().sort((a,b)=>String(b.myAt||'').localeCompare(String(a.myAt||''))||String(b.myLinks||'').length-String(a.myLinks||'').length)[0];
    return {notes:o.myNotes||'',links:o.myLinks||''};}
  function myLinksParse(s){return String(s||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const i=l.lastIndexOf('|');
    const t=i>=0?l.slice(0,i).trim():'',u=(i>=0?l.slice(i+1):l).trim();return {t,u:safeUrl(u)?u:'',raw:l};});}
  const myHost=u=>{try{return new URL(u).hostname.replace(/^www\./,'');}catch(e){return '';}};

  function myFichaHtml(all){const m=myOf(all);const L=myLinksParse(m.links);const mine=space==='mine';
    const links=L.length?`<div class="mylinks">${L.map((x,i)=>`<div class="mylink">${x.u?`<a href="${esc(x.u)}" target="_blank" rel="noopener"><b>${esc(x.t||myHost(x.u))}</b><small>${esc(myHost(x.u))} ↗</small></a>`:`<span>${esc(x.raw)}</span>`}${mine?`<button type="button" class="iconbtn" data-mydel="${i}" aria-label="Quitar enlace">✕</button>`:''}</div>`).join('')}</div>`:`<p class="hint">Aún no hay enlaces.</p>`;
    return `<div class="ptab" data-pt="mine" ${pTab==='mine'?'':'hidden'}><p class="ptsub">Lo tuyo sobre este producto: notas y enlaces</p><div class="in myficha">
      <h3 class="lh">📝 Notas</h3>${mine?`<textarea id="myNotes" rows="8" style="width:100%" placeholder="Piezas, medidas, qué le falta, ideas de mejora…">${esc(m.notes)}</textarea>
      <div class="actions" style="margin-top:6px"><button class="btn small primary" type="button" id="mySaveNotes">Guardar notas</button></div>`:`<div class="mynotes">${esc(m.notes)||'<span class="hint">Sin notas.</span>'}</div>`}
      <h3 class="lh">🔗 Enlaces</h3>${links}
      ${mine?`<div class="fg" style="margin-top:8px"><div class="f c3"><label for="myLT">Título</label><input id="myLT" placeholder="Manual con despiece"></div><div class="f c3"><label for="myLU">Enlace</label><input id="myLU" inputmode="url" placeholder="https://…"></div></div>
      <div class="actions" style="margin-top:6px"><button class="btn small" type="button" id="myAddLink">＋ Añadir enlace</button></div>`:''}</div></div>`;}

  async function mySave(patch){const P=prodItems();const live=P.filter(o=>o.status!=='discarded');const all=live.length?live:P;if(!all.length)return;
    const m=myOf(prodItems());const now=new Date().toISOString();
    for(const o of all){o.myNotes=patch.notes!=null?patch.notes:m.notes;o.myLinks=patch.links!=null?patch.links:m.links;o.myAt=now;await put('items',o);}
    pTab='mine';render();}

  document.addEventListener('click',async e=>{const t=e.target;if(!prodKey||space!=='mine')return;
    if(t.closest('#mySaveNotes')){await mySave({notes:$('#myNotes').value.replace(/\s+$/,'')});setStatus('Notas guardadas.');return;}
    if(t.closest('#myAddLink')){const u=clean($('#myLU').value),tt=clean($('#myLT').value).replace(/\|/g,'/');
      if(!safeUrl(u)){setStatus('Pon un enlace que empiece por http:// o https://','err');return;}
      const notes=$('#myNotes')?$('#myNotes').value.replace(/\s+$/,''):null;
      const cur=myOf(prodItems()).links;await mySave({notes,links:(cur?cur.replace(/\s+$/,'')+'\n':'')+(tt?tt+' | ':'')+u});setStatus('Enlace añadido.');return;}
    const d=t.closest('[data-mydel]');if(d){const L=String(myOf(prodItems()).links||'').split('\n').map(l=>l.trim()).filter(Boolean);L.splice(+d.dataset.mydel,1);
      const notes=$('#myNotes')?$('#myNotes').value.replace(/\s+$/,''):null;await mySave({notes,links:L.join('\n')});setStatus('Enlace quitado.');return;}});

  // ---------- enlaces que llegan por el conector dentro de las notas del artículo (28 dic 2026) ----------
  // Una línea «Mi ficha: Título | https://…» en `notes` pasa a los Enlaces del producto (en todas sus ofertas, sin repetir) y se quita de la nota.
  const MY_LINE=/^\s*mi ficha:\s*(.+?)\s*\|\s*(https?:\/\/\S+)\s*$/i;
  let myImpBusy=false,myImpTimer=null;
  async function myImport(){if(myImpBusy)return 0;myImpBusy=true;let n=0;try{
    for(const it of items.filter(i=>!i._owner&&i.status!=='discarded'&&/mi ficha:/i.test(String(i.notes||'')))){
      const add=[],keep=[];for(const l of String(it.notes||'').split('\n')){const m=l.match(MY_LINE);if(m&&safeUrl(m[2]))add.push({t:m[1].replace(/\|/g,'/'),u:m[2]});else keep.push(l);}
      if(!add.length)continue;
      const k=key(groupName(it));const all=items.filter(i=>!i._owner&&i.status!=='discarded'&&key(groupName(i))===k);if(!all.includes(it))all.push(it);
      const cur=myOf(all);const have=new Set(myLinksParse(cur.links).map(x=>x.u));
      const L=String(cur.links||'').split('\n').map(l=>l.trim()).filter(Boolean);
      for(const a of add)if(!have.has(a.u)){have.add(a.u);L.push(a.t+' | '+a.u);n++;}
      it.notes=keep.join('\n').replace(/\n{3,}/g,'\n\n').trim();const now=new Date().toISOString();
      for(const o of all){o.myNotes=cur.notes;o.myLinks=L.join('\n');o.myAt=now;await put('items',o);}}
    }finally{myImpBusy=false;}return n;}
  function myImportSoon(){clearTimeout(myImpTimer);myImpTimer=setTimeout(()=>myImport().then(n=>{if(n)render();}).catch(()=>{}),1200);}

  // ---------- sembrado: lo buscado el 24 dic 2026 para el Krytac Barrett REC7 DI de Carlos ----------
  const REC7_NOTES=`Modelo: KTAEG-BREC7C-BK (REC7 DI Carbine, 1.ª generación). Caja Nautilus V2 con rodamientos de 8 mm, FET, motor Krytac 30K High Torque largo, hop-up rotativo, cañón interior 416 mm × 6,05, exterior 16", guardamanos M-LOK 15", miras KRISS, conector T-plug (Deans). Ojo: no es el MK3 (KTAEG-B3REC7C, con ECU, gatillo CMC, motor Neo y hop-up Gen 2); mirar la caja.

Despiece (manual V.03, págs. 23–28):
· KA008-01U bocacha de plástico (la naranja de serie) · KA008-02U prisionero de la bocacha
· KA194-10U bocacha metálica REC7 (freno de boca Barrett)
· KA010-03U cañón interior 416 mm · KA010-01U / KA010-02U cañón exterior / extensión
· KA018-00U cámara hop-up · KA018-13U goma hop-up · KA018-05U clip del cañón
· KA019-00A motor · KA001-71U muelle M120 (KA025-06U M100, KA025-08U M90)
· KA001-31A pistón · KA001-26A cabeza de cilindro · KA084-11A nozzle CNC Atomos · KA001-27A contactos
· KA232-01U guardamanos · KA232-02U tubo de gas · KA168-03A raíl lateral M-LOK corto
· KA099-00A / KA100-00A mira delantera / trasera · KA003-00A culata · KA003-02U cantonera
· KA002-30U placa de anilla · KA029-01U empuñadura

Bocacha: rosca 14 mm CCW (a izquierdas), prisionero con llave Allen 1,5 mm.
· Misma de plástico en negro: KTP-KA008-01AB (la naranja es KTP-KA008-01AO). Powair6 8,90 € (en tu lista).
· Metálica original Barrett: KTP-KA194-10A. No está en tiendas de la UE: Krytac 25 $, Evike US 21,75 $, Patrol Base (UK) 20,15 £, Land Warrior (UK) 24,99 £ agotada, Hero Outdoors 39,99 $.
· Alternativas negras 14 mm CCW en Gunfire: Specna de acero 9,96 €, 5KU SI King Comp 25,03 €, 5KU QG FRF 19,53 €, SHS QDC 18,01 € (agotada). Krytac x War Sport LVOA Top Hat 29 $ (krytac.com).

Cargadores: vale cualquier M4 de AEG. Trae un midcap de 150.
· Krytac Midcap 150 (KTP-KA206-00U): Airsoftzone 23,90 € (en tu lista); pack de 5 Airsoftzone 112,90 € negro / 104,90 € tierra; pack de 5 Gunfire 137,50 € (KRT-05-046505).
· Krytac 300 bolas metal (KTP-M4HC-BK01): Red Wolf. · Krytac 450 bolas polímero: Evike US (~33 $).

Batería: en la culata Krytac (tapa con botones a los dos lados, culata recogida del todo). T-plug. 11,1 V, máx. 30 A. Tubo 145 mm × Ø 25 mm, laterales 144 mm × Ø 20 mm. Nada de «candy bar» (si se hincha, se atasca la tapa).
· Titan 1000 mAh 11,1 V 25C Deans stick, Gunfire 37,25 € (en tu lista).
· Gens Ace 1000 mAh 11,1 V 25C stick T-plug, Taiwangun ~26 $ (GEA10003S25D, EAN 6928493326312).

Mejoras: según opiniones, el cañón interior de serie es mediocre → cañón de precisión de 416 mm + mejor goma. Goma Krytac naranja (KRT-08-035527) Gunfire 16,25 € (sin stock). Clip del cañón Krytac (Laylax) en Airsoftzone. Muelles M100/M90 para bajar potencia. Anillas de correa ambi; raíl Picatinny superior y M-LOK.`;
  const REC7_LINKS=[
    'Manual REC7 DI con despiece (PDF) | https://support.krytac.com/hc/en-us/article_attachments/8330236421275',
    'Manual REC7 MK3 (por si acaso) | https://support.krytac.com/hc/en-us/article_attachments/33747315000347',
    'Manual del arma real Barrett (referencia) | https://barrett.net/wp-content/uploads/2020/06/REC7DI-Manual-15453.pdf',
    'Bocacha negra de plástico · Powair6 8,90 € | https://www.powair6.com/en/flash-hider/7561-krytac-plastic-flash-hider-black.html',
    'Bocacha metálica REC7 · Krytac 25 $ | https://krytac.com/emg-barrett-rec-7-muzzle-brake',
    'Bocacha metálica REC7 · Evike US 21,75 $ | https://www.evike.com/products/23738/',
    'Bocacha metálica REC7 · Patrol Base 20,15 £ | https://www.patrolbase.co.uk/krytac-barrett-rec-7-style-flash-hider-14mm-ccw',
    'Bocacha metálica REC7 · Land Warrior 24,99 £ | https://www.landwarriorairsoft.com/product/krytac-black-barrett-flash-hidermuzzle-brake-14mm-ccw-11829',
    'Bocacha negra de plástico · Evike US 13,95 $ | https://www.evike.com/products/53552/',
    'Bocacha de acero Specna 14 mm · Gunfire 9,96 € | https://gunfire.com/en/products/steel-flash-hider-14mm-cw-ccw-1152222813.html',
    '5KU SI King Comp · Gunfire 25,03 € | https://gunfire.com/en/products/si-king-comp-flash-hider-1152233441.html',
    '5KU QG FRF · Gunfire 19,53 € | https://gunfire.com/en/products/qg-frf-flash-hider-black-1152226249.html',
    'Bocachas Krytac (LVOA Top Hat) | https://krytac.com/muzzle-devices',
    'Midcap Krytac 150 · Airsoftzone 23,90 € | https://www.airsoftzone.com/en/p/magazine-m4-midcap-150rds-109666/',
    'Midcap Krytac 150 x5 · Airsoftzone 112,90 € | https://www.airsoftzone.com/en/p/magazine-m4-midcap-150rds-5pcs-109667/',
    'Midcap Krytac 150 x5 · Gunfire 137,50 € | https://gunfire.com/en/products/set-of-5-magazines-150-krytac-bbs-for-m4-m16-replicas-1152241963.html',
    'Cargador Krytac 300 metal · Red Wolf | https://www.redwolfairsoft.com/krytac-300rds-m4-magazine.html',
    'Cargador Krytac 450 polímero · Evike US | https://www.evike.com/products/43960/',
    'Batería Titan 1000 mAh stick Deans · Gunfire 37,25 € | https://gunfire.com/en/products/li-po-titan-1000mah-11-1v-25c-deans-stick-battery-1152239594.html',
    'Batería Gens Ace 1000 mAh stick T-plug · Taiwangun | https://www.taiwangun.com/lipo-11-1v/gens-ace-25c-1000mah-3s1p-11-1v-airsoft-lipo-battery-t-plug',
    'Goma hop-up Krytac naranja · Gunfire 16,25 € | https://gunfire.com/en/products/krytac-hop-up-bucking-orange-1152233163.html',
    'Clip del cañón Krytac (Laylax) · Airsoftzone | https://www.airsoftzone.com/en/Krytac-Barrel-Clip-Laylax-26108en1306/',
    'Upper completo REC7 Carbine · Evike US | https://www.evike.com/products/23138/'].join('\n');
  async function seedRec7(){try{if(localStorage.getItem('seed_rec7a'))return;}catch(e){return;}
    const offers=items.filter(i=>i.status!=='discarded'&&(i.id==='mxz7i1a2kyo2k'||/\brec7\b/i.test(i.platform||'')&&isBase(i)));
    if(!offers.length)return;// aún no ha llegado de la nube: se intenta en el siguiente arranque
    const g=new Set(offers.map(o=>key(groupName(o))));const all=items.filter(i=>g.has(key(groupName(i)))&&i.status!=='discarded');
    const has=all.some(o=>clean(o.myNotes)||clean(o.myLinks));
    if(!has){const now=new Date().toISOString();for(const o of all){o.myNotes=REC7_NOTES;o.myLinks=REC7_LINKS;o.myAt=now;await put('items',o);}}
    try{localStorage.setItem('seed_rec7a','1');}catch(e){}}
