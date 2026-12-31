// Comparador · 45f-detalles-deporte.js
// Detalles propios de cada deporte: running, fitness, raqueta, fútbol, equipo, nieve, piscina, mar, combate, patines, caza, equitación…
// Solo datos; se carga después del 45e y antes del 46 (formato en la cabecera de 44-detalles-aficiones.js).
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).
  // Estructura según el menú de decathlon.es (31 dic 2026). El golf sigue en el 44; la montaña se amplía aquí y el ciclismo está en el 45h.
  const DP_TALLA=D_GEN+String.raw`
    Nivel | Iniciación=iniciacion|principiante|iniciante · Intermedio=intermedi · Avanzado=avanzad|expert · Competición=competicion|\bpro\b|elite|race`;
  const DP_ROPA=String.raw`
    Prenda | Camiseta=camiseta|maillot|jersey · Pantalón corto=short|pantalon corto · Pantalón largo=pantalon(?! corto)|chandal · Mallas=\bmallas?\b|leggin|tights · Sudadera=sudadera · Cortavientos o chubasquero=cortaviento|chubasquero|impermeable · Chaqueta=chaqueta|plumas · Forro polar=polar · Sujetador deportivo=sujetador|\btop\b · Ropa térmica=termic|primera capa · Calcetines=calcetin · Gorra o gorro=gorra|gorro|visera · Guantes=guante
    Temporada | Verano=verano|transpirable|ligera · Invierno=invierno|termic|calid · Todo el año=-`;
  const DP_BALON=String.raw`
    Artículo | Balón=balon|pelota · Calzado=zapatilla|\bbotas?\b|botin · Ropa=camiseta|pantalon|equipacion|chandal · Protección=espinillera|rodillera|codera|casco|protec · Portería, canasta o red=porteria|canasta|tablero|\bred\b · Entrenamiento=cono|escalera|\bpeto|valla · Bolsa=bolsa|mochila
    Talla del balón | 3=talla 3|\bt3\b · 4=talla 4|\bt4\b · 5=talla 5|\bt5\b · 6=talla 6|\bt6\b · 7=talla 7|\bt7\b · Otra=-
    Uso | Interior=interior|indoor|sala · Exterior=exterior|outdoor|asfalto · Playa=playa|beach
    Homologado ? | homologad|\bfifa\b|\bfiba\b|\bihf\b|official|oficial`;

  // ---------- running y fitness ----------
  DETAILS['Running y atletismo']={'*':DP_TALLA,
    'Zapatillas de running;Zapatillas de trail;Zapatillas de clavos':DP_TALLA+String.raw`
    Pisada | Neutra=neutr · Pronador=pronad|estabilidad · Supinador=supinad
    Terreno | Asfalto=asfalto|road · Montaña / trail=trail|montana · Mixto=mixto · Pista (clavos)=clavos|pista|spikes
    Amortiguación | Máxima=maxima|max\b|nimbus|glycerin · Media=- · Baja / competición=competicion|racing
    Placa de carbono ? | placa de carbono|carbon plate|vaporfly|alphafly
    Drop #mm! | 0 · 4 · 8 · 10
    Peso #g! | 200 · 250 · 300
    Horma ancha ? | horma ancha|\bwide\b|\b2e\b
    Impermeable ? | gore|impermeable|gtx`,
    'Ropa de running':DP_TALLA+DP_ROPA+String.raw`
    Reflectante ? | reflect`,
    'Relojes y pulsómetros':String.raw`
    Se lleva en | Pecho=pecho|banda · Brazo=brazo|braza · Muñeca=reloj|muneca|forerunner|watch
    Conexión + | Bluetooth=bluetooth · ANT+=\bant\+
    GPS ? | \bgps|forerunner
    Autonomía #h | 10 · 20 · 40 ~ (\d{1,3}) ?h(?:oras)?\b`,
    'Mochilas, cinturones e hidratación':String.raw`
    Pieza | Chaleco o mochila=chaleco|mochila · Cinturón o riñonera=cinturon|rinonera · Botella blanda=soft ?flask|bidon|botella · Porta dorsal=dorsal
    Capacidad #L! | 2 · 5 · 10 · 20`};
  DETAILS['Fitness, cardio y musculación']={'*':DP_TALLA,
    'Pesas y mancuernas;Discos y barras':String.raw`
    Tipo | Mancuerna=mancuerna|dumbbell · Kettlebell=kettlebell|pesa rusa · Barra olímpica=barra olimpica|50 ?mm · Barra=\bbarra · Disco=disco · Lastre=lastre|tobillera|chaleco · Kit completo=\bkit
    Peso #kg! | 2 · 5 · 10 · 20 · 40
    Ajustable ? | ajustable|regulable
    Agujero | 28 mm=28 ?mm · 50 mm (olímpico)=50 ?mm|olimpic
    Material | Hierro=hierro|acero|fundicion · Goma=goma|caucho|bumper · Neopreno / vinilo=neopreno|vinilo
    Se vende por | Unidad=- · Par=\bpar\b|\bx ?2\b`,
    'Máquinas de cardio;Bancos, jaulas y multiestación':String.raw`
    Máquina | Cinta de correr=cinta de correr|treadmill · Cinta de andar=cinta de andar|walking pad · Bici estática=estatica · Bici indoor=indoor|spinning|ciclo · Elíptica=eliptic · Remo=\bremo · Stepper=step · Banco=banco · Jaula o rack=jaula|\brack · Multiestación=multiestacion|polea · Dominadas=dominada · Plataforma vibratoria=plataforma
    Plegable ? | plegable
    Resistencia | Magnética=magnetic · Aire=\baire\b · Agua=\bagua\b · Eléctrica=motor|electric
    Velocidad máxima #km/h! | 6 · 12 · 16 · 20
    Inclinación ? | inclinacion
    Peso máximo de usuario #kg! | 100 · 120 · 150
    Con app / Bluetooth ? | bluetooth|zwift|kinomap|\bapp\b
    Uso | Doméstico=domestic|\bcasa\b · Semiprofesional o profesional=profesional`,
    'Gomas, combas y accesorios':String.raw`
    Pieza | Banda elástica=banda|\bgoma · Comba=comba|cuerda de saltar · Esterilla=esterilla · Rueda abdominal=abdominal · TRX / suspensión=\btrx|suspension · Fitball=fitball|pelota de pilates · Step=\bstep · Guantes o straps=guante|strap|muneq · Cinturón=cinturon
    Resistencia | Suave=suave|ligera · Media=media · Fuerte=fuerte|dura`,
    'Ropa de fitness':DP_TALLA+DP_ROPA};
  DETAILS['Yoga, pilates y gimnasia']={'*':DP_TALLA+String.raw`
    Artículo | Esterilla=esterilla|\bmat\b · Bloque=bloque|ladrillo · Correa=correa · Pelota=pelota|fitball · Aro=\baros?\b · Cinta, mazas o cuerda=cinta|maza|cuerda · Barra, potro o colchoneta=barra|potro|colchoneta|viga · Ropa=maillot|malla|leggin|top · Reformer=reformer
    Grosor de la esterilla #mm! | 3 · 5 · 8 · 15
    Material | Goma natural=goma natural|caucho natural · Corcho=corcho · TPE=\btpe · PVC=\bpvc · NBR / espuma=\bnbr|espuma`};
  // ---------- raqueta ----------
  DETAILS['Pádel, tenis y raqueta']={'*':DP_TALLA+String.raw`
    Artículo | Pala o raqueta=\bpalas?\b|raqueta · Pelotas o volantes=pelota|volante · Calzado=zapatilla · Bolsa o paletero=paletero|raquetero|bolsa|mochila · Grip y accesorios=grip|antivibr|protector|cordaje|muneq · Ropa=camiseta|falda|pantalon|polo · Red o mesa=\bred\b|\bmesa\b`,
    'Pádel':DP_TALLA+String.raw`
    Artículo | Pala=\bpala · Pelotas=pelota · Zapatillas=zapatilla · Paletero=paletero|mochila · Grip y accesorios=grip|protector|antivibr|muneq|presurizador · Ropa=camiseta|falda|pantalon|polo
    Forma de la pala | Redonda (control)=redonda|control · Lágrima=lagrima|hibrida · Diamante (potencia)=diamante|power|potencia
    Núcleo | EVA blanda=soft · EVA media=- · EVA dura=hard · Foam=foam
    Cara | Fibra de vidrio=vidrio|glass · Carbono=carbon|\d{1,2}k
    Superficie | Lisa=lisa · Rugosa=rugos|spin|3d
    Peso #g! | 350 · 360 · 370 · 380
    Suela | Espiga=espiga|herringbone · Omni=\bomni · Mixta=mixta`,
    'Tenis;Bádminton;Squash, frontón y otras':DP_TALLA+String.raw`
    Artículo | Raqueta=raqueta · Pelotas o volantes=pelota|volante · Zapatillas=zapatilla · Raquetero=raquetero|bolsa|mochila · Cordaje=cordaje|\bcuerda · Ropa=camiseta|falda|pantalon|polo · Red=\bred\b
    Peso de la raqueta #g! | 85 · 260 · 285 · 300
    Tamaño de cabeza #cm² | 630 · 645 · 680
    Patrón de cordaje | 16×19=16 ?x ?19 · 18×20=18 ?x ?20 · Otro=-
    Grip | L0=\bl0\b · L1=\bl1\b · L2=\bl2\b · L3=\bl3\b · L4=\bl4\b
    Encordada ? | encordada|strung
    Superficie de la pista | Tierra batida=tierra|clay · Dura=dura|hard · Hierba=hierba · Indoor=indoor · Todas=all ?court`,
    'Tenis de mesa':DP_TALLA+String.raw`
    Artículo | Mesa=\bmesa(?! de)|mesa de ping · Pala=\bpala · Goma=\bgoma · Pelotas=pelota · Red=\bred\b · Funda=funda
    Uso | Interior=interior · Exterior=exterior|outdoor
    Plegable ? | plegable`};
  // ---------- balón y equipo ----------
  DETAILS['Fútbol']={'*':D_GEN+DP_BALON,
    'Botas de fútbol':DP_TALLA+String.raw`
    Suela (terreno) | FG (césped natural seco)=\bfg\b · SG (barro)=\bsg\b · AG (césped artificial)=\bag\b|artificial · MG (multiterreno)=\bmg\b|multi · TF (turf)=\btf\b|turf · IC (sala)=\bic\b|\bin\b|sala
    Material | Piel=\bpiel\b|cuero|canguro · Sintético=sintetic|knit
    Con calcetín ? | calcetin|dynamic fit|collar alto
    Sin cordones ? | sin cordones|laceless`,
    'Camisetas y equipaciones':D_GEN+String.raw`
    Equipo &libre
    Competición | Selección=seleccion|mundial · Club español=barca|barcelona|madrid|atletico|betis|sevilla|valencia|athletic · Club extranjero=- · Genérica=-
    Versión | Jugador (match)=match|jugador|authentic · Aficionado (stadium)=stadium|replica|fan · Retro=retro|vintage
    Temporada &libre
    Con nombre y dorsal ? | dorsal|con nombre`,
    'Portero':DP_TALLA+String.raw`
    Artículo | Guantes=guante · Ropa=camiseta|pantalon · Protección=rodillera|codera
    Corte de la palma | Negativo=negativ · Rollfinger=roll ?finger · Plano=flat|plano · Híbrido=hybrid|hibrido
    Con varillas ? | varilla|finger ?save|spine`,
    'Porterías':String.raw`
    Tamaño | Mini=mini · Fútbol sala (3×2)=sala|3 ?x ?2 · Fútbol 7 (6×2)=futbol 7|6 ?x ?2 · Fútbol 11 (7,32×2,44)=futbol 11|7[.,]32
    Material | PVC=\bpvc · Acero=acero · Aluminio=alumin
    Plegable ? | plegable|pop ?up`};
  DETAILS['Deportes de equipo']={'*':D_GEN+DP_BALON,
    'Baloncesto':D_GEN+DP_BALON+String.raw`
    Canasta | De pared=pared · Con pie=\bpie\b|regulable · Mini=mini
    Altura regulable ? | regulable|ajustable
    Material del balón | Cuero sintético=sintetic|composite · Goma=goma|rubber · Cuero=cuero`};
  // ---------- nieve ----------
  DETAILS['Esquí y nieve']={'*':DP_TALLA+String.raw`
    Artículo | Esquís=\besquis\b|\bskis?\b · Tabla=tabla|snowboard · Botas=\bbotas?\b · Fijaciones=fijacion · Bastones=baston · Casco=casco · Gafas=gafas|mascara · Ropa=chaqueta|pantalon|mono|guante|manopla · Protección=espalder|protec · Seguridad (ARVA, pala, sonda)=\barva|sonda|pala de nieve|avalancha · Trineo=trineo · Raquetas=raqueta · Funda o bolsa=funda|bolsa`,
    'Esquís y fijaciones':DP_TALLA+String.raw`
    Modalidad | Pista=pista|alpino · All mountain=all ?mountain · Freeride=freeride · Freestyle=freestyle|park · Travesía=travesia|touring · Fondo=fondo|nordic
    Longitud #cm! | 120 · 150 · 165 · 180
    Patín #mm | 70 · 85 · 100
    Radio #m! | 12 · 16 · 20
    Fijaciones incluidas ? | con fijacion|\+ ?fijacion`,
    'Snowboard':DP_TALLA+String.raw`
    Pieza | Tabla=tabla · Fijaciones=fijacion · Botas=\bbotas?\b
    Longitud #cm! | 140 · 152 · 160
    Perfil | Camber=camber · Rocker=rocker · Híbrido=hybrid|hibrido`,
    'Botas de esquí':DP_TALLA+String.raw`
    Flex # | 60 · 80 · 100 · 120 ~ flex ?(\d{2,3})
    Talla (mondopoint) # | 23,5 · 26,5 · 28,5 ~ mondo\w* ?(\d{2}(?:[.,]5)?)
    Modalidad | Pista=pista|alpino · Travesía=travesia|\bpin\b · Freeride=freeride · Fondo=fondo`,
    'Ropa de esquí':DP_TALLA+DP_ROPA+String.raw`
    Impermeabilidad #mm | 5000 · 10000 · 20000 ~ (\d{4,5}) ?mm`,
    'Cascos y gafas de nieve':DP_TALLA+String.raw`
    Pieza | Casco=casco · Gafas (máscara)=gafas|mascara · Casco con visera=visera
    Categoría del cristal | S1=\bs1\b|cat\w* ?1 · S2=\bs2\b|cat\w* ?2 · S3=\bs3\b|cat\w* ?3 · Fotocromática=fotocrom
    MIPS ? | \bmips
    Vale con gafas graduadas ? | \botg\b|graduad`};
  // ---------- agua ----------
  DETAILS['Natación y piscina']={'*':DP_TALLA+String.raw`
    Artículo | Bañador=banador|bikini|jammer · Gafas=gafas · Gorro=gorro · Material de entreno=aletas|palas|pull ?buoy|tabla|tubo · Chanclas o escarpines=chancla|escarpin · Toalla o albornoz=toalla|albornoz|poncho · Seguridad=manguito|flotador|chaleco|boya · Tapones o pinza=tapon|pinza
    Uso | Entrenamiento=entrenamiento · Competición=competicion|\bfina\b|world aquatics · Aguas abiertas=aguas abiertas|triatlon · Aquagym=aquagym · Ocio y bebé=bebe|ocio
    Resistente al cloro ? | cloro|chlorine
    Graduadas ? | graduad`,
    'Hinchables y piscina':String.raw`
    Artículo | Piscina=piscina · Flotador o colchoneta=flotador|colchoneta · Bomba o depuradora=bomba|depuradora · Lona=lona
    Medidas &libre`};
  const DP_NEO=String.raw`
    Neopreno | Shorty=shorty|corto · 2/2 mm=2/2 · 3/2 mm=3/2 · 4/3 mm=4/3 · 5/4 mm=5/4 · 5 mm=\b5 ?mm · 7 mm=\b7 ?mm · Lycra=lycra|licra`;
  DETAILS['Surf y deportes de agua']={'*':DP_TALLA+DP_NEO,
    'Surf;Bodyboard y skimboard':DP_TALLA+DP_NEO+String.raw`
    Artículo | Tabla=tabla · Neopreno=neopreno|traje · Invento=invento|leash · Quillas=quilla · Parafina=parafina · Funda=funda
    Tipo de tabla | Softboard=soft|espuma · Shortboard=short · Evolutiva=evolutiv · Longboard=longboard · Bodyboard=bodyboard · Skimboard=skimboard
    Volumen #L! | 30 · 50 · 80`,
    'Paddle surf':DP_TALLA+String.raw`
    Construcción | Hinchable=hinchable|inflatable · Rígida=rigid
    Longitud (pies) &libre
    Volumen #L! | 200 · 280 · 350
    Peso máximo #kg! | 80 · 120 · 150
    Kit completo ? | \bkit|completo|remo incluid`,
    'Kitesurf y landkite;Windsurf;Wing foil':DP_TALLA+String.raw`
    Artículo | Cometa=cometa · Tabla=tabla · Vela=\bvela · Arnés=arnes · Barra=\bbarra · Mástil o botavara=mastil|botavara · Wing=\bwing · Foil=\bfoil
    Superficie #m²! | 5 · 9 · 12`};
  DETAILS['Buceo, snorkel y apnea']={'*':DP_TALLA+DP_NEO+String.raw`
    Artículo | Máscara=mascara|gafas · Máscara integral=facial|integral|easybreath · Tubo=\btubo · Aletas=aleta · Regulador=regulador · Chaleco (BCD)=jacket|\bbcd\b|chaleco · Ordenador=ordenador|computador · Traje=traje|neopreno · Linterna=linterna · Cuchillo=cuchillo · Boya=\bboya
    Graduada ? | graduad`,
    'Pesca submarina':DP_TALLA+DP_NEO+String.raw`
    Artículo | Fusil=fusil · Carrete=carrete · Varilla o arpón=varilla|arpon · Aletas=aleta · Traje=traje · Boya=\bboya · Plomos y cinturón=plomo|cinturon
    Propulsión | Gomas=\bgomas? · Neumático=neumatic
    Longitud del fusil #cm! | 60 · 75 · 90 · 110`,
    'Ordenadores de buceo':String.raw`
    Integra la presión de la botella ? | transmisor|air integrat|integracion de aire
    Nitrox ? | nitrox
    Modo apnea ? | apnea|freedive
    Pantalla | Color=color|amoled · Monocromo=-
    Profundidad máxima #m! | 40 · 100 · 120`,
    'Aletas':DP_TALLA+String.raw`
    Tipo de aleta | Calzante=calzante|full ?foot · Regulable=regulable|ajustable|correa · Larga (apnea)=apnea|larga · Corta=corta`};
  DETAILS['Escalada']={'*':DP_TALLA+String.raw`
    Material de escalada | Pies de gato=pies? de gato · Arnés=arnes · Cuerda=cuerda · Mosquetón o exprés=mosqueton|expres · Casco=casco · Asegurador=asegurador|grigri|reverso · Friends o fisureros=friend|camalot|fisurero · Kit de vía ferrata=ferrata · Crash pad=crash ?pad · Magnesio=magnesio · Presa=\bpresas?\b|rocodromo|hangboard · Mochila o bolsa=mochila|bolsa
    Modalidad | Deportiva=deportiva · Boulder=boulder · Clásica=clasica|trad\b · Vía ferrata=ferrata · Rocódromo=rocodromo|indoor`,
    'Pies de gato':DP_TALLA+String.raw`
    Forma | Plana=plana|neutr · Media=media · Agresiva=agresiv|asimetric|downturn
    Cierre | Velcro=velcro · Cordones=cordon · Elástico (slipper)=slipper|elastic
    Goma | Vibram=vibram|xs grip|xs edge · Otra=-`,
    'Cuerdas y cordinos':String.raw`
    Tipo de cuerda | Simple=simple|single · Doble=doble|half · Gemela=gemel|twin · Semiestática=semi ?-?estatic · Cordino=cordino
    Diámetro #mm! | 8 · 9 · 9,8 · 10,5
    Longitud #m! | 40 · 60 · 70 · 80
    Tratamiento seco (dry) ? | \bdry\b|hidrofug`,
    'Mosquetones y expreses':String.raw`
    Cierre | Sin seguro=- · Rosca=rosca|screw · Automático=automatic|twist|triact
    Resistencia #kN! | 20 · 22 · 25
    Unidades # | 1 · 6 · 12 ~ (?:pack|set|x) ?(?:de )?(\d{1,2})`,
    'Aseguradores y poleas':String.raw`
    Tipo de asegurador | Con bloqueo asistido=grigri|asistid|click ?up · Tubo o cesta=reverso|cesta|\batc\b · Ocho=\bocho · Polea=polea · Puño o bloqueador=\bpuno|bloqueador|jumar`,
    'Vía ferrata':String.raw`
    Pieza | Kit completo=\bkit\b|\bset\b · Disipador=disipador · Arnés=arnes · Casco=casco · Guantes=guante
    Peso del usuario &libre`};
  // ---------- combate, patines, precisión ----------
  DETAILS['Boxeo y artes marciales']={'*':DP_TALLA+String.raw`
    Disciplina | Boxeo=boxeo|boxing · Kickboxing y muay thai=kick|muay|thai · MMA=\bmma\b|grappling · Judo=judo · Kárate=karate · Taekwondo=taekwondo · Jiu jitsu=jiu|\bbjj · Aikido y kendo=aikido|kendo|hakama · Esgrima=esgrima · Defensa personal=defensa personal|krav
    Artículo | Guantes=guante · Vendas=venda · Saco=\bsaco · Paos y manoplas=\bpaos?\b|manopla · Kimono=kimono|dobok|\bgi\b · Cinturón=cinturon · Casco=casco · Espinilleras=espinillera|tibial · Bucal=bucal · Coquilla=coquilla · Tatami=tatami · Arma de entreno=tonfa|\bbo\b|nunchaku|katana|bokken|florete|espada|sable
    Peso de los guantes | 8 oz=\b8 ?oz · 10 oz=\b10 ?oz · 12 oz=\b12 ?oz · 14 oz=\b14 ?oz · 16 oz=\b16 ?oz
    Material | Cuero=\bpiel\b|cuero|leather · Sintético=sintetic|\bpu\b · Algodón=algodon
    Gramaje del kimono #g | 350 · 550 · 750 ~ (\d{3}) ?(?:g|gsm)\b`};
  DETAILS['Patinaje, skate y scooter']={'*':DP_TALLA+String.raw`
    Tipo | Patines en línea=linea|inline|roller(?! ?skate) · Patines de cuatro ruedas=quad|cuatro ruedas|roller ?skate · Patines de hielo=hielo · Skate=\bskate(?!r?s)|monopatin · Longboard=longboard · Surfskate=surfskate · Scooter freestyle=freestyle|scooter · Patinete infantil=patinete
    Artículo | Completo=complet · Tabla=\btabla|deck · Ruedas=\bruedas? · Rodamientos=rodamiento|abec · Ejes=\bejes? · Protecciones=protec|rodillera · Casco=casco
    Ajustable ? | ajustable|extensible
    Ruedas #mm! | 52 · 64 · 80 · 100
    Rodamientos | ABEC 5=abec ?-?5 · ABEC 7=abec ?-?7 · ABEC 9=abec ?-?9`};
  DETAILS['Tiro, dardos y juegos de precisión']={'*':String.raw`
    Nivel | Iniciación=iniciacion|principiante · Intermedio=intermedi · Avanzado=avanzad|competicion|\bpro\b`,
    'Tiro con arco':String.raw`
    Artículo | Arco=\barco · Flechas=flecha · Diana=diana · Carcaj=carcaj · Protecciones=protector|dactilera · Ballesta=ballesta
    Tipo de arco | Recurvo=recurv · Compuesto=compuesto|compound · Tradicional=tradicional|longbow · Ballesta=ballesta
    Potencia #lb! | 20 · 30 · 45
    Mano | Diestro=diestr|right · Zurdo=zurd|left`,
    'Dardos':String.raw`
    Artículo | Dardos=\bdardos · Diana=diana · Plumas y cañas=pluma|\bcana|flight · Protector=protector
    Punta | Acero=acero|steel · Plástico=plastic|soft
    Tungsteno ? | tungst|wolfram
    Peso #g! | 16 · 20 · 24`,
    'Tiro deportivo':A_BASE.split('\n').filter(l=>/&prop|@caliber|@joules/.test(l)).join('\n'),
    'Billar':String.raw`
    Artículo | Mesa=\bmesa · Taco=\btaco · Bolas=\bbolas · Tiza y accesorios=tiza|triangulo
    Modalidad | Pool americano=pool|americano · Carambola=carambola|frances · Snooker=snooker`,
    'Tiro al plato':String.raw`
    Artículo | Platos=\bplatos?\b · Cartuchos=cartucho · Lanzaplatos=lanzaplatos|lanzador · Chaleco o bolsa=chaleco|bolsa|cinturon · Gafas y cascos=gafas|cascos|tapon · Funda=funda
    Calibre | 12=calibre 12|\b12/70 · 20=calibre 20 · 28=calibre 28 · .410=\.?410
    Unidades # | 25 · 100 · 250 ~ (\d{2,3}) ?(?:uds|unidades|platos|cartuchos)`,
    'Cornhole, tejos y mölkky':String.raw`
    Juego | Cornhole=cornhole · Tejos=\btejos? · Mölkky (bolos finlandeses)=molkky|finlandes · Otro=-
    Material | Madera=madera · Plástico=plastic`,
    'Bolos y petanca':String.raw`
    Artículo | Bolas=\bbolas · Juego completo=juego|\bset\b · Boliche=boliche
    Uso | Competición=competicion|homologad · Ocio=ocio|playa|plastic`};
  DETAILS['Equitación']={'*':DP_TALLA+String.raw`
    Para quien | Jinete=casco|pantalon|botas|polaina|guante|fusta|chaleco · Caballo=silla|cabezada|manta|estribo|cincha|sudadero|protector|cepillo
    Artículo | Silla=\bsilla · Cabezada y riendas=cabezada|rienda · Estribos=estribo · Mantas=\bmanta · Protectores=protector · Casco=casco · Botas o polainas=\bbotas?\b|polaina · Pantalón=pantalon · Chaleco o airbag=chaleco|airbag · Fusta y espuelas=fusta|espuela · Cuidado=cepillo|champu|grasa
    Disciplina | Salto=salto · Doma=doma · Completo o raid=raid|completo · Western / vaquera=western|vaquer · Paseo=paseo
    Talla del caballo | Poni=poni|pony · Cob=\bcob\b · Full=\bfull\b
    Material | Cuero=cuero|leather · Sintético=sintetic`};
  DETAILS['Caza']={'*':DP_TALLA+String.raw`
    Artículo | Ropa=chaqueta|pantalon|chaleco|camisa · Botas=\bbotas?\b · Óptica=prismatic|visor|telemetro|termic · Cartuchería y fundas=cartuchera|canana|funda · Reclamos y señuelos=reclamo|cimbel|senuelo · Cuchillo=cuchillo|navaja · Protección auditiva=auditiv|cascos|tapon · Perro=collar|localizador · Puesto y camuflaje=puesto|red de camuflaje|silla
    Modalidad | Mayor (rececho, montería)=mayor|monteria|rececho · Menor=menor|perdiz|conejo · Acuáticas=acuatica|pato
    Color de seguridad ? | naranja|alta visibilidad|fluor
    Impermeable ? | impermeable|waterproof|gore|membrana
    Silencioso ? | silencios`};
  DETAILS['Ropa y calzado deportivo']={'*':DP_TALLA+DP_ROPA,
    'Zapatillas deportivas;Zapatillas para caminar':D_GEN+String.raw`
    Uso | Caminar=caminar|walking · Gimnasio=gym|training|gimnasio · Calle=urban|lifestyle|casual · Barefoot=barefoot
    Horma ancha ? | horma ancha|\bwide\b
    Material | Piel=\bpiel\b|cuero · Malla=malla|mesh|knit · Sintético=sintetic
    Impermeable ? | impermeable|gore|gtx`};
  DETAILS['Electrónica deportiva']={'*':String.raw`
    Aparato | Reloj=reloj|watch|forerunner|fenix · Pulsómetro=pulsometro|banda · GPS de mano o bici=\bgps|edge · Auriculares=auricular · Cámara de acción=camara|gopro|insta360 · Frontal o linterna=frontal|linterna · Báscula=bascula · Batería o cargador=powerbank|bateria|solar
    GPS ? | \bgps|forerunner|fenix
    Resistente al agua | IPX7=ipx?7 · IPX8=ipx?8 · 50 m=\b50 ?m|5 ?atm · 100 m=\b100 ?m|10 ?atm
    Autonomía #h | 8 · 20 · 40 ~ (\d{1,3}) ?h(?:oras)?\b
    Deportes para los que vale + | Correr=correr|running · Bici=bici|cicl · Nadar=nadar|natacion|swim · Montaña=montana|trail · Golf=golf`};
  DETAILS['Recuperación y sujeciones']={'*':String.raw`
    Artículo | Pistola de masaje=pistola · Rodillo (foam roller)=rodillo|foam ?roller · Rodillera=rodillera · Tobillera=tobillera · Muñequera=munequera · Codera=codera · Faja lumbar=faja|lumbar · Vendaje y kinesio=kinesio|venda|\btape · Medias de compresión=compresion|media · Frío y calor=frio|calor|\bgel\b · Botas de presoterapia=presoterapia
    Zona | Rodilla=rodill · Tobillo=tobill · Muñeca=munec · Codo=\bcod · Espalda=espalda|lumbar · Hombro=hombro · Pierna=pierna|gemelo|pantorrilla
    Lado | Derecho=derech · Izquierdo=izquierd · Los dos=bilateral|ambos|reversible
    Sujeción | Ligera=ligera|leve · Media=media · Fuerte=fuerte|ligament|varilla`};
  DETAILS['Deportes']={'*':D_GEN+String.raw`
    Artículo | Equipación=equipacion|camiseta|chandal · Material=- · Protección=protec|casco · Calzado=zapatilla|\bbotas?\b · Bolsa=bolsa|mochila · Trofeo o medalla=trofeo|medalla|copa`,
    'Triatlón':DP_TALLA+DP_NEO+String.raw`
    Pieza | Tritraje=trimono|tritraje|\btri ?suit · Neopreno=neopreno · Porta dorsal=dorsal · Boya=\bboya · Zapatillas=zapatilla`};
  // ---------- se amplían las que ya había ----------
  Object.assign(DETAILS['Montaña y senderismo'],{
    'Alpinismo':DP_TALLA+String.raw`
    Material | Piolet=piolet · Crampones=crampon · Botas=\bbotas?\b · Tornillos de hielo=tornillo · Casco=casco · Arnés=arnes · Cuerda=cuerda|cordino · Tienda=tienda
    Fijación del crampón | Correas=correa|universal · Semiautomático=semi · Automático=\bautomatic
    Compatible con | Bota B1=\bb1\b · Bota B2=\bb2\b · Bota B3=\bb3\b`,
    'Ropa de montaña':DP_TALLA+DP_ROPA+String.raw`
    Capa | Primera (térmica)=primera capa|termic|merino · Segunda (forro, plumas)=polar|plumas|softshell · Tercera (impermeable)=hardshell|gore|impermeable
    Impermeabilidad #mm | 2000 · 10000 · 20000 ~ (\d{4,5}) ?mm
    Relleno | Pluma=pluma|\bcuin · Sintético=sintetic|primaloft`,
    'Vivac':String.raw`
    Material | Saco=\bsaco · Funda de vivac=funda|bivy · Colchón=colchon|esterilla · Tienda ligera=tienda|tarp · Hornillo=hornillo · Comida=comida|liofiliz
    Peso #g! | 300 · 700 · 1200`});
