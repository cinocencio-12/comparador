#!/usr/bin/env node
// Escribe docs/DETALLES.md: qué filtros tiene cada categoría y subcategoría (sale de js/44, js/45, js/45b, js/45c, js/45d y js/45e). Uso: node tools/detalles_doc.js
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
const s7=rd('js/07-ajustes-categorias.js'),lab={};for(const m of s7.matchAll(/\['(\w+)','([^']+)'/g))lab[m[1]]=lab[m[1]]||m[2];
const ctx={String};vm.createContext(ctx);vm.runInContext(rd('js/44-detalles-aficiones.js')+'\n'+rd('js/45-detalles-casa-y-mas.js')+'\n'+rd('js/45b-detalles-motor-y-calzado.js')+'\n'+rd('js/45c-detalles-hobbies.js')+'\n'+rd('js/45d-detalles-coleccionismo.js')+'\n'+rd('js/45e-detalles-cultura-y-joyeria.js')+'\nthis.D=DETAILS;',ctx);
const names=t=>[...new Set(t.split('\n').map(x=>x.trim()).filter(Boolean).map(l=>{const n=l.split(' | ')[0].replace(/ (&\w+|\?|\+|#.*)$/,'').trim().replace(/ (&\w+|\?|\+)$/,'');return n[0]==='@'?(lab[n.slice(1)]||n.slice(1)):n;}))];
const m=new Map();for(const [cs,d] of Object.entries(ctx.D))for(const c of cs.split(';'))m.set(c,d);
let o='# Filtros y detalles de cada categoría\n\nGenerado con `node tools/detalles_doc.js` desde `js/44-detalles-aficiones.js` `js/45-detalles-casa-y-mas.js`, `js/45b-detalles-motor-y-calzado.js`, `js/45c-detalles-hobbies.js`, `js/45d-detalles-coleccionismo.js` y `js/45e-detalles-cultura-y-joyeria.js`: no se edita a mano.\nAdemás, todas filtran por marca, color, material, talla, «Aplica a» y etiquetas. LEGO tiene los suyos en `js/35-lego.js`; la munición añade bio, trazadora y peso.\n';
for(const c of [...m.keys()].sort((a,b)=>a.localeCompare(b,'es'))){const d=m.get(c);o+=`\n## ${c}\n${d['*']?'- **Todas:** '+names(d['*']).join(', ')+'\n':''}`;for(const [s,t] of Object.entries(d))if(s!=='*'&&t)o+=`- **${s.split(';').join(' / ')}:** ${names(t).join(', ')}\n`;}
fs.writeFileSync(path.join(R,'docs/DETALLES.md'),o);console.log('docs/DETALLES.md:',m.size,'categorías');
