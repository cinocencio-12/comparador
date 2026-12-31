// Comparador · 45g-detalles-bolsos-casa-y-regalos.js
// Detalles propios de bolsos y carteras, obras de arte, muebles, decoración, espiritualidad, baño y spa, y regalos.
// Solo datos; se carga después del 45f y antes del 46 (formato en la cabecera de 44-detalles-aficiones.js).
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).
  // Árbol de categorías según etsy.com/es/categories (31 dic 2026).
  const E_HECHO=String.raw`
    Hecho a mano ? | hecho a mano|artesan|handmade
    Personalizable ? | personaliz|grabad|con nombre
    Estilo | Moderno=modern · Minimalista=minimalist · Nórdico=nordic|escandinav · Industrial=industrial · Rústico=rustic · Boho=\bboho|hippy · Vintage=vintage|retro|antigu · Clásico=clasic · Art déco=art ?deco`;
  DETAILS['Bolsos y carteras']={'*':D_GEN+String.raw`
    Forma | Bandolera=bandolera|crossbody · Messenger=messenger · Tote / shopper=tote|shopper · De hombro=hombro|shoulder · Hobo=hobo · Con asa (de mano)=\basa\b|satchel|top ?handle · Clutch=clutch · Mochila=mochila|backpack · Riñonera=rinonera|belt ?bag · Cartera=cartera|billetera|wallet · Monedero=monedero · Tarjetero=tarjetero|card ?holder · Neceser=neceser
    Tamaño | Mini=\bmini · Pequeño=pequen|small · Mediano=median|medium · Grande=grande|maxi|large
    Material | Piel=\bpiel\b(?! sintetic)|leather|cuero · Piel sintética=polipiel|piel sintetic|vegan · Lona=lona|canvas · Nailon=nylon|nailon · Paja o rafia=paja|rafia|mimbre · Ante=\bante\b|suede · Textil=algodon|textil|terciopelo
    Cierre | Cremallera=cremallera|zip · Imán=\biman|magnetic · Solapa=solapa · Abierto=-
    Cabe | Móvil=- · A4=\ba4\b · Portátil=portatil|laptop
    Asa o correa ajustable ? | ajustable
    Impermeable ? | impermeable|waterproof
    Bloqueo RFID ? | \brfid`,
    'Bolsas térmicas y para comida':String.raw`
    Pieza | Bolsa para el almuerzo=almuerzo|lunch|tupper · Cesta de pícnic=picnic · Portabotellas=botella
    Capacidad #L! | 3 · 8 · 20`,
    'Neceseres y bolsas de aseo':D_GEN+String.raw`
    Tipo de neceser | De viaje=viaje · Colgante=colgante|gancho · Maquillaje=maquillaje · Transparente (cabina)=transparent|cabina
    Impermeable ? | impermeable|waterproof`};
  DETAILS['Obras de arte']={'*':String.raw`
    Técnica | Óleo=oleo · Acrílico=acrilic · Acuarela=acuarela · Gouache=gouache · Tinta=\btinta · Lápiz o carboncillo=lapiz|carboncillo|grafito · Pastel=pastel · Técnica mixta o collage=mixta|collage · Impresión digital o giclée=giclee|impresion|digital · Serigrafía=serigrafi · Grabado o linóleo=grabado|aguafuerte|linoleo|xilografia · Litografía=litografia · Fotografía=fotografia · Escultura=escultura · Vidrio=vidrio|vitral · Textil=tapiz|textil|macrame · Cerámica=ceramic
    Tema | Abstracto=abstract · Paisaje=paisaje · Retrato=retrato · Animales=animal|gato|perro|caballo · Flores y plantas=flor|botanic · Ciudad=ciudad|urban|madrid|paris · Religioso=religios|virgen|cristo · Bodegón=bodegon · Mapas=mapa · Cine y música=cine|musica|pelicula · Otro=-
    Tamaño | Pequeño (hasta A4)=\ba[45]\b|20 ?x ?30 · Mediano (A3 – 50×70)=\ba[23]\b|50 ?x ?70|40 ?x ?50 · Grande (más de 50×70)=70 ?x ?100|100 ?x · Otro=-
    Original o reproducción | Original=original|obra unica · Edición limitada=edicion limitada|numerad · Reproducción=reproduccion|lamina|poster|copia
    Enmarcada ? | enmarcad|con marco
    Firmada ? | firmad
    Autor &libre
    Orientación | Vertical=vertical · Horizontal=horizontal · Cuadrada=cuadrad`};
  const E_MAT=String.raw`
    Material | Madera maciza=madera maciza|maciz · Tablero / melamina=melamina|\bmdf\b|aglomerado|tablero · Madera=madera|roble|pino|nogal · Metal=metal|acero|hierro · Cristal=cristal|vidrio · Mármol o piedra=marmol|piedra · Plástico=plastic · Ratán o mimbre=ratan|mimbre · Tela=\btela|tapizad|terciopelo|lino · Piel=\bpiel\b|cuero
    Color principal | Blanco=blanc · Negro=negr · Roble / natural=roble|natural · Nogal=nogal · Gris=\bgris · Beige=beige|crema · Otro=-`;
  DETAILS['Muebles']={'*':E_MAT+E_HECHO+String.raw`
    Ancho #cm | 60 · 100 · 160 · 220 ~ (\d{2,3}) ?(?:x|cm)
    Alto #cm | 45 · 75 · 120 · 200 ~ alto ?(?:de )?(\d{2,3})
    Fondo #cm | 30 · 45 · 60 · 90 ~ fondo ?(?:de )?(\d{2,3})
    Viene montado ? | montado
    Peso máximo #kg! | 30 · 80 · 120 · 200`,
    'Salón':E_MAT+E_HECHO+String.raw`
    Mueble | Sofá=\bsofa · Sofá cama=sofa ?cama · Sillón o butaca=sillon|butaca · Mesa de centro=mesa de centro · Mesa auxiliar=auxiliar · Mueble de TV=\btv\b|television · Estantería o librería=estanteria|libreria · Vitrina o aparador=vitrina|aparador · Puf=\bpuff?\b
    Plazas # | 1 · 2 · 3 · 4 ~ (\d) ?plazas
    Ancho #cm | 60 · 100 · 160 · 220 ~ (\d{2,3}) ?(?:x|cm)
    Con almacenaje ? | almacenaje|arcon|cajon`,
    'Dormitorio':E_MAT+E_HECHO+String.raw`
    Mueble | Cama=\bcama · Canapé=canape · Cabecero=cabecero · Mesita de noche=mesita|mesilla · Cómoda=comoda · Armario=armario · Tocador=tocador
    Medida de la cama | 90 cm=\b90 ?x · 105 cm=105 ?x · 135 cm=135 ?x · 150 cm=150 ?x · 160 cm=160 ?x · 180 cm=180 ?x
    Abatible ? | abatible
    Puertas # | 1 · 2 · 3 · 4 ~ (\d) ?puertas`,
    'Comedor y cocina':E_MAT+E_HECHO+String.raw`
    Mueble | Mesa=\bmesa · Silla=\bsilla · Taburete=taburete · Banco=\bbanco · Conjunto=conjunto|juego de
    Extensible ? | extensible
    Comensales # | 2 · 4 · 6 · 8 ~ (\d{1,2}) ?(?:personas|comensales)
    Unidades # | 1 · 2 · 4 · 6 ~ (?:pack|set|juego|lote)(?: de)? (\d)`,
    'Oficina':E_MAT+E_HECHO+String.raw`
    Mueble | Escritorio=escritorio · Escritorio elevable=elevable|standing · Silla de oficina=silla · Cajonera=cajonera · Archivador=archivador · Estantería=estanteria
    Silla | Ergonómica=ergonomic · Gaming=gaming · Básica=-
    Reposacabezas ? | reposacabezas
    Apoyo lumbar ? | lumbar`};
  DETAILS['Decoración']={'*':D_COL_MAT+E_HECHO+String.raw`
    Estancia | Salón=salon · Dormitorio=dormitorio · Cocina=cocina · Baño=\bbano · Entrada=entrada|recibidor · Infantil=infantil|bebe · Exterior=exterior|jardin
    Medidas &libre`,
    'Velas y aromas':String.raw`
    Artículo | Vela=\bvela · Difusor de varillas=varilla|mikado · Difusor eléctrico=difusor|humidificador · Incienso=incienso · Ambientador=ambientador|spray · Portavelas=portavela|candelabro
    Cera | Soja=\bsoja · Abeja=abeja · Parafina=parafina · Coco=\bcoco · LED (sin llama)=\bled\b
    Aroma | Cítrico=citric|limon|naranja · Floral=floral|lavanda|rosa|jazmin · Madera=madera|sandalo|cedro · Dulce=vainilla|canela|dulce · Fresco=algodon|marin|fresc · Sin aroma=sin aroma
    Duración #h | 20 · 40 · 60 ~ (\d{2,3}) ?h(?:oras)?\b`,
    'Relojes de pared y mesa':D_COL_MAT+String.raw`
    Tipo | Pared=pared · Mesa=\bmesa|sobremesa · Despertador=despertador · Cuco o péndulo=cuco|pendulo
    Silencioso ? | silencios
    Diámetro #cm! | 25 · 35 · 60`,
    'Espejos':D_COL_MAT+E_HECHO+String.raw`
    Forma | Redondo=redond · Rectangular=rectang · Ovalado=oval · Cuerpo entero=cuerpo entero|de pie · Irregular=irregular|organic
    Con luz ? | \bled\b|con luz`,
    'Navidad y temporada':D_COL_MAT+String.raw`
    Época | Navidad=navid · Halloween=halloween · Pascua=pascua · Otoño=otono · San Valentín=valentin · Otra=-`};
  DETAILS['Espiritualidad y religión']={'*':String.raw`
    Para | Cristianismo=virgen|cristo|crucifijo|rosario|santo|san\b|biblia|belen · Budismo e hinduismo=buda|budis|ganesha|chakra|tibetan · Islam=islam|coran|oracion · Judaísmo=judi|menora|kipa · Esoterismo=tarot|runa|esoter|bruj|pendulo · Meditación=meditacion|zafu|reiki · Otro=-
    Artículo | Imagen o estatua=imagen|estatua|figura|buda · Crucifijo=crucifijo|\bcruz · Rosario o pulsera=rosario|denario · Cuadro o icono=icono|cuadro · Medalla o escapulario=medalla|escapulario · Vela o incienso=vela|incienso · Baraja o runas=tarot|baraja|runa|oraculo · Mineral=mineral|cristal|cuarzo|amatista · Cuenco tibetano=cuenco · Cojín o alfombra=cojin|zafu|alfombra · Altar=altar · Libro=libro|biblia|coran
    Material | Madera=madera · Resina=resina · Metal=metal|bronce|laton · Plata=plata · Piedra o mineral=piedra|mineral|marmol · Cerámica=ceramic|porcelana
    Tamaño #cm! | 10 · 20 · 40
    Bendecido o con certificado ? | bendecid|certificad`};
  DETAILS['Baño, jabones y spa']={'*':D_GEN+String.raw`
    Artículo | Jabón en pastilla=pastilla|jabon(?! liquid) · Gel o jabón líquido=\bgel\b|liquid · Bomba de baño=bomba|bath ?bomb · Sales=\bsales\b · Exfoliante=exfolia|scrub · Aceite=aceite · Espuma=espuma · Esponja o cepillo=esponja|cepillo|lufa · Desodorante=desodorante · Estuche=estuche|set de regalo|\bkit
    Tipo de piel | Seca=\bseca · Grasa=grasa · Sensible=sensible|atopic · Todas=-
    Ingrediente | Glicerina=glicerina · Aceite de oliva=oliva · Karité=karite · Lavanda=lavanda · Avena=avena · Carbón=carbon · Árbol del té=arbol del te|tea tree · Otro=-
    Natural o vegano ? | natural|vegan|organic
    Peso #g! | 60 · 100 · 250
    Contenido #ml! | 100 · 250 · 500`,
    'Aceites esenciales y aromaterapia':String.raw`
    Aceite | Lavanda=lavanda · Árbol del té=arbol del te|tea tree · Eucalipto=eucalipto · Menta=\bmenta · Limón=limon · Romero=romero · Mezcla=mezcla|blend|\bset\b · Otro=-
    100 % puro ? | 100 ?%|puro
    Ecológico ? | ecologic|organic|\bbio\b
    Contenido #ml! | 10 · 30 · 100`};
  DETAILS['Regalos']={'*':String.raw`
    Para | Ella=\bella\b|mujer|madre|novia|abuela · Él=\bel\b hombre|para el\b|padre|novio|abuelo|\bhombre · Pareja=pareja · Niños=nin[oa]s?|hij[oa] · Amigos=amig[oa] · Profesores=profe · Compañeros de trabajo=companero|oficina|amigo invisible · Mascotas=mascota|perro|gato · Bebés=bebe|recien nacido
    Ocasión | Cumpleaños=cumple · Aniversario=aniversario · Navidad y Reyes=navid|reyes · San Valentín=valentin · Día de la Madre=dia de la madre · Día del Padre=dia del padre · Boda=\bboda · Bautizo o comunión=bautizo|comunion · Casa nueva=casa nueva|inauguracion · Jubilación=jubilacion · Graduación=graduacion · Agradecimiento=gracias|agradecimiento · Sin motivo=-
    Tipo | Experiencia=experiencia|escapada|spa · Cesta o lote=cesta|lote|caja regalo · Personalizado=personaliz|grabad|con nombre · Humor=humor|divertid|broma · Útil=- · Recuerdo=recuerdo|foto
    Se puede personalizar ? | personaliz|grabad|con nombre
    Listo para regalar (envuelto) ? | envuelt|caja de regalo|estuche`};
  // ---------- se amplían las que ya había ----------
  Object.assign(DETAILS['Fiestas y disfraces'],{
    'Máscaras, pelucas y accesorios':String.raw`
    Pieza | Máscara=mascara|careta · Peluca=peluca · Alas=\balas\b · Capa=\bcapa · Orejas, cuernos o cola=oreja|cuerno|\bcola · Arma de atrezo=espada|arma|varita · Barba o bigote=barba|bigote · Gafas=gafas · Sombrero=sombrero
    ${D_GEN}
    Material | Látex=latex · Plástico=plastic · Tela=\btela|textil · Goma EVA=\beva\b`,
    'Maquillaje de fiesta':String.raw`
    Producto | Pintura facial=pintura|facepaint · Sangre artificial=sangre · Prótesis y látex=protesis|latex|cicatriz · Purpurina=purpurina|glitter · Lentillas=lentilla
    Al agua ? | al agua|water`,
    'Invitaciones y papelería de fiesta':String.raw`
    Pieza | Invitación=invitacion · Tarjeta=tarjeta · Etiqueta o pegatina=etiqueta|pegatina · Recordatorio=recordatorio · Menú o seating=menu|seating · Libro de firmas=firmas
    Formato | Impreso=impres|papel · Digital para imprimir=digital|descarga|imprimible
    Unidades # | 10 · 25 · 50 · 100 ~ (\d{1,3}) ?(?:uds|unidades|invitaciones|tarjetas)`,
    'Papel de regalo y envoltorios':String.raw`
    Pieza | Papel=papel · Bolsa=bolsa · Caja=\bcaja · Lazo o cinta=lazo|cinta · Relleno=relleno|viruta`});
  Object.assign(DETAILS['Complementos'],{
    'Gorros y sombreros':D_GEN+String.raw`
    Tipo | Gorra=gorra|trucker|snapback · Gorro de lana=gorro|beanie · Sombrero=sombrero|fedora|panama · Boina=boina · Pasamontañas=pasamontan|balaclava · Turbante=turbante · Pamela=pamela · Visera=visera
    Material | Lana=\blana|cashmere · Algodón=algodon · Paja=\bpaja|rafia · Fieltro=fieltro · Técnico=tecnic|gore
    Talla | Única=talla unica|ajustable · 55–56=5[56]\b · 57–58=5[78]\b · 59–60=59\b|60\b`,
    'Cinturones y tirantes':D_GEN+String.raw`
    Pieza | Cinturón=cinturon · Tirantes=tirante · Hebilla=hebilla
    Material | Piel=\bpiel\b|cuero · Lona=lona · Elástico=elastic · Sintético=sintetic|polipiel
    Ancho #mm! | 25 · 30 · 35 · 40
    Reversible ? | reversible`});
