// Comparador · 45h-detalles-musica-ciclismo-y-movilidad.js
// Detalles propios de instrumentos y sonido, ciclismo y movilidad personal (patinetes, monociclos, carga de eléctricos…).
// Solo datos; se carga después del 45g y antes del 46 (formato en la cabecera de 44-detalles-aficiones.js).
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).
  // Música según thomann.es; ciclismo según decathlon.es; requisitos de los VMP según la nota de Interior del 10 dic 2026 (vistos el 31 dic 2026).

  // ==================== MÚSICA E INSTRUMENTOS ====================
  const I_BASE=String.raw`
    Nivel | Iniciación=iniciacion|principiante|estudiante · Intermedio=intermedi · Profesional=profesional|\bpro\b|concierto
    Estado | Nuevo=nuev · Segunda mano=segunda mano|usad|b-?stock
    Para zurdos ? | zurd|left ?hand|\blh\b`;
  const I_WATT=String.raw`
    Potencia #W! | 15 · 50 · 100 · 500 · 1000`;
  const I_CON=String.raw`
    Conexión + | USB=\busb · XLR=\bxlr · Jack 6,3 mm=\bjack|6[.,]3 · RCA=\brca|cinch · MIDI=\bmidi · Bluetooth=bluetooth · Inalámbrica=inalambric|wireless · Dante / red=\bdante|\baes ?67`;
  DETAILS['Guitarras y bajos']={'*':I_BASE+String.raw`
    Tipo | Eléctrica=electric(?!roacust) · Clásica / española=clasica|espanola|flamenc · Acústica=acustic · Bajo eléctrico=\bbajo|bass · Ukelele=ukelele|ukulele · Banjo, mandolina…=banjo|mandolin|resonador|bluegrass
    Tamaño | 1/4=1/4 · 1/2=1/2 · 3/4=3/4 · 7/8=7/8 · 4/4=4/4 · Viaje=viaje|travel
    Cuerdas # | 4 · 5 · 6 · 7 · 12 ~ (\d{1,2}) ?cuerdas
    Zurdo o diestro | Diestro=- · Zurdo=zurd|left`,
    'Guitarras eléctricas':I_BASE+String.raw`
    Forma del cuerpo | Stratocaster=strat · Telecaster=\btele(?:caster)?\b · Les Paul=les paul|single ?cut · SG=\bsg\b · Semihueca (335)=335|semi ?hollow|semihueca · Jazz (hueca)=hollow|jazz · Superstrat / metal=superstrat|metal|\brg\b · Offset=jazzmaster|jaguar|offset · Otra=-
    Pastillas | SSS=\bsss\b · HSS=\bhss\b · HH=\bhh\b|humbucker · P90=\bp-?90 · Activas=activas|\bemg\b
    Puente | Fijo=fijo|hardtail|tune-?o-?matic · Trémolo=tremolo|vibrato · Floyd Rose=floyd
    Escala #mm | 610 · 628 · 648
    Cuerdas # | 6 · 7 · 8 ~ (\d{1,2}) ?cuerdas
    Pack completo (con ampli) ? | \bpack|\bset\b|\bkit`,
    'Guitarras acústicas;Guitarras clásicas y flamencas':I_BASE+String.raw`
    Forma del cuerpo | Dreadnought=dreadnought · Jumbo=jumbo · Auditorium=auditori · Parlor=parlor · Clásica=clasica · Flamenca=flamenc
    Tapa | Abeto=abeto|spruce · Cedro=cedro|cedar · Caoba=caoba|mahogany · Otra=-
    Maciza | Todo macizo=todo maciz|all solid · Tapa maciza=tapa maciza|solid top · Laminada=laminad
    Tamaño | 1/4=1/4 · 1/2=1/2 · 3/4=3/4 · 7/8=7/8 · 4/4=4/4
    Se enchufa (previo) ? | electroacust|previo|pickup|\bce\b
    Cutaway ? | cutaway|\bce\b`,
    'Bajos':I_BASE+String.raw`
    Modelo | Jazz Bass=jazz bass|\bj-?bass · Precision=precision|\bp-?bass · Otro=-
    Cuerdas # | 4 · 5 · 6 ~ (\d) ?cuerdas
    Electrónica | Pasiva=pasiv · Activa=activ
    Escala | Corta=escala corta|short · Larga (34")=34"|larga
    Sin trastes (fretless) ? | fretless|sin trastes`,
    'Cuerdas':String.raw`
    Para | Eléctrica=electric · Acústica=acustic · Clásica=clasica|nylon · Bajo=\bbajo|bass · Ukelele=ukelele|ukulele
    Calibre | 008=\b0?\.?008|\b8-3\d · 009=\b0?\.?009|\b9-4\d · 010=\b0?\.?010|\b10-4\d · 011=\b0?\.?011|\b11-\d · 012=\b0?\.?012|\b12-5\d · 045 (bajo)=\b45-1\d\d · Otro=-
    Material | Níquel=niquel|nickel · Bronce fosforado=fosfor|phosphor · Bronce 80/20=80/20 · Nailon=nylon|nailon|carbono · Acero=acero|steel · Recubiertas=coated|elixir`,
    'Pastillas y recambios':String.raw`
    Pieza | Pastilla=pastilla|pickup · Clavijas=clavija|afinador(?:es)? de|tuner · Puente=puente|bridge · Mástil=mastil|neck · Golpeador=golpeador|pickguard · Potenciómetros=potenciometro|\bpot\b · Trastes=traste
    Tipo de pastilla | Single coil=single · Humbucker=humbucker · P90=p-?90 · Activa=activ`};
  DETAILS['Baterías y percusión']={'*':I_BASE+String.raw`
    Artículo | Batería=\bbateria|drum ?set · Platos=\bplatos?|platillo|cymbal · Caja=\bcaja\b|snare · Baquetas=baqueta|escobilla · Parches=\bparche · Herrajes y pedales=herraje|pedal|soporte|\bpie\b · Percusión=cajon|bongo|conga|djembe|pandere|handpan|shaker · Funda=funda|bolsa|estuche`,
    'Baterías acústicas':I_BASE+String.raw`
    Bombo | 16"=\b16" · 18"=\b18" · 20"=\b20" · 22"=\b22" · 24"=\b24"
    Piezas # | 3 · 4 · 5 · 6 ~ (\d) ?(?:piezas|cuerpos)
    Madera | Álamo=alamo|poplar · Abedul=abedul|birch · Arce=\barce|maple · Caoba=caoba|mahogany · Otra=-
    Platos incluidos ? | con platos|platos incluid
    Herrajes incluidos ? | con herrajes|herrajes incluid`,
    'Baterías electrónicas':I_BASE+String.raw`
    Parches de malla ? | malla|mesh
    Platos de varias zonas ? | zonas|\bride 3
    Módulo &libre
    Piezas # | 5 · 7 · 9 ~ (\d{1,2}) ?(?:piezas|pads)
    Bluetooth ? | bluetooth`,
    'Platos':String.raw`
    Tipo | Hi-hat (charles)=hi-?hat|charles · Crash=crash · Ride=\bride · Splash=splash · China=china · Juego=\bset\b|juego
    Diámetro | 10"=\b10" · 14"=\b14" · 16"=\b16" · 18"=\b18" · 20"=\b20" · 22"=\b22"
    Aleación | B8=\bb8 · B10=\bb10 · B20=\bb20 · Latón=laton|brass`};
  DETAILS['Teclados y pianos']={'*':I_BASE+String.raw`
    Tipo | Piano digital=piano digital · Piano de escenario=escenario|stage · Teclado arreglista=arreglista|arranger|teclado(?! (?:maestro|midi)) · Sintetizador=sintetiz|synth · Teclado maestro (MIDI)=maestro|controlador|\bmidi · Piano vertical=vertical · Piano de cola=\bcola · Órgano=organo · Acordeón=acordeon
    Teclas | 25=\b25 · 32=\b32 · 37=\b37 · 49=\b49 · 61=\b61 · 73=\b73 · 76=\b76 · 88=\b88
    Mecánica | Contrapesada (martillo)=contrapes|hammer|martillo · Semicontrapesada=semi ?-?contrapes|semi ?-?weighted · Sin contrapesar=sin contrapes|synth action
    Polifonía # | 32 · 64 · 128 · 256 ~ (\d{2,3}) ?(?:voces|voice)
    Síntesis | Analógica=analogic · Digital / FM=\bfm\b|digital|wavetable · Modelado=modelad
    Altavoces incorporados ? | altavoces
    Con mueble o soporte ? | con (?:mueble|soporte)
    Bluetooth ? | bluetooth`};
  DETAILS['Instrumentos de viento']={'*':I_BASE+String.raw`
    Instrumento | Saxofón=saxo · Clarinete=clarinete · Flauta travesera=travesera · Flauta de pico=flauta (?:de pico|dulce)|recorder · Trompeta=trompeta · Fliscorno=fliscorno · Trombón=trombon · Trompa=\btrompa\b · Tuba o bombardino=\btuba|bombardino · Oboe=\boboe · Fagot=fagot · Armónica=armonica · Melódica=melodica · Gaita=\bgaita · Dulzaina=dulzaina · Viento electrónico=\bewi\b|electronic · Otro=-
    Afinación | Do=\ben do\b|\bin c\b · Si♭=si ?(?:bemol|b\b)|\bbb\b · Mi♭=mi ?(?:bemol|b\b)|\beb\b · Fa=\ben fa\b|\bin f\b · Sol=\ben sol\b|\bin g\b · Otra=-
    Saxofón | Soprano=soprano · Alto=\balto · Tenor=tenor · Barítono=baritono
    Acabado | Lacado=lacad · Plateado=platead|plata · Niquelado=niquelad · Madera=grenadilla|ebano|madera · Plástico / ABS=\babs\b|plastic
    Artículo | Instrumento=- · Cañas=\bcanas?\b · Boquilla=boquilla · Sordina=sordina · Limpieza=limpi|aceite · Estuche=estuche|funda`};
  DETAILS['Instrumentos de arco y tradicionales']={'*':I_BASE+String.raw`
    Instrumento | Violín=violin · Viola=\bviola\b · Violonchelo=chelo|cello · Contrabajo=contrabajo · Arpa=\barpa · Bandurria o laúd=bandurria|laud · Acordeón=acordeon · Cuenco o gong=cuenco|\bgong · Castañuelas=castanuela · Otro=-
    Tamaño | 1/16=1/16 · 1/8=1/8 · 1/4=1/4 · 1/2=1/2 · 3/4=3/4 · 4/4=4/4
    Material | Macizo=maciz · Laminado=laminad · Carbono=carbon
    Conjunto con arco y estuche ? | \bset\b|conjunto|con arco|outfit
    Eléctrico ? | electric|silent`};
  DETAILS['Amplificadores y efectos']={'*':I_BASE+I_WATT+String.raw`
    Artículo | Combo=\bcombo · Cabezal=cabezal|\bhead\b · Pantalla=pantalla|cabinet|2x12|4x12 · Pedal=\bpedal\b · Multiefectos=multiefecto|pedalera|helix|\bgt-?\d · Procesador de rack=\brack · Ampli de auriculares=auricular
    Para | Guitarra eléctrica=guitarra(?! acust)|guitar · Bajo=\bbajo|bass · Acústica=acustic · Teclado=teclado|keyboard · Voz=\bvoz|vocal
    Tecnología | Válvulas=valvula|tube · Transistor=transistor|solid state · Modelado digital=modelad|modeling|digital · Híbrido=hibrid
    Altavoz | 1×8"=1 ?x ?8|\b8" · 1×10"=1 ?x ?10|\b10" · 1×12"=1 ?x ?12|\b12" · 2×12"=2 ?x ?12 · 4×12"=4 ?x ?12 · Otro=-
    Efecto | Overdrive=overdrive|screamer · Distorsión=distors · Fuzz=\bfuzz · Delay=\bdelay · Reverb=reverb · Chorus / flanger / phaser=chorus|flanger|phaser · Wah=\bwah · Compresor=compres · Looper=looper · Afinador=afinador|tuner · Ecualizador=ecualiz|\beq\b · Otro=-
    Batería integrada ? | a pilas|bateria integrada|recargable`};
  DETAILS['Estudio y grabación']={'*':I_CON+String.raw`
    Artículo | Interfaz de audio=interfaz|interface · Monitor de estudio=monitor · Auriculares=auricular|headphone · Preamplificador=preamp|\bprevio · Grabadora=grabador · Controlador=controlador|fader · Mezclador=mezcla|mixer · Panel acústico=panel|acustic|trampa de graves · Pack de estudio=\bpack`,
    'Interfaces de audio':I_CON+String.raw`
    Entradas # | 1 · 2 · 4 · 8 ~ (\d{1,2}) ?(?:entradas|in\b)
    Salidas # | 2 · 4 · 8 ~ (\d{1,2}) ?(?:salidas|out\b)
    Previos de micro # | 1 · 2 · 4 · 8 ~ (\d) ?previos
    Frecuencia máxima | 48 kHz=\b48 ?khz · 96 kHz=\b96 ?khz · 192 kHz=192 ?khz
    Phantom 48 V ? | phantom|48 ?v
    Loopback ? | loopback`,
    'Monitores de estudio':I_CON+I_WATT+String.raw`
    Woofer | 3"=\b3([.,]5)?" · 4"=\b4([.,]5)?" · 5"=\b5" · 6,5"=6[.,]5" · 7"=\b7" · 8"=\b8"
    Activo ? | activ
    Se vende por | Unidad=unidad · Pareja=pareja|\bpar\b`,
    'Auriculares':I_CON+String.raw`
    Diseño | Cerrados=cerrad|closed · Abiertos=\babiert|\bopen · Semiabiertos=semi ?-?abiert · In-ear=in-?ear
    Impedancia #ohm | 32 · 80 · 250 ~ (\d{2,3}) ?(?:ohm|Ω)`};
  DETAILS['Micrófonos']={'*':I_CON+String.raw`
    Cápsula | Dinámico=dinamic|\bsm ?5[78] · Condensador=condensador|condenser · Cinta=\bcinta|ribbon
    Patrón | Cardioide=(?<!super)(?<!hiper)cardioid · Supercardioide=supercardioid · Hipercardioide=hipercardioid · Omnidireccional=omni · Figura en 8=figura en 8|bidirec · Multipatrón=multipatron|multi-?pattern
    Uso | Voz en directo=directo|vocal|escenario · Estudio=estudio · Podcast o streaming=podcast|stream|\busb\b · Instrumento=instrumento|bateria|guitarra · Cámara=camara|canon|shotgun · Solapa=solapa|lavalier · Diadema=diadema|headset
    Membrana | Grande=gran membrana|membrana grande|large · Pequeña=pequena|small|pencil
    Con soporte antivibración ? | arana|shock ?mount
    Phantom 48 V necesario ? | phantom`};
  DETAILS['Sonido en directo (PA)']={'*':I_CON+I_WATT+String.raw`
    Artículo | Altavoz=altavoz|speaker · Subwoofer=subwoofer|\bsub\b · Columna=columna|line array · Sistema completo=sistema|\bset\b|\bpack · Mesa de mezclas=mesa|mezcla|mixer · Etapa de potencia=etapa · In-ear=in-?ear · Soporte=soporte|tripode
    Activo o pasivo | Activo=\bactiv · Pasivo=pasiv
    Altavoz | 8"=\b8" · 10"=\b10" · 12"=\b12" · 15"=\b15" · 18"=\b18"
    Canales # | 4 · 8 · 16 · 32 ~ (\d{1,2}) ?canales
    Mezclador digital ? | digital
    Con batería ? | bateria|portatil
    Bluetooth ? | bluetooth`};
  DETAILS['Iluminación y escenario']={'*':I_WATT+String.raw`
    Artículo | Foco PAR=\bpar\b · Barra LED=barra · Cabeza móvil=cabeza movil|moving head · Efecto=efecto|derby|bola de espejos · Láser=laser · Estroboscopio=estrob|strobe · Máquina de humo o niebla=humo|niebla|haze · Controlador DMX=controlador|dmx · Estructura o truss=truss|estructura|torre · Tarima=tarima|escenario
    LED ? | \bled
    DMX ? | \bdmx
    Color | RGB=\brgb\b · RGBW=rgbw · Blanco=blanc · UV=\buv\b
    A batería ? | bateria|inalambric
    Exterior (IP65) ? | ip6[5-7]|exterior`};
  DETAILS['DJ']={'*':I_CON+String.raw`
    Artículo | Controladora=controlador · Reproductor (CDJ)=reproductor|\bcdj|\bxdj · Giradiscos=giradiscos|\bplato|turntable · Mezclador=mezclador|mixer|\bdjm · Auriculares=auricular · Groovebox=groove|\bmpc|sampler · Cápsula o aguja=capsula|aguja · Maleta o mueble=maleta|flight|mueble
    Canales # | 2 · 4 ~ (\d) ?canales
    Software | Serato=serato · Rekordbox=rekordbox · Traktor=traktor · Virtual DJ=virtual ?dj · Autónomo (sin ordenador)=standalone|autonom
    Nivel | Iniciación=iniciacion|principiante|\bflx4|\bddj-?200 · Intermedio=- · Profesional=profesional|\bpro\b|nexus`};
  DETAILS['Software musical']={'*':String.raw`
    Tipo | DAW (secuenciador)=\bdaw\b|ableton|cubase|logic|pro tools|fl studio|reaper|studio one · Instrumento virtual=instrumento|kontakt|\bvst · Efecto o plugin=plugin|efecto · Librería de sonidos=libreria|sample · Notación=notacion|sibelius|dorico|finale · DJ=\bdj\b · Educativo=educativ
    Licencia | Perpetua=perpetu · Suscripción=suscripcion|subscription · Actualización=upgrade|actualizacion · Educativa=\bedu\b|educacion
    Entrega | Descarga=descarga|download · Caja=\bcaja\b
    Sistema + | Windows=windows|\bpc\b · macOS=\bmac · iPad / Android=ipad|android`};
  DETAILS['Vídeo y podcast']={'*':I_CON+String.raw`
    Artículo | Cámara=camara · Capturadora=capturador · Mezclador de vídeo=mezclador|atem · Brazo de micro=brazo · Luz=\bluz|\baro\b|panel led · Consola de podcast=rodecaster|consola|podtrak · Teleprónter=teleprompter|prompter · Croma=croma|chroma · Pack de podcast=\bpack|\bset\b
    Resolución | 1080p=1080 · 4K=\b4k · 8K=\b8k`};
  DETAILS['Partituras y métodos']={'*':String.raw`
    Para | Piano=piano|teclado · Guitarra=guitarra · Bajo=\bbajo · Batería=bateria|percusion · Violín y cuerda=violin|chelo|viola · Viento=flauta|saxo|clarinete|trompeta · Canto=canto|\bvoz|coro · Conjunto=conjunto|orquesta|banda
    Tipo | Método=metodo · Partitura=partitura|obra · Cancionero=cancionero|songbook · Teoría=teoria|armonia|lenguaje musical · Estudios=estudios
    Nivel | Iniciación=iniciacion|principiante · Medio=medio|intermedi · Avanzado=avanzad
    Idioma | Español=espanol|castellano · Inglés=ingles · Alemán=aleman · Otro=-
    Con audio o vídeo ? | audio|video|online|\bcd\b`};
  DETAILS['Fundas, estuches y racks']={'*':String.raw`
    Artículo | Funda acolchada=funda|gig ?bag|bolsa · Estuche rígido=estuche|case|maleta · Flight case=flight · Rack=\brack · Mueble de estudio=mueble
    Para | Guitarra=guitarra · Bajo=\bbajo · Teclado=teclado · Batería o platos=bateria|plato|caja · Viento=saxo|trompeta|clarinete|flauta · Violín=violin · Pedales=pedal · Mesa o equipo=mesa|mezcla|equipo · Otro=-
    Unidades de rack # | 2 · 4 · 8 · 16 ~ (\d{1,2}) ?(?:u\b|he\b)
    Con ruedas ? | ruedas|trolley`};
  DETAILS['Cables y conectores de audio']={'*':String.raw`
    Tipo | Instrumento=instrumento|guitarra · Micrófono (XLR)=microfono|\bxlr · Altavoz (Speakon)=speakon|altavoz · Patch=\bpatch · MIDI=\bmidi · Audio digital=aes|adat|optic|spdif · DMX=\bdmx · Adaptador en Y=\by\b|insert · Conector suelto=conector|enchufe
    Extremos | Jack – jack=jack.*jack · XLR – XLR=xlr.*xlr · Jack – XLR=jack.*xlr|xlr.*jack · Minijack=mini ?jack|3[.,]5 · RCA=\brca|cinch · Otro=-
    Longitud #m! | 0,3 · 3 · 6 · 10
    Conector acodado ? | acodad|angle
    Marca del conector | Neutrik=neutrik · Rean=\brean · Otra=-`};
  DETAILS['Accesorios de música']={'*':String.raw`
    Artículo | Soporte o pie=soporte|\bpie\b|stand · Atril=\batril · Afinador=afinador|tuner · Metrónomo=metronomo · Púas=\bpuas?\b · Cejilla=cejilla|capo · Correa=correa|strap · Banqueta=banqueta|taburete|silla · Protección auditiva=tapon|protec · Limpieza=limpi|aceite|pulimento · Humidificador=humidificador · Alimentación=alimentacion|adaptador|fuente
    Para | Guitarra y bajo=guitarra|\bbajo · Teclado=teclado|piano · Batería=bateria · Viento=viento|saxo|trompeta · Violín=violin · Micrófono=micro · Todos=-
    Grosor de la púa | Fina=0[.,][3-6]\d?|thin · Media=0[.,][67]\d?|medium · Dura=(?:0[.,][89]|1[.,])\d*|heavy`};

  // ==================== CICLISMO ====================
  const B_DISC=String.raw`
    Disciplina | Carretera=carretera|road · Montaña (MTB)=\bmtb|montana|\bxc\b|enduro|downhill|\bdh\b · Gravel=gravel · Urbana o paseo=urban|paseo|city · Trekking / viaje=trekking|touring|cicloturis · Plegable=plegable|folding · BMX=\bbmx · Fixie / pista=fixie|fixed|pista · Triatlón / crono=triatlon|contrarreloj|\btt\b · Infantil=infantil|nin[oa]s?|kids? · Carga (cargo)=cargo|longtail`;
  const B_BICI=B_DISC+String.raw`
    Rueda | 12"=\b12" · 14"=\b14" · 16"=\b16" · 20"=\b20" · 24"=\b24" · 26"=\b26"|\b26 ?pulg · 27,5"=27[.,]5 · 29"=\b29("|er| ?pulg|\b) · 700c=\b700
    Talla | XS=\bxs\b · S=\bs\b · M=\bm\b · L=\bl\b · XL=\bxl\b
    Cuadro | Aluminio=alumin · Carbono=carbon · Acero=acero|cromoly · Titanio=titani
    Suspensión | Rígida=rigida · Delantera=delantera|hardtail|semirrigida · Doble=doble suspension|full
    Recorrido #mm | 80 · 100 · 130 · 160
    Frenos | Disco hidráulico=hidraulic · Disco mecánico=disco · Zapata=zapata|v-?brake|llanta
    Grupo | Shimano=shimano|105\b|ultegra|dura-?ace|deore|\bslx\b|\bxt\b|\bxtr\b|\bgrx\b|tiagra|sora · SRAM=\bsram|eagle|rival|\bforce\b|apex|\baxs\b · Campagnolo=campagnolo · Microshift=microshift · Otro=-
    Cambio electrónico ? | \bdi2\b|\baxs\b|electronic
    Velocidades # | 7 · 10 · 11 · 12 ~ (\d{1,2}) ?(?:v\b|velocidades)
    Peso #kg! | 7 · 9 · 12 · 15
    Estado | Nueva=nuev · Segunda mano=segunda mano|usad|reacondic`;
  DETAILS['Bicicletas']={'*':B_BICI};
  DETAILS['Bicicletas eléctricas']={'*':B_BICI+String.raw`
    Motor | Central=central|bosch|shimano steps|\bep[68]|brose|yamaha|\btq\b · Rueda trasera=trasera|mahle|hub · Rueda delantera=motor delanter
    Marca del motor | Bosch=bosch · Shimano=shimano (?:steps|ep)|\bep8 · Brose / Specialized=brose|specialized · Yamaha / Giant=yamaha|giant · Mahle=mahle · Bafang=bafang · TQ=\btq\b · DJI=\bdji|avinox · Otra=-
    Par #Nm! | 40 · 60 · 85 · 100
    Batería #Wh! | 250 · 400 · 500 · 625 · 750
    Batería extraíble ? | extraible
    Autonomía #km! | 40 · 80 · 120 · 160
    Legalmente | EPAC (25 km/h, 250 W)=\bepac\b|25 ?km/h|250 ?w · Speed (45 km/h)=45 ?km/h|speed|\bs-?pedelec`};
  DETAILS['Componentes de bici']={'*':B_DISC+String.raw`
    Marca del grupo | Shimano=shimano · SRAM=\bsram · Campagnolo=campagnolo · Otra=-`,
    'Transmisión':B_DISC+String.raw`
    Pieza | Grupo completo=\bgrupo · Cambio trasero=cambio · Desviador=desviador · Mandos=\bmando|maneta|shifter · Cassette=cassette|casete · Cadena=cadena · Bielas=biela · Plato=\bplato · Pedalier=pedalier|eje de pedalier|bottom bracket · Correa (Gates)=gates|correa
    Velocidades # | 8 · 9 · 10 · 11 · 12 · 13 ~ (\d{1,2}) ?(?:v\b|velocidades)
    Rango del cassette | 11-28=11-?28 · 11-34=11-?34 · 10-44=10-?44 · 11-50=11-?50 · 10-51 / 10-52=10-?5[12] · Otro=-
    Cambio electrónico ? | \bdi2\b|\baxs\b|electronic
    Marca del grupo | Shimano=shimano · SRAM=\bsram · Campagnolo=campagnolo · Otra=-`,
    'Frenos':String.raw`
    Pieza | Pastillas=pastilla · Discos=\bdisco · Freno completo=freno · Zapatas=zapata · Latiguillo o líquido=latiguillo|liquido|purga
    Diámetro del disco #mm! | 140 · 160 · 180 · 203
    Fijación | Center Lock=center ?lock · 6 tornillos=6 tornillos|6-?bolt
    Compuesto | Orgánico (resina)=organic|resina · Metálico=metalic|sinteriz · Semimetálico=semi`,
    'Pedales y calas':String.raw`
    Tipo | Automático MTB (SPD)=\bspd\b(?!-)|crankbrothers|eggbeater · Automático carretera=spd-?sl|look|keo|speedplay · Plataforma=plataforma|flat · Mixto=mixto|dual · Calas=\bcalas?
    Con potenciómetro ? | potenciometro|power ?meter`,
    'Sillines y tijas':String.raw`
    Pieza | Sillín=sillin · Tija=\btija · Tija telescópica=telescopic|dropper · Funda=funda
    Anchura #mm! | 130 · 143 · 155 · 170
    Diámetro de la tija | 27,2 mm=27[.,]2 · 30,9 mm=30[.,]9 · 31,6 mm=31[.,]6 · 34,9 mm=34[.,]9
    Material de los raíles | Acero=acero|cromo · Titanio=titani · Carbono=carbon
    Para | Hombre=hombre · Mujer=mujer · Unisex=unisex`,
    'Manillares, potencias y puños':String.raw`
    Pieza | Manillar=manillar · Potencia=\bpotencia · Puños=\bpunos? · Cinta de manillar=\bcinta · Dirección=direccion · Acople de triatlón=acople
    Ancho #mm! | 400 · 440 · 720 · 800
    Material | Aluminio=alumin · Carbono=carbon`,
    'Horquillas y amortiguadores':String.raw`
    Pieza | Horquilla=horquilla · Amortiguador=amortiguador
    Recorrido #mm! | 100 · 130 · 150 · 170
    Rueda | 26"=\b26 · 27,5"=27[.,]5 · 29"=\b29 · 700c=\b700
    Muelle | Aire=\baire|air · Muelle=muelle|coil
    Eje | Boost 15×110=boost|15 ?x ?110 · 15×100=15 ?x ?100 · 20×110=20 ?x ?110 · Cierre rápido=cierre rapido|\bqr\b`};
  DETAILS['Ruedas y cubiertas']={'*':String.raw`
    Pieza | Cubierta=cubierta|neumatic · Cámara=camara · Juego de ruedas=\bruedas?\b · Llanta=llanta · Buje=\bbuje · Líquido tubeless=liquido|sellante · Mechas y parches=mecha|parche · Radios=\bradios?\b
    Medida | 20"=\b20("| ?x) · 26"=\b26("| ?x) · 27,5"=27[.,]5 · 29"=\b29("| ?x) · 700c=\b700
    Ancho | 25 mm=x ?25c?\b · 28 mm=x ?28c?\b · 32 mm=x ?32c?\b · 40 mm=x ?40c?\b · 45 mm=x ?45c?\b · 2,25"=2[.,]2 · 2,4"=2[.,][34] · 2,6"=2[.,][56] · Otro=-
    Tubeless ? | tubeless|\btlr?\b
    Uso | Carretera=carretera|road · Gravel=gravel · XC=\bxc\b · Trail / enduro=trail|enduro · Ciudad=urban|ciudad|city
    Válvula | Presta=presta · Schrader=schrader
    Perfil #mm | 30 · 45 · 60
    Eléctrica (reforzada) ? | e-?bike|\be-?50`};
  DETAILS['Ropa y calzado de ciclismo']={'*':D_GEN+String.raw`
    Prenda | Maillot=maillot · Culotte=culott?e · Chaqueta=chaqueta|cortaviento · Chaleco=chaleco · Guantes=guante · Manguitos y perneras=manguito|pernera · Calcetines=calcetin · Cubrebotas=cubrebota · Pantalón MTB=pantalon|baggy · Protecciones=rodillera|codera|peto · Zapatillas=zapatilla
    Temporada | Verano=verano|corto · Invierno=invierno|termic|largo · Entretiempo=entretiempo · Lluvia=lluvia|impermeable
    Tirantes ? | tirante|\bbib
    Reflectante ? | reflect|hi-?viz|fluor`,
    'Zapatillas de ciclismo':D_GEN+String.raw`
    Cala | SPD (2 tornillos)=\bspd\b(?!-)|mtb|gravel · Look / SPD-SL (3 tornillos)=look|spd-?sl|road|carretera · Sin cala=flat|plana
    Cierre | BOA=\bboa · Velcro=velcro · Cordones=cordon
    Suela | Carbono=carbon · Nailon=nylon|nailon · Goma=goma`,
    'Cascos':D_GEN+String.raw`
    Tipo de casco | Carretera=carretera|road|aero · MTB=\bmtb|montana|trail · Integral=integral|full ?face · Urbano=urban|ciudad · Infantil=infantil|nin[oa]|kids?
    Protección | MIPS=\bmips · Spherical=spherical · WaveCel / KinetiCore=wavecel|kineticore · Normal=-
    Peso #g! | 250 · 300 · 400
    Luz incorporada ? | luz|\bled
    Visera o pantalla ? | visera|pantalla
    Válido para e-bike rápida (NTA 8776) ? | nta ?8776`,
    'Gafas':D_GEN+String.raw`
    Lente | Fotocromática=fotocrom · Polarizada=polariz · Intercambiable=intercambi · Transparente=transparent
    Categoría | 0=cat\w* ?0 · 1=cat\w* ?1 · 2=cat\w* ?2 · 3=cat\w* ?3`};
  DETAILS['Accesorios de bici']={'*':String.raw`
    Artículo | Luz=\bluz|\bluces|faro|piloto · Candado=candado|antirrobo · Bolsa o alforja=bolsa|alforja · Bidón=bidon|portabidon · Bomba=bomba|inflador · Guardabarros=guardabarro · Portabultos=portabulto|transportin · Portabicis=portabici · Remolque=remolque · Silla infantil=silla · Timbre o espejo=timbre|espejo · Soporte de móvil=soporte|movil · Localizador=localizador|airtag|\bgps`,
    'Luces':String.raw`
    Posición | Delantera=delanter|faro · Trasera=traser|piloto · Juego=juego|\bset\b|\bkit
    Lúmenes # | 100 · 400 · 800 · 1500 ~ (\d+) ?(?:lm|lumen)
    Alimentación | USB=\busb|recargable · Pilas=\bpilas · Dinamo=dinamo · Batería de e-bike=e-?bike
    Con radar ? | radar|varia`,
    'Candados':String.raw`
    Tipo | U=\bu\b|\bu-?lock · Plegable=plegable|bordo · Cadena=cadena · Cable=\bcable
    Nivel de seguridad | Sold Secure Diamond=diamond · Sold Secure Gold=\bgold · ART=\bart\b · Otro=-
    Peso #g! | 700 · 1200 · 2000
    Alarma o GPS ? | alarma|\bgps`,
    'Bolsas y bikepacking':String.raw`
    Se coloca en | Manillar=manillar · Cuadro=cuadro · Sillín=sillin · Tubo superior=tubo superior|top tube · Portabultos (alforja)=alforja|portabulto · Horquilla=horquilla
    Capacidad #L! | 1 · 5 · 14 · 25
    Impermeable ? | impermeable|waterproof`,
    'Portabicis':String.raw`
    Se monta en | Bola=\bbola · Portón=porton · Techo=\btecho · Pared o suelo=pared|suelo
    Bicis # | 1 · 2 · 3 · 4 ~ (\d) ?bicis
    Carga por bici #kg! | 15 · 25 · 30
    Vale para e-bike ? | e-?bike|electric
    Abatible (abre el maletero) ? | abatible|inclinable`};
  DETAILS['Electrónica de ciclismo']={'*':String.raw`
    Aparato | Ciclocomputador GPS=\bgps|edge|wahoo|karoo|bryton · Cuentakilómetros=cuentakilometro · Potenciómetro=potenciometro|power ?meter · Pulsómetro=pulsometro|banda · Sensor de cadencia o velocidad=cadencia|velocidad · Rodillo=rodillo · Radar=radar|varia · Cámara=camara
    Conexión + | ANT+=\bant\+ · Bluetooth=bluetooth · Wifi=wi-?fi
    Mapas ? | mapa
    Pantalla táctil ? | tactil
    Autonomía #h | 15 · 25 · 40 · 60 ~ (\d{1,3}) ?h(?:oras)?\b`,
    'Rodillos':String.raw`
    Tipo de rodillo | Transmisión directa=directa|direct|kickr|neo · Rueda sobre rodillo=- · Rulos de equilibrio=equilibrio|rulos · Bici de entrenamiento=smart bike
    Interactivo (Zwift…) ? | zwift|interactiv|smart
    Pendiente simulada #% | 7 · 11 · 16 · 20 ~ (\d{1,2}) ?%
    Potencia máxima #W! | 800 · 1500 · 2200
    Precisión | ±1 %=1 ?% · ±2 %=2 ?% · ±2,5 % o más=2[.,]5 ?% · Otra=-
    Cassette incluido ? | cassette incluid|con cassette`,
    'Potenciómetros':String.raw`
    Se monta en | Bielas=biela · Pedales=pedal · Araña=\barana · Buje=\bbuje
    Mide | Un lado=un lado|izquierd|single · Dos lados=doble|dos lados|dual
    Precisión | ±1 %=1 ?% · ±1,5 %=1[.,]5 ?% · ±2 %=2 ?% · Otra=-`};
  DETAILS['Taller de bici']={'*':String.raw`
    Artículo | Herramienta=herramienta|llave|extractor|tronchacadena · Multiherramienta=multiherramienta · Soporte de taller=soporte|caballete · Lubricante=lubricante|\bcera|aceite · Limpieza=limpi|desengras|champu · Grasa=\bgrasa · Bomba de pie=bomba · Kit de reparación=\bkit|parche|mecha
    Lubricante | Seco=seco|\bdry · Húmedo=humed|\bwet · Cera=\bcera|\bwax
    Contenido #ml! | 100 · 250 · 500
    Presión máxima #bar! | 8 · 11 · 16`};

  // ==================== MOVILIDAD PERSONAL ====================
  // Desde el 22 de enero de 2027 un VMP sin certificar no puede circular en España; además, inscripción en la DGT y seguro.
  const P_VMP=String.raw`
    Certificado para circular (DGT) ? | certificad|homologad|\bdgt
    Velocidad máxima #km/h! | 20 · 25 · 45
    Potencia nominal #W! | 250 · 350 · 500 · 1000
    Batería #Wh! | 250 · 400 · 600 · 900
    Autonomía #km! | 25 · 45 · 70 · 100
    Peso #kg! | 12 · 16 · 22 · 30
    Carga máxima #kg! | 100 · 120 · 150
    Protección del agua | IPX4=ipx?4 · IP54=ip54 · IPX5=ipx5 · IP55=ip55 · IP65 o más=ip6[5-8]|ipx[67] · Sin dato=-
    Estado | Nuevo=nuev · Segunda mano=segunda mano|usad|reacondic`;
  DETAILS['Patinetes eléctricos']={'*':P_VMP+String.raw`
    Rueda #" ! | 8 · 8,5 · 10 · 12
    Tipo de rueda | Con cámara=con camara|neumatic · Tubeless=tubeless · Maciza=maciza|solid
    Suspensión | Sin suspensión=sin suspension · Delantera=delantera · Trasera=trasera · Doble=doble suspension|delantera y trasera
    Frenos + | Disco=disco · Tambor=tambor · Electrónico (E-ABS)=electronic|e-?abs|regenerativ · Hidráulico=hidraulic
    Motor | Uno=- · Doble=doble motor|dual
    Plegable ? | plegable
    Intermitentes ? | intermitente
    Con sillín ? | con (?:sillin|asiento)
    App ? | \bapp\b|bluetooth`};
  DETAILS['Monociclos, hoverboards y otros']={'*':P_VMP+String.raw`
    Vehículo | Monociclo eléctrico=monociclo|euc\b · Hoverboard=hoverboard · Segway / autoequilibrado=segway|ninebot s\b|autoequilibr · Skate eléctrico=skate|longboard|boosted · Kart (accesorio)=kart · Otro=-
    Rueda #" ! | 6,5 · 10 · 16 · 20`};
  DETAILS['Sillas de ruedas y scooters de movilidad']={'*':String.raw`
    Vehículo | Silla manual=manual · Silla eléctrica=silla.*electric|electric.*silla · Scooter de movilidad=scooter · Handbike o motor acoplable=handbike|acoplable · Andador=andador
    Plegable ? | plegable
    Cabe en el avión o el maletero ? | avion|maletero|desmontable
    Autonomía #km! | 15 · 25 · 40
    Peso #kg! | 12 · 25 · 50
    Ancho del asiento #cm! | 40 · 43 · 46 · 51
    Peso máximo del usuario #kg! | 100 · 120 · 150
    Batería | Litio=litio · Gel o plomo=\bgel\b|plomo`};
  DETAILS['Carga del coche eléctrico']={'*':String.raw`
    Artículo | Cargador de pared (wallbox)=wallbox|pared · Cargador portátil=portatil · Cable=\bcable · Adaptador=adaptador · Soporte o funda=soporte|funda · Medidor o equilibrador=medidor|balanceo|equilibr
    Conector | Tipo 2 (Mennekes)=tipo 2|type 2|mennekes · Tipo 1=tipo 1|type 1 · CCS=\bccs\b · CHAdeMO=chademo · Schuko=schuko · Tesla=tesla
    Potencia #kW! | 3,7 · 7,4 · 11 · 22
    Fases | Monofásico=monofas · Trifásico=trifas
    Longitud del cable #m! | 5 · 7 · 10
    Wifi / app ? | wi-?fi|\bapp\b
    Se integra con | Home Assistant=home ?assistant · Placas solares=solar|fotovolt|excedente · OCPP=\bocpp · Otro=-
    Protección incluida (diferencial) ? | diferencial|rcd|proteccion`};
  DETAILS['Recambios y accesorios de movilidad']={'*':String.raw`
    Artículo | Batería=bateria · Cargador=cargador · Rueda o cámara=\brueda|camara|cubierta · Pastillas o disco=pastilla|\bdisco · Controladora=controladora|placa · Candado=candado · Bolsa o soporte=bolsa|soporte · Casco=casco · Chaleco reflectante=chaleco|reflectante · Portaidentificador (matrícula)=matricula|identificador · Puños y mandos=\bpuno|acelerador|display
    Para | Xiaomi=xiaomi|\bm365 · Segway-Ninebot=ninebot|segway · Smartgyro=smartgyro · Cecotec=cecotec · Zwheel=zwheel · Dualtron / VSETT=dualtron|vsett · Universal=universal · Otro=-
    Voltaje | 36 V=\b36 ?v · 48 V=\b48 ?v · 52 V=\b52 ?v · 60 V=\b60 ?v · 72 V=\b72 ?v`};
