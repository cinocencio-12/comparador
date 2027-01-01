# Comparador · estado del proyecto

**Léeme primero.** Este documento resume qué es la app, qué hace, qué ha decidido Carlos y qué queda, para no tener que releer los chats. Se actualiza en cada publicación (qué cambió, decisiones nuevas, pendientes). El detalle técnico de cada función está en `CLAUDE.md`; el mapa del código, en `js/LEEME.md`; los filtros de cada categoría, en `docs/DETALLES.md`.

*Última puesta al día: 1 de enero de 2027 (mediodía).* Árbol completo de categorías en `docs/ARBOL.md`.

## Qué es
App personal (PWA) para guardar productos de tiendas online y comparar precio, portes, importación y descuentos antes de comprar. La usan Carlos y su familia, sobre todo en un móvil Android. Se publica en GitHub Pages desde este repositorio; los datos están en Firebase (`comparador12`) y en el propio aparato. Sin servidor ni IA obligatoria: la IA solo ayuda a leer webs.

## Qué hace hoy
| Parte | Lo principal |
|---|---|
| Guardar | Compartir desde Chrome, capturas, marcador, pegar carrito, a mano; el conector de Claude también crea y edita |
| Comparar | Una ficha por producto con todas sus tiendas; total con portes, IVA e importación; precio por unidad; ¿es el mismo producto? |
| Organizar | Sección → categoría → subcategoría → filtros propios; categorías propias aparte |
| Seguir precios | Historial, gráfica por tienda, tendencias, avisos, rebajas, precios a mano |
| Comprar | Listas, cestas por mes o sueltas (también compartidas), compras, «Mis cosas», recompra, regalos, Sueños imposibles |
| Tiendas | Ficha con portes, tablas por peso, agencias, promociones, directorio por temas |
| Accesorios | «Aplica a», vincular accesorios con réplicas o radios, familias y versiones |

## Categorías, detalles y filtros
- 115 categorías generales en `TAXONOMY` (`js/07-ajustes-categorias.js`), agrupadas en departamentos (`DEPTS`).
- **Cada categoría y subcategoría tiene sus detalles** (`js/44…`, `js/45…`, `js/45b…` motor y calzado, `js/45c…` hobbies, `js/45d…` coleccionismo, `js/45e…` libros, música, cine y joyería, `js/45f…` deporte, `js/45g…` bolsos, muebles, decoración, arte y regalos, `js/45h…` música, ciclismo y movilidad; cómo se escriben, en la cabecera del 44). Ejemplos: un arma, propulsión y blowback; un hierro, tipo, varilla, flex, mano y juego; una bola, capas, cubierta y compresión.
- De ese catálogo salen **los filtros, los campos del editor y lo que se pide al leer una web**. Para añadir un filtro basta una línea en el catálogo.
- El dato sale del nombre del producto; si está escrito en la ficha, manda la ficha. Lo deducido no se guarda.
- Filtros: dentro de un grupo se suma (Gas **o** CO₂); entre grupos se cruza (Gas **y** con blowback). Funcionan también en «Todo Airsoft» o «Todo Golf».
- Los detalles se guardan en `specs` con clave `x_<nombre>` («Flex» → `x_flex`). El conector los admite tal cual en `ficha`.
- Al tocar el catálogo: `python3 tests/run.py detalles_catalogo filtros_grupos detalles_editor` `datos_imprescindibles`, y `node tools/detalles_doc.js && python3 tools/arbol_doc.py`.

## Fichas incompletas
- Cada categoría tiene unos **datos imprescindibles** (`js/47-datos-imprescindibles.js`). Si falta alguno, el producto sale como «Ficha incompleta»: en su tarjeta, en su ficha y en Revisión › Fichas incompletas (pendientes y comprados).
- Dependen unos de otros: si es eléctrica, pide batería o pilas; si es de gas, qué gas; si es de muelle, no pregunta el blowback.
- Se rellenan tocando opciones, de una en una o seguidas, y se guardan en todas las tiendas del producto. Salidas: «Desconocido», «No aplica», «Ignorar esta ficha» (se puede deshacer) y «Leer la web y rellenar».
- Un dato que diga el nombre cuenta como puesto. Un dato leído de la web sustituye a «Desconocido».

## Decisiones de Carlos (no volver a preguntar)
- Todo en castellano y para «burros»: claro, con el paso siguiente a la vista.
- «Lo recojo yo en la tienda (sin portes)»: por artículo (Editar) o siempre en una tienda (ficha de la tienda › Recogida). js/51, 1 ene 2027.
- Ficha de la tienda: favorita, vendedores favoritos con contacto y notas, notas de portes, dirección con mapa. Se abre desde Inicio › Mis tiendas, Editar › «Ficha» junto a Tienda, y Explorar › Tiendas.
- Comparador entre modelos (js/52): «⚖️ Comparar modelos» en la ficha o en una categoría de Explorar; hasta 4, con todos los datos de la ficha, el ganador marcado y «Solo lo que cambia».
- Ficha de telescopio ampliada con los datos de la de Amaina (magnitud límite, resolución, obstrucción, alimentación, buscador, recubrimientos, trípode, incluye, garantía…); son también filtros.
- Revisar monedas: cada fila dice por qué sale y se confirma o corrige ahí (js/53); lo que ya está en euros no sale.
- Editor, «Envío»: botón «De la tienda» (copia los portes de la ficha de la tienda; js/49). Si la ficha ya los tiene, el campo vacío no se marca en rojo (1 ene 2027).
- Etiquetas y modelos («Aplica a») se corrigen en «Corregir lista» (editor) o Filtros y herramientas › «🏷️ Corregir etiquetas y modelos»: cambiar nombre, juntar, borrar varias y deshacer (js/50, 1 ene 2027). La fusión partía las etiquetas en letras: arreglado y recuperado.
- «Sin fotografías»: una foto vertical de tienda (2:3) ya cuenta como foto; solo es «captura» la muy alta (1 ene 2027).
- Lo que no dispara no es airsoft: las réplicas decorativas (Denix…) van a Armas históricas › Réplicas decorativas (1 ene 2027). Se mueve solo (`isDeco`, js/43b).
- Si algo es dudoso, preguntarle; no adivinar (Carlos, 31 dic 2026).
- Categorías: el árbol, completo aunque muchas ramas no se usen, y cada una con el mismo detalle fino que airsoft (dicho por Carlos el 31 dic 2026).
- Nunca quitar ni simplificar funciones por estética. Nada de código monolítico.
- Con las pruebas en verde se publica sin preguntar.
- La app debe funcionar sin IA. Sin servidor para vigilar precios con la app cerrada y sin servicios de pago.
- Lo leído de la web manda sobre lo copiado o supuesto. Los cupones no entran en el total: caducan.
- Mismo enlace en la misma tienda: lo nuevo sustituye a lo viejo sin preguntar.
- Lo descatalogado no pasa a Descartados: a menudo vuelve.
- Los precios se comprueban solo en los productos que él elige.
- Categorías propias separadas de las generales. Comida no, salvo la bodega y la de mascotas. Outlet es una etiqueta, no una categoría. Viaje, Mascotas y Bodega son departamentos propios.
- Bodega: interesa lo bueno y caro (lista de deseos), no lo de diario.
- Mascotas: primero el animal y, dentro, comida, higiene, salud, camas, paseo…
- Lo que exista fijo y portátil (cambiadores, tronas, cunas) se distingue con su propio dato.
- Ropa: la subcategoría dice qué prenda es; el modelo (sobretodo, bomber, cargo, campana…) y si abriga son filtros.
- «Conector comparador» y conector12s son independientes: no tocar uno para el otro.
- Repositorio público: ni claves, ni correos, ni datos reales.

## Pendiente
- Conector: desplegar solo en OVH (faltan los secretos del repositorio); hasta entonces se sube por FileZilla. La versión desplegada aún no tiene `mis_enlaces`.
- Probar en móvil de verdad: aviso con la app cerrada y reservas con dos cuentas de Google.
- Valorar una API gratuita de AliExpress, para que consulte la app y no Claude.
- Artículos «Sin leer» y sin categoría: no tienen filtros ni piden datos hasta que se lean o se clasifiquen.

## Cómo se trabaja
1. Leer este documento y, si hace falta, la parte de `CLAUDE.md` que toque.
2. `git pull --rebase` antes de subir: puede haber otra sesión editando.
3. Cada función con su prueba en `tests/run.py` (datos inventados). `python3 tests/run.py`, `python3 tools/bump.py`, commit y push.
4. Comprobar que la versión publicada ha cambiado y **actualizar este documento**.
5. Carlos va dictando categorías y filtros sueltos: se juntan en una tanda y salen en la versión siguiente, con el árbol al día (no una publicación por cada idea).

## Webs de referencia (menús, categorías, filtros y datos de cada ficha; elegidas por Carlos)
- Moto: motocard.com, autoserviciomotorista.com. Hobbies: 1001hobbies.es, super-hobby.es. Vino: lavinia.com (la principal), bodeboca.com, vinoseleccion.com. Monedas: topworldcoins.com. Coleccionismo: todocoleccion.net. Libros: casadellibro.com y fnac.es (también música, cine y cómic). Joyería, bolsos, arte, decoración, espiritualidad y regalos: etsy.com. Deporte y ciclismo: decathlon.es. Instrumentos y sonido: thomann.es.

## Últimos cambios
- **1 ene 2027 (mediodía):** cafeteras a fondo (superautomáticas, automáticas, espresso, cápsulas, italianas, goteo): bares, tipo de café (grano, molido, cápsulas, monodosis, descafeinado, soluble), sistema de cápsula, molinillo, leche, depósitos, bebidas… Máscaras LED: longitudes de onda, tipos de LED, protocolo, modos, FDA y otras certificaciones, y quién pagó el estudio. Todo sale en filtros, ficha, «Ficha incompleta» y «Comparar modelos». Ojo: desde el conector, los detalles van con clave `x_<nombre>`; con el nombre a secas la app no los enseña. Prueba `cafeteras_y_mascaras_led`.
- **31 dic 2026 (noche, 5.ª):** ninguna categoría ni departamento lleva ya «y» (decisión de Carlos: «Papelería» separada de «Oficina»): 89 categorías juntas pasan a 256 independientes (`js/43b-categorias-separadas.js`, `CAT_SPLIT`); heredan sus detalles y lo guardado con el nombre antiguo se mueve solo (`catSplitRecat`). Nuevos departamentos «Ciencias» (química, laboratorio, física…), «Manualidades» y «Armas» (caza, tiro deportivo, armas de fuego, blancas e históricas, con Airsoft y Balines dentro); Ciclismo va dentro de Deporte (`DEPT_UP`). Una categoría puede verse en dos departamentos (`DEPT_ALSO`: Caza y Tiro en Armas y Deporte; Armas históricas en Armas y Coleccionismo). La lista que se manda a Claude al leer solo lleva los nombres (antes, todas las subcategorías: costaba más en cada lectura).
- **31 dic 2026 (noche, 4.ª):** Domótica rehecha como departamento: primero la tecnología y luego el tipo de aparato, sin secciones de marcas, con «Compatible con» (Home Assistant, Alexa, Google, Apple Home, Tuya…). Departamento «Seguridad y videovigilancia» (sustituye a «Seguridad del hogar»), y categorías «Redes y wifi», «Componentes electrónicos» e «Instrumentos de medida». Referencias: domadoo.fr, smartify.pt, todoelectronica.com. Fichero nuevo `js/45k…`.
- **31 dic 2026 (noche, 3.ª):** «Aparatos de belleza» (máscaras LED, luz pulsada IPL, microcorrientes, radiofrecuencia…) en Belleza; «Masajeadores» en Salud (junta lo que estaba en «Masaje» y «Pistolas de masaje»); «Electroestimulación (Compex)» ampliada (deportivos, TENS, suelo pélvico, electrodos) con canales, programas y modelo. Fichero nuevo `js/45j…`.
- **31 dic 2026 (noche, 2.ª):** «Libros y revistas de modelismo» en Maquetas (menú de super-hobby). Datos: la Umarex Legends P08 existe en 4,5 mm (balines) y en 6 mm (airsoft); estaban mezcladas en una ficha y se han separado.
- **31 dic 2026 (noche):** «Cartas Pokémon», «Otros juegos de cartas (TCG)», «Cromos y trading cards», «Peluches» y «Squishies y antiestrés» como categorías propias; Funko por tamaño (Bitty 0,9", Pocket, Super 6", Jumbo 10", Mega 18") y formato (Rides, Town, Moments…); departamento «Balines y aire comprimido» (pistolas, carabinas, balines y accesorios), aparte del airsoft; «Lanzacohetes» y «Explosivos» en la lista general de Airsoft; Deporte con los 92 deportes de Decathlon leídos (nuevas «Escalada» y «Buceo, snorkel y apnea», pesca por modalidad, tiro al plato, teqball, roundnet…). Ficheros: 45d, 45f y nuevo `js/45i…`. super-hobby.es sigue pidiendo captcha en sus categorías.
- **31 dic 2026 (tarde, 11.ª):** departamentos «Instrumentos y sonido» (17 categorías, como Thomann), «Ciclismo» (8) y «Movilidad personal» (patinetes, monociclos, sillas de ruedas, carga del coche eléctrico, recambios), con «Certificado para circular (DGT)»: desde el 22 ene 2027 un VMP sin certificar no puede circular. «Terrarios y ecosistemas cerrados» y «Kokedamas» en Huerto; bonsái con estilo y tamaño. Las categorías de airsoft que Carlos ya usaba (Escopetas, Granadas, Vainas, Trazadores…) entran en la lista general. Recolocados sus artículos mal clasificados. Arreglo: al abrir, «Plantas y flores» ya no se pasaba sola a Plantones.
- **31 dic 2026 (datos):** rellenadas las 186 fichas incompletas de Carlos: 48 al dejar de pedir lo que no venía a cuento y 138 mirando las tiendas; lo que ninguna web decía quedó como «Desconocido» (73 datos; una lectura posterior los sustituye). Mal clasificados que él debe confirmar: parasol Celestron en Accesorios, cargador USB Baofeng y válvulas WE P08 en Cargadores, bonsái de 9 años en Macetas.
- **31 dic 2026 (tarde, 10.ª):** «Deporte» con 24 categorías según Decathlon (antes, tres) y «Salud» aparte; de Etsy, «Bolsos y carteras», «Obras de arte», «Muebles», «Decoración», «Espiritualidad y religión», «Baño, jabones y spa» y «Regalos» (por persona y ocasión), y más subcategorías en complementos, fiestas, manualidades, labores y mascotas.
- **31 dic 2026 (tarde, 9.ª):** «Libros, música y cine» (ficción, no ficción, infantil y juvenil, cómic y manga, texto e idiomas, música, instrumentos, películas y series) y «Joyería y relojes», con la ficha técnica de Casa del Libro, Fnac y Etsy.
- **31 dic 2026 (tarde, 8.ª):** departamento «Coleccionismo» (Numismática, Filatelia, Medallas e insignias, Efectos militares, Cromos y cartas, Antigüedades, Coleccionismo); «Funko Pop» y «Figuras de colección» como categorías de Hobbies; «Champagne y espumosos» aparte de Vinos; fichas de vino, casco y ropa de moto, moneda y maqueta con los mismos datos que enseñan las webs de referencia.
- **31 dic 2026 (tarde, 7.ª):** Motor separado en Coches, Motos (enduro, cross, trial, chopper, sport…), Equipación, Accesorios y Recambios de moto (como Motocard y Autoservicio del Motorista) y Quads y buggies; departamento «Modelismo y hobbies» con Slot (Scalextric), Maquetas, Pinturas y herramientas, Miniaturas y Trenes (como 1001hobbies y super-hobby); Calzado con zapato de salón, manoletinas y botas por caña y tipo; filtro «Modelo de réplica» en airsoft. Las fichas dejan de pedir lo que no viene a cuento (bolas a una válvula, peso a un cartucho, material a un llavero). Vinos y whisky con puntuaciones por crítico (Parker, Peñín, Tim Atkin, Suckling…), «Puntuación más alta» y «Bodega de referencia».
- **31 dic 2026 (tarde, 6.ª):** «Bodega» propia y de gama alta, para la lista de deseos (vinos, whisky, ron, ginebra, vodka, tequila y mezcal, brandy y coñac, licores, cerveza artesana y accesorios), con «Gama» según el precio; «Mascotas» como departamento por animal; tronas y cunas también portátiles.
- **31 dic 2026 (tarde, 5.ª):** en Bebés, «Cambiadores» (fijos y portátiles, con datos distintos) y «Bolsos de bebé».
- **31 dic 2026 (tarde, 4.ª):** «Cuidado masculino» como categoría propia (barba, afeitado, aftershave, cabello, depilación, facial, cuerpo) y perfumes por momento (día o noche), familia, estación y color del frasco. El color del frasco solo orienta: mandan la ficha y las notas de la fragancia.
- **31 dic 2026 (tarde, 3.ª):** «Maquillaje» como categoría propia, en el orden en que se aplica (prebase, base, corrector, polvos, colorete, sombras, eyeliner, pestañas, cejas, labios, bruma fijadora) y con dependencias: los polvos traslúcidos no piden tono.
- **31 dic 2026 (tarde, 2.ª):** departamento «Viaje» independiente (Maletas, Bolsas y mochilas, Accesorios, Guías y mapas); pantalones a fondo (corte, tiro, pinzas, estilo y dependencias de montaña/nieve); abrigos, cazadoras y trajes con su tipo (sobretodo en Abrigos, levita en Trajes).
- **31 dic 2026 (tarde):** fichas incompletas con datos imprescindibles por categoría; fotografía (montura, AF, sensor), aeromodelismo, astronomía (tubo, montura) y trazadores con detalles propios; árbol de categorías.
- **31 dic 2026:** detalles propios en todas las categorías, filtros por grupos con recuento, editor que cambia con la categoría y este documento.
- **30 dic 2026:** Astronomía con categorías propias, «Borrar» a la vista, cestas por tienda.
- **29 dic 2026:** cestas (también compartidas), agencias y promociones, categorías generales y propias, aduana por país.
- **24 dic 2026:** pegar carrito, gráfica comparativa, Mi ficha.
