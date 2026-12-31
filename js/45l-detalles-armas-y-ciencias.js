// Comparador · 45l-detalles-armas-y-ciencias.js
// Detalles propios de armas (de fuego, munición real, blancas) y de ciencias (física, biología, geología, meteorología, experimentos).
// Solo datos; se carga después del 45k y antes del 46 (formato en la cabecera de 44-detalles-aficiones.js).
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).
  const W_CAL=String.raw`
    Calibre real | 12=calibre 12|\b12/7\d · 20=calibre 20|\b20/7\d · .410=\.410 · .22 LR=\.22 ?lr|22 long rifle · .223 / 5,56=\.223|5[.,]56 · .243 Win=\.243 · .270 Win=\.270 · 7 mm Rem Mag=7 ?mm rem · .308 Win=\.308|7[.,]62x51 · .30-06=30-06 · .300 Win Mag=\.300 · 9 mm Parabellum=9 ?mm|9x19 · .38 / .357=\.38\b|\.357 · .45 ACP=\.45 · Otro=-`;
  DETAILS['Armas de fuego']={'*':W_CAL+String.raw`
    Uso | Caza=\bcaza · Tiro deportivo=tiro|competicion|match · Colección=coleccion
    Sistema de armas | Cerrojo=cerrojo|bolt · Semiautomática=semiauto · Paralela=paralela|yuxtapuesta · Superpuesta=superpuesta · Corredera (pump)=corredera|\bpump · Palanca=palanca|lever · Rececho monotiro=monotiro · Revólver=revolver
    Longitud del cañón #cm! | 12 · 51 · 61 · 71
    Peso #kg! | 1 · 2,5 · 3,2 · 4
    Culata | Madera=madera|nogal · Sintética=sintetic|polimer · Chasis=chasis
    Capacidad # | 1 · 2 · 5 · 10 · 15 ~ (\d{1,2}) ?(?:disparos|tiros|cartuchos)
    Para zurdos ? | zurd
    Categoría de la guía &libre
    Estado | Nueva=nuev · Segunda mano=segunda mano|usad`};
  DETAILS['Munición real']={'*':W_CAL+String.raw`
    Tipo de munición | Perdigón=perdigon · Posta o bala de escopeta=\bposta|slug|bala de escopeta · Punta blanda=punta blanda|soft point · Punta hueca=hueca|hollow · Blindada (FMJ)=blindada|\bfmj · Monolítica sin plomo=monolit|sin plomo|cobre · Fogueo=fogueo|salva
    Gramos de plomo #g! | 24 · 28 · 32 · 36
    Número de perdigón # | 5 · 7 · 8 · 9 ~ (?:perdigon|n[.º°o]*) ?(\d{1,2}(?:[.,]5)?)
    Peso de la bala #gr | 40 · 55 · 124 · 150 · 180 ~ (\d{2,3}) ?(?:gr\b|grains)
    Unidades # | 20 · 25 · 50 · 250 · 500 ~ (\d{2,4}) ?(?:uds|unidades|cartuchos|balas)`};
  DETAILS['Armas blancas']={'*':String.raw`
    Tipo | Cuchillo fijo=cuchillo · Navaja=navaja · Machete=machete · Hacha=hacha|tomahawk · Katana=katana · Espada=espada|sable · Bayoneta=bayoneta · Afilador=afilador
    Longitud de la hoja #cm! | 7 · 11 · 15 · 30 · 70
    Acero | 420=\b420 · 440C=440 · 14C28N=14c28n · N690=n690 · D2=\bd2\b · S30V / S35VN=s3[05]v · VG-10=vg-?10 · Carbono=carbon|1095|1075 · Otro=-
    Cierre | Hoja fija=fij|full tang · Liner lock=liner · Frame lock=frame · Virolas=virola · Back lock=back ?lock · Otro=-
    Mango | Madera=madera · G10=g-?10 · Micarta=micarta · Asta=\basta|ciervo · Polímero=polimer|nylon · Metal=metal|titani
    Afilada ? | afilad
    Funda incluida ? | funda|vaina`};
  const C_NIV=String.raw`
    Nivel | Infantil=infantil|ninos|\+ ?[4-9]\b · Escolar=escolar|didactic|instituto · Universitario=universi · Profesional=profesional
    Edad desde #años | 5 · 8 · 10 · 14 ~ (?:\+ ?|desde |a partir de )(\d{1,2}) ?a[nñ]os`;
  DETAILS['Física']={'*':C_NIV+String.raw`
    Tema | Mecánica=mecanic|pendulo|newton|giroscop · Electricidad=electric|circuito · Magnetismo=magnet|iman · Óptica=optic|lente|prisma|laser · Calor=termic|stirling|calor · Ondas y sonido=onda|sonido|diapason · Otro=-`};
  DETAILS['Biología']={'*':C_NIV+String.raw`
    Artículo | Modelo anatómico=modelo|esqueleto|torso|craneo · Preparaciones=preparacion|portaobjeto · Placas Petri=petri · Kit de disección=diseccion · Insectos=insecto|entomolog · Botánica=botanic|herbario|prensa
    Escala | Tamaño real=real · Reducido=mini|reducid · Ampliado=ampliad`};
  DETAILS['Geología']={'*':String.raw`
    Artículo | Mineral=mineral|cuarzo|amatista|pirita|geoda · Fósil=fosil|ammonit|trilobit · Meteorito=meteorit · Herramienta=martillo|cincel|herramienta · Expositor o caja=caja|expositor|peana · Lupa=\blupa
    Procedencia &libre
    Tamaño #cm! | 3 · 6 · 10 · 20
    Con certificado ? | certificad`};
  DETAILS['Meteorología']={'*':String.raw`
    Aparato | Estación completa=estacion · Barómetro=barometro · Pluviómetro=pluviometro · Anemómetro=anemometro · Termohigrómetro=termohigro|higrometro · Detector de rayos=rayos
    Mide + | Temperatura=temperatura|termo · Humedad=humedad|higro · Presión=presion|barometr · Lluvia=lluvia|pluvio · Viento=viento|anemo · Radiación solar / UV=\buv\b|solar · Rayos=rayos
    Conexión | Wifi=wi-?fi · Radio 868 MHz=868 · Sin conexión=analogic · LoRaWAN=lorawan
    Se integra con Home Assistant ? | home ?assistant|ecowitt|local
    Alimentación | Solar=solar · Pilas=\bpilas · Red=\bred\b|adaptador`};
  DETAILS['Experimentos']={'*':C_NIV+String.raw`
    Tema | Química=quimic · Electrónica=electronic|circuito · Robótica=robot · Energía=energia|solar|eolic · Cristales=cristal · Volcanes y Tierra=volcan|tierra · Biología=biolog|adn · Varios=-
    Experimentos # | 10 · 50 · 100 · 200 ~ (\d{2,3}) ?experimentos
    Pilas necesarias ? | \bpilas`};
