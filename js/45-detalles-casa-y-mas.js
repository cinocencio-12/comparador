// Comparador · 45-detalles-casa-y-mas.js
// Detalles propios de cada categoría (moda, niños, tecnología, casa, bricolaje, cocina, cultura, motor…). Misma forma de
// escribir que en 44-detalles-aficiones.js (la explicación está allí); el motor está en 46-detalles-y-filtros.js.
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).

  // ==================== MODA Y BELLEZA ====================
  const D_TEJ=String.raw`
    Material | Algodón=algodon|cotton · Lino=lino|linen · Lana / merino=\blana|merino|wool · Seda=seda|silk · Piel=\bpiel\b|leather|cuero · Vaquero=vaquer|denim · Sintético=poliester|polyester|nailon|nylon|sintetic · Punto=\bpunto`;
  const D_TEMP='\n    Temporada | Verano=verano|summer · Invierno=invierno|winter|termic|polar · Entretiempo=entretiempo';
  const D_CORTE=String.raw`
    Corte | Súper skinny=super ?-?skinny · Skinny / pitillo=skinny|pitillo · Slim=\bslim · Tapered (estrecho abajo)=tapered|conic · Campana=campana|flare|acampanad · Bootcut (media campana)=boot ?cut · Palazzo=palazzo · Balloon=balloon|barrel · Mom / dad=\bmom\b|\bdad\b · Ancho / holgado=\bancho|wide|baggy|oversize|relaxed|loose · Recto / regular=\brect[oa]\b|straight|regular
    Tiro (cintura) | Alto=tiro alto|cintura alta|high[ -](waist|rise) · Medio=tiro medio|cintura media|mid[ -](waist|rise) · Bajo=tiro bajo|cintura baja|low[ -](waist|rise)
    Largo | Largo=- · Tobillero=tobiller|ankle|cropped · Pirata / capri=pirata|capri · Bermuda / corto=bermuda|short|corto`;
  DETAILS['Ropa']={'*':D_GEN+D_TEJ+D_TEMP+String.raw`
    Estampado | Liso=\bliso · Rayas=rayas|stripe · Flores=flores|floral · Cuadros=cuadros · Animal print=leopard|animal`,
    'Vestidos;Faldas;Monos':String.raw`
    Largo | Corto=corto|\bmini\b · Midi=midi · Largo=largo|maxi
    Ocasión | Diario=casual|diario · Fiesta=fiesta|coctel · Boda / invitada=boda|invitada|ceremonia
    Manga | Sin mangas=sin manga|tirante · Corta=manga corta · Larga=manga larga`,
    'Camisetas;Polos;Camisas;Blusas;Tops;Jerséis y sudaderas':String.raw`
    Manga | Sin mangas=sin manga|tirante · Corta=manga corta · Larga=manga larga
    Cuello | Redondo=cuello redondo · Pico=pico · Alto=cuello alto · Capucha=capucha|hoodie
    Corte | Ajustado=slim|ajustad · Normal=regular · Holgado=oversize|holgad`,
    'Pantalones;Vaqueros;Shorts;Leggings':D_CORTE,
    'Pantalones':String.raw`
    Estilo + | De vestir=de vestir|\btraje|dress pants · De pinzas=pinzas|pleat · Chino / Docker=chino|docker · Cargo=cargo · Jogger / chándal=jogger|chandal|sweatpant · Montaña=montana|alpin|escalada|mountain · Trekking=trekking|senderismo|hiking · Nieve / esquí=nieve|\bski\b|esqui|snow · Moto=\bmoto · Trabajo=trabajo|workwear · Informal=casual|informal${D_CORTE}
    Pinzas | Sin pinzas=sin pinzas|flat front · 1 pinza=1 pinza|una pinza · Doble pinza=doble pinza|2 pinzas
    Impermeable ? | impermeable|waterproof|gore|\d{4,5} ?mm
    Forro / abrigo | Sin forro=sin forro · Polar=polar|fleece · Acolchado=acolchad|padded|primaloft · Softshell=softshell
    Desmontable (se hace corto) ? | desmontable|zip-?off|convertible
    Elástico (stretch) ? | stretch|elastic|elastan`,
    'Abrigos':String.raw`
    Tipo de abrigo | Sobretodo=sobretodo|overcoat|topcoat · Gabardina / trench=gabardina|trench · Tres cuartos / chaquetón=tres cuartos|3/4|chaqueton|peacoat|marinero · Trenca=trenca|duffle · Parka=parka · Plumífero largo=plumifer|plumas|down · Capa / poncho=\bcapa\b|poncho|\bcape\b · Abrigo de paño=\bpano\b|\blana\b|wool|cashmere
    Abriga para | Pleno invierno=invierno|plumas|down|termic · Entretiempo=entretiempo|ligero|light · Solo vestir=-
    Largo | Corto=corto · Medio (rodilla)=rodilla|midi|3/4 · Largo=largo|maxi|long
    Cierre | Una fila de botones=una fila|single breasted · Cruzado (doble fila)=cruzad|double breasted|doble fila · Cremallera=cremallera|zip · Cinturón=cinturon|belted
    Capucha ? | capucha|hood
    Impermeable ? | impermeable|waterproof|gore`,
    'Chaquetas;Chalecos':String.raw`
    Tipo de chaqueta | Cazadora bomber=bomber|aviador · Cazadora biker / motera=biker|motera|perfecto · Cazadora vaquera=vaquer|denim · Cazadora=cazadora · Sahariana / field=sahariana|field jacket|m-?65 · Plumífero corto=plumifer|plumas|down|acolchad · Cortavientos / chubasquero=cortavientos|chubasquero|windbreaker · Softshell=softshell · Polar=polar|fleece · Técnica de montaña o nieve=montana|esqui|\bski\b|snow|hardshell
    Abriga para | Pleno invierno=invierno|plumas|down|termic · Entretiempo=entretiempo|ligera|light
    Capucha ? | capucha|hood
    Impermeable ? | impermeable|waterproof|gore`,
    'Trajes;Americanas':String.raw`
    Tipo de prenda | Traje de 2 piezas=2 piezas|dos piezas · Traje con chaleco (3 piezas)=3 piezas|tres piezas|con chaleco · Americana / blazer=americana|blazer · Levita=levita|frock · Chaqué=chaque\b|morning coat · Frac=\bfrac\b|tailcoat · Esmoquin=esmoquin|smoking|tuxedo
    Cierre | Una fila de botones=una fila|single breasted · Cruzado (doble fila)=cruzad|double breasted|doble fila
    Corte | Slim=\bslim · Regular=regular|clasic · Holgado=oversize|holgad
    Solapa | Muesca=muesca|notch · Pico=solapa de pico|peak · Chal=\bchal\b|shawl
    Ocasión | Diario / oficina=oficina|diario · Ceremonia=boda|ceremonia|novio|fiesta`,
    'Ropa de baño':String.raw`
    Tipo | Bikini=bikini · Bañador=banador · Bermuda=bermuda|short · Trikini=trikini`,
    'Ropa interior;Sujetadores;Calcetines y medias;Pijamas;Batas':String.raw`
    Unidades del pack # | 1 · 3 · 5 ~ pack (?:de )?(\d+)
    Aro ? | con aro`};
  DETAILS['Complementos']={'*':D_GEN+String.raw`
    Material | Piel=\bpiel\b|leather|cuero · Plata=plata|silver · Oro=\boro\b|gold · Acero=acero|steel · Seda=seda · Lana=lana · Textil=lona|algodon|textil · Sintético=polipiel|sintetic`,
    'Bolsos;Mochilas;Bolsos de fiesta;Riñoneras':String.raw`
    Forma | Bandolera=bandolera|crossbody · Tote / shopper=tote|shopper · Mochila=mochila|backpack · De mano=clutch|mano · Hobo=hobo · Riñonera=rinonera
    Tamaño | Pequeño=mini|pequen · Mediano=median · Grande=grande|maxi
    Cabe portátil ? | portatil|laptop`,
    'Relojes':String.raw`
    Movimiento | Automático=automatic · Cuarzo=cuarzo|quartz · Solar=solar|eco-?drive · Inteligente=smart|garmin|apple watch
    Caja #mm! | 36 · 40 · 44
    Resistencia al agua | 30 m=\b30 ?m|3 ?atm · 50 m=\b50 ?m|5 ?atm · 100 m=100 ?m|10 ?atm · 200 m=200 ?m|20 ?atm
    Correa | Acero=acero · Cuero=cuero|piel · Silicona=silicona|caucho · Nato=nato`,
    'Gafas de sol':String.raw`
    Polarizadas ? | polariz
    Forma | Aviador=aviador|aviator · Cuadrada=cuadrad|wayfarer · Redonda=redond · Ojo de gato=gato|cat eye
    Protección | Categoría 2=cat\w* ?2 · Categoría 3=cat\w* ?3 · Categoría 4=cat\w* ?4`,
    'Colgantes y collares;Pendientes;Pulseras;Anillos':String.raw`
    Metal | Oro=\boro\b|gold · Plata=plata|silver · Chapado=chapad|banad|plated · Acero=acero
    Piedra | Diamante=diamant · Circonita=circonit · Perla=perla · Sin piedra=-`,
    'Llaveros y pines':String.raw`
    Tipo | Llavero=llavero|keychain · Pin=\bpins?\b
    Tema | Airsoft / militar=militar|airsoft|granada|rifle|pistola · Cine y series=marvel|star wars|batman · Otro=-`};
  DETAILS['Belleza']={'*':D_GEN,
    'Pelo':String.raw`
    Producto | Champú=champu|shampoo · Acondicionador=acondicionador|conditioner · Mascarilla=mascarilla · Tinte=tinte · Fijador=cera|gomina|laca
    Tipo de pelo | Seco=seco · Graso=graso · Rizado=rizad|curl · Teñido=tenid|color · Anticaída=anticaida
    Contenido #ml! | 100 · 300 · 500`,
    'Secadores y planchas':String.raw`
    Aparato | Secador=secador|dryer · Plancha=plancha|straight · Rizador=rizador|tenacilla · Cepillo=cepillo
    Potencia #W! | 1200 · 1800 · 2200
    Iónico ? | ionic`,
    'Depilación':String.raw`
    Aparato | Afeitadora=afeitadora|shaver · Recortadora=recortador|barber|trimmer · Maquinilla=maquinilla|razor · Depiladora=depiladora · Luz pulsada (IPL)=\bipl\b|luz pulsada|laser
    En mojado ? | wet|agua|mojado
    Sin cable ? | sin cable|recargable|inalambric`};
  DETAILS['Cuidado masculino']={'*':String.raw`
    Contenido #ml! | 50 · 100 · 200
    Tipo de piel | Seca=\bseca · Grasa=grasa · Mixta=mixta · Sensible=sensible · Todas=toda
    Aroma | Sin perfume=sin perfume|fragrance free|unscented · Madera=madera|wood|sandalo|cedro · Cítrico=citric|limon|bergamota · Mentol / fresco=mentol|menta|\bfresh · Tabaco / cuero=tabaco|cuero|bourbon · Otro=-
    Natural / vegano ? | natural|vegan|organic`,
    'Cuidado de la barba':String.raw`
    Producto | Aceite=aceite|\boil · Bálsamo=balsamo|balm · Champú=champu|shampoo|\bwash · Cera de bigote=bigote|mustache|\bcera · Crecimiento=crecimiento|growth|minoxidil · Tinte=tinte|color · Cepillo / peine=cepillo|peine|brush|comb · Recortadora=recortador|barbero|trimmer · Tijeras=tijera
    Tipo de barba | Corta=corta · Media=media · Larga=larga
    Barba canosa ? | canas|canosa|grey`,
    'Afeitado':String.raw`
    Producto | Espuma=espuma|foam · Gel=\bgel · Crema=\bcrema|cream · Jabón=jabon|soap · Aceite preafeitado=pre-?afeitad|pre-?shave|aceite · Maquinilla manual=maquinilla|razor|mach ?3|fusion · Maquinilla clásica (hoja doble)=clasica|safety|doble filo|merkur|muhle · Navaja=navaja|shavette · Afeitadora eléctrica=afeitadora|shaver · Recambios / cuchillas=recambio|cuchillas|hojas|blades · Brocha=brocha|tejon
    Tipo de afeitadora | Láminas=lamina|foil|braun · Rotativa=rotativ|philips
    En mojado ? | wet|mojado|ducha|agua
    Se limpia sola ? | clean ?(&|and) ?|base de limpieza|limpieza automatica`,
    'Aftershave':String.raw`
    Formato | Loción=locion|lotion|splash · Bálsamo=balsamo|balm · Gel=\bgel · Crema=\bcrema|cream · Piedra de alumbre=alumbre|alum
    Alcohol | Con alcohol=locion|splash · Sin alcohol=sin alcohol|alcohol ?free|balsamo|balm
    Efecto + | Calmante=calm|sooth|aloe · Hidratante=hidrat|hydrat · Refrescante=refresc|mentol|cool`,
    'Cabello de hombre':String.raw`
    Producto | Champú=champu|shampoo · Acondicionador=acondicionador · Cera / pomada=\bcera|pomada|clay|arcilla|\bwax · Gomina / gel=gomina|\bgel · Fibras capilares=fibras|toppik · Loción anticaída=minoxidil|locion · Tinte=tinte|canas · Cortapelos=cortapelo|clipper|maquina de cortar
    Problema + | Caída=caida|minoxidil|hair loss · Caspa=caspa|dandruff · Graso=graso · Canas=canas|grey · Seco=seco
    Fijación | Suave=fijacion suave|light hold · Media=fijacion media · Fuerte=fuerte|strong
    Acabado | Mate=\bmate\b|matte · Brillo=brillo|shine · Natural=natural`,
    'Depilación masculina':String.raw`
    Método | Recortadora corporal=recortador|body ?groom|trimmer · Cuchilla=cuchilla|maquinilla · Crema depilatoria=\bcrema|veet|nair · Cera=\bcera · Luz pulsada (IPL)=\bipl\b|luz pulsada|laser · Depiladora=depiladora
    Zona + | Cuerpo=cuerpo|corporal|body · Zona íntima=intim|ball|groin · Espalda=espalda|\bback\b · Nariz y orejas=nariz|orejas|nose
    Apta para la ducha ? | ducha|wet|waterproof|ipx?7`,
    'Facial de hombre':String.raw`
    Producto | Hidratante=hidratante|moistur · Antiedad=antiedad|anti-?arrugas|anti-?age · Limpiador=limpiador|cleanser · Exfoliante=exfoliant|scrub · Contorno de ojos=contorno|\beye · Sérum=serum · Labial=labial|\blip
    Factor de protección # | 15 · 30 · 50 ~ (?:spf|fps) ?(\d{2})`,
    'Cuerpo y desodorante':String.raw`
    Producto | Desodorante=desodorante|deo\b|antitranspir · Gel de ducha=gel de (ducha|bano)|shower · Crema corporal=corporal|body lotion · Manos y pies=manos|pies
    Formato | Roll-on=roll-?on · Barra=stick|barra · Espray=spray|aerosol
    Sin aluminio ? | sin aluminio|aluminium free`};
  DETAILS['Perfumes']={'*':String.raw`
    Para | Mujer=mujer|femme|women|her\b · Hombre=hombre|homme|\bmen\b|him\b · Unisex · Niño/a=nin[oa]s|infantil
    Concentración | Parfum / extracto=extrait|extracto|(?<!eau de )\bparfum$ · Eau de parfum=eau de parfum|\bedp\b · Eau de toilette=eau de toilette|\bedt\b · Colonia=colonia|cologne|\bedc\b
    Contenido #ml! | 30 · 50 · 75 · 100 · 200
Momento &momento | Día · Noche · Día y noche
    Familia + | Cítrica=citric|bergamota|limon|pomelo|mandarina|neroli|\bcitrus · Acuática / marina=aqua|acqua|marin|ocean|\bmar\b|\bsea\b|\bsport · Verde / herbal=\bverde|green|vetiver|vetyver|menta|salvia|te verde · Aromática / fougère=fougere|lavanda|aromatic|romero · Floral=floral|flower|\brosa\b|jazmin|iris|azahar|violeta · Frutal=frutal|manzana|\bpina\b|melocoton · Amaderada=madera|amaderad|wood|\boud|cedro|sandalo|pachuli|patchouli · Especiada=especia|spice|spicy|pimienta|canela|cardamomo|azafran · Ambarada / oriental=ambar|amber|oriental|incienso|resina · Dulce / gourmand=vainilla|vanilla|dulce|\btonka|caramelo|chocolate|cafe\b|coffee · Licorosa (whisky, ron, coñac)=whisk|\bron\b|\brum\b|conac|cognac|bourbon|licor · Cuero / tabaco=cuero|leather|tabaco|tobacco
    Color del frasco | Azul=frasco azul|\bbleu\b|\bblue\b|\bazul · Verde=frasco verde · Transparente=frasco transparente · Oscuro / negro=frasco (oscuro|negro)|\bnoir|\bblack\b · Ámbar / marrón=frasco (ambar|marron) · Dorado=frasco dorado|\bgold\b|million · Rojo=frasco rojo|\bred\b|rouge · Otro=-
    Estación + | Primavera / verano=verano|summer|primavera · Otoño / invierno=invierno|winter|otono
    Duración | Ligera (hasta 4 h)=- · Media (4–8 h)=- · Larga (más de 8 h)=larga duracion|long lasting|intense|elixir
    Tester ? | tester|sin caja
    Estuche ? | estuche|\bset\b|cofre
    Recargable ? | recargable|refill`};
  DETAILS['Cosmética y cremas']={'*':D_GEN+String.raw`
    Tipo de piel | Seca=\bseca · Grasa=grasa|acne · Mixta=mixta · Sensible=sensible · Madura=antiedad|anti-?arrugas|madura
    Activo + | Retinol=retin · Ácido hialurónico=hialuronic · Vitamina C=vitamina c · Niacinamida=niacinamid · Ceramidas=ceramid · Salicílico=salicilic
    Contenido #ml! | 30 · 50 · 200 · 400
    Factor de protección # | 15 · 30 · 50 ~ (?:spf|fps) ?(\d{2})
    Vegano ? | vegan
    Sin perfume ? | sin perfume|fragrance free`};
  // Maquillaje: en el orden en que se aplica
  const D_TONO=String.raw`
    Tono | Muy claro=porcelain|porcelana|\bfair\b|muy claro · Claro=\bclaro|\blight\b|ivory|marfil · Medio=\bmedio|medium|beige|natural · Bronceado=bronceado|\btan\b|dorado|honey · Oscuro=oscuro|\bdeep\b|\bdark\b
    Subtono | Frío (rosado)=\bfrio|\bcool · Neutro=\bneutr · Cálido (amarillo)=calido|\bwarm · Oliva=oliva|olive`;
  const D_ACAB=String.raw`
    Acabado | Mate=\bmate\b|matte · Satinado=satinad|satin · Luminoso / glow=luminos|glow|radian|dewy · Natural=natural · Brillo=\bbrillo|gloss|shin · Metalizado / purpurina=metaliz|glitter|purpurina|shimmer`;
  const D_COLOR=String.raw`
    Familia de color | Nude / marrón=nude|marron|brown · Rosa=\brosa|pink · Rojo=\broj[oa]|\bred\b · Melocotón / coral=melocoton|peach|coral · Burdeos / ciruela=burdeos|ciruela|berry|plum · Dorado / bronce=dorad|bronce|gold · Negro=negr[oa]|black · Azul / verde=azul|blue|verde|green · Multicolor=multicolor|paleta`;
  DETAILS['Maquillaje']={'*':String.raw`
    Resistente al agua ? | waterproof|resistente al agua|water ?resist
    Larga duración ? | larga duracion|24 ?h|long ?(lasting|wear)|fij
    Vegano ? | vegan
    Sin perfume ? | sin perfume|fragrance free
    Contenido #ml! | 10 · 30 · 60
    Peso neto #g! | 3 · 8 · 15`,
    'Prebases':String.raw`
    Para qué | Alisar poros=poros?|pore|alis|blur · Matificar=matific|mattif|oil ?free · Hidratar=hidrat|hydrat · Iluminar=ilumin|glow|radian · Corregir color=corrector de color|color correct|antirroj|verde
    Zona | Rostro=rostro|face · Ojos=\bojos|eye · Labios=labio|\blip
    Tipo de piel | Seca=\bseca · Grasa=grasa · Mixta=mixta · Sensible=sensible · Todas=toda`,
    'Bases':String.raw`
    Formato | Fluida=fluid|liquid|serum · Crema=\bcrema|cream|mousse · Barra=stick|barra · Cushion=cushion · Polvo=polvo|powder · BB / CC cream=\b(bb|cc) ?cream|\b(bb|cc)\b
    Cobertura | Ligera=ligera|sheer|light coverage · Media=media · Alta=alta cobertura|full cover|cobertura total${D_TONO}${D_ACAB}
    Tipo de piel | Seca=\bseca · Grasa=grasa · Mixta=mixta · Sensible=sensible · Todas=toda
    Factor de protección # | 15 · 30 · 50 ~ (?:spf|fps) ?(\d{2})`,
    'Correctores':String.raw`
    Formato | Líquido=liquid|fluid · Crema=\bcrema|cream · Barra=stick|barra · Paleta=paleta|palette
    Para qué | Ojeras=ojeras|under ?eye · Imperfecciones=imperfecc|granos|spot · Corregir color=color correct|verde|naranja
    Cobertura | Media=media · Alta=alta|full cover${D_TONO}`,
    'Polvos':String.raw`
    Tipo de polvo | Traslúcidos=trasl?ucid|translucent · Compactos con color=compact|pressed · Sueltos con color=suelto|loose · De sellado / baking=baking|sellad|setting powder|banana
    Formato | Suelto=suelto|loose · Compacto=compact|pressed${D_TONO}${D_ACAB}`,
    'Coloretes, bronceadores e iluminadores':String.raw`
    Producto | Colorete=colorete|blush|rubor · Bronceador=bronce|bronzer · Contorno=contorno|contour|sculpt · Iluminador=iluminador|highlight
    Formato | Polvo=polvo|powder · Crema=\bcrema|cream · Líquido=liquid · Barra=stick|barra${D_COLOR}${D_ACAB}`,
    'Sombras de ojos;Paletas y estuches':String.raw`
    Presentación | Individual=individual|\bmono · Dúo / cuarteto=\bduo|quad|cuarteto · Paleta=paleta|palette · Barra / crema=stick|crema|liquid
    Número de tonos # | 1 · 4 · 9 · 18 ~ (\d{1,2}) ?(?:tonos|colores|sombras|shades)${D_COLOR}${D_ACAB}`,
    'Eyeliners y lápices de ojos':String.raw`
    Formato | Rotulador=rotulador|\bpen\b|\bmarker|felt · Líquido con pincel=liquid|pincel · Gel=\bgel · Lápiz / kohl=lapiz|pencil|kohl|khol
    Punta | Fina=fina|micro|precision · Biselada=bisel · Estándar=-
    Retráctil ? | retractil|automatic${D_COLOR}${D_ACAB}`,
    'Máscaras de pestañas':String.raw`
    Efecto + | Volumen=volum · Longitud=longitud|alarga|length · Curva=curv|curl · Definición=defin · Tubing (sale con agua)=tubing
    Color | Negro=negr[oa]|black · Marrón=marron|brown · Transparente=transparent|clear · Otro=-`,
    'Cejas':String.raw`
    Formato | Lápiz=lapiz|pencil · Gel=\bgel|soap|jabon · Pomada=pomada · Polvo=polvo|powder · Rotulador=rotulador|\bpen\b
    Tono de ceja | Rubio=rubi[oa]|blond|taupe · Castaño=castan|brown|brunette · Negro=negr[oa]|black · Gris=gris|grey · Transparente=transparent|clear`,
    'Labios':String.raw`
    Producto | Barra de labios=barra de labios|pintalabios|lipstick · Labial líquido=labial liquid|liquid lip|tinta · Perfilador=perfilador|lip ?liner · Brillo / gloss=gloss|brillo de labios · Bálsamo con color=balsamo|balm|\btint · Voluminizador=volumin|plump${D_COLOR}${D_ACAB}`,
    'Brumas fijadoras':String.raw`
    Efecto | Fijar=fij|setting|\bfix · Hidratar / refrescar=hidrat|refresc · Matificar=matific|matte|\bmate\b · Iluminar=glow|dewy|ilumin
    Con alcohol | Sin alcohol=sin alcohol|alcohol ?free · Con alcohol=-
    Tipo de piel | Seca=\bseca · Grasa=grasa · Mixta=mixta · Sensible=sensible · Todas=toda`,
    'Pestañas postizas':String.raw`
    Tipo | Tira completa=tira|strip · Individuales / grupos=individual|cluster|grupo · Magnéticas=magnet
    Pegamento incluido ? | pegamento|glue|adhesiv`,
    'Brochas y esponjas':String.raw`
    Artículo | Brocha=brocha|brush|pincel · Esponja=esponja|blender|sponge · Borla=borla|puff · Rizador de pestañas=rizador|curler · Limpiador de brochas=limpiador|cleaner · Juego=\bset\b|juego|\bkit
    Para | Rostro=base|polvo|rostro|face · Ojos=\bojo|eye|sombra · Labios y cejas=labio|ceja|brow|\blip
    Cerdas | Sintéticas=sintetic|vegan · Naturales=natural`};

  // ==================== VIAJE ====================
  const D_EQUIPAJE=String.raw`
    Capacidad #L! | 25 · 40 · 70 · 100
    Peso #kg! | 1 · 2 · 3 · 4
    Vale como equipaje de | Bajo el asiento=40 ?x ?(20|30) ?x|underseat|bajo (el )?asiento · Cabina=cabina|cabin|55 ?x · Facturar=facturar|grande|median
    Compartimento para portátil ? | portatil|laptop
    Impermeable ? | impermeable|waterproof|repelente`;
  DETAILS['Maletas']={'*':String.raw`
    Material | Rígida: policarbonato=policarbonato|polycarbonate|\bpc\b · Rígida: ABS=\babs\b · Rígida: aluminio=alumin · Blanda=bland|textil|nylon|poliester
    Altura #cm! | 55 · 67 · 80${D_EQUIPAJE}
    Ruedas | 2 ruedas=\b2 ruedas · 4 ruedas=4 ruedas|spinner|8 ruedas · Sin ruedas=sin ruedas
    Candado TSA ? | \btsa
    Ampliable ? | ampliable|extensible|expand
    Piezas del juego # | 1 · 2 · 3 ~ (?:set|juego) (?:de )?(\d)`};
  DETAILS['Bolsas y mochilas de viaje']={'*':D_EQUIPAJE+String.raw`
    ${D_GEN}
    Material | Lona=lona|canvas · Piel=\bpiel\b|cuero|leather · Nailon / poliéster=nylon|nailon|poliester
    Ruedas | Con ruedas=con ruedas|trolley · Sin ruedas=-`,
    'Neceseres':String.raw`
    Se cuelga ? | gancho|colgar|colgante
    Transparente (avión) ? | transparent
    ${D_GEN}`};
  DETAILS['Accesorios de viaje']={'*':'',
    'Adaptadores de enchufe':String.raw`
    Destino + | Reino Unido=reino unido|\buk\b|ingles · EE. UU.=ee\.? ?uu|\busa?\b|american · Japón=japon · Australia=australia · Universal=universal
    Puertos USB # | 1 · 2 · 4 ~ (\d) ?(?:puertos|usb)
    Potencia #W! | 20 · 65 · 100`,
    'Candados y básculas':String.raw`
    Artículo | Candado=candado · Báscula=bascula|balanza
    Candado TSA ? | \btsa`,
    'Cojines de cuello':String.raw`
    Relleno | Viscoelástica=visco|memory · Hinchable=hinchable|inflable · Fibra=fibra|microperl`,
    'Organizadores de maleta':String.raw`
    Piezas # | 3 · 6 · 8 ~ (\d+) ?(?:piezas|pcs|uds)
    De compresión ? | compres`};
  DETAILS['Guías y mapas']={'*':String.raw`
    Destino | España=espana|spain · Italia=italia · Francia=francia|paris · Portugal=portugal|lisboa · Reino Unido=londres|reino unido · Grecia=grecia · Resto de Europa=europa|alemania|suiza|austria|noruega|islandia · Asia=japon|asia|tailandia|china · América=nueva york|estados unidos|mexico|argentina · Otro=-
    Idioma | Español=espanol|castellano · Inglés=ingles|english · Italiano=italiano
    Edición (año) # | 2018 · 2022 · 2024 ~ \b(20\d{2})\b`};

  // ==================== NIÑOS Y JUEGOS ====================
  const D_EDAD=String.raw`
    Edad desde #años | 1 · 3 · 6 · 9 · 12 ~ (?:\+ ?|desde |a partir de )?(\d{1,2}) ?(?:\+|anos)`;
  DETAILS['Juguetes']={'*':D_EDAD+String.raw`
    Personaje / marca | Marvel=marvel|spider-?man|avengers|vengadores · Star Wars=star wars · Pokémon=pokemon · SuperThings=superthing · Patrulla Canina=patrulla canina|paw patrol · Hot Wheels=hot wheels · Playmobil=playmobil · Nerf=nerf · Sonic=sonic · Super Mario=mario · Barbie=barbie · Disney=disney|frozen
    Funciona con | Pilas=\bpilas · Batería recargable=recargable|usb|bateria · Sin pilas=-
    Educativo ? | educativ|stem|montessori
    Exterior ? | exterior|aire libre`,
    'Radiocontrol y drones':D_EDAD+String.raw`
    Vehículo | Coche=coche|car\b|buggy|crawler · Dron=dron|drone|quad · Barco=barco · Avión / helicóptero=avion|helicopter · Tanque=tanque
    Escala | 1:8=1[:/]8\b · 1:10=1[:/]10 · 1:12=1[:/]12 · 1:16=1[:/]16 · 1:18=1[:/]18 · 1:24=1[:/]24
    Tracción 4x4 ? | 4x4|4wd
    Velocidad #km/h! | 20 · 40 · 60
    Con cámara ? | camara|fpv`,
    'Lanzadores de espuma':D_EDAD+String.raw`
    Dardos incluidos # | 6 · 12 · 25 ~ (\d+) ?dardos
    Motorizado ? | motoriz|electric|automatic`,
    'Construcción':D_EDAD+String.raw`
    Piezas # | 100 · 300 · 1000 ~ (\d+) ?(?:piezas|pcs)
    Sistema | Bloques=bloque|brick · Magnético=magnet|iman · Madera=madera · Metal (Meccano)=meccano`,
    'Peluches':D_EDAD+String.raw`
    Tamaño #cm! | 20 · 35 · 60
    Interactivo ? | interactiv|habla|sonido`};
  DETAILS['Bebés']={'*':String.raw`
    Etapa | 0–3 meses=0-?3 ?m|recien nacido|newborn · 3–6 meses=3-?6 ?m · 6–12 meses=6-?12 ?m · 12–24 meses=12-?(18|24) ?m · Más de 2 años=[23]-?\d? ?anos
    ${D_GEN.replace('Mujer=mujer|senora|chica|women|ladies · Hombre=hombre|caballero|chico|\\bmen\\b · Unisex · Niño/a=nin[oa]s?|infantil|junior|kids?','Niña=\\bnina · Niño=\\bnino · Unisex')}`,
    'Sillas de coche':String.raw`
    Grupo | 0+ (hasta 13 kg)=0\+ · i-Size 40–105 cm=40-105 · i-Size 76–150 cm=76-150 · i-Size 100–150 cm=100-150
    Isofix ? | isofix
    A contramarcha ? | contramarcha|acm\b|rear
    Gira 360° ? | 360`,
    'Carritos y paseo':String.raw`
    Tipo | Silla ligera=ligera|compact · Dúo=\bduo\b · Trío=\btrio\b · Gemelar=gemelar|doble
    Peso #kg! | 6 · 9 · 13
    Apto cabina de avión ? | cabina|avion`,
    'Cambiadores':String.raw`
    Tipo de cambiador | Portátil (para el bolso)=portatil|viaje|travel|plegable de paseo|para el bolso · Desechable=desechable|un solo uso · Mueble / cómoda (fijo)=mueble|comoda · Con bañera=banera · De pared (abatible)=pared|abatible · Sobre la cuna o cómoda=sobre (la )?(cuna|comoda)|adaptable|encimera · Con patas plegable=patas|tijera · Solo colchoneta=colchoneta|\bfunda
    Medidas #cm | 50 · 70 · 80 ~ (\d{2,3}) ?x ?\d{2,3}
    Peso máximo #kg! | 11 · 15 · 25
    Impermeable / se limpia fácil ? | impermeable|lavable|waterproof|limpi
    Colchoneta incluida ? | con colchoneta|colchoneta incluida
    Bolsillos (pañales, toallitas) ? | bolsillo|organizador|porta ?panales
    Bordes antivuelco ? | antivuelco|bordes|elevad`,
    'Bolsos de bebé':String.raw`
    Forma | Mochila=mochila|backpack · Bolso=bolso|tote · Bandolera=bandolera · Organizador de carro=organizador
    Cambiador incluido ? | con cambiador|cambiador incluido|\+ ?cambiador
    Bolsillo térmico (biberón) ? | termic|isoterm|biberon
    Se engancha al carro ? | engancha|carrito|correas|ganchos
    Capacidad #L! | 10 · 18 · 25`,
    'Pañales e higiene':String.raw`
    Talla del pañal | 1=talla 1|t1\b · 2=talla 2|t2\b · 3=talla 3|t3\b · 4=talla 4|t4\b · 5=talla 5|t5\b · 6=talla 6|t6\b
    Unidades # | 50 · 100 · 200 ~ (\d{2,3}) ?(?:panales|uds|unidades)`,
    'Tronas':String.raw`
    Tipo de trona | Portátil / de viaje=portatil|viaje|plegable de viaje|textil|\bbolso · De mesa (se engancha)=engancha|de mesa|gancho|hook · Elevador para silla=elevador|booster · Evolutiva=evolutiv|tripp|crece · Fija plegable=plegable · Fija=-
    Edad desde #meses | 3 · 6 · 12 ~ (\d{1,2}) ?(?:meses|m\b)
    Peso máximo #kg! | 15 · 25 · 100
    Arnés | 3 puntos=3 puntos · 5 puntos=5 puntos
    Bandeja extraíble ? | bandeja
    Plegada cabe en el bolso o el coche ? | compact|bolsa de transporte|ligera
    Se limpia fácil / lavable ? | lavable|limpi`,
    'Vajilla y comidas':String.raw`
    Artículo | Plato=\bplato · Babero=babero · Vaso de aprendizaje=vaso|learning cup · Cubiertos=cubiert|cuchara · Termo=termo · Procesador (papillas)=procesador|babycook|papilla · Calientabiberones=calienta
    Material | Silicona=silicon · Bambú=bamb · Plástico=plastic · Acero=acero
    Con ventosa ? | ventosa`,
    'Cunas y habitación':String.raw`
    Tipo de cuna | De viaje (portátil)=viaje|travel|portatil|parque cuna · Colecho=colecho|next2me|co-?sleep · Minicuna / moisés=minicuna|moises · Convertible en cama=convertible|evolutiv · Cuna fija=\bcuna
    Medida del colchón | 50×80 cm=50 ?x ?80 · 60×120 cm=60 ?x ?120 · 70×140 cm=70 ?x ?140
    Peso #kg! | 6 · 12 · 25
    Con ruedas ? | ruedas`,
    'Biberones y lactancia':String.raw`
    Material | Vidrio=vidrio|cristal · Plástico=plastic|\bpp\b · Silicona=silicona
    Contenido #ml! | 150 · 260 · 330
    Anticólicos ? | anticolic`,
    'Vigilabebés':String.raw`
    Con cámara ? | camara|video
    Wifi ? | wi-?fi
    Visión nocturna ? | nocturna`};
  DETAILS['Juegos']={'*':D_EDAD+String.raw`
    Jugadores | Solo=solitario · 2=\b2 jugadores · 2–4=2-4 · 2–6=2-6 · Más de 6=party|fiesta
    Idioma | Español=espanol|castellano · Inglés=ingles|english
    Duración #min! | 20 · 45 · 90 · 150`,
    'Puzles':String.raw`
    Piezas # | 100 · 500 · 1000 · 2000 ~ (\d+) ?(?:piezas|pcs|pieces)
    Tipo | 2D=- · 3D=3d · Madera=madera`,
    'Cartas coleccionables':String.raw`
    Juego | Pokémon=pokemon · Magic=magic · Yu-Gi-Oh!=yu-?gi · One Piece=one piece · Lorcana=lorcana
    Producto | Sobre=sobre|booster(?! box) · Caja=booster box|caja|display · Mazo=mazo|deck · Lata=lata|tin · Carta suelta=carta suelta|single|psa
    Idioma | Español=espanol · Inglés=ingles|english · Japonés=japones|japanese`,
    'Ajedrez y clásicos':String.raw`
    Material | Madera=madera · Plástico=plastic · Magnético=magnet
    Electrónico ? | electronic`,
    'Futbolín y mesas de juego':String.raw`
    Mesa | Futbolín=futbolin · Billar=billar · Ping-pong=ping|tenis de mesa · Air hockey=hockey · Multijuego=multijuego`};
  DETAILS['Nintendo;PlayStation;Xbox;Videojuegos;PC gaming']={'*':String.raw`
    Artículo | Juego=- · Consola=consola|console · Mando=mando|joy-?con|dualsense|controller|gamepad · Auriculares=auricular|headset · Volante=volante|wheel · Memoria / disco=ssd|microsd|tarjeta de memoria · Funda=funda|case\b · Tarjeta regalo / suscripción=eshop|game pass|plus|gift card|suscrip
    Formato | Físico=fisic|cartucho|disco · Digital / código=digital|codigo|key\b|clave
    Plataforma + | Switch 2=switch 2 · Switch=switch(?! 2) · PS5=\bps5|playstation 5 · PS4=\bps4|playstation 4 · Xbox Series X|S=series [xs] · Xbox One=xbox one · PC=\bpc\b|steam · Retro=retro|snes|\bnes\b|mega ?drive|game ?boy|ps[123]\b|gamecube|wii
    Género | Acción / aventura=accion|aventura · Plataformas=plataformas|mario|sonic · Deportes=\bfc ?\d|fifa|nba|golf · Conducción=racing|kart|gran turismo|forza · Rol=\brpg|\brol\b|zelda|pokemon|final fantasy · Estrategia=estrategia|civilization|age of empires · Disparos=shooter|call of duty|battlefield · Lucha=tekken|street fighter|mortal kombat · Familiar / fiesta=party|just dance|lego
    PEGI # | 3 · 7 · 12 · 16 · 18 ~ pegi ?(\d{1,2})
    Estado | Nuevo=nuev|precintad · Segunda mano=segunda mano|usad|seminuev
    Edición especial ? | coleccionista|deluxe|limitad|edition|steelbook`,
    'Consolas':String.raw`
    Almacenamiento | 256 GB=256 · 512 GB=512 · 1 TB=\b1 ?tb · 2 TB=\b2 ?tb
    Con lector de discos ? | lector|disc edition|con disco
    Pack con juego ? | \bpack|bundle|\+`,
    'Mandos':String.raw`
    Inalámbrico ? | inalambric|wireless|bluetooth
    Efecto Hall (sin deriva) ? | hall|tmr
    Palancas traseras ? | palanca|paddle|elite|edge`,
    'Volantes y simulación':String.raw`
    Force feedback ? | force ?feedback|direct drive
    Pedales # | 2 · 3
    Compatible + | PC=\bpc\b · PlayStation=ps[45]|playstation · Xbox=xbox`,
    'Monitores gaming':String.raw`
    Pulgadas #" ! | 24 · 27 · 32
    Resolución | Full HD=full ?hd|1080 · QHD=qhd|1440 · 4K=\b4k|2160
    Refresco #Hz! | 75 · 144 · 180 · 240`,
    'Tarjetas gráficas':String.raw`
    Chip | GeForce RTX=rtx · Radeon=radeon|\brx ?\d · Arc=\barc\b
    Memoria #GB! | 8 · 12 · 16 · 24`};

  // ==================== FOTO, SONIDO Y TECNOLOGÍA ====================
  const D_MONTURA=String.raw`Montura | Nikon Z=\bnikkor z\b|nikon z|z-?mount|montura z · Nikon F=nikon f\b|af-?[sp]\b|\baf ?-?d\b|nikkor|montura f\b|\bnikon d\d · Canon RF=\brf(-s)?\b|eos r · Canon EF / EF-S=\bef(-s)?\b|\beos \d{1,4}d · Canon EF-M=ef-?m\b · Sony E / FE=\bfe\b|e-?mount|sony e\b|montura e\b|\bsel\d · Sony A=a-?mount|montura a\b|minolta · Fujifilm X=\bx[fc]\b|x-?mount|fuji(film)? x · Fujifilm GFX=\bgf[x]?\b · Micro 4/3=micro 4/3|\bmft|\bm43 · L-Mount=l-?mount · Pentax K=pentax · Leica M=leica m · M42 (rosca)=\bm42`;
  DETAILS['Fotografía']={'*':String.raw`
    Sistema (marca de cámara) | Nikon=nikon|nikkor|\baf-?[sp] · Canon=canon|\b(ef|rf)(-[sm])? ?\d · Sony=\bsony|\bfe ?\d|e-mount · Fujifilm=fuji|\bx[fc] ?\d · Panasonic / Lumix=lumix|panasonic · OM System / Olympus=olympus|om system|zuiko · Leica=leica · Pentax=pentax · Hasselblad=hasselblad · GoPro=gopro · DJI=\bdji|osmo · Insta360=insta360
    Estado | Nuevo=nuev · Segunda mano=segunda mano|usad|reacondic`,
    'Cámaras réflex y sin espejo;Cámaras compactas':String.raw`
    Tipo de cámara | Réflex (DSLR)=reflex|dslr|\bd\d{2,4}\b|\beos \d{1,4}d · Sin espejo (mirrorless)=sin espejo|mirrorless|\bz ?\d|\beos r|alpha|\ba[67]\d* · Compacta=compact · Analógica (carrete)=analogic|carrete|film · Bridge=bridge
    ${D_MONTURA}
    Estabilizador en el cuerpo ? | ibis|estabilizador en el cuerpo
    Sensor | Full frame=full ?frame · APS-C=aps-?c · Micro 4/3=micro 4/3|\bmft · 1 pulgada=1 ?("|pulg)
    Megapíxeles #MP! | 20 · 26 · 45
    Vídeo | 4K=\b4k · 6K=\b6k · 8K=\b8k
    Objetivo incluido ? | \bkit\b|\+ ?\d{2}-`,
    'Cámaras de acción':String.raw`
    Resolución | 4K=\b4k · 5,3K=5[.,]3k · 8K=\b8k
    360° ? | 360
    Sumergible sin carcasa ? | sumergible|waterproof`,
    'Objetivos':String.raw`
    ${D_MONTURA}
    Enfoque | Automático (AF)=\baf\b|af-|autofo|autoenfoque|\busm\b|\bstm\b|\bhsm\b|\bvxd\b|\brxd\b|\bef\b|\brf\b|\bfe\b · Manual (MF)=\bmf\b|manual|samyang|laowa|7artisans|ttartisan
    Motor de enfoque | AF-S / SWM=af-?s\b|\bswm · AF-P / STM (paso a paso)=af-?p\b|\bstm · AF / AF-D (necesita motor en la cámara)=\baf ?-?d\b|\baf nikkor · USM=\busm · HSM=\bhsm · Lineal=linear|\bvxd|\bvcm|\bxd\b
    Cubre sensor | Full frame (FX)=\bfx\b|full ?frame|\bdg\b|\bfe\b|\bef ?\d · APS-C (DX)=\bdx\b|aps-?c|ef-?s|rf-?s|\bdc\b|\bxf\b · Micro 4/3=micro 4/3|\bmft
    Diámetro de filtro #mm | 52 · 67 · 77 · 82 ~ (?:filtro|ø) ?(?:de )?(\d{2,3})
    Tipo | Macro=macro|micro-?nikkor · Zoom=zoom|\d{2,3} ?- ?\d{2,3} ?(mm|f/|\b) · Fijo=fijo|prime|(?<![-\d])\d{2,3} ?mm
    Focal #mm! | 24 · 35 · 85 · 200
    Apertura | f/1.x=f/?1[.,] · f/2.x=f/?2[.,] · f/4 o más=f/?[4-9]
    Estabilizado ? | \bis\b|\bvr\b|\boss\b|estabiliz`,
    'Trípodes y estabilizadores':String.raw`
    Tipo | Trípode=tripode · Monopie=monopie · Estabilizador=gimbal|estabilizador|osmo · Flexible=gorillapod|flexible
    Material | Carbono=carbon · Aluminio=alumin
    Carga máxima #kg! | 1 · 3 · 8`,
    'Tarjetas de memoria':String.raw`
    Formato | SD=\bsd(xc|hc)?\b · microSD=micro ?sd · CFexpress=cfexpress
    Capacidad | 64 GB=\b64 · 128 GB=128 · 256 GB=256 · 512 GB=512 · 1 TB=\b1 ?tb
    Clase de vídeo | V30 · V60 · V90`,
    'Filtros':String.raw`
    Diámetro #mm! | 52 · 58 · 67 · 77 · 82
    Montaje del filtro | Rosca=rosca|slim · Magnético=magnet · Cuadrado (portafiltros)=100 ?x|cuadrad|portafiltro
    Filtro | UV=\buv\b · Polarizador=polariz|cpl · ND=\bnd · Contaminación lumínica=contaminacion|night · Difusor=mist|difus`,
    'Flashes e iluminación':String.raw`
    Tipo | Flash de zapata=speedlite|speedlight|zapata|\bflash · Flash de estudio=estudio|strobe|monolight · Luz LED continua=\bled|continua · Anillo=anillo|ring
    Mide solo (TTL) ? | \bttl
    Número guía # | 36 · 50 · 60 ~ (?:ng|gn) ?(\d{2})
    Alimentación | Pilas AA=\bpilas|\baa\b · Litio=litio|li-?ion · Red=2[23]0 ?v`,
    'Bolsas y mochilas':String.raw`
    Tipo | Mochila=mochila|backpack · Bandolera=bandolera|sling|messenger · Maleta rígida=maleta|peli|hard case
    Cabe portátil ? | portatil|laptop
    Impermeable ? | impermeable|waterproof|funda de lluvia`,
    'Baterías y cargadores':String.raw`
    Modelo de batería | EN-EL15=en-?el15 · EN-EL14=en-?el14 · EN-EL25=en-?el25 · LP-E6=lp-?e6 · LP-E17=lp-?e17 · NP-FZ100=fz100 · NP-W126=w126 · NP-W235=w235
    Original o compatible | Original=original|genuin · Compatible=compatible|patona|newell`};
  DETAILS['Imagen y sonido']={'*':String.raw`
    Conexión + | Bluetooth=bluetooth · Wifi=wi-?fi · HDMI=hdmi · Cable / jack=jack|con cable · USB=\busb
    Estado | Nuevo=nuev · Reacondicionado=reacondic|segunda mano`,
    'Televisores':String.raw`
    Pulgadas #" ! | 32 · 43 · 55 · 65 · 77
    Panel | OLED=\boled · QLED=qled · Mini LED=mini ?led · LED=\bled\b
    Resolución | Full HD=full ?hd|1080 · 4K=\b4k|uhd · 8K=\b8k
    Refresco #Hz! | 60 · 120 · 144
    Sistema | Google TV=google ?tv|android tv · webOS=webos · Tizen=tizen · Fire TV=fire ?tv
    HDMI 2.1 ? | hdmi 2[.,]1`,
    'Proyectores':String.raw`
    Resolución nativa | HD=\bhd\b|720 · Full HD=full ?hd|1080 · 4K=\b4k|uhd
    Luz | LED=\bled · Láser=laser · Lámpara=lampara
    Portátil ? | portatil|bateria
    Tiro corto ? | tiro corto|short throw`,
    'Auriculares':String.raw`
    Forma | De botón=in-?ear|boton|earbuds|buds · De diadema=diadema|over-?ear|on-?ear · Abiertos=abiert|open-?ear|osea
    Cancelación de ruido ? | cancelacion|\banc\b|noise cancel
    Inalámbricos ? | inalambric|wireless|bluetooth|true wireless
    Con micrófono ? | microfono|\bmic\b`,
    'Altavoces;Barras de sonido;Alta fidelidad':String.raw`
    Potencia #W! | 20 · 60 · 150 · 400
    Portátil ? | portatil|bateria
    Resistente al agua ? | ipx?\d|waterproof
    Dolby Atmos ? | atmos
    Subwoofer ? | subwoofer|\d\.1`};
  DETAILS['Móviles y tablets']={'*':String.raw`
    Sistema | Android=android|samsung|xiaomi|pixel|oppo|galaxy · iOS=iphone|ipad|apple
    Estado | Nuevo=nuev · Reacondicionado=reacondic|refurb|segunda mano`,
    'Móviles;Tablets':String.raw`
    Almacenamiento | 64 GB=\b64 ?gb · 128 GB=128 · 256 GB=256 · 512 GB=512 · 1 TB=\b1 ?tb
    RAM | 4 GB=\b4 ?gb · 6 GB=\b6 ?gb · 8 GB=\b8 ?gb · 12 GB=\b12 ?gb · 16 GB=\b16 ?gb
    Pulgadas #" ! | 6,3 · 6,7 · 9 · 11 · 13
    Batería #mAh! | 4000 · 5000 · 8000
    5G ? | \b5g`,
    'Fundas y protectores':String.raw`
    Tipo | Funda=funda|case · Cristal=cristal|templado|glass · Libro=libro|folio
    MagSafe ? | magsafe|magnet
    Resistente (rugged) ? | rugged|spigen|antigolpe`,
    'Cargadores':String.raw`
    Potencia #W! | 20 · 45 · 65 · 100
    Conexión + | USB-C=usb-?c · Lightning=lightning · Inalámbrico=\bqi\b|inalambric|wireless
    Puertos # | 1 · 2 · 4 ~ (\d) ?puertos
    Tecnología GaN ? | \bgan\b`};
  DETAILS['Informática']={'*':String.raw`
    Estado | Nuevo=nuev · Reacondicionado=reacondic|refurb|segunda mano`,
    'Portátiles;Sobremesa':String.raw`
    Procesador | Intel Core i5 / Ultra 5=i5|ultra 5 · Intel Core i7 / Ultra 7=i7|ultra 7 · Intel Core i9 / Ultra 9=i9|ultra 9 · AMD Ryzen 5=ryzen 5 · AMD Ryzen 7=ryzen 7 · AMD Ryzen 9=ryzen 9 · Apple M=\bm[1-5]\b|macbook
    RAM | 8 GB=\b8 ?gb · 16 GB=\b16 ?gb · 32 GB=\b32 ?gb · 64 GB=\b64 ?gb
    Disco | 256 GB=256 · 512 GB=512 · 1 TB=\b1 ?tb · 2 TB=\b2 ?tb
    Pulgadas #" ! | 13 · 14 · 16 · 17
    Gráfica dedicada ? | rtx|gtx|radeon rx|geforce
    Sistema | Windows=windows|w11 · macOS=macbook|mac\b · Linux=linux · Sin sistema=freedos|sin sistema|sin windows`,
    'Monitores':String.raw`
    Pulgadas #" ! | 24 · 27 · 32 · 38
    Resolución | Full HD=full ?hd|1080 · QHD=qhd|1440 · 4K=\b4k|uhd · Ultrapanorámico=ultrawide|21:9
    Panel | IPS=\bips · VA=\bva\b · OLED=oled
    USB-C con carga ? | usb-?c`,
    'Almacenamiento':String.raw`
    Tipo | SSD NVMe=nvme|m\.2 · SSD SATA=ssd · Disco duro=\bhdd|disco duro · Externo=extern|portatil|portable · Pendrive=pendrive|usb flash · NAS=\bnas\b
    Capacidad | 256 GB=256 · 500 GB=\b5(00|12) ?gb · 1 TB=\b1 ?tb · 2 TB=\b2 ?tb · 4 TB=\b4 ?tb · 8 TB o más=\b(8|1\d|2\d) ?tb`,
    'Componentes de PC':String.raw`
    Componente | Procesador=procesador|ryzen|core i · Placa base=placa base|motherboard · RAM=\bram\b|ddr[45] · Gráfica=rtx|radeon|grafica · Fuente=fuente|psu · Caja=caja|torre · Refrigeración=disipador|refriger|ventilador|\baio\b
    Zócalo | AM4 · AM5 · LGA1700=1700 · LGA1851=1851
    Memoria | DDR4 · DDR5`,
    'Redes y wifi':String.raw`
    Aparato | Router=router · Punto de acceso=punto de acceso|access point|\bap\b · Switch=\bswitch · Mesh=mesh · Repetidor=repetidor|extender · Cable de red=cat ?\d|rj45 · Módulo SFP=\bsfp
    Wifi | Wifi 5=wi-?fi 5|\bac\d{3,4} · Wifi 6=wi-?fi 6(?!e)|\bax\d · Wifi 6E=wi-?fi 6e · Wifi 7=wi-?fi 7|\bbe\d
    Puertos # | 5 · 8 · 16 · 24 · 48 ~ (\d{1,2}) ?(?:puertos|port)
    PoE ? | \bpoe
    Gestionable ? | gestionable|managed`,
    'Impresoras':String.raw`
    Tecnología | Láser=laser · Tinta=tinta|inkjet|ecotank
    Color ? | \bcolor
    Multifunción ? | multifuncion|escaner
    A3 ? | \ba3\b
    Doble cara automática ? | duplex|doble cara`,
    'Teclados y ratones':String.raw`
    Tipo | Teclado=teclado|keyboard · Ratón=raton|mouse · Conjunto=combo|\+
    Mecánico ? | mecanic|mechanical
    Inalámbrico ? | inalambric|wireless|bluetooth
    Distribución | Español (Ñ)=espanol|\bes\b|qwerty es · Inglés=\b(us|uk)\b`,
    'Impresión 3D':String.raw`
    Artículo | Impresora=impresora|printer · Filamento=filament · Resina=resina · Recambio=boquilla|nozzle|cama
    Filamento | PLA=\bpla\b · PETG=petg · ABS / ASA=\babs\b|\basa\b · TPU=\btpu · Nailon=nailon|nylon
    Diámetro | 1,75 mm=1[.,]75 · 2,85 mm=2[.,]85
    Multicolor ? | multicolor|\bams\b`};
  DETAILS['Electrónica']={'*':String.raw`
    Alimentación | USB-C=usb-?c · Micro USB=micro ?usb · Pilas=\bpilas|\baaa?\b · 12 V=\b12 ?v · 5 V=\b5 ?v · 230 V=2[23]0 ?v`,
    'Cables y adaptadores':String.raw`
    Conector + | USB-C=usb-?c|type-?c · USB-A=usb-?a|usb ?3 · HDMI=hdmi · DisplayPort=displayport|\bdp\b · Lightning=lightning · RJ45=rj45|ethernet · Jack=jack
    Longitud #m! | 0,5 · 1 · 2 · 5
    Potencia #W! | 60 · 100 · 240`,
    'Pilas y cargadores':String.raw`
    Tamaño | AA=\baa\b · AAA=\baaa\b · 18650 · 21700 · CR2032 · CR123A · 9 V=\b9 ?v · C / D=\blr(14|20)
    Recargable ? | recargable|ni-?mh|eneloop
    Unidades # | 2 · 4 · 12 · 24 ~ (?:x ?|pack de )(\d+)`,
    'Baterías externas':String.raw`
    Capacidad #mAh! | 5000 · 10000 · 20000 · 30000
    Potencia #W! | 20 · 65 · 140
    Magnética ? | magsafe|magnet`,
    'Arduino, ESP32 y Raspberry Pi':String.raw`
    Placa | Arduino=arduino · ESP32=esp-?32 · ESP8266=8266|d1 mini|nodemcu · Raspberry Pi=raspberry|\bpi [45]\b · Pico=pico
    Con pantalla ? | pantalla|display|oled
    Wifi / Bluetooth ? | wi-?fi|bluetooth|esp`,
    'Sensores y módulos':String.raw`
    Mide | Temperatura=temperatura|ds18|dht|bme · Movimiento=movimiento|pir|radar|mmwave · Distancia=distancia|ultrason|tof · Luz=\bluz|ldr · Gas / aire=\bgas|mq-|co2 · Humedad=humedad · Corriente=corriente|ina2`,
    'Relojes inteligentes':String.raw`
    Compatible + | Android=android|samsung|wear os · iPhone=iphone|apple
    GPS propio ? | \bgps
    Pago NFC ? | \bnfc
    Con SIM ? | lte|esim|cellular`,
    'Drones':String.raw`
    Peso | Menos de 250 g=mini|249|sub ?250 · Más de 250 g=-
    Cámara | 4K=\b4k · 2,7K=2[.,]7k · Full HD=1080
    GPS ? | \bgps
    Autonomía #min! | 15 · 30 · 45`,
    'Soldadura y herramientas':String.raw`
    Herramienta | Soldador=soldador|solder(?!ing wire) · Estación=estacion · Estaño=estano · Polímetro=polimetro|multimetr · Aire caliente=aire caliente|hot air
    Potencia #W! | 30 · 65 · 100`};
  DETAILS['Domótica']={'*':String.raw`
    Protocolo + | Zigbee=zigbee · Z-Wave=z-?wave · Matter=matter · Thread=thread · Wifi=wi-?fi|shelly|sonoff · Bluetooth=bluetooth|\bble\b · 433 MHz=433 · KNX=\bknx · Modbus=modbus
    Funciona sin nube (local) ? | local|esphome|tasmota|zigbee|shelly
    Compatible con + | Home Assistant=home assistant|esphome|zigbee2mqtt · Alexa=alexa · Google Home=google · HomeKit=homekit
    Alimentación | Pilas=\bpilas?\b|cr2\d{3}|\baaa?\b · Red 230 V=2[23]0 ?v|empotr|enchufe · USB=\busb · PoE=\bpoe · Batería / solar=solar|recargable`,
    'Relés y módulos (Shelly, Sonoff);Enchufes e interruptores':String.raw`
    Canales # | 1 · 2 · 4 ~ (\d) ?(?:canales|ch|gang|vias)
    Corriente máxima #A! | 10 · 16 · 20
    Mide consumo ? | medidor|consumo|\bpm\b|power
    Necesita neutro ? | con neutro
    Contacto seco ? | contacto seco|dry contact`,
    'Medidores de consumo':String.raw`
    Fases | Monofásico=monofasic|single · Trifásico=trifasic|3em|three
    Instalación | Pinza=pinza|clamp|\bct\b · Carril DIN=\bdin\b`,
    'Sensores de movimiento y presencia':String.raw`
    Tecnología | PIR=\bpir\b|movimiento · Radar mmWave=mmwave|radar|presencia
    Mide luz ? | lux|luminos`,
    'Sensores de temperatura y humedad':String.raw`
    Con pantalla ? | pantalla|display|lcd|e-?ink
    Exterior ? | exterior|ip6\d`,
    'Bombillas inteligentes;Tiras LED y controladores':String.raw`
    Casquillo | E27 · E14 · GU10 · Tira=tira|strip
    Color | RGB=\brgb · Blanco regulable=cct|regulable|blanco
    Direccionable (WLED) ? | wled|ws28|direccionable|addressable`,
    'Cámaras':String.raw`
    Resolución | Full HD=1080|2 ?mp · 2K / 4 MP=\b2k|4 ?mp|3 ?mp · 4K=\b4k|8 ?mp
    Dónde | Interior=interior|indoor · Exterior=exterior|outdoor|ip6\d
    RTSP / ONVIF ? | rtsp|onvif
    Sin cables ? | bateria|solar|sin cables`,
    'Termostatos y válvulas':String.raw`
    Para | Caldera=caldera · Radiador=radiador|trv|valvula · Suelo radiante=suelo · Aire acondicionado=aire acond|\bac\b`,
    'Timbres y cerraduras inteligentes':String.raw`
    Tipo | Cerradura=cerradura|lock · Timbre=timbre|doorbell
    Abre con + | Huella=huella|finger · Código=codigo|teclado|keypad · App=\bapp · Tarjeta=tarjeta|nfc|rfid`};

  // ==================== CASA ====================
  const D_COL_MAT=String.raw`
    Material | Madera=madera|roble|pino · Metal=metal|acero|hierro · Cristal=cristal|vidrio · Plástico=plastic · Cerámica=ceramic|porcelana · Textil=algodon|lino|textil|poliester · Mimbre / fibra=mimbre|ratan|yute`;
  DETAILS['Hogar']={'*':D_COL_MAT,
    'Muebles':D_COL_MAT+String.raw`
    Mueble | Mesa=\bmesa · Silla=silla · Estantería=estanteria · Armario=armario · Sofá=sofa · Cama=\bcama · Cómoda=comoda
    Ancho #cm | 60 · 100 · 160 · 220 ~ (\d{2,3}) ?(?:x|cm)
    Viene montado ? | montado`,
    'Colchones y descanso':String.raw`
    Medida | 90 cm=\b90 ?x · 105 cm=105 ?x · 135 cm=135 ?x · 150 cm=150 ?x · 160 cm=160 ?x · 180 cm=180 ?x
    Núcleo | Muelles ensacados=ensacad|muelle · Viscoelástica=visco · Látex=latex · Espuma=espuma|hr\b
    Firmeza | Blanda=bland|suave · Media=media · Firme=firme|dura`,
    'Ropa de cama':String.raw`
    Medida | 90 cm=\b90\b · 105 cm=105 · 135 cm=135 · 150 cm=150 · 160 cm=160 · 180 cm=180
    Pieza | Sábanas=sabana · Funda nórdica=funda nordica · Relleno nórdico=relleno|edredon · Manta=manta · Almohada=almohada
    Material | Algodón=algodon · Percal=percal · Satén=saten · Franela / coralina=franela|coralina · Plumas=pluma`,
    'Baño y toallas':String.raw`
    Gramaje #g/m² | 400 · 500 · 600 ~ (\d{3}) ?(?:g|gsm)
    Tamaño | Tocador=tocador · Lavabo=lavabo · Ducha / baño=ducha|bano|playa`,
    'Alfombras y cortinas':String.raw`
    Pieza | Alfombra=alfombra · Cortina=cortina · Estor=\bestor
    Opaca ? | opac|blackout
    Largo #cm | 120 · 200 · 300 ~ x ?(\d{3})`};
  DETAILS['Electrodomésticos']={'*':String.raw`
    Clase energética | A=clase a\b · B=clase b\b · C=clase c\b · D=clase d\b · E=clase e\b · F=clase f\b
    Color | Blanco=blanc · Inox=inox · Negro=negr|black · Retro=retro
    Wifi ? | wi-?fi|smart`,
    'Lavado y secado':String.raw`
    Aparato | Lavadora=lavadora|washing · Secadora=secadora|dryer · Lavasecadora=lavasecadora
    Carga #kg! | 6 · 8 · 9 · 11
    Centrifugado #rpm! | 1000 · 1200 · 1400
    Carga superior ? | carga superior
    Bomba de calor ? | bomba de calor`,
    'Frigoríficos y congeladores':String.raw`
    Tipo | Combi=combi · Una puerta=una puerta · Dos puertas=dos puertas|2 puertas · Americano=american|side by side · Congelador=congelador|arcon
    Capacidad #L! | 150 · 300 · 400 · 550
    No Frost ? | no ?frost
    Integrable ? | integrab|encastr`,
    'Hornos y microondas':String.raw`
    Aparato | Horno=\bhorno · Microondas=microondas · Vapor=vapor
    Capacidad #L! | 20 · 30 · 60 · 72
    Grill ? | grill
    Limpieza pirolítica ? | pirolit
    Integrable ? | integrab|encastr`,
    'Lavavajillas':String.raw`
    Ancho | 45 cm=\b45 · 60 cm=\b60
    Cubiertos # | 9 · 12 · 14 ~ (\d{1,2}) ?(?:cubiertos|servicios)
    Ruido #dB! | 40 · 44 · 48
    Integrable ? | integrab`,
    'Aspiradores y robots':String.raw`
    Tipo | Robot=robot|roomba|roborock|conga · Escoba sin cable=escoba|sin cable|stick|dyson v · Trineo=trineo · De ceniza / taller=ceniza|taller|liquidos
    Succión #Pa! | 3000 · 6000 · 10000
    Friega ? | friega|fregona|mopa
    Autovaciado ? | autovaciado|auto-?empty|base de vaciado
    Autonomía #min! | 40 · 90 · 150`,
    'Cafeteras':String.raw`
    Tipo | Superautomática=superautomatic · Espresso manual=espresso|express · Cápsulas=capsula|nespresso|dolce gusto · Italiana=italiana|moka · Goteo=goteo|filtro
    Presión #bar! | 9 · 15 · 20
    Con molinillo ? | molinillo|grinder
    Espuma leche ? | leche|vaporizador|latte`,
    'Freidoras de aire':String.raw`
    Capacidad #L! | 3 · 5 · 7 · 10
    Potencia #W! | 1500 · 2000 · 2500
    Doble cesta ? | doble|dual`,
    'Robots de cocina':String.raw`
    Capacidad #L! | 2 · 3,5 · 5
    Cocina (calienta) ? | cocción|thermomix|mambo|cook
    Tipo | Con cocción=thermomix|mambo|multicooker · Amasadora=amasadora|kitchenaid|stand mixer · Batidora=batidora|blender · Picadora=picadora`,
    'Climatización':String.raw`
    Aparato | Aire split=split · Aire portátil=portatil · Ventilador=ventilador|fan\b · Calefactor=calefactor|radiador|convector · Deshumidificador=deshumidific · Humidificador=(?<!des)humidific · Purificador=purificador · Estufa=estufa|pellet
    Frigorías # | 2000 · 3000 · 4500 ~ (\d{4}) ?(?:frig|fg)
    Potencia #W! | 1000 · 2000 · 3500
    Inverter ? | inverter`};
  DETAILS['Iluminación']={'*':String.raw`
    Casquillo | E27 · E14 · GU10 · G9 · LED integrado=integrad
    Tono de luz | Cálida (2700–3000 K)=calid|2700|3000 ?k · Neutra (4000 K)=neutr|4000 ?k · Fría (6000 K o más)=\bfria|6[05]00 ?k · RGB=\brgb
    Lúmenes # | 470 · 806 · 1500 · 3000 ~ (\d{3,5}) ?(?:lm|lumen)
    Potencia #W! | 5 · 10 · 20 · 50
    Regulable ? | regulable|dimm
    Exterior ? | exterior|ip[456]\d
    Solar ? | solar
    Sensor de movimiento ? | movimiento|sensor`};
  DETAILS['Seguridad del hogar']={'*':String.raw`
    Sin cuota mensual ? | sin cuota
    Conexión + | Wifi=wi-?fi · PoE=\bpoe · 4G=\b4g · Zigbee=zigbee`,
    'Cámaras de vigilancia':String.raw`
    Resolución | Full HD=1080|2 ?mp · 2K / 4 MP=\b2k|4 ?mp|5 ?mp · 4K=\b4k|8 ?mp
    Dónde | Interior=interior · Exterior=exterior|ip6\d
    Se mueve (PTZ) ? | \bptz|360|pan
    Alimentación | Cable=- · Batería / solar=bateria|solar · PoE=\bpoe
    Guarda en | Tarjeta SD=\bsd · Grabador (NVR)=\bnvr|grabador · Nube=nube|cloud`,
    'Cerraduras':String.raw`
    Nivel de seguridad | Grado 6=grado 6 · Antibumping=antibumping
    Medida del bombín | 30×30=30 ?x ?30 · 30×40=30 ?x ?40 · 35×35=35 ?x ?35 · 40×40=40 ?x ?40
    Inteligente ? | smart|inteligente|bluetooth`,
    'Cajas fuertes':String.raw`
    Apertura | Electrónica=electronic|digital · Llave=llave · Huella=huella
    Volumen #L! | 10 · 25 · 60
    Anclable ? | anclaj|empotr
    Armero ? | armero|armas`,
    'Detectores de humo y gas':String.raw`
    Detecta + | Humo=humo · CO=monoxido|\bco\b · Gas=\bgas
    Interconectable ? | interconect`};
  DETAILS['Navidad']={'*':String.raw`
    Artículo | Árbol=arbol · Belén=belen|figura · Luces=\bluces|led · Adorno=bola|adorno|guirnalda · Calendario de adviento=adviento · Cesta=cesta
    Altura #cm! | 60 · 120 · 180 · 210
    Exterior ? | exterior
    Con luz ? | \bled|luces|luz`};
  DETAILS['Jardín y terraza']={'*':String.raw`
    Material | Aluminio=alumin · Acero=acero|metal · Madera / teca=madera|teca · Ratán sintético=ratan · Plástico / resina=resina|plastic
    A batería ? | bateria|\d{2} ?v\b`,
    'Barbacoas':String.raw`
    Combustible | Carbón=carbon · Gas=\bgas · Eléctrica=electric · Leña / pellet=lena|pellet
    Quemadores # | 2 · 3 · 4 ~ (\d) ?quemador
    Con tapa ? | \btapa|kamado|weber`,
    'Piscinas y spa':String.raw`
    Artículo | Piscina=\bpiscina · Spa=\bspa|jacuzzi · Limpiafondos=limpiafondo|robot · Depuradora=depuradora|bomba · Químico=cloro|\bph\b|algicida
    Diámetro / largo #cm! | 250 · 366 · 457 · 550`,
    'Cortacéspedes y maquinaria':String.raw`
    Máquina | Cortacésped=cortacesped · Robot=robot · Desbrozadora=desbrozadora · Cortasetos=cortasetos · Motosierra=motosierra · Soplador=soplador · Motoazada=motoazada
    Motor | Gasolina=gasolina|\bcc\b · Batería=bateria|\d{2} ?v\b · Cable=con cable|electric
    Ancho de corte #cm! | 33 · 41 · 53`,
    'Sombrillas y toldos':String.raw`
    Medida #m! | 2 · 3 · 4
    Con manivela ? | manivela`};

  // ==================== COCINA Y VINOS ====================
  DETAILS['Cocina']={'*':String.raw`
    Material | Acero inoxidable=inox|stainless · Hierro fundido=fundid|cast iron · Acero al carbono=acero al carbono|carbon steel|chapa · Aluminio=alumin · Cobre=cobre|copper · Cerámica=ceramic · Madera=madera|wood · Silicona=silicon · Vidrio=vidrio|cristal · Plástico=plastic|tritan
    Apto lavavajillas ? | lavavajillas|dishwasher
    Uso profesional ? | profesional|professional|hosteleria`,
    'Cuchillos y afiladores':String.raw`
    Tipo | Cebollero / chef=cebollero|chef|gyuto · Santoku=santoku · Puntilla=puntilla|petty|paring · Jamonero=jamon · Panero=\bpan\b|bread · Deshuesador=deshues|boning · Nakiri / verdura=nakiri|verdura · Juego=juego|\bset\b · Afilador=afilador|piedra|chaira|sharp
    Origen | Japonés=japon|japan|vg-?10|damasco|\bkai\b|global|miyabi|shun · Alemán=aleman|wusthof|zwilling · Español=arcos|espanol
    Hoja #cm! | 12 · 18 · 21 · 25
    Acero | VG-10=vg-?10 · Damasco=damasc · Aogami / Shirogami=aogami|shirogami|blue steel|white steel · SG2=\bsg2 · X50CrMoV15=x50 · Inoxidable=inox
    Mano | Ambidiestro=- · Diestro=diestr · Zurdo=zurd`,
    'Ollas y cacerolas;Sartenes y planchas':String.raw`
    Diámetro #cm! | 20 · 24 · 28 · 32
    Inducción ? | induccion|induction
    Antiadherente ? | antiadher|non-?stick|teflon
    Al horno ? | horno|oven
    A presión ? | presion|pressure
    Capacidad #L! | 2 · 5 · 8`,
    'Básculas y termómetros':String.raw`
    Aparato | Báscula=bascula|balanza|scale · Termómetro=termometro|thermometer|sonda
    Precisión | 0,1 g=0[.,]1 ?g · 1 g=\b1 ?g
    Inalámbrico ? | bluetooth|inalambric|meater`,
    'Moldes y repostería':String.raw`
    Forma | Redondo=redond · Rectangular=rectang|plumcake · Magdalenas=magdalena|muffin|cupcake · Desmontable=desmontable
    Diámetro #cm! | 18 · 22 · 26`,
    'Vacío y conservación':String.raw`
    Artículo | Envasadora=envasadora|sealer · Bolsas=bolsa · Recipientes=recipiente|tupper|taper
    De campana ? | campana|chamber`,
    'Cocción a baja temperatura':String.raw`
    Potencia #W! | 800 · 1000 · 1500
    Wifi / app ? | wi-?fi|\bapp\b|anova`,
    'Ropa de cocinero':String.raw`
    Prenda | Chaquetilla=chaquetilla · Delantal=delantal · Pantalón=pantalon · Gorro=gorro · Zuecos=zueco
    ${D_GEN}`};
  // ==================== BODEGA ====================
  // Puntuaciones de los críticos (como Bodeboca, Lavinia y Vinoselección). Se leen igual «94 Parker», «Parker 94», «RP 94» o «94+ puntos Parker».
  const xPts=n=>String.raw`(?<!\d)(\d{2,3})(?!\d)(?:(?=\+? ?(?:puntos? |pts\.? |points? )?(?:de |en )?(?:la |el )?(?:guia |robert |james )?(?:${n}))|(?<=(?:${n})(?: ?20\d\d)?[ :(-]{0,3}\d{2,3}))`;
  const D_PTS=n=>'\n    Puntuación más alta &puntos | 98–100 (excepcional) · 95–97 (extraordinario) · 92–94 (excelente) · 90–91 (muy bueno) · Menos de 90\n'+n.map(([l,r])=>`    Puntos ${l} # | 89 · 91 · 94 · 97 ~ ${xPts(r)}`).join('\n');
  const D_PTS_VINO=D_PTS([['Parker','parker|\\brp|wine advocate'],['Peñín','penin'],['Tim Atkin','(?:tim )?atkin'],['James Suckling','suckling|\\bjs'],['Wine Spectator','(?:wine )?spectator|\\bws'],['Wine Enthusiast','(?:wine )?enthusiast|\\bwe\\b'],['Decanter','decanter'],['Vinous','vinous|galloni'],['Falstaff','falstaff']])+String.raw`
    Puntos otra guía # | 89 · 91 · 94 · 97 ~ (?<!\d)(\d{2,3})\+? ?(?:puntos|pts|points)\b(?! ?(?:de |en )?(?:la |el )?(?:guia |robert |james )?(?:parker|penin|tim|atkin|suckling|wine|decanter|vinous|falstaff))
    Vivino (sobre 5) # | 3,8 · 4 · 4,3 · 4,5 ~ (?:vivino[ :]{0,2})([1-5][.,]\d)`;
  const D_PTS_WHISKY=D_PTS([['Whisky Bible','whisky bible|jim murray|murray'],['Whisky Advocate','whisky advocate'],['Whiskybase','whiskybase'],['Wine Enthusiast','(?:wine )?enthusiast']]);
  const D_GAMA=String.raw`
    Gama (por precio) &gama | De diario · Premium · Alta gama · Colección
    Edición limitada / numerada ? | limitad|limited|numerad|single cask|cask strength|vintage|small batch
    Estuche / caja de regalo ? | estuche|caja de madera|gift ?box|cofre|decanter`;
  const D_BOT=String.raw`
    Botella | 35–37,5 cl=37[.,]5|375 ?ml|35 ?cl|350 ?ml · 50 cl=50 ?cl|500 ?ml · 70 cl=70 ?cl|0[.,]7 ?l|700 ?ml · 75 cl=75 ?cl|0[.,]75 ?l|750 ?ml · 1 litro=\b1 ?l\b|100 ?cl · Mágnum (1,5 L)=magnum|1[.,]5 ?l · Más grande=jeroboam|doble magnum|[34] ?l\b`;
  const D_DEST=String.raw`
    Edad #años | 3 · 8 · 12 · 18 · 25 ~ (\d{1,2}) ?(?:anos|years?|yo\b|y\.o)
    Graduación #% | 38 · 43 · 50 · 60 ~ (\d{2}(?:[.,]\d)?) ?%
    Barrica + | Jerez (sherry)=sherry|jerez|oloroso|\bpx\b|pedro ximenez · Bourbon=bourbon cask|barrica de bourbon|ex-?bourbon · Oporto=\bport\b|oporto · Vino=wine cask|barrica de vino|sauternes · Ron=rum cask · Roble nuevo=virgin oak|roble nuevo · Mizunara=mizunara`;
  DETAILS['Vinos']={'*':String.raw`
    Tipo | Tinto=tinto · Blanco=\bblanco · Rosado=rosado · Espumoso=\bcava|espumos|champagn|champan|prosecco|corpinnat · Generoso / dulce=jerez|\bpx\b|oporto|moscatel|dulce|amontillado|fino\b|manzanilla|oloroso
    Denominación | Rioja=rioja · Ribera del Duero=ribera|vega sicilia|pingus|pesquera · Rueda=\brueda · Rías Baixas=rias baixas|albarino · Priorat=priorat|priorato · Bierzo=bierzo · Toro=\btoro\b · Jumilla / Yecla / Bullas=jumilla|yecla|bullas · Madrid=vinos de madrid · Jerez=jerez|sanlucar · Penedès / Cava=penedes|\bcava|corpinnat · Champagne=champagn|champan · Burdeos=burdeos|bordeaux|pauillac|margaux|pomerol · Borgoña=borgona|bourgogne|burgundy · Toscana=toscana|chianti|brunello|bolgheri · Piamonte=piamonte|barolo|barbaresco · Oporto / Douro=oporto|douro · Otra=-
    Crianza | Joven=joven · Crianza=crianza · Reserva=(?<!gran )reserva · Gran reserva=gran reserva · De autor / parcela=de autor|parcela|vinedo singular
    Uva + | Tempranillo=tempranillo|tinta fina · Garnacha=garnacha · Monastrell=monastrell · Cabernet Sauvignon=cabernet · Merlot=merlot · Syrah=syrah · Pinot Noir=pinot noir · Nebbiolo=nebbiolo|barolo · Mencía=mencia · Verdejo=verdejo · Albariño=albarino · Godello=godello · Chardonnay=chardonnay · Palomino=palomino
    Añada # | 1990 · 2005 · 2015 · 2020 ~ \b((?:19|20)\d{2})\b${D_BOT}
    Bodega de referencia | Vega Sicilia=vega sicilia|valbuena · Pingus=pingus|\bpsi\b · Alión=\balion · Pintia=pintia · Pago de Carraovejas=carraovejas|ossian · Aalto=\baalto · Emilio Moro=emilio moro|malleolus · Abadía Retuerta=abadia retuerta · Numanthia=numanthia|termanthia · La Rioja Alta=rioja alta|ardanza|\b904\b|\b890\b · López de Heredia (Tondonia)=tondonia|lopez de heredia · CVNE=\bcvne|\bcune\b|imperial · Marqués de Murrieta=murrieta|ygay · Marqués de Riscal=riscal · Contino=contino · Muga=\bmuga|prado enea|torre muga · Artadi=artadi · Contador=contador|benjamin romeo · Remelluri=remelluri · Macán=\bmacan · Álvaro Palacios=alvaro palacios|l'?ermita|finca dofi · Rafael Palacios=rafael palacios|louro|as sortes|\bsorte · Comando G=comando g · Familia Torres=\btorres|mas la plana · Gramona=gramona · Recaredo=recaredo · Juvé & Camps=juve · Equipo Navazos=navazos|bota de · Dom Pérignon=dom perignon · Krug=\bkrug · Louis Roederer (Cristal)=roederer · Bollinger=bollinger · Ruinart=ruinart · Moët & Chandon=\bmoet · Petrus=petrus · Lafite=lafite · Latour=\blatour · Mouton Rothschild=mouton · Margaux=chateau margaux · Haut-Brion=haut-?brion · Cheval Blanc=cheval blanc · Romanée-Conti=romanee|\bdrc\b · Sassicaia=sassicaia · Ornellaia / Masseto=ornellaia|masseto · Tignanello / Antinori=tignanello|antinori|solaia · Otra=-
    Ecológico ? | ecologic|organic|biodinamic
    Botellas de la caja # | 1 · 3 · 6 · 12 ~ (?:caja de |x ?)(\d{1,2})\b${D_PTS_VINO}${D_GAMA}`,
    'Espumosos y champán':String.raw`
    Dulzor | Brut nature=brut nature|zero · Extra brut=extra brut · Brut=\bbrut\b · Seco / semiseco=semi ?seco|\bseco\b|demi-?sec · Dulce=dulce
    Método | Tradicional=tradicional|champen|ancestral · Granvás=granvas|charmat|prosecco
    Millésimé (con añada) ? | millesim|vintage`,
    'Generosos y dulces':String.raw`
    Estilo | Fino=\bfino\b · Manzanilla=manzanilla · Amontillado=amontillado · Palo cortado=palo cortado · Oloroso=oloroso · Pedro Ximénez=\bpx\b|ximenez · Oporto=oporto|\bport\b|tawny|ruby · Moscatel=moscatel · Tokaj / Sauternes=tokaj|sauternes
    Vejez certificada | VOS (20 años)=\bvos\b · VORS (30 años)=\bvors\b`};
  DETAILS['Whisky']={'*':D_DEST+String.raw`
    Origen | Escocia=escoc|scotch|macallan|lagavulin|ardbeg|glen|highland park|talisker · Irlanda=irland|irish|redbreast|midleton · Japón=japon|japan|yamazaki|hibiki|hakushu|nikka · EE. UU.=bourbon|\brye\b|tennessee|kentucky|pappy|blanton · España=espan|navazos|lepanto · Taiwán=taiwan|kavalan · Otro=-
    Región escocesa | Speyside=speyside|macallan|glenfiddich|balvenie · Islay=islay|lagavulin|laphroaig|ardbeg|bowmore|bruichladdich · Highlands=highland|dalmore|oban|glenmorangie · Islas=talisker|highland park|jura|arran · Lowlands=lowland|auchentoshan · Campbeltown=campbeltown|springbank
    Tipo de whisky | Single malt=single malt|pure malt · Blended malt=blended malt · Blended=\bblend(ed)?\b(?! malt) · Single grain=grain · Single pot still=pot still · Bourbon=bourbon · Rye (centeno)=\brye\b|centeno
    Ahumado (turba) | Sin humo=unpeated|sin turba · Suave=- · Intenso=peated|turbad|ahumad|islay|laphroaig|lagavulin|ardbeg|octomore${D_PTS_WHISKY}${D_BOT}${D_GAMA}`};
  DETAILS['Ron']={'*':D_DEST+String.raw`
    Origen | Venezuela=venezuel|diplomatico|santa teresa · Guatemala=guatemal|zacapa|botran · Cuba=\bcuba|havana|santiago de cuba · Rep. Dominicana=dominican|brugal|barcelo|matusalem · Panamá=panama|abuelo · Jamaica=jamaic|appleton|hampden · Barbados=barbados|foursquare|mount gay · Martinica / Guadalupe=martini|guadalup|clement|\bjm\b · Nicaragua=nicaragu|flor de cana · España=canari|granada|motril · Otro=-
    Estilo | Solera=solera · Añejo=anejo|\baged|\bxo\b · Agrícola=agricol · Blanco=\bblanco|silver · Especiado=especiad|spiced
    Azúcar añadido | No=sin azucar|no sugar · Sí=-${D_BOT}${D_GAMA}`};
  DETAILS['Ginebra']={'*':String.raw`
    Estilo | London Dry=london dry · Dry contemporánea=\bdry|contempor · Old Tom=old tom · Envejecida=envejecid|barrel|aged · Sloe=sloe|endrin · Afrutada=fresa|strawberr|pink|fruta · Navy strength=navy
    Perfil | Cítrico=citric|limon|naranja|pomelo · Floral=floral|rosa|jazmin|violeta · Herbal=herbal|hierba|romero|albahaca · Especiado=especia|cardamomo|pimienta · Enebro clásico=enebro|juniper
    Origen | Reino Unido=london|inglaterra|escoc|hendrick · España=espan|mahon|mediterr|nordes|galici · Japón=japon|roku|ki no bi · Otro=-
    Graduación #% | 40 · 45 · 57 ~ (\d{2}(?:[.,]\d)?) ?%${D_BOT}${D_GAMA}`};
  DETAILS['Vodka']={'*':String.raw`
    Materia prima | Trigo=trigo|wheat|grey goose · Centeno=centeno|\brye|belvedere · Patata=patata|potato|chopin · Uva=\buva|grape|ciroc · Maíz=maiz|corn|tito
    Origen | Polonia=polon|poland|belvedere|chopin · Rusia=\brus[oi]|beluga · Francia=franc|grey goose|ciroc · Suecia=suec|absolut · Otro=-
    Destilaciones # | 3 · 5 · 7 ~ (\d) ?(?:destilaciones|veces|times)
    Aromatizado ? | aromatiz|flavou?r|sabor
    Graduación #% | 40 · 45 ~ (\d{2}(?:[.,]\d)?) ?%${D_BOT}${D_GAMA}`};
  DETAILS['Tequila y mezcal']={'*':String.raw`
    Destilado | Tequila=tequila|don julio|patron|clase azul|1942|jose cuervo · Mezcal=mezcal · Sotol=sotol · Raicilla=raicilla
    Reposo | Blanco / joven=\bblanco|joven|silver|plata · Reposado=reposado · Extra añejo=extra anejo|ultra · Añejo=\banejo|1942 · Cristalino=cristalino
    100 % agave ? | 100 ?% ?(de )?agave|100 agave
    Agave | Azul (tequila)=agave azul|weber|tequila · Espadín=espadin · Tobalá=tobala · Cuishe / Madrecuixe=cuishe|cuixe · Ensamble=ensamble|ensemble
    Región | Los Altos=los altos|highlands · Valles de Jalisco=valles|lowlands · Oaxaca=oaxaca|mezcal · Otra=-
    Graduación #% | 38 · 40 · 46 ~ (\d{2}(?:[.,]\d)?) ?%${D_BOT}${D_GAMA}`};
  DETAILS['Brandy, coñac y armañac']={'*':D_DEST+String.raw`
    Categoría | VS=\bvs\b · VSOP=\bvsop\b · XO=\bxo\b · XXO / Extra=\bxxo\b|\bextra\b · Hors d'âge=hors d · Solera=(?<!gran )(?<!reserva )solera(?! gran)(?! reserva) · Solera reserva=solera reserva · Solera gran reserva=gran reserva
    Zona | Grande Champagne=grande champagne · Petite Champagne=petite champagne · Fine Champagne=fine champagne · Bas-Armagnac=bas-? ?armagnac · Jerez=jerez|lepanto|cardenal mendoza|gran duque · Otra=-${D_BOT}${D_GAMA}`};
  DETAILS['Licores, vermut y aperitivos']={'*':String.raw`
    Tipo | Vermut rojo=vermut? (rojo|rosso)|vermouth rosso · Vermut blanco=vermut? (blanco|bianco) · Vermut=vermut|vermouth · Hierbas=hierbas|chartreuse|jager · Crema=\bcrema|cream|baileys · Anís=\banis · Pacharán=pacharan · Amargo / bitter=amargo|bitter|campari|aperol|\bamaro · Absenta=absent|absinthe · Sake=\bsake · Café=\bcafe\b|coffee
    Graduación #% | 15 · 25 · 40 ~ (\d{2}(?:[.,]\d)?) ?%${D_BOT}${D_GAMA}`};
  DETAILS['Cerveza artesana']={'*':String.raw`
    Estilo | IPA=\bd?ipa\b|neipa · Stout / porter=stout|porter · Trapista=trapist|trappist|westvleteren|rochefort|chimay|orval · Abadía / belga=abadia|dubbel|tripel|quadrupel · Trigo=trigo|weiss|wit · Ácida / lambic=lambic|gueuze|sour|acida · Barley wine=barley · Lager / pils=lager|pils
    Graduación #% | 5 · 7 · 10 · 13 ~ (\d{1,2}(?:[.,]\d)?) ?%
    Formato | Botella=botella|bottle · Lata=\blata|\bcan\b · Barril=barril|keg
    Unidades # | 1 · 6 · 12 · 24 ~ (?:x ?|pack (?:de )?)(\d{1,2})
    Envejecida en barrica ? | barrica|barrel aged|\bba\b${D_GAMA}`};
  DETAILS['Accesorios de bodega']={'*':String.raw`
    Material | Cristal=cristal|crystal|vidrio · Acero=acero|steel|inox · Madera=madera|roble · Cuero=cuero|piel`,
    'Vinotecas':String.raw`
    Botellas # | 12 · 40 · 80 · 180 ~ (\d+) ?botellas
    Zonas de temperatura | Una=una zona|1 zona|monozona · Dos=doble zona|dos zonas|2 zonas|bizona · Tres=tres zonas|3 zonas
    Tecnología | Compresor=compresor · Termoeléctrica=termoelectric
    Instalación | Libre=libre · Integrable=integrab|encastr
    Uso | Servicio=servicio · Envejecimiento (guarda)=envejec|guarda|cava de
    Ruido #dB! | 38 · 42`,
    'Copas y vasos':String.raw`
    Para | Tinto=tinto|burdeos|borgona · Blanco=\bblanco · Champán=champ|flauta|cava · Whisky=whisk|glencairn|tumbler|old fashioned · Coctelería=coctel|martini|gin · Cerveza=cerveza
    Marca de cristal | Riedel=riedel · Zalto=zalto · Schott Zwiesel=schott|zwiesel · Spiegelau=spiegelau · Gabriel-Glas=gabriel · Baccarat=baccarat
    Hecha a mano ? | a mano|soplad|handmade
    Unidades # | 1 · 2 · 6 ~ (?:x ?|set de |pack de |juego de )(\d+)`,
    'Conservación (vacío y argón)':String.raw`
    Sistema | Argón (Coravin)=argon|coravin · Bomba de vacío=vacio|vacuum · Tapón de champán=champ`,
    'Coctelería':String.raw`
    Artículo | Coctelera=coctelera|shaker · Kit completo=\bkit|\bset\b · Vaso mezclador=mezclador · Hielo=hielo|\bice\b · Medidor=medidor|jigger`,
    'Sacacorchos':String.raw`
    Tipo | Dos tiempos (camarero)=camarero|dos tiempos|sommelier · Eléctrico=electric · De palanca=palanca|conejo|lever · De láminas=lamina|durand`,
    'Humidores y puros':String.raw`
    Capacidad (puros) # | 20 · 50 · 100 ~ (\d+) ?(?:puros|cigars)
    Con higrómetro ? | higrometr`};

  // ==================== MASCOTAS ====================
  const D_TALLA_AN=String.raw`
    Tamaño del animal | Mini / toy=\bmini\b|\btoy\b · Pequeño=pequen|small · Mediano=median|medium · Grande=grande|large|maxi · Gigante=gigante|giant`;
  DETAILS['Perros;Gatos;Aves;Peces y acuarios;Roedores, conejos y hurones;Reptiles y exóticas;Caballos y granja']={'*':'',
    'Pienso y comida':String.raw`
    Tipo de comida | Seca / pienso=pienso|seco|kibble|croqueta · Húmeda=humed|\blata|sobre|pate · Natural / BARF=barf|natural|cruda · Semillas / mezcla=semilla|mixtura|mezcla · Escamas / gránulos=escama|granulo · Vivo / insecto=insecto|grillo|tenebrio|congelad
    Etapa | Cachorro / joven=cachorr|puppy|kitten|junior · Adulto=adult · Sénior=senior|mature
    Peso #kg! | 1 · 3 · 7 · 12 · 20${D_TALLA_AN}
    Proteína + | Pollo=pollo|chicken · Ternera=ternera|beef|buey · Salmón / pescado=salmon|pescado|atun|fish · Cordero=cordero|lamb · Pavo / pato=\bpavo|\bpato|duck|turkey · Vegetal=vegetal|vegan
    Dieta especial + | Esterilizado=esterilizad|sterili · Light / control de peso=light|weight|obesity|peso ideal · Digestivo=digest|gastro|sensible · Urinario=urinar · Renal=renal · Hipoalergénico=hipoalerg|monoprotein|hydrolyz · Articulaciones=articul|joint|mobility
    Sin cereales ? | sin cereales|grain ?free
    Veterinario (con receta o consejo) ? | veterinar|prescription`,
    'Snacks y premios':String.raw`
    Tipo | Dental=dental · Adiestramiento=adiestr|training · Hueso / masticable=hueso|mastic|asta|chew · Cremoso=cremos|churu
    Sin cereales ? | sin cereales|grain ?free`,
    'Comederos y fuentes':String.raw`
    Tipo | Comedero=comedero|bowl · Automático=automatic|programable|dispensador · Fuente de agua=fuente|fountain · Bebedero=bebedero · Antivoracidad=antivorac|slow
    Material | Acero=acero|inox · Cerámica=ceramic · Plástico=plastic · Silicona=silicon
    Capacidad #L! | 1 · 2,5 · 5
    Con cámara / app ? | camara|\bapp\b|wi-?fi`,
    'Higiene y peluquería':String.raw`
    Artículo | Champú=champu|shampoo · Cepillo=cepillo|furminator|brush|carda · Cortapelos=cortapelo|clipper|esquilad · Cortaúñas=cortaun|nail · Toallitas=toallita|wipes · Secador=secador · Dental=dental|dientes
    Tipo de pelo | Corto=pelo corto · Largo=pelo largo · Rizado=rizad`,
    'Salud y antiparasitarios':String.raw`
    Producto | Antiparasitario=antiparasit|pulgas|garrapat|frontline|seresto|bravecto|nexgard|advantix · Suplemento=suplement|vitamin|condro|omega · Botiquín=botiquin|vendaje|cura · Calmante=calm|feliway|adaptil|feromona · Collar isabelino=isabelin
    Formato | Pipeta=pipeta|spot · Collar=collar · Pastilla=pastilla|comprimid|masticable · Espray=spray
    Protege de + | Pulgas=pulga · Garrapatas=garrapat · Mosquito (leishmania)=mosquito|leishman|flebotomo · Lombrices=lombri|intern
    Peso del animal #kg | 4 · 10 · 25 · 40 ~ (\d{1,2}) ?kg
    Necesita receta ? | receta`,
    'Camas y casetas':String.raw`
    Tipo | Cama=\bcama|colchon|\bbed · Cueva / iglú=cueva|iglu|cave · Caseta de exterior=caseta · Manta=manta · Refrigerante=refrigerant|cooling
    Largo #cm! | 50 · 70 · 90 · 120${D_TALLA_AN}
    Desenfundable / lavable ? | desenfund|lavable
    Ortopédica ? | ortoped|memory|visco`,
    'Transportines y viaje':String.raw`
    Tipo | Rígido=rigid · Blando / bolso=bland|bolso|bolsa · Mochila=mochila · Jaula plegable=plegable|jaula|crate · Asiento de coche=asiento|coche|arnes de coche · Carrito=carrito|stroller
    Homologado para avión (IATA) ? | \biata\b|avion
    Peso máximo del animal #kg! | 5 · 8 · 15 · 30`,
    'Collares, correas y arneses':String.raw`
    Artículo | Collar=\bcollar · Correa=correa|leash · Correa extensible=extensible|flexi · Arnés=arnes|harness · Antitirones=antitir|no pull · Chapa=chapa|placa
    Talla | XS · S=talla s\b · M=talla m\b · L=talla l\b · XL
    Reflectante / con luz ? | reflect|\bled|\bluz`,
    'Ropa de mascota':D_TALLA_AN+String.raw`
    Prenda | Abrigo=abrigo · Impermeable=impermeable|chubasquero · Jersey=jersey|sudadera · Botas=bota · Disfraz=disfraz · Chaleco salvavidas=salvavidas`,
    'Juguetes':String.raw`
    Tipo | Pelota=pelota|\bball · Mordedor=mordedor|kong|chew · Cuerda=cuerda|rope · Peluche=peluche · Inteligente / olfato=intelig|puzzle|olfat|snuffle · Caña / plumero=\bcana|plumero|raton · Electrónico=electronic|laser|automatic
    Resistente ? | resistente|indestruct|tough`,
    'Localizadores GPS':String.raw`
    Sin cuota mensual ? | sin cuota|sin suscrip|no subscription
    Resistente al agua ? | ip6\d|waterproof
    Autonomía #días | 3 · 7 · 20 ~ (\d+) ?dias`,
    'Arena y areneros':String.raw`
    Artículo | Arena=\barena · Arenero abierto=bandeja|abierto · Arenero cerrado=cerrad · Arenero automático=automatic|autolimpi|litter-?robot
    Tipo de arena | Aglomerante=aglomer|bentonita · Sílice=silice · Vegetal=vegetal|madera|tofu|maiz
    Peso o volumen #L! | 5 · 10 · 20
    Perfumada ? | perfum|lavanda`,
    'Rascadores y árboles':String.raw`
    Altura #cm! | 60 · 120 · 180
    Tipo | Poste=poste · Árbol=arbol|tree · Alfombrilla / cartón=carton|alfombr · De pared=pared
    Material del poste | Sisal=sisal · Cartón=carton · Madera=madera`,
    'Jaulas y voladeras;Jaulas y parques;Gallineros y corrales':String.raw`
    Largo #cm! | 60 · 100 · 150
    Tipo | Jaula=jaula · Voladera=voladera · Parque=parque|corral · Gallinero=gallinero · Conejera=conejera
    Material | Metal=metal|acero · Madera=madera · Plástico=plastic
    Exterior ? | exterior`,
    'Acuarios y peceras;Estanques':String.raw`
    Volumen #L! | 30 · 60 · 120 · 250
    Agua | Dulce=dulce · Marino=marin
    Kit completo ? | \bkit|completo|con filtro
    Con mueble ? | mueble`,
    'Filtros y bombas':String.raw`
    Tipo de filtro | Interno=intern · Externo=extern|canister · Mochila (cascada)=mochila|cascada · Esponja=esponja · Bomba de aire=bomba de aire|aireador
    Para acuario de hasta #L! | 60 · 150 · 300 · 600
    Caudal #L/h! | 300 · 800 · 1500`,
    'Iluminación de acuario;Iluminación y calor;Calentadores':String.raw`
    Potencia #W! | 25 · 50 · 100 · 200
    Tipo | LED=\bled · UVB=\buvb · Calor=calor|heat|infrarroj|ceramic · Calentador=calentador
    Termostato ? | termostat`,
    'Terrarios':String.raw`
    Largo #cm! | 45 · 60 · 90 · 120
    Ambiente | Desértico=desert · Tropical=tropic|humed|selva · Acuático (tortugas)=tortug|acuatic
    Apertura frontal ? | frontal`,
    'Heno y lecho':String.raw`
    Artículo | Heno=heno|hay\b · Lecho=lecho|viruta|bedding|papel
    Peso #kg! | 1 · 3 · 10`};

  // ==================== FERRETERÍA Y BRICOLAJE ====================
  DETAILS['Herramientas y bricolaje']={'*':String.raw`
    Alimentación | Batería=bateria|\b(12|18|20|36|40|54) ?v\b|cordless|li-?ion · Cable=con cable|2[23]0 ?v · Manual=- · Aire comprimido=neumatic
    Voltaje | 12 V=\b1[02][.,]?8? ?v · 18 V=\b(18|20) ?v · 36 V o más=\b(36|40|54) ?v
    Sistema de batería | Bosch Professional=bosch professional|gs[rb]|gba|procore · Bosch Verde=power for all|bosch.*(easy|universal|advanced) · Makita LXT=lxt|makita.*18 · DeWalt XR=dewalt|\bxr\b · Milwaukee M18=m18 · Einhell=einhell|power x · Ryobi ONE+=ryobi · Parkside X20=parkside
    Viene con | Solo cuerpo=solo cuerpo|sin bateria|body|solo maquina · Con batería y cargador=con bateria|2 ?x ?\d|\+ ?cargador|\bkit\b
    Sin escobillas ? | sin escobillas|brushless
    Maletín ? | maletin|l-?boxx|makpac`,
    'Taladros y atornilladores;Martillos percutores':String.raw`
    Tipo | Martillo SDS-Plus=sds-?plus · Martillo SDS-Max=sds-?max · Percutor=percutor|combi · Atornillador de impacto=impacto|impact · Taladro atornillador=taladro|atornillador|drill
    Par #Nm! | 30 · 60 · 100 · 180
    Energía de impacto #J! | 1,5 · 2,5 · 5`,
    'Sierras eléctricas;Sierras manuales':String.raw`
    Sierra | Circular=circular · De calar=calar|jigsaw · De sable=sable · Ingletadora=inglet · De mesa=de mesa|table saw · De cinta=cinta · Serrucho=serrucho
    Disco #mm! | 165 · 190 · 216 · 254`,
    'Amoladoras y radiales':String.raw`
    Disco #mm! | 115 · 125 · 230
    Velocidad regulable ? | regulable|variable`,
    'Lijadoras':String.raw`
    Tipo | Orbital=orbital · Excéntrica=excentric|roto · De banda=banda|belt · Delta / ratón=delta|raton|mouse`,
    'Brocas, discos y puntas;Accesorios de Dremel':String.raw`
    Para | Madera=madera|wood · Metal=metal|\bhss|cobalto · Pared / hormigón=hormigon|sds|pared|concrete · Azulejo / vidrio=azulejo|vidrio|porcel|diamant · Universal=universal
    Piezas # | 1 · 10 · 30 · 100 ~ (\d+) ?(?:piezas|pzas|pcs|uds)`,
    'Medición y nivel láser':String.raw`
    Aparato | Nivel láser=nivel laser|laser de lineas|lineas · Medidor láser=medidor|distanci|telemetro · Nivel de burbuja=burbuja · Detector=detector · Flexómetro=flexometro|cinta metrica
    Color del láser | Rojo=roj · Verde=verd|green
    Alcance #m! | 10 · 30 · 50`,
    'Soldadura':String.raw`
    Tipo | Inverter (MMA)=inverter|\bmma|electrodo · MIG / MAG=\bmig|flux · TIG=\btig · Estaño=estano · Plástico=plastic
    Amperios #A! | 120 · 160 · 200`,
    'Compresores y aire':String.raw`
    Depósito #L! | 6 · 24 · 50 · 100
    Silencioso / sin aceite ? | silencios|sin aceite|oil ?free
    Presión #bar! | 8 · 10`,
    'Baterías de herramienta':String.raw`
    Capacidad #Ah! | 2 · 4 · 5 · 8`,
    'Escaleras':String.raw`
    Tipo | Tijera=tijera · Telescópica=telescopic · Multiposición=multiposicion|articulad · Taburete=taburete
    Peldaños # | 3 · 5 · 8 ~ (\d{1,2}) ?(?:peldanos|x)`};
  DETAILS['Ferretería']={'*':String.raw`
    Material | Acero inox A2=\ba2\b|inox · Acero inox A4 (marino)=\ba4\b|316 · Cincado=cincad|zincad|galvaniz · Latón=laton · Nailon=nailon|nylon · Zamak=zamak
    Unidades # | 10 · 50 · 100 · 500 ~ (\d+) ?(?:uds|unidades|piezas|pcs)`,
    'Tornillos, tuercas y arandelas':String.raw`
    Métrica | M2 · M2,5=m2[.,]5 · M3 · M4 · M5 · M6 · M8 · M10 · M12 · Rosca madera=madera|tirafondo · Rosca chapa=chapa|autotaladr
    Cabeza | Allen=allen|hexagonal interior · Hexagonal=hexagonal · Torx=torx|\btx · Phillips / Pozi=phillips|pozi|\bpz|\bph · Avellanada=avellanad
    Largo #mm | 10 · 20 · 40 · 80 ~ x ?(\d{1,3}) ?(?:mm|\b)`,
    'Tacos y anclajes':String.raw`
    Para | Hormigón=hormigon · Ladrillo hueco=hueco|ladrillo · Pladur=pladur|yeso · Químico=quimic
    Diámetro #mm! | 6 · 8 · 10 · 12`,
    'Cerrajería y candados':String.raw`
    Tipo | Bombín=bombin|cilindro · Candado=candado · Cerradura=cerradura
    Apertura | Llave=llave · Combinación=combinacion · Llaves iguales=igual`};
  DETAILS['Electricidad']={'*':String.raw`
    Marca de mecanismo / sistema | Schneider=schneider · Simon=simon · Legrand=legrand · Jung=\bjung · Niessen=niessen · Hager=hager · ABB=\babb · Wago=wago
    Montaje | Carril DIN=\bdin\b · Empotrado=empotr · Superficie=superficie|estanc`,
    'Cables y mangueras':String.raw`
    Sección | 1,5 mm²=1[.,]5 ?mm|x ?1[.,]5 · 2,5 mm²=2[.,]5 ?mm|x ?2[.,]5 · 4 mm²=\b4 ?mm2|x ?4\b · 6 mm²=\b6 ?mm2|x ?6\b · 10 mm² o más=\b(10|16|25) ?mm2
    Hilos # | 1 · 2 · 3 · 5 ~ (\d) ?(?:x|g) ?\d
    Metros #m! | 10 · 25 · 50 · 100
    Libre de halógenos ? | halogen|h07z|rz1`,
    'Cuadros y protecciones':String.raw`
    Aparato | Magnetotérmico=magnetotermic|\bpia\b · Diferencial=diferencial · Sobretensiones=sobretension · Cuadro=cuadro|envolvente · Rearmable=rearm
    Intensidad #A! | 10 · 16 · 25 · 40 · 63
    Polos | 1P+N=1p ?\+ ?n · 2P=\b2p · 3P=\b3p\b · 4P=\b4p
    Curva / clase | Curva B=curva b · Curva C=curva c · Clase A=clase a\b · Clase AC=clase ac · Superinmunizado=superinmun`,
    'Fuentes de alimentación;Transformadores':String.raw`
    Salida | 5 V=\b5 ?v · 12 V=\b12 ?v · 24 V=\b24 ?v · 48 V=\b48 ?v · Regulable=regulable|ajustable
    Potencia #W! | 30 · 60 · 150 · 350`,
    'Medidores y polímetros':String.raw`
    Aparato | Polímetro=polimetro|multimetr · Pinza=pinza · Buscapolos=buscapolos · Medidor de energía=energia|consumo
    True RMS ? | true ?rms|trms`,
    'Energía solar':String.raw`
    Artículo | Panel=\bpanel|placa · Inversor=inversor · Batería=bateria · Regulador=regulador|mppt · Kit=\bkit
    Potencia #W! | 100 · 450 · 1000 · 5000`,
    'SAI y baterías':String.raw`
    Potencia #VA! | 700 · 1000 · 1500 · 3000
    Onda senoidal pura ? | senoidal|pure sine|online
    Tipo | Offline / standby=offline|standby · Interactivo=interactiv · Online doble conversión=online|doble conversion`};
  DETAILS['Fontanería']={'*':String.raw`
    Medida | 3/8"=3/8 · 1/2"=1/2 · 3/4"=3/4 · 1"=\b1 ?("|pulg)
    Material | Latón=laton|brass · Inox=inox · PVC=\bpvc · Multicapa=multicapa · Cobre=cobre · PEX=\bpex`,
    'Grifos':String.raw`
    Dónde | Cocina=cocina|fregadero · Lavabo=lavabo · Ducha=ducha · Bañera=banera · Bidé=\bbide
    Tipo | Monomando=monomando · Termostático=termostatic · Extraíble=extraible · Empotrado=empotr
    Acabado | Cromo=crom · Negro=negr · Inox=inox · Dorado=dorad|oro`,
    'Calentadores':String.raw`
    Tipo | Termo eléctrico=termo · Gas=\bgas · Instantáneo eléctrico=instantane · Aerotermia=aerotermia|bomba de calor
    Capacidad #L! | 30 · 50 · 80 · 100`,
    'Filtros de agua':String.raw`
    Tipo | Ósmosis=osmosis · Jarra=jarra|brita · Grifo=grifo · General (vivienda)=general|10 ?("|pulg)|descalcific`};
  DETAILS['Pinturas y adhesivos']={'*':String.raw`
    Acabado | Mate=\bmate · Satinado=satinad · Brillante=brill
    Dónde | Interior=interior · Exterior=exterior
    Superficie + | Pared=pared|paredes · Madera=madera · Metal=metal|antioxid · Plástico=plastic · Suelo=suelo
    Contenido #L! | 1 · 4 · 15
    Al agua ? | al agua|acrilic`,
    'Colas y adhesivos;Siliconas y selladores':String.raw`
    Tipo | Epoxi=epox · Cianocrilato=cianocr|loctite|super ?glue · Cola blanca=cola blanca|madera · Montaje=montaje|no mas clavos · Silicona=silicona · Poliuretano=poliuretan|\bms\b
    Color | Transparente=transparent · Blanco=blanc · Negro=negr · Gris=gris`,
    'Lijas':String.raw`
    Grano # | 60 · 120 · 240 · 600 · 1500 ~ (?:grano |p ?)(\d{2,4})`};
  DETAILS['Protección laboral']={'*':String.raw`
    Nivel / norma | S1P=\bs1p · S3=\bs3\b · FFP2=ffp2 · FFP3=ffp3 · Clase 2=clase 2 · Anticorte nivel C o más=anticorte|cut [c-f]
    ${D_GEN}
    Unidades # | 1 · 10 · 50 · 100 ~ (\d+) ?(?:pares|uds|unidades)`,
    'Protección auditiva':String.raw`
    Tipo | Orejeras=orejera|earmuff|casco · Tapones=tapon · Electrónicas=electronic|activ
    Reducción #dB! | 22 · 27 · 33`};
  DETAILS['Química y laboratorio']={'*':String.raw`
    Pureza | Técnica=tecnic · Pura=puro|\bacs\b|reactivo · Farmacéutica / USP=\busp\b|farma · Alimentaria=alimentari
    Estado | Sólido=polvo|cristal|solido|escamas · Líquido=liquid|disolucion
    Cantidad #g! | 100 · 500 · 1000
    Volumen #ml! | 100 · 500 · 1000`,
    'Material de vidrio':String.raw`
    Pieza | Vaso=vaso · Matraz=matraz|erlenmeyer · Probeta=probeta · Pipeta=pipeta · Tubo de ensayo=tubo
    Borosilicato ? | borosilic|pyrex`,
    'Balanzas y medición':String.raw`
    Precisión | 0,001 g=0[.,]001 · 0,01 g=0[.,]01\b · 0,1 g=0[.,]1\b
    Capacidad #g! | 100 · 500 · 3000`};

  // ==================== SALUD ====================
  DETAILS['Salud y bienestar']={'*':D_GEN,
    'Tensiómetros y termómetros':String.raw`
    Aparato | Tensiómetro de brazo=brazo · Tensiómetro de muñeca=muneca · Termómetro=termometro · Pulsioxímetro=oximetro
    Bluetooth / app ? | bluetooth|\bapp\b
    Validado clínicamente ? | validad|clinic`,
    'Básculas':String.raw`
    Mide composición corporal ? | corporal|grasa|composicion|bioimpedancia
    Conexión | Bluetooth=bluetooth · Wifi=wi-?fi`,
    'Higiene dental':String.raw`
    Artículo | Cepillo eléctrico=cepillo.*electric|oral-?b|sonicare · Irrigador=irrigador|waterpik · Recambios=recambio|cabezal · Pasta=pasta
    Tecnología | Sónico=sonic · Rotatorio=rotat|oral-?b`,
    'Masaje':String.raw`
    Aparato | Pistola=pistola|theragun|hypervolt · Manta / cojín=manta|cojin · Rodillo=rodillo|foam · Sillón=sillon`,
    'Ortopedia y sujeción':String.raw`
    Zona | Rodilla=rodill · Tobillo=tobill · Muñeca=munec · Codo=\bcodo · Espalda / faja=espalda|lumbar|faja · Hombro=hombro
    Lado | Derecho=derech · Izquierdo=izquierd · Ambos=ambidiest|ambos`};

  // ==================== CULTURA Y OCIO ====================
  DETAILS['Libros y cómics']={'*':String.raw`
    Formato | Tapa dura=tapa dura|hardcover|cartone · Tapa blanda=tapa blanda|paperback|rustica · Bolsillo=bolsillo · Digital=ebook|kindle|epub · Audiolibro=audiolibro
    Idioma | Español=espanol|castellano · Inglés=ingles|english · Italiano=italian · Francés=frances · Japonés=japones
    Estado | Nuevo=nuev · Segunda mano=segunda mano|usad
    Edición especial / integral ? | integral|coleccionista|deluxe|omnibus
    Tomo # | 1 · 5 · 10 · 20 ~ (?:tomo|vol\.?|volumen|n[ºo°]) ?(\d{1,3})`};
  DETAILS['Música e instrumentos']={'*':String.raw`
    Nivel | Iniciación=iniciacion|principiante|\bkit · Intermedio=- · Profesional=profesional|\bpro\b
    Estado | Nuevo=nuev · Segunda mano=segunda mano|usad`,
    'Guitarras y bajos;Ukeleles':String.raw`
    Tipo | Española / clásica=espanola|clasica|classical · Acústica=acustic · Eléctrica=electric · Bajo=\bbajo|bass · Ukelele=ukelele|ukulele
    Mano | Diestro=- · Zurdo=zurd|left
    Tamaño | 1/2=1/2 · 3/4=3/4 · 4/4=4/4
    Previo (se enchufa) ? | electroacust|previo|pickup`,
    'Teclados y pianos':String.raw`
    Teclas | 25=\b25 · 49=\b49 · 61=\b61 · 76=\b76 · 88=\b88
    Contrapesadas ? | contrapes|weighted|hammer
    Tipo | Piano digital=piano digital · Teclado=teclado · Controlador MIDI=midi · Sintetizador=sintetiz|synth`,
    'Vinilos y CD':String.raw`
    Soporte | Vinilo LP=vinilo|\blp\b|vinyl · CD=\bcd\b · Casete=casete|cassette
    Edición limitada / color ? | limitad|color|picture`};
  DETAILS['Cine y series']={'*':String.raw`
    Formato | 4K UHD=\b4k|uhd · Blu-ray=blu-?ray · DVD=\bdvd
    Steelbook ? | steelbook
    Audio en español ? | espanol|castellano
    Zona | Zona 2 / B=zona 2|region (2|b)\b · Libre=region free|zona libre`};
  DETAILS['Arte']={'*':String.raw`
    Técnica | Óleo=oleo · Acrílico=acrilic · Acuarela=acuarela · Gouache=gouache · Lápiz=lapic|lapiz|grafito · Pastel=pastel · Rotulador=rotulador|marker · Carboncillo=carbon
    Calidad | Estudio=estudio|student · Profesional=profesional|artist
    Piezas del set # | 12 · 24 · 48 · 72 ~ (\d+) ?(?:colores|piezas|uds|lapices|tubos)`,
    'Lienzos y caballetes;Papel y blocs;Láminas y pósteres;Marcos':String.raw`
    Tamaño | A5 · A4 · A3 · A2 · 50×70=50 ?x ?70 · 30×40=30 ?x ?40 · Otro=-
    Gramaje #g! | 120 · 200 · 300`};
  DETAILS['Manualidades']={'*':D_EDAD+String.raw`
    Nivel | Fácil=facil|principiante|infantil · Medio=- · Avanzado=avanzad|experto
    Kit completo ? | \bkit|completo
    Piezas # | 50 · 200 · 1000 ~ (\d+) ?(?:piezas|pcs|cuentas|uds)`,
    'Diamond painting;Pintar por números':String.raw`
    Tamaño | 20×30=20 ?x ?30 · 30×40=30 ?x ?40 · 40×50=40 ?x ?50 · 50×70=50 ?x ?70
    Diamante | Redondo=redond|round · Cuadrado=cuadrad|square
    Con bastidor ? | bastidor|marco`,
    'Resina epoxi':String.raw`
    Tipo de resina | Bicomponente=1:1|2:1|bicomponente · UV=\buv\b
    Cantidad #g! | 200 · 500 · 1000 · 5000`,
    'Miniaturas y casitas;Marquetería':String.raw`
    Escala | 1:12=1[:/]12 · 1:18=1[:/]18 · 1:24=1[:/]24 · 1:87=1[:/]87
    Con luz ? | \bled|\bluz`};
  DETAILS['Labores y costura']={'*':String.raw`
    Fibra + | Algodón=algodon|cotton · Lana=\blana|wool · Merino=merino · Acrílico=acrilic · Alpaca / mohair=alpaca|mohair · Chenilla=chenill
    Kit ? | \bkit
    Nivel | Principiante=principiante|facil · Avanzado=avanzad`,
    'Lanas y algodones':String.raw`
    Grosor | Fino (2–3 mm)=\bdk\b|fingering|sport|fino · Medio (4–5 mm)=worsted|aran|medio · Grueso (6 mm o más)=chunky|grueso|xl
    Peso del ovillo #g! | 25 · 50 · 100
    Metros #m! | 80 · 125 · 200`,
    'Agujas y ganchillos':String.raw`
    Grosor #mm! | 2,5 · 4 · 6 · 10
    Material | Bambú=bamb · Aluminio=alumin · Acero=acero · Madera=madera
    Tipo | Ganchillo=ganchillo|crochet · Agujas rectas=recta · Agujas circulares=circular`,
    'Máquinas de coser':String.raw`
    Tipo | Mecánica=mecanic · Electrónica=electronic|computer · Remalladora=remallador|overlock · Bordadora=bordad
    Puntadas # | 15 · 30 · 100 ~ (\d+) ?puntadas`,
    'Telas':String.raw`
    Tejido | Algodón=algodon · Lino=lino · Loneta=loneta · Punto / french terry=terry|jersey|\bpunto · Forro polar=polar
    Se vende por | Metro=metro|\bm\b · Fat quarter=fat quarter · Retal=retal`};
  DETAILS['Fiestas y disfraces']={'*':String.raw`
    ${D_GEN}
    Ocasión | Cumpleaños=cumple · Halloween=halloween|terror · Carnaval=carnaval · Navidad=navid|papa noel|reyes
    Tema | Superhéroes=marvel|spider|batman|super ?heroe · Princesas=princesa|frozen · Terror=terror|zombi|bruja · Histórico=romano|medieval|pirata`};
  DETAILS['Coleccionismo']={'*':String.raw`
    Licencia | Marvel=marvel|spider-?man|vengadores|avengers · DC=batman|superman|\bdc\b|joker · Star Wars=star wars · Harry Potter=harry potter · Dragon Ball=dragon ball|goku · One Piece=one piece · Naruto=naruto · Música=queen|freddie|ac/?dc|metallica|rocks · Disney=disney
    Exclusiva / edición limitada ? | exclusiv|limitad|limited|chase
    Estado | Nuevo en caja=nuev|precintad|mint · Sin caja=sin caja|loose · Usado=usad|segunda mano`,
    'Funko Pop':String.raw`
    Número # | 100 · 500 · 1000 ~ (?:#|n[ºo°] ?)(\d{1,4})
    Tamaño | Normal=- · Jumbo / 6"=jumbo|super sized|6 ?("|pulg) · 10"=\b10 ?("|pulg) · Llavero=llavero|keychain
    Tipo | Figura=- · Pack / Moment=pack|moment|deluxe|ride|album
    Brilla / metalizado ? | glow|brilla|metallic|flocked|diamond`,
    'Figuras de manga y anime;Figuras de cine y cómic':String.raw`
    Altura #cm! | 10 · 18 · 25 · 40
    Escala | 1/6=1[:/]6\b · 1/7=1[:/]7 · 1/8=1[:/]8 · 1/10=1[:/]10 · 1/12=1[:/]12
    Marca de figura | Bandai=bandai|s\.?h\.? figuarts · Banpresto=banpresto · Hot Toys=hot toys · Good Smile / Nendoroid=nendoroid|good smile · NECA=\bneca · Hasbro=hasbro|black series|legends
    Articulada ? | articulad|figuarts|figma`,
    'Numismática (monedas y billetes)':String.raw`
    Pieza | Moneda=moneda|coin · Billete=billete · Set=\bset|cartera
    Metal | Oro=\boro\b|gold · Plata=plata|silver · Cobre=cobre · Bimetálica=2 euros|bimetal
    Conservación | SC=\bsc\b|sin circular|\bunc · EBC=\bebc · MBC=\bmbc · Proof=proof
    Año # | 1900 · 1950 · 2000 · 2020 ~ \b(1[5-9]\d{2}|20\d{2})\b`,
    'Detectores de metales':String.raw`
    Sumergible ? | sumergible|waterproof|submar
    Multifrecuencia ? | multi-?frec|multi-?iq|simultane
    Plato #cm! | 22 · 28 · 33`};
  DETAILS['Modelismo y radiocontrol']={'*':String.raw`
    Escala | 1:8=1[:/]8\b · 1:10=1[:/]10 · 1:24=1[:/]24 · 1:35=1[:/]35 · 1:48=1[:/]48 · 1:72=1[:/]72 · 1:87 (H0)=1[:/]87|\bh0\b|\bho\b · 1:160 (N)=1[:/]160
    Nivel | Listo para usar (RTR / RTF)=\brtr|\brtf|listo · Para montar=\bkit|montar · Sin emisora (ARF / BNF)=\barf|\bbnf`,
    'Aeromodelismo':String.raw`
    Tipo de avión | Entrenador (ala alta)=trainer|entrenador|ala alta|apprentice · Acrobático (3D)=acrobat|\b3d\b|extra 300|edge 540 · Warbird=warbird|spitfire|mustang|p-?51|corsair|zero|stuka · Jet (EDF)=\bedf\b|\bjet\b|f-?1[4568]|turbina · Velero=velero|glider|planeador · Ala volante / FPV=ala volante|wing|fpv · Indoor / parkfly=indoor|parkfly|micro
    Envergadura #mm! | 600 · 1000 · 1400 · 2000
    Motor | Eléctrico brushless=brushless|electric|\bedf · Nitro (glow)=nitro|glow · Gasolina=gasolina|\d ?cc · Sin motor=sin motor|velero puro
    Estabilizador (giróscopo) ? | giro|gyro|\bsafe\b|as3x|estabiliz
    Canales # | 3 · 4 · 5 · 6 ~ (\d) ?(?:canales|ch)
    Material | Espuma (EPO / EPP)=\bep[op]\b|espuma|foam · Balsa=balsa · Fibra / composite=fibra|composite|carbono
    Batería (celdas) | 1S · 2S · 3S · 4S · 6S
    Tren de aterrizaje | Fijo=fijo · Retráctil=retractil|retracts · Sin tren=sin tren|lanzamiento a mano
    Peso en vuelo #g! | 250 · 1000 · 2500`,
    'Helicópteros RC':String.raw`
    Tamaño | Micro=micro|\bmini\b|\b1[05]0 · 250–300=\b(250|300)\b · 380–450=\b(380|420|450)\b · 500–600=\b(500|550|600)\b · 700 o más=\b(700|800)\b
    Rotor | Paso fijo=paso fijo|fixed pitch · Paso colectivo (3D)=colectivo|\bcp\b|3d · Coaxial=coaxial
    Motor | Eléctrico=electric|brushless · Nitro=nitro · Gasolina=gasolina
    Flybarless (con giróscopo) ? | flybarless|\bfbl|gyro|giro
    Canales # | 3 · 4 · 6 ~ (\d) ?(?:canales|ch)`,
    'Motores, variadores y servos':String.raw`
    Pieza | Motor=\bmotor · Variador (ESC)=variador|\besc\b · Servo=servo
    KV # | 500 · 1000 · 2500 ~ (\d{3,5}) ?kv
    Corriente #A! | 20 · 40 · 80
    Celdas | 2S · 3S · 4S · 6S
    Par del servo #kg | 3 · 10 · 25 ~ (\d+(?:[.,]\d)?) ?kg
    Engranajes metálicos ? | metal gear|metalic|\bmg\b`,
    'Barcos RC':String.raw`
    Tipo de barco | Lancha rápida=lancha|speed|racing · Velero=velero|sail · Remolcador / trabajo=remolcador|tug · Submarino=submarin · Cebador (pesca)=cebador|bait
    Motor | Eléctrico con escobillas=brushed|escobillas · Eléctrico brushless=brushless · Sin motor (vela)=velero|sail
    Eslora #cm! | 30 · 60 · 100
    Velocidad #km/h! | 20 · 40 · 60
    Se endereza solo ? | autoadriz|self-?right`,
    'Coches RC':String.raw`
    Tipo de coche | Buggy=buggy · Monster truck=monster|stampede · Crawler=crawler|trx-?4 · Short course=short course|slash · Pista / drift=drift|touring|on-?road|pista
    Motor | Eléctrico con escobillas=brushed|escobillas · Eléctrico brushless=brushless · Nitro / gasolina=nitro|gasolina
    Tracción | 4x4=4x4|4wd · 2WD=2wd
    Canales # | 2 · 4 · 6 ~ (\d) ?(?:canales|ch)
    Velocidad #km/h! | 30 · 60 · 100`,
    'Drones y FPV':String.raw`
    Tamaño #" | 2 · 3 · 5 · 7
    Vídeo | Analógico=analog · DJI=\bdji|\bo[34]\b · Walksnail=walksnail · HDZero=hdzero
    Receptor | ELRS=elrs|expresslrs · Crossfire=crossfire|tbs`,
    'Baterías y cargadores RC':String.raw`
    Celdas | 1S · 2S · 3S · 4S · 6S
    Capacidad #mAh! | 1000 · 2200 · 5000
    Conector | XT30 · XT60 · Deans=deans · Tamiya=tamiya · EC5`,
    'Emisoras y receptores RC':String.raw`
    Protocolo | ELRS=elrs · FrSky=frsky · FlySky=flysky · Spektrum=spektrum|dsm · Futaba=futaba
    Canales # | 6 · 10 · 16 ~ (\d{1,2}) ?(?:canales|ch)`};
  DETAILS['Papelería y oficina']={'*':String.raw`
    Tamaño | A6 · A5 · A4 · A3
    Unidades # | 1 · 5 · 20 · 100 ~ (\d+) ?(?:uds|unidades|hojas)`,
    'Bolígrafos y plumas':String.raw`
    Tipo | Pluma=pluma|fountain · Bolígrafo=boligrafo|ballpoint · Roller=roller|gel · Portaminas=portaminas
    Punto | EF=\bef\b · F=punto f\b|fino|fine · M=punto m\b|medi · B=punto b\b|broad
    Recargable ? | recargable|converter`,
    'Impresión y tinta':String.raw`
    Consumible | Tóner=toner · Cartucho de tinta=cartucho|tinta · Tambor=tambor|drum · Papel=papel
    Color del tóner / tinta | Negro=negro|black|\bk0?\b · Cian=\bcian|cyan · Magenta=magenta · Amarillo=amarill|yellow · Pack=pack|multipack
    Marca de impresora | Lexmark=lexmark · HP=\bhp\b · Epson=epson · Brother=brother · Canon=canon
    Original o compatible | Original=original|genuino · Compatible=compatible|remanufact
    Alta capacidad ? | alta capacidad|\bxl\b|high yield
    Páginas # | 1500 · 3000 · 6000 · 12000 ~ (\d{3,5}) ?(?:paginas|pag|copias)`,
    'Sillas y mesas de oficina':String.raw`
    Mueble | Silla=silla · Mesa=\bmesa|escritorio
    Regulable en altura ? | regulable|elevable|standing
    Apoyo lumbar ? | lumbar|ergonomic`,
    'Mochilas escolares':String.raw`
    Con ruedas ? | ruedas|trolley
    Capacidad #L! | 10 · 20 · 30`};
  DETAILS['Chorradas;Regalos personalizados;Pegatinas y vinilos']={'*':String.raw`
    Tema | Cine y series=marvel|star wars|batman|friends|series · Videojuegos=mario|zelda|pokemon|minecraft|gamer · Humor=broma|gracios|humor|divertid · Militar / airsoft=militar|airsoft|tactic · Motor=coche|moto|harley · Música=queen|rock|music
    Para regalar a | Hombre=hombre|padre|papa · Mujer=mujer|madre|mama · Niño/a=nin[oa] · Pareja=pareja|novi · Profesor / jefe=profe|jefe
    Personalizable ? | personaliz|grabad|foto
    Material | Metal=metal|acero · Madera=madera · Textil=algodon|textil · Cerámica=ceramic|taza · Vinilo=vinilo|pegatina`};
  DETAILS['Bodas y celebraciones']={'*':String.raw`
    Celebración | Boda=\bboda · Comunión=comunion · Bautizo=bautizo · Despedida=despedida · Aniversario=aniversario
    ${D_GEN}
    Personalizable ? | personaliz|grabad
    Unidades # | 1 · 25 · 50 · 100 ~ (\d+) ?(?:uds|unidades|invitaciones)`,
    'Alianzas y joyas':String.raw`
    Metal | Oro amarillo=oro amarillo · Oro blanco=oro blanco · Oro rosa=oro rosa · Platino=platino · Plata=plata · Titanio=titani
    Quilates | 9 K=\b9 ?k · 18 K=\b18 ?k|750
    Con diamante ? | diamant|brillante`};
  DETAILS['Tarjetas regalo']={'*':String.raw`
    Importe #€ | 25 · 50 · 100 ~ (\d+) ?(?:€|eur)
    Formato | Digital=digital|codigo|online · Física=fisic
    Caduca ? | caduc|validez`};

  // ==================== MOTOR ====================
  DETAILS['Movilidad']={'*':String.raw`
    Vehículo | Patinete=patinete|scooter · Bici eléctrica=bici|e-?bike
    Autonomía #km! | 25 · 45 · 70 · 100
    Potencia #W! | 250 · 500 · 1000
    Peso #kg! | 14 · 18 · 25
    Homologado DGT ? | \bdgt|homologad|certificad
    Suspensión ? | suspension
    Rueda #" ! | 8,5 · 10 · 12 · 20`};
