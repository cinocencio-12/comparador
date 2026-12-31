// Comparador · 45i-detalles-peluches-squishies-y-balines.js
// Detalles propios de peluches, squishies y antiestrés, y armas de balines (pistolas, carabinas, balines y accesorios).
// Solo datos; se carga después del 45h y antes del 46 (formato en la cabecera de 44-detalles-aficiones.js).
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).

  // ==================== PELUCHES Y SQUISHIES ====================
  const J_LIC=String.raw`
    Personaje / marca | Pokémon=pokemon|pikachu · Disney=disney|stitch|mickey|frozen|winnie · Marvel=marvel|spider-?man · Star Wars=star wars|grogu|baby yoda · Harry Potter=harry potter · Nintendo=mario|zelda|kirby|nintendo · Sonic=\bsonic · Minecraft=minecraft · Bluey=bluey · Sanrio=hello kitty|sanrio|kuromi|cinnamoroll · Anime=anime|naruto|one piece|chopper|totoro|ghibli · Sin licencia=-`;
  DETAILS['Peluches']={'*':D_EDAD+J_LIC+String.raw`
    Es un | Oso=\boso\b · Perro=perr(?:o|ito) · Gato=\bgat(?:o|ito) · Conejo=conej · Dinosaurio o dragón=dinosaurio|dragon(?! ball) · Unicornio=unicorni · Animal marino=pulpo|tiburon|ballena|delfin|ajolote · Animal salvaje=leon|tigre|elefante|mono|panda|zorro|capibara · Personaje=personaje · Comida u objeto=aguacate|comida|cactus · Otro=-
    Marca | Squishmallows=squishmallow · Jellycat=jellycat · Ty (Beanie Boos)=\bty\b|beanie · Steiff=steiff · Build-A-Bear=build-?a-?bear · Famosa / Softies=famosa|softies · Play by Play=play by play · Otra=-
    Tamaño #cm! | 15 · 25 · 40 · 60 · 100
    Interactivo o con sonido ? | interactiv|habla|sonido|musical|\bluz
    Lavable a máquina ? | lavable
    Con peso (relajante) ? | con peso|weighted
    Apto desde el nacimiento ? | recien nacido|desde (?:el )?nacimiento|0 ?(?:meses|m\+)|0\+
    Edición limitada ? | limitad|limited|numerad`};
  DETAILS['Squishies y antiestrés']={'*':D_EDAD+J_LIC+String.raw`
    Tipo | Squishy de espuma=squish(?:y|ies)(?!mallow)|espuma|slow ris · De gel o estirable=\bgel\b|estirable|needoh|nee doh · Mochi=mochi · Bola antiestrés=bola|pelota · Slime o masa=slime|masa|plastilina|blandiblu · Pop it=pop ?it|burbuja · Fidget o spinner=fidget|spinner|cubo antiestres|infinity
    Subida lenta ? | subida lenta|slow ?ris
    Con olor ? | olor|perfumad|scented
    Relleno | Espuma=espuma|\bpu\b|foam · Gel=\bgel\b · Agua y perlas=\bagua|perlas|orbeez · Aire=\baire\b · Masa=masa|maltosa|harina
    Tamaño #cm! | 5 · 10 · 20
    Unidades # | 1 · 6 · 12 · 24 ~ (\d{1,3}) ?(?:uds|unidades|piezas|pcs|pack)
    Marcado CE ? | \bce\b|en ?71`};

  // ==================== BALINES Y AIRE COMPRIMIDO ====================
  const N_CAL=String.raw`
    Calibre del balín | 4,5 mm (.177)=4[.,]5|\.177 · 5,5 mm (.22)=5[.,]5|\.22\b · 6,35 mm (.25)=6[.,]35|\.25\b · 7,62 mm (.30) o más=7[.,]62|\.30\b|\.35\b|\.45\b|9 ?mm`;
  const N_ARMA=N_CAL+String.raw`
    Mecanismo | CO₂=\bco2 · Muelle=muelle|resorte|spring · Nitro piston=nitro|\bigt\b|gas ?ram|gas piston · PCP=\bpcp|precomprimid · Bombeo=bombeo|pump
    Dispara | Balines de plomo=balin|perdig|diabolo|pellet · BBs de acero=\bbbs?\b|acero 4 · Los dos=balines y bbs?|dual ammo
    Energía #J! | 3 · 7,5 · 16 · 24
    Velocidad #m/s | 120 · 175 · 240 · 305 ~ (\d{2,3}) ?m\/s
    Disparos del cargador # | 1 · 8 · 10 · 16 ~ (\d{1,2}) ?(?:tiros|disparos|rounds)
    Peso #kg! | 1 · 2,5 · 3,5
    Longitud #mm | 200 · 600 · 1100 ~ (\d{3,4}) ?mm
    Marca | Gamo=\bgamo · Umarex=umarex · Walther=walther · Hatsan=hatsan · Cometa=cometa · Norica=norica · Weihrauch=weihrauch|\bhw ?\d · Diana=\bdiana\b · Crosman=crosman · Beeman=beeman · Kral=\bkral · Artemis / SPA=artemis|\bspa\b · FX=\bfx\b · Otra=-
    Estado | Nueva=nuev · Segunda mano=segunda mano|usad`;
  DETAILS['Pistolas de balines']={'*':N_ARMA+String.raw`
    Blowback ? | (?<!sin )blowback|retroceso
    Cuerpo | Metal=metal · Polímero=polimer|plastic · Mixto=-
    Cañón estriado ? | estriad|rifled
    Raíl ? | \brail|picatinny|weaver`};
  DETAILS['Carabinas de balines']={'*':N_ARMA+String.raw`
    Carga | Cañón basculante=basculante|break ?barrel · Palanca bajo el cañón=palanca (?:inferior|bajo)|underlever · Palanca lateral=palanca lateral|sidelever · Cerrojo=cerrojo|bolt · Cargador automático de balines=10x|multi ?tiro|igt mach|repetidor
    Culata | Madera=madera|nogal|haya · Sintética=sintetic|polimer · Regulable=regulable|ajustable
    Visor incluido ? | con visor|visor incluid|\+ ?visor|\bcombo
    Moderador integrado ? | moderador|silenciad|whisper
    Presión máxima #bar! | 200 · 250 · 300
    Autonomía (disparos por carga) # | 30 · 60 · 100 ~ (\d{2,3}) ?disparos por carga
    Para zurdos ? | zurd|ambidiestr`};
  DETAILS['Balines y munición de aire']={'*':N_CAL+String.raw`
    Munición | Balín=balin|perdig|diabolo|pellet · BB de acero=\bbbs?\b · Slug=\bslugs?\b · Bombona de CO₂=\bco2|bombona|capsula
    Punta | Plana (diana)=plana|wadcutter|match · Redonda (precisión)=redonda|domed|exact · Hueca (expansiva)=hueca|hollow|expans · Puntiaguda=puntiagud|pointed
    Material | Plomo=plomo|lead(?! ?free) · Sin plomo=sin plomo|lead ?free|\bzinc|estano · Acero=acero|steel
    Peso #g! | 0,4 · 0,55 · 0,8 · 1,2
    Unidades # | 200 · 250 · 500 · 1500 ~ (\d{2,4}) ?(?:uds|unidades|balines|bbs|bolas|perdigones|capsulas|bombonas)
    Marca | JSB=\bjsb · H&N=\bh ?(?:&|n|and) ?n\b|haendler · Gamo=\bgamo · RWS=\brws · Umarex=umarex · Crosman=crosman · Apolo=\bapolo · Otra=-`};
  DETAILS['Accesorios para balines']={'*':String.raw`
    Artículo | Visor=\bvisor · Montura=montura|anilla · Bomba de mano=bomba · Compresor=compresor · Botella=botella · Cargador=cargador · Diana o parabalas=\bdiana|parabalas|cazabalines · Funda o maletín=funda|maletin · Moderador=moderador|silenciador · Muelle o junta=muelle|junta|reten|torica · Limpieza=limpi|aceite|baqueta · Bípode o correa=bipode|correa
    Vale para &libre
    Presión máxima #bar! | 200 · 250 · 300
    Aumentos del visor | 4×=\b4 ?x ?\d\d · 3-9×=3-9 ?x · 4-12×=4-12 ?x · 6-24×=6-24 ?x · Otro=-
    Preparado para retroceso de muelle ? | retroceso|spring ?rated|magnum`};
