// Comparador · 07-ajustes-categorias.js
// Parte del código de la app, que se carga en orden desde index.html (ver js/LEEME.md).
  // ---------- estado ----------
  let stT=null;
  function setStatus(txt,kind){const s=$('#status');clearTimeout(stT);if(txt&&kind!=='busy'&&kind!=='err')stT=setTimeout(()=>{s.hidden=true;},Math.min(20000,6000+txt.length*60));s.hidden=!txt;$('#statusTxt').textContent=txt||'';s.classList.toggle('done',kind!=='busy');s.classList.toggle('err',kind==='err');$('#statusClose').hidden=kind==='busy';}
  $('#statusClose').addEventListener('click',()=>setStatus(''));

  // ---------- ajustes ----------
  const ls={get(k,d){try{return localStorage.getItem(k)||d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  const cfg={get key(){return ls.get('apiKey','')},get model(){return ls.get('model','claude-haiku-4-5-20251001')},shotModel:'claude-sonnet-5-5'};
  $('#openSettings').addEventListener('click',()=>{const s=$('#settings');s.hidden=!s.hidden;setTimeout(navEnsure,0);$('#apiKey').value=cfg.key;$('#model').value=cfg.model;{const w=watchCfg();$('#watchOn').checked=w.on;$('#watchDays').value=w.days;$('#watchMax').value=w.max;}$('#bmCode').value=bookmarklet();const c=impCfg();$('#impVat').value=numIn(c.vat)||'0';$('#impFee').value=numIn(c.fee)||'0';$('#impBank').value=numIn(c.bank)||'0';});
  $('#bmCopy').addEventListener('click',async()=>{const t=bookmarklet();$('#bmCode').value=t;
    try{await navigator.clipboard.writeText(t);setStatus('Código copiado. Ahora crea el marcador en Chrome y pega el código en la URL.');}
    catch(e){$('#bmCode').select();setStatus('Mantén pulsado el cuadro de texto → Seleccionar todo → Copiar.','err');}});
  $('#saveSettings').addEventListener('click',()=>{ls.set('apiKey',$('#apiKey').value.trim());ls.set('model',$('#model').value);ls.set('watchOn',$('#watchOn').checked?'1':'0');ls.set('watchDays',String(num($('#watchDays').value)||2));ls.set('watchMax',String(num($('#watchMax').value)||6));ls.set('impVat',String(num($('#impVat').value)));ls.set('impFee',String(num($('#impFee').value)));ls.set('impBank',String(num($('#impBank').value)));$('#settings').hidden=true;render();setStatus('Ajustes guardados.');});

  // ---------- categorías y subcategorías ----------
  const TAXONOMY={
    'Ropa':['Camisetas','Polos','Blusas','Camisas','Tops','Jerséis y sudaderas','Faldas','Vestidos','Monos','Pantalones','Vaqueros','Shorts','Leggings','Abrigos','Chaquetas','Americanas','Chalecos','Ropa interior','Sujetadores','Calcetines y medias','Pijamas','Batas','Ropa de baño','Ropa deportiva','Trajes','Ropa infantil','Ropa de trabajo','Uniformes'],
    'Calzado':['Zapatos de salón','Tacones','Manoletinas y bailarinas','Merceditas','Botines','Botas de media caña','Botas altas','Botas mosqueteras','Botas camperas','Botas moteras y militares','Botas de agua','Botas de nieve','Botas','Zapatos de vestir','Mocasines','Náuticos','Alpargatas','Sandalias','Zuecos y mules','Chanclas','Playeras','Zapatillas deportivas','Zapatillas de casa','Zapatos de novia y fiesta','Calzado infantil','Calzado de trabajo','Plantillas y cordones'],
    'Complementos':['Pañuelos','Bufandas','Fulares','Gorros y sombreros','Guantes','Cinturones y tirantes','Gafas de sol','Monturas y fundas de gafas','Diademas','Accesorios de pelo','Tocados y velos','Paraguas','Corbatas y pajaritas','Abanicos','Llaveros y pines','Lanyards y portatarjetas','Parches y apliques','Delantales','Mascarillas'],
    'Bolsos y carteras':['Bolsos de mano','Bandoleras y messenger','Tote y shopper','Bolsos de fiesta','Mochilas','Riñoneras','Carteras','Tarjeteros','Monederos','Neceseres y bolsas de aseo','Bolsas de la compra','Bolsas térmicas y para comida','Bolsas de gimnasio y playa','Fundas para portátil','Maletines','Correas y organizadores'],
    'Joyería y bisutería':['Anillos','Alianzas y compromiso','Collares y colgantes','Pendientes','Pulseras y tobilleras','Conjuntos','Broches y pines','Gemelos y pisacorbatas','Piercings y joyería corporal','Joyería infantil y de comunión','Joyería de recuerdo','Joyería personalizada','Joyeros y limpieza'],
    'Relojes':['Relojes de hombre','Relojes de mujer','Relojes infantiles','Relojes de lujo','Smartwatches y pulseras de actividad','Relojes de segunda mano','Correas y accesorios de reloj'],
    'Cuidado masculino':['Cuidado de la barba','Afeitado','Aftershave','Cabello de hombre','Depilación masculina','Facial de hombre','Cuerpo y desodorante','Kits y estuches'],
    'Belleza':['Pelo','Pelucas y extensiones','Uñas','Depilación','Secadores y planchas','Tatuajes y henna','Espejos y neceseres'],
    'Baño, jabones y spa':['Jabones','Geles de baño','Sales y bombas de baño','Exfoliantes y esponjas','Aceites esenciales y aromaterapia','Desodorantes e higiene','Spa y relajación','Estuches de baño'],
    'Perfumes':['Mujer','Hombre','Unisex','Infantil','Nicho y autor','Estuches','Muestras y miniaturas','Colonias y brumas'],
    'Cosmética y cremas':['Cremas faciales','Sérums y tratamientos','Limpieza facial','Contorno de ojos','Cremas corporales','Manos y pies','Protección solar','Desmaquillantes'],
    'Maquillaje':['Prebases','Bases','Correctores','Polvos','Coloretes, bronceadores e iluminadores','Sombras de ojos','Eyeliners y lápices de ojos','Máscaras de pestañas','Cejas','Labios','Brumas fijadoras','Pestañas postizas','Brochas y esponjas','Paletas y estuches'],
    'Juguetes':['Construcción','Figuras y muñecos','SuperThings y coleccionables','Coches, pistas y vehículos','Radiocontrol y drones','Robots y programación','Ciencia y experimentos','Peluches','Primera infancia','Muñecas y accesorios','Cocinitas y oficios','Manualidades y dibujo','Disfraces','Aire libre (patinetes, bicis, pelotas)','Lanzadores de espuma','Instrumentos musicales','Libros y cómics infantiles'],
    'Pistolas':['Gas blowback','CO2','Muelle','Eléctricas'],'Revólveres':['CO2','Gas','Muelle'],'Rifles':['AEG','Francotirador','Gas (GBBR)','Escopetas','Subfusiles'],
    'Cargadores':['Pistola','Rifle','Hi-cap','Mid-cap','Low-cap'],'Munición':['BBs 6 mm','Balines 4,5 mm','Granadas y cartuchos'],'Gas y baterías':['Green gas','CO2','Baterías LiPo','Cargadores de batería'],
    'Piezas internas':['Gearbox','Hop-up','Cañones','Motores','Muelles','Engranajes','Pistón y cilindro'],'Piezas externas':['Guardamanos','Culatas','Empuñaduras','Silenciadores','Raíles'],
    'Ópticas':['Red dot','Visores','Linternas','Láser'],'Equipamiento':['Chalecos y portaplacas','Fundas y cartucheras','Protección ocular','Máscaras','Cascos','Ropa táctica','Botas tácticas','Mochilas tácticas'],
    'Electrónica':['Cables y adaptadores','Pilas y cargadores','Baterías externas','Componentes electrónicos','Arduino, ESP32 y Raspberry Pi','Sensores y módulos','Receptores y mandos','Fundas de mandos a distancia','Soldadura y herramientas','Drones','GPS y localizadores','Relojes inteligentes','Accesorios'],
    'Hogar':['Cocina','Menaje y vajilla','Colchones y descanso','Ropa de cama','Mantas y cojines','Baño y toallas','Textil hogar','Alfombras y cortinas','Limpieza','Colada y plancha','Organización','Basura y reciclaje','Escaleras'],
    'Muebles':['Salón','Dormitorio','Comedor y cocina','Oficina','Recibidor','Infantiles','Baño','Terraza y jardín','Muebles vintage','Tiradores y patas'],
    'Decoración':['Cuadros y láminas','Espejos','Relojes de pared y mesa','Velas y aromas','Jarrones y figuras','Flores y plantas artificiales','Marcos y expositores','Coronas y móviles','Navidad y temporada','Pared (papel, vinilos y tapices)'],
    'Espiritualidad y religión':['Imágenes y estatuas','Rosarios y medallas','Cuadros e iconos','Velas e inciensos','Tarot y adivinación','Minerales y amuletos','Meditación y reiki','Altares','Belenes','Libros y textos'],
    'Plantas y flores':['Plantas de interior','Plantas de exterior','Cactus y suculentas','Orquídeas','Ramos y flor cortada','Flores secas y preservadas','Plantas artificiales','Macetas decorativas','Cuidado y abonos'],
    'Plantones':['Hortícolas','Aromáticas','Frutales','Flores','De interior','De exterior','Bulbos'],
    'Semillas':['Hortícolas','Aromáticas','Flores','Frutales'],
    'Bonsái':['Prebonsái y plantones','Árboles formados','Herramientas de bonsái','Macetas y bandejas','Sustratos y abonos'],
    'Huerto':['Semillas','Plantel y plantones','Plantas aromáticas','Frutales','Plantas de interior','Plantas de exterior','Bulbos','Flores','Sustratos y tierra','Abonos y fertilizantes','Tratamientos y fitosanitarios','Riego','Herramientas','Macetas y jardineras','Mesas de cultivo','Invernaderos y túneles','Compostaje','Mallas, tutores y entutorado'],
    'Videojuegos':['Retro y clásicos','Realidad virtual','Sillas y mesas gaming','Volantes y simulación','Ediciones coleccionista','Guías y merchandising','Suscripciones y tarjetas regalo','Consolas','Mandos y accesorios'],
    'Nintendo':['Juegos Switch 2','Juegos Switch','Consolas','Mandos','Amiibo','Tarjetas de memoria','Fundas y accesorios','Nintendo Switch Online y eShop','Retro Nintendo'],
    'PlayStation':['Juegos PS5','Juegos PS4','Consolas','Mandos','PS VR','Auriculares','Almacenamiento','PlayStation Plus y tarjetas','Accesorios','Retro PlayStation'],
    'Xbox':['Juegos Xbox Series X|S','Juegos Xbox One','Consolas','Mandos','Auriculares','Almacenamiento','Game Pass y tarjetas','Accesorios','Retro Xbox'],
    'PC gaming':['Juegos','Claves y Steam','Ordenadores y portátiles gaming','Consolas portátiles (Steam Deck)','Teclados y ratones','Mandos','Auriculares','Monitores gaming','Tarjetas gráficas'],
    'Chorradas':['Gadgets','Frikadas y coleccionables','Figuras','Tazas y camisetas','Decoración friki','Artículos de broma','Regalos tontos','Llaveros y pines'],
    'Golf':['Drivers','Maderas de calle','Híbridos','Hierros','Wedges','Putters','Juegos completos','Bolas','Bolsas','Carros','Guantes','Zapatos de golf','Ropa de golf','Gorras y viseras','Telémetros y GPS','Tees y accesorios','Fundas','Redes y práctica en casa','Entrenamiento','Minigolf','Paraguas'],
    'LEGO':['Batman y DC','Marvel','Spider-Man','Star Wars','Harry Potter','Technic','Icons y Creator Expert','Ideas','City','Creator 3 en 1','Speed Champions','Ninjago','Architecture','Botanicals','Minifiguras','Piezas sueltas','Expositores y vitrinas','Iluminación LED'],
    // Lo típico de unos grandes almacenes (29 dic 2026, pedido por Carlos). Comida no.
    'Bebés':['Ropa de bebé','Pañales e higiene','Cambiadores','Bolsos de bebé','Carritos y paseo','Sillas de coche','Cunas y habitación','Biberones y lactancia','Tronas','Vajilla y comidas','Vigilabebés','Bañeras y baño','Mochilas y fulares de porteo','Hamacas y parques','Chupetes y mordedores','Juguetes de bebé','Seguridad infantil','Premamá','Canastillas y regalos de nacimiento'],
    'Bodas y celebraciones':['Vestidos de novia','Trajes de novio','Ropa de invitados','Alianzas y joyas','Zapatos y complementos','Invitaciones y papelería','Decoración y flores','Detalles para invitados','Regalos de boda','Despedidas de soltero','Fotografía y álbumes','Luna de miel','Comuniones','Bautizos','Aniversarios'],
    'Juegos':['Juegos de mesa','Puzles','Cartas coleccionables','Rol y miniaturas','Wargames (Warhammer)','Escape room y party games','Ajedrez y clásicos','Magia','Futbolín y mesas de juego'],
    'Libros de ficción':['Novela contemporánea','Novela histórica','Novela negra y suspense','Romántica y erótica','Fantasía','Ciencia ficción','Terror','Humor','Clásicos','Relatos y cuentos','Poesía','Teatro','Sagas y estuches','Ficción en otros idiomas'],
    'Libros de no ficción':['Historia','Biografías y memorias','Ciencia y divulgación','Informática y tecnología','Economía y empresa','Autoayuda y espiritualidad','Psicología','Filosofía y ensayo','Política y sociedad','Derecho','Medicina y salud','Cocina','Guías de viaje y mapas','Arte, cine y fotografía','Arquitectura y diseño','Deportes','Militar y estrategia','Huerto, jardín y naturaleza','Manualidades y aficiones','Pasatiempos y acertijos'],
    'Libros infantiles y juveniles':['0 a 2 años','3 a 4 años','5 a 6 años','7 a 9 años','10 a 12 años','Juvenil','Romantasy y fantasía juvenil','Cuentos clásicos','Actividades, pegatinas y colorear','Aprender a leer','En inglés y otros idiomas'],
    'Cómic y manga':['Manga','Superhéroes','Novela gráfica','Cómic europeo','Cómic de humor','Cómic infantil y juvenil','Tebeos clásicos','Libros de ilustración'],
    'Libros de texto, idiomas y formación':['Libros de texto','Idiomas','Oposiciones','Universidad y FP','Cuadernos y refuerzo','Diccionarios'],
    'Música (CD y vinilo)':['Vinilos','CD','Cajas y ediciones especiales','DVD y Blu-ray musicales','Casetes','Tocadiscos y accesorios'],
    'Instrumentos musicales':['Guitarras y bajos','Teclados y pianos','Percusión y baterías','Viento','Violines y cuerda','Ukeleles','Amplificadores y efectos','DJ y producción','Micrófonos y grabación','Cuerdas, púas y accesorios','Partituras y métodos'],
    'Películas y series':['Películas','Series de TV','Infantil y animación','Anime','Cine clásico y de autor','Steelbooks y coleccionista','Packs y sagas','Documentales','Merchandising y pósteres'],
    'Arte':['Óleo y acrílico','Acuarela','Dibujo y lápices','Rotuladores y caligrafía','Pinceles y espátulas','Lienzos y caballetes','Papel y blocs','Escultura y modelado','Grabado y serigrafía','Marcos'],
    'Obras de arte':['Pintura','Dibujos e ilustraciones','Láminas y pósteres','Grabados y serigrafías','Fotografía artística','Escultura','Vidrio y mosaico','Cerámica artística','Arte textil y tapices','Collage y técnica mixta','Muñecas y figuras artísticas'],
    'Manualidades':['Diamond painting','Marquetería','Hama Beads y Pyssla','Fofuchas y goma EVA','Scrapbooking','Bisutería y abalorios','Resina epoxi','Velas y jabones','Arcilla polimérica','Cerámica','Marroquinería','Papel y origami','Pintar por números','Decoupage y restauración','Corte y vinilo (Cricut)','Mosaico','Pirograbado','Macramé','Cestería','Tintes y estampación','Encuadernación','Flores secas y prensadas','Metal y esmaltado','Vidrio y vitral','Miniaturas y casitas','Manualidades infantiles','Kits creativos','Moldes y sellos','Pegamentos y herramientas'],
    'Labores y costura':['Ganchillo','Amigurumi','Punto','Lanas y algodones','Agujas y ganchillos','Punto de cruz y bordado','Telas','Hilos y mercería','Máquinas de coser','Patchwork','Fieltro','Telar e hilado','Tapizado','Botones, cremalleras y parches','Patrones y libros','Costureros y accesorios'],
    'Fiestas y disfraces':['Disfraces','Máscaras, pelucas y accesorios','Maquillaje de fiesta','Globos y decoración','Cumpleaños','Halloween','Carnaval','Vajilla de fiesta','Tartas y repostería creativa','Invitaciones y papelería de fiesta','Papel de regalo y envoltorios','Juegos y piñatas'],
    'Funko Pop':['Marvel','DC','Star Wars','Disney','Harry Potter','Manga y anime','Cine y series','Videojuegos','Música','Deportes','Packs, Moments y Deluxe','Llaveros y mini','Protectores y vitrinas'],
    'Figuras de colección':['Manga y anime','Cine y series','Marvel y DC','Videojuegos','Figuras de acción','Estatuas y bustos','Escala real','Peluches de colección','Katanas y réplicas de atrezo'],
    'Numismática':['Monedas españolas','Euros y ecus','Monedas del mundo','Monedas antiguas (romanas, medievales)','Colección moderna y temáticas','Oro y plata de inversión','Billetes','Sets y carteras oficiales','Álbumes, cápsulas y material'],
    'Filatelia':['Sellos de España','Sellos del mundo','Hojitas y minipliegos','Sobres primer día e historia postal','Colecciones y lotes de sellos','Tarjetas postales','Álbumes y material'],
    'Medallas e insignias':['Medallas militares','Condecoraciones','Medallas conmemorativas','Medallas religiosas','Medallas deportivas','Insignias y pins','Parches y emblemas','Estuches y expositores'],
    'Efectos militares':['Uniformes y prendas','Cascos','Armas blancas','Armas inutilizadas y réplicas decorativas','Vainas y munición inerte','Equipo de campaña y correajes','Cinturones y hebillas','Documentos, fotos y propaganda','Banderas y metopas'],
    'Cromos y cartas coleccionables':['Cromos y álbumes','Trading cards','Pokémon','Magic','Yu-Gi-Oh! y otros TCG','Fundas, carpetas y cajas'],
    'Antigüedades':['Muebles','Porcelana y cerámica','Relojes antiguos','Religiosas','Técnicas y científicas','Pintura y escultura','Lámparas','Cristal y plata','Documentos y carteles'],
    'Coleccionismo':['Minerales y fósiles','Relojes de colección','Plumas y mecheros','Detectores de metales','Vitrinas y expositores'],
    'Modelismo y radiocontrol':['Aeromodelismo','Helicópteros RC','Drones y FPV','Coches RC','Barcos RC','Emisoras y receptores RC','Motores, variadores y servos','Baterías y cargadores RC'],
    'Slot (Scalextric)':['Circuitos completos','Coches de slot','Pistas y accesorios de pista','Mandos y fuentes','Digital y cronometraje','Motores, coronas y piñones','Chasis, guías y trencillas','Neumáticos y llantas','Carrocerías y decoración','Herramientas y mantenimiento'],
    'Maquetas':['Aviones','Helicópteros','Tanques y vehículos militares','Barcos y submarinos','Coches','Motos','Camiones','Ciencia ficción y espacio','Gunpla y mechas','Maquetas de madera','Maquetas de metal','Maquetas de cartón','Book nook, casas y edificios','Figuras y soldados','Dioramas y vegetación','Calcas, fotograbados y mejoras','Vitrinas'],
    'Pinturas y herramientas de modelismo':['Pinturas acrílicas','Esmaltes y lacas','Sprays e imprimaciones','Lavados, pigmentos y envejecido','Barnices','Rotuladores','Aerógrafos y compresores','Pinceles','Pegamentos y masillas','Herramientas de corte','Lijas y abrasivos','Lupas y soportes'],
    'Miniaturas a escala':['Coches en miniatura','Motos en miniatura','Camiones y autobuses','Aviones en miniatura','Tractores y maquinaria','Fórmula 1 y competición'],
    'Trenes y maquetas ferroviarias':['Cajas de iniciación','Locomotoras','Vagones','Vías y desvíos','Control digital y transformadores','Edificios y paisaje','Recambios de tren'],
    'Papelería y oficina':['Bolígrafos y plumas','Cuadernos y agendas','Material escolar','Mochilas escolares','Archivo y carpetas','Sillas y mesas de oficina','Accesorios de escritorio','Impresión y tinta','Plastificar, encuadernar y destruir'],
    'Móviles y tablets':['Móviles','Tablets','Fundas y protectores','Cargadores','Soportes','Recambios'],
    'Informática':['Portátiles','Sobremesa','Monitores','Teclados y ratones','Componentes de PC','Almacenamiento','Redes y wifi','Impresoras','Software','Impresión 3D'],
    'Imagen y sonido':['Televisores','Proyectores','Barras de sonido','Altavoces','Auriculares','Alta fidelidad','Reproductores y TV Box','Soportes de TV'],
    'Fotografía':['Cámaras réflex y sin espejo','Cámaras compactas','Cámaras instantáneas','Cámaras de acción','Objetivos','Flashes e iluminación','Trípodes y estabilizadores','Filtros','Tarjetas de memoria','Bolsas y mochilas','Baterías y cargadores','Fondos y estudio','Álbumes y marcos'],
    'Telescopios':['Ecuatoriales (giran con el cielo)','Altazimutales GoTo (siguen solos)','Altazimutales manuales','Dobson','Inteligentes','Refractores','Reflectores Newton','Schmidt-Cassegrain','Maksutov','Ritchey-Chrétien','Tubos ópticos','Iniciación e infantiles'],
    'Monturas de telescopio':['Ecuatoriales','Altazimutales','Star trackers','Cuñas ecuatoriales','Trípodes y pilares','Motores','Contrapesos','Accesorios de montura'],
    'Accesorios de telescopio':['Oculares y portaoculares','Lentes Barlow','Buscadores','Filtros de 1,25" (31,8 mm)','Filtros de 2" (50,8 mm)','Filtros de colores','Reductores de focal','Prismas y diagonales','Cabezales binoculares','Enfocadores','Adaptadores y extensores','GPS y alineación automática','Módulos wifi','Cables y programas','Baterías y alimentación','Parasoles, tapas y fundas','Láser','Linternas rojas','Maletas y bolsas','Kits y packs','Otros accesorios'],
    'Astrofotografía':['Cámaras planetarias','Cámaras de cielo profundo','Guiado','Control del equipo','Ruedas portafiltros','Rotadores','Calibración y flats','Máscaras de enfoque','Antirrocío y refrigeración','Adaptadores y anillas','Otros accesorios'],
    'Observación solar':['Telescopios solares','Filtros solares','Gafas de eclipse','Accesorios solares'],
    'Prismáticos y monoculares':['Prismáticos astronómicos','Prismáticos de naturaleza','Compactos','Estabilizados','Monoculares y catalejos','Telescopios terrestres','Telémetros','Visión nocturna y térmica','Trípodes y soportes','Rótulas y cabezales','Accesorios de prismáticos'],
    'Microscopía':['Microscopios','Microscopios digitales y USB','Microscopía médica','Lupas','Cámaras de microscopía','Preparaciones y portaobjetos','Material de laboratorio','Accesorios de microscopía'],
    'Mantenimiento de telescopio':['Colimadores','Limpieza','Herramientas','Recambios','Servicio de taller'],
    'Espectrografía y fotometría':['Espectrógrafos','Fotómetros','Medidores de cielo (SQM)','Accesorios'],
    'Observatorios':['Cúpulas','Casetas','Pilares','Automatización y meteo'],
    'Regalos y libros de astronomía':['Regalos con estilo','Para los más pequeños','Material didáctico','Decoración','Libros y atlas','Planisferios y mapas'],
    'Radio':['Walkies','Emisoras','Antenas','Baterías y cargadores de radio','Micrófonos y auriculares','Cables y programación','Receptores','Fundas y accesorios de radio'],
    'Domótica':['Home Assistant y servidores','Centralitas y pasarelas (Zigbee, Z-Wave, Matter)','Sensores de movimiento y presencia','Sensores de puerta y ventana','Sensores de temperatura y humedad','Sensores de agua, humo y gas','Sensores','Enchufes e interruptores','Relés y módulos (Shelly, Sonoff)','Medidores de consumo','Bombillas inteligentes','Tiras LED y controladores','Termostatos y válvulas','Mandos infrarrojos y botones','Cámaras','Timbres y cerraduras inteligentes','Persianas y motores','Riego inteligente','Altavoces inteligentes','Pantallas y paneles','Estaciones meteorológicas','Baterías y recambios'],
    'Electricidad':['Cables y mangueras','Mecanismos y enchufes','Cuadros y protecciones','Bornes y conectores (Wago)','Canaletas y tubos','Regletas y alargadores','Fuentes de alimentación','Transformadores','Relés y contactores','Medidores y polímetros','Energía solar','SAI y baterías'],
    'Química y laboratorio':['Reactivos y compuestos','Disolventes','Ácidos y bases','Material de vidrio','Balanzas y medición','Protección y guantes','Envases y etiquetas'],
    'Náutica y kayak':['Kayaks y canoas','Palas y remos','Chalecos salvavidas','Ropa y neopreno','Bolsas estancas','Transporte y carros de kayak','Accesorios de kayak','Embarcaciones y motores','Electrónica náutica','Cabos, anclas y amarre','Mantenimiento náutico'],
    'Regalos personalizados':['Tazas','Camisetas y ropa','Fotos y lienzos','Grabados y placas','Llaveros','Cojines y textil','Impresión 3D a medida','Otros'],
    'Regalos':['Para ella','Para él','Para niños','Para parejas','Para amigos','Para profesores','Para mascotas','Cumpleaños','Aniversario','Navidad y Reyes','San Valentín','Día de la Madre','Día del Padre','Casa nueva','Cestas y lotes','Regalos de última hora'],
    'Pegatinas y vinilos':['Pegatinas','Vinilos decorativos','Vinilos para coche','Parches','Etiquetas','Imanes','Papel y material para hacerlas'],
    'Seguridad del hogar':['Cámaras de vigilancia','Alarmas','Cerraduras','Videoporteros','Cajas fuertes','Detectores de humo y gas'],
    'Electrodomésticos':['Lavado y secado','Frigoríficos y congeladores','Hornos y microondas','Lavavajillas','Aspiradores y robots','Cafeteras','Freidoras de aire','Robots de cocina','Plancha','Climatización','Pequeño electrodoméstico'],
    'Iluminación':['Lámparas de techo','Lámparas de mesa y pie','Bombillas','Tiras LED','Exterior','Linternas de hogar'],
    'Herramientas y bricolaje':['Martillos y mazas','Destornilladores y llaves','Alicates y tenazas','Sierras manuales','Sierras eléctricas','Taladros y atornilladores','Martillos percutores','Multiherramienta (Dremel)','Amoladoras y radiales','Lijadoras','Fresadoras y cepillos','Pistolas de calor y clavadoras','Brocas, discos y puntas','Accesorios de Dremel','Medición y nivel láser','Cúteres y corte','Sargentos y tornillos de banco','Soldadura','Compresores y aire','Baterías de herramienta','Escaleras','Bancos de trabajo','Cajas y almacenaje'],
    'Ferretería':['Tornillos, tuercas y arandelas','Tacos y anclajes','Clavos y grapas','Bisagras y herrajes','Tiradores y pomos','Cerrajería y candados','Cadenas, cables y cuerdas','Ruedas y guías','Perfiles y chapas','Escuadras y soportes','Muelles e imanes','Abrazaderas y bridas','Buzones y señalización'],
    'Fontanería':['Grifos','Tubos y racores','Válvulas y llaves','Sifones y desagües','Cisternas y sanitarios','Calentadores','Filtros de agua','Juntas y teflón','Herramientas de fontanero'],
    'Pinturas y adhesivos':['Pintura de pared','Esmaltes y barnices','Espráis','Brochas y rodillos','Imprimaciones y masillas','Lijas','Colas y adhesivos','Siliconas y selladores','Cintas'],
    'Protección laboral':['Guantes','Gafas y pantallas','Mascarillas','Protección auditiva','Cascos','Calzado de seguridad','Ropa de trabajo','Arneses y anticaídas'],
    'Cocina':['Cuchillos y afiladores','Ollas y cacerolas','Sartenes y planchas','Moldes y repostería','Utensilios de chef','Tablas y corte','Básculas y termómetros','Vacío y conservación','Cocción a baja temperatura','Sifones y cocteleras','Vajilla y cristalería','Cubertería','Ropa de cocinero','Maquinaria profesional'],
    // Bodega: pensada para la lista de deseos (gama alta); la gama sale sola del precio
    'Vinos':['Tintos','Blancos','Rosados','Generosos y dulces','Vinos de guarda y colección','Naturales y orange wine','Vinos sin alcohol','Estuches y lotes de vino'],
    'Champagne y espumosos':['Champagne','Cava','Corpinnat','Prosecco','Otros espumosos'],
    'Whisky':['Escocés de malta (single malt)','Escocés blended','Irlandés','Bourbon y rye','Japonés','Español y resto del mundo','Ediciones limitadas y colección'],
    'Ron':['Añejo y solera','Agrícola','Blanco','Especiado','Ediciones limitadas y colección'],
    'Ginebra':['London Dry','Premium y de autor','Envejecida y Old Tom','Afrutada y sloe'],
    'Vodka':['Clásico','Premium','Aromatizado'],
    'Tequila y mezcal':['Tequila blanco','Tequila reposado','Tequila añejo','Tequila extra añejo','Tequila cristalino','Mezcal','Sotol y raicilla'],
    'Brandy, coñac y armañac':['Brandy de Jerez','Coñac','Armañac','Calvados','Pisco, grappa y orujo'],
    'Licores, vermut y aperitivos':['Vermut','Licores de hierbas','Cremas de licor','Anís y pacharán','Aperitivos y amargos','Absenta','Sake y licores asiáticos'],
    'Cerveza artesana':['IPA y lupuladas','Negras y stout','Trapistas y de abadía','Trigo y ácidas','Envejecidas en barrica','Packs y calendarios'],
    'Accesorios de bodega':['Vinotecas','Copas y vasos','Decantadores y aireadores','Sacacorchos','Conservación (vacío y argón)','Coctelería','Botelleros y muebles bar','Humidores y puros'],
    'Electroestimulación (Compex)':['Aparatos','Electrodos','Cables y pinzas','Baterías y cargadores','Geles y cremas','Fundas y accesorios'],
    'Nutrición deportiva':['Proteínas','Creatina y aminoácidos','Geles y barritas','Hidratación y sales','Vitaminas y minerales','Batidoras y botellas'],
    'Jardín y terraza':['Muebles de exterior','Barbacoas','Piscinas y spa','Cortacéspedes y maquinaria','Sombrillas y toldos','Iluminación solar','Casetas y arcones','Decoración de jardín'],
    'Perros':['Pienso y comida','Snacks y premios','Comederos y fuentes','Higiene y peluquería','Salud y antiparasitarios','Camas y casetas','Transportines y viaje','Collares, correas y arneses','Ropa de mascota','Juguetes','Adiestramiento','Localizadores GPS','Bolsas y empapadores','Muebles y escaleras','Urnas y recuerdos'],
    'Gatos':['Pienso y comida','Snacks y premios','Comederos y fuentes','Arena y areneros','Rascadores y árboles','Higiene y peluquería','Salud y antiparasitarios','Camas y casetas','Transportines y viaje','Collares, correas y arneses','Juguetes','Localizadores GPS','Puertas y redes de seguridad','Muebles y escaleras','Urnas y recuerdos'],
    'Aves':['Pienso y comida','Jaulas y voladeras','Comederos y fuentes','Perchas y nidos','Juguetes','Salud y antiparasitarios','Higiene y peluquería'],
    'Peces y acuarios':['Acuarios y peceras','Pienso y comida','Filtros y bombas','Iluminación de acuario','Calentadores','Plantas, grava y decoración','Tratamiento del agua','Estanques'],
    'Roedores, conejos y hurones':['Pienso y comida','Heno y lecho','Jaulas y parques','Comederos y fuentes','Juguetes','Casitas y túneles','Transportines y viaje','Salud y antiparasitarios','Higiene y peluquería'],
    'Reptiles y exóticas':['Terrarios','Erizos, petauros y otras exóticas','Iluminación y calor','Pienso y comida','Sustrato y decoración','Humedad y control','Salud y antiparasitarios'],
    'Caballos y granja':['Pienso y comida','Monturas y arreos','Higiene y peluquería','Salud y antiparasitarios','Gallineros y corrales','Cercados','Apicultura'],
    'Navidad':['Árboles y belenes','Luces','Adornos','Calendarios de adviento','Cestas y regalos'],
    'Salud y bienestar':['Tensiómetros y termómetros','Básculas','Masaje','Higiene dental','Ortopedia y sujeción','Botiquín','Gafas y lentillas','Descanso'],
    'Maletas':['Maletas de cabina','Maletas medianas','Maletas grandes','Juegos de maletas','Maletas infantiles','Portatrajes'],
    'Bolsas y mochilas de viaje':['Bolsas de viaje','Mochilas de cabina','Mochilas de viaje','Neceseres','Riñoneras y portadocumentos'],
    'Accesorios de viaje':['Organizadores de maleta','Cojines de cuello','Adaptadores de enchufe','Candados y básculas','Etiquetas y fundas de maleta','Antifaces, tapones y mantas','Botes para líquidos','Otros accesorios'],
    'Guías y mapas':['Guías de viaje','Mapas','Diarios y cuadernos de viaje'],
    'Coches':['Coches nuevos y de ocasión','Coches clásicos','Accesorios de coche','Recambios y piezas','Electrónica de coche','Neumáticos','Limpieza de coche','Audio y GPS de coche','Aceites y líquidos'],
    'Motos':['Naked y streetfighter','Sport (R)','Sport turismo','Gran turismo','Trail y adventure','Enduro','Motocross (cross)','Trial','Supermotard','Scrambler','Chopper','Bobber','Custom y cruiser','Café racer y clásicas','Scooter','Ciclomotores','Eléctricas','Minimotos e infantiles'],
    'Equipación de moto':['Cascos de moto','Accesorios de casco','Chaquetas de moto','Pantalones de moto','Vaqueros de moto','Monos de moto','Guantes de moto','Botas y calzado de moto','Protecciones','Airbags','Impermeables','Térmicos y cubrecuellos','Equipación off-road','Gafas off-road','Bolsas y mochilas de moto','Ropa casual','Limpieza de cascos y ropa'],
    'Accesorios de moto':['Maletas y baúles','Alforjas y bolsas de depósito','Anclajes y herrajes','Antirrobos','Intercomunicadores','GPS y soportes de móvil','Cúpulas y protección de la moto','Puños calefactables, manoplas y cubrepiernas','Caballetes, herramientas y manómetros','Fundas de moto','Pulpos y redes','Adhesivos','Limpieza de moto'],
    'Recambios de moto':['Neumáticos de moto','Escapes y colectores','Aceites, líquidos y filtros','Frenos','Transmisión y arrastre','Suspensión y dirección','Baterías','Bujías','Manillares, puños y mandos','Luces e intermitentes','Retrovisores, asientos y estriberas'],
    'Quads y buggies':['Quad deportivo','Quad utilitario (ATV)','Buggy y side by side (UTV)','Quad infantil','Quad eléctrico','Recambios y accesorios de quad'],
    'Movilidad':['Patinetes eléctricos','Bicis eléctricas','Recambios y accesorios','Candados'],
    'Running y atletismo':['Zapatillas de running','Zapatillas de trail','Zapatillas de clavos','Ropa de running','Relojes y pulsómetros','Mochilas, cinturones e hidratación','Material de atletismo','Marcha nórdica'],
    'Fitness, cardio y musculación':['Pesas y mancuernas','Discos y barras','Máquinas de cardio','Bancos, jaulas y multiestación','Gomas, combas y accesorios','Cross training y calistenia','Ropa de fitness','Zapatillas de gimnasio','Suelos y organización','Recambios de máquinas'],
    'Yoga, pilates y gimnasia':['Yoga','Pilates','Gimnasia rítmica','Gimnasia deportiva (artística)','Gimnasia escolar y psicomotricidad','Ropa y maillots'],
    'Pádel, tenis y raqueta':['Pádel','Tenis','Bádminton','Tenis de mesa','Pickleball','Squash, frontón y otras','Pelota vasca','Calzado de raqueta','Paleteros y raqueteros'],
    'Fútbol':['Botas de fútbol','Balones','Camisetas y equipaciones','Ropa y ropa térmica','Portero','Porterías','Material de entrenamiento','Fútbol sala','Fútbol playa','Árbitro','Bolsas y mochilas'],
    'Deportes de equipo':['Baloncesto','Balonmano','Voleibol y vóley playa','Rugby','Fútbol americano','Béisbol y softball','Hockey hierba','Hockey sobre patines y hielo','Floorball','Waterpolo'],
    'Esquí y nieve':['Esquís y fijaciones','Botas de esquí','Snowboard','Esquí de travesía y fondo','Ropa de esquí','Cascos y gafas de nieve','Bastones y protecciones','Seguridad en nieve','Raquetas de nieve','Trineos','Fundas y portaesquís','Après-ski'],
    'Natación y piscina':['Bañadores','Gafas de natación','Gorros y accesorios','Material de entrenamiento','Aguas abiertas y neopreno','Natación infantil y bebé','Aquagym','Chanclas y escarpines','Toallas y albornoces','Hinchables y piscina'],
    'Surf y deportes de agua':['Surf y bodyboard','Paddle surf','Kitesurf y windsurf','Wakeboard y esquí acuático','Snorkel, buceo y apnea','Pesca submarina','Neoprenos y licras','Sombrillas y sillas de playa'],
    'Boxeo y artes marciales':['Boxeo','Kickboxing y muay thai','MMA','Judo','Kárate','Taekwondo','Jiu jitsu','Aikido y kendo','Esgrima','Sacos y protecciones','Defensa personal'],
    'Patinaje, skate y scooter':['Patines en línea','Patines de cuatro ruedas','Patinaje sobre hielo','Skate','Longboard y surfskate','Scooters y patinetes infantiles','Cascos y protecciones','Ruedas y recambios'],
    'Tiro, dardos y juegos de precisión':['Tiro con arco','Tiro deportivo','Dardos','Billar','Bolos y petanca','Cometas y juegos al aire libre'],
    'Equitación':['Sillas y mantillas','Cabezadas y riendas','Mantas y protectores','Ropa del jinete','Cascos y seguridad','Botas y polainas','Cuidado del caballo','Doma y salto'],
    'Caza':['Ropa de caza','Botas de caza','Óptica de caza','Fundas y cartucheras','Reclamos y señuelos','Puestos y camuflaje','Cuchillos','Perros de caza','Protección auditiva'],
    'Ropa y calzado deportivo':['Zapatillas deportivas','Zapatillas para caminar','Camisetas y tops','Pantalones y mallas','Sudaderas y chaquetas','Ropa interior y térmica','Ropa deportiva infantil','Bolsas y mochilas de deporte','Gorras y gafas deportivas'],
    'Electrónica deportiva':['Relojes deportivos','Pulsómetros','GPS','Auriculares deportivos','Cámaras de acción','Frontales y linternas','Básculas','Energía y carga'],
    'Recuperación y sujeciones':['Pistolas de masaje','Rodillos y masaje','Rodilleras','Tobilleras','Muñequeras y coderas','Fajas y lumbares','Vendajes y kinesio','Compresión','Frío y calor'],
    'Deportes':['Triatlón','Deporte adaptado','Circo y malabares','Árbitro y entrenador','Trofeos y medallas','Otros deportes'],
    'Baile y danza':['Ballet','Flamenco y sevillanas','Baile de salón y latino','Danza moderna y contemporánea','Hip hop y urbano','Zapatillas y zapatos de baile','Maillots, tutús y ropa','Accesorios'],
    'Ciclismo':['Bicicletas','Bicicletas eléctricas','Bicicletas infantiles','BMX','Cascos y gafas','Ropa de ciclismo','Zapatillas de ciclismo','Ruedas y cubiertas','Componentes y transmisión','Luces y ciclocomputadores','Rodillos','Herramientas y mantenimiento','Bolsas y bikepacking','Bidones y nutrición','Portabicis','Remolques y sillas infantiles','Candados de bici'],
    'Montaña y senderismo':['Mochilas de montaña','Ropa de montaña','Botas de montaña','Zapatillas y sandalias de trekking','Bastones','Escalada','Alpinismo','Barranquismo','Vivac','GPS y brújulas','Frontales','Hidratación','Comida de montaña','Navajas y multiherramienta','Supervivencia','Marcha nórdica'],
    'Camping y acampada':['Tiendas de campaña','Sacos de dormir','Esterillas y colchones','Hornillos y cocina','Neveras portátiles','Mesas y sillas','Linternas y faroles','Toldos y avancés','Hamacas','Menaje de camping','Agua y aseo','Energía y baterías','Caravana y furgoneta'],
    'Pesca':['Cañas','Carretes','Señuelos y anzuelos','Sedales','Cajas y accesorios','Ropa de pesca'],
    'Tarjetas regalo':['Tiendas','Experiencias','Suscripciones']};
  // Departamentos: agrupan las categorías en la hoja «¿En qué categoría va?» y son la sección de las nuevas.
  const DEPTS=[['👕','Moda',['Ropa','Calzado','Bolsos y carteras','Complementos']],['💎','Joyería y relojes',['Joyería y bisutería','Relojes']],['🧳','Viaje',['Maletas','Bolsas y mochilas de viaje','Accesorios de viaje','Guías y mapas']],['💄','Belleza y perfumería',['Maquillaje','Perfumes','Cosmética y cremas','Cuidado masculino','Belleza','Baño, jabones y spa']],['🧸','Niños y juegos',['Bebés','Juguetes','Juegos','LEGO']],['🎮','Videojuegos',['Nintendo','PlayStation','Xbox','PC gaming','Videojuegos']],
    ['📷','Foto, imagen y sonido',['Fotografía','Imagen y sonido']],['🔭','Astronomía y óptica',['Telescopios','Monturas de telescopio','Accesorios de telescopio','Astrofotografía','Observación solar','Prismáticos y monoculares','Microscopía','Mantenimiento de telescopio','Espectrografía y fotometría','Observatorios','Regalos y libros de astronomía']],
    ['💻','Tecnología',['Móviles y tablets','Informática','Electrónica','Radio','Domótica']],
    ['🏠','Casa',['Hogar','Muebles','Decoración','Espiritualidad y religión','Electrodomésticos','Iluminación','Seguridad del hogar','Navidad']],['🐾','Mascotas',['Perros','Gatos','Aves','Peces y acuarios','Roedores, conejos y hurones','Reptiles y exóticas','Caballos y granja']],['🍳','Cocina',['Cocina']],['🍷','Bodega',['Vinos','Champagne y espumosos','Whisky','Ron','Ginebra','Vodka','Tequila y mezcal','Brandy, coñac y armañac','Licores, vermut y aperitivos','Cerveza artesana','Accesorios de bodega']],
    ['🔧','Ferretería y bricolaje',['Ferretería','Herramientas y bricolaje','Electricidad','Fontanería','Pinturas y adhesivos','Protección laboral']],
    ['🌱','Huerto y jardín',['Plantas y flores','Huerto','Plantones','Semillas','Bonsái','Jardín y terraza']],['🩺','Salud',['Salud y bienestar','Recuperación y sujeciones','Electroestimulación (Compex)','Nutrición deportiva']],['⚽','Deporte',['Montaña y senderismo','Camping y acampada','Ciclismo','Running y atletismo','Fitness, cardio y musculación','Yoga, pilates y gimnasia','Pádel, tenis y raqueta','Fútbol','Deportes de equipo','Golf','Esquí y nieve','Natación y piscina','Surf y deportes de agua','Náutica y kayak','Pesca','Caza','Boxeo y artes marciales','Patinaje, skate y scooter','Tiro, dardos y juegos de precisión','Equitación','Baile y danza','Ropa y calzado deportivo','Electrónica deportiva','Deportes']],
    ['📚','Libros, música y cine',['Libros de ficción','Libros de no ficción','Libros infantiles y juveniles','Cómic y manga','Libros de texto, idiomas y formación','Música (CD y vinilo)','Instrumentos musicales','Películas y series']],['🎨','Arte, papelería y ocio',['Arte','Obras de arte','Manualidades','Labores y costura','Papelería y oficina','Química y laboratorio','Fiestas y disfraces','Bodas y celebraciones','Chorradas','Regalos','Regalos personalizados','Pegatinas y vinilos','Tarjetas regalo']],['🏁','Modelismo y hobbies',['Slot (Scalextric)','Maquetas','Pinturas y herramientas de modelismo','Miniaturas a escala','Trenes y maquetas ferroviarias','Modelismo y radiocontrol','Funko Pop','Figuras de colección']],['🏺','Coleccionismo',['Numismática','Filatelia','Medallas e insignias','Efectos militares','Cromos y cartas coleccionables','Antigüedades','Coleccionismo']],['🚗','Motor',['Coches','Motos','Equipación de moto','Accesorios de moto','Recambios de moto','Quads y buggies','Movilidad']],
    ['🎯','Airsoft',['Pistolas','Revólveres','Rifles','Cargadores','Munición','Gas y baterías','Piezas internas','Piezas externas','Ópticas','Equipamiento']]];
  const DEPT_OF=new Map(DEPTS.flatMap(([,n,l])=>l.map(c=>[c,n])));
  // Las que ya existían conservan su sección de siempre (reglas de 32-secciones.js); solo las nuevas toman la de su departamento.
  const SEC_KEEP=new Set(['Ropa','Calzado','Complementos','Juguetes','LEGO','Videojuegos','Electrónica','Radio','Hogar','Huerto','Plantones','Semillas','Bonsái','Golf','Chorradas','Pistolas','Revólveres','Rifles','Cargadores','Munición','Gas y baterías','Piezas internas','Piezas externas','Ópticas','Equipamiento']);
  const ROPA_RE=/^(ropa|calzado|complementos|belleza)$/i;
  function subsFor(cat){const k=Object.keys(TAXONOMY).find(x=>norm(x)===norm(cat));return k?TAXONOMY[k]:[];}
  function subsUsed(cat){return [...new Set(items.filter(i=>catOf(i)===cat&&clean(i.sub)).map(i=>clean(i.sub)))];}
  // ---------- ficha técnica de armas / réplicas ----------
  // [clave, etiqueta, ejemplo, opciones fijas (opcional), varias a la vez (opcional)]. Con opciones se elige de una lista;
  // si un dato guardado no está en la lista, se conserva como opción más.
  const SN=['Sí','No'];
  const SPECS=[['system','Sistema','',['Eléctrica (AEG)','Eléctrica (AEP)','Gas con blowback (GBB)','Gas sin blowback (NBB)','CO₂','HPA (aire a presión)','Muelle','Gas o CO₂ (dual)']],
    ['gas','Gas compatible','',['Green gas','Top gas / Red gas','Black gas','Propano (con adaptador)','CO₂ 12 g','CO₂ 88/90 g','HPA'],1],
    ['shotsPerFill','Disparos por carga/cápsula','≈40'],
    ['battery','Batería: tipo','',['LiPo','Li-ion','LiFe','NiMH','Pilas']],
    ['batVolt','Batería: voltaje','',['7,4 V (LiPo 2S)','11,1 V (LiPo 3S)','6,6 V (LiFe 2S)','9,9 V (LiFe 3S)','8,4 V (NiMH 7 celdas)','9,6 V (NiMH 8 celdas)','1,5 V','3,7 V']],
    ['batCap','Batería: capacidad','1200 mAh'],
    ['batC','Batería: descarga (C)','',['15C','20C','25C','30C','35C','40C','50C','60C']],
    ['batPlug','Batería: conector','',['Mini Tamiya','Deans (T-plug)','XT30','XT60']],
    ['batForm','Batería: formato','',['Stick','Nunchuck (2 cuerpos)','Butterfly','Buffer tube','Brick / PEQ']],
    ['cellType','Pilas: tipo','',['AAA','AA','CR123A','CR2032','9 V','18650']],
    ['cellCount','Pilas: número','2'],
    ['batIncl','Batería incluida','',['Sí','No','Opcional (pack)']],
    ['chargerIncl','Cargador incluido','',SN],
    ['fps','Velocidad (FPS)','350 o 120-250'],['ms','Velocidad de salida (m/s)','135 o 90-110'],['joules','Potencia máxima (J)','1,14 o 0,5-1,5'],
    ['stock','Culata','',['Fija','Plegable / abatible','Retráctil / telescópica','Plegable y retráctil','Ajustable (carrillera / cantonera)','Bullpup','Sin culata']],
    ['rails','Raíles','',SN],
    ['railType','Tipo de raíl','',['Picatinny / RIS 20 mm','Weaver','Cola de milano 11 mm','KeyMod','M-LOK','Raíl inferior (linterna)'],1],
    ['license','Licencia oficial','',['Sí (marcajes oficiales)','No (sin licencia)']],['oem','Fabricado por','KWC'],['blowback','Blowback','',SN],['caliber','Calibre','',['6 mm BB','8 mm BB','4,5 mm (balín)','4,5 mm acero (BB)','5,5 mm','40 mm (granada)']],['hopup','Hop-up','',['Ajustable','Fijo','No']],['fireMode','Modo de disparo','',['Semi','Semi y Full','Semi, ráfaga y Full','Cerrojo (bolt)','Tiro a tiro','Doble acción','Simple y doble acción'],1],
    ['material','Material','Metal'],['body','Material cuerpo/receiver','Metal'],['length','Longitud','216 mm'],['weight','Peso','818 g'],['barrel','Cañón interior','100 mm'],
    ['magCap','Capacidad del cargador','15 rds'],['magType','Tipo de cargador','',['Low-cap','Mid-cap','Hi-cap','Cápsula / cartuchos','Tambor (drum)']],['magMaterial','Material del cargador','Metal'],
    ['bbWeight','BBs recomendadas','0,20 g'],['bbBio','BBs biodegradables','',SN],['bbTracer','BBs trazadoras','',SN],['bbGrams','Peso de cada BB','0,25 g'],['bbCount','Unidades en la bolsa','4000'],['safety','Seguro','Palanca'],['holster','Tipo de funda','A, D'],['color','Color','Negro'],['included','Incluye','1 cargador, llave…']];
  // Ficha de planta (Huerto): mismos campos que la enciclopedia del Garden Planner (js/33-ficha-planta.js).
  const MESES=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  const PLANT_SPECS=[['plSci','Nombre científico','Salvia rosmarinus'],['plFamily','Familia botánica','Lamiaceae'],['plSpace','Marco de plantación (cm)','60'],
    ['plWater','Riego','',['Poco','Medio','Mucho']],['plSun','Sol','',['Sol directo','Semisombra','Sombra']],
    ['plSow','Siembra (meses)','',MESES,1],['plTrans','Trasplante (meses)','',MESES,1],
    ['plFriends','Plantas compañeras','tomillo, salvia'],['plFoes','Plantas antagonistas','hinojo'],
    ['plCycle','Ciclo','',['Anual','Bienal','Vivaz (perenne)']],['plLeaf','Follaje','',['Perenne','Caduco']],['plFlower','Color de flor','Azul, Lila'],
    ['plHabit','Porte','',['Arbustivo','Erguido','Rastrero','Trepador']],['plUsda','Zonas USDA','8–10'],['plExotic','Exótica','',['Sí','No']],
    ['plSpecial','Tratamientos especiales','Poda de formación anual'],['plCare','Cuidados','Mínimo riego; suelo pobre y drenado'],['plTips','Consejos','Repele plagas; atrae polinizadores'],
    ['plDiff','Dificultad','',['Fácil','Media','Difícil']],['plMaint','Mantenimiento','',['Bajo','Medio','Alto']],['plEnv','Dónde','',['Exterior','Interior','Invernadero']],
    ['plSoil','Suelo ideal','Franco, bien drenado'],['plPh','pH del suelo','6–7'],['plTemp','Temperatura óptima','20–27 °C'],['plMinTemp','Temperatura mínima','12 °C'],['plFrost','Resiste heladas','',['Sí','No']],
    ['plDepth','Profundidad de siembra (cm)','0,3'],['plHeight','Altura adulta (cm)','150'],['plWaterL','Riego (L/m² por semana)','25'],
    ['plUse','Uso','',['Hortícola','Frutal','Medicinal','Ornamental','Cultivo alimentario']],['plPolli','Polinización','',['Autógama','Por insectos','Por el viento']],
    ['plPests','Plagas habituales','Pulgón, araña roja'],['plDiseases','Enfermedades habituales','Mildiu, oídio'],['plHarvest','Cosecha','Cuando el fruto toma su color'],
    ['plDesc','De qué va (descripción)','Arbusto aromático mediterráneo…'],['plGpId','Id en Garden Planner','romero']];
  SPECS.push(...PLANT_SPECS);
  const isPlantKey=k=>/^pl[A-Z]/.test(k);
  // Ficha de un set LEGO (como los filtros de lego.com: tema, edad, piezas, intereses). Ver js/35-lego.js.
  const LEGO_THEMES=['Animal Crossing','Architecture','Art','Avatar','Batman','BrickHeadz','Botanicals','City','Classic','Creator 3 en 1','DC','Disney','DOTS','DREAMZzz','DUPLO','Fortnite',
    'Friends','Harry Potter','Icons','Ideas','Indiana Jones','Jurassic World','Marvel','Minecraft','Minifiguras','Monkie Kid','NINJAGO','Pokémon','Sonic the Hedgehog','Speed Champions',
    'Spider-Man','Star Wars','Super Mario','Technic','Wednesday','Wicked','Otro'];
  const LEGO_INTERESTS=['Vehículos','Coches','Trenes','Aviones y espacio','Edificios y ciudades','Animales','Dinosaurios','Castillos y fantasía','Piratas','Superhéroes','Películas y series','Videojuegos','Arte y decoración','Plantas y flores','Robótica y programación','Deporte'];
  const LEGO_SPECS=[['legoSet','Número de set','75192'],['legoTheme','Tema (serie)','',LEGO_THEMES],
    ['legoType','Tipo','',['Set','Minifigura','Polybag','Llavero','Piezas sueltas','Libro o revista','Expositor o vitrina','Iluminación','Accesorio']],
    ['legoPieces','Piezas','7541'],['legoAge','Edad recomendada','18+'],['legoMinifigs','Minifiguras','8'],['legoYear','Año de lanzamiento','2024'],
    ['legoStatus','En LEGO.com','',['Novedad','Disponible','Se retira pronto','Retirado','Próximamente']],['legoExcl','Exclusivo LEGO','',['Sí','No']],
    ['legoInterest','Intereses','',LEGO_INTERESTS,1],['legoSize','Medidas montado','44 × 84 × 21 cm'],['legoRrp','PVP oficial LEGO (€)','849,99']];
  SPECS.push(...LEGO_SPECS);
  const isLegoKey=k=>/^lego[A-Z]/.test(k);
  const isLegoCat=c=>/\blego\b/i.test(c||'')||(typeof secOf==='function'&&!!c&&secOf(c)==='LEGO');
  // Rangos: «120 - 250», «120 a 250», «de 120 hasta 250 fps» → «120–250 fps».
  function normRange(v,unit){const m=String(v).replace(',','.').match(/(\d+(?:\.\d+)?)\s*(?:-|–|—|a|hasta|to|~)\s*(\d+(?:\.\d+)?)/i);
    const f=x=>fmtNum(+x,/\./.test(x)?2:0).replace(/,00$/,'');
    if(m)return `${f(m[1])}–${f(m[2])} ${unit}`;const n=String(v).replace(',','.').match(/\d+(?:\.\d+)?/);return n&&!/[a-z]{3,}/i.test(String(v).replace(/fps|m\/s|j(ulios)?/ig,''))?`${f(n[0])} ${unit}`:v;}
  const WEAPON_RE=/pistol|rev[oó]lver|escopet|rifle|fusil|carabin|francotirad|sniper|r[eé]plica|\barmas?\b|aeg|aep|gbb|smg|ametrallad|lanzagranad|airgun|aire comprimido|co2/i;
  function cleanSpecs(o){const r={};if(!o||typeof o!=='object')return r;SPECS.forEach(([k])=>{let v=o[k];if(Array.isArray(v))v=v.map(x=>clean(String(x))).filter(Boolean).join(', ');if(typeof v==='boolean')v=v?'Sí':'No';v=clean(v==null?'':String(v));if(v&&!/^(n\/?a|-|—|null|undefined)$/i.test(v))r[k]=v;});Object.keys(o).forEach(k=>{if(isXKey(k)&&(typeof o[k]==='string'||typeof o[k]==='number')&&clean(o[k]))r[k]=clean(o[k]).slice(0,200);});if(r.fps)r.fps=normRange(r.fps,'fps');if(r.ms)r.ms=normRange(r.ms,'m/s');if(r.joules)r.joules=normRange(r.joules,'J');return r;}
  const hasSpecs=it=>!!(it&&it.specs&&Object.keys(it.specs).length);
  function specsHtml(it){if(!hasSpecs(it))return '';return `<details class="desc"><summary>Ficha técnica</summary><table class="specs">${specDefs(it.specs).map(([k,l])=>`<tr><th>${esc(l)}</th><td>${esc(it.specs[k])}</td></tr>`).join('')}</table></details>`;}
  function mergeSpecs(dst,src){const a=cleanSpecs(dst),b=cleanSpecs(src);Object.keys(b).forEach(k=>{if(!a[k]||(a[k]==='Desconocido'&&b[k]!=='Desconocido'))a[k]=b[k];});return a;}/* un dato leído gana a «Desconocido» */

