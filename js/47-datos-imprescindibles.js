// Comparador · 47-datos-imprescindibles.js
// Datos que una ficha tiene que tener sí o sí, por categoría y subcategoría. Si falta alguno: «Ficha incompleta» (js/48-fichas-completas.js).
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).
// REQ['Categoría;Otra']={'*':'Etiqueta · Etiqueta','Subcategoría;Otra':'se suman a las de *'}   («=» delante: solo esas; «=» a secas: ninguna)
//   Etiqueta <Propulsión=Gas|CO₂>   solo hace falta si ese otro dato vale eso
//   Etiqueta || Otra                vale con una de las dos
//   @clave                          dato de la ficha técnica de siempre (SPECS)
  const R_ARMA='Propulsión · Blowback <Propulsión=Gas|CO₂|Eléctrica> · Calibre · Gas compatible <Propulsión=Gas> · Batería: tipo <Propulsión=Eléctrica> · Batería: voltaje <Batería: tipo=LiPo|Li-ion|LiFe|NiMH> · Batería: conector <Batería: tipo=LiPo|Li-ion|LiFe|NiMH> · @cellType <Batería: tipo=Pilas> · Potencia máxima (J) || Velocidad (FPS) || @ms · Hop-up <Calibre=6 mm BB|8 mm BB> · Modo de disparo';
  const R_PALO='Mano · Material de la varilla · Flex · Estado';
  const REQ={
    // Airsoft
    'Pistolas;Réplicas;Rifles;Fusiles de asalto;Subfusiles;Ametralladoras;Rifles de francotirador':{'*':R_ARMA,'Réplica decorativa (no dispara)':'='},
    'Escopetas':{'*':R_ARMA+' · Funcionamiento'},
    'Revólveres':{'*':'Propulsión · Calibre · Gas compatible <Propulsión=Gas> · Potencia máxima (J) || Velocidad (FPS) || @ms · Cañón'},
    'Lanzagranadas;Lanzacohetes':{'*':'Calibre · Capacidad (granadas) · Material del cuerpo'},
    'Granadas':{'*':'Tipo · Funciona con · Bolas'},'Trazadores':{'*':'Rosca · Alimentación'},
    'Cargadores':{'*':'Para arma · Funciona con · Tipo · Bolas · Calibre','Vainas':'=Para arma · Tipo · Calibre'},'Vainas':{'*':'Para arma · Calibre · Potencia'},
    'Munición':{'*':'Calibre · @bbGrams · @bbBio · Bolas por bolsa','Granadas y cartuchos':'=Calibre','Balines 4,5 mm':'=Forma · Material'},
    'Gas y baterías':{'*':'Tipo','Green gas':'Potencia del gas · Contenido','CO2':'Cápsula','Baterías LiPo':'Batería: tipo · Batería: voltaje · Batería: capacidad · Batería: conector · Batería: formato','Cargadores de batería':'Química'},
    'Piezas internas':{'*':'Pieza · Material','Cañones':'Diámetro interior · Longitud','Muelles':'Potencia del muelle','Hop-up':'Dureza','Motores':'Eje · Tipo de motor','Engranajes':'Relación'},
    'Piezas externas':{'*':'Pieza · Material','Silenciadores':'Rosca · Longitud'},'Accesorios':{'*':'Pieza'},
    'Ópticas':{'*':'Tipo · Montura','Red dot':'Color del punto','Visores':'Aumentos · Objetivo','Linternas':'Lúmenes · Alimentación','Láser':'Color del láser'},
    'Equipamiento':{'*':'Pieza','Fundas y cartucheras':'Mano · Colocación','Protección ocular;Máscaras':'Tipo de protección · Homologación','Mochilas tácticas':'Capacidad'},
    // Golf
    'Golf':{'*':'','Drivers':R_PALO+' · Loft','Maderas de calle;Híbridos':R_PALO+' · Número · Loft','Hierros':R_PALO+' · Tipo de hierro · Juego','Wedges':'Mano · Loft · Bounce','Putters':'Mano · Cabeza · Longitud','Juegos completos':R_PALO+' · Número de palos',
      'Bolas':'Estado · Capas · Cubierta · Tipo de bola · Bolas por caja','Bolsas':'Tipo de bolsa · Separadores','Carros':'Tipo de carro · Ruedas','Guantes':'Mano del guante · Material','Zapatos de golf':'Suela · Para','Telémetros y GPS':'Tipo de medidor · Compensa la pendiente (slope)','Tees y accesorios;Tees':'Accesorio','Redes y práctica en casa;Entrenamiento':'Tipo de práctica','Paraguas':'Diámetro'},
    // Astronomía
    'Telescopios':{'*':'Óptica · Apertura · Distancia focal · Montura · GoTo (busca solo los objetos) <Montura=Ecuatorial|Altazimutal|Dobson> · Longitud del tubo · Peso total','Tubos ópticos':'=Óptica · Apertura · Distancia focal · Longitud del tubo · Peso total'},
    'Monturas de telescopio':{'*':'Tipo de montura · Carga máxima · Motor / GoTo','Trípodes y pilares':'=Material · Carga máxima','Motores;Contrapesos;Accesorios de montura;Cuñas ecuatoriales':'=Compatible'},
    'Accesorios de telescopio':{'*':'','Oculares y portaoculares':'Focal · Campo aparente · Barrilete','Lentes Barlow':'Multiplica · Barrilete','Filtros de 1,25" (31,8 mm);Filtros de 2" (50,8 mm);Filtros de colores':'Filtro · Barrilete','Buscadores':'Tipo de buscador','Reductores de focal':'Reducción','Prismas y diagonales':'Tipo de diagonal · Ángulo · Barrilete','Baterías y alimentación':'Capacidad · Salida'},
    'Astrofotografía':{'*':'','Cámaras planetarias;Cámaras de cielo profundo;Guiado':'Color o mono · Sensor · Conexión · Refrigerada','Ruedas portafiltros':'Posiciones'},
    'Observación solar':{'*':'Tipo','Filtros solares':'Para apertura · Certificado ISO 12312-2','Gafas de eclipse':'Certificado ISO 12312-2'},
    'Prismáticos y monoculares':{'*':'Aumentos · Objetivo · Prisma','Telémetros':'=Aumentos · Alcance','Visión nocturna y térmica':'=Tecnología','Trípodes y soportes;Rótulas y cabezales;Accesorios de prismáticos':'='},
    'Microscopía':{'*':'','Microscopios;Microscopios digitales y USB;Microscopía médica':'Tipo · Cabezal · Aumentos máximos'},
    // Fotografía
    'Fotografía':{'*':'','Cámaras réflex y sin espejo;Cámaras compactas':'Sistema (marca de cámara) · Tipo de cámara · Montura <Tipo de cámara=Réflex (DSLR)|Sin espejo (mirrorless)> · Sensor · Megapíxeles · Estado','Cámaras de acción':'Resolución',
      'Objetivos':'Montura · Enfoque · Tipo · Focal · Apertura · Cubre sensor · Estabilizado · Estado','Flashes e iluminación':'Tipo · Sistema (marca de cámara)','Trípodes y estabilizadores':'Tipo · Material · Carga máxima','Filtros':'Diámetro · Filtro','Tarjetas de memoria':'Formato · Capacidad','Baterías y cargadores':'Modelo de batería'},
    // Radio, modelismo
    'Radio':{'*':'Artículo','Walkies;Emisoras':'Banda · Potencia','Antenas':'Banda · Conector · Longitud','Baterías y cargadores de radio':'Modelo compatible · Capacidad','Micrófonos y auriculares;Cables y programación':'Modelo compatible'},
    'Modelismo y radiocontrol':{'*':'','Aeromodelismo':'Tipo de avión · Envergadura · Motor · Batería (celdas) <Motor=Eléctrico brushless> · Canales · Nivel · Material · Estabilizador (giróscopo)','Helicópteros RC':'Tamaño · Rotor · Motor · Canales · Nivel','Drones y FPV':'Tamaño · Vídeo · Receptor','Coches RC':'Tipo de coche · Escala · Motor · Tracción · Nivel','Barcos RC':'Tipo de barco · Motor · Eslora · Nivel','Trenes y maquetas ferroviarias':'Escala · Corriente','Maquetas para montar':'Escala','Emisoras y receptores RC':'Protocolo · Canales','Motores, variadores y servos':'Pieza','Baterías y cargadores RC':'Celdas · Capacidad · Conector'},
    // Huerto y plantas (la enciclopedia rellena casi todo sola)
    'Plantones':{'*':'@plSun · @plWater · @plTrans · @plCycle · @plSpace · Presentación'},'Semillas':{'*':'@plSun · @plWater · @plSow · @plCycle · @plSpace · Ecológico'},
    'Plantas y flores':{'*':'@plSun · @plWater · @plEnv','Ramos y flor cortada;Flores secas y preservadas;Plantas artificiales;Macetas decorativas;Cuidado y abonos':'='},
    'Bonsái':{'*':'','Prebonsái y plantones;Árboles formados':'Especie · @plEnv · Edad','Herramientas de bonsái':'Herramienta','Macetas y bandejas':'Material'},
    'Huerto':{'*':'','Sustratos y tierra':'Tipo · Volumen','Abonos y fertilizantes':'Tipo · Formato del abono · Ecológico','Tratamientos y fitosanitarios':'Producto · Contra · Ecológico','Riego':'Tipo de riego · Medida','Herramientas':'Herramienta','Macetas y jardineras;Mesas de cultivo;Invernaderos y túneles':'Material · Largo','Compostaje':'Volumen'},
    'LEGO':{'*':'@legoSet · @legoTheme · @legoPieces · @legoAge','Minifiguras':'=@legoTheme','Piezas sueltas;Expositores y vitrinas;Iluminación LED':'='},
    // Moda
    'Ropa':{'*':'Para · Material'},'Calzado':{'*':'Para · Material'},'Complementos':{'*':'Material','Relojes':'Movimiento · Caja · Resistencia al agua','Gafas de sol':'=Para · Protección'},
    'Perfumes':{'*':'Para · Concentración · Contenido'},'Cosmética y cremas':{'*':'Contenido','Protección solar':'Factor de protección'},'Maletas y viaje':{'*':'','Maletas de cabina;Maletas grandes':'Material · Capacidad · Peso · Ruedas'},
    // Niños y juegos
    'Juguetes':{'*':'Edad desde','Radiocontrol y drones':'Vehículo · Funciona con'},'Bebés':{'*':'','Sillas de coche':'Grupo · Isofix','Pañales e higiene':'Talla del pañal · Unidades','Carritos y paseo':'Tipo · Peso'},
    'Juegos':{'*':'','Juegos de mesa':'Jugadores · Edad desde · Idioma','Puzles':'Piezas','Cartas coleccionables':'Juego · Producto · Idioma'},
    'Nintendo;PlayStation;Xbox;Videojuegos;PC gaming':{'*':'Plataforma · Estado','Consolas':'Almacenamiento','Monitores gaming':'=Pulgadas · Resolución · Refresco','Tarjetas gráficas':'=Chip · Memoria','Teclados y ratones;Auriculares;Sillas y mesas gaming;Ordenadores y portátiles gaming':'='},
    // Tecnología
    'Imagen y sonido':{'*':'','Televisores':'Pulgadas · Panel · Resolución · Refresco','Proyectores':'Resolución nativa · Luz','Auriculares':'Forma · Inalámbricos · Cancelación de ruido','Altavoces;Barras de sonido':'Potencia'},
    'Móviles y tablets':{'*':'','Móviles;Tablets':'Sistema · Almacenamiento · RAM · Pulgadas · Estado','Cargadores':'Potencia · Conexión'},
    'Informática':{'*':'','Portátiles;Sobremesa':'Procesador · RAM · Disco · Estado','Monitores':'Pulgadas · Resolución · Panel','Almacenamiento':'Tipo · Capacidad','Impresoras':'Tecnología · Color','Impresión 3D':'Artículo','Redes y wifi':'Aparato','Componentes de PC':'Componente'},
    'Electrónica':{'*':'','Cables y adaptadores':'Conector · Longitud','Pilas y cargadores':'Tamaño · Recargable','Baterías externas':'Capacidad · Potencia','Arduino, ESP32 y Raspberry Pi':'Placa','Sensores y módulos':'Mide'},
    'Domótica':{'*':'Protocolo · Alimentación','Relés y módulos (Shelly, Sonoff);Enchufes e interruptores':'Canales · Corriente máxima','Medidores de consumo':'Fases','Baterías y recambios':'='},
    // Casa
    'Hogar':{'*':'','Colchones y descanso':'Medida · Núcleo','Ropa de cama':'Medida · Material','Muebles':'Material · Ancho'},
    'Electrodomésticos':{'*':'','Lavado y secado':'Aparato · Carga · Clase energética','Frigoríficos y congeladores':'Tipo · Capacidad · No Frost · Clase energética','Lavavajillas':'Ancho · Cubiertos · Clase energética','Aspiradores y robots':'Tipo','Cafeteras':'Tipo','Freidoras de aire':'Capacidad','Climatización':'Aparato','Hornos y microondas':'Aparato'},
    'Iluminación':{'*':'','Bombillas':'Casquillo · Tono de luz · Lúmenes','Lámparas de techo;Lámparas de mesa y pie':'Casquillo'},
    'Seguridad del hogar':{'*':'','Cámaras de vigilancia':'Resolución · Dónde · Alimentación','Cajas fuertes':'Apertura · Volumen'},
    'Mascotas':{'*':'Para','Pienso y comida':'Etapa · Peso'},'Jardín y terraza':{'*':'','Barbacoas':'Combustible','Cortacéspedes y maquinaria':'Máquina · Motor'},
    'Cocina':{'*':'','Cuchillos y afiladores':'Tipo','Ollas y cacerolas;Sartenes y planchas':'Material · Diámetro · Inducción'},
    'Vinos y bodega':{'*':'Tipo','Vinos de colección y guarda;Tintos;Blancos;Rosados':'Denominación · Añada · Botella','Vinotecas':'=Botellas · Zonas','Copas y decantadores;Sacacorchos y accesorios;Estuches y lotes':'='},
    // Bricolaje
    'Herramientas y bricolaje':{'*':'','Taladros y atornilladores;Martillos percutores':'Tipo · Alimentación · Voltaje <Alimentación=Batería> · Viene con <Alimentación=Batería> · Par','Sierras eléctricas;Amoladoras y radiales':'Alimentación · Disco · Voltaje <Alimentación=Batería>','Lijadoras;Multiherramienta (Dremel)':'Alimentación','Baterías de herramienta':'Sistema de batería · Capacidad','Escaleras':'Tipo · Peldaños'},
    'Ferretería':{'*':'','Tornillos, tuercas y arandelas':'Métrica · Material'},'Electricidad':{'*':'','Cables y mangueras':'Sección · Hilos · Metros','Cuadros y protecciones':'Aparato · Intensidad · Polos','Fuentes de alimentación;Transformadores':'Salida · Potencia','SAI y baterías':'Potencia'},
    'Fontanería':{'*':'','Grifos':'Dónde · Tipo','Tubos y racores;Válvulas y llaves':'Medida · Material'},'Pinturas y adhesivos':{'*':'','Pintura de pared;Esmaltes y barnices':'Acabado · Dónde · Contenido'},
    // Deporte
    'Deportes':{'*':'','Pádel':'Forma de la pala','Tiro con arco':'Tipo de arco · Potencia · Mano','Tenis':'Peso de la raqueta'},'Fitness y running':{'*':'','Zapatillas de running':'Para · Pisada · Terreno'},
    'Ciclismo':{'*':'','Bicicletas':'Disciplina · Rueda · Cuadro · Frenos'},'Montaña y senderismo':{'*':'','Mochilas de montaña':'Capacidad','Botas de montaña':'Para · Impermeable · Caña','Frontales':'Lúmenes · Alimentación'},
    'Camping y acampada':{'*':'','Tiendas de campaña':'Plazas · Estaciones · Columna de agua · Peso','Sacos de dormir':'Temperatura de confort · Relleno','Neveras portátiles':'Tipo de nevera · Capacidad','Energía y baterías':'Capacidad · Potencia'},
    'Náutica y kayak':{'*':'','Kayaks y canoas':'Plazas · Construcción · Bañera · Carga máxima','Palas y remos':'Material · Longitud'},'Pesca':{'*':'','Cañas':'Modalidad · Longitud','Carretes':'Tipo de carrete · Tamaño'},
    'Nutrición deportiva':{'*':'Producto · Formato · Cantidad'},'Electroestimulación (Compex)':{'*':'Artículo'},
    // Cultura, coleccionismo y motor
    'Libros y cómics':{'*':'Formato · Idioma'},'Música e instrumentos':{'*':'','Guitarras y bajos':'Tipo · Mano','Teclados y pianos':'Teclas','Vinilos y CD':'Soporte'},'Cine y series':{'*':'','Blu-ray y DVD':'Formato · Audio en español'},
    'Coleccionismo':{'*':'','Funko Pop':'Licencia · Número','Figuras de manga y anime;Figuras de cine y cómic':'Licencia · Marca de figura · Altura','Numismática (monedas y billetes)':'Pieza · Metal · Año · Conservación'},
    'Papelería y oficina':{'*':'','Impresión y tinta':'Consumible · Marca de impresora · Original o compatible'},
    'Coche y moto':{'*':'','Neumáticos':'Temporada · Llanta','Aceites y líquidos':'Producto · Contenido','Cascos de moto':'Tipo de casco · Homologación'},'Movilidad':{'*':'','Patinetes eléctricos;Bicis eléctricas':'Autonomía · Potencia · Homologado DGT'},
    // El resto (Chorradas, Bodas, Regalos personalizados y Pegatinas no piden nada: no hay un dato que siempre haga falta)
    'Belleza':{'*':'','Secadores y planchas':'Aparato · Potencia','Afeitado y barba;Depilación':'Aparato'},'Arte':{'*':'','Óleo y acrílico;Acuarela;Dibujo y lápices':'Técnica','Lienzos y caballetes;Papel y blocs':'Tamaño'},
    'Manualidades':{'*':'','Diamond painting;Pintar por números':'Tamaño','Resina epoxi':'Tipo de resina · Cantidad'},'Labores y costura':{'*':'','Lanas y algodones':'Fibra · Grosor · Peso del ovillo','Agujas y ganchillos':'Tipo · Grosor','Máquinas de coser':'Tipo','Telas':'Tejido'},
    'Fiestas y disfraces':{'*':'','Disfraces':'Para · Ocasión'},'Mantenimiento de telescopio':{'*':'','Colimadores':'Tipo de colimador · Barrilete'},'Espectrografía y fotometría':{'*':'Conexión'},'Observatorios':{'*':'','Cúpulas;Casetas':'Diámetro'},'Regalos y libros de astronomía':{'*':'','Libros y atlas':'Idioma'},
    'Química y laboratorio':{'*':'','Reactivos y compuestos;Disolventes;Ácidos y bases':'Pureza · Estado'},'Protección laboral':{'*':'','Mascarillas;Calzado de seguridad':'Nivel / norma','Protección auditiva':'Tipo · Reducción'},'Navidad':{'*':'Artículo'},
    'Salud y bienestar':{'*':'','Tensiómetros y termómetros;Masaje':'Aparato','Higiene dental':'Artículo','Ortopedia y sujeción':'Zona · Lado'},'Baile y danza':{'*':'Para'},'Natación y playa':{'*':'','Surf y paddle surf':'Tabla · Hinchable'},'Tarjetas regalo':{'*':'Importe · Formato'}};
