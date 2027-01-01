// Comparador · 45j-detalles-aparatos-belleza-y-masaje.js
// Detalles propios de aparatos de belleza (máscaras LED, luz pulsada, microcorrientes…), masajeadores y electroestimulación.
// Solo datos; se carga después del 45i y antes del 46 (formato en la cabecera de 44-detalles-aficiones.js).
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).
  // Datos que comparan las fichas de Ulike, CurrentBody, PcComponentes y Compex (vistos el 31 dic 2026).

  // ==================== APARATOS DE BELLEZA ====================
  const Z_BASE=String.raw`
    Zona + | Cara=\bcara\b|facial|rostro · Cuello y escote=cuello|escote · Ojos=\bojos|contorno · Labios=labio · Cuerpo=cuerpo|corporal · Cuero cabelludo=capilar|cabello|cuero cabelludo · Manos=\bmanos?\b
    Sin cable ? | sin cable|inalambric|recargable|wireless
    Marcado médico (CE sanitario / FDA) ? | \bfda\b|producto sanitario|clase ii`;
  DETAILS['Aparatos de belleza']={'*':String.raw`
    Tecnología + | LED (luz roja, azul…)=\bled\b|luz roja|fototerapia|red light · Luz pulsada (IPL)=\bipl\b|luz pulsada · Microcorrientes=microcorriente|microcurrent|nuface|foreo bear · Radiofrecuencia=radiofrecuencia|\brf\b · EMS=\bems\b · Ultrasonidos=ultrason|espatula · Sónica=sonic[oa]?\b|foreo luna · Vapor=vapor · Frío=\bfrio|\bcryo|crio · Cavitación=cavitacion · Láser=laser`+Z_BASE,
    'Máscaras y paneles LED;Cascos y peines capilares (LED)':String.raw`
    Formato | Máscara flexible (silicona)=silicona|flexible · Máscara rígida=rigid · Panel=\bpanel · Casco o gorra=casco|gorra · Peine=peine · Lápiz o puntual=lapiz|puntual · Máscara=-
    Luz + | Roja (≈630 nm)=roja|\bred\b|6[23]\d ?nm · Infrarroja (≈830 nm)=infrarroj|\bnir\b|8[0-5]\d ?nm · Azul (≈415 nm)=\bazul|\bblue\b|4[1-6]\d ?nm · Ámbar (≈590 nm)=ambar|amarill|59\d ?nm · Verde=\bverde · Infrarrojo profundo (1072 nm)=107\d ?nm
    Para | Arrugas=arruga|antiedad|anti-?aging · Acné=acne · Manchas=mancha · Caída del pelo=capilar|caida|cabello
    Número de LED # | 100 · 150 · 250 ~ (\d{2,4}) ?leds?\b
    Irradiancia #mW/cm² | 20 · 30 · 40 · 60 ~ (\d{1,3}) ?mw
    Irradiancia medida por terceros #mW/cm² | 20 · 30 · 40 · 60
    Longitudes de onda + | 415 nm (azul)=41\d ?nm · 532 nm (verde)=53\d ?nm · 590 nm (amarillo)=59\d ?nm · 633 nm (rojo)=63\d ?nm · 660 nm (rojo)=66\d ?nm · 830 nm (infrarrojo cercano)=83\d ?nm · 850 nm (infrarrojo cercano)=85\d ?nm · 1072 nm (infrarrojo profundo)=107\d ?nm
    Tipos de LED &libre
    Protocolo de tratamiento &libre
    Modos predefinidos # | 1 · 4 · 7 ~ (\d{1,2}) ?modos
    Qué modos trae &libre
    App ? | \bapp\b|mydose
    Aprobación FDA ? | \bfda\b
    FDA: número y para qué &libre
    Otras certificaciones + | Marcado CE=marcado ce · UKCA=\bukca\b · IEC 62471 (seguridad ocular)=62471 · IEC 60601 (equipo médico)=60601 · Veritace (control de la propia marca)=veritace
    Estudio clínico | Independiente con placebo=- · Pagado por la marca=- · Solo datos internos=- · Ninguno de este modelo=-
    Minutos por sesión # | 3 · 10 · 15 ~ (\d{1,2}) ?min
    Protección para los ojos ? | proteccion ocular|protector(?:es)? (?:de|para los) ojos|gafas`+Z_BASE,
    'Luz pulsada (IPL)':String.raw`
    Disparos # | 300000 · 500000 · 900000 ~ (\d{6,7}) ?(?:disparos|destellos|flashes|pulsos)
    Disparos ilimitados ? | ilimitad
    Niveles de intensidad # | 3 · 5 · 9 ~ (\d{1,2}) ?niveles
    Energía máxima #J/cm² | 5 · 8 · 20 ~ (\d{1,2}(?:[.,]\d)?) ?j(?:/cm|\b)
    Sensor de tono de piel ? | sensor|smart ?skin|automatic
    Refrigeración ? | refriger|\bfrio|\bice\b|sapphire|zafiro
    Zonas + | Cara=\bcara\b|facial · Axilas e ingles=axila|ingle|bikini · Piernas y cuerpo=pierna|cuerpo
    Para | Mujer=mujer · Hombre=hombre · Unisex=unisex
    Con cable ? | con cable`};

  // ==================== MASAJEADORES ====================
  DETAILS['Masajeadores']={'*':String.raw`
    Aparato | Pistola=pistola|theragun|hypervolt|massage gun · Cojín=cojin · Manta o respaldo=manta|respaldo|asiento · Collar cervical=cervical|collar|cuello · Botas de presoterapia=presoterapia|botas · Sillón=sillon · De pies=\bpies\b|\bfoot · De ojos=\bojos\b · De cabeza=cabeza|cuero cabelludo · Anticelulítico=celuli · De mano=\bde mano
    Tipo de masaje + | Percusión=percusion|pistola · Shiatsu=shiatsu · Vibración=vibra · Compresión de aire=compresion|presoterapia|\baire · Impulsos (TENS/EMS)=\btens\b|\bems\b|impulsos · Rodillos=rodillo · Hidromasaje=hidromasaje|burbujas
    Zona + | Cuello y hombros=cuello|cervical|hombro · Espalda=espalda|lumbar · Pies=\bpies\b · Piernas=pierna|gemelo · Ojos=\bojos\b · Cabeza=cabeza · Todo el cuerpo=todo el cuerpo|corporal
    Calor ? | calor|termic|calefac|infrarroj
    Sin cable ? | sin cable|inalambric|recargable|bateria
    Autonomía #h | 2 · 4 · 8 ~ (\d{1,2}) ?h(?:oras)?\b
    App ? | \bapp\b|bluetooth`,
    'Pistolas de masaje':String.raw`
    Amplitud #mm | 8 · 10 · 12 · 16 ~ (\d{1,2}) ?mm
    Fuerza de parada #kg! | 10 · 18 · 27
    Velocidad máxima #rpm | 2400 · 2800 · 3200 ~ (\d{4}) ?(?:rpm|ppm)
    Velocidades # | 3 · 5 · 20 ~ (\d{1,2}) ?(?:velocidades|niveles)
    Cabezales # | 4 · 6 · 8 ~ (\d{1,2}) ?cabezales
    Ruido #dB! | 45 · 55 · 65
    Peso #g! | 500 · 800 · 1100
    Tamaño mini ? | \bmini\b|compact`,
    'Botas de presoterapia':String.raw`
    Cámaras # | 4 · 6 · 8 ~ (\d) ?camaras
    Presión máxima #mmHg | 100 · 150 · 200 ~ (\d{2,3}) ?mm ?hg
    Talla | S/M=\bs/?m?\b · L=\bl\b · XL=\bxl\b
    También brazos o cintura ? | brazo|cintura|abdomen`,
    'Sillones de masaje':String.raw`
    Mecanismo | 2D=\b2d · 3D=\b3d · 4D=\b4d · Vibración=vibra
    Gravedad cero ? | gravedad cero|zero gravity
    Altura máxima del usuario #cm! | 180 · 190 · 200`};

  // ==================== ELECTROESTIMULACIÓN ====================
  DETAILS['Electroestimulación (Compex)']={'*':String.raw`
    Artículo | Aparato=\bsp ?\d|fit ?\d|edge|electroestimulador|\btens\b · Electrodos=electrodo · Cables=cable|pinza · Batería o cargador=bateria|cargador · Gel=\bgel · Cinturón o parche=cinturon|\bparche|abdominal · Funda=funda
    Corriente + | EMS (músculo)=\bems\b|electroestimulador|\bcompex sp|\bcompex fit · TENS (dolor)=\btens\b|dolor
    Uso | Deporte y fuerza=deporte|deportiv|fuerza|\bsp ?\d|\bwod · Fitness=\bfit ?\d|fitness · Dolor y rehabilitación=dolor|rehab|\btens\b · Suelo pélvico=pelvic · Abdominales=abdominal
    Modelo Compex | SP 2.0=\bsp ?2 · SP 4.0=\bsp ?4 · SP 6.0=\bsp ?6 · SP 8.0=\bsp ?8 · Fit 1.0=\bfit ?1 · Fit 3.0=\bfit ?3 · Fit 5.0=\bfit ?5 · Edge=\bedge\b · Otro=-
    Inalámbrico ? | wireless|inalambric
    Canales # | 2 · 4 ~ (\d) ?canales
    Programas # | 10 · 20 · 30 · 40 ~ (\d+) ?programas
    Tecnología Mi (adapta el impulso) ? | \bmi-?(?:scan|tens|range|autorange|action|sensor)|muscle intelligence
    Intensidad máxima #mA! | 60 · 100 · 120
    Marca | Compex=compex · Beurer=beurer · Tesmed=tesmed · Bluetens=bluetens · Globus=globus · Otra=-`,
    'Electrodos':String.raw`
    Conexión del electrodo | Snap (broche)=snap|broche · Cable de 2 mm=pin|2 ?mm
    Tamaño del electrodo | 5×5 cm=5 ?x ?5 · 5×10 cm=5 ?x ?10 · Otro=-
    Unidades # | 2 · 4 · 8 ~ (\d{1,2}) ?(?:uds|unidades|electrodos)`};
