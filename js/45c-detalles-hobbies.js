// Comparador · 45c-detalles-hobbies.js
// Detalles propios de los hobbies de modelismo: slot (Scalextric), maquetas, pinturas y herramientas, miniaturas y trenes.
// Solo datos; se carga después del 45b y antes del 46 (formato en la cabecera de 44-detalles-aficiones.js).
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).
  // Apartados según 1001hobbies.es y super-hobby.es; piezas y sistemas de slot según Wikipedia (31 dic 2026).

  // ==================== SLOT ====================
  const S_BASE=String.raw`
    Sistema | Scalextric / SCX=scalextric|\bscx\b|exin|tecnitoys · Superslot (Scalextric UK)=superslot|hornby · Carrera=carrera · Ninco=ninco · Slot.it / Policar=slot\.it|policar · Universal=universal|compatible con tod · Otro=-
    Escala | 1:24=1[:/]24 · 1:32=1[:/]32 · 1:43 (Compact / Go)=1[:/]43|\bcompact\b|carrera go · 1:64 (HO)=1[:/]64|1[:/]87|\bho\b
    Tecnología | Analógico=analogic · Digital=digital|advance
    Línea | Carrera Go!!!=carrera go|\bgo!* · Carrera Digital 132=digital 132 · Carrera Digital 143=digital 143 · Carrera Evolution=evolution · Scalextric Compact=compact · Scalextric Original=original · Scalextric Advance=advance · Otra=-
    Licencia | Mario Kart / Sonic=mario|sonic · Patrulla Canina=patrulla canina|paw patrol · Disney Cars=disney|\bcars\b · Fórmula 1=formula|\bf1\b|red bull|mclaren|ferrari · Sin licencia=-`;
  DETAILS['Slot (Scalextric)']={'*':S_BASE,
    'Circuitos completos':S_BASE+String.raw`
    Longitud de la pista #m! | 3 · 5 · 8
    Carriles # | 2 · 4 ~ (\d) ?(?:carriles|pistas)
    Coches incluidos # | 1 · 2 · 4 ~ (\d) ?coches
    Alimentación | Corriente=transformador|\bred\b · Pilas=\bpilas
    Cuentavueltas ? | cuentavueltas|lap counter
    Mandos inalámbricos ? | inalambric|wireless`,
    'Coches de slot':S_BASE+String.raw`
    Tipo de coche | Rally=rally|\bwrc\b · GT / resistencia=\bgt[123e]?\b|le mans|lmp|resistencia · Fórmula 1=formula|\bf1\b · Clásico=clasic|classic|vintage · Raid / todoterreno=\braid\b|dakar · Turismo / DTM=turismo|\bdtm\b|btcc|wtcc · Calle=-
    Posición del motor | En línea=en linea|inline · Transversal (sidewinder)=sidewinder|transversal · Angular (anglewinder)=anglewinder|angular
    Tracción | Trasera=- · 4x4=4x4|4wd
    Luces ? | luces|lights
    Digitalizable ? | \bdpr\b|digitalizable|digital ready|plug
    Presentación | Montado=- · Kit para montar=\bkit\b|white kit
    Estado | Nuevo=nuev[oa] · Segunda mano=usad[oa]|segunda mano · De colección=coleccion|limitad`,
    'Pistas y accesorios de pista':S_BASE+String.raw`
    Pieza | Recta=\brectas? · Curva=\bcurvas? · Cruce o cambio de carril=cruce|chicane|cambio de carril · Puente o peralte=puente|peralte|soporte · Borde o arcén=borde|arcen · Guardarraíl=guardarrail|valla · Pianos y decoración=grada|decoracion|\bbox`,
    'Mandos y fuentes':S_BASE+String.raw`
    Pieza | Mando=mando|controller|puño|puno · Fuente de alimentación=fuente|transformador
    Mando | De resistencia=resistencia|ohm · Electrónico=electronic
    Resistencia #ohm! | 25 · 45 · 60
    Inalámbrico ? | inalambric|wireless`,
    'Motores, coronas y piñones':String.raw`
    Pieza | Motor=\bmotor · Corona=corona · Piñón=pinon · Kit de transmisión=\bkit
    Caja del motor | Larga (S-can)=caja larga|s-?can|long can · Corta / slim=caja corta|slim|flat · FF=\bff\b
    Revoluciones #rpm! | 18000 · 21500 · 25000
    Dientes # | 9 · 11 · 24 · 28 ~ (\d{1,2}) ?(?:dientes|z\b|d\b)`,
    'Chasis, guías y trencillas':String.raw`
    Pieza | Chasis=chasis|chassis · Bancada o soporte motor=bancada|soporte motor · Guía=\bguias?\b · Trencillas=trencilla|braid · Ejes y cojinetes=\bejes?\b|cojinete · Suspensión=suspension|muelle · Cables=\bcable`,
    'Neumáticos y llantas':String.raw`
    Pieza | Neumáticos=neumatic|goma|tyre · Llantas=llanta|wheel · Conjunto=conjunto|montad
    Compuesto | Goma=goma|rubber · Silicona=silicon · Espuma=espuma|foam · Uretano=uretano
    Medida | 17"=- · 18"=- · 19"=- · 20"=-`};

  // ==================== MAQUETAS ====================
  const Q_BASE=String.raw`
    Escala | 1:6=1[:/]6\b · 1:12=1[:/]12\b · 1:16=1[:/]16 · 1:20=1[:/]20\b · 1:24=1[:/]24 · 1:32=1[:/]32 · 1:35=1[:/]35\b · 1:43=1[:/]43 · 1:48=1[:/]48 · 1:72=1[:/]72\b · 1:87 (H0)=1[:/]87|\bh0\b · 1:100=1[:/]100 · 1:144=1[:/]144 · 1:200=1[:/]200 · 1:350=1[:/]350 · 1:700=1[:/]700
    Material | Plástico=plastic|poliestireno · Madera=madera|wood · Metal=metal|laton · Cartón / papel=carton|papel|paper · Resina=resin
    Se monta | Para montar y pintar=montar y pintar|para pintar · Con pegamento=pegar|glue · Sin pegamento (a presión)=sin pegamento|snap|easy ?click|a presion · Ya montada=montada|built
    Nivel | Principiante=principiante|starter|easy|nivel [12]\b · Medio=nivel 3\b · Experto=experto|nivel [45]\b
    Piezas # | 50 · 150 · 300 · 600 ~ (\d{2,4}) ?(?:piezas|pcs)
    Edad desde #años | 8 · 10 · 14 ~ (?<!\d)(\d{1,2})(?= ?\+| anos)
    Medidas montada #mm | 100 · 200 · 400 · 700 ~ (\d{3,4}) ?mm
    Pinturas y pegamento incluidos ? | con pinturas|model set|gift ?set|starter ?set|incluye pintura
    Marca de la maqueta | Tamiya=tamiya · Revell=revell · Airfix=airfix · Italeri=italeri · Trumpeter / Hobby Boss=trumpeter|hobby ?boss · Academy=academy · Hasegawa=hasegawa · Eduard=eduard · Heller=heller · Zvezda=zvezda · Bandai=bandai · Otra=-`;
  const Q_EPOCA=String.raw`
    Época | Primera Guerra Mundial=\bwwi\b|primera guerra · Segunda Guerra Mundial=\bwwii\b|segunda guerra|spitfire|tiger|sherman|messerschmitt|\bbf ?-?109|mustang|panther · Guerra Fría=guerra fria|\bt-?55|phantom|\bmig-? ?\d · Moderno=modern|leopard 2|abrams|f-?(?:16|18|22|35)|eurofighter · Histórico anterior=napoleon|medieval|roman|galeon`;
  DETAILS['Maquetas']={'*':Q_BASE,
    'Aviones;Tanques y vehículos militares;Barcos y submarinos;Helicópteros':Q_BASE+Q_EPOCA+String.raw`
    Fotograbados incluidos ? | fotograbad|photo-?etch|profipack`,
    'Figuras y soldados':Q_BASE+Q_EPOCA+String.raw`
    Postura | De pie=- · A caballo=caballo · Busto=busto|bust · Dotación de vehículo=dotacion|crew|tripulacion`,
    'Gunpla y mechas':String.raw`
    Grado | HG (1/144)=\bhg|high grade · RG (1/144)=\brg\b|real grade · MG (1/100)=\bmg\b|master grade · PG (1/60)=\bpg\b|perfect grade · SD=\bsd\b|super deformed · Full Mechanics / RE=full mechanics|re/100 · Otro=-
    Serie | Gundam=gundam|gunpla · Evangelion=evangelion · Mazinger=mazinger|grendizer · Otra=-
    Peana incluida ? | peana|action base`,
    'Maquetas de madera;Book nook, casas y edificios':Q_BASE+String.raw`
    Con luz ? | \bled\b|con luz|iluminad
    Mecánica (se mueve) ? | mecanic|engranaj|ugears|rokr`,
    'Calcas, fotograbados y mejoras':String.raw`
    Pieza | Calcas=\bcalca|calcoman|decal · Fotograbado=fotograbad|photo-?etch · Resina=resin · Cañón metálico=canon metal|barrel · Máscaras de pintar=mascara|mask · Orugas=oruga|track
    Escala | 1:24=1[:/]24 · 1:32=1[:/]32 · 1:35=1[:/]35\b · 1:48=1[:/]48 · 1:72=1[:/]72\b · 1:144=1[:/]144 · 1:350=1[:/]350`,
    'Dioramas y vegetación':String.raw`
    Pieza | Vegetación=vegetacion|arbol|hierba|cesped · Terreno y texturas=terreno|textura|arena|barro · Agua y nieve=agua|nieve · Edificios y ruinas=edificio|ruina · Base o peana=\bbase\b|peana`};
  DETAILS['Pinturas y herramientas de modelismo']={'*':String.raw`
    Producto | Pintura=pintura|acrilic|esmalte|laca · Imprimación=imprimacion|primer · Barniz=barniz|varnish · Lavado / pigmento=lavado|\bwash|pigment|weather · Pegamento=pegamento|cemento|cement|cianoacril · Masilla=masilla|putty · Rotulador=rotulador|marker|marcador · Aerógrafo=aerograf|airbrush · Compresor=compresor · Pinceles=pincel|brush · Herramienta de corte=alicate|cortador|cuchilla|cutter|tabla de corte · Lijas=\blija · Lupa o soporte=lupa|soporte`,
    'Pinturas acrílicas;Esmaltes y lacas;Sprays e imprimaciones;Barnices':String.raw`
    Marca | Vallejo=vallejo · Tamiya=tamiya · AK Interactive=\bak\b · Ammo by Mig=ammo|\bmig\b · Mr. Hobby / Gunze=mr\.? ?hobby|gunze · Humbrol=humbrol · Revell=revell · Citadel=citadel · Army Painter=army painter · Otra=-
    Acabado | Mate=\bmat[et]?\b · Satinado=satinad · Brillo=brillo|gloss · Metalizado=metaliz|metallic
    Base | Agua=al agua|water|acrilic · Alcohol / laca=laca|lacquer · Esmalte=esmalte|enamel
    Contenido #ml! | 10 · 17 · 60 · 400
    Unidades del set # | 1 · 6 · 12 · 24 ~ (?:set|pack)(?: de)? (\d{1,3})`,
    'Aerógrafos y compresores':String.raw`
    Aparato | Aerógrafo=aerograf|airbrush · Compresor=compresor · Conjunto=\bkit|conjunto|\bset\b
    Boquilla #mm! | 0,2 · 0,3 · 0,5
    Acción | Doble acción=doble accion|dual action · Simple=accion simple|single action
    Alimentación | Gravedad=gravedad · Succión=succion · Lateral=lateral
    Calderín ? | calderin|tanque`,
    'Pinceles':String.raw`
    Pelo | Marta (natural)=marta|kolinsky|sable · Sintético=sintetic
    Tamaño | 10/0 a 3/0=[35]/0|10/0 · 2/0 a 1=2/0 · 2 a 4=- · Más de 4=- · Juego=\bset\b|juego`,
    'Pegamentos y masillas':String.raw`
    Tipo | Cemento para plástico=cemento|cement|poly · Cianoacrilato=cianoacril|instant|super ?glue · Cola blanca=cola blanca|\bpva\b · Epoxi=epox · Masilla=masilla|putty
    Densidad | Extrafino=extra ?(?:thin|fino) · Normal=- · Gel=\bgel\b`};
  DETAILS['Miniaturas a escala']={'*':String.raw`
    Escala | 1:12=1[:/]12\b · 1:18=1[:/]18 · 1:24=1[:/]24 · 1:32=1[:/]32 · 1:43=1[:/]43 · 1:50=1[:/]50 · 1:64=1[:/]64 · 1:72=1[:/]72\b · 1:200=1[:/]200
    Material | Metal (die-cast)=metal|die-?cast|zamak · Resina=resin · Plástico=plastic · Madera=madera
    Marca del fabricante | Burago=burago · Maisto=maisto · Solido=solido · Minichamps=minichamps · Spark=\bspark · Norev=norev · Autoart=autoart · Hot Wheels=hot ?wheels · Otra=-
    Se abre (puertas, capó) ? | se abre|puertas|opening
    Edición limitada ? | limitad|limited
    Vitrina o urna incluida ? | urna|vitrina`};
  DETAILS['Trenes y maquetas ferroviarias']={'*':String.raw`
    Escala | H0=\bh0\b|\bho\b|1[:/]87 · N=escala n|1[:/]160 · TT=\btt\b|1[:/]120 · Z=escala z|1[:/]220 · 0=1[:/]4[358] · G=escala g|1[:/]22
    Corriente | Continua (2 raíles)=continua|\bdc\b · Alterna (Märklin)=alterna|marklin
    Digital ? | digital|\bdcc
    Sonido ? | sonido|sound
    Época | I=- · II=- · III=epoca iii\b · IV=epoca iv · V=epoca v\b · VI=epoca vi`,
    'Locomotoras':String.raw`
    Tracción | Vapor=vapor|steam · Diésel=diesel · Eléctrica=electric · Automotor / AVE=automotor|\bave\b|\btalgo`,
    'Vagones':String.raw`
    Tipo | Viajeros=viajero|coche de · Mercancías=mercancia|cisterna|tolva · Juego=\bset\b|juego`,
    'Vías y desvíos':String.raw`
    Pieza | Recta=recta · Curva=curva · Desvío=desvio · Cruce=cruce · Juego de vías=\bset\b|juego`};
