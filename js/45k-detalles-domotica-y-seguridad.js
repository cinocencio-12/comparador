// Comparador · 45k-detalles-domotica-y-seguridad.js
// Detalles propios de domótica (primero la tecnología, luego el tipo de aparato), seguridad, redes, componentes electrónicos y medida.
// Solo datos; se carga después del 45j y antes del 46 (formato en la cabecera de 44-detalles-aficiones.js).
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).
  // Tipos y filtros según domadoo.fr, smartify.pt y todoelectronica.com (vistos el 31 dic 2026), sin secciones de marcas: la marca es un filtro.

  // ==================== DOMÓTICA ====================
  const H_TEC=String.raw`
    Tecnología + &tec | Zigbee · Z-Wave · Matter · Thread · Wifi · LoRaWAN · Bluetooth · 433 MHz · 868 MHz · EnOcean · io-homecontrol / RTS · KNX · DALI · Modbus · BACnet · Ethernet / PoE`;
  const H_COMPAT=String.raw`
    Compatible con + | Home Assistant=home ?assistant|\bhass\b · Alexa=alexa|amazon echo · Google Home=google (?:home|assistant|nest)|asistente de google · Apple Home (HomeKit)=homekit|apple home|\bsiri · Tuya / Smart Life=\btuya|smart ?life · SmartThings=smartthings · Homey=\bhomey · Jeedom=jeedom · Zigbee2MQTT=zigbee2mqtt|\bz2m\b · ZHA=\bzha\b · ESPHome=esphome · Tasmota=tasmota · MQTT=\bmqtt\b · eWeLink (Sonoff)=ewelink · Philips Hue=\bhue\b · IKEA Home smart=ikea|dirigera|tradfri · Aqara Home=aqara home · Matter=\bmatter\b · IFTTT=ifttt`;
  const H_BASE=H_TEC+H_COMPAT+String.raw`
    Tipo de aparato &htipo
    Funciona sin nube (local) ? | \blocal\b|sin nube|esphome|tasmota|\bzha\b|zigbee2mqtt
    Necesita pasarela | Sí=requiere (?:hub|pasarela|gateway)|necesita (?:hub|pasarela) · No=sin (?:hub|pasarela)
    Alimentación | Pilas=\bpilas?\b|cr2\d{3}|cr123|\baaa?\b · Red 230 V=2[23]0 ?v · Baja tensión (12/24 V)=\b(?:12|24) ?v\b · USB=\busb · PoE=\bpoe · Batería recargable / solar=solar|recargable · Bus=\bbus\b`;
  const H_CARGA=String.raw`
    Canales # | 1 · 2 · 3 · 4 ~ (\d) ?(?:canal(?:es)?|ch\b|gang|vias|botones|teclas|modulos?)
    Corriente máxima #A! | 6 · 10 · 16 · 20
    Mide el consumo ? | medidor|consumo|\bpm\b|power monitor`;
  DETAILS['Domótica Zigbee;Domótica Z-Wave;Domótica Matter y Thread;Domótica wifi;Domótica LoRaWAN;Domótica Bluetooth, RF y EnOcean;Domótica cableada (KNX, DALI, Modbus…)']={'*':H_BASE,
    'Contactos de puerta y ventana':H_BASE+String.raw`
    Montaje | Superficie=superficie|adhesiv · Empotrado (oculto)=empotr|oculto|recessed · Exterior=exterior|ip6\d · Garaje o portón=garaje|porton
    Detecta también + | Vibración=vibra · Temperatura=temperatura · Luz=\bluz|\blux · Manipulación (tamper)=tamper|manipul · Inclinación=inclina|\btilt
    Entrada para contacto externo ? | contacto externo|contacto seco|dry contact|borne`,
    'Movimiento y presencia':H_BASE+String.raw`
    Detección | PIR (movimiento)=\bpir\b|movimiento|motion · Radar mmWave (presencia)=mm ?wave|radar|presencia|presence|\bfp[12]e?\b · Doble (PIR + radar)=pir.*(?:radar|mm ?wave)|dual
    Alcance #m! | 5 · 8 · 12
    Mide luz ? | \blux|luminos
    Zonas o conteo de personas ? | zonas|conteo
    Exterior ? | exterior|ip6\d`,
    'Temperatura y humedad':H_BASE+String.raw`
    Pantalla | Sin pantalla=sin pantalla · LCD=\blcd|pantalla|display · Tinta electrónica=e-?ink|tinta
    Sonda externa ? | sonda|probe
    Uso especial | Nevera o congelador=nevera|congelador|frigorif · Piscina=piscina|pool · Exterior=exterior|ip6\d · Sauna=sauna · Interior=-`,
    'Calidad del aire y gases':H_BASE+String.raw`
    Mide + | CO₂=\bco2\b · CO=monoxido|\bco\b · Partículas (PM2,5)=\bpm ?(?:2[.,]5|10|1)\b|particula · COV=\bt?vocs?\b|\bcov\b · Gas (metano, butano)=metano|butano|gas natural|\bglp\b · Radón=radon · Ruido=ruido`,
    'Agua e inundación':H_BASE+String.raw`
    Formato | De suelo=suelo|puck|disco · Con cable sonda=cable|sonda
    Sirena incorporada ? | sirena|alarma sonora`,
    'Humo y fuego':H_BASE+String.raw`
    Certificado EN 14604 ? | 14604
    Batería de 10 años ? | 10 ?a[nñ]os
    Sirve de sirena ? | sirena`,
    'Suelo, lluvia y viento':H_BASE+String.raw`
    Mide + | Humedad del suelo=humedad (?:del|de) suelo|soil · Temperatura del suelo=temperatura (?:del|de) suelo · Lluvia=lluvia|rain · Viento=viento|wind|anemomet · Conductividad=conductividad|\bec\b · pH=\bph\b · Radiación UV=\buv\b`,
    'Vibración, nivel, luz y otros sensores':H_BASE+String.raw`
    Mide + | Vibración=vibra · Nivel de líquido=nivel|tanque|deposito · Distancia=distancia|ultrason · Luz=\bluz\b|\blux · Presión=presion · Caída=caida · Peso=\bpeso · Ocupación de cama o silla=cama|silla · Entrada de impulsos=impulso|pulse`,
    'Interruptores de pared':H_BASE+H_CARGA+String.raw`
    Necesita neutro | Con y sin neutro=con (?:y|o) sin neutro|con o sin neutral · Sí=con neutro|requiere neutro|\bl ?\+ ?n\b · No=sin neutro|no neutral
    Caja | Europea redonda (60 mm)=redonda|60 ?mm|\beu\b · Tipo 80 / 86=\b8[06]\b · Americana (120)=\bus\b|\b120\b
    Pulsación | Táctil=tactil|touch · Mecánica=mecanic|pulsador|push`,
    'Enchufes y regletas':H_BASE+H_CARGA+String.raw`
    Formato | Enchufe intermedio=- · Empotrable=empotr · Regleta=regleta|power strip · Exterior=exterior|ip[456]\d
    Tipo de enchufe | Schuko (F)=schuko|tipo f\b|\beu\b · Francés (E)=tipo e\b|\bfr\b · Reino Unido (G)=\buk\b|tipo g\b`,
    'Relés y micromódulos':H_BASE+H_CARGA+String.raw`
    Contacto seco ? | contacto seco|libre de potencial|dry contact
    Necesita neutro | Con y sin neutro=con (?:y|o) sin neutro|con o sin neutral · Sí=con neutro|\bl ?\+ ?n\b · No=sin neutro
    Montaje | Caja de mecanismo=caja|mini|micro|empotr · Carril DIN=\bdin\b|carril
    Entradas para sensores ? | entradas|\bi4\b|add-?on`,
    'Reguladores (dimmers)':H_BASE+H_CARGA+String.raw`
    Regula | 230 V (corte de fase)=triac|corte de fase|trailing|leading · 0-10 V=0-?10 ?v|1-?10 ?v · DALI=\bdali · Tira de 12/24 V=12|24
    Potencia máxima #W! | 100 · 150 · 200 · 400`,
    'Persianas y motores':H_BASE+String.raw`
    Artículo | Módulo de persiana=modulo|\brele|shutter|2pm · Interruptor de persiana=interruptor · Motor tubular=motor tubular|tubular · Motor de cortina o estor=cortina|estor|curtain|blind · Puerta de garaje=garaje
    Guarda la posición (%) ? | posicion|calibra|%
    Fuerza del motor #Nm! | 6 · 10 · 20 · 30`,
    'Contadores de luz, agua y gas':H_BASE+String.raw`
    Mide | Electricidad=electric|energia|\bluz\b|\bem\b|3em|consumo|power meter · Agua=\bagua|water · Gas=\bgas\b · Calor=\bcalor\b
    Fases | Monofásico=monofasic|single|1 ?fase · Trifásico=trifasic|3em|three|3 ?fases
    Instalación | Pinza=pinza|clamp|\bct\b · Carril DIN=\bdin\b|carril · Lector de pulsos=pulso|impulso|lector
    Corriente máxima #A! | 50 · 80 · 120 · 400
    Mide lo que viertes (solar) ? | bidirec|vertido|excedente|solar`,
    'Bombillas':H_BASE+String.raw`
    Casquillo | E27=\be27 · E14=\be14 · GU10=\bgu10 · GU5.3=gu5 · G9=\bg9\b · B22=\bb22 · Panel o plafón=panel|plafon|downlight
    Color | RGB + blancos (RGBCCT)=rgb ?\+? ?(?:cct|ww|cw) · RGB=\brgb · Blanco regulable (CCT)=\bcct\b|tunable|calida a fria · Blanco fijo=-
    Lúmenes # | 470 · 806 · 1100 ~ (\d{3,4}) ?(?:lm|lumen)`,
    'Tiras LED y controladores':H_BASE+String.raw`
    Artículo | Tira=\btira|strip · Controlador=controlador|controller
    Voltaje | 5 V=\b5 ?v · 12 V=\b12 ?v · 24 V=\b24 ?v · COB 24 V=\bcob\b
    Color | RGBCCT=rgb ?\+? ?cct · RGBW=rgbw · RGB=\brgb · CCT=\bcct\b · Un color=-
    Direccionable (WLED) ? | wled|ws28|sk68|direccionable|addressable
    Longitud #m! | 2 · 5 · 10`,
    'Termostatos y cabezales':H_BASE+String.raw`
    Para | Radiador (cabezal)=cabezal|\btrv\b|radiador|valvula · Caldera=caldera|contacto seco · Suelo radiante de agua=suelo.*agua · Suelo radiante eléctrico=suelo.*electric|16 ?a · Fancoil=fan ?coil
    Rosca | M30×1,5=m30 · RA (Danfoss)=\bra\b|danfoss · Otra=-
    Con pantalla ? | pantalla|display|\blcd`,
    'Climatización e hilo piloto':H_BASE+String.raw`
    Controla | Aire acondicionado (split)=split|aire acondicionado|infrarroj · Conductos por zonas=zona|conducto|airzone · Hilo piloto (radiador eléctrico)=hilo piloto|fil pilote · VRF / VRV=\bvr[fv]\b · Ventilación (VMC)=\bvmc\b|ventilacion`,
    'Cerraduras y acceso':H_BASE+String.raw`
    Abre con + | Huella=huella|finger · Código=codigo|teclado|keypad · App=\bapp\b · Tarjeta=tarjeta|nfc|rfid · Llave=\bllave\b · Cara=facial
    Instalación | Sobre el bombín actual=sobre (?:el )?bombin|retrofit|nuki|sin cambiar · Cambia el bombín=cambia.*bombin|cilindro · Cerradura completa=completa|manilla`,
    'Mandos, botones y teclados':H_BASE+String.raw`
    Botones # | 1 · 2 · 4 · 6 ~ (\d{1,2}) ?(?:botones|teclas|canales|gang)
    Formato | Botón=\bboton|button · Rueda o dial=rueda|dial|knob|giratori · Cubo=\bcubo|cube · Teclado=teclado|keypad · Mando=\bmando|remote`,
    'Mandos infrarrojos':H_BASE+String.raw`
    También radio (RF) ? | \brf\b|433
    Con sensor de temperatura ? | temperatura`,
    'Sirenas':H_BASE+String.raw`
    Dónde | Interior=interior · Exterior=exterior|ip[456]\d
    Volumen #dB! | 85 · 95 · 105
    Con luz ? | \bluz|estrob|flash`,
    'Electroválvulas y riego':H_BASE+String.raw`
    Artículo | Motor sobre llave de paso=motor|actuador|llave de paso · Válvula completa=valvula · Programador de grifo=programador|grifo|riego · Controlador de riego por zonas=zonas|aspersor
    Medida | 1/2"=1/2|dn15 · 3/4"=3/4|dn20 · 1"=\b1"|dn25
    Mide el caudal ? | caudal|flujo|flow`,
    'Pasarelas y coordinadores':H_BASE+String.raw`
    Se conecta por + | USB=\busb|dongle · Ethernet=ethernet|\blan\b|rj45 · PoE=\bpoe · Wifi=wi-?fi · 4G=\b4g|\blte
    Chip | EFR32 (Silicon Labs)=efr32|\bmg2[14] · CC2652 / CC1352=cc[12]\d52 · nRF52=nrf52 · SX1302 / SX1303=sx130 · Otro=-
    Canales LoRaWAN # | 8 · 16 ~ (\d{1,2}) ?(?:canales|channels)`};
  DETAILS['Centralitas y servidores domóticos']={'*':String.raw`
    Artículo | Centralita=centralita|\bhub\b|homey|jeedom|green|yellow · Mini PC=mini ?pc|\bnuc\b|\bn100|\bn150 · Dongle USB=dongle|\bzb ?dongle|skyconnect|zbt · Pasarela=pasarela|gateway|bridge · Pantalla o panel=pantalla|panel|tablet · Caja o fuente=\bcaja|fuente|carcasa`+H_TEC+H_COMPAT+String.raw`
    Sin cuota ni nube ? | sin cuota|\blocal\b
    Memoria RAM #GB | 2 · 4 · 8 · 16 ~ (\d{1,2}) ?gb (?:ram|ddr|lpddr)
    Disco #GB | 32 · 128 · 512 ~ (\d{2,4}) ?gb (?:ssd|emmc|nvme)
    Pantalla #" ! | 4 · 7 · 10`};
  DETAILS['Altavoces y pantallas inteligentes']={'*':String.raw`
    Asistente + | Alexa=alexa|\becho\b · Google=google|\bnest\b · Siri=homepod|siri · Home Assistant Voice=home assistant voice
    Pantalla ? | pantalla|\bshow\b|\bhub\b
    Hace de centralita + | Zigbee=zigbee · Thread=thread · Matter=matter
    A batería ? | bateria|portatil`+H_COMPAT};

  // ==================== SEGURIDAD ====================
  const S_CON=String.raw`
    Conexión + | Wifi=wi-?fi · PoE=\bpoe · Ethernet=ethernet|\bip\b · 4G=\b4g|\blte|\bsim\b · Zigbee=zigbee · Z-Wave=z-?wave · 868 MHz=\b868 · 433 MHz=\b433 · LoRaWAN=lorawan · Cableada=cablead|2 hilos · Matter=matter`+H_COMPAT;
  DETAILS['Videovigilancia']={'*':S_CON+String.raw`
    Sin cuota mensual ? | sin cuota|sin suscripcion
    Resolución | Full HD (2 MP)=1080|2 ?mp · 4–5 MP (2K)=\b2k|[345] ?mp · 4K (8 MP)=\b4k|8 ?mp · 12 MP=12 ?mp
    Dónde | Interior=interior|indoor · Exterior=exterior|outdoor|ip6\d
    Forma | Bala=bullet|\bbala · Domo=\bdomo|dome|torreta|turret · PTZ=\bptz|motorizad|360 · Cubo=\bcubo|cube · Ojo de pez=ojo de pez|fisheye · Doble lente=doble lente|dual
    Visión nocturna | Infrarroja=infrarroj|\bir\b · En color=color ?vu|full ?color|nocturna (?:en|a) color · No=-
    Alimentación | PoE=\bpoe · Batería=bateria · Solar=solar · Corriente=-
    Guarda en + | Tarjeta SD=\bsd\b · Grabador (NVR)=\bnvr|grabador · Nube=\bnube|cloud
    RTSP / ONVIF ? | rtsp|onvif
    Detecta personas y coches (IA) ? | personas|vehiculo|acusense|\bia\b|\bai\b
    Audio bidireccional ? | bidireccional|audio`,
    'Grabadores (NVR y DVR)':String.raw`
    Tipo de grabador | NVR (IP)=\bnvr · DVR / XVR (coaxial)=\bdvr|\bxvr|coaxial
    Canales # | 4 · 8 · 16 · 32 ~ (\d{1,2}) ?(?:canales|ch\b)
    Puertos PoE # | 4 · 8 · 16 ~ (\d{1,2}) ?(?:puertos )?poe
    Disco incluido #TB! | 1 · 2 · 4 · 8`,
    'Kits de cámaras':S_CON+String.raw`
    Cámaras # | 2 · 4 · 8 · 16 ~ (\d{1,2}) ?camaras
    Resolución | Full HD (2 MP)=1080|2 ?mp · 4–5 MP (2K)=\b2k|[345] ?mp · 4K (8 MP)=\b4k|8 ?mp
    Disco incluido ? | disco|\btb\b`};
  DETAILS['Alarmas']={'*':S_CON+String.raw`
    Aparato | Kit completo=\bkit|\bpack · Central=central|\bhub\b|panel · Contacto magnético=contacto|magnetic|apertura · Detector de movimiento=movimiento|\bpir\b|volumetric · Barrera=barrera · Rotura de cristal=rotura · Sirena=sirena · Teclado o mando=teclado|mando|llavero · Repetidor=repetidor
    Sin cuota mensual ? | sin cuota
    Grado de seguridad | Grado 2=grado 2 · Grado 3=grado 3 · Sin grado=-
    Inmune a mascotas ? | mascota|\bpet\b
    Con cámara o foto ? | camara|foto
    Dónde | Interior=interior · Exterior=exterior|ip[456]\d`};
  DETAILS['Detección de incendios y gas']={'*':S_CON+String.raw`
    Detecta + | Humo=\bhumo|smoke · Calor=\bcalor|heat · CO=monoxido|\bco\b · Gas=\bgas\b|metano|butano
    Norma | EN 14604 (humo)=14604 · EN 50291 (CO)=50291 · EN 50194 (gas)=50194 · EN 54 (central)=en ?54 · Otra=-
    Batería de 10 años ? | 10 ?a[nñ]os
    Interconectables ? | interconect`};
  DETAILS['Videoporteros y timbres']={'*':S_CON+String.raw`
    Instalación | 2 hilos=2 hilos|dos hilos · IP / PoE=\bpoe|\bip\b · Batería=bateria · Usa el timbre que hay=timbre existente|8-?24 ?v
    Pantalla interior ? | monitor|pantalla
    Resolución | Full HD=1080|2 ?mp · 2K=\b2k|3 ?mp|4 ?mp · 4K=\b4k
    Abre la puerta ? | abrepuerta|abre la puerta|\brele
    Sin cuota mensual ? | sin cuota
    Viviendas # | 1 · 2 · 4 ~ (\d) ?viviendas`};
  DETAILS['Cerraduras y control de acceso']={'*':S_CON+String.raw`
    Abre con + | Huella=huella|finger · Código=codigo|teclado|keypad · App=\bapp\b|bluetooth · Tarjeta=tarjeta|nfc|rfid|mifare · Llave=\bllave · Mando=\bmando · Cara=facial`,
    'Bombines y cilindros;Cerraduras mecánicas':String.raw`
    Medida del bombín | 30×30=30 ?x ?30 · 30×40=30 ?x ?40 · 35×35=35 ?x ?35 · 40×40=40 ?x ?40 · Otra=-
    Seguridad + | Antibumping=antibumping · Antirrotura=antirrotura|antisnap · Antitaladro=antitaladro · Doble embrague=doble embrague
    Grado | Grado 6=grado 6 · Otro=-
    Llaves # | 3 · 5 ~ (\d) ?llaves`,
    'Cerraduras inteligentes':S_CON+String.raw`
    Abre con + | Huella=huella|finger · Código=codigo|teclado|keypad · App=\bapp\b|bluetooth · Tarjeta=tarjeta|nfc|rfid · Llave=\bllave · Cara=facial
    Instalación | Sobre el bombín actual=sobre (?:el )?bombin|nuki|sin cambiar · Cambia el bombín=cilindro|cambia · Cerradura completa=completa|manilla`,
    'Tarjetas y llaveros;Lectores y teclados':String.raw`
    Frecuencia | 125 kHz (EM)=125 ?khz|\bem\b · 13,56 MHz (Mifare)=13[.,]56|mifare|desfire · Las dos=dual
    Unidades # | 5 · 10 · 50 · 100 ~ (\d{1,3}) ?(?:uds|unidades|tarjetas|llaveros)
    Exterior ? | exterior|ip6\d`,
    'Mandos de garaje y receptores':String.raw`
    Frecuencia | 433 MHz=433 · 868 MHz=868 · Multifrecuencia=multifrecuencia
    Código | Fijo=codigo fijo|\bfijo · Evolutivo (rolling)=evolutiv|rolling
    Canales # | 2 · 4 ~ (\d) ?(?:canales|botones)`};
  DETAILS['Localizadores GPS']={'*':String.raw`
    Para | Coche=coche|\bobd · Moto o bici=moto|\bbici · Personas=persona|mayores|nino · Objetos=objeto|llaves|\btag\b|airtag · Flotas=flota
    Red | 4G=\b4g|\blte · 2G=\b2g|\bgsm · Bluetooth (red Buscar)=airtag|smarttag|find ?my|buscar|bluetooth · LoRaWAN=lorawan
    Sin cuota ? | sin cuota
    Autonomía #días | 7 · 30 · 90 · 365 ~ (\d{1,3}) ?dias
    Resistente al agua ? | ip6[5-8]|agua`};
  DETAILS['Cajas fuertes']={'*':String.raw`
    Apertura | Electrónica=electronic|digital · Llave=llave · Huella=huella
    Volumen #L! | 10 · 25 · 60
    Colocación | Anclaje a pared o suelo=anclaj · Empotrable=empotr · Mueble=-
    Grado (EN 1143-1) | Grado I=grado i\b|grado 1\b · Grado III=grado iii|grado 3 · Sin grado=-
    Ignífuga ? | ignifug
    Armero homologado ? | armero|armas`};

  // ==================== REDES, COMPONENTES Y MEDIDA ====================
  DETAILS['Redes y wifi']={'*':String.raw`
    Wifi | Wifi 5=wi-?fi ?5|\bac\d{3,4} · Wifi 6=wi-?fi ?6(?!e)|\bax\d{3,4} · Wifi 6E=6e · Wifi 7=wi-?fi ?7|\bbe\d{3,5}
    Puertos # | 1 · 5 · 8 · 16 · 24 · 48 ~ (\d{1,2}) ?puertos
    Velocidad de los puertos | 100 Mb=10/100\b(?!/) · 1 Gb=gigabit|\b1 ?gb|10/100/1000 · 2,5 Gb=2[.,]5 ?g · 10 Gb=\b10 ?g
    PoE | Lo da (PSE)=switch.*poe|inyector · Se alimenta por PoE=-
    Potencia PoE total #W! | 60 · 120 · 250
    Gestionable ? | gestionable|managed|vlan
    Marca | TP-Link=tp-?link|omada · Ubiquiti=ubiquiti|unifi · MikroTik=mikrotik · Netgear=netgear · Asus=\basus · Cisco=cisco · Otra=-`,
    'Cable de red':String.raw`
    Categoría | Cat 5e=5e · Cat 6=cat\.? ?6(?!a) · Cat 6A=cat\.? ?6a · Cat 7=cat\.? ?7 · Cat 8=cat\.? ?8
    Apantallado | UTP=\butp · FTP=\bf/?ftp|\bs/?ftp|\bftp
    Metros #m! | 1 · 5 · 20 · 100 · 305
    Exterior ? | exterior
    Cobre puro ? | cobre puro|100 ?% cobre`,
    'SFP y fibra':String.raw`
    Velocidad | 1 Gb (SFP)=\bsfp\b(?!\+) · 10 Gb (SFP+)=sfp\+|\b10 ?g · 25 Gb o más=sfp28|qsfp
    Fibra | Monomodo=monomodo|\bos2|\blx|\blr\b · Multimodo=multimodo|\bom[345]|\bsx|\bsr\b · Cobre=rj45|cobre|\bdac\b
    Conector | LC=\blc\b · SC=\bsc\b · Otro=-`};
  DETAILS['Componentes electrónicos']={'*':String.raw`
    Voltaje | 3,3 V=3[.,]3 ?v · 5 V=\b5 ?v · 12 V=\b12 ?v · 24 V=\b24 ?v · 230 V=2[23]0 ?v
    Montaje | Agujero (THT)=\btht|through · Superficie (SMD)=\bsmd · Módulo=modulo|shield|\bhat\b
    Unidades # | 1 · 10 · 50 · 100 ~ (\d{1,4}) ?(?:uds|unidades|pcs|piezas)`,
    'ESP32 y ESP8266;Arduino;Raspberry Pi':String.raw`
    Placa | ESP32-S3=esp32-?s3 · ESP32-C3=esp32-?c3 · ESP32-C6 (Zigbee/Thread)=esp32-?c6 · ESP32=esp32 · ESP8266=esp8266|d1 mini|nodemcu · Arduino Uno=\buno\b · Arduino Nano=nano · Arduino Mega=mega · Raspberry Pi 5=(?:pi|raspberry) ?5 · Raspberry Pi 4=(?:pi|raspberry) ?4 · Raspberry Pi Zero=zero · Pico=\bpico · Otra=-
    Ethernet o PoE ? | ethernet|\bpoe\b
    Antena externa ? | antena externa|u\.?fl|ipex
    Memoria #MB | 4 · 8 · 16 ~ (\d{1,2}) ?mb`};
  DETAILS['Instrumentos de medida']={'*':String.raw`
    Aparato | Multímetro=multimetro|polimetro · Pinza amperimétrica=pinza · Osciloscopio=osciloscop · Cámara termográfica=termografic|termica · Termómetro=termometro · Sonómetro=sonometro · Luxómetro=luxometro · Manómetro=manometro · Medidor de pH=\bph\b · Medidor de humedad=higrometro|humedad · Comprobador=comprobador|tester · Balanza=balanza|bascula
    Verdadero valor eficaz (True RMS) ? | true ?rms|\btrms
    Categoría de seguridad | CAT II=cat ?ii\b · CAT III=cat ?iii\b · CAT IV=cat ?iv\b
    Bluetooth ? | bluetooth
    Marca | Fluke=\bfluke · UNI-T=uni-?t\b · Brymen=brymen · Aneng=aneng · Testo=\btesto · Flir=\bflir · Rigol=rigol · Hantek=hantek · Otra=-`,
    'Osciloscopios':String.raw`
    Ancho de banda #MHz! | 50 · 100 · 200
    Canales # | 2 · 4 ~ (\d) ?canales
    Portátil ? | portatil|\bmano\b`,
    'Cámaras termográficas':String.raw`
    Resolución térmica | 80×60=80 ?x ?60 · 160×120=160 ?x ?120 · 256×192=256 ?x ?192 · 320×240=320 ?x ?240 · 384×288 o más=384 ?x|640 ?x
    Para el móvil ? | movil|usb-?c|android|iphone`};
