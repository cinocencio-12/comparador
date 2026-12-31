// Comparador · 45d-detalles-coleccionismo.js
// Detalles propios de coleccionismo: Funko Pop, figuras, monedas, sellos, medallas, efectos militares, cromos, antigüedades…
// Solo datos; se carga después del 45c y antes del 46 (formato en la cabecera de 44-detalles-aficiones.js).
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).
  // Menús según todocoleccion.net y 1001hobbies.es; la ficha de moneda, según topworldcoins.com (31 dic 2026).
  const C_LIC=String.raw`
    Licencia | Marvel=marvel|spider-?man|vengadores|avengers · DC=batman|superman|\bdc\b|joker · Star Wars=star wars|mandalorian · Harry Potter=harry potter|hogwarts · Disney=disney|pixar · Dragon Ball=dragon ball|goku|vegeta · One Piece=one piece|luffy · Naruto=naruto · Mazinger / Goldorak=mazinger|grendizer|goldorak · Caballeros del Zodiaco=saint seiya|zodiaco · Pokémon=pokemon · Nintendo=mario|zelda|nintendo · El Señor de los Anillos=senor de los anillos|hobbit · Música=queen|freddie|ac/?dc|metallica|motorhead|rocks · Deportes=futbol|\bnba\b|messi|formula 1 · Otra=-`;
  const C_CONS=String.raw`
    Autenticidad | Original de época=original de epoca|autentic · Reproducción=reproduccion|replica|copia · Sin comprobar=-
    Conservación | Excelente=excelente|impecable|como nuev · Buena=buen estado|bien conservad · Con señales de uso=senales de uso|usad · Para restaurar=restaurar|deteriorad`;
  const C_EPOCA=String.raw`
    Época | Antes de 1850=siglo xviii|napoleon · 1850–1913=siglo xix|carlista|cuba · Primera Guerra Mundial=\bwwi\b|primera guerra|i guerra · República=republica · Guerra Civil española=guerra civil|falange|brigadas internacionales · Segunda Guerra Mundial=\bwwii\b|segunda guerra|ii guerra|division azul|wehrmacht|luftwaffe · Franquismo=franco|franquis|sahara|ifni · Desde 1975=juan carlos|felipe vi|\botan\b|actual`;
  const C_PAIS=String.raw`
    País | España=espan|spain|falange|guardia civil · Alemania=aleman|german|wehrmacht · Francia=franc(?!o)|french · Reino Unido=britan|inglaterra|british|reino unido · EE. UU.=ee\.? ?uu|\busa\b|american · Italia=itali · URSS / Rusia=urss|sovietic|\brus[oi] · Otro=-`;
  DETAILS['Funko Pop']={'*':C_LIC+String.raw`
    Número # | 100 · 500 · 1000 · 1500 ~ (?:#|n[ºo°] ?)(\d{1,4})
    Tamaño | Normal (4")=- · Bitty (0,9")=bitty · Pocket / llavero (1–2")=pocket|llavero|keychain · Super (6")=super sized|\bsuper\b.*pop|\b6 ?("|pulg|inch)|15 ?cm · Jumbo (10")=jumbo|\b10 ?("|pulg|inch)|25 ?cm · Mega (18")=\bmega\b(?! ?(?:man|evol))|\b18 ?("|pulg|inch)|4[56] ?cm
    Formato | Figura suelta=- · Pack=\bpack · Moment=moment · Deluxe=deluxe · Ride o tren=\brides?\b|\btrain · Town=\btown · Pop & Buddy=buddy · Portada=album|cover|poster · Funko Soda=\bsoda\b · Otro=die-?cast|\bpez\b|\bpins?\b
    Chase ? | \bchase
    Exclusivo de tienda | Funko Shop=funko (?:shop|exclusive) · Evento (SDCC, NYCC)=sdcc|nycc|convention|\beccc · Hot Topic / Target / Walmart=hot topic|target|walmart · Game / El Corte Inglés=\bgame\b|corte ingles · Otra=exclusiv
    Acabado especial | Brilla en la oscuridad=glow|gitd|brilla · Metalizado=metallic|metaliz|chrome · Aterciopelado (flocked)=flocked · Diamante=diamond · Translúcido=translucid
    Retirado (vaulted) ? | vaulted|retirad|descatalogad
    Estado de la caja | Perfecta=mint|caja perfecta · Con defectos=caja (?:danada|con defecto)|damaged · Sin caja=sin caja|loose
    Con protector ? | protector`};
  DETAILS['Figuras de colección']={'*':C_LIC+String.raw`
    Altura #cm! | 10 · 18 · 25 · 40
    Escala | 1/1=1[:/]1\b|escala real · 1/3=1[:/]3\b · 1/4=1[:/]4\b · 1/6=1[:/]6\b · 1/7=1[:/]7\b · 1/8=1[:/]8\b · 1/10=1[:/]10\b · 1/12=1[:/]12\b
    Fabricante | Bandai / Tamashii=bandai|tamashii|figuarts · Banpresto=banpresto · Hot Toys=hot toys · Sideshow=sideshow · Iron Studios=iron studios · Good Smile / Nendoroid=nendoroid|good smile · Kotobukiya=kotobukiya|artfx · NECA=\bneca · Hasbro=hasbro|black series|legends · Noble Collection=noble collection · Otro=-
    Material | PVC=\bpvc · Resina=resin|polystone · Metal=metal|die-?cast · Tela y plástico=-
    Articulada ? | articulad|figuarts|figma
    Edición limitada o numerada ? | limitad|limited|numerad|exclusiv
    Estado | Nueva en caja=nuev|precintad|mint · Sin caja=sin caja|loose · Usada=usad|segunda mano`};
  const C_SC=String.raw`
    Conservación | Proof=\bproof|\bpp\b|prueba numismatica · Black proof=black proof · FDC=\bfdc\b|flor de cuno · SC=\bsc\b|sin circular|\bunc\b|\bbu\b · EBC=\bebc · MBC=\bmbc · BC o menos=\bbc\b|\brc\b · Antique finish=antique`;
  DETAILS['Numismática']={'*':String.raw`
    Pieza | Moneda=moneda|coin|peseta|real(?:es)?\b|maraved|duro|euros? · Billete=billete|banknote · Lingote=lingote|\bbar\b · Medalla o token=token|ficha · Set o cartera=\bset\b|cartera|coleccion
    Metal | Oro=\boro\b|gold · Plata=plata|silver|\bag\b · Platino / paladio=platino|paladio · Cobre / bronce=cobre|bronce|maraved · Cuproníquel=cuproniquel · Bimetálica=2 euros|bimetal · Meteorito u otro=meteorit · Papel=billete
    Ley | 999=\.?\b999\b · 925=\b925 · 900=\b900\b · 835=\b835 · 917 (22 k)=\b917|22 ?k
    Peso | 1/10 oz=1/10 ?oz · 1/4 oz=1/4 ?oz · 1/2 oz=1/2 ?oz · 1 oz=(?<![/\d])1 ?(?:oz|onza) · 2 oz=\b2 ?(?:oz|onzas) · 5 oz o más=\b(?:5|10) ?(?:oz|onzas)|kilo · Otro=-
    Año # | 1500 · 1800 · 1900 · 1950 · 2000 · 2020 ~ \b(1[4-9]\d{2}|20\d{2})\b${C_SC}${C_PAIS}
    Tirada # | 500 · 1000 · 5000 · 50000 ~ (?:tirada|mintage)[ :de]*(\d+)
    Certificada (NGC / PCGS) | NGC=\bngc · PCGS=pcgs · PMG (billetes)=\bpmg · Sin certificar=-
    Nota de certificación # | 60 · 65 · 69 · 70 ~ \b(?:ms|pf|pr)[ -]?(\d{2})
    Incluye + | Cápsula=capsul · Certificado de autenticidad=certificad · Estuche=estuche|caja|\bbox\b`,
    'Monedas españolas':String.raw`
    Periodo | Reyes Católicos a Fernando VII (1474–1833)=reyes catolicos|felipe (?:ii|iii|iv|v)\b|carlos (?:i|ii|iii|iv)\b|fernando (?:vi|vii)\b|maraved · Isabel II a Alfonso XIII (1834–1931)=isabel ii|amadeo|alfonso (?:xii|xiii) · República=republica · Estado Español (Franco)=franco|estado espanol · Juan Carlos I=juan carlos · Felipe VI=felipe vi\b
    Ceca | Madrid=madrid · Sevilla=sevilla · Segovia=segovia · Barcelona=barcelona · Jubia=jubia · Potosí=potosi · México=mexico · Lima=\blima · Otra=-
    Valor facial | Maravedís=maraved · Reales=\breales?\b · Escudos=escudo · Pesetas=peseta|\bptas?\b · Duros (5 pesetas de plata)=\bduro · Euros=euro
    Variedad o error ? | variedad|error`,
    'Euros y ecus':String.raw`
    Valor facial | 1 a 50 céntimos=centimo · 1 €=\b1 ?euro\b · 2 €=\b2 ?euros?\b · 5 a 50 €=\b(?:5|10|12|20|30|50) ?euros? · Ecus=\becus?
    Conmemorativa ? | conmemorativ
    Rollo o cartucho ? | rollo|cartucho|\broll\b`,
    'Colección moderna y temáticas':String.raw`
    Tema | Zodiaco lunar=lunar|year of the|zodiac · Mitos y leyendas=mito|leyenda|myth|legend|viking|lagertha · Naturaleza y animales=animal|wildlife|natur · Espacio y meteoritos=espacio|space|meteorit|luna\b · Barcos, aviones y vehículos=barco|ship|avion|aircraft|coche · Arte y arquitectura=\barte?\b|architect|arquitect · Historia y personajes=historia|history|personaj · Religión=relig|adam|biblia · Otro=-
    Forma | Redonda=round|redond · Otra=rectang|shape|forma de
    Efectos + | Color=\bcolor|digital print · Dorado=gilded|dorad|golden · Alto relieve=high relief|alto relieve · Con incrustación=cristal|inlay|incrust`,
    'Billetes':String.raw`
    Emisor | Banco de España=banco de espana|peseta · Euro=euro · Otro país=-
    Estado del billete | SC / plancha=\bsc\b|plancha|\bunc · EBC=\bebc · MBC=\bmbc · BC=\bbc\b
    Serie y número especiales ? | capicua|numeracion baja|serie especial`,
    'Álbumes, cápsulas y material':String.raw`
    Pieza | Álbum=album · Hojas=\bhojas? · Cápsulas=capsula · Estuche o bandeja=estuche|bandeja|maletin · Lupa=lupa · Balanza=balanza · Catálogo=catalogo`};
  DETAILS['Filatelia']={'*':C_PAIS+String.raw`
    Estado del sello | Nuevo sin fijasellos=\*\*|sin fijasellos|sin charnela|\bmnh · Nuevo con fijasellos=(?<!\*)\*(?!\*)|con fijasellos|con charnela|\bmh\b · Usado=usad|matasellad
    Periodo | Isabel II y clásicos=isabel ii|clasico · Alfonso XIII y anteriores=alfonso · República=republica · Estado Español=franco|estado espanol · Juan Carlos I=juan carlos · Felipe VI=felipe vi\b
    Formato | Sello suelto=- · Serie completa=serie completa · Bloque de cuatro=bloque de cuatro|\bbl4 · Hojita o minipliego=hojita|minipliego|hoja bloque · Pliego=pliego\b · Sobre primer día=primer dia|\bspd\b|\bfdc\b · Carnet=carnet · Lote o colección=\blote|coleccion
    Año # | 1850 · 1900 · 1950 · 2000 ~ \b(1[89]\d{2}|20\d{2})\b
    Número de catálogo Edifil # | 1000 · 3000 · 5000 ~ edifil ?(?:n[ºo°]?)? ?(\d{1,4})
    Con certificado ? | certificad`};
  DETAILS['Medallas e insignias']={'*':String.raw`
    Pieza | Medalla=medalla|\bcruz\b|medal · Condecoración=condecoracion|\borden\b|encomienda|gran cruz · Insignia o pin=insignia|\bpins?\b|emblema de solapa · Miniatura=miniatura · Pasador=pasador|barra de|ribbon · Parche=parche|patch · Moneda de unidad=challenge|moneda de unidad
    Tema | Militar=militar|merito|ejercito|legion|san hermenegildo · Policial / Guardia Civil=guardia civil|policia · Deportiva=deport|futbol|maraton|olimpi · Conmemorativa=conmemorativ|aniversario|exposicion · Religiosa=religios|virgen|\bsan\b|\bpapa\b · Política=falange|partido|sindicat
    Distintivo | Blanco=distintivo blanco · Rojo=distintivo rojo · Azul=distintivo azul · Amarillo=distintivo amarillo
    Metal | Oro=\boro\b · Plata=plata · Bronce=bronce · Latón / zamak=laton|zamak · Esmaltada=esmalt
    Con estuche o diploma ? | estuche|diploma|concesion${C_CONS}${C_EPOCA}${C_PAIS}`};
  DETAILS['Efectos militares']={'*':C_CONS+C_EPOCA+C_PAIS+String.raw`
    Cuerpo | Ejército de Tierra=infanteria|artilleria|caballeria|ingenieros|ejercito de tierra · Legión=\blegion|tercio · Regulares=regulares · Paracaidistas=paraca|bripac · Armada / Infantería de Marina=armada|marina · Ejército del Aire=ejercito del? aire|aviacion|luftwaffe · Guardia Civil=guardia civil · Policía=policia · Otro=-`,
    'Uniformes y prendas':String.raw`
    Prenda | Guerrera=guerrera|chaqueta · Pantalón=pantalon · Capote o abrigo=capote|abrigo|tabardo · Camisa=camisa · Gorra o boina=gorra|boina|chapiri|gorro|tricornio · Botas=\bbotas? · Conjunto=conjunto|uniforme completo
    Con insignias ? | con insignias|con galones`,
    'Cascos':String.raw`
    Modelo de casco | M35 / M40 / M42 (alemán)=\bm-?(?:35|40|42)\b|stahlhelm · Adrian=adrian · Brodie / MK II=brodie|mk ?ii · M1 (EE. UU.)=\bm-?1\b · Z42 / Modelo 42 (español)=z-?42|modelo 42 · Trubia=trubia · Otro=-
    Con interior (guarnición) ? | interior|guarnicion|barbuquejo`,
    'Armas blancas':String.raw`
    Pieza | Sable=\bsable · Espada=espada · Bayoneta=bayoneta · Machete=machete · Cuchillo o daga=cuchillo|daga|punal · Navaja=navaja
    Con vaina ? | con vaina|con funda
    Marcajes o punzones ? | punzon|marcaje|toledo|solingen
    Longitud de la hoja #cm! | 15 · 25 · 40 · 75`,
    'Réplicas decorativas;Armas inutilizadas':String.raw`
    Situación | Inutilizada con certificado=inutilizad · Avancarga / antigua=avancarga|chispa|piston · Réplica que no dispara=replica|denix|decorativ
    Tipo | Pistola=pistola|luger|parabellum|\bp-?08\b|\bc-?96\b|\b1911\b · Revólver=revolver · Fusil=fusil|carabina|mosqueton · Subfusil=subfusil`,
    'Vainas y munición inerte':String.raw`
    Pieza | Vaina=vaina|casquillo · Cartucho inerte=cartucho|inerte · Proyectil inerte=proyectil|obus · Granada inerte=granada · Peine o cinta=peine|cinta
    Declarada inerte ? | inerte|inutilizad`,
    'Documentos, fotos y propaganda':String.raw`
    Pieza | Fotografía=foto · Documento o cartilla=documento|cartilla|carnet|licencia · Cartel=cartel|poster · Revista o periódico=revista|periodico · Libro o manual=libro|manual · Mapa=mapa|plano`};
  const C_IDIO=String.raw`
    Idioma | Español=espanol|castellano|\besp\b · Inglés=ingles|english · Japonés=japon|\bjap\b · Coreano=corean · Chino=\bchin[oa] · Otro=-`;
  const C_GRAD=String.raw`
    Graduada por | PSA=\bpsa · Beckett (BGS)=\bbgs|beckett · CGC=\bcgc · Otra casa=\bsgc\b|graad|\bace ?\d · Sin graduar=-
    Nota # | 7 · 8 · 9 · 10 ~ (?:psa|bgs|cgc|sgc) ?(\d{1,2}(?:[.,]5)?)
    Estado de la carta | Mint / casi nueva=\bmint|near mint|\bnm\b · Excelente=excellent|\bex\+ · Buena o jugada=played|jugada|\blp\b|\bmp\b · Dañada=danada|damaged|\bpoor\b`;
  const C_SELL=String.raw`
    Precintado ? | precintad|sellad|sealed
    Sobres que trae # | 1 · 9 · 18 · 36 ~ (\d{1,2}) ?(?:sobres|boosters?|packs)`;
  DETAILS['Cartas Pokémon']={'*':String.raw`
    Producto | Carta suelta=- · Sobre=\bsobre\b|booster(?! (?:box|display))|blister · Caja de sobres=booster box|caja de (?:\d+ )?sobres|display · Caja de Entrenador Élite=\betb\b|entrenador elite|elite trainer · Colección o caja especial=coleccion|collection|premium|ultra ?premium|\bupc\b · Mazo=\bmazo|deck|baraja · Lata=\blatas?\b|\btin\b · Lote=\blote`+C_IDIO+String.raw`
    Era / bloque | Megaevolución=megaevolucion|mega evolution · Escarlata y Púrpura=escarlata|scarlet|\b151\b|destinos de paldea|chispas fulgurantes|evoluciones prismaticas|prismatic · Espada y Escudo=espada y escudo|sword|celebraciones · Sol y Luna=sol y luna|sun ?(?:&|and) ?moon · XY=\bxy\b · Negro y Blanco=negro y blanco|black ?(?:&|and) ?white · Clásica (Base, Jungla, Fósil, Neo)=base set|set base|jungla|jungle|\bfosil|\bneo\b|1999|team rocket · Otra=-
    Expansión &libre
    Rareza | Ilustración especial=ilustracion especial|special illustration|\bsir\b|\bsar\b · Ilustración rara=ilustracion rara|illustration rare · Hiperrara / dorada=hiper ?rara|hyper|dorada|\bgold\b · Ultrarrara (ex, V, GX…)=ultra ?rara|\bex\b|\bvmax\b|\bvstar\b|\bgx\b · Holo=\bholo · Reverse holo=reverse · Promo=\bpromo · Común o infrecuente=-
    Primera edición ? | primera edicion|1st edition
    Número de la carta &libre
    Original (no proxy) ? | original|autentic`+C_SELL,
    'Cartas sueltas;Cartas graduadas (PSA, CGC…)':C_GRAD,
    'Fundas, carpetas y cajas;Tapetes y accesorios':String.raw`
    Accesorio | Fundas=\bfundas?\b|sleeve · Toploader o magnético=toploader|magnetic|one ?touch · Carpeta o álbum=carpeta|album|binder · Caja de mazo=deck ?box|caja de mazo · Tapete=tapete|playmat · Protector de caja (acrílico)=acrilic
    Unidades # | 50 · 65 · 100 ~ (\d{2,3}) ?(?:fundas|uds|unidades)`};
  DETAILS['Otros juegos de cartas (TCG)']={'*':String.raw`
    Juego | Magic=magic|\bmtg\b · Yu-Gi-Oh!=yu-?gi-?oh · One Piece=one piece · Lorcana=lorcana · Dragon Ball=dragon ball · Digimon=digimon · Star Wars Unlimited=star wars · Riftbound=riftbound · Otro=-
    Producto | Carta suelta=- · Sobre=\bsobres?\b|booster(?! box) · Caja de sobres=booster box|caja de sobres|display · Mazo=\bmazo|deck|commander · Bundle o caja especial=bundle|coleccion|gift|starter · Fundas y tapetes=\bfundas?\b|tapete|playmat|carpeta`+C_IDIO+C_GRAD+C_SELL+String.raw`
    Foil ? | \bfoil
    Expansión &libre`};
  DETAILS['Cromos y trading cards']={'*':String.raw`
    Producto | Cromo suelto=- · Sobre=\bsobre\b · Caja de sobres=caja|box|display · Álbum=\balbum · Colección completa=completa · Trading card=trading|rookie|topps chrome|prizm|panini select · Fundas o archivador=\bfundas?\b|archivador|toploader
    Editorial | Panini=panini|adrenalyn|megacracks · Topps=topps|match attax · Este=\beste\b · Fher, Maga, Bruguera…=fher|\bmaga\b|bruguera|ruiz romero · Otra=-
    Tema | Fútbol=futbol|laliga|\bliga\b|mundial|eurocopa|champions|megacracks|adrenalyn|messi · NBA=\bnba|baloncesto · Fórmula 1 y motor=formula 1|\bf1\b|motogp · Dibujos y series=dibujos|serie|dragon ball|disney|heidi|mazinger · Animales y cultura=animales|naturaleza|vida y color · Otro=-
    Temporada o año &libre
    Autografiada ? | autograf|\bauto\b|signed
    Numerada (serie limitada) ? | numerad|/\d{2,3}\b
    Rookie ? | rookie|\brc\b`+C_GRAD};
  DETAILS['Antigüedades']={'*':C_CONS+String.raw`
    Objeto | Mueble=mueble|mesa|silla|arcon|comoda · Porcelana y cerámica=porcelana|ceramica|loza|lladro · Reloj=reloj · Lámpara=lampara|quinque · Religioso=religios|virgen|cristo|crucifijo · Técnico (radios, cámaras, máquinas)=radio|camara|maquina|registradora|telefono · Cristal y plata=cristal|\bplata · Pintura y escultura=\boleo|pintura|escultura · Otro=-
    Siglo | XVII o antes=xvii\b|xvi\b · XVIII=xviii · XIX=\bxix · Primera mitad del XX=principios del siglo xx|anos (?:20|30|40)|art ?deco|modernis · Segunda mitad del XX=anos (?:50|60|70|80)|vintage`};
  DETAILS['Coleccionismo']={'*':C_CONS,
    'Detectores de metales':String.raw`
    Sumergible ? | sumergible|waterproof|submar
    Multifrecuencia ? | multi-?frec|multi-?iq|simultane
    Plato #cm! | 22 · 28 · 33`,
    'Relojes de colección':String.raw`
    Movimiento | Cuerda manual=cuerda|manual · Automático=automatic · Cuarzo=cuarzo|quartz
    Tipo | Pulsera=pulsera · Bolsillo=bolsillo · Pared o mesa=pared|mesa|carillon
    Funciona ? | funciona(?!l)`,
    'Plumas y mecheros':String.raw`
    Pieza | Pluma=pluma|estilografica · Bolígrafo=boligrafo · Mechero=mechero|zippo|dupont
    Plumín de oro ? | plumin de oro|14 ?k|18 ?k`,
    'Minerales y fósiles':String.raw`
    Pieza | Mineral=mineral|cuarzo|amatista|pirita · Fósil=fosil|trilobite|ammonite · Meteorito=meteorit · Ámbar=ambar
    Procedencia indicada ? | procedencia|\bmina\b`};
