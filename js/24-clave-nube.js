// Comparador · 24-clave-nube.js
// Parte del código de la app, que se carga en orden desde index.html (ver js/LEEME.md).
  // ---------- Clave de Anthropic guardada en tu cuenta ----------
  // Va a users/{uid}/private/keys, que solo puede leer y escribir el dueño (regla de Firestore).
  // No va al perfil (lo leen las personas con las que compartes) ni a las copias de seguridad.
  // Al entrar en un aparato sin clave, se baja sola; al guardarla o quitarla en Ajustes, se actualiza en la cuenta.
  const keyCloudOn=()=>ls.get('keyCloud','1')==='1';
  const keyDoc=()=>fs&&me?fs.doc(`users/${me.uid}/private/keys`):null;
  const keyErr=e=>/permission/i.test(String(e&&(e.code||e.message)||''))
    ?'No se ha podido guardar la clave en tu cuenta: falta publicar la regla nueva de Firestore (users/{uid}/private).'
    :'No se ha podido sincronizar la clave con tu cuenta.';
  async function keyCloudSync(){const d=keyDoc();if(!d||!keyCloudOn())return;
    try{const s=await d.get();const remote=s.exists?String((s.data()||{}).anthropic||''):'';
      if(!cfg.key&&remote){ls.set('apiKey',remote);if($('#apiKey'))$('#apiKey').value=remote;setStatus('Clave de API recuperada de tu cuenta.');}
      else if(cfg.key&&!remote)await d.set({anthropic:cfg.key,updatedAt:Date.now()});
    }catch(e){setStatus(keyErr(e),'err');}}
  async function keyCloudSave(v){const d=keyDoc();if(!d)return;
    try{if(keyCloudOn()&&v)await d.set({anthropic:v,updatedAt:Date.now()});else await d.delete();}catch(e){setStatus(keyErr(e),'err');}}
  $('#saveSettings').addEventListener('click',()=>{ls.set('keyCloud',$('#keyCloud').checked?'1':'0');keyCloudSave(cfg.key);});
  $('#keyDel').addEventListener('click',()=>keyCloudSave(''));
  $('#keyCloud').addEventListener('change',e=>{ls.set('keyCloud',e.target.checked?'1':'0');keyCloudSave(e.target.checked?cfg.key:'');});
  $('#openSettings').addEventListener('click',()=>{$('#keyCloud').checked=keyCloudOn();});
