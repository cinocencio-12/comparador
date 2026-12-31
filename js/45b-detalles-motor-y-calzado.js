// Comparador · 45b-detalles-motor-y-calzado.js
// Detalles propios de motor (coches, motos, quads y su equipación) y de calzado. Solo datos; se carga entre el 45 y el 46
// y se escribe igual que ellos (formato en la cabecera de 44-detalles-aficiones.js).
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).

  // ==================== MOTOR ====================
  // Tipos de moto y de quad según soymotero.net, Mapfre y RACE (31 dic 2026).
  const M_ESTADO=String.raw`
    Estado | Nuevo=nuev[oa]|\b0 ?km · Segunda mano=ocasion|segunda mano|usad[oa]|seminuev`;
  const M_USO=M_ESTADO+String.raw`
    Año # | 2000 · 2010 · 2015 · 2020 · 2024
    Kilómetros #km | 5000 · 20000 · 50000 · 100000`;
  DETAILS['Coches']={'*':String.raw`
    Marca compatible | Mercedes=mercedes|\bgls\b · Universal=universal · Otra=-
    Original (OEM) ? | \boem|original`,
    'Coches nuevos y de ocasión;Coches clásicos':M_USO+String.raw`
    Carrocería | Utilitario=utilitari · Compacto=compact · Berlina=berlina|sedan · Familiar=familiar|\bsw\b|touring|avant · SUV / todocamino=\bsuv\b|crossover|\bgl[abces]s?\b · Todoterreno=todoterreno|4x4 · Monovolumen=monovolumen · Coupé / deportivo=coupe|deportivo · Descapotable=cabrio|descapotable|roadster · Furgoneta / camper=furgon|camper · Pick-up=pick-?up
    Combustible | Gasolina=gasolina · Diésel=diesel|\btdi\b|\bcdi\b|\bhdi\b · Híbrido=hibrid(?!o enchuf)|\bhev\b · Híbrido enchufable=enchufable|\bphev\b · Eléctrico=electric|\bbev\b · GLP / gas=\bglp\b|\bgnc\b
    Cambio | Manual=manual · Automático=automatic|\bdsg\b|\bdct\b
    Etiqueta DGT | 0=- · ECO=\beco\b · C=- · B=- · Sin etiqueta=-
    Potencia #CV! | 90 · 130 · 200 · 300
    Plazas # | 2 · 4 · 5 · 7 ~ (\d) ?plazas
    Tracción | Delantera=- · Trasera=- · Total (4x4)=4x4|\bawd\b|4matic|quattro|xdrive`,
    'Neumáticos':String.raw`
    Temporada | Verano=verano|summer · Invierno=invierno|winter · Todo tiempo=4 estaciones|all ?season|cross ?climate
    Llanta | R15 · R16 · R17 · R18 · R19 · R20 · R21 · R22
    Antipinchazos (run flat) ? | run ?flat|\brft|\bzp\b
    Consumo | A · B · C · D`,
    'Aceites y líquidos':String.raw`
    Viscosidad | 0W-20=0w-?20 · 0W-30=0w-?30 · 5W-30=5w-?30 · 5W-40=5w-?40 · 10W-40=10w-?40
    Producto | Aceite de motor=aceite|\bdw-?\d · Anticongelante=anticongel|refrigerante · AdBlue=adblue · Frenos=dot ?[45]|frenos
    Contenido #L! | 1 · 5 · 10`,
    'Electrónica de coche;Audio y GPS de coche':String.raw`
    Aparato | Dashcam=dashcam|camara · Pantalla / radio=pantalla|radio|carplay|android auto · Arrancador=arrancador|jump · Diagnosis OBD=\bobd · GPS=\bgps · Cargador=cargador
    CarPlay / Android Auto ? | carplay|android auto
    Doble cámara ? | doble|dual|trasera`,
    'Recambios y piezas':String.raw`
    Pieza | Frenos=freno|pastilla · Filtro=filtro · Batería=bateria · Escobillas=escobilla|limpiaparabrisas · Bombilla=bombilla|faro · Suspensión=amortiguador|suspension
    Eje | Delantero=delanter · Trasero=traser`};
  // Motos: el tipo (naked, enduro, chopper…) es la subcategoría; lo demás, filtros.
  const M_CAMPO=String.raw`
    Homologada para calle ? | homologad|matriculad
    Arranque | Eléctrico=arranque electrico · Pedal=pedal|kick · Eléctrico y pedal=-
    Suspensión delantera #mm | 200 · 280 · 300
    Rueda trasera | 12"=- · 14"=- · 16"=- · 18"=- · 19"=-`;
  const M_CUSTOM=String.raw`
    Estilo custom | Chopper=chopper · Bobber=bobber · Cruiser=cruiser · Low rider=low ?rider · Brat=\bbrat\b · Drag=\bdrag\b · Rat=\brat (?:bike|style)
    Plazas | Monoplaza=monoplaza · Biplaza=biplaza`;
  DETAILS['Motos']={'*':String.raw`
    Motor | Gasolina 4 tiempos=\b4 ?t\b|4 ?tiempos|4-?stroke · Gasolina 2 tiempos=\b2 ?t\b|2 ?tiempos|2-?stroke · Eléctrico=electric[ao] (?!arran)|\bev\b
    Cilindrada #cc! | 50 · 125 · 250 · 500 · 750 · 1000
    Carnet | Ninguno (circuito cerrado)=- · AM (ciclomotor)=ciclomotor · A1 (o B con 3 años)=- · A2=\ba2\b · A=-
    Potencia #CV! | 15 · 47 · 100 · 150
    Altura del asiento #mm | 780 · 820 · 860 · 920
    Peso #kg! | 100 · 150 · 200 · 250
    ABS ? | \babs\b
    Cambio | Manual=- · Automático=automatic|\bdct\b|\bcvt\b`+M_USO,
    'Enduro;Motocross (cross);Trial;Supermotard':M_CAMPO,
    'Chopper;Bobber;Custom y cruiser':M_CUSTOM,
    'Trail y adventure':String.raw`
    Uso | Más carretera=- · Mitad y mitad=- · Más campo=rally|off-?road
    Rueda delantera | 17"=- · 19"=- · 21"=-
    Maletas incluidas ? | con maletas`,
    'Scooter;Ciclomotores':String.raw`
    Formato de scooter | Rueda alta=rueda alta · Maxiscooter=maxi · Compacto=- · Tres ruedas=3 ruedas|tres ruedas|mp3|tricity
    Cabe un casco bajo el asiento ? | hueco casco`,
    'Eléctricas':String.raw`
    Autonomía #km | 60 · 100 · 150 · 200
    Batería extraíble ? | extraible
    Equivale a | Ciclomotor (45 km/h)=45 ?km/h · 125=\b125\b · Mayor=-`,
    'Minimotos e infantiles':String.raw`
    Edad desde #años | 3 · 6 · 9 · 12 ~ (?:desde|\+) ?(\d{1,2}) ?anos
    Con limitador de velocidad ? | limitador`};
  DETAILS['Quads y buggies']={'*':String.raw`
    Motor | Gasolina=\b\d{2,4} ?cc|gasolina · Eléctrico=electric · Diésel=diesel
    Cilindrada #cc! | 50 · 125 · 300 · 500 · 1000
    Tracción | Trasera (2WD)=2wd|4x2|trasera · 4x4 conectable=4wd|4x4|conectable · 4x4 permanente=permanente
    Cambio | Manual=manual · Automático (CVT)=automatic|\bcvt\b
    Matrícula | Cuadriciclo ligero (45 km/h)=cuadriciclo ligero|l6e · Cuadriciclo no ligero=l7e|no ligero|pesado · Vehículo especial=especial · Agrícola=agricol|\bt3b?\b · No se matricula (finca o circuito)=sin matricula|no homologad
    Plazas # | 1 · 2 · 4 · 6 ~ (\d) ?plazas`+M_USO,
    'Quad utilitario (ATV);Buggy y side by side (UTV)':String.raw`
    Reductora ? | reductora
    Cabestrante ? | cabestrante|winch
    Bola de remolque ? | bola de remolque|enganche
    Caja de carga ? | caja|volquete
    Cabina o techo ? | cabina|techo`,
    'Quad infantil':String.raw`
    Edad desde #años | 3 · 6 · 9 · 12 ~ (?:desde|\+) ?(\d{1,2}) ?anos
    Mando de parada a distancia ? | mando|remote
    Con limitador de velocidad ? | limitador`,
    'Recambios y accesorios de quad':String.raw`
    Pieza | Neumáticos=neumatic|tyre · Maletas y soportes=maleta|cofre|soporte · Defensas y cubrecárter=defensa|cubrecarter|bumper · Cabestrante=cabestrante|winch · Quitanieves / aperos=quitanieve|apero|pala · Transmisión=transmision|correa|variador · Frenos=freno|pastilla · Escape=escape · Funda=funda`};
  const M_ROPA=String.raw`
    Estilo + | Sport / racing=racing|sport(?!-?tour) · Touring=touring|viaje · Trail / adventure=trail|adventure · Scooter / urbano=urban|scooter|ciudad · Café racer / retro=cafe racer|vintage|retro|custom · Motocross / enduro=cross|enduro|off-?road|\bmx\b · Trial=\btrial\b
    Material | Cuero=cuero|leather|\bpiel\b · Textil=textil|cordura|gore · Malla (verano)=malla|mesh|air\b · Vaquero con refuerzo=vaquer|kevlar|jean
    Membrana | Gore-Tex=gore · Drystar=drystar · D-Dry=d-?dry · Otra=waterproof|impermeable|h2out · Sin membrana=-
    Ventilada ? | ventilad|perforad|\bair\b
    Clase de protección (EN 17092) | AAA=\baaa\b · AA=\baa\b · A=clase a\b · B / C=clase [bc]\b
    Impermeable ? | impermeable|waterproof|gore|d-?dry|h2out
    Temporada | Verano=verano|summer|air\b|mesh · Invierno=invierno|winter · Todo el año=4 estaciones|todo el ano|3 capas`;
  DETAILS['Equipación de moto']={'*':D_GEN,
    'Cascos de moto':D_GEN+String.raw`
    Tipo de casco | Integral=integral|full ?face · Modular=modular|flip · Jet=\bjet\b|open ?face · Off-road (cross / enduro)=cross|off-?road|enduro|\bmx\b · Trail / dual=\bdual\b|adventure|trail · Trial=\btrial\b · Infantil=infantil|junior|kids?
    Homologación | ECE 22.06=22[.-]?0?6 · ECE 22.05=22[.-]?0?5 · FIM / competición=\bfim\b
    Estilo + | Sport / racing=racing|sport(?!-?tour) · Touring=touring|viaje · Trail / adventure=trail|adventure · Scooter / urbano=urban|scooter|ciudad · Café racer / retro=cafe racer|vintage|retro|custom · Motocross / enduro=cross|enduro|off-?road|\bmx\b · Trial=\btrial\b
    Calota | Resina termoplástica / policarbonato=policarbonat|\babs\b|termoplastic · Fibra=fibra(?! de carbono)|fiber · Carbono=carbon
    Tamaños de calota # | 1 · 2 · 3 · 4 ~ (\d) ?(?:tamanos de )?calotas?
    Peso #g! | 1200 · 1400 · 1600 · 1800
    Visor solar interior ? | visor solar|sun ?visor|parasol
    Pinlock (antivaho) ? | pinlock|antivaho
    Cierre | Doble hebilla (doble D)=doble (?:d\b|anilla|hebilla)|double d · Micrométrico=micrometric · Rápido=cierre rapido
    Interior desmontable ? | interior desmontable
    Extracción de emergencia ? | extraccion de emergencia|emergency
    Tecnología MIPS ? | \bmips\b
    Intercomunicador | Preparado=preparad|ready · Incluido=con intercom|integrad`,
    'Chaquetas de moto;Monos de moto;Pantalones de moto;Vaqueros de moto':D_GEN+M_ROPA+String.raw`
    Forro desmontable ? | forro desmontable|removable liner
    Cremallera de conexión (chaqueta y pantalón) ? | cremallera de conexion
    Mangas desmontables ? | mangas desmontables
    Piezas del mono | 1 pieza=\b1 ?pieza|one ?piece · 2 piezas=\b2 ?piezas|two ?piece
    Airbag | Integrado=con airbag · Compatible=airbag ready|compatible airbag`,
    'Guantes de moto':D_GEN+M_ROPA+String.raw`
    Calefactables ? | calefact|heated
    Certificación (EN 13594) | Nivel 1=nivel 1|level 1 · Nivel 1 KP=1 ?kp · Nivel 2=nivel 2|level 2`,
    'Botas y calzado de moto':D_GEN+M_ROPA+String.raw`
    Caña | Corta=corta|sneaker|zapatilla|botin · Media=media · Alta=alta|enduro|cross
    Deslizaderas cambiables ? | slider|deslizadera`,
    'Protecciones':D_GEN+String.raw`
    Protección | Espaldera=espalder|back protector · Peto=\bpeto|chest · Chaleco integral=chaleco · Coderas=codera · Rodilleras=rodiller|knee · Cuello (collarín)=cuello|neck|collarin · Faja=\bfajas?\b · Pantalón protector=pantalon|short · Deslizaderas=deslizadera|slider
    Nivel CE | Nivel 1=nivel 1|level 1 · Nivel 2=nivel 2|level 2`,
    'Airbags':D_GEN+String.raw`
    Airbag se dispara | Por cable=cable · Electrónico=electronic|tech-?air|in&?motion|smart
    Se lleva | Por fuera=exterior|outdoor · Por dentro=interior|indoor
    Se recarga | Cartucho que cambias tú=cartucho · En el servicio técnico=-`,
    'Accesorios de casco':String.raw`
    Pieza | Pantalla=pantalla|visera|visor · Pinlock=pinlock · Acolchado interior=acolchad|interior|almohadill · Funda o bolsa=funda|bolsa · Mentonera / deflector=mentoner|deflector|nariz
    Color de la pantalla | Transparente=transparent|clear · Ahumada=ahumad|smoke|oscur · Iridio / espejo=iridi|espejo|mirror`,
    'Equipación off-road':D_GEN+String.raw`
    Prenda | Camiseta (jersey)=camiseta|jersey|maillot · Pantalón=pantalon|pant\b · Guantes=guante · Botas=bota · Conjunto=conjunto|\bkit\b
    Disciplina | Cross / enduro=cross|enduro|\bmx\b · Trial=\btrial\b`,
    'Gafas off-road':String.raw`
    Lente | Transparente=transparent|clear · Espejo=espejo|mirror · Oscura=oscur|smoke
    Para | Adulto=- · Niño=junior|nin[oa]|kids?|youth
    Vale con gafas graduadas ? | graduad|otg`,
    'Impermeables;Térmicos y cubrecuellos':D_GEN+String.raw`
    Prenda | Traje completo=traje|mono · Chaqueta=chaqueta · Pantalón=pantalon · Cubrebotas=cubrebota · Cubreguantes=cubreguante · Sotomono=sotomono · Sotocasco=sotocasco|balaclava|pasamontan · Cubrecuello=cubrecuello|braga · Camiseta térmica=camiseta · Calcetines=calcetin`,
    'Bolsas y mochilas de moto':String.raw`
    Tipo | Mochila=mochila|backpack · Bolsa de pierna=pierna|leg ?bag · Riñonera=rinonera · Bolsa de equipaje=bolsa
    Capacidad #L! | 10 · 20 · 30
    Impermeable ? | impermeable|waterproof|\bdry`};
  DETAILS['Accesorios de moto']={'*':String.raw`
    Vale para | Universal=universal · Modelo concreto=-`,
    'Maletas y baúles;Alforjas y bolsas de depósito':String.raw`
    Tipo | Baúl trasero=baul|top ?case · Maletas laterales=lateral|side ?case · Alforjas=alforja · Bolsa sobredepósito=sobredeposito|deposito|tank ?bag · Bolsa de cola=cola|tail|sillin
    Capacidad #L! | 20 · 36 · 46 · 58
    Material | Aluminio=alumin · Plástico=plastic|abs|polipropil · Textil=textil|nylon|cordura
    Cabe | 1 casco=1 casco · 2 cascos=2 cascos
    Anclaje incluido ? | anclaje incluid|con anclaje`,
    'Antirrobos':String.raw`
    Tipo | Disco=disco · U / horquilla=\bu\b|horquilla · Cadena=cadena · Pitón / articulado=piton|articulad · Alarma=alarma · Localizador GPS=\bgps|localizador
    Homologación | Sold Secure=sold secure · ART=\bart\b · SRA=\bsra\b
    Con alarma ? | alarma`,
    'Intercomunicadores':String.raw`
    Alcance #km! | 0,5 · 1 · 1,6 · 2
    Conexión en grupo | Mesh=mesh · Bluetooth=bluetooth|\bbt\b
    Unidades | 1 casco=- · Pareja=duo|pareja|dual|pack 2`,
    'GPS y soportes de móvil':String.raw`
    Tipo | GPS=navegador|zumo|tomtom · Soporte de móvil=soporte|quad ?lock|mount · Pantalla CarPlay=carplay
    Carga el móvil ? | carga|wireless|usb
    Antivibración ? | antivibra|vibration`,
    'Cúpulas y protección de la moto':String.raw`
    Pieza | Cúpula=cupula|pantalla|windscreen · Protege motor=protege ?motor|cubrecarter|skid · Defensas=defensa|crash ?bar · Protector de radiador=radiador · Topes anticaída=anticaida|slider|tope · Paramanos=paramano|handguard · Protector de depósito=deposito`,
    'Puños calefactables, manoplas y cubrepiernas':String.raw`
    Pieza | Puños calefactables=puno · Manoplas=manopla · Cubrepiernas=cubrepierna · Asiento calefactable=asiento`,
    'Caballetes, herramientas y manómetros':String.raw`
    Pieza | Caballete=caballete|stand · Manómetro=manometro · Cargador de batería=cargador · Herramienta=herramienta|llave
    Rueda | Delantera=delanter · Trasera=traser`};
  DETAILS['Recambios de moto']={'*':String.raw`
    Vale para | Universal=universal · Modelo concreto=-
    Montaje | Delantero=delanter · Trasero=traser · Juego=juego|pareja|\bset\b|\bkit\b`,
    'Neumáticos de moto':String.raw`
    Uso | Carretera=carretera|road|touring · Deportivo=sport|racing|circuito · Trail mixto=trail|mixto|50/50 · Tacos (campo)=taco|enduro|cross|\bmx\b · Trial=\btrial\b · Custom=custom|cruiser · Scooter=scooter
    Llanta | 10" · 12" · 14" · 16" · 17" · 18" · 19" · 21"`,
    'Escapes y colectores':String.raw`
    Tipo de escape | Línea completa=completa|full · Silencioso (slip-on)=slip-?on|silencioso · Colector=colector
    Homologado ? | homologad
    Material | Titanio=titani · Acero inoxidable=inox|acero · Carbono=carbon · Aluminio=alumin`,
    'Aceites, líquidos y filtros':String.raw`
    Producto | Aceite de motor=aceite|\b\d{1,2}w-?\d · Grasa de cadena=cadena · Filtro=filtro · Limpiador=limpi · Líquido de frenos=dot ?[45]
    Para motor | 4 tiempos=\b4 ?t\b · 2 tiempos=\b2 ?t\b
    Contenido #L! | 1 · 4`,
    'Frenos':String.raw`
    Pieza | Pastillas=pastilla · Disco=disco · Latiguillos=latiguillo · Bomba o maneta=bomba|maneta
    Compuesto | Orgánico=organic · Sinterizado=sinteriz · Racing=racing`,
    'Transmisión y arrastre':String.raw`
    Pieza | Kit de arrastre=\bkit|arrastre · Cadena=cadena · Piñón o corona=pinon|corona
    Paso de cadena | 420 · 428 · 520 · 525 · 530`,
    'Suspensión y dirección':String.raw`
    Pieza | Amortiguador=amortiguador · Horquilla=horquilla · Kit de altura=altura|rebaje · Rodamientos=rodamiento`,
    'Manillares, puños y mandos;Luces e intermitentes;Retrovisores, asientos y estriberas':String.raw`
    Pieza | Manillar=manillar · Puños=puno · Manetas=maneta · Contrapesos=contrapeso · Intermitentes=intermitent · Faro o piloto=faro|piloto · Retrovisores=retrovisor|espejo · Asiento=asiento|respaldo · Estriberas=estribera · Portamatrículas=portamatricula
    Homologado ? | homologad`};

  // ==================== CALZADO ====================
  // Filtros como los de una tienda de zapatos (Zalando: forma del tacón, puntera, ancho, material, relleno), 31 dic 2026.
  const Z_PUNTA=String.raw`
    Puntera | Redonda=punta redonda|puntera redonda · En punta=en punta|punta fina|pointed · Almendrada=almendrad · Cuadrada=punta cuadrada|puntera cuadrada|square · Abierta (peep toe)=peep`;
  const Z_TACON=String.raw`
    Forma del tacón | Aguja=aguja|stiletto · Bloque / ancho=bloque|tacon ancho|block · Kitten (bajito)=kitten · Cuña=\bcunas?\b|wedge · Plataforma=plataforma|platform · Carrete / embudo=carrete|embudo|spool · Cubano / campero=cubano|cuban|camper · Plano=\bplan[oa]s?\b|sin tacon`;
  const Z_BOTA=Z_TACON+Z_PUNTA+String.raw`
    Caña | Tobillo (botín)=botin|tobiller|chelsea|ankle · Media caña=media cana|mid ?calf · Alta (hasta la rodilla)=cana alta|botas? altas?|knee.?high · Por encima de la rodilla=mosqueter|over.?knee|encima de la rodilla
    Tipo de bota | Chelsea (elásticos)=chelsea · Militar=militar|combat · Motera=moter|biker · Campera / cowboy=camper|cowboy|western|texan · De montar=montar|ecuestre|riding · Suela gruesa (track)=\btrack\b|chunky · Safari / chukka=safari|desert boot|chukka · Calcetín=calcetin|sock · De agua=de agua|katiuska|wellington · Nieve / invierno=nieve|apreski|snow · Lisa / de vestir=-
    Forro | Sin forro=- · Textil=- · Piel=forro de piel · Borreguito / pelo=borreg|shearling|pelo · Térmico=termic|thinsulate
    Caña ancha ? | cana ancha|wide calf`;
  DETAILS['Calzado']={'*':D_GEN+String.raw`
    Material | Piel=\bpiel\b|leather|cuero · Ante / serraje=\bante\b|serraje|suede · Charol=charol|patent · Sintético=sintetic|polipiel · Textil / lona=lona|canvas|textil|malla · Satén=saten|satin · Goma=goma|caucho|rubber
    Altura del tacón | Plano=\bplan[oa]s?\b|sin tacon · Bajo (hasta 4 cm)=tacon bajo|kitten · Medio (4–7 cm)=tacon medio · Alto (más de 7 cm)=tacon alto|stiletto|aguja
    Cierre | Cordones=cordon|lace-?up · Cremallera=cremallera|zip · Hebilla=hebilla|monk · Velcro=velcro · Elásticos=elastic|chelsea · Sin cierre=slip-?on|mocasin|bailarina|manoletina|salon
    Ancho | Normal=- · Ancho especial=ancho especial|horma ancha|wide fit · Estrecho=horma estrecha|narrow
    Impermeable ? | impermeable|waterproof|gore
    Plantilla extraíble ? | plantilla extraible`,
    'Zapatos de salón;Tacones;Zapatos de novia y fiesta':Z_TACON+Z_PUNTA+String.raw`
    Talón | Cerrado=- · Destalonado (slingback)=destalonad|slingback · Con pulsera=pulsera|tobillera|mary jane`,
    'Manoletinas y bailarinas;Merceditas':Z_PUNTA+String.raw`
    Adorno | Lazo=\blazo · Hebilla=hebilla · Pulsera o tira=pulsera|\btira|mary jane|merceditas · Liso=-
    Plegables (para el bolso) ? | plegable|foldable`,
    'Botines;Botas de media caña;Botas altas;Botas mosqueteras;Botas camperas;Botas moteras y militares;Botas de agua;Botas de nieve;Botas':Z_BOTA,
    'Zapatos de vestir;Mocasines;Náuticos':Z_PUNTA+String.raw`
    Modelo | Oxford=oxford · Derby / blucher=derby|blucher · Monk (hebilla)=monk · Brogue (picado)=brogue|picado · Mocasín clásico (antifaz)=antifaz|penny · Con borlas=borla|tassel · Náutico=nautic|boat
    Suela | Cuero=suela de (?:cuero|piel) · Goma=suela de goma`,
    'Sandalias;Alpargatas;Zuecos y mules':Z_TACON+String.raw`
    Tipo | Romana / gladiadora=roman|gladiador · Cangrejera=cangrejer · De dedo=de dedo · Alpargata=alpargat|esparten|espadrille · Zueco=zueco|clog · Mule=\bmules?\b`,
    'Playeras;Zapatillas deportivas':String.raw`
    Caña | Baja=\blow\b|baja · Alta=\bhigh\b|\bhi\b|alta
    Uso | Calle=lifestyle|casual|urban · Correr=running|correr · Gimnasio=training|gym|gimnasio · Pista=padel|tenis|tennis|court · Montaña=trail|trekking`};
