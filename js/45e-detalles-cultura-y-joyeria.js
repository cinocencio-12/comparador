// Comparador · 45e-detalles-cultura-y-joyeria.js
// Detalles propios de libros, cómic y manga, música, instrumentos, películas y series, y de joyería y relojes.
// Solo datos; se carga después del 45d y antes del 46 (formato en la cabecera de 44-detalles-aficiones.js).
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).
  // Libros según casadellibro.com (menú y ficha técnica); música, cine y cómic según fnac.es; joyería según etsy.com (31 dic 2026).

  // ==================== LIBROS ====================
  const L_BASE=String.raw`
    Formato | Tapa dura=tapa dura|hardcover|cartone · Tapa blanda=tapa blanda|paperback|rustica · Bolsillo=bolsillo · Digital (eBook)=ebook|kindle|epub · Audiolibro=audiolibro
    Idioma | Español=espanol|castellano · Catalán=catalan · Gallego=gallego · Euskera=euskera · Inglés=ingles|english · Francés=frances · Italiano=italian · Alemán=aleman · Japonés=japones · Otro=-
    Autor &libre
    Editorial &libre
    Colección o saga &libre
    Tomo # | 1 · 3 · 5 · 10 · 20 ~ (?:tomo|vol\.?|volumen|libro|n[ºo°]) ?(\d{1,3})\b
    Año de edición # | 1980 · 2000 · 2015 · 2024 ~ \b((?:19|20)\d{2})\b
    Páginas # | 150 · 300 · 500 · 800 ~ (\d{2,4}) ?(?:paginas|pags?\.?)\b
    Estado | Nuevo=nuev · Segunda mano=segunda mano|usad · Antiguo o descatalogado=antiguo|descatalogad|primera edicion
    Edición especial + | De lujo / ilustrada=deluxe|de lujo|ilustrad · Cantos pintados=cantos (?:pintados|tintados)|sprayed · Firmado=firmad · Integral u ómnibus=integral|omnibus · Estuche=estuche|cofre
    Trilogía o pack completo ? | trilogia|pack|saga completa`;
  const L_EDAD=String.raw`
    Edad | 0 a 2 años=\b0 ?(?:a|-) ?[23] anos · 3 a 4 años=\b[34] ?(?:a|-) ?[45] anos · 5 a 6 años=\b[56] ?(?:a|-) ?[67] anos · 7 a 9 años=\b[78] ?(?:a|-) ?9 anos · 10 a 12 años=\b(?:9|10) ?(?:a|-) ?12 anos · Juvenil (13 o más)=juvenil|young adult|1[2-6] ?\+`;
  DETAILS['Libros de ficción']={'*':L_BASE,
    'Fantasía':L_BASE+String.raw`
    Subgénero | Épica=epic|sanderson|tolkien · Romantasy=romantasy|maas|yarros · Dark academia=dark academia · Urbana=urban · Cozy=cozy · Otro=-`,
    'Romántica y erótica':L_BASE+String.raw`
    Subgénero | Contemporánea=contemporane · Histórica=historic · Dark romance=dark romance · Comedia (romcom)=romcom|comedia · Deportiva=sport romance · Erótica=erotic|spicy · Otro=-`,
    'Novela negra y suspense':L_BASE+String.raw`
    Subgénero | Policiaca=policiac|detective · Thriller psicológico=thriller|psicologic · Cozy crime=cozy · Espionaje=espi[oa]|spy · Otro=-`};
  DETAILS['Libros de no ficción']={'*':L_BASE,
    'Cocina':L_BASE+String.raw`
    Trata de | Recetas=receta · Técnica=tecnica · Repostería y pan=reposteria|postre|\bpan\b · Bebidas=vino|coctel|cafe · Cocina del mundo=mundo|italian|japones|mexican`,
    'Guías de viaje y mapas':L_BASE+String.raw`
    Destino | España=espan|madrid|andalucia · Europa=europa|ital|franc|portugal|londres|roma|paris · Asia=asia|japon|tailand · América=america|nueva york|mexico · África=africa|marruecos|egipto · Otro=-
    Serie de guías | Lonely Planet=lonely · Guía Azul=guia azul · Michelin=michelin · El Trotamundos=trotamundos · Anaya Touring=anaya · Otra=-`};
  DETAILS['Libros infantiles y juveniles']={'*':L_BASE+L_EDAD+String.raw`
    Tipo de libro | Cartoné para bebés=carton|bebe · Álbum ilustrado=album ilustrado · Con sonidos o solapas=sonido|solapa|pop-?up · Para aprender a leer=aprender a leer|primeras lecturas|cartilla · Narrativa=- · Actividades y pegatinas=actividad|pegatina|colorear · Cuento clásico=cuentos? clasic
    Personaje | Harry Potter=harry potter · Percy Jackson=percy jackson · Patrulla Canina=patrulla canina · Diario de Greg=greg · Amanda Black=amanda black · El Principito=principito · Disney=disney · Otro=-`};
  DETAILS['Cómic y manga']={'*':L_BASE+String.raw`
    Editorial de cómic | Panini=panini · ECC=\becc\b · Norma=\bnorma\b · Planeta Cómic=planeta · Ivrea=ivrea · Milky Way=milky way · Astiberri=astiberri · Salvat=salvat · Bruguera=bruguera · Otra=-
    Serie completa ? | serie completa|coleccion completa`,
    'Manga':L_BASE+String.raw`
    Demografía | Shonen=shonen · Shojo=shojo · Seinen=seinen · Josei=josei · Kodomo (infantil)=kodomo · Yaoi / BL=yaoi|\bbl\b · Yuri=yuri · Adulto=hentai · Manhwa / manhua=manhwa|manhua
    Serie | One Piece=one piece · Dragon Ball=dragon ball · Naruto=naruto · Demon Slayer=demon slayer|kimetsu · Jujutsu Kaisen=jujutsu · Pokémon=pokemon · Berserk=berserk · Frieren=frieren · Mazinger Z=mazinger · Otra=-
    Edición | Normal=- · Kanzenban / lujo=kanzenban|deluxe · 3 en 1=3 en 1|tres en uno · Maximum=maximum`,
    'Superhéroes':L_BASE+String.raw`
    Universo | Marvel=marvel|spider-?man|x-?men|vengadores · DC=\bdc\b|batman|superman|wonder woman · Otro=-
    Presentación | Grapa=grapa · Tomo=tomo|\btpb\b · Integral / ómnibus=integral|omnibus · Must-have / Essentials=must-?have|essential`};
  DETAILS['Libros de texto, idiomas y formación']={'*':L_BASE+String.raw`
    Etapa | Infantil y primaria=infantil|primaria · ESO=\beso\b · Bachillerato=bachiller · FP=\bfp\b|formacion profesional · Universidad=universi|grado en · Oposiciones=oposicion · Idiomas=idioma|ingles|\b[abc][12]\b
    Nivel de idioma | A1=\ba1\b · A2=\ba2\b · B1=\bb1\b · B2=\bb2\b · C1=\bc1\b · C2=\bc2\b
    Con soluciones o audio ? | solucion|con answers|audio`};

  // ==================== MÚSICA, INSTRUMENTOS Y CINE ====================
  DETAILS['Música (CD y vinilo)']={'*':String.raw`
    Soporte | Vinilo LP=vinilo|\blp\b|vinyl|12" · Single 7"=7"|single · CD=\bcds?\b · Casete=casete|cassette · DVD / Blu-ray musical=\bdvd|blu-?ray · Caja (box set)=box ?set|caja
    Género | Pop rock nacional=pop.?rock nacional|sabina|heroes del silencio|extremoduro|mecano · Pop rock internacional=pop.?rock internacional|beatles|queen|pink floyd|coldplay|taylor swift · Hard rock y metal=metal|hard rock|ac/?dc|iron maiden · Flamenco=flamenc|camaron|paco de lucia · Clásica y ópera=clasica|opera|sinfon · Jazz y blues=jazz|blues · Soul y funk=soul|funk|r&b · Hip hop=hip.?hop|\brap\b · Electrónica=electronic|dance|techno · Bandas sonoras=banda sonora|b\.?s\.?o\b|soundtrack · K-Pop=k-?pop|\bbts\b|blackpink · Latina y reguetón=latin|regueton|bad bunny · Otro=-
    Artista &libre
    Discos # | 1 · 2 · 3 · 5 ~ \b(\d{1,2}) ?(?:lp|cds?|discos|vinilos)\b
    Año # | 1970 · 1990 · 2010 · 2020 ~ \b((?:19|20)\d{2})\b
    Edición + | Limitada o numerada=limitad|numerad · Vinilo de color=vinilo (?:color|rojo|azul|blanco|transparente)|color(?:ed|eado)?\b · Picture disc=picture · 180 gramos=180 ?g · Remasterizada=remaster · Exclusiva de tienda=exclusiv · Firmada=firmad · Aniversario=aniversario|anniversary
    Estado | Nuevo=nuev|precintad · Segunda mano=segunda mano|usad · Primera edición=primera (?:edicion|prensa)|original press`,
    'Tocadiscos y accesorios':String.raw`
    Pieza | Tocadiscos=tocadiscos|giradiscos|turntable · Aguja o cápsula=aguja|capsula|cartridge · Fundas=funda · Limpieza=limpia|cepillo · Mueble o caja=mueble|caja
    Transmisión | Correa=correa|belt · Directa=directa|direct drive
    Bluetooth ? | bluetooth
    Previo de phono incluido ? | previo|preamp`};
  DETAILS['Instrumentos musicales']={'*':String.raw`
    Nivel | Iniciación=iniciacion|principiante|\bkit · Intermedio=- · Profesional=profesional|\bpro\b
    Estado | Nuevo=nuev · Segunda mano=segunda mano|usad`,
    'Guitarras y bajos;Ukeleles':String.raw`
    Tipo | Española / clásica=espanola|clasica|classical · Acústica=acustic · Eléctrica=electric · Bajo=\bbajo|bass · Ukelele=ukelele|ukulele
    Mano | Diestro=- · Zurdo=zurd|left
    Tamaño | 1/2=1/2 · 3/4=3/4 · 4/4=4/4
    Tapa | Maciza=maciza|solid · Laminada=laminad
    Cuerdas # | 4 · 6 · 7 · 12 ~ (\d{1,2}) ?cuerdas
    Previo (se enchufa) ? | electroacust|previo|pickup`,
    'Teclados y pianos':String.raw`
    Teclas | 25=\b25 · 49=\b49 · 61=\b61 · 76=\b76 · 88=\b88
    Contrapesadas ? | contrapes|weighted|hammer
    Tipo | Piano digital=piano digital · Teclado=teclado · Controlador MIDI=midi · Sintetizador=sintetiz|synth · Piano acústico=acustic|vertical|de cola`,
    'Percusión y baterías':String.raw`
    Tipo | Batería acústica=acustic · Batería electrónica=electronic · Cajón=cajon · Platos=plato|cymbal · Percusión de mano=bongo|conga|djembe|pandere
    Parches de malla ? | malla|mesh`,
    'Viento':String.raw`
    Instrumento | Flauta=flauta · Clarinete=clarinete · Saxofón=saxo · Trompeta=trompeta · Trombón=trombon · Armónica=armonica · Gaita / dulzaina=gaita|dulzaina · Otro=-
    Afinación | Do=en do\b · Si bemol=si bemol|\bbb\b · Mi bemol=mi bemol|\beb\b`,
    'Amplificadores y efectos':String.raw`
    Potencia #W! | 10 · 30 · 60 · 100
    Tecnología | Válvulas=valvula|tube · Transistor=transistor · Modelado digital=modelad|digital|modeling
    Pieza | Amplificador=amplif|combo|cabezal · Pedal=pedal\b|distors|delay|reverb · Multiefectos=multiefecto|pedalera`};
  DETAILS['Películas y series']={'*':String.raw`
    Formato | 4K UHD=\b4k|uhd · Blu-ray=blu-?ray · DVD=\bdvd · VHS=\bvhs
    Género | Acción=accion · Aventuras=aventura · Fantástico y ciencia ficción=fantastic|ciencia ficcion|star wars|star trek · Terror=terror · Suspense=suspense|thriller · Drama=drama · Comedia=comedia · Animación=animacion|pixar|disney|ghibli · Anime=anime|dragon ball|one piece · Bélico=belic · Western=western · Histórico=historic · Musical=musical · Documental=documental
    Audio en español ? | espanol|castellano
    Subtítulos en español ? | subtitul
    Zona | Zona 2 / B=zona 2|region (2|b)\b · Libre=region free|zona libre · Otra=zona 1|region (1|a)\b
    Edición + | Steelbook=steelbook · Coleccionista=coleccionista|collector · Limitada=limitad · Extendida=extendid|montaje del director · Funda metálica o libreto=libreto|digibook
    Discos # | 1 · 2 · 4 · 8 ~ (\d{1,2}) ?(?:discos|blu-?rays?|dvds?)
    Año # | 1950 · 1980 · 2000 · 2020 ~ \b((?:19|20)\d{2})\b
    Estado | Nuevo=nuev|precintad · Segunda mano=segunda mano|usad`,
    'Series de TV':String.raw`
    Temporadas | Una temporada=temporada \d+(?! ?(?:a|-)) · Varias=temporadas · Serie completa=serie completa
    Origen | Nacional=espanol|nacional · Internacional=-`,
    'Merchandising y pósteres':String.raw`
    Artículo | Póster=poster|cartel · Réplica=replica|prop · Taza=taza · Camiseta=camiseta · Lámpara=lampara · Otro=-
    Licencia | Marvel=marvel · DC=batman|\bdc\b · Star Wars=star wars · Harry Potter=harry potter · Disney=disney · Otra=-`};

  // ==================== JOYERÍA Y RELOJES ====================
  const J_BASE=D_GEN+String.raw`
    Metal | Oro amarillo=oro amarillo|(?<!color )\boro\b(?! (?:blanco|rosa))|\bgold\b · Oro blanco=oro blanco|white gold · Oro rosa=oro rosa|rose gold · Plata de ley=plata|silver|\b925\b · Platino=platino|platinum · Chapado en oro=chapad|banad|plated|vermeil · Acero=acero|steel · Titanio=titani · Latón / bronce=laton|bronce|brass · Cuero o hilo=cuero|hilo|macrame · Otro=-
    Ley del oro | 24 k (999)=\b24 ?k · 18 k (750)=\b18 ?(?:k|kt|quilates)|\b750\b · 14 k (585)=\b14 ?k|\b585\b · 9 k (375)=\b9 ?k(?!g)|\b375\b
    Piedra + | Diamante=diamant · Moissanita=moissanit · Circonita=circonit|zirconi · Esmeralda=esmerald · Rubí=\brubi · Zafiro=zafiro · Perla=perla|nacar · Aguamarina=aguamarina · Amatista=amatista · Ópalo=\bopalo · Turquesa=turquesa · Ónix=\bonix · Piedra lunar=piedra lunar · Ámbar=\bambar · Azabache=azabache · Sin piedra=sin piedra|liso
    Diamante de laboratorio ? | laboratorio|lab grown
    Quilates de la piedra #ct! | 0,25 · 0,5 · 1 · 2
    Peso #g! | 2 · 5 · 10 · 20
    Tema | Corazón y amor=corazon|amor|infinito · Letras y nombres=letra|inicial|nombre · Religioso=cruz|virgen|cristo|angel|medalla · Estrellas y zodiaco=estrella|luna|zodiac|constelacion · Animales=animal|gato|perro|mariposa|serpiente · Floral=flor|hoja|arbol · Ojo y suerte=ojo turco|ojo protector|suerte|trebol · Náutico=ancla|nautic|playa · Geométrico=geometric · Otro=-
    Estilo | Minimalista=minimalist|fin[oa]\b · Clásico=clasic · Art déco=art ?deco · Vintage=vintage|antigu · Boho=\bboho|hippy · Gótico=gotic · Moderno=modern
    Se puede personalizar (grabado) ? | personaliz|grabad|engrav
    Hecho a mano ? | hecho a mano|artesan|handmade
    Hipoalergénico ? | hipoalerg|sin niquel
    Certificado o contraste ? | certificad|contraste|\bgia\b`;
  DETAILS['Joyería y bisutería']={'*':J_BASE,
    'Anillos;Alianzas y compromiso':J_BASE+String.raw`
    Tipo de anillo | Solitario=solitari · Alianza=alianza · Media alianza=media alianza|half eternity · Sello=\bsello|signet · Apilable=apilable|stack · Varias piedras (tresillo)=tresillo|varias piedras · Midi=\bmidi · Ajustable=ajustable
    Talla del anillo # | 10 · 14 · 18 · 24 ~ talla ?(\d{1,2})
    Talla de la piedra | Brillante / redonda=brillante|redond · Princesa=princesa · Esmeralda=talla esmeralda · Cojín=cojin · Óvalo=\boval · Marquesa=marquesa · Pera / lágrima=\bpera\b|lagrima · Corazón=corazon · Baguette=baguette
    Confort (interior redondeado) ? | confort|comfort`,
    'Collares y colgantes':J_BASE+String.raw`
    Tipo de collar | Colgante con cadena=colgante|pendant · Cadena sola=\bcadena\b · Gargantilla=gargantilla|choker · Collar de perlas=collar de perlas · Rígido (torque)=torque|rigido · Relicario=relicario|locket
    Longitud #cm! | 40 · 45 · 50 · 60
    Eslabón | Forzada=forzada · Barbada=barbad|curb · Veneciana=venecian · Cordón=cordon salomonico|rope · Bilbao=bilbao · Figaro=figaro`,
    'Pendientes':J_BASE+String.raw`
    Tipo de pendiente | De botón o tuerca=boton|tuerca|\bstud · Aro=\baros?\b|hoop · Largos=largo|drop · Criolla=criolla · Ear cuff=ear ?cuff · Trepador=trepador|climber
    Cierre | Presión=presion · Rosca=rosca · Omega=omega · Gancho=gancho · Clip (sin agujero)=\bclip
    Unidades | Par=- · Uno suelto=suelto|unidad`,
    'Pulseras y tobilleras':J_BASE+String.raw`
    Tipo de pulsera | De eslabones=eslabon|cadena · Rígida=rigida|bangle · Brazalete=brazalete|cuff · De charms=charm|pandora|abalorio · Tenis=\btennis|riviere · De cuentas=cuentas|bolas · Tobillera=tobillera
    Longitud #cm! | 16 · 18 · 20 · 22`,
    'Piercings y joyería corporal':J_BASE+String.raw`
    Para | Oreja (helix, tragus)=helix|tragus|oreja|cartilago · Nariz=nariz|septum · Ombligo=ombligo · Otro=-
    Grosor | 0,8 mm=0[.,]8 ?mm · 1 mm=\b1(?:[.,]0)? ?mm · 1,2 mm=1[.,]2 ?mm · 1,6 mm=1[.,]6 ?mm`,
    'Joyeros y limpieza':String.raw`
    Pieza | Joyero=joyero · Expositor=expositor · Limpiador=limpi · Estuche de viaje=viaje
    Con cerradura ? | cerradura|llave`};
  DETAILS['Relojes']={'*':D_GEN+String.raw`
    Movimiento | Automático=automatic · Cuerda manual=cuerda|manual · Cuarzo=cuarzo|quartz · Solar=solar|eco-?drive · Inteligente=smart|garmin|apple watch|galaxy watch
    Tipo de reloj | De vestir=vestir|dress · Buceo (diver)=diver|buceo|submariner|seamaster · Cronógrafo=crono · Militar o de campo=field|militar · Piloto=pilot|aviador|flieger · GMT=\bgmt · Digital=digital|g-?shock · Deportivo=sport|deportiv
    Caja #mm! | 34 · 38 · 40 · 42 · 44
    Grosor #mm | 9 · 11 · 13
    Cristal | Zafiro=zafiro|sapphire · Mineral=mineral · Acrílico=acrilic|hesalite|plexi
    Resistencia al agua | 30 m=\b30 ?m\b|\b3 ?atm · 50 m=\b50 ?m\b|\b5 ?atm · 100 m=\b100 ?m|10 ?atm · 200 m=\b200 ?m|20 ?atm · 300 m o más=\b[3-9]00 ?m|30 ?atm
    Material de la caja | Acero=acero|steel · Titanio=titani · Oro=\boro\b|gold · Bronce=bronce · Cerámica=ceramic · Resina=resin
    Correa | Acero=brazalete|correa de acero|armis · Cuero=cuero|piel · Silicona o caucho=silicona|caucho|rubber · Nato / tela=\bnato|tela
    Calibre &libre
    Reserva de marcha #h | 38 · 48 · 72 ~ (\d{2,3}) ?h(?:oras)?\b
    Estado | Nuevo=nuev · Segunda mano=segunda mano|usad · Antiguo=antigu|vintage
    Con caja y papeles ? | caja y papeles|full set`,
    'Smartwatches y pulseras de actividad':String.raw`
    Sistema | watchOS (Apple)=apple · Wear OS=wear ?os|galaxy watch|pixel watch · Garmin=garmin · Amazfit / Zepp=amazfit · Otro=-
    GPS ? | \bgps
    Autonomía #días | 1 · 7 · 14 · 30 ~ (\d{1,2}) ?dias
    Llamadas o eSIM ? | esim|\blte\b|llamadas`,
    'Correas y accesorios de reloj':String.raw`
    Pieza | Correa=correa|strap|brazalete · Caja o estuche=caja|estuche · Movedor (winder)=winder|movedor|rotor · Herramienta=herramienta
    Ancho entre asas #mm! | 18 · 20 · 22 · 24`};
