// Comparador · 41-cestas-compartidas.js
// Cestas compartidas: varias personas meten cosas en la misma. Cada una escribe SOLO en su cuenta y lee lo de las demás, así valen las
// reglas de Firestore de siempre: users/{uid}/items/cesta_<id> con kind:'basket' y visibleTo = los demás de la cesta (nadie más la ve).
// Ese documento lleva una copia de mis líneas (nombre, tienda, precio, portes, miniatura) y lo que he marcado como comprado (got).
// La cesta es de quien la crea (nombre, mes, personas); en la mía queda baskets[id].shared=[{e,n}] y en la de los invitados, guest:true.
  const csSh=new Map();// id de cesta → Map(uid de otra persona → su documento)
  let csReady=false,csMineReady=false,csPubT=null;const csPubLast=new Map();
  const csMyMail=()=>{try{return me?lc(me.email):'';}catch(e){return '';}};
  const csMyName=()=>{try{return clean(me&&(me.displayName||me.email)).split(/[\s@]/)[0]||'Yo';}catch(e){return 'Yo';}};
  const csFirst=n=>clean(n).split(/[\s@]/)[0];
  const csKey=(mail,i)=>mail+'|'+i;
  // Documento de quien creó la cesta (null si es mía o ya no la comparte conmigo).
  function csOwnerDoc(id){const m=csSh.get(id);if(!m)return null;const mine=csMyMail();for(const d of m.values())if(d._mail&&d._mail===lc(d.ownerE)&&(d.members||[]).some(p=>lc(p&&p.e)===mine))return d;return null;}
  function csGuests(){const out=[];for(const id of csSh.keys()){const own=baskets[id];if(own&&!own.guest)continue;/* es mía: nadie puede hacerse pasar por ella */if(own&&own.del)continue;const d=csOwnerDoc(id);if(!d)continue;
      out.push({c:0,...(own||{}),id,guest:true,name:clean(d.name).slice(0,60)||'Cesta',month:csOk(d.month),lines:(own&&own.lines)||[],ownerE:lc(d.ownerE),ownerN:clean(d.ownerN).slice(0,60)||d.ownerE,members:(d.members||[]).slice(0,20).map(p=>({e:lc(p.e),n:clean(p.n).slice(0,60)}))});}
    return out;}
  // Las demás personas de una cesta: [{e,n}].
  const csPeople=b=>b.guest?[{e:b.ownerE,n:b.ownerN},...(b.members||[]).filter(p=>p.e!==csMyMail())]:(b.shared||[]);
  const csWho=b=>csPeople(b).map(p=>csFirst(p.n)||p.e).join(', ');
  // Documentos de los demás, solo de quien está en la cesta.
  function csOthers(b){const m=csSh.get(b.id);if(!m)return [];const ok=new Map(csPeople(b).map(p=>[p.e,p.n]));return [...m.entries()].filter(([,d])=>ok.has(d._mail)).map(([uid,d])=>({uid,d,mail:d._mail,name:csFirst(ok.get(d._mail)||d.byN)||d._mail}));}
  function csGotBy(b,k){if((b.got||{})[k])return 'ti';for(const o of csOthers(b))if(Array.isArray(o.d.got)&&o.d.got.includes(k))return o.name;return '';}
  const csImgOk=u=>typeof u==='string'&&(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(u)||safeUrl(u))?u:'';
  // Líneas de los demás como artículos de quita y pon (no se guardan en mi lista), para usar las mismas cuentas.
  function csExtLines(b){const out=[];for(const o of csOthers(b))for(const l of (Array.isArray(o.d.lines)?o.d.lines:[]).slice(0,200)){if(!l||!clean(l.i))continue;const cur=normCur(l.cur||'EUR');const img=csImgOk(l.img);
      const it={id:'x:'+o.uid+':'+l.i,_owner:o.uid,_ext:true,product:clean(l.name).slice(0,200)||'Artículo',store:clean(l.store).slice(0,80),url:safeUrl(l.url),price:num(l.price),shipping:num(l.ship),freeFrom:num(l.free),notes:l.gratis?'envío gratis':'',country:clean(l.country).slice(0,2),outsideEU:!!l.out,vatExcl:!!l.vatExcl,availability:clean(l.avail).slice(0,60),discount:0,status:l.st==='done'?'bought':l.st==='off'?'discarded':'pending',images:img?[img]:[]};
      if(cur!=='EUR')it.orig={currency:cur,price:0,shipping:0};
      out.push({l:{i:it.id},it,q:Math.min(99,Math.max(1,Math.round(num(l.q))||1)),k:csKey(o.mail,l.i),ext:o.name});}
    return out;}
  function csExtRow(b,x){const it=x.it,p=csPic(it),st=x.st;
    return `<div class="cs-it ${st==='buy'?'':'done'}">${p?`<img class="ph" src="${esc(p)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'<span class="ph">📦</span>'}
      <div style="min-width:0"><div class="nm" style="cursor:default">${esc(it.product)}</div><small class="cs-who">👤 De ${esc(x.ext)}</small>${isOut(it)&&st==='buy'?' <span class="chip err">Agotado</span>':''}${st!=='buy'?`<small class="hint">${st==='off'?'Descartado':x.got?`Lo ha comprado ${esc(x.got)}`:'Comprado'}</small>`:''}</div>
      <div class="pr">${st==='done'?'✓':st==='off'?'—':isUnread(it)?'Sin precio':eur(calc(it).after*x.q)}</div>
      <div class="ct">${st==='buy'?`${x.q>1?`<span class="chip">${x.q} uds.</span>`:''}${it.url?`<a class="btn small primary" href="${esc(it.url)}" target="_blank" rel="noopener">Ir ↗</a>`:''}<button class="btn small" type="button" data-csgot="${esc(x.k)}">Lo he comprado yo</button>`:(b.got||{})[x.k]?`<button class="btn small" type="button" data-csgot="${esc(x.k)}">Deshacer</button>`:''}</div></div>`;}
  // Un regalo para alguien de la cesta no se le enseña (igual que al compartir artículos).
  function csSecret(b,it){const pp=csPeople(b);if(!pp.length)return false;const cm=contactsByName();
    return peopleList(it).some(g=>{const n=norm(g),mail=cm.get(n);return pp.some(p=>(mail&&mail===p.e)||norm(p.n)===n||norm(csFirst(p.n))===norm(csFirst(g)));});}

  // ---------- publicar lo mío ----------
  const csThumbs=new WeakMap();
  async function csThumb(it){const im=(it.images||[])[0];if(!im)return '';if(typeof im==='string')return safeUrl(im)&&im.length<600?im:'';if(!isBlob(im))return '';if(csThumbs.has(im))return csThumbs.get(im);let r='';
    try{const bmp=await createImageBitmap(im);const s=Math.min(1,150/Math.max(bmp.width,bmp.height));const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(bmp.width*s));cv.height=Math.max(1,Math.round(bmp.height*s));const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(bmp,0,0,cv.width,cv.height);r=cv.toDataURL('image/jpeg',.7);}catch(e){}
    csThumbs.set(im,r);return r;}
  async function csDocOf(b){const lines=[];for(const l of b.lines||[]){const it=csItem(l.i);if(!it||csSecret(b,it))continue;const c=calc(it),ship=shipOf(it),free=freeOf(it);
      lines.push({i:l.i,q:Math.max(1,Math.round(num(l.q))||1),name:fullName(it),store:shopOf(it),url:safeUrl(it.url)||'',price:c.after,ship,free,gratis:!ship&&!free&&hasShipInfo(it),country:clean((shopRec(it)||{}).country||it.country).toUpperCase(),out:outsideEU(it),vatExcl:vatExclOf(it),cur:foreignCur(it)?(it.orig.currency!=='EUR'?it.orig.currency:it.orig.shipCurrency):'EUR',avail:clean(it.availability),st:csState(it),img:await csThumb(it)});}
    const d={kind:'basket',status:'basket',product:'🧺 '+b.name,store:'',price:0,images:[],bid:b.id,name:b.name,month:csOk(b.month),ownerE:b.guest?b.ownerE:csMyMail(),ownerN:b.guest?b.ownerN:clean(me.displayName||me.email),byN:clean(me.displayName||me.email),members:b.guest?b.members:b.shared,lines,got:Object.keys(b.got||{}).filter(k=>b.got[k]),visibleTo:[...new Set(csPeople(b).map(p=>p.e))]};
    if(JSON.stringify(d).length>800000)d.lines.forEach(l=>{l.img='';});return JSON.parse(JSON.stringify(d));}
  function csPubSoon(ms){clearTimeout(csPubT);csPubT=setTimeout(()=>csPublish().catch(e=>{console.warn('cestas compartidas',e);}),ms||1500);}
  // Sube solo lo que ha cambiado. Espera a tener mis artículos cargados, para no publicar una cesta vacía desde un aparato recién estrenado.
  let csPubbing=false;
  async function csPublish(){if(!fs||!me||!csReady||!csMineReady)return;if(csPubbing){csPubSoon(800);return;}csPubbing=true;try{const uidMe=me.uid;
    for(const b of csList()){const pub=b.guest?!!baskets[b.id]:(b.shared||[]).length>0,id='cesta_'+b.id;
      if(!pub){if(b.pub&&csPubLast.get(b.id)!=='-'){await itemRef(uidMe,id).delete();csPubLast.set(b.id,'-');}continue;}
      const d=await csDocOf(b),h=JSON.stringify(d);if(csPubLast.get(b.id)===h||!me||me.uid!==uidMe)continue;
      try{await itemRef(uidMe,id).set({...d,updatedAt:Date.now()});csPubLast.set(b.id,h);}catch(e){setStatus('No se ha podido compartir la cesta. Se reintentará al abrir la app.','err');throw e;}}
    for(const b of Object.values(baskets))if(b&&b.del&&b.pub&&Date.now()-(b.at||0)<30*864e5&&csPubLast.get(b.id)!=='-'){await itemRef(uidMe,'cesta_'+b.id).delete();csPubLast.set(b.id,'-');}
    }finally{csPubbing=false;}}
  // Para que los demás vean lo que pongo, tienen que estar en mis contactos (así funciona compartir en toda la app).
  let csJoining=false;
  async function csJoin(b){if(!me||csJoining)return;const have=new Set((profile.contacts||[]).map(c=>lc(c.email)));const add=csPeople(b).filter(p=>p.e&&!have.has(p.e));if(!add.length)return;csJoining=true;
    try{const names=new Set((profile.contacts||[]).map(c=>norm(c.name)));for(const p of add){let n=csFirst(p.n)||p.e,k=2;const n0=n;while(names.has(norm(n)))n=n0+' '+(k++);names.add(norm(n));profile.contacts=[...(profile.contacts||[]),{name:n,email:p.e}];}
      await saveProfile();drawContacts();}catch(e){console.warn('cesta: contactos',e);}finally{csJoining=false;}}

  // ---------- recibir ----------
  const csIsDoc=(id,d)=>(d&&d.kind==='basket')||/^cesta_/.test(id||'');
  function csShSet(uidO,mail,id,d){const bid=String(id).replace(/^cesta_/,'');if(!d){const m=csSh.get(bid);if(m){m.delete(uidO);if(!m.size)csSh.delete(bid);}return;}
    if(d.bid!==bid)return;if(!csSh.has(bid))csSh.set(bid,new Map());csSh.get(bid).set(uidO,{...d,_mail:lc(mail)});
    // Aviso la primera vez que alguien me mete en una cesta
    const g=csGuests().find(x=>x.id===bid);if(!g||baskets[bid])return;let seen=[];try{seen=JSON.parse(localStorage.getItem('csSeen')||'[]');}catch(e){}if(seen.includes(bid))return;
    try{localStorage.setItem('csSeen',JSON.stringify([...seen,bid].slice(-200)));}catch(e){}setStatus(`🧺 ${csFirst(g.ownerN)} ha compartido contigo la cesta «${g.name}». Está en Listas › Cestas.`);}
  function csShDrop(uidO){for(const [k,m] of csSh){m.delete(uidO);if(!m.size)csSh.delete(k);}}
  function csShForget(){csSh.clear();csPubLast.clear();csReady=csMineReady=false;clearTimeout(csPubT);}

  // ---------- hoja «Compartir con…» ----------
  function openCsPeople(id){if(!me){setStatus('Para compartir una cesta tienes que entrar con tu cuenta (Ajustes).','err');return;}csAdd={people:id,ids:[]};csDraw();$('#csBg').hidden=$('#csSheet').hidden=false;setTimeout(navEnsure,0);}
  function csPeopleDraw(id){const b=csGet(id);if(!b){closeCs();return;}const on=csAdd.on||(csAdd.on=new Set((b.shared||[]).map(p=>p.e)));$('#csTitle').textContent='Compartir cesta';
    const cs=(profile.contacts||[]).filter(c=>c.name&&c.email);
    $('#csBody').innerHTML=`<p class="hint">Quien elijas verá «${esc(b.name)}» en su Comparador, podrá meter sus cosas y marcar lo que compre. Los regalos para esa persona no se le enseñan.</p>
      ${cs.map(c=>{const e=lc(c.email),y=on.has(e);return `<button type="button" class="cs-pick${y?' on':''}" data-csper="${esc(e)}" aria-pressed="${y}" style="--cs:${csHue(b)}"><span class="dot">${esc(initials(c.name))}</span><span class="tx"><b>${esc(c.name)}</b><small>${esc(e)}</small></span><span class="ok">${y?'✓':'＋'}</span></button>`;}).join('')}
      <div class="cs-form"><label style="grid-column:1/-1">Otra persona (el correo con el que entra en la app)<input id="csMail" type="email" inputmode="email" autocomplete="off" placeholder="correo@gmail.com"></label></div>
      <button class="btn primary" type="button" data-cspsave style="margin-top:12px">Guardar</button>`;}
  document.addEventListener('click',async e=>{const t=e.target;if(!t.closest)return;let x;
    if(t.closest('[data-cspeople]')){openCsPeople(csCur);return;}
    if((x=t.closest('[data-csper]'))&&csAdd&&csAdd.on){const m=x.dataset.csper,v=$('#csMail').value;csAdd.on.has(m)?csAdd.on.delete(m):csAdd.on.add(m);csDraw();$('#csMail').value=v;return;}
    if((x=t.closest('[data-cspsave]'))&&csAdd&&csAdd.on){const b=csGet(csAdd.people);if(!b||b.guest)return;const on=csAdd.on,m=lc($('#csMail').value);
      if(m){if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)){setStatus('Ese correo no es válido.','err');return;}if(m===csMyMail()){setStatus('Ese es tu propio correo.','err');return;}on.add(m);}
      x.disabled=true;const cn=new Map((profile.contacts||[]).map(c=>[lc(c.email),c.name]));
      b.shared=[...on].map(q=>({e:q,n:cn.get(q)||(b.shared||[]).find(p=>p.e===q&&p.n)?.n||nameFromMail(q)}));if(b.shared.length)b.pub=true;
      await csJoin(b);csPut(b);closeCs();render();setStatus(b.shared.length?`🧺 «${b.name}» compartida con ${csWho(b)}. Le saldrá en Listas › Cestas al abrir la app con su cuenta.`:`«${b.name}» ya no se comparte con nadie.`);return;}
    if(x=t.closest('[data-csgot]')){const b=csCur&&csGet(csCur);if(!b)return;const k=x.dataset.csgot;b.got={...(b.got||{})};const was=!!b.got[k];b.got[k]=was?0:1;/* 0 y no borrar: en la nube se mezcla (merge) y lo borrado volvería */csPut(b);render();setStatus(was?'Vuelve a estar por comprar.':`Marcado: ${csWho(b)} verá que lo has comprado tú.`);}});
