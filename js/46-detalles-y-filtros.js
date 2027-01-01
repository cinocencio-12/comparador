// Comparador · 46-detalles-y-filtros.js
// Motor de los detalles por categoría (catálogo en 44 y 45): los reconoce en el nombre, los guarda en la ficha (`specs.x_…`),
// monta los filtros por grupos (Propulsión, Loft, Capas…) y los campos del editor. Sin IA: funciona solo con lo guardado.
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).
  const FSEP='¦';// grupo¦valor en flt.fac; un filtro por línea
  const xTxt=s=>norm(String(s||'').replace(/₂/g,'2').replace(/[“”″]/g,'"'));
  const xSlug=l=>'x_'+norm(l).replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,40);
  const xEscRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  // Sin regex propia, una opción se busca por su texto (sin lo de los paréntesis). Lo demasiado corto o solo números, no.
  function xAutoRe(o){const alts=xTxt(o).replace(/\(.*?\)/g,'').split(' / ').map(clean).filter(a=>/^\d+$/.test(a)?a.length>=4:a.length>=3||(/\d/.test(a)&&/[a-z]/.test(a)));
    return alts.length?new RegExp('(?<![a-z0-9])(?:'+alts.map(xEscRe).join('|')+')(?:e?s)?(?![a-z0-9])'):null;}
  const X_NUM='(\\d{1,3}(?:\\.\\d{3})+(?!\\d)|\\d+(?:[.,]\\d+)?)';
  function xN(v){const m=String(v==null?'':v).match(/-?\d+(?:[.,]\d+)*/);if(!m)return NaN;let s=m[0];if(/^-?\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return parseFloat(s.replace(',','.'));}
  // ---------- leer el catálogo ----------
  function xParse(line){let [lab,...rest]=line.split(' | ');let opts=rest.join(' | '),cap=null;const f={};lab=clean(lab);
    {const i=opts.lastIndexOf(' ~ ');if(i>=0){cap=opts.slice(i+3).trim();opts=opts.slice(0,i);}else if(/^~ /.test(opts)){cap=opts.slice(2).trim();opts='';}}
    let m;if((m=lab.match(/^(.*) &(\w+)$/))){lab=m[1];if(m[2]==='libre')f.free=true;else f.calc=m[2];}
    if((m=lab.match(/^(.*) \?$/))){lab=m[1];f.bool=true;}
    else if((m=lab.match(/^(.*) #(.*?)( ?!)?$/))){lab=m[1];f.num=true;f.unit=clean(m[2]);f.auto=!!m[3];}
    else if((m=lab.match(/^(.*) \+$/))){lab=m[1];f.multi=true;}
    if(lab[0]==='@'){f.key=lab.slice(1);const s=SPECS.find(x=>x[0]===f.key);if(!s)return null;f.label=s[1];f.at=true;f.multi=!!s[4];
      if(s[3]&&s[3].join()==='Sí,No'){f.bool=true;}
      else if(!opts&&s[3])f.opts=s[3].map(o=>({o,re:null}));}
    else{f.key=xSlug(lab);f.label=lab;}
    if(f.bool){f.re=opts&&opts!=='-'?new RegExp(opts):f.at?null:xAutoRe(lab);return f;}
    const parts=opts?opts.split(' · ').map(clean).filter(Boolean):[];
    if(f.num||(f.at&&parts.length&&parts.every(p=>/^-?[\d.,]+$/.test(p)))){f.num=true;f.unit=f.unit||({joules:'J',fps:'fps',batCap:'mAh'})[f.key]||'';f.cuts=parts.map(xN);
      const u=norm(f.unit);f.re=cap?new RegExp(cap):f.auto&&u?new RegExp(X_NUM+' ?'+xEscRe(u)+'(?![a-z0-9])'):f.at&&u&&f.key!=='batCap'?new RegExp(X_NUM+' ?'+u+'(?![a-z])'):null;return f;}
    if(parts.length)f.opts=parts.map(p=>{const i=p.indexOf('=');const o=i<0?p:p.slice(0,i),r=i<0?'':p.slice(i+1);return {o,re:r==='-'?null:r?new RegExp(r):xAutoRe(o)};});
    return f;}
  const xLines=t=>String(t||'').split('\n').map(clean).filter(Boolean);
  const X_IDX=new Map(),X_LABEL=new Map(),X_FIELD=new Map(),xMemo=new Map(),xLineMemo=new Map();
  Object.entries(DETAILS).forEach(([cs,d])=>cs.split(';').forEach(c=>{const subs=new Map();Object.entries(d).forEach(([ss,t])=>{if(ss!=='*')ss.split(';').forEach(s=>subs.set(norm(s),t));});X_IDX.set(norm(c),{base:d['*']||'',subs});}));
  catInherit(X_IDX,true);// las que antes iban juntas con «y» heredan lo suyo (43b)
  function xField(l){if(!xLineMemo.has(l)){const f=xParse(l);xLineMemo.set(l,f);if(f&&!f.at){X_LABEL.set(f.key,f.label);if(!X_FIELD.has(f.key))X_FIELD.set(f.key,f);}}return xLineMemo.get(l);}
  X_IDX.forEach(d=>[d.base,...d.subs.values()].forEach(t=>xLines(t).forEach(xField)));
  // Detalles de una categoría + subcategoría. En las armas, primero lo general (Propulsión, Blowback…); en lo demás, lo propio de la subcategoría.
  function detailsFor(cat,sub){const k=norm(cat)+'|'+norm(sub);if(xMemo.has(k))return xMemo.get(k);const d=X_IDX.get(norm(cat));let out=[];
    if(d){const a=xLines(d.base).map(xField),b=xLines(d.subs.get(norm(sub))||'').map(xField);const own=new Set(b.filter(Boolean).map(f=>f.label));
      const gen=a.filter(f=>f&&!own.has(f.label));out=(WEAPON_RE.test(cat)?[...gen,...b]:[...b,...gen]).filter(Boolean);}
    xMemo.set(k,out);return out;}
  // Sin subcategoría guardada: la que diga el nombre («Bolas Titleist…» → Bolas). Solo para filtrar; no se guarda.
  const H_HINT=[['pasarelas y coordinadores',/pasarela|gateway|dongle|coordinador|\bhub\b|bridge/],['repetidores',/repetidor|repeater/],['persianas y motores',/persiana|cortina|\bestor|shutter|curtain|garaje/],['mandos infrarrojos',/infrarroj|\bir\b/],['contactos de puerta y ventana',/contacto(?!r| seco)|puerta|ventana|apertura|door|window/],['movimiento y presencia',/movimiento|presencia|motion|presence|mm ?wave|\bpir\b/],['calidad del aire y gases',/\bco2?\b|calidad del aire|\bpm2|monoxido|\bgas\b(?!.*contador)/],['contadores de luz, agua y gas',/contador|medidor|power meter|\b3?em\b/],['electrovalvulas y riego',/electrovalvula|riego|llave de paso|valvula de agua/],['agua e inundacion',/inundacion|fuga|leak|flood/],['humo y fuego',/\bhumo|smoke/],['suelo, lluvia y viento',/lluvia|viento|soil|humedad del suelo|planta/],['termostatos y cabezales',/termostat|cabezal|\btrv\b/],['temperatura y humedad',/temperatura|humedad|termometro/],['cerraduras y acceso',/cerradura|\block\b|bombin/],['sirenas',/sirena|siren/],['reguladores (dimmers)',/regulador|dimmer/],['tiras led y controladores',/tira led|led strip|controlador (?:led|rgb)/],['bombillas',/bombilla|\be27\b|\be14\b|gu10|bulb/],['enchufes y regletas',/enchufe|regleta|\bplug\b/],['interruptores de pared',/interruptor|wall switch|switchman|\bzbm5/],['mandos, botones y teclados',/\bboton\b|button|\bmando\b|teclado|keypad/],['reles y micromodulos',/\brele\b|relay|modulo|\bzbmini|\bmini ?r\d/],['climatizacion e hilo piloto',/aire acondicionado|hilo piloto|climatiz/],['vibracion, nivel, luz y otros sensores',/vibracion|nivel|luminos|sensor/],['antenas y accesorios',/antena/]];// tipo de aparato domótico por el nombre: vale para todas las tecnologías
  const xSubMemo=new Map(),X_SUB_HINT={'gas y baterias':[['cargadores de bateria',/cargador de bater|\bimax\b|charger/],['baterias lipo',/\bakku\b|\d ?mah|bateria (li|ni)/],['co2',/\bco2\b/],['green gas',/green gas/]],
    'calzado':[['zapatos de salon',/zapatos? de salon|stiletto/],['manoletinas y bailarinas',/bailarina|manoletina|ballerina/],['botas mosqueteras',/mosqueter|over.?knee/],['botas camperas',/\bbot.*(camper|cowboy|western)/],['botas moteras y militares',/\bbot.*(moter|militar|biker)/],['botas de agua',/botas? de agua|katiuska/],['botas de nieve',/\bbot.*nieve|apreski/],['botas de media cana',/media cana/],['botas altas',/botas? altas?/],['botines',/\bbotin|chelsea|ankle boot/]],
    'equipacion de moto':[['accesorios de casco',/(pantalla|visera|pinlock|funda).*casco/],['cascos de moto',/\bcascos?\b/],['airbags',/airbag/],['gafas off-road',/\bgafas/],['guantes de moto',/guante/],['botas y calzado de moto',/\bbota|zapatilla/],['chaquetas de moto',/chaqueta|cazadora/],['vaqueros de moto',/vaquero|\bjean/],['pantalones de moto',/pantalon/],['monos de moto',/\bmonos?\b/],['protecciones',/espalder|\bpeto|rodiller|codera|collarin|\bfaja/]],
    'accesorios de moto':[['maletas y baules',/baul|maleta|top ?case/],['alforjas y bolsas de deposito',/alforja|sobredeposito/],['antirrobos',/candado|antirrobo|alarma/],['intercomunicadores',/intercom/]],
    'recambios de moto':[['neumaticos de moto',/neumatic|cubierta/],['escapes y colectores',/escape|colector/],['aceites, liquidos y filtros',/aceite|filtro/],['frenos',/pastilla|\bfreno/]],
    'funko pop':[['bitty pop (mini 2 cm)',/bitty/],['pocket pop y llaveros',/pocket|llavero|keychain/],['mega (18", 46 cm)',/\bmega\b(?! ?(?:man|evol))|\b18 ?("|pulg|inch)/],['jumbo (10", 25 cm)',/jumbo|\b10 ?("|pulg|inch)/],['super (6", 15 cm)',/super sized|\b6 ?("|pulg|inch)/],['rides y trenes',/\brides?\b/],['town (con edificio)',/\btown\b/],['moments y deluxe',/moment|deluxe/],['portadas (album, comic, juego)',/album|cover/],['protectores y vitrinas',/^protector|vitrina/]],
    'cartas pokemon':[['fundas, carpetas y cajas',/^fundas?\b|carpeta|toploader|binder/],['tapetes y accesorios',/tapete|playmat/],['cartas graduadas (psa, cgc…)',/\b(?:psa|cgc|bgs) ?\d/],['caja de entrenador elite (etb)',/\betb\b|entrenador elite|elite trainer/],['cajas de sobres (display)',/booster box|caja de (?:\d+ )?sobres|display/],['sobres',/\bsobres?\b|booster/],['latas y minilatas',/\blatas?\b|\btin\b/],['mazos',/\bmazo|baraja|\bdeck\b/],['lotes de cartas',/\blote\b/],['colecciones y cajas especiales',/coleccion|premium/]],
    'peluches':[['squishmallows',/squishmallow/],['jellycat y de diseno',/jellycat/],['pokemon',/pokemon|pikachu/],['gigantes',/gigante|\b1\d\d ?cm/],['de ventosa y llaveros',/ventosa|llavero/],['interactivos y con sonido',/interactiv|sonido/]],
    'squishies y antiestres':[['mochis',/mochi/],['slime y masas',/slime|plastilina/],['pop it y burbujas',/pop ?it/],['fidgets y spinners',/fidget|spinner/],['kits para hacer squishies',/\bkit\b/],['bolas antiestres',/bola|pelota/],['squishies de espuma (subida lenta)',/squish/]],
    'pistolas de balines':[['revolveres de balines',/revolver/],['pcp',/\bpcp/],['co2 con blowback',/co2.*(?<!sin )blowback|(?<!sin )blowback.*co2/],['co2 sin blowback',/\bco2/]],
    'carabinas de balines':[['pcp',/\bpcp|precomprimid/],['nitro piston (gas)',/nitro|\bigt\b|gas ?ram/],['co2',/\bco2/],['de palanca o cerrojo',/palanca|cerrojo/],['kits con visor',/con visor|\bcombo/],['de muelle (canon basculante)',/muelle|basculante/]],
    'balines y municion de aire':[['bombonas de co2',/bombona|capsula/],['slugs',/\bslug/],['bbs de acero 4,5 mm',/\bbbs?\b/],['balines 5,5 mm (.22)',/5[.,]5/],['balines 6,35 mm (.25)',/6[.,]35/],['balines 4,5 mm (.177)',/4[.,]5/]],
    'explosivos':[['c4 y simuladores',/\bc-?4\b/],['minas y claymore',/\bminas?\b|claymore/],['pirotecnia y humo',/humo|smoke|pirot/]],
    'lanzacohetes':[['rpg',/\brpg/],['multitubo',/m202|tubos/],['recargables (carl gustaf)',/gustaf/],['desechables (m72, at4)',/\bm72|\bat-?4/]],
    'aparatos de belleza':[['cascos y peines capilares (led)',/(?:casco|gorra|peine).*(?:led|laser|capilar)/],['luz pulsada (ipl)',/\bipl\b|luz pulsada/],['mascaras y paneles led',/\bled\b|luz roja|fototerapia/],['microcorrientes',/microcorriente|nuface/],['radiofrecuencia',/radiofrecuencia/],['limpieza facial y ultrasonidos',/limpieza facial|ultrason|foreo luna/],['vapor facial',/vapor/],['rodillos y gua sha',/gua ?sha|rodillo/],['cavitacion y corporal',/cavitacion/]],
    'masajeadores':[['cabezales y recambios',/^cabezal|recambio/],['pistolas de masaje',/pistola|theragun|hypervolt/],['botas de presoterapia',/presoterapia/],['sillones de masaje',/sillon/],['pies y piernas',/\bpies\b|pierna/],['cuello y cervicales',/cuello|cervical/],['espalda y cojines shiatsu',/espalda|cojin|shiatsu/],['ojos y cabeza',/\bojos\b|cabeza/],['anticeluliticos',/celuli/]],
    'electroestimulacion (compex)':[['electrodos',/^(?:pack|juego|set)?.{0,12}electrodos?\b/],['cables y pinzas',/^cable|pinza/],['suelo pelvico',/pelvic/],['cinturones y parches abdominales',/cinturon|abdominal/],['electroestimuladores deportivos',/compex (?:sp|fit|edge|wireless)|\bsp ?\d\.\d|electroestimulador/],['tens para el dolor',/\btens\b/]],
    'domotica zigbee':H_HINT,
    'domotica z-wave':H_HINT,
    'domotica matter y thread':H_HINT,
    'domotica wifi':H_HINT,
    'domotica lorawan':H_HINT,
    'domotica bluetooth, rf y enocean':H_HINT,
    'domotica cableada (knx, dali, modbus…)':H_HINT,
    'videovigilancia':[['detectores de camaras y microfonos ocultos',/detector/],['kits de camaras',/\bkit\b/],['grabadores (nvr y dvr)',/^(?:grabador|nvr|dvr)|\bnvr\b/],['camaras 4g',/\b4g\b/],['camaras con bateria o solares',/bateria|solar/],['camaras ptz',/\bptz\b/],['camaras termicas',/termica/],['camaras wifi',/wi-?fi/],['camaras ip',/\bip\b|\bpoe\b/]],
    'alarmas':[['kits de alarma',/\bkit\b/],['contactos magneticos',/contacto|magnetic/],['detectores de movimiento',/movimiento|\bpir\b/],['sirenas',/sirena/],['centrales de alarma',/central|\bhub\b/]],
    'componentes electronicos':[['esp32 y esp8266',/\besp(?:32|8266)|nodemcu/],['raspberry pi',/raspberry/],['arduino',/arduino/]],
    'redes y wifi':[['switches poe',/switch.*poe|poe.*switch/],['switches',/switch/],['puntos de acceso',/punto de acceso|\bap\b/],['sistemas mesh',/mesh/],['routers 4g y 5g',/router.*(?:4g|5g|lte)/],['routers',/router/],['cable de red',/cable/],['sfp y fibra',/\bsfp|fibra/]],
    'bicicletas':[['montana (mtb)',/\bmtb|montana/],['gravel',/gravel/],['carretera',/carretera|road/],['urbanas y paseo',/urban|paseo/],['infantiles y de equilibrio',/infantil|equilibrio|nin[oa]/]],
    'bicicletas electricas':[['montana electrica',/\bmtb|montana/],['plegables electricas',/plegable/],['urbanas electricas',/urban|paseo|city/]],
    'componentes de bici':[['transmision',/\bgrupo|cassette|cadena|cambio|biela|\bplato|desviador/],['frenos',/freno|pastilla|\bdisco/],['pedales y calas',/pedal|\bcala/],['sillines y tijas',/sillin|\btija/],['horquillas y amortiguadores',/horquilla|amortiguador/],['manillares, potencias y punos',/manillar|\bpotencia|\bpuno/]],
    'ropa y calzado de ciclismo':[['cascos',/\bcasco/],['zapatillas de ciclismo',/zapatilla/],['gafas',/gafas/],['culottes',/culott?e/],['maillots',/maillot/]],
    'accesorios de bici':[['luces',/\bluz\b|\bluces|faro/],['candados',/candado|antirrobo/],['portabicis',/portabici/],['bolsas y bikepacking',/alforja|bikepacking|bolsa/]],
    'electronica de ciclismo':[['rodillos',/rodillo/],['potenciometros',/potenciometro/]],
    'guitarras y bajos':[['cuerdas',/\bcuerdas para|juego de cuerdas/],['bajos',/\bbajo\b|jazz bass|precision bass/],['ukeleles',/ukelele|ukulele/],['guitarras clasicas y flamencas',/clasica|espanola|flamenc/],['guitarras acusticas',/acustic/],['guitarras electricas',/guitarra electrica|strat|telecaster|les paul/]],
    'baterias y percusion':[['baterias electronicas',/electronic/],['platos',/\bplatos?\b|platillo|hi-?hat|crash|\bride\b/],['baterias acusticas',/\bbateria\b/]],
    'estudio y grabacion':[['interfaces de audio',/interfaz|interface/],['monitores de estudio',/monitor/],['auriculares',/auricular/]],
    'amplificadores y efectos':[['pedales',/\bpedal\b/],['multiefectos',/multiefecto|pedalera/],['amplificadores de bajo',/\bbajo\b/],['amplificadores de guitarra',/guitarra|\bcombo\b/]],
    'running y atletismo':[['zapatillas de trail',/zapatilla.*trail|trail.*zapatilla/],['zapatillas de clavos',/clavos|spikes/],['zapatillas de running',/zapatilla/],['relojes y pulsometros',/reloj|pulsometro/],['ropa de running',/camiseta|malla|pantalon|cortaviento/]],
    'fitness, cardio y musculacion':[['maquinas de cardio',/\bcinta (?:de )?(?:correr|andar)|eliptica|estatica|spinning|\bremo\b/],['pesas y mancuernas',/mancuerna|kettlebell|pesa rusa/],['discos y barras',/\bdiscos?\b|\bbarra\b/],['bancos, jaulas y multiestacion',/\bbanco|jaula|\brack|multiestacion/]],
    'futbol':[['botas de futbol',/\bbotas?\b/],['porterias',/porteria/],['camisetas y equipaciones',/camiseta|equipacion/],['portero',/portero/],['balones',/balon/]],
    'esqui y nieve':[['snowboard',/snowboard/],['botas de esqui',/\bbotas?\b/],['cascos y gafas de nieve',/casco|gafas/],['ropa de esqui',/chaqueta|pantalon|\bmono\b|guante/],['esquis y fijaciones',/\besquis\b|\bskis?\b/]],
    'surf y deportes de agua':[['paddle surf',/paddle|\bsup\b/],['wing foil',/wing/],['windsurf',/windsurf|botavara/],['kitesurf y landkite',/kite/],['bodyboard y skimboard',/bodyboard|skimboard/],['wakeboard y esqui acuatico',/wakeboard|esqui acuatico/],['neoprenos y licras',/neopreno|licra|lycra/],['surf',/surf/]],
    'buceo, snorkel y apnea':[['pesca submarina',/fusil|pesca submarina/],['snorkel y easybreath',/snorkel|easybreath/],['ordenadores de buceo',/ordenador|computador/],['reguladores',/regulador/],['aletas',/aleta/],['mascaras y gafas de buceo',/mascara|gafas/],['trajes de buceo',/traje|neopreno/],['apnea',/apnea/]],
    'escalada':[['pies de gato',/pies? de gato/],['via ferrata',/ferrata/],['aseguradores y poleas',/asegurador|grigri|reverso|polea/],['cuerdas y cordinos',/cuerda|cordino/],['mosquetones y expreses',/mosqueton|expres|cinta/],['cascos de escalada',/casco/],['arneses',/arnes/],['boulder y crash pads',/crash|boulder/]],
    'pesca':[['carpfishing',/carpfishing/],['carretes',/^carrete/],['canas',/^cana\b/],['hilos y sedales',/sedal|trenzado|fluorocarbono|monofilamento/],['cebos y engodos',/boilie|engodo|pellet|cebo/],['senuelos y anzuelos',/senuelo|minnow|jig|vinilo|anzuelo|cucharilla/],['sondas y electronica de pesca',/\bsonda/]],
    'muebles':[['dormitorio',/\bcama\b|canape|mesita|comoda|armario|cabecero/],['oficina',/escritorio|oficina|gaming/],['comedor y cocina',/comedor|taburete|\bsillas?\b/],['salon',/sofa|sillon|butaca|estanteria|mueble de tv|mesa de centro/]],
    'joyeria y bisuteria':[['alianzas y compromiso',/alianza|compromiso|solitario|pedida/],['anillos',/anillo|sortija/],['collares y colgantes',/collar|colgante|gargantilla|\bcadena/],['pendientes',/pendiente|\baros\b/],['pulseras y tobilleras',/pulsera|brazalete|tobillera/],['gemelos y pisacorbatas',/gemelo|pisacorbata/]],
    'relojes':[['correas y accesorios de reloj',/\bcorrea para|winder/],['smartwatches y pulseras de actividad',/smartwatch|garmin|apple watch|amazfit|pulsera de actividad/]],
    'comic y manga':[['manga',/manga|one piece|dragon ball|naruto|shonen/],['superheroes',/marvel|batman|spider-?man|x-?men|superman/]],
    'peliculas y series':[['series de tv',/temporada|serie completa/]],
    'champagne y espumosos':[['champagne',/champagn|champan|dom perignon|krug|bollinger|ruinart/],['cava',/\bcava\b/],['corpinnat',/corpinnat|gramona|recaredo/],['prosecco',/prosecco/]],
    'numismatica':[['billetes',/billete/],['euros y ecus',/\beuros?\b|\becus?\b/],['monedas espanolas',/peseta|maraved|\breales?\b|\bduro|alfonso|isabel ii|juan carlos/],['coleccion moderna y tematicas',/proof|year of the|francs|dollars/]],
    'efectos militares':[['cascos',/\bcasco/],['armas blancas',/\bsable|espada|bayoneta|machete|\bdaga/],['uniformes y prendas',/uniforme|guerrera|gorra|boina|capote|tricornio/],['documentos, fotos y propaganda',/foto|cartilla|cartel/]],
    'slot (scalextric)':[['circuitos completos',/circuito|\bset\b|pista completa/],['mandos y fuentes',/\bmando|transformador|fuente/],['neumaticos y llantas',/neumatic|llanta/],['chasis, guias y trencillas',/chasis|trencilla|\bguia/],['motores, coronas y pinones',/\bmotor\b|corona|pinon/],['pistas y accesorios de pista',/\b(recta|curva|pista|peralte)s?\b/],['coches de slot',/\bcoche|rally|\bgt3?\b|porsche|ferrari|audi|seat/]],
    'maquetas':[['gunpla y mechas',/gunpla|gundam|mecha|evangelion/],['tanques y vehiculos militares',/tanque|\btank\b|panzer|tiger|sherman|leopard/],['aviones',/\bavion|spitfire|messerschmitt|mustang|\bf-?\d{1,2}\b/],['barcos y submarinos',/\bbarco|submarin|acorazad|portaavion|titanic/],['calcas, fotograbados y mejoras',/\bcalca|fotograbad/]],
    'motos':[['naked y streetfighter',/naked/],['trail y adventure',/\btrail|adventure/],['motocross (cross)',/\bcross|motocross|\bmx\b/],['custom y cruiser',/custom|cruiser/],['cafe racer y clasicas',/cafe racer|clasica/],['sport (r)',/deportiva|sport\b/]]};
  Object.entries(CAT_FROM).forEach(([n,o])=>{const h=X_SUB_HINT[norm(o)];if(h&&n!==o&&!X_SUB_HINT[norm(n)]){const mine=(TAXONOMY[n]||[]).map(norm);X_SUB_HINT[norm(n)]=h.filter(([x])=>mine.includes(norm(x)));}});
  function xSubOf(cat,sub,t){if(clean(sub))return sub;const d=X_IDX.get(norm(cat));const k=norm(cat);if(!d||(!d.subs.size&&!X_SUB_HINT[k]))return '';
    if(!xSubMemo.has(k))xSubMemo.set(k,[...d.subs.keys()].map(s=>{const w=s.replace(/\(.*?\)/g,'').split(/ y |, /)[0].trim();const st=w.replace(/(es|s)$/,'');return st.length>3?[s,new RegExp('(?<![a-z])'+xEscRe(st)+'(?:e?s)?(?![a-z])')]:null;}).filter(Boolean));
    const h=(X_SUB_HINT[k]||[]).find(([,re])=>re.test(t));if(h)return h[0];let best='',at=1e9;for(const [s,re] of xSubMemo.get(k)){const m=re.exec(t);if(m&&m.index<at){at=m.index;best=s;}}return best;}
  // ---------- cálculos con reglas propias ----------
  // Domótica: la tecnología sale de la categoría y de lo que diga el nombre (hay aparatos con varias); el tipo, de la subcategoría.
  const H_TECS=[['Zigbee',/zigbee/],['Z-Wave',/z-?wave/],['Matter',/\bmatter\b/],['Thread',/\bthread\b/],['Wifi',/wi-?fi|\bshelly\b|\bwlan\b/],['LoRaWAN',/lora ?wan/],['Bluetooth',/bluetooth|\bble\b/],['433 MHz',/\b433/],['868 MHz',/\b868/],['EnOcean',/enocean/],['io-homecontrol / RTS',/io-?homecontrol|somfy (?:io|rts)|\brts\b/],['KNX',/\bknx\b/],['DALI',/\bdali\b/],['Modbus',/modbus|rs-?485/],['BACnet',/bacnet/],['Ethernet / PoE',/ethernet|\bpoe\b|\brj45\b/]];
  const X_CALC={
    // Telescopios: aumento máximo que aprovecha la óptica, 2 veces la apertura en mm
    aumax(i,t){const f=X_FIELD.get('x_apertura'),n=f?xVals(i,f,t)[0]:0;return n>0?[`${Math.round(n*2)}x`]:[];},
    tec(i,t){const c=xTxt(catOf(i)),o=H_TECS.filter(([,re])=>re.test(t)).map(x=>x[0]);const d=/^domotica zigbee/.test(c)?'Zigbee':/^domotica z-?wave/.test(c)?'Z-Wave':/^domotica wifi/.test(c)?'Wifi':/^domotica lorawan/.test(c)?'LoRaWAN':{matter:'Matter',thread:'Thread',bluetooth:'Bluetooth',enocean:'EnOcean',knx:'KNX',dali:'DALI',modbus:'Modbus',bacnet:'BACnet'}[(c.match(/^domotica (\w+)$/)||[])[1]]||'';if(d&&!o.includes(d))o.unshift(d);return o;},
    htipo(i,t){const s=norm(xSubOf(catOf(i),i.sub,t));const k=s&&(TAXONOMY[catOf(i)]||[]).find(x=>norm(x)===s);return k?[k]:[];},
    // CO₂ manda sobre «GBB» (hay GBB de CO₂); los dos solo si el texto dice las dos cosas.
    prop(i,t){const sp=i.specs||{},a=t+' '+xTxt([sp.system,sp.gas,sp.battery].join(' '));const o=[];const co=/\bco2\b/.test(a),gr=/green ?gas|top gas|red gas|black gas|propano|gas o co2|gas\/co2/.test(a),el=/\b(aeg|aep|ebb|electric[ao]?|mosfet)\b/.test(a);
      if(gr||(!co&&!el&&/\b(gbbr?|nbb|gas)\b|blowback/.test(a)))o.push('Gas');if(co)o.push('CO₂');if(el)o.push('Eléctrica');if(/\bhpa\b/.test(a))o.push('HPA');
      if(!o.length&&/muelle|\bspring\b|cerrojo|bolt[- ]action|striker as/.test(a))o.push('Muelle');return o;},
    blow(i,t){const sp=i.specs||{},s=norm(sp.blowback),y=xTxt(sp.system);if(/^(desconocido|no aplica)$/.test(s))return [];if(/^n/.test(s)||/sin blowback|nbb/.test(y))return ['Sin blowback'];if(/^s/.test(s)||/con blowback|gbb/.test(y))return ['Con blowback'];
      if(/sin blowback|non[- ]?blowback|no blowback|\bnbb\b/.test(t))return ['Sin blowback'];return /blowback|\bgbbr?\b|\bebb\b/.test(t)?['Con blowback']:[];},
    // Vino y whisky: la mejor nota sobre 100 de todos los críticos que consten.
    puntos(i,t){const n=detailsFor(catOf(i),xSubOf(catOf(i),i.sub,t)).filter(f=>f.num&&/^Puntos /.test(f.label)).flatMap(f=>xVals(i,f,t)).filter(x=>x>=50&&x<=100);if(!n.length)return [];const m=Math.max(...n);return [m>=98?'98–100 (excepcional)':m>=95?'95–97 (extraordinario)':m>=92?'92–94 (excelente)':m>=90?'90–91 (muy bueno)':'Menos de 90'];},
    // Bodega: la gama sale del precio en euros (el vino es más barato que un destilado de su misma gama)
    gama(i){const p=num(i.price)/Math.max(1,num(i.units)||1);if(!(p>0))return [];const c=/^vinos$/i.test(clean(i.category))?[15,40,120]:/^cerveza/i.test(clean(i.category))?[4,8,20]:[35,80,250];return [['De diario','Premium','Alta gama','Colección'][c.filter(x=>p>=x).length]];},
    // Perfumes: lo que diga el nombre (noche, nuit, noir…); si no, orienta la familia y, por último, el color del frasco. Es una pista: lo escrito en la ficha manda.
    momento(i,t){const sp=i.specs||{},a=t+' '+xTxt([sp.x_familia,i.description].join(' ').slice(0,1500)),c=xTxt(sp.x_color_del_frasco||'')||t;
      if(/\b(noche|night|nuit|noir|midnight)\b/.test(t))return ['Noche'];if(/\b(de dia|day|jour|morning)\b/.test(t))return ['Día'];
      const d=/citric|bergamota|limon|aqua|acqua|marin|acuatic|fresc|fresh|\bsport|herbal|te verde|mentol/.test(a),n=/madera|amaderad|wood|\boud|especia|spic|whisk|\bron\b|cognac|conac|bourbon|licor|cuero|leather|tabac|tobacc|ambar|amber|oriental|incienso|vainilla|vanilla/.test(a);
      if(d!==n)return [d?'Día':'Noche'];if(d&&n)return ['Día y noche'];
      if(/azul|\bblue\b|\bbleu\b|verde|transparente/.test(c))return ['Día'];return /oscuro|negro|\bblack\b|ambar|marron/.test(c)?['Noche']:[];},
    magprop(i,t){if(/\bco2\b/.test(t))return ['CO₂'];if(/\bgas\b|\bgbb/.test(t))return ['Gas'];if(/striker|sniper|\bspring\b|muelle/.test(t))return ['Muelle (sin gas)'];return /\baeg\b|hi-?cap\b(?!a)|mid-?cap/.test(t)?['Eléctrico']:[];}};
  // ---------- valor de un detalle ----------
  const xU=(n,u)=>fmtNum(n,Number.isInteger(n)?0:(String(n).split('.')[1]||'').length).replace(/^(-?\d)\.(\d{3})$/,'$1$2')+(u?(/^[°"%€²]/.test(u)?u:' '+u):'');
  function xBucket(f,n){if(isNaN(n))return '';const c=f.cuts||[];if(!c.length||(!f.unit&&Math.max(...c)<=30))return xU(n,f.unit);
    if(n<=c[0])return (n===c[0]&&c.length>1&&f.unit===''?'':'Hasta ')+xU(c[0],f.unit);for(let k=1;k<c.length;k++)if(n<=c[k])return xU(c[k-1],'')+'–'+xU(c[k],f.unit);return 'Más de '+xU(c[c.length-1],f.unit);}
  const xCap=v=>{v=clean(v);return v?v.charAt(0).toUpperCase()+v.slice(1):'';};
  function xCanon(f,v){const n=xTxt(v);if(!n)return '';if(!f.opts)return xCap(v);const e=f.opts.find(x=>xTxt(x.o)===n);if(e)return e.o;if(/^(desconocido|no aplica)$/.test(n))return xCap(v);const r=f.opts.find(x=>x.re&&x.re.source!=='.'&&x.re.test(n));if(r)return r.o;
    const p=f.opts.find(x=>{const o=xTxt(x.o).replace(/\(.*?\)/g,'').trim();return o.length>2&&n.length>2&&(n.startsWith(o)||o.startsWith(n));});return p?p.o:xCap(v);}
  const xRaw=(i,f)=>clean((i.specs||{})[f.key]||(f.key==='x_material'?(i.specs||{}).material:''));
  // Lo que se deduce del nombre (sin guardarlo)
  function xInfer(i,f,t){if(f.calc)return X_CALC[f.calc](i,t);
    if(f.bool){if(!f.re)return [];const m=f.re.exec(t);return m&&!/\b(sin|no|non)[ -]$/.test(t.slice(0,m.index))?['Sí']:[];}
    if(f.num){const m=f.re&&f.re.exec(t);return m&&m[1]?[m[1]]:[];}
    if(!f.opts)return [];const hit=f.opts.filter(x=>x.re&&x.re.test(t)).map(x=>x.o);return f.multi?hit:hit.slice(0,1);}
  function xVals(i,f,t){const raw=xRaw(i,f);
    if(!raw){const v=xInfer(i,f,t);return f.num?v.map(xN).filter(n=>!isNaN(n)):v;}
    if(/^(desconocido|no aplica)$/i.test(raw))return [];// marcado a propósito: ni se filtra ni se deduce del nombre
    if(f.bool)return /^(s|con|yes|true)/.test(norm(raw))?['Sí']:[];
    if(f.num)return [xN(raw)].filter(n=>!isNaN(n));
    if(f.multi){const n=xTxt(raw),k=(f.opts||[]).filter(x=>n.includes(xTxt(x.o))).map(x=>x.o);return k.length?k:raw.split(/\s*[,;]\s+/).map(v=>xCanon(f,v)).filter(Boolean);}
    return [xCanon(f,raw)];}
  // Colores con un solo nombre: «Black», «negra» y «Negro» son el mismo filtro.
  const X_COL=[['Negro',/\b(negr[oa]s?|black|czarny)\b/],['Blanco',/\b(blanc[oa]s?|white)\b/],['Gris',/\b(gris(es)?|gr[ae]y)\b/],['Plata / níquel',/\b(plata|plateado|silver|niquel|nickel|cromad[oa]|chrome)\b/],['Dorado',/\b(dorad[oa]|gold|oro)\b/],['Tan / coyote',/\b(tan|coyote|fde|desert|arena|beige)\b/],['Verde',/\b(verdes?|green(?! gas)|olive|od)\b/],['Azul',/\b(azul(es)?|blue)\b/],['Rojo',/\b(roj[oa]s?|red(?! (dot|gas|de|para|practica)\b))\b/],['Rosa',/\b(rosa|pink)\b/],['Amarillo',/\b(amarill[oa]s?|yellow)\b/],['Naranja',/\b(naranjas?|orange)\b/],['Morado',/\b(morad[oa]|violeta|purple|lila)\b/],['Marrón',/\b(marron|brown)\b/],['Multicam',/\bmulticam\b/]];
  function xColor(i,t){const c=xTxt(i.color);if(c){const r=X_COL.find(([,re])=>re.test(c));if(r)return r[0];const w=clean(i.color).split(/[,/]+/)[0];return w.length<16?xCap(w):'';}const r=X_COL.find(([,re])=>re.test(t));return r?r[0]:'';}
  // ---------- todos los filtros de un artículo: Map(grupo → valores) ----------
  const xCache=new WeakMap();
  function facetsOf(i){const sig=[i.category,i.sub,i.product,i.variant,i.brand,i.color,i.size,i.tags,i.compat,i.price,i.units,JSON.stringify(i.specs||0)].join('|');const h=xCache.get(i);if(h&&h.sig===sig)return h.m;
    const c=catOf(i),t=xTxt([i.product,i.variant,i.sub].join(' ')),m=new Map();m.tr=new Map();/* tr: tramos de los números, por si hay demasiados valores distintos */ const add=(g,v)=>{if(!v)return;if(!m.has(g))m.set(g,new Set());m.get(g).add(v);};
    if(isLegoCat(c)&&typeof legoAttrs==='function')legoAttrs(i).forEach(a=>{if(/^Edad /.test(a))add('Edad',a.slice(5));else if(/ piezas$/.test(a))add('Piezas',a);else if(a==='Con minifiguras'||a==='Exclusivo LEGO')add(a,'Sí');else if(a==='Se retira pronto'||a==='Retirado')add('En LEGO.com',a);else if(LEGO_THEMES.includes(a))add('Tema',a);else if(LEGO_INTERESTS.includes(a))add('Intereses',a);else add('Tipo',a);});
    const ammo=AMMO_CAT.test(c);const shell=/vaina|\bshells?\b|cartucho|cartouche|cartridge|casquillo/.test(t);if(ammo)ammoAttrs(i).forEach(a=>{if(/bio$/i.test(a)){if(!shell)add('Biodegradable',a);}else if(a==='Trazadora')add(a,'Sí');else if(/ g$/.test(a))add('Peso de la bola',a);else add('Color',a);});
    detailsFor(c,xSubOf(c,i.sub,t)).forEach(f=>xVals(i,f,t).forEach(v=>{if(!f.num){add(f.label,v);return;}add(f.label,xU(v,f.unit));m.tr.set(f.label,xBucket(f,v));}));
    if(WEAPON_RE.test(c)&&typeof famOf==='function'){const fm=famOf(i);if(fm&&fm.length<26)add('Modelo de réplica',fm);}// el filtro principal de las tiendas de airsoft
    add('Marca',clean(i.brand)&&xCap(i.brand));if(!ammo)add('Color',xColor(i,t));if(!m.has('Material'))add('Material',clean((i.specs||{}).material).length<18?xCap(norm((i.specs||{}).material)):'');
    if(clean(i.size)&&clean(i.size).length<8)add('Talla',clean(i.size));splitList(i.compat).forEach(x=>{if(x.length<30)add('Aplica a',x);});tagList(i).forEach(x=>add('Etiquetas','#'+x));
    xCache.set(i,{sig,m});return m;}
  const xIsBool=(g)=>xBoolSet.has(g);const xBoolSet=new Set(['Trazadora','Con minifiguras','Exclusivo LEGO']);xLineMemo.forEach(f=>{if(f&&f.bool)xBoolSet.add(f.label);});
  // ---------- filtro elegido (flt.fac) ----------
  const facParse=()=>{const m=new Map();String(flt.fac||'').split('\n').filter(Boolean).forEach(x=>{const i=x.indexOf(FSEP);const g=i<0?x:x.slice(0,i),v=i<0?'Sí':x.slice(i+1);if(!m.has(g))m.set(g,new Set());m.get(g).add(v);});return m;};
  const facSet=m=>{flt.fac=[...m].flatMap(([g,s])=>[...s].map(v=>xIsBool(g)?g:g+FSEP+v)).join('\n');};
  // Dentro de un grupo vale cualquiera de lo marcado; entre grupos, todo a la vez. `skip`: grupo que no se mira (para los recuentos).
  function facOk(it,on,skip){if(!on.size)return true;const m=facetsOf(it);for(const [g,s] of on){if(g===skip)continue;const h=m.get(g);if(!h||![...s].some(v=>h.has(v)||m.tr.get(g)===v))return false;}return true;}
  let facOpen='';const FALL='*';
  const xOrder=new Map();xLineMemo.forEach(f=>{if(f&&f.opts&&!xOrder.has(f.label))xOrder.set(f.label,f.opts.map(o=>o.o));});
  function facGroups(list){const on=facParse(),prod=i=>key(groupName(i)),total=new Set(list.map(prod)).size;const G=new Map();
    list.forEach(i=>facetsOf(i).forEach((s,g)=>{if(!G.has(g))G.set(g,{all:new Map(),cov:new Set()});const e=G.get(g);e.cov.add(prod(i));s.forEach(v=>{if(!e.all.has(v))e.all.set(v,new Set());e.all.get(v).add(prod(i));});}));
    // Muchos valores distintos de un número: se agrupan en tramos (con pocos, el valor exacto).
    const tram=new Set();G.forEach((e,g)=>{if(e.all.size<=8)return;const b=new Map();list.forEach(i=>{const v=facetsOf(i).tr.get(g);if(v){if(!b.has(v))b.set(v,new Set());b.get(v).add(prod(i));}});if(b.size){e.all=b;tram.add(g);}});
    const valsOf=(i,g)=>tram.has(g)?[facetsOf(i).tr.get(g)].filter(Boolean):[...(facetsOf(i).get(g)||[])];
    const last=['Marca','Color','Material','Talla','Aplica a','Etiquetas'];let out=[];
    G.forEach((e,g)=>{const act=on.get(g);const useful=e.all.size>1||[...e.all.values()][0].size<total;if(!useful&&!act)return;
      const cnt=new Map([...e.all.keys(),...(act||[])].map(v=>[v,new Set()]));list.forEach(i=>{if(facOk(i,on,g))valsOf(i,g).forEach(v=>cnt.get(v).add(prod(i)));});
      const od=xOrder.get(g)||[];const n0=v=>/^Más de/.test(v)?1e9+xN(v):/^Hasta/.test(v)?xN(v)-.001:xN(v);
      const vals=[...cnt].map(([v,s])=>({v,n:s.size,on:!!(act&&act.has(v))})).filter(x=>x.n||x.on).sort((a,b)=>{const x=od.indexOf(a.v),y=od.indexOf(b.v);if(x>=0||y>=0)return (x<0?999:x)-(y<0?999:y);const p=n0(a.v),q=n0(b.v);if(!isNaN(p)&&!isNaN(q)&&/^(Más|Hasta|-?\d)/.test(a.v)&&/^(Más|Hasta|-?\d)/.test(b.v))return p-q;return b.n-a.n||a.v.localeCompare(b.v,'es');});
      if(vals.length)out.push({g,vals,cov:e.cov.size,act:!!act,last:last.indexOf(g)});});
    if(!flt.cat)out=out.filter(x=>x.act||x.cov>=3).sort((a,b)=>b.cov-a.cov).slice(0,14);// «Todo»: solo lo que comparten varios
    return out.sort((a,b)=>a.last-b.last||0);}
  const facBtn=(g,x)=>`<button type="button" data-fac="${esc(xIsBool(g)?g:g+FSEP+x.v)}" aria-pressed="${x.on}">${esc(xIsBool(g)?g:x.v)} <b>${x.n}</b></button>`;
  function facBar(list){const gs=facGroups(list);if(!gs.length)return '';const on=facParse();if(facOpen&&facOpen!==FALL&&!gs.some(x=>x.g===facOpen))facOpen='';
    const nOn=[...on.values()].reduce((a,s)=>a+s.size,0);const lbl=x=>{const s=x.vals.filter(v=>v.on).map(v=>v.v);return s.length?`${x.g}: ${s.length>2?s.length+' opciones':s.join(' o ')}`:x.g;};
    const grp=x=>`<div class="fgrp"><h4>${esc(x.g)}</h4><div class="fvals">${x.vals.map(v=>facBtn(x.g,v)).join('')}</div></div>`;
    const cur=gs.find(x=>x.g===facOpen);
    return `<div class="subchips facs"><button type="button" class="fall" data-fopen="${FALL}" aria-expanded="${facOpen===FALL}">☰ Filtros${nOn?` <b>${nOn}</b>`:''}</button>${nOn?'<button type="button" data-fac="">✕ Quitar</button>':''}${gs.map(x=>xIsBool(x.g)?facBtn(x.g,x.vals[0]):`<button type="button" data-fopen="${esc(x.g)}" aria-expanded="${facOpen===x.g}" class="${x.act?'on':''}">${esc(lbl(x))} ▾</button>`).join('')}</div>${facOpen===FALL?`<div class="fpanel">${gs.filter(x=>!xIsBool(x.g)).map(grp).join('')}${gs.some(x=>xIsBool(x.g))?`<div class="fgrp"><h4>Que tenga…</h4><div class="fvals">${gs.filter(x=>xIsBool(x.g)).map(x=>facBtn(x.g,x.vals[0])).join('')}</div></div>`:''}</div>`:cur?`<div class="fpanel">${grp(cur)}</div>`:''}`;}
  // Subcategorías arriba y, debajo, los filtros propios de lo que se está viendo.
  function subChips(list){if(!flt.cat)return list.length?facBar(list):'';const m=new Map();list.forEach(i=>{const s=clean(i.sub);if(s)m.set(s,(m.get(s)||0)+1);});
    const subs=m.size?`<div class="subchips"><button type="button" data-sub="" aria-pressed="${!flt.sub}">Todas</button>${[...m.entries()].sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<button type="button" data-sub="${esc(k)}" aria-pressed="${norm(flt.sub)===norm(k)}">${esc(k)} <b>${n}</b></button>`).join('')}</div>`:'';
    return subs+facBar(flt.sub?list.filter(i=>norm(i.sub)===norm(flt.sub)):list);}
  // Repintar sin perder el desplazamiento de la fila de filtros
  function facRender(){const x=(document.querySelector('.subchips.facs')||{}).scrollLeft||0;render();const e=document.querySelector('.subchips.facs');if(e)e.scrollLeft=x;}
  $('#view').addEventListener('click',e=>{const o=e.target.closest('[data-fopen]');if(o){facOpen=facOpen===o.dataset.fopen?'':o.dataset.fopen;facRender();return;}
    const b=e.target.closest('[data-fac]');if(!b)return;const k=b.dataset.fac;if(!k){flt.fac='';facRender();return;}
    const on=facParse(),i=k.indexOf(FSEP),g=i<0?k:k.slice(0,i),v=i<0?'Sí':k.slice(i+1);if(!on.has(g))on.set(g,new Set());const s=on.get(g);if(s.has(v))s.delete(v);else s.add(v);if(!s.size)on.delete(g);facSet(on);facRender();});
  // Al cambiar de subcategoría se conservan los filtros que siguen existiendo allí (Propulsión, Marca…).
  $('#view').addEventListener('click',e=>{const b=e.target.closest('[data-sub]');if(!b)return;flt.sub=b.dataset.sub;
    if(flt.fac){const have=new Set();items.forEach(i=>{if(catOf(i)===flt.cat&&(!flt.sub||norm(i.sub)===norm(flt.sub)))facetsOf(i).forEach((s,g)=>s.forEach(v=>have.add(g+FSEP+v)));});const on=facParse();on.forEach((s,g)=>{s.forEach(v=>{if(!have.has(g+FSEP+v))s.delete(v);});if(!s.size)on.delete(g);});facSet(on);}
    render();});
  // ---------- ficha técnica: todo lo que tiene datos, en orden ----------
  const isXKey=k=>/^x_[a-z0-9_]{1,40}$/.test(k);
  const xLabel=k=>X_LABEL.get(k)||xCap(k.slice(2).replace(/_/g,' '));
  function specDefs(...sps){const r=SPECS.filter(([k])=>sps.some(s=>s&&s[k])).map(([k,l])=>[k,l]);const xs=new Set(sps.flatMap(s=>Object.keys(s||{}).filter(k=>isXKey(k)&&s[k])));return [...r,...[...xs].map(k=>[k,xLabel(k)])];}
  // Para «Editar a la vez»: [clave, etiqueta, ejemplo, opciones, varias] como SPECS
  function xSpec(k){const f=X_FIELD.get(k);return f?[k,f.label,f.num?f.unit:'',f.bool?SN:f.opts?f.opts.map(o=>o.o):undefined,f.multi]:[k,xLabel(k),''];}
  const xEditable=(c,f)=>!f.at&&f.calc!=='aumax'&&!(f.calc&&f.calc!=='magprop'&&WEAPON_RE.test(c));// en armas, propulsión y blowback salen de «Sistema» y «Blowback»
  // ---------- editor ----------
  let xCur={};
  function xRead(){document.querySelectorAll('#xGrid [data-xk]').forEach(el=>{const k=el.dataset.xk;const v=el.matches('.spchips')?[...el.querySelectorAll('input:checked')].map(x=>x.value).join(', '):clean(el.value);if(v)xCur[k]=v;else delete xCur[k];});return {...xCur};}
  function xDraw(){const c=clean(F('fCategory').value),s=clean(F('fSub').value);const it={product:F('fProduct').value,variant:F('fVariant').value,sub:s,specs:{}},t=xTxt([it.product,it.variant,s].join(' '));
    const fs=detailsFor(c,xSubOf(c,s,t)).filter(f=>xEditable(c,f));const have=new Set(fs.map(f=>f.key));Object.keys(xCur).forEach(k=>{if(!have.has(k))fs.push(X_FIELD.get(k)||{key:k,label:xLabel(k)});});
    $('#xGrid').innerHTML=fs.map(f=>{const v=xCur[f.key]||'',g=xInfer(it,f,t),hint=g.length?(f.num?xU(xN(g[0]),f.unit):g.join(', ')):'';const id='x_'+f.key;
      const ops=f.bool?SN:f.opts?f.opts.map(o=>o.o):f.calc?['Gas','CO₂','Muelle (sin gas)','Eléctrico']:null;
      if(!ops)return `<div class="f"><label for="${id}">${esc(f.label)}${f.unit?` (${esc(f.unit)})`:''}</label><input id="${id}" data-xk="${f.key}" value="${esc(v)}" placeholder="${esc(hint?'Por el nombre: '+hint:'')}"${f.num?' inputmode="decimal"':''}></div>`;
      const cur=f.multi?ops.filter(o=>xTxt(v).includes(xTxt(o))):[v?(f.bool?xCap(v):xCanon(f,v)):''];
      if(f.multi)return `<div class="f full spmulti"><span class="lbl">${esc(f.label)}${hint&&!v?` <small class="hint">por el nombre: ${esc(hint)}</small>`:''}</span><div class="spchips" id="${id}" data-xk="${f.key}">${[...ops,...(v&&!cur.length?[v]:[])].map(o=>`<label class="spchip"><input type="checkbox" value="${esc(o)}"${cur.includes(o)||(v&&!cur.length&&o===v)?' checked':''}><span>${esc(o)}</span></label>`).join('')}</div></div>`;
      const all=cur[0]&&!ops.includes(cur[0])?[...ops,cur[0]]:ops;
      return `<div class="f"><label for="${id}">${esc(f.label)}</label><select id="${id}" data-xk="${f.key}"><option value="">${hint?'('+esc(hint)+')':'—'}</option>${all.map(o=>`<option${o===cur[0]?' selected':''}>${esc(o)}</option>`).join('')}</select></div>`;}).join('');
    return fs.length;}
  function xFill(sp){xCur={};Object.entries(sp||{}).forEach(([k,v])=>{if(isXKey(k)&&clean(v))xCur[k]=clean(v);});$('#xGrid').innerHTML='';}
  ['fSub','fProduct','fVariant'].forEach(id=>F(id).addEventListener('change',()=>specVis()));
  // ---------- lo que lee Claude de la web ----------
  // «details»: {"Flex":"Regular","Loft":"10,5°"} → claves de la ficha. Solo se guarda lo que es un detalle conocido de su categoría.
  function xFromDetails(d){const o=d&&d.details,r={};if(!o||typeof o!=='object'||Array.isArray(o))return r;const c=clean(d.category),t=xTxt([d.product,d.variant,d.sub].join(' '));const fs=detailsFor(c,xSubOf(c,d.sub,t));
    Object.entries(o).slice(0,40).forEach(([l,v])=>{if(Array.isArray(v))v=v.join(', ');if(typeof v==='boolean')v=v?'Sí':'No';v=clean(v==null?'':String(v)).slice(0,120);if(!v||typeof v==='object')return;const s=xSlug(l);
      const f=fs.find(f=>xSlug(f.label)===s)||fs.find(f=>{const x=xSlug(f.label);return s.length>6&&x.length>6&&(x.startsWith(s)||s.startsWith(x));});if(!f||(f.calc&&!xEditable(c,f)))return;
      r[f.key]=f.num?v:f.bool?(/^(n|sin|false)/.test(norm(v))?'No':'Sí'):f.multi?v:xCanon(f,v);});return r;}
  // Al leer se le dan solo los nombres de los detalles de las categorías que ya se usan (pocos tokens).
  function xPromptHint(cats){const l=cats.map(c=>{const d=X_IDX.get(norm(c));if(!d)return '';const n=t=>[...new Set(xLines(t).map(xField).filter(f=>f&&!f.at&&!f.calc).map(f=>f.label))];const b=n(d.base).join(', '),s=[...new Set(d.subs.values())].map(t=>n(t).join(', ')).join(', ');const all=[...new Set((b+', '+s).split(', ').filter(Boolean))].slice(0,45);return all.length?`${c}: ${all.join(', ')}`:'';}).filter(Boolean);
    return l.length?`\nNombres para "details" según la categoría: ${l.join(' | ')}.`:'';}
