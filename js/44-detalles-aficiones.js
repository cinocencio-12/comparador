// Comparador · 44-detalles-aficiones.js
// Detalles propios de cada categoría y subcategoría (aficiones): airsoft, golf, astronomía, radio, huerto, deporte…
// Solo datos: el motor (leer del nombre, filtros y editor) está en 46-detalles-y-filtros.js; el resto de categorías, en 45.
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).
//
// Cómo se escribe: DETAILS['Categoría;Otra igual']={'*':`detalles de toda la categoría`,'Subcategoría;Otra':`solo de esas`}
// Una línea por detalle (si se repite el nombre en la subcategoría, manda el de la subcategoría):
//   Etiqueta | opción · opción=regex        una opción; la regex (sin tildes, en minúsculas) lo reconoce en el nombre
//   Etiqueta + | …                          varias a la vez
//   Etiqueta ? | regex                      Sí / No (sale como botón directo)
//   Etiqueta #mm | 50 · 70                  número con unidad y cortes de los tramos (sin cortes: cada valor)
//   Etiqueta #mm! | 50 · 70                 igual, y además lo saca del nombre («70 mm»); « ~ regex(con un grupo)» para otra forma
//   Etiqueta &calculo                       lo calcula el motor (X_CALC)
//   Etiqueta &libre                         texto libre, sin opciones (solo sale de la ficha)
//   @clave                                  dato que ya existía en la ficha técnica (SPECS); admite opciones o cortes
//   opción=-                                opción que nunca se busca en el nombre
  const DETAILS={};
  const D_GEN='Para | Mujer=mujer|senora|chica|women|ladies · Hombre=hombre|caballero|chico|\\bmen\\b · Unisex · Niño/a=nin[oa]s?|infantil|junior|kids?';

  // ==================== AIRSOFT ====================
  const A_CAL=String.raw`@caliber | 6 mm BB=\b6 ?mm · 8 mm BB=\b8 ?mm · 4,5 mm (balín)=balin · 4,5 mm acero (BB)=4[.,]5 ?mm|\.177 · 5,5 mm=5[.,]5 ?mm · 40 mm (granada)=\b40 ?mm`;
  const A_BASE=String.raw`
    Propulsión + &prop | Gas · CO₂ · Eléctrica · Muelle · HPA
    Blowback &blow | Con blowback · Sin blowback
    ${A_CAL}
    @joules | 0,5 · 1 · 1,5 · 2,5
    @fps | 280 · 330 · 370 · 450
    @fireMode
    @hopup
    @battery | Li-ion=li-?ion · LiFe=\blife\b · NiMH=ni-?mh · LiPo=li-?po · Pilas=\bpilas\b
    @batVolt
    @batPlug
    Cuerpo | Todo metal=full ?metal|todo metal · Corredera metálica=metal slide|corredera metal · Polímero=polimer|polymer|\babs\b|nylon · Madera y metal=madera|wood
    @gas | Green gas=green gas · Top gas / Red gas=top gas|red gas · Black gas=black gas · Propano (con adaptador)=propano · CO₂ 12 g=\b12 ?g · CO₂ 88/90 g=\b(88|90) ?g · HPA=\bhpa\b
    @license | Sí (marcajes oficiales)=licencia oficial|licensed · No (sin licencia)=-
    Edición especial ? | edicion especial|limited|edition|biohazard
    @oem`;
  const A_EYECTA=String.raw`
    Eyecta casquillo ? | shell eject|eyecta`;
  const A_ELEC=String.raw`
    Gearbox | V2=\bv\.?2\b|version 2 · V3=\bv\.?3\b|version 3 · V6=\bv\.?6\b · V7=\bv\.?7\b · Propia=-
    Mosfet / gatillo electrónico ? | mosfet|aster|titan|\betu\b|gatillo electronico
    @stock
    @railType
    Batería se guarda en | Culata=- · Guardamanos=- · Tubo de culata=buffer · Externa / PEQ=\bpeq
    @batIncl`;
  const A_SNIPER=String.raw`
    Mecanismo | Cerrojo=bolt|cerrojo|kar ?98|striker|vsr|l96 · Palanca=lever|palanca|m1894|1873 · Semiautomático=\bsemi
    Plataforma | VSR-10=vsr · Striker=striker|as-?0[123] · L96 · M24 · Kar98k=kar ?98 · SVD
    Cañón estriado ? | fluted|estriad
    Visor incluido ? | con visor|visor incluid|scope included`;
  const A_ESCOPETA=String.raw`
    Bolas por disparo | 1=- · 3=- · 6=- · 3/6 seleccionable=3 ?/ ?6|selector
    Funcionamiento | Corredera (pump)=pump|corredera|m870 · Semiautomática=semi|m1014|\bm4 super · Doble cañón=doble canon|double barrel · Palanca=lever|palanca · Cerrojo=bolt|cerrojo
    @stock`;
  const A_LANZA=String.raw`
    Capacidad (granadas) # | 1 · 3 · 6 ~ (\d) ?(?:shell|granadas|disparos|rds)
    Material del cuerpo | Metal · Polímero=polimer`;
  const A_CORTA=String.raw`
    Tamaño | Compacta=compact|glock ?19|\bg(19|23|32) · Estándar=- · Larga=long slide|\b6 ?("|pulg) · Metralleta=m712|mac-?1[01]
    Rosca para silenciador ? | threaded|rosca|14 ?mm`;
  const A_TIPO=String.raw`
    Tipo | Fusil de asalto=asalto|\bm4|ar-?15|hk416|\bak-?\d|\bg36|astra|rec7|\bscar · Francotirador=sniper|francotirador|striker|vsr|l96 · Histórico / WWII=wwii|kar ?98|m1894|1873|garand|mosin|winchester · Subfusil=subfusil|\bsmg|mp5|thompson|mac-?1[01]|\bump|p90 · Escopeta=escopeta|shotgun · Apoyo (LMG)=\blmg|m249|m60
    @stock
    @railType`;
  DETAILS['Pistolas;Réplicas']={'*':A_BASE+A_CORTA};
  DETAILS['Revólveres']={'*':A_BASE.replace(/\n.*(&blow|@hopup|@bat).*/g,'')+String.raw`
    Cañón | 2"=\b2 ?("|pulg)|20ds · 2,5"=2[.,]5 ?("|pulg) · 4"=\b4 ?("|pulg)|40ds · 5"=50ds|\b5 ?("|pulg) · 6"=60ds|\b6 ?("|pulg) · 8"=\b8 ?("|pulg)
    Acción | Doble acción · Simple y doble acción=simple y doble|sa ?/ ?da
    Casquillos | Realistas (bala en el casquillo)=realist · Carga trasera=trasera|rear`};
  DETAILS['Rifles']={'*':A_BASE+A_EYECTA+A_TIPO,'AEG;Subfusiles':A_ELEC,'Francotirador':A_SNIPER,'Escopetas':A_ESCOPETA};
  DETAILS['Rifles de francotirador']={'*':A_BASE+A_EYECTA+A_SNIPER};
  DETAILS['Fusiles de asalto;Subfusiles;Ametralladoras']={'*':A_BASE+A_ELEC};
  DETAILS['Escopetas']={'*':A_BASE+A_EYECTA+A_ESCOPETA};
  DETAILS['Lanzagranadas;Lanzacohetes']={'*':A_BASE.replace(/\n.*(&blow|@hopup|@fps|@joules|@bat).*/g,'')+A_LANZA};
  DETAILS['Cargadores']={'*':String.raw`
    Para arma | Revólver=revolver|dan wesson|rhino · Pistola=pistol|glock|p08|luger|beretta|m9\b|m92|m712|usp|1911|hi-?capa · Rifle=rifle|m4\b|striker|ak\b|amoeba · Escopeta=shotgun|escopeta|m870|m401 · Subfusil=mp5|thompson|mac-?1[01]
    Funciona con &magprop | Gas · CO₂ · Muelle (sin gas) · Eléctrico
    Tipo | Low-cap=low-?cap · Mid-cap=mid-?cap · Hi-cap=hi-?cap\b(?!a) · Real-cap=real-?cap · Tambor=drum|tambor · Cargador rápido=speed ?loader|cargador rapido · Vainas / cartuchos=vaina|casquillo|cartucho|shells?\b|cartouche|cartridge · Depósito de gas=tanque|deposito|gas tank|\btank m\d · Válvula o recambio=valvula|labio|\bjunta · Normal (gas / CO₂)=(?:cargador|magazine)\b.*\b(?:gas|co2|gbb|blowback)\b|\b(?:gas|co2|gbb)\b.*(?:cargador|magazine)\b
    Bolas # | 10 · 15 · 30 · 50 · 150 · 400 ~ (\d+) ?(?:bolas|bbs?|rds|rounds|tiros|disparos)\b
    ${A_CAL}
    Material | Metal=metal|acero|steel|aluminio|cnc · Polímero=polimer|plastic|abs
    Pack | 1 unidad=- · Varias unidades=pack|\bset\b|\bx ?\d|\d ?(uds|unidades|pcs)`};
  DETAILS['Vainas']={'*':DETAILS['Cargadores']['*']+String.raw`
    Potencia | Normal=- · Reducida=power-?down|reductor|reduccion · Aumentada=aceleracion|power-?up|high power`};
  DETAILS['Gas y baterías']={'*':String.raw`
    Tipo | Bolsa ignífuga=ignifug|bolsa proteccion|lipo bag · Medidor=medidor|tester · Green gas=green gas · Gas potente (rojo/negro)=red gas|black gas|top gas · CO₂=co2 · Propano · Batería=bateria|akku|battery|lipo|li-?po|nimh|life · Cargador de batería=cargador de bateria|charger|imax · Lubricante=silicona|lubric|maintenance`,
    'Green gas':String.raw`
    Potencia del gas | Alta (frío)=extreme|high|winter|red gas|black gas · Estándar=standard|performance · Suave=light|low
    Contenido #ml! | 300 · 500 · 700
    Con silicona ? | silicon|lubric`,
    'CO2':String.raw`
    Cápsula | 8 g=\b8 ?g · 12 g=\b12 ?g · 16 g=\b16 ?g · 88 g=\b(88|90) ?g
    Con lubricante ? | silicon|lubric|mantenimiento`,
    'Baterías LiPo':String.raw`
    @battery | Li-ion=li-?ion · LiFe=\blife · NiMH=ni-?mh · LiPo=li-?po · Pilas=\bpilas
    @batVolt | 7,4 V (LiPo 2S)=7[.,]4 · 11,1 V (LiPo 3S)=11[.,]1 · 6,6 V (LiFe 2S)=6[.,]6 · 9,9 V (LiFe 3S)=9[.,]9 · 8,4 V (NiMH 7 celdas)=8[.,]4 · 9,6 V (NiMH 8 celdas)=9[.,]6
    @batCap | 1000 · 1300 · 2000 ~ (\d+) ?mah
    @batC
    @batPlug | Mini Tamiya=tamiya · Deans (T-plug)=deans|t-?plug|t-?connect · XT30 · XT60
    @batForm | Stick=stick · Nunchuck (2 cuerpos)=nunchuck|nunchuk · Butterfly=butterfly · Buffer tube=buffer · Brick / PEQ=peq|brick`,
    'Cargadores de batería':String.raw`
    Química + | LiPo=li-?po · NiMH=ni-?mh · LiFe=\blife · Li-ion=li-?ion
    Pantalla ? | pantalla|digital|display
    Potencia #W! | 30 · 60 · 100`};
  DETAILS['Trazadores']={'*':String.raw`
    Rosca | 14 mm izquierda (CCW)=14 ?mm.*(ccw|izq)|ccw · 14 mm derecha (CW)=14 ?mm.*(\bcw|der) · 11 mm (con adaptador)=11 ?mm · 12 mm=12 ?mm · Para 40 mm=40 ?mm|volcano · Dentro del cañón (escopeta)=quark [cr]\b
    Alimentación | USB recargable=usb|recargable|quark|lighter · Pilas=\bpilas|\baaa?\b|cr123
    Ilumina + | Bolas verdes=verde|green · Bolas rojas=roj[ao]|\bred\b · Efecto fogonazo=bifrost|flash|fogonazo|flame
    Formato | Compacto=quark|lighter|compact|mini · Silenciador=silenc|silencer|octagon|suppressor · Para lanzagranadas=volcano|40 ?mm
    Longitud #mm! | 40 · 80 · 150
    Material | Aluminio=alumin|cnc · Polímero=polimer|plastic`};
  DETAILS['Munición']={'*':String.raw`
    Calibre | 6 mm=\b6 ?mm|airsoft bb · 8 mm=\b8 ?mm · 4,5 mm=4[.,]5 ?mm · 5,5 mm=5[.,]5 ?mm · 40 mm=\b40 ?mm
    Presentación | Bolsa=bolsa|bag|\d{4} ?(bbs|bolas|rds)|1 ?kg · Bote=bote|bottle · Cartuchos / vainas=cartucho|shell|vaina|cartridge
    Precisión | Estándar=- · Alta precisión=precision|ultimate|premium|sniper|perfect
    Bolas por bolsa # | 1000 · 2500 · 4000 ~ (\d{3,5}) ?(?:bbs?|bolas|rds|rounds)\b`,
    'Balines 4,5 mm':String.raw`
    Forma | Punta plana=plana|wadcutter · Punta redonda=redonda|domed|esferic · Punta hueca=hueca|hollow · Punta fina=puntiagud|pointed · Bola (BB)=\bbbs?\b
    Material | Plomo · Acero=acero|steel · Aleación sin plomo=sin plomo|lead free`,
    'Granadas y cartuchos':String.raw`
    Carga | Gas · CO₂=co2 · Muelle=muelle|spring
    Bolas # | 30 · 80 · 120 ~ (\d+) ?(?:bbs?|bolas|rds)\b`};
  DETAILS['Granadas']={'*':String.raw`
    Tipo | 40 mm (lanzagranadas)=40 ?mm|m203|cartucho · De mano=mano|hand|impact|sonid · Trazadora=trazador|tracer · Mina / Claymore=mina|claymore · Humo=humo|smoke
    Funciona con &prop | Gas · CO₂ · Eléctrica · Muelle
    Bolas # | 30 · 80 · 120 · 200 ~ (\d+) ?(?:bbs?|bolas|rds?)\b
    Material | Aluminio=alumin|cnc · Plástico=plastic|abs · Goma=goma|rubber
    Reutilizable ? | reutilizable|reusable|recargable`};
  DETAILS['Explosivos']={'*':String.raw`
    Artefacto | C4=\bc-?4\b · Mina / Claymore=\bminas?\b|claymore · Dinamita=dinamita · Bomba de atrezo=bomba|artefacto · Detonador o mando=detonador|\bmando · Humo o pirotecnia=humo|smoke|pirot|petardo
    Alimentación | Pilas=\bpilas · Batería recargable=recargable|usb|bateria · Gas=\bgas · CO₂=\bco2 · Mecha o fricción=mecha|friccion · Sin alimentación=inerte|dummy|decorativ
    Se activa con | Cuenta atrás=cuenta atras|temporizador|timer · Mando a distancia=distancia|remote|remoto · Cable trampa=cable|trampa|tripwire · Código=codigo|teclado
    Lanza bolas ? | \bbbs?\b|bolas
    Sonido y luz ? | sonido|\bluz|\bled
    Reutilizable ? | reutilizable|reusable|recargable`};
  DETAILS['Piezas internas']={'*':String.raw`
    Pieza | Kit completo=\bkits?\b|\bset\b|conjunto|juego completo|c\.?p\.?s\.?b · Gearbox=gearbox|carcasa · Silenciador (adaptador)=silencia|silencer · Hop-up=hop-?up|goma|bucking · Cañón interior=canon|inner barrel|6[.,]0[1-5] · Motor · Guía de muelle=guia de muelle|spring guide · Muelle=muelle|spring · Pistón=piston · Cilindro=cilindro|cylinder · Engranajes=engranaje|gears? · Nozzle=nozzle · Válvula=valvula|valve · Gatillo=gatillo|trigger
    Material | Acero=acero|steel · Aluminio=alumin|cnc · Latón=laton|brass · Titanio · Goma / silicona=goma|silicon|rubber · Polímero=polimer|pom|plastic
    Para gearbox | V2=\bv\.?2\b · V3=\bv\.?3\b · Francotirador=striker|vsr|l96|sniper · GBB=gbb|glock|hi-?capa|p08
    Conversión a CO₂ ? | co2 conversion|conversion kit|co2 upgrade`,
    'Hop-up':String.raw`
    Dureza | 50° · 60° · 70° · 80°
    Tipo de hop | Goma=goma|bucking|rubber · Cámara=camara|chamber · Rueda de ajuste=rueda · Nub=nub`,
    'Cañones':String.raw`
    Diámetro interior | 6,01 mm=6[.,]01 · 6,02 mm=6[.,]02 · 6,03 mm=6[.,]03 · 6,04 mm=6[.,]04 · 6,05 mm=6[.,]05 · 6,08 mm=6[.,]08
    Longitud #mm | 150 · 300 · 400 · 500 ~ (\d{2,3}) ?mm`,
    'Motores':String.raw`
    Eje | Largo=largo|long · Corto=corto|short
    Tipo de motor | Alto par=torque|par\b · Alta velocidad=speed|velocidad · Equilibrado=balanced
    Imán | Neodimio=neodim · Ferrita`,
    'Muelles':String.raw`
    Potencia del muelle | M90 · M100 · M110 · M120 · M130 · M140 · M150 · M160 · M170`,
    'Engranajes':String.raw`
    Relación | 13:1 · 16:1 · 18:1 · 32:1 · 100:200=100:200`,
    'Gearbox':String.raw`
    Rodamientos | 6 mm · 7 mm · 8 mm · 9 mm
    Montado completo ? | completo|complete|full`};
  DETAILS['Piezas externas;Accesorios']={'*':String.raw`
    Pieza | Silenciador=silencia|silencer|suppressor · Cañón exterior=canon exterior|outer barrel|external barrel · Bocacha=bocacha|flash ?hider|apagallamas · Culata=culata|stock\b|carriller|butt pad|cheek · Guardamanos=guardamano|handguard · Empuñadura / cachas=empunadura|grip|cacha · Raíl=\brail · Maneta=manija|mango|cocking|maneta|cerrojo · Corredera=corredera|slide · Bípode=bipod · Correa=correa|sling · Peine / cargador rápido=stripper|speed ?loader · Trazador=tracer · Diana / campo de tiro=diana|campo de tiro|target|sentry · Expositor=soporte|stand\b|expositor · Juego de madera=wooden conversion|juego de madera · Cartuchos / vainas=cartucho|casquillo|vaina|shells?\b|cargadora velocidad · Depósito de gas=gas tank|deposito de gas · Colimador (puesta a cero)=colima|bore ?sight · Visor=visor|\bscope · Tapón o junta de granada=tapon|cover cap|stopper|o-?ring|\bjuntas? · Apoyo de tiro=tactipod · Funda, bolsa o maletín=funda|bolsa|\bbag\b|maletin · Montura o adaptador=montura|adaptador|\bmount
    Material | Metal=metal|zinc|zine · Aluminio CNC=cnc|alumin · Acero=acero|steel · Madera=madera|wood · Polímero=polimer|plastic · Goma=goma|rubber
    Rosca | 14 mm izquierda (CCW)=14 ?mm.*(ccw|izq)|ccw · 14 mm derecha (CW)=14 ?mm.*(\bcw|der) · 11 mm · 16 mm
    Licencia oficial ? | licensed|licencia oficial`,
    'Silenciadores':String.raw`
    Longitud #mm! | 100 · 150 · 200
    Con trazador ? | tracer|trazador`,
    'Raíles;Guardamanos':String.raw`
    Sistema de raíl + | Picatinny=picatinny|\bris\b · M-LOK=m-?lok · KeyMod=keymod · Weaver`,
    'Culatas':String.raw`
    Tipo de culata | Fija=fija|fixed · Retráctil=retractil|telescopic|crane · Plegable=plegable|folding · Carrillera / cantonera=carriller|cantonera|cheek|butt`};
  DETAILS['Ópticas']={'*':String.raw`
    Tipo | Punto rojo=red ?dot|punto rojo|dot sight · Holográfico=holo|eotech · Visor con aumentos=visor|scope|\d ?x ?\d{2} · Magnificador=magnif · Linterna=linterna|flashlight|\bluz · Láser=laser · Telémetro=telemetro|rangefinder
    Aumentos | 1x=\b1x · 1-4x=1-4x · 1-6x=1-6x · 3-9x=3-9x · 4x=\b4x · 6-24x=6-24x
    Montura | Picatinny=picatinny|20 ?mm · Dovetail 11 mm=dovetail|11 ?mm · RMR=\brmr · Suelta rápida=\bqd\b
    Aguanta arma de fuego ? | real steel|arma real|fuego real`,
    'Red dot':String.raw`
    Color del punto | Rojo=rojo|\bred\b · Verde=verde|green · Rojo y verde=rojo ?(y|/) ?verde
    Tamaño del punto | 1 MOA · 2 MOA · 3 MOA · 4 MOA · 6 MOA
    Solar ? | solar`,
    'Visores':String.raw`
    Objetivo #mm | 24 · 32 · 40 · 50 ~ x ?(\d{2})\b
    Retícula iluminada ? | ilumin|illumin
    Plano focal | Primero (FFP)=\bffp|primer plano · Segundo (SFP)=\bsfp|segundo plano`,
    'Linternas':String.raw`
    Lúmenes #lm | 200 · 500 · 1000 ~ (\d+) ?(?:lm|lumen)
    Alimentación | CR123A=cr123 · 18650 · AA / AAA=\baaa?\b · USB recargable=usb|recargable
    Interruptor remoto ? | remoto|remote|pressure`,
    'Láser':String.raw`
    Color del láser | Rojo=rojo|red · Verde=verde|green · Infrarrojo=infrarroj|\bir\b
    Uso | Colimador (puesta a cero)=colimador|bore ?sight · Puntero en arma=-`};
  DETAILS['Equipamiento']={'*':String.raw`
    Pieza | Chaleco / portaplacas=chaleco|portaplaca|plate carrier|chest · Funda=funda|holster|cartuchera · Gafas=gafas|goggle|glasses · Máscara=mascara|mask · Casco=casco|helmet · Guantes=guante|glove · Cinturón=cinturon|belt · Maletín / bolsa de transporte=maletin|gun bag|rifle bag|hard case · Portacargadores=portacargador|pouch · Mochila=mochila|backpack · Parche=parche|patch · Ropa=pantalon|camisa|chaqueta|uniforme · Botas=botas|boots · Correa=correa|sling
    Camuflaje | Negro=negr|black · Verde / Ranger green=ranger green|verde|olive|\bod\b · Coyote / tan=coyote|\btan\b|\bfde\b · Multicam=multicam|\bmtp\b · Woodland · Digital / Marpat=marpat|digital|acu\b|ucp · Flecktarn=flecktarn · Pixelado español=pixelad|boscoso|arido
    Sistema MOLLE ? | molle
    ${D_GEN}`,
    'Fundas y cartucheras':String.raw`
    Mano | Diestro=diestr|right · Zurdo=zurd|left · Ambidiestra=ambid
    Colocación | Cinturón=cinturon|belt|cintura · Muslo=muslo|drop leg|pernera · Interior=\biwb · MOLLE=molle · Sobaquera=sobaquera|shoulder
    Material | Kydex=kydex · Polímero=polimer · Cordura / nailon=cordura|nailon|nylon · Cuero=cuero|leather|piel
    Retención | Nivel 1 · Nivel 2 · Nivel 3
    Con linterna puesta ? | linterna|light bearing`,
    'Protección ocular;Máscaras':String.raw`
    Tipo de protección | Gafas de patilla=gafas|glasses · Gafas cerradas=goggle|cerradas · Rejilla=rejilla|mesh · Máscara completa=completa|full face · Media máscara=media|half|lower
    Homologación | EN166=en ?166 · Balística (STANAG / MIL-PRF)=balistic|stanag|mil-?prf · ANSI Z87=z87
    Antivaho ? | antivaho|anti-?fog|ventilador|fan
    Vale con gafas graduadas ? | graduad|otg|prescription`,
    'Cascos':String.raw`
    Modelo de casco | FAST=\bfast\b · MICH=mich|ach · Airframe=airframe · Con pantalla=pantalla|visera`,
    'Chalecos y portaplacas':String.raw`
    Tipo de chaleco | Portaplacas=portaplaca|plate carrier · Chest rig=chest ?rig · Chaleco completo=chaleco
    Portacargadores incluidos ? | portacargador|pouch`,
    'Botas tácticas':String.raw`
    Caña | Baja · Media=\bmid\b|media · Alta=alta|8"
    Impermeable ? | impermeable|waterproof|gore`,
    'Mochilas tácticas':String.raw`
    Capacidad #L! | 15 · 25 · 40 · 60`};

  // ==================== GOLF ====================
  // Valores comprobados en guías de compra de GlobalGolf (palos) y Dick's Sporting Goods (bolas), 31 dic 2026.
  const G_MANO=String.raw`
    Mano | Diestro=diestr|right|\brh\b · Zurdo=zurd|left|\blh\b
    ${D_GEN}
    Estado | Nuevo=nuev[oa] · Usado / reacondicionado=usad|segunda mano|reacondic|pre-?owned|refurb`;
  const G_VAR=String.raw`
    Material de la varilla | Acero=acero|steel · Grafito=grafito|graphite
    Flex | Ladies (L)=\bladies|flex l\b|\blady · Senior (A)=senior|flex a\b|amateur · Regular (R)=regular|flex r\b · Stiff (S)=\bstiff|flex s\b · Extra stiff (X)=x-?stiff|extra stiff|flex x\b · Junior (J)=junior`;
  const G_NIV=String.raw`
    Nivel | Principiante=principiante|iniciacion|beginner · Intermedio=intermedi · Avanzado=avanzad|tour|pro\b|players
    Velocidad de swing | Lenta=swing lento|baja velocidad · Media=velocidad media · Rápida=swing rapido|alta velocidad
    Estatura del jugador | Hasta 1,65 m=- · 1,65–1,80 m=- · 1,80–1,95 m=- · A medida=a medida`;
  DETAILS['Golf']={'*':String.raw`
    Artículo | Palo=driver|madera \d|hibrid|hierro|wedge|putter|\biron · Bolas=\bbolas?\b|\bballs?\b · Tees=\btees?\b · Guante=guante|glove · Bolsa=bolsa de golf|bolsa de palos|stand bag|cart bag · Carro=carro|trolley · Zapatos=zapato|shoe · Medidor=telemetro|rangefinder|\bgps · Red / práctica=\bred\b|net\b|alfombr|putting
    ${D_GEN}`,
    'Drivers':G_MANO+G_VAR+G_NIV+String.raw`
    Loft #°! | 9 · 10,5 · 12 ~ (\d{1,2}(?:[.,]\d)?) ?(?:°|º|grados)
    Volumen de la cabeza #cc! | 440 · 460
    Cabeza ajustable ? | ajustable|adjustable
    Forma de vuelo | Antislice (draw)=draw|antislice|sft|\bd\b · Bajo giro=low spin|\bls\b · Máximo perdón=\bmax\b|forgiv
    Material de la cara | Titanio=titani · Carbono=carbon`,
    'Maderas de calle':G_MANO+G_VAR+G_NIV+String.raw`
    Número | Madera 3=madera 3|\b3 ?w\b|3 wood · Madera 5=madera 5|\b5 ?w\b · Madera 7=madera 7|\b7 ?w\b · Madera 9=madera 9|\b9 ?w\b · Otra=-
    Loft #°! | 15 · 18 · 21 ~ (\d{1,2}(?:[.,]\d)?) ?(?:°|º|grados)
    Cabeza ajustable ? | ajustable|adjustable`,
    'Híbridos':G_MANO+G_VAR+G_NIV+String.raw`
    Número | 2H=\b2 ?h\b|hibrido 2 · 3H=\b3 ?h\b|hibrido 3 · 4H=\b4 ?h\b|hibrido 4 · 5H=\b5 ?h\b|hibrido 5 · 6H=\b6 ?h\b|hibrido 6 · 7H=\b7 ?h\b|hibrido 7
    Loft #°! | 18 · 21 · 25 · 30 ~ (\d{1,2}(?:[.,]\d)?) ?(?:°|º|grados)
    Cabeza ajustable ? | ajustable|adjustable`,
    'Hierros':G_MANO+G_VAR+G_NIV+String.raw`
    Tipo de hierro | Máximo perdón (super game improvement)=super game|max game|maximo perdon|hot launch|\bmax\b · Perdón (game improvement)=game improvement|cavity|cavidad · Distancia jugador (players distance)=players distance|p790 · Jugador (cavity muscle back)=\bcb\b|cmb|p770 · Blade / muscle back=blade|muscle|\bmb\b
    Juego | Suelto=suelto|individual|hierro \d · 4-PW=4 ?- ?pw · 5-PW=5 ?- ?pw · 5-SW=5 ?- ?sw · 6-PW=6 ?- ?pw · 6-SW=6 ?- ?sw · 7-SW=7 ?- ?sw
    Fabricación | Forjado=forjad|forged · Fundido=fundid|cast\b
    Offset | Sin offset=- · Medio=- · Mucho=-
    Medida de la varilla | Estándar=- · +0,5"=\+ ?0?[.,]5 · -0,5"=- ?0[.,]5`,
    'Wedges':G_MANO+G_VAR+String.raw`
    Tipo de wedge | Pitching (PW)=pitching|\bpw\b · Gap / approach (GW)=\bgap\b|\bgw\b|approach|\baw\b · Sand (SW)=\bsand\b|\bsw\b · Lob (LW)=\blob\b|\blw\b · Chipper=chipper
    Loft #°! | 47 · 52 · 56 · 60 ~ (\d{2}) ?(?:°|º|grados)
    Bounce | Bajo (4–6°)=low bounce|bounce bajo · Medio (7–10°)=mid bounce|bounce medio · Alto (más de 10°)=high bounce|bounce alto
    Grind (suela) | S · M · F · K · L · T · Full
    Acabado | Cromado=crom|chrome · Negro=black|negro · Raw (se oxida)=\braw\b · Níquel=nickel|niquel
    Fabricación | Forjado=forjad|forged · Fundido=fundid|cast\b`,
    'Putters':G_MANO+String.raw`
    Cabeza | Blade=blade|anser|newport · Mallet=mallet|spider|fang|rossie · Media mallet=mid-?mallet|media mallet
    Equilibrio | Face balanced=face balanced|cara equilibrada · Toe hang=toe hang · Torque cero=zero torque|torque cero|lab golf
    Longitud | 32" · 33"=\b33("|''| ?pulg|\b) · 34"=\b34("|''| ?pulg|\b) · 35"=\b35("|''| ?pulg|\b) · Largo (contrapesado)=broomstick|armlock|long putter
    Cuello | Plumber=plumber · Slant=slant · Doble curva=double bend|doble curva · Centrado=center shaft|centrado
    Cara | Inserto=insert|inserto · Fresada=fresad|milled
    Grip | Fino / estándar=- · Medio=midsize · Grueso=superstroke|oversize|jumbo|grueso`,
    'Juegos completos':G_MANO+G_VAR+G_NIV+String.raw`
    Número de palos # | 5 · 8 · 11 · 14 ~ (\d{1,2}) ?(?:palos|piezas|clubs)
    Bolsa incluida ? | con bolsa|bolsa incluida|\+ ?bolsa`,
    'Bolas':String.raw`
    Estado | Recuperadas=recuperad|lake|reacondic|usad|segunda mano|refurb · Nuevas=.
    Capas | 1 capa=\b(1|una) ?(capa|pieza|piece|layer) · 2 capas=\b(2|dos|two)[ -]?(capas|piezas|piece|pieces|layers?) · 3 capas=\b(3|tres|three)[ -]?(capas|piezas|piece|pieces|layers?)|pro ?v1(?!x) · 4 capas=\b(4|cuatro|four)[ -]?(capas|piezas|piece|pieces|layers?)|pro ?v1x · 5 capas=\b(5|cinco|five)[ -]?(capas|piezas|piece|pieces|layers?)|tp5
    Tipo de bola | Distancia=distanc · Tacto suave=soft|suave|supersoft · Tour / premium=tour|pro ?v1|tp5|chrome|z-star · Práctica=practica|range|entrenamiento|espuma|foam
    Cubierta | Uretano=uretan|urethane · Ionómero / Surlyn=ionomer|surlyn
    Compresión # | 60 · 80 · 90 · 100 ~ compresion (\d{2,3})
    Grado (recuperadas) | A / perla=grado a|perla|pearl|\bmint · B=grado b · C=grado c
    Mate / con dibujo ? | \bmate\b|matte|multicolor|truvis
    Bolas por caja # | 3 · 12 · 24 · 50 ~ (?:x ?|caja de |pack de )(\d{1,3})\b`,
    'Bolsas':String.raw`
    Tipo de bolsa | De trípode=tripode|stand · De carro=carro|cart · De viaje=viaje|travel · Tour / staff=staff|tour · Sunday / ligera=sunday|ligera|pencil
    Separadores # | 4 · 7 · 14 ~ (\d{1,2}) ?(?:separador|compartiment|divisi|way)
    Impermeable ? | impermeable|waterproof|\bdry`,
    'Carros':String.raw`
    Tipo de carro | Manual=manual|empuje|push · Eléctrico=electric · Eléctrico con mando=mando|remote|follow
    Ruedas | 2 ruedas=\b2 ruedas · 3 ruedas=\b3 ruedas · 4 ruedas=\b4 ruedas
    Batería | Litio=litio|lithium · Plomo
    Freno ? | freno|brake
    Autonomía | 18 hoyos=\b18 hoyos · 27 hoyos=\b27 hoyos · 36 hoyos=\b36 hoyos`,
    'Guantes':String.raw`
    Mano del guante | Izquierda (diestros)=izquierda|left|diestr · Derecha (zurdos)=derecha|right|zurd · Par=\bpar\b|pair
    Material | Cabretta / piel=cabretta|piel|leather · Sintético=sintetic|synthetic · Mixto=mixto|hybrid
    Tiempo | Seco=- · Lluvia=lluvia|rain · Invierno=invierno|winter
    ${D_GEN}`,
    'Zapatos de golf':String.raw`
    Suela | Con tacos=con tacos|spiked|softspike · Sin tacos=sin tacos|spikeless
    Cierre | Cordones=cordon|lace · BOA=\bboa\b · Velcro
    Impermeable ? | impermeable|waterproof|gore
    ${D_GEN}`,
    'Ropa de golf;Gorras y viseras':String.raw`
    Prenda | Polo=\bpolo · Pantalón=pantalon · Bermuda / falda=bermuda|short|falda · Jersey=jersey|sudadera|midlayer · Chaqueta=chaqueta|cortavientos · Traje de agua=lluvia|rain · Gorra=gorra|cap\b · Visera=visera|visor
    ${D_GEN}
    Tiempo | Verano=verano|summer · Frío=termic|frio|winter · Lluvia=lluvia|impermeable|rain`,
    'Telémetros y GPS':String.raw`
    Tipo de medidor | Telémetro láser=laser|telemetro|rangefinder · Reloj GPS=reloj|watch · GPS de mano=gps · Monitor de lanzamiento=launch monitor|monitor de lanzamiento|radar
    Compensa la pendiente (slope) ? | slope|pendiente
    Vibra al fijar bandera ? | vibra|jolt
    Aumentos | 6x · 7x
    Alcance #m! | 400 · 600 · 1000
    Imán ? | iman|magnet`,
    'Tees y accesorios':String.raw`
    Accesorio | Tees=\btees?\b · Marcadores=marcador|marker · Arreglapiques=arreglapique|divot · Limpieza=toalla|cepillo|brush · Recogebolas=recogebolas|retriever · Contador=contador|counter
    Material | Bambú=bamb · Madera=madera|wood · Plástico=plastic · Goma=goma|rubber · Metal=metal
    Altura del tee #mm! | 42 · 54 · 70
    Unidades # | 20 · 50 · 100 ~ (?:bolsa de |pack de |x ?)(\d{1,4})\b`,
    'Fundas':String.raw`
    Funda para | Driver=driver · Madera=madera|fairway · Híbrido=hibrid · Hierros=hierro|iron · Putter blade=blade · Putter mallet=mallet · Juego=\bset\b|juego`,
    'Redes y práctica en casa;Entrenamiento':String.raw`
    Tipo de práctica | Red=\bred\b|\bnet\b · Alfombra de golpeo=alfombra|hitting mat · Tapete de putt=putt|green · Simulador=simulador|simulator · Corrector de swing=swing|corrector|orange whip · Diana de chip=chip|diana
    Medida #m | 1,5 · 2 · 3 ~ (\d(?:[.,]\d+)?) ?m\b
    Retorno de bola ? | retorno|return|devuelve
    Plegable ? | plegable|desmontable|pop-?up`,
    'Paraguas':String.raw`
    Diámetro #cm! | 120 · 140 · 160
    Doble capa (antiviento) ? | doble capa|antiviento|windproof|double canopy`};
  DETAILS['Golf']['Tees']=DETAILS['Golf']['Tees y accesorios'];

  // ==================== ASTRONOMÍA ====================
  DETAILS['Telescopios']={'*':String.raw`
    Óptica | Refractor=refractor|\bar-?\d|acromat · Refractor APO / ED=\bapo\b|\bed\b · Newton=newton|reflector · Schmidt-Cassegrain=schmidt|\bsct?\b|nexstar \d ?se|\bc[5689]\b|\bcpc\b · Maksutov=maksutov|\bmak · Ritchey-Chrétien=ritchey|\brc\b · Dobson=dobson · Inteligente=seestar|dwarf|vespera|unistellar|inteligente
    Apertura #mm! | 80 · 114 · 150 · 203 · 254
    Distancia focal #mm | 500 · 900 · 1500 · 2100
    Longitud del tubo #cm | 35 · 60 · 100 ~ tubo (?:de )?(\d{2,3}) ?cm
    Relación focal | f/4 a f/5=f/[45](?![0-9]) · f/6 a f/7=f/[67] · f/8 a f/10=f/(8|9|10) · f/11 o más=f/1[1-5]
    Montura | Ecuatorial=ecuatorial|\bn?eq-?\d|\bavx\b|\bcg[ex] · Altazimutal=altaz|nexstar|astro ?fi|starsense · Dobson=dobson · Inteligente (todo en uno)=seestar|dwarf|vespera|unistellar · Sin montura (solo tubo)=tubo optico|\bota\b
    GoTo (busca solo los objetos) ? | goto|nexstar|motorizad|\bavx\b
    Ideal para + | Luna y planetas=planet|luna · Cielo profundo=cielo profundo|deep sky · Astrofotografía=astrofoto · Uso terrestre=terrestre
    Nivel | Iniciación / niños=iniciacion|infantil|nin[oa]s · Aficionado=- · Avanzado=-
    Material del tubo | Aluminio=tubo de aluminio · Acero=tubo de acero · Carbono=carbon
    Wifi / app ? | wi-?fi|\bapp\b|starsense
    Peso total #kg! | 5 · 10 · 15 · 25
    Aumento máximo útil &aumax
    Magnitud límite # | 11 · 12 · 13 · 14 · 15
    Resolución (Dawes) #" | 0,5 · 0,8 · 1,2
    Captación de luz (veces el ojo) # | 100 · 300 · 600 · 1000
    Obstrucción central (por área) #% | 5 · 10 · 15
    Recubrimientos | StarBright XLT=starbright · Multicapa completo=fully multi|multicapa|fmc · Otro=-
    Espejo o lente | Esférico=esferic · Parabólico=parabolic · Doblete=doblete|doublet · Triplete=triplete|triplet
    Detalle de la montura | De un brazo=un brazo|nexstar · Horquilla (dos brazos)=horquilla|fork|\bcpc\b · De sobremesa=sobremesa|tabletop
    Alineación + | SkyAlign=skyalign|nexstar · StarSense (cámara)=starsense autoalign · GPS=\bgps\b · Con el móvil=starsense explorer|seestar|dwarf|vespera · Manual=-
    Velocidades del motor # | 4 · 9
    Objetos en memoria # | 4000 · 10000 · 40000
    Alimentación + | Pilas AA=pilas · Transformador 12 V=transformador|12 ?v · Batería interna=bateria (?:interna|de litio) · Sin alimentación=-
    Buscador | Punto rojo=punto rojo|starpointer · Óptico=buscador optico|\d ?x ?\d\d finder · Con el móvil=starsense explorer · No lleva=-
    Toma de oculares | 1,25"=- · 2"=- · 1,25" y 2"=-
    Trípode | Acero=tripode de acero · Aluminio=tripode de aluminio · Madera=tripode de madera · No lleva=sobremesa|solo tubo|\bota\b
    Soporte del tubo | Cola de milano Vixen=vixen|cola de milano · Cola de milano Losmandy=losmandy · Fijo=-
    Incluye + | Un ocular=- · Varios oculares=- · Diagonal=- · Barlow=- · Transformador=- · Filtro lunar=- · Programa de ordenador=-
    Garantía #años | 1 · 2 · 3 · 5`};
  DETAILS['Monturas de telescopio']={'*':String.raw`
    Tipo de montura | Ecuatorial=ecuatorial|\beq-?\d · Altazimutal=altaz · Armónica=armonic|strain wave|\bam[35]\b · Star tracker=star ?(tracker|adventurer) · Cuña=cuna|wedge
    Motor / GoTo ? | goto|motor
    Carga máxima #kg! | 5 · 10 · 15 · 25
    Cola de milano | Vixen=vixen · Losmandy=losmandy
    Compatible | Celestron=celestron|nexstar · Sky-Watcher=sky-?watcher · ZWO=zwo|\bam[35]\b`,
    'Trípodes y pilares':`
    Material | Aluminio=alumin · Acero=acero|steel · Madera=madera · Carbono=carbon`};
  DETAILS['Accesorios de telescopio']={'*':String.raw`
    Barrilete + | 1,25" (31,8 mm)=1[.,]25|31[.,][78] · 2" (50,8 mm)=\b2 ?("|''|pulg)|50[.,]8
    Marca compatible | Celestron=celestron|nexstar · Sky-Watcher=sky-?watcher · Universal`,
    'Oculares y portaoculares':String.raw`
    Diseño | Súper Plössl=super ?-?plossl · Plössl=plossl · Extra gran angular (100°)=\bxwa\b|\b1[01]0 ?° · Planetario=planetari · Con retículo=reticul · Juego de oculares=juego|\bkit\b|\bset\b · Kellner=kellner · Ortoscópico=ortoscopic · Gran angular=gran angular|wide|x-?cel|\blx\b · Ultra gran angular=nagler|ultra ?wide|\b82\b · Zoom=zoom
    Focal #mm! | 6 · 10 · 15 · 25
    Campo aparente #° | 45 · 55 · 65 · 80 ~ (\d{2,3}) ?(?:°|º|grados)
    Distancia ocular (extracción) #mm | 10 · 15 · 20
    Distancia ocular larga (gafas) ? | gafas|long eye|larga extraccion`,
    'Lentes Barlow':String.raw`
    Multiplica | 1,5x=1[.,]5 ?x · 2x=\b2 ?x · 2,5x=2[.,]5 ?x · 3x=\b3 ?x · 5x=\b5 ?x
    Apocromática ? | \bapo|\bed\b
    Rosca T2 (cámara) ? | \bt-?2\b|rosca t`,
    'Filtros de 1,25" (31,8 mm);Filtros de 2" (50,8 mm);Filtros de colores':String.raw`
    Filtro | UV/IR=uv ?[/-]? ?ir · Lunar=lunar|luna|moon · Polarizador variable=polariz · Contaminación lumínica=cls|uhc|contaminacion|l-?pro · Banda estrecha=h-?alpha|oiii|sii\b|duo|l-?extreme · Planetario de color=wratten|color · IR-pass=ir-?pass|ir ?\d{3} · Metano=metano|ch4
    Barrilete | 1,25" (31,8 mm)=1[.,]25|31[.,][78] · 2" (50,8 mm)=\b2 ?("|''|pulg)|50[.,]8`,
    'Buscadores':String.raw`
    Tipo de buscador | Punto rojo=punto rojo|red ?dot|starpointer|telrad · Óptico recto=\d ?x ?\d{2} · Óptico acodado 90°=acodado|90 ?°`,
    'Reductores de focal':String.raw`
    Reducción | 0,5x=0[.,]5 ?x|f/5 · 0,63x=0[.,]63 · 0,7x=0[.,]7 · 0,8x=0[.,]8
    Corrige el campo ? | corrector|aplanador|flattener`,
    'Prismas y diagonales':String.raw`
    Tipo de diagonal | Espejo=espejo|mirror|dielectric · Prisma=prisma · Imagen derecha (terrestre)=amici|imagen derecha|erect
    Ángulo | 45°=\b45 · 90°=\b90`,
    'Baterías y alimentación':String.raw`
    Capacidad #Ah! | 5 · 10 · 17
    Salida + | 12 V=12 ?v · USB=usb`};
  DETAILS['Astrofotografía']={'*':String.raw`
    Marca compatible | ZWO=zwo|\basi · Celestron=celestron · Sky-Watcher=sky-?watcher · Canon=canon · Nikon=nikon · Sony=sony
    Rosca | T2 (M42)=\bt-?2\b|m42 · M48=m48 · M54=m54 · 1,25"=1[.,]25`,
    'Cámaras planetarias;Cámaras de cielo profundo;Guiado':String.raw`
    Color o mono | Color=color|\bmc\b|\d{3,4}mc · Mono=mono|\d{3,4}mm
    Sensor | IMX462=462 · IMX662=662 · IMX664=664 · IMX678=678 · IMX585=585 · IMX533=533 · IMX571=571|2600 · IMX455=455|6200
    Refrigerada ? | refrigerad|cooled|\bpro\b
    Conexión | USB 3.0=usb ?3 · USB 2.0=usb ?2 · Wifi=wi-?fi`,
    'Ruedas portafiltros':String.raw`
    Posiciones # | 5 · 7 · 8 ~ (\d) ?(?:posiciones|x)
    Motorizada ? | motoriz|efw|electr`,
    'Antirrocío y refrigeración':String.raw`
    Alimentación | USB=usb · 12 V=12 ?v
    Para apertura #mm! | 80 · 150 · 203`};
  DETAILS['Observación solar']={'*':String.raw`
    Tipo | Luz blanca=blanca|astrosolar|eclipsmart|filtro solar · H-alfa=h-?al[fp]h?a|lunt|coronado · Gafas=gafas
    Certificado ISO 12312-2 ? | 12312
    Para apertura #mm | 80 · 127 · 150 · 203 ~ (\d{2,3}) ?mm
    Para | Telescopio=telescop|nexstar|\bsct?\b · Prismáticos=prismatic · Cámara=camara`};
  DETAILS['Prismáticos y monoculares']={'*':String.raw`
    Aumentos | 7x=\b7 ?x · 8x=\b8 ?x · 10x=\b10 ?x · 12x=\b12 ?x · 15x=\b15 ?x · 20x o más=\b[2-9]\d ?x
    Objetivo #mm | 25 · 32 · 42 · 50 · 70 ~ \d ?x ?(\d{2,3})
    Prisma | Techo=techo|roof · Porro=porro
    Cristal | BaK-4=bak-?4 · ED=\bed\b · BK7=bk-?7
    Impermeable ? | impermeable|waterproof|ipx
    Estabilizado ? | estabiliz|\bis\b
    Rosca para trípode ? | tripode`,
    'Telémetros':String.raw`
    Alcance #m! | 600 · 1000 · 2000
    Ángulo / pendiente ? | angulo|slope|inclinacion`,
    'Visión nocturna y térmica':String.raw`
    Tecnología | Digital=digital · Intensificador=intensificador|gen ?[23] · Térmica=termic|thermal
    Resolución térmica | 256×192=256 · 384×288=384 · 640×512=640
    Graba vídeo ? | graba|video|wifi`};
  DETAILS['Microscopía']={'*':String.raw`
    Tipo | Biológico=biologic · Estereoscópico (lupa binocular)=estereo · Digital / USB=digital|usb · Infantil=infantil|nin[oa]s
    Cabezal | Monocular=monocular · Binocular=binocular · Trinocular=trinocular
    Aumentos máximos # | 400 · 1000 · 2000 ~ (\d{2,4}) ?x\b
    Iluminación | LED=\bled\b · Halógena=halogen
    Cámara incluida ? | camara|usb|pantalla`};
  DETAILS['Mantenimiento de telescopio']={'*':String.raw`
    Para | Newton=newton · Schmidt-Cassegrain=\bsct?\b|schmidt|nexstar · Oculares y lentes=ocular|lente
    Tipo de colimador | Láser=laser · Cheshire=cheshire · Óptico=-
    Barrilete | 1,25"=1[.,]25 · 2"=\b2 ?("|''|pulg)`};
  DETAILS['Espectrografía y fotometría;Observatorios']={'*':String.raw`
    Conexión | USB=usb · Bluetooth=bluetooth · Ethernet / wifi=wifi|ethernet
    Automatizable ? | motoriz|automat|ascom
    Diámetro #m! | 2 · 3 · 4`};
  DETAILS['Regalos y libros de astronomía']={'*':String.raw`
    Formato | Libro=libro|guia · Atlas=atlas · Planisferio=planisferio · Proyector=proyector · Maqueta / globo=globo|maqueta · Póster=poster|lamina
    Edad | Infantil=nin[oa]s|infantil · Adultos=-
    Idioma | Español=espanol|castellano · Inglés=ingles|english`};

  // ==================== RADIO ====================
  DETAILS['Radio']={'*':String.raw`
    Artículo | Walkie=walkie|uv-?\d|baofeng (uv|bf)|\buv-?5r · Emisora=emisora|transceiver|movil · Antena=antena|antenna · Batería=bateria|\bbl-?\d · Cargador=cargador|charger · Auricular / micro=auricular|microfono|ptt|headset|laringof · Cable de programación=programacion|programming · Receptor=receptor|sdr|scanner · Bolsa / funda=\bbolsa|funda|\bbag\b · Otro=-
    Modelo compatible + | UV-82=uv-?82 · UV-5R=uv-?5r · UV-9R=uv-?9r · BF-888S=888 · Kenwood 2 pin=kenwood|k1 · Yaesu=yaesu · Midland=midland
    Conector | SMA hembra (SMA-F)=sma-?f|sma hembra · SMA macho=sma-?m|sma macho · BNC=\bbnc · PL / SO-239=\bpl\b|so-?239 · USB-C=usb-?c`,
    'Walkies;Emisoras':String.raw`
    Banda + | PMR446 (sin licencia)=pmr · VHF/UHF (doble banda)=uv-|dual|doble banda|vhf ?/ ?uhf · CB 27 MHz=\bcb\b|27 ?mhz · HF=\bhf\b
    Digital (DMR) ? | \bdmr\b|digital
    Potencia #W! | 0,5 · 5 · 8 · 10
    Resistente al agua ? | ip6[78]|waterproof|impermeable
    Unidades | 1=- · Pareja (2)=pareja|\bx ?2\b|pack 2|2 uds
    Se carga por USB-C ? | usb-?c`,
    'Antenas':String.raw`
    Banda + | VHF/UHF=vhf|uhf|144|430|dual · CB=\bcb\b|27 ?mhz · HF=\bhf\b · PMR=pmr
    Longitud #cm! | 20 · 40 · 75 · 110
    Montaje | Portátil=tactic|plegable|flexible|portatil|sma · Coche=iman|coche|movil · Base / tejado=base|tejado|mastil
    Plegable ? | plegable|foldable`,
    'Baterías y cargadores de radio':String.raw`
    Capacidad #mAh! | 1800 · 2500 · 3800
    Carga por USB-C ? | usb-?c`,
    'Micrófonos y auriculares':String.raw`
    Tipo | Pinganillo=pinganillo|acustic|earpiece · Micro-altavoz=micro-?altavoz|speaker mic · Cascos con cancelación=cascos|headset|earmuff|comtac · Laringófono=laring|throat
    Conector | 2 pin Kenwood=kenwood|2 ?pin|k1 · Clavija táctica (NATO)=nato|u-?174`};

  // ==================== HUERTO Y PLANTAS ====================
  const D_PLANTA=String.raw`
    @plSun
    @plWater
    @plCycle
    @plEnv | Exterior=exterior · Interior=interior · Invernadero
    @plDiff
    @plSow
    @plTrans
    @plFrost
    @plHabit
    @plUse
    @plExotic
    Ecológico ? | ecologic|\bbio\b|organic
    Variedad | Tradicional / antigua=antigua|tradicional|heirloom · Híbrida F1=\bf1\b|hibrid
    @plHeight | 30 · 60 · 120 · 200`;
  DETAILS['Plantones;Semillas;Plantas y flores;Bonsái']={'*':D_PLANTA};
  DETAILS['Semillas']={'*':D_PLANTA+String.raw`
    Formato | Sobre=sobre|semillas de|paquete · A granel=granel|kg · Cinta=cinta · Kit de cultivo=\bkit`};
  DETAILS['Plantones']={'*':D_PLANTA+String.raw`
    Presentación | Alveolo / bandeja=alveol|bandeja · Maceta=maceta|\bm-?\d{1,2}\b|cm · Raíz desnuda=raiz desnuda · Injertado=injert
    Tamaño de maceta #cm! | 9 · 13 · 20`};
  DETAILS['Plantas y flores']={'*':D_PLANTA+String.raw`
    Segura para mascotas ? | pet friendly|mascotas|no toxica
    Maceta incluida ? | con maceta|maceta incluid
    Tamaño de maceta #cm! | 12 · 17 · 24`};
  DETAILS['Bonsái']={'*':String.raw`
    Especie | Olivo=olivo|olea · Ficus=ficus · Arce=arce|acer · Junípero=juniper|sabina · Pino=pino|pinus · Olmo=olmo|ulmus|zelkova · Carmona=carmona · Granado=granado|punica · Azalea=azalea · Syzygium=syz[iy]gium · Ligustro=ligustr · Pimentero=pimentero|zanthoxylum · Serissa=serissa · Portulacaria=portulacaria · Otra=-
    @plEnv | Exterior=exterior · Interior=interior
    Edad #años | 5 · 10 · 20 ~ (\d{1,2}) ?anos
    Material | Cerámica=ceramic · Plástico=plastic · Acero=acero|steel
    Estilo de bonsái | Formal recto (chokkan)=chokkan|formal · Informal (moyogi)=moyogi|informal · Inclinado (shakan)=shakan|inclinad · Cascada (kengai)=kengai|cascada · Azotado por el viento=fukinagashi|viento · Bosque (yose-ue)=yose|bosque · Sobre roca=roca|ishitsuki · Escoba (hokidachi)=hokidachi|escoba · Raíces expuestas=neagari|raices expuestas · Otro=-
    Tamaño del árbol | Mame (hasta 15 cm)=\bmame · Shohin (hasta 25 cm)=shohin · Kifu (hasta 40 cm)=kifu · Chuhin (hasta 60 cm)=chuhin · Dai (más de 60 cm)=\bdai\b|omono
    Altura #cm! | 15 · 25 · 40 · 60
    Hoja | Perenne=perenne · Caduca=caduc
    @plSun
    @plWater
    Herramienta | Tijera=tijera · Alicate cóncavo=concav|alicate · Alambre=alambre · Kit=\bkit`};
  // Ecosistemas en miniatura: terrarios cerrados (se riegan solos con su condensación) y kokedamas (bola de musgo).
  DETAILS['Terrarios y ecosistemas cerrados']={'*':String.raw`
    Tipo de terrario | Cerrado (ecosistema)=cerrad|hermetic|estanco|eterno|autosuficiente|ecosistema|biom · Abierto=abiert · Paludario (agua y tierra)=paludari · Musgario=musgari
    Recipiente | Botella o garrafa=botella|garrafa|damajuana · Tarro con tapa=tarro|bote · Campana=campana|cupula|cloche · Urna o cubo=\burna|\bcubo|cuadrad · Esfera=esfera|\bbola · Geométrico=geometric
    Tapa | Corcho=corcho · Cristal=tapa de (?:cristal|vidrio) · Hermética=hermetic · Sin tapa=sin tapa
    Capacidad #L! | 1 · 3 · 8 · 20
    Alto #cm! | 12 · 20 · 30 · 45
    Plantas + | Musgo=musgo|moss · Fittonia=fittonia · Helecho=helecho · Pilea=pilea · Peperomia=peperomia · Selaginella=selaginella · Ficus=ficus · Orquídea mini=orquidea · Otra=-
    Incluye + | Plantas=con plantas|plantas incluid · Sustrato=sustrato|tierra · Drenaje=drenaje|grava|arcilla · Carbón activo=carbon activ · Herramientas=herramienta|pinza · Microfauna=colembol|isopod|springtail · Luz LED=\bled\b
    Con luz ? | \bled\b|con luz
    Dificultad | Fácil=facil|principiante · Media=- · Alta=avanzad`,
    'Musgos;Plantas para terrario':String.raw`
    Especie | Musgo de cojín (Leucobryum)=leucobryum|cojin · Musgo plano (Hypnum)=hypnum|plano · Sphagnum=sphagnum|esfagno · Fittonia=fittonia · Helecho=helecho · Pilea=pilea · Peperomia=peperomia · Selaginella=selaginella · Otra=-
    Estado | Vivo=\bviv[oa] · Preservado=preservad|estabilizad · Seco=\bsec[oa]\b
    Superficie o cantidad &libre`,
    'Sustratos, drenaje y carbón activo':String.raw`
    Material | Sustrato ABG o tropical=\babg\b|tropical · Akadama=akadama · Fibra de coco=coco · Arcilla expandida=arcilla|arlita|leca · Grava volcánica=volcanic|pumita|lava · Carbón activo=carbon · Malla separadora=malla · Esfagno=sphagnum|esfagno
    Volumen #L! | 1 · 3 · 10`,
    'Microfauna (colémbolos, isópodos)':String.raw`
    Especie | Colémbolos=colembol|springtail|folsomia · Isópodos=isopod|cochinilla|porcellio|armadillidium|cubaris
    Cantidad # | 10 · 25 · 50 · 100 ~ (\d{1,4}) ?(?:uds|unidades|ejemplares)`,
    'Iluminación':String.raw`
    Potencia #W! | 5 · 10 · 20
    Temporizador ? | temporizador|timer
    Alimentación | USB=\busb · Enchufe=enchufe|220 ?v · Pilas=\bpilas`};
  DETAILS['Kokedamas']={'*':String.raw`
    Planta | Helecho=helecho · Orquídea=orquidea|phalaenopsis · Ficus=ficus · Anthurium=anthurium|anturio · Espatifilo=espatifilo|spathiphyllum · Potus=\bpotus|pothos · Suculenta o cactus=suculent|cactus|crasa · Arce=\barce|\bacer\b · Bonsái=bonsai · Olivo=olivo · Aromática=romero|lavanda|menta · Otra=-
    @plEnv | Exterior=exterior · Interior=interior
    @plSun
    @plWater
    Se coloca | Colgante=colgante|\bcolgar · Sobre plato=plato|bandeja · Con soporte=soporte|peana
    Diámetro de la bola #cm! | 8 · 12 · 18
    Musgo | Vivo=musgo vivo · Preservado=preservad|estabilizad · Fibra de coco (sin musgo)=fibra de coco
    Incluye + | Plato=con plato|plato incluid · Pulverizador=pulverizador · Guía de cuidados=guia
    Segura para mascotas ? | pet friendly|no toxica`,
    'Musgo, sustrato e hilo':String.raw`
    Material | Musgo=musgo · Akadama=akadama · Sustrato para kokedama=sustrato|ketotsuchi|keto · Hilo=\bhilo|nailon|cuerda
    Cantidad &libre`};
  DETAILS['Huerto']={'*':String.raw`
    Material | Metal=metal|acero|galvaniz · Plástico=plastic|polietileno · Madera=madera · Terracota / barro=barro|terracota · Textil=textil|fieltro
    Ecológico ? | ecologic|\bbio\b|organic`,
    'Sustratos y tierra;Abonos y fertilizantes;Compostaje':String.raw`
    Tipo | Sustrato universal=universal · Turba=turba · Fibra de coco=coco · Perlita / vermiculita=perlita|vermiculita · Humus de lombriz=humus · Compost=compost · Guano=guano · NPK=\bnpk · Hierro / quelatos=hierro|quelat
    Formato del abono | Líquido=liquid|ml\b · Granulado=granul · Pastillas / sticks=pastilla|stick · Polvo
    Volumen #L! | 5 · 20 · 50
    Peso #kg! | 1 · 5 · 20`,
    'Tratamientos y fitosanitarios':String.raw`
    Contra | Pulgón=pulgon · Araña roja=arana roja · Hongos=hongo|fungicid|oidio|mildiu · Caracoles=caracol|babosa · Malas hierbas=hierba|herbicid · Hormigas=hormiga
    Producto | Aceite de neem=neem · Jabón potásico=jabon potasic · Azufre=azufre · Cobre=cobre · Trampa=trampa
    Necesita carné ? | carne|profesional`,
    'Riego':String.raw`
    Tipo de riego | Goteo=goteo|gotero · Aspersión=asper · Manguera=manguera · Programador=programador · Depósito=deposito|bidon · Conectores=conector|racor
    Medida | 1/2"=1/2 · 3/4"=3/4 · 16 mm=\b16 ?mm · 4 mm=\b4 ?mm
    Alimentación | Pilas=pilas|9 ?v · Solar=solar · Wifi / Zigbee=wi-?fi|zigbee|bluetooth
    Zonas # | 1 · 2 · 4 ~ (\d) ?(?:zonas|vias|salidas)`,
    'Herramientas':String.raw`
    Herramienta | Azada=azada · Pala=\bpala · Rastrillo=rastrillo · Tijera de podar=tijera|podar · Sierra=sierra · Pulverizador=pulveriz|sulfat · Trasplantador=trasplant|paleta · Carretilla=carretilla
    A batería ? | bateria|18 ?v|electric`,
    'Macetas y jardineras;Mesas de cultivo;Invernaderos y túneles':String.raw`
    Forma | Redonda · Cuadrada · Rectangular / jardinera=rectang|jardinera
    Autorriego ? | autorriego|autoriego|reserva de agua
    Largo #cm! | 30 · 60 · 100 · 200`};

  // ==================== DEPORTE Y MONTAÑA ====================
  DETAILS['Baile y danza']={'*':String.raw`
    ${D_GEN}
    Suela | Partida=partida|split · Completa=completa|full
    Tacón #cm! | 3 · 5 · 7
    Material | Lona=lona|canvas · Piel=\bpiel|leather · Satén=saten|satin · Lycra=lycra`};
  const D_AGUA=String.raw`
    Impermeable ? | impermeable|waterproof|gore|gtx`;
  DETAILS['Montaña y senderismo']={'*':D_GEN+D_AGUA,
    'Mochilas de montaña':String.raw`
    ${D_GEN}
    Capacidad #L! | 15 · 30 · 45 · 65
    Compatible con hidratación ? | hidratacion|camelbak
    Funda de lluvia ? | funda de lluvia|rain ?cover|cubremochila`,
    'Botas de montaña':String.raw`
    ${D_GEN}${D_AGUA}
    Caña | Baja=baja|low · Media=\bmid\b|media · Alta=alta|high
    Suela | Vibram=vibram · Contagrip=contagrip · Otra=-`,
    'Bastones':String.raw`
    Material | Aluminio=alumin · Carbono=carbon
    Plegado | Telescópico=telescopic · Plegable (en Z)=plegable|foldable
    Unidades | Par=\bpar\b|pareja|x2 · Uno=-`,
    'Frontales':String.raw`
    Lúmenes # | 200 · 400 · 800 ~ (\d+) ?(?:lm|lumen)
    Alimentación | Recargable USB=recargable|usb · Pilas=pilas|\baaa?\b
    Luz roja ? | luz roja|red light`,
    'GPS y brújulas':String.raw`
    Tipo | GPS de mano=\bgps · Reloj=reloj|watch · Brújula=brujula|compass · Baliza=baliza|\bplb|inreach
    Mapas ? | mapa|topo`,
    'Navajas y multiherramienta':String.raw`
    Tipo | Navaja=navaja · Multiherramienta=multiherr|leatherman|multitool · Cuchillo fijo=cuchillo · Hacha=hacha
    Hoja #cm! | 6 · 8 · 11
    Acero | 420 · 440C=440 · 14C28N · D2 · S30V · Carbono=carbon`,
    'Hidratación':String.raw`
    Capacidad #L! | 0,5 · 1 · 2
    Con filtro ? | filtro|filter`};
  DETAILS['Camping y acampada']={'*':String.raw`
    Plazas # | 1 · 2 · 3 · 4 · 6 ~ (\d) ?(?:plazas|personas|p\b)
    Peso #kg! | 1 · 2 · 5 · 10`,
    'Tiendas de campaña':String.raw`
    Plazas # | 1 · 2 · 3 · 4 · 6 ~ (\d) ?(?:plazas|personas|p\b)
    Tipo de tienda | Instantánea=instantanea|2 seconds|pop-?up|easy · Hinchable=hinchable|air\b · Iglú=iglu|cupula · Túnel=tunel · De techo (coche)=techo
    Estaciones | 3 estaciones=3 estaciones · 4 estaciones=4 estaciones|invierno
    Columna de agua #mm | 1500 · 2500 · 4000 ~ (\d{4}) ?mm
    Peso #kg! | 2 · 4 · 8 · 15
    Oscura (fresh & black) ? | black|oscur|opac`,
    'Sacos de dormir':String.raw`
    Temperatura de confort #°C | -5 · 0 · 5 · 10 · 15 ~ (-?\d{1,2}) ?°
    Relleno | Plumas=pluma|down · Sintético=sintetic|fibra
    Forma | Momia=momia|mummy · Rectangular=rectang · Doble=doble`,
    'Esterillas y colchones':String.raw`
    Tipo | Autohinchable=autohinch · Hinchable=hinchable · Espuma=espuma|foam · Catre=catre|cama
    Valor R (aísla) # | 2 · 4 · 6 ~ r-?(?:value|valor)? ?(\d[.,]\d)
    Plazas # | 1 · 2`,
    'Hornillos y cocina':String.raw`
    Combustible | Cartucho rosca=rosca · Cartucho pinchable=pinch · Butano=butano · Alcohol=alcohol · Leña=lena
    Fuegos # | 1 · 2 · 3
    Encendido piezo ? | piezo`,
    'Neveras portátiles':String.raw`
    Tipo de nevera | Pasiva=pasiva|rigida|isoterm · Termoeléctrica=termoelectric · Compresor=compresor
    Capacidad #L! | 15 · 30 · 45
    Enchufe | 12 V=12 ?v · 230 V=2[23]0 ?v · Gas=trivalente|gas`,
    'Energía y baterías':String.raw`
    Capacidad #Wh! | 250 · 500 · 1000 · 2000
    Potencia #W! | 300 · 600 · 1500
    Entrada solar ? | solar`};
  DETAILS['Náutica y kayak']={'*':D_GEN,
    'Kayaks y canoas':String.raw`
    Plazas # | 1 · 2 · 3 ~ (\d) ?(?:plazas|personas)
    Construcción | Hinchable=hinchable · Rígido=rigid|polietileno · Plegable=plegable · Inflable de alta presión (drop-stitch)=drop-?stitch|alta presion
    Bañera | Autovaciable (sit on top)=sit ?on|autovaciable|top · Cerrada=cerrad|sit ?in
    Uso | Travesía=travesia|touring · Paseo=paseo|recreo · Pesca=pesca · Aguas bravas=bravas
    Eslora #m! | 3 · 3,6 · 4,5
    Carga máxima #kg! | 110 · 160 · 220`,
    'Palas y remos':String.raw`
    Material | Aluminio=alumin · Fibra=fibra · Carbono=carbon
    Desmontable | 1 pieza=- · 2 piezas=2 (partes|piezas) · 4 piezas=4 (partes|piezas)
    Longitud #cm! | 210 · 220 · 230 · 240`,
    'Chalecos salvavidas':String.raw`
    ${D_GEN}
    Flotabilidad | 50 N=\b50 ?n · 100 N=\b100 ?n · 150 N=\b150 ?n
    Autohinchable ? | autohinch|automatic`,
    'Ropa y neopreno':String.raw`
    ${D_GEN}
    Grosor #mm! | 2 · 3 · 5`,
    'Bolsas estancas':String.raw`
    Capacidad #L! | 5 · 10 · 20 · 40`,
    'Embarcaciones y motores':String.raw`
    Motor | Eléctrico=electric · Gasolina=gasolina|tiempos
    Potencia #CV! | 2,5 · 6 · 15`};
  DETAILS['Pesca']={'*':String.raw`
    Modalidad | Río=\brio|trucha · Mar=\bmar\b|surfcasting|sea · Spinning=spinning · Carpfishing=carp · Mosca=mosca|fly
    Peso máximo de lance #g! | 20 · 60 · 120`,
    'Señuelos y anzuelos':String.raw`
    Señuelo | Vinilo=vinilo|shad · Minnow / pez duro=minnow|crankbait|jerkbait · Cucharilla=cucharilla|spinner · Jig=\bjig · Popper y superficie=popper|superficie · Pulpera / egi=\begi|calamar|poter[ao] · Anzuelo suelto=anzuelo
    Peso #g! | 5 · 14 · 30 · 80
    Longitud #cm! | 5 · 9 · 14
    Acción | Flotante=flotant · Suspendida=suspend · Hundida=sinking|hundid`,
    'Cebos y engodos':String.raw`
    Cebo | Boilies=boilie · Pellets=pellet · Engodo o harina=engodo|harina · Maíz o semillas=maiz|semilla · Cebo vivo=vivo|gusan|lombriz · Aditivo=aditiv
    Peso #g! | 250 · 1000 · 2500`,
    'Carpfishing':String.raw`
    Artículo | Caña=\bcana · Carrete=carrete · Alarma=alarma · Trípode o rod pod=tripode|rod ?pod · Refugio o bedchair=bivvy|refugio|bedchair|tienda · Moqueta y sacadera=moqueta|sacadera · Montaje=montaje|bajo de linea|plomo
    Alarmas en el juego # | 1 · 2 · 3 · 4 ~ (\d) ?alarmas`,
    'Sondas y electrónica de pesca':String.raw`
    Aparato | Sonda=\bsonda · Sonda con GPS=sonda.*gps|chartplotter|plotter · Cebador (barco)=cebador
    Pantalla #" ! | 5 · 7 · 9 · 12
    Transductor incluido ? | transductor incluid|con transductor`,
    'Cañas':String.raw`
    Modalidad | Río=\brio|trucha · Surfcasting=surfcasting|playa · Spinning=spinning · Carpfishing=carp · Mosca=mosca|fly · Barco=barco|jigging
    Longitud #m! | 2 · 2,7 · 3,6 · 4,2
    Tramos | Telescópica=telescopic · Enchufable=tramos|enchuf
    Carrete incluido ? | carrete|combo|conjunto`,
    'Carretes':String.raw`
    Tipo de carrete | Frontal=spinning|frontal · Casting=casting|baitcast · Mosca=mosca · Eléctrico=electric
    Tamaño | 1000 · 2500 · 3000 · 4000 · 5000 · 8000
    Rodamientos # | 4 · 7 · 10 ~ (\d+) ?(?:rodamientos|bb)\b`,
    'Hilos y sedales':String.raw`
    Hilo | Monofilamento=mono|nylon · Trenzado=trenzad|braid|pe\b · Fluorocarbono=fluoro
    Grosor #mm! | 0,15 · 0,25 · 0,35
    Metros #m! | 150 · 300 · 1000`};
  DETAILS['Nutrición deportiva']={'*':String.raw`
    Producto | Creatina=creatin · Proteína whey=whey|suero · Proteína vegetal=vegetal|vegan · Caseína=casein · Aminoácidos / BCAA=bcaa|\beaa|glutamin · Geles=\bgel · Barritas=barrita|\bbar\b · Sales=sales|electrolit|isotonic · Preentreno=pre-?(entreno|workout) · Omega 3=omega · Vitaminas=vitamin|magnesio|multivit
    Formato | Polvo=polvo|powder · Cápsulas=capsula|comprimid|\bcaps · Líquido=liquid
    Sabor | Sin sabor=neutro|sin sabor|unflavou?red · Chocolate=chocolat · Vainilla=vainilla|vanilla · Fresa=fresa|strawberr · Limón / cítricos=limon|naranja|citric · Otro=-
    Sello Creapure ? | creapure
    Cantidad #g! | 300 · 500 · 1000 · 2000
    Sin lactosa / isolate ? | isolate|sin lactosa|iso\b
    Vegano ? | vegan`};
