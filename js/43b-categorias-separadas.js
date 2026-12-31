// Comparador · 43b-categorias-separadas.js
// Categorías que antes iban juntas con «y» («Papelería y oficina») y ahora son independientes. Pedido por Carlos el 31 dic 2026.
// CAT_SPLIT dice de cuál sale cada una: hereda sus detalles, sus datos imprescindibles, su icono y sus palabras de búsqueda,
// y lo guardado con el nombre antiguo pasa solo a la que le toca (catSplitRecat). Las listas de subcategorías están en 07.
// Se carga como script normal: comparte el ámbito global con el resto (ver js/LEEME.md).
  const CAT_SPLIT={
    'Bolsos y carteras':['Bolsos','Mochilas','Carteras'],
    'Joyería y bisutería':['Joyería','Bisutería','Piercings'],
    'Baño, jabones y spa':['Baño','Jabones','Spa','Higiene'],
    'Cosmética y cremas':['Cremas','Cosmética','Protección solar'],
    'Gas y baterías':['Gas','Baterías'],
    'Redes y wifi':['Redes'],
    'Espiritualidad y religión':['Religión','Espiritualidad'],
    'Plantas y flores':['Plantas','Flores'],
    'Terrarios y ecosistemas cerrados':['Terrarios cerrados'],
    'Bodas y celebraciones':['Bodas','Comuniones','Bautizos','Aniversarios'],
    'Libros infantiles y juveniles':['Libros infantiles','Libros juveniles'],
    'Cómic y manga':['Cómic','Manga'],
    'Libros de texto, idiomas y formación':['Libros de texto','Libros de idiomas','Oposiciones'],
    'Música (CD y vinilo)':['Vinilos de música','CD de música','Tocadiscos'],
    'Guitarras y bajos':['Guitarras','Bajos','Ukeleles','Banjos'],
    'Baterías y percusión':['Baterías musicales','Percusión'],
    'Teclados y pianos':['Pianos','Teclados musicales','Sintetizadores','Órganos','Acordeones'],
    'Instrumentos de arco y tradicionales':['Instrumentos de arco','Instrumentos tradicionales'],
    'Amplificadores y efectos':['Amplificadores','Pedales de efectos'],
    'Estudio y grabación':['Estudio de grabación'],
    'Iluminación y escenario':['Iluminación de escenario','Escenarios'],
    'Vídeo y podcast':['Podcast','Producción de vídeo'],
    'Partituras y métodos':['Partituras','Métodos de música','Atriles'],
    'Fundas, estuches y racks':['Fundas de instrumentos','Racks'],
    'Cables y conectores de audio':['Cables de audio','Conectores de audio'],
    'Películas y series':['Películas','Series','Merchandising de cine'],
    'Labores y costura':['Labores','Costura'],
    'Fiestas y disfraces':['Fiestas','Disfraces'],
    'Squishies y antiestrés':['Squishies','Antiestrés','Slime'],
    'Medallas e insignias':['Medallas','Insignias'],
    'Efectos militares':['Efectos militares','Armas históricas'],
    'Cromos y trading cards':['Cromos','Trading cards'],
    'Modelismo y radiocontrol':['Aeromodelismo','Drones','Coches RC','Barcos RC','Radiocontrol'],
    'Pinturas y herramientas de modelismo':['Pinturas de modelismo','Herramientas de modelismo'],
    'Trenes y maquetas ferroviarias':['Trenes a escala'],
    'Papelería y oficina':['Papelería','Material escolar','Oficina'],
    'Móviles y tablets':['Móviles','Tablets'],
    'Imagen y sonido':['Televisión','Proyectores','Sonido'],
    'Prismáticos y monoculares':['Prismáticos','Monoculares','Visión nocturna','Telémetros'],
    'Espectrografía y fotometría':['Espectrografía','Fotometría'],
    'Regalos y libros de astronomía':['Regalos de astronomía','Libros de astronomía'],
    'Domótica Matter y Thread':['Domótica Matter','Domótica Thread'],
    'Domótica Bluetooth, RF y EnOcean':['Domótica Bluetooth','Domótica RF (433/868 MHz)','Domótica EnOcean'],
    'Domótica cableada (KNX, DALI, Modbus…)':['Domótica KNX','Domótica DALI','Domótica Modbus','Domótica BACnet'],
    'Centralitas y servidores domóticos':['Centralitas domóticas','Servidores domóticos'],
    'Altavoces y pantallas inteligentes':['Altavoces inteligentes','Pantallas inteligentes'],
    'Química y laboratorio':['Química','Laboratorio'],
    'Náutica y kayak':['Kayak','Náutica'],
    'Pegatinas y vinilos':['Pegatinas','Vinilos decorativos','Imanes'],
    'Detección de incendios y gas':['Detección de incendios','Detección de gas'],
    'Videoporteros y timbres':['Videoporteros','Timbres'],
    'Cerraduras y control de acceso':['Cerraduras','Control de acceso','Mandos de garaje'],
    'Herramientas y bricolaje':['Herramientas manuales','Herramientas eléctricas','Brocas','Medición','Soldadura','Taller'],
    'Pinturas y adhesivos':['Pinturas','Adhesivos'],
    'Champagne y espumosos':['Champagne','Cava','Espumosos'],
    'Tequila y mezcal':['Tequila','Mezcal'],
    'Brandy, coñac y armañac':['Brandy','Coñac','Armañac','Aguardientes'],
    'Licores, vermut y aperitivos':['Vermut','Licores','Aperitivos'],
    'Jardín y terraza':['Jardín','Terraza','Barbacoas','Piscinas'],
    'Peces y acuarios':['Acuariofilia'],
    'Roedores, conejos y hurones':['Roedores','Conejos','Hurones'],
    'Reptiles y exóticas':['Reptiles','Exóticas'],
    'Caballos y granja':['Caballos','Granja'],
    'Salud y bienestar':['Aparatos de salud','Higiene dental','Ortopedia','Botiquín','Gafas graduadas','Descanso'],
    'Bolsas y mochilas de viaje':['Bolsas de viaje','Mochilas de viaje'],
    'Guías y mapas':['Guías de viaje','Mapas'],
    'Quads y buggies':['Quads','Buggies'],
    'Monociclos, hoverboards y otros':['Monociclos eléctricos','Hoverboards','Segways','Skates eléctricos'],
    'Sillas de ruedas y scooters de movilidad':['Sillas de ruedas','Scooters de movilidad','Andadores'],
    'Recambios y accesorios de movilidad':['Recambios de movilidad','Accesorios de movilidad'],
    'Running y atletismo':['Running','Atletismo','Marcha nórdica'],
    'Fitness, cardio y musculación':['Musculación','Cardio','Fitness'],
    'Yoga, pilates y gimnasia':['Yoga','Pilates','Gimnasia'],
    'Pádel, tenis y raqueta':['Pádel','Tenis','Bádminton','Tenis de mesa','Pickleball','Squash','Pelota vasca','Beach tennis'],
    'Esquí y nieve':['Esquí','Snowboard','Nieve'],
    'Natación y piscina':['Natación','Juegos de piscina'],
    'Surf y deportes de agua':['Surf','Bodyboard','Paddle surf','Kitesurf','Windsurf','Wing foil','Esquí acuático','Playa'],
    'Buceo, snorkel y apnea':['Buceo','Snorkel','Apnea','Pesca submarina'],
    'Boxeo y artes marciales':['Boxeo','Kickboxing','MMA','Judo','Kárate','Taekwondo','Jiu jitsu','Aikido','Esgrima','Defensa personal'],
    'Patinaje, skate y scooter':['Patinaje','Skate','Scooter'],
    'Balines y munición de aire':['Balines'],
    'Tiro, dardos y juegos de precisión':['Tiro deportivo','Tiro al plato','Tiro con arco','Dardos','Billar','Bolos','Cometas'],
    'Ropa y calzado deportivo':['Ropa deportiva','Calzado deportivo','Bolsas de deporte'],
    'Recuperación y sujeciones':['Recuperación muscular','Sujeciones'],
    'Baile y danza':['Baile','Danza'],
    'Ruedas y cubiertas':['Ruedas de bici','Cubiertas de bici'],
    'Ropa y calzado de ciclismo':['Ropa de ciclismo','Calzado de ciclismo','Cascos de ciclismo'],
    'Montaña y senderismo':['Senderismo','Montaña','Alpinismo','Barranquismo','Supervivencia'],
    'Camping y acampada':['Camping','Caravanas']};
  const CAT_FROM={};Object.entries(CAT_SPLIT).forEach(([o,l])=>l.forEach(n=>CAT_FROM[n]=o));
  // Índice de detalles (o de imprescindibles): cada categoría nueva copia lo de la antigua que le toca. Con «epo», lo propio de la
  // subcategoría que ahora es categoría (Pádel, Yoga…) pasa a ser su base.
  function catInherit(IDX,epo){const lab=l=>norm(clean(l).replace(/\s*[|+?#&].*$/,''));
    Object.entries(CAT_FROM).forEach(([n,o])=>{const d=IDX.get(norm(o));if(!d||n===o||IDX.has(norm(n)))return;const mine=(TAXONOMY[n]||[]).map(norm),subs=new Map([...d.subs].filter(([s])=>mine.includes(s)));let base=d.base;
      if(epo){const e=d.subs.get(norm(n))||(subs.size===1&&mine.length<9?[...subs.values()][0]:'');if(e){const have=new Set(e.split('\n').map(lab).filter(Boolean));base=e+'\n'+d.base.split('\n').filter(l=>!have.has(lab(l))).join('\n');}}
      else{const e=d.subs.get(norm(n));if(e)subs.set('',e);}// imprescindibles: los de «Pádel» se piden si aún no se ha dicho qué es (pala, pelotas…)
      IDX.set(norm(n),{base,subs});});}
  // Categoría nueva para algo guardado con la antigua: 1) la subcategoría; 2) lo que diga el nombre; 3) la primera de la lista.
  function catNewFor(o,sub,txt){const l=CAT_SPLIT[o];if(!l)return null;const has=(c,s)=>(TAXONOMY[c]||[]).find(x=>norm(x)===norm(s)),t=xTxt(txt);
    const word=l.find(c=>norm(c).split(' ').some(w=>w.length>4&&t.includes(w.replace(/(es|s)$/,''))));
    for(const s of [clean(sub),xSubOf(o,'',t)].filter(Boolean)){const hit=l.filter(c=>has(c,s)||norm(c)===norm(s));if(hit.length){const c=hit.find(c=>norm(c)===norm(s))||(hit.includes(word)?word:hit[0]);return {c,s:has(c,s)||''};}}
    return {c:word||l[0],s:''};}
  // Lo que no dispara no es airsoft (Carlos, 1 ene 2027): una Denix o una réplica decorativa guardada como arma de airsoft pasa a Armas históricas.
  const DECO_FROM=['Pistolas','Réplicas','Rifles','Fusiles de asalto','Subfusiles','Ametralladoras','Rifles de francotirador'];
  const isDeco=i=>DECO_FROM.includes(clean(i.category))&&(/decorativ|no dispara/.test(norm(i.sub))||/\bdenix\b|replica decorativa/.test(norm([i.brand,i.product].join(' '))));
  async function catSplitRecat(){let n=0;for(const i of items.filter(i=>!i._owner&&isDeco(i))){i.category='Armas históricas';i.sub='Réplicas decorativas';await put('items',i);n++;}
    for(const i of items.filter(i=>!i._owner&&CAT_SPLIT[clean(i.category)]&&!TAXONOMY[clean(i.category)])){
      const r=catNewFor(clean(i.category),i.sub,[i.product,i.variant].join(' '));i.category=r.c;i.sub=r.s||(norm(i.sub)===norm(r.c)?'':clean(i.sub));await put('items',i);n++;}return n;}
