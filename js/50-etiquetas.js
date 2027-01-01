// Etiquetas y «Aplica a»: 1) hoja para corregirlas (cambiar el nombre, juntar dos, borrar varias, deshacer); 2) sugerencias del editor
// útiles (primero las de la misma categoría y las más usadas; los números y medidas sueltas solo salen si se buscan); 3) arreglo de las
// etiquetas rotas en letras que dejaba la fusión. Pedido por Carlos (1 ene 2027). Comparte el ámbito global con el resto (ver js/LEEME.md).
  // ---------- arreglo: «Trazador» guardado como T, r, a, z… ----------
  // La fusión de ofertas partía el texto en letras. Se recupera lo que aún tienen las ofertas fusionadas; las letras sueltas se quitan.
  const tagsBroken=i=>Array.isArray(i.tags)&&i.tags.filter(t=>String(t).length===1).length>1;
  async function fixCharTags(){const L=items.filter(i=>!i._owner&&tagsBroken(i));const seen=new Set();
    const from=(i,d)=>d>6?[]:items.filter(o=>o.mergedInto===i.id&&o!==i).flatMap(o=>[...tagList(o).filter(t=>t.length>1),...from(o,d+1)]);
    for(const i of L){const out=[];seen.clear();[...tagList(i).filter(t=>t.length>1),...from(i,0)].forEach(t=>{const k=norm(t);if(!seen.has(k)){seen.add(k);out.push(t);}});i.tags=out.join(', ');await put('items',i);}
    return L.length;}
  // ---------- sugerencias del editor ----------
  const chipNoise=v=>!/[a-záéíóúñ]{2}/i.test(v.replace(/\d+([.,]\d+)?\s*(mm|cm|m|kg|g|mah|v|w|bbs?|rounds|bolas|pulgadas)\b/gi,''));// «123499», «-», «1100mm», «15 BBs»
  function chipRank(kind){const cat=norm(F('fCategory').value),m=new Map();
    const add=(v,same)=>{const k=norm(v);if(!k||k.length<2)return;const x=m.get(k)||{v,n:0,s:0};x.n++;if(same)x.s++;m.set(k,x);};
    for(const i of items){if(i.status==='discarded'||i.id===editingId)continue;const same=!!cat&&norm(i.category)===cat;
      (kind==='applies'?[...compatList(i),...splitList(i.platform)]:tagList(i)).forEach(v=>add(v,same));}
    return [...m.values()].filter(x=>!chipNoise(x.v)||(kind==='applies'&&x.n>2)).sort((a,b)=>b.s-a.s||b.n-a.n||a.v.localeCompare(b.v,'es')).map(x=>x.v);}
  // ---------- hoja «Corregir etiquetas y modelos» ----------
  let etKind='tags',etOpen='',etSel=new Set(),etUndo=null,etOnce=false;
  const ET_F={tags:['tags'],applies:['compat','platform']};
  function etAll(){const m=new Map();for(const i of items){if(i._owner||i.mergedInto)continue;const done=new Set();
      for(const f of ET_F[etKind])for(const v of splitList(i[f])){const k=norm(v)||v;if(!m.has(k))m.set(k,{k,v,l:[]});if(!done.has(k)){done.add(k);m.get(k).l.push(i);}}}
    return [...m.values()];}
  const etN=l=>new Set(l.map(i=>key(groupName(i)))).size;
  function etDraw(){const q=norm($('#etQ').value);let L=etAll();const all=L.length;if(q)L=L.filter(x=>x.k.includes(q));if(etOnce)L=L.filter(x=>etN(x.l)===1);
    L.sort((a,b)=>a.v.localeCompare(b.v,'es',{numeric:true}));const top=L.slice(0,150);
    document.querySelectorAll('[data-etk]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.etk===etKind)));$('#etOnce').setAttribute('aria-pressed',String(etOnce));
    $('#etCount').textContent=`${L.length} de ${all}${L.length>top.length?` · salen las primeras ${top.length}: busca para ver otras`:''}`;
    $('#etList').innerHTML=top.map(x=>{const n=etN(x.l),op=etOpen===x.k;
      return `<div class="etrow"><label class="etck"><input type="checkbox" data-etsel="${esc(x.k)}" ${etSel.has(x.k)?'checked':''} aria-label="Marcar ${esc(x.v)}"></label><button type="button" class="etname" data-etopen="${esc(x.k)}" aria-expanded="${op}"><b>${esc(x.v)}</b><small>${n} ${n===1?'producto':'productos'}</small></button>`+
        (op?`<div class="eted"><input id="etNew" value="${esc(x.v)}" aria-label="Nombre nuevo"><button class="btn small primary" type="button" data-etsave="${esc(x.k)}">Cambiar</button><p class="hint">En: ${esc([...new Set(x.l.map(i=>groupName(i)))].slice(0,4).join(' · '))}${n>4?'…':''}. Si escribes uno que ya existe, se juntan.</p></div>`:'')+'</div>';}).join('')||'<p class="hint">Nada con esa búsqueda.</p>';
    const s=$('#etDel');s.hidden=!etSel.size;s.textContent=`Borrar ${etSel.size}`;$('#etUndo').hidden=!etUndo;}
  // Cambia (to) o borra (to='') los valores `ks` en todos los artículos propios y en lo que haya abierto en el editor.
  async function etApply(ks,to){const S=new Set(ks),undo=[];to=clean(to);let n=new Set();
    const conv=v=>{const out=[],seen=new Set();let hit=false;for(const t of splitList(v)){const k=norm(t)||t;let w=t;if(S.has(k)){hit=true;w=to;}if(!w)continue;for(const p of splitList(w)){const kk=norm(p);if(!seen.has(kk)){seen.add(kk);out.push(p);}}}return hit?out.join(', '):null;};
    for(const i of items){if(i._owner)continue;const was={};let ch=false;for(const f of ET_F[etKind]){const r=conv(i[f]);if(r!=null&&r!==i[f]){was[f]=i[f];i[f]=r;ch=true;}}
      if(ch){undo.push([i.id,was]);n.add(key(groupName(i)));await put('items',i);}}
    const id=etKind==='tags'?'fTags':'fCompat';const r=conv(F(id).value);if(r!=null){F(id).value=r;}if(etKind==='applies'&&F('fPlatform')){const p=conv(F('fPlatform').value);if(p!=null)F('fPlatform').value=p;}drawAllChips();
    etUndo=undo.length?undo:null;etSel.clear();etOpen='';etDraw();render();return n.size;}
  function openTags(kind){etKind=kind==='applies'?'applies':'tags';etOpen='';etSel.clear();etUndo=null;etOnce=false;$('#etQ').value='';$('#etMsg').textContent='';etDraw();$('#etBg').hidden=$('#etSheet').hidden=false;navEnsure();}
  const closeTags=()=>{$('#etBg').hidden=$('#etSheet').hidden=true;};
  (()=>{let T=null;const s=$('#etSheet'),msg=t=>{$('#etMsg').textContent=t;};
    document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ettags]');if(b)openTags(b.dataset.ettags);});
    $('#etBg').addEventListener('click',closeTags);$('#etClose').addEventListener('click',closeTags);
    $('#etQ').addEventListener('input',()=>{etOpen='';etDraw();});
    s.addEventListener('change',e=>{const c=e.target.closest('[data-etsel]');if(!c)return;c.checked?etSel.add(c.dataset.etsel):etSel.delete(c.dataset.etsel);const d=$('#etDel');d.classList.remove('armed');d.hidden=!etSel.size;d.textContent=`Borrar ${etSel.size}`;});
    s.addEventListener('click',async e=>{const t=e.target,g=x=>t.closest(x);let b;
      if(b=g('[data-etk]')){etKind=b.dataset.etk;etOpen='';etSel.clear();etUndo=null;msg('');etDraw();return;}
      if(g('#etOnce')){etOnce=!etOnce;etDraw();return;}
      if(b=g('[data-etopen]')){etOpen=etOpen===b.dataset.etopen?'':b.dataset.etopen;etDraw();const i=$('#etNew');if(i)i.focus();return;}
      if(b=g('[data-etsave]')){const to=clean($('#etNew').value);if(!to){msg('Escribe el nombre nuevo, o márcala y pulsa Borrar.');return;}b.disabled=true;const n=await etApply([b.dataset.etsave],to);msg(n?`Cambiado a «${to}» en ${n} ${n===1?'producto':'productos'}.`:'Ya se llamaba así.');return;}
      if(b=g('#etDel')){if(!b.classList.contains('armed')){b.classList.add('armed');b.textContent='¿Seguro? Pulsa otra vez';clearTimeout(T);T=setTimeout(()=>{b.classList.remove('armed');b.textContent=`Borrar ${etSel.size}`;},4000);return;}
        clearTimeout(T);b.classList.remove('armed');const k=etSel.size,n=await etApply([...etSel],'');msg(`${k} ${k===1?'borrada':'borradas'} de ${n} ${n===1?'producto':'productos'}. Los productos siguen igual.`);return;}
      if(g('#etUndo')&&etUndo){const u=etUndo;etUndo=null;for(const [id,was] of u){const i=items.find(x=>x.id===id);if(!i)continue;Object.assign(i,was);await put('items',i);}etDraw();render();msg('Deshecho.');}});
    s.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='etNew'){e.preventDefault();const b=s.querySelector('[data-etsave]');if(b)b.click();}});})();
