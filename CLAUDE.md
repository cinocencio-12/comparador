
## Publicar
- El código está por partes en `css/` y `js/` (mapa en `js/LEEME.md`); nada de volver a un archivo único (Carlos no quiere código monolítico).
- Antes de publicar: `python3 tests/run.py` en verde y `python3 tools/bump.py` (sube `APP_V`, `version.json` y los `?v=` a la vez, para que el móvil se recargue con lo nuevo).
- Cada arreglo o función nueva lleva su prueba en `tests/run.py`, con datos de prueba (`tests/datos.json`), nunca datos reales.

## Comparador 2.0
- El brief aprobado por Carlos está en `docs/Comparador_2_0_Brief_Integral.pdf`: leerlo antes de tocar la interfaz.

## Inspiración visual siguiente
- `docs/inspiracion/propuesta-oscura.png` y `propuesta-clara.png`: categorías con foto, cabecera tipo banner, listas con portada e iconos, ficha con pestañas Comparativa/Histórico/Detalles.

## Pendiente de revisar (pedido por Carlos, aún no hecho)
1. Conservación de datos: la lista y las fotos viven en IndexedDB del móvil (y en Firestore si hay sesión). Antes de cualquier cambio de modelo de datos o rediseño grande: copia de seguridad comprobada y migración sin pérdida.
2. Clave de API de Anthropic: se guarda en localStorage del dispositivo y, si Carlos lo deja marcado, en su cuenta (`users/{uid}/private/keys`, solo el dueño); se envía directamente a api.anthropic.com. Revisar riesgos antes de ampliar el uso compartido. Nunca poner claves reales en documentación, capturas ni en el repositorio.

## Decisiones (16 nov 2026)
- No se monta servidor para comprobar precios con la app cerrada: vale el funcionamiento actual (comprobación al abrir).
- Reglas de Firestore publicadas el 16 nov 2026 (acceso a productos y listas compartidas comprobado por Carlos).
- Pruebas funcionales pendientes: reservas con dos cuentas, notificaciones en el móvil, editar precio realmente pagado y «Comprar otra vez».
- Siguiente fase: transformación visual con los recursos gráficos que facilite Carlos. Prioridad: diseño y experiencia, claro y oscuro. Nunca quitar ni simplificar funciones para adaptar la estética.

## Vincular y fusionar (16 nov 2026)
- Vincular (antes «Unir») = mismo artículo en tiendas distintas: una ficha, se comparan precio, descuentos, portes e importación y se vigila cada tienda.
- Fusionar = mismo artículo dos veces en la misma tienda: se juntan historial, fotos y datos; la otra oferta pasa a Descartados con `mergedInto` (no se borra).
- «Son distintos» guarda la pareja en localStorage `notSame` y no se vuelve a proponer.
- Fotos: si la tienda no deja copiar una foto, se pide a wsrv.nl (servicio público de imágenes) y se guarda la copia en el móvil; al abrir, se copian poco a poco (40 por sesión) las que aún eran enlaces. Solo viajan direcciones de fotos de producto.
- Atrás de Android: una entrada de historial por nivel, creada en cada toque (Android salta las creadas sin toque).
- Categorías distintas en un artículo vinculado: se avisa en la ficha y en Revisión y Carlos elige; no se cambia sola. Al elegir, cambian todas sus ofertas no descartadas (también compradas y alternativas; antes solo las pendientes y el aviso no se iba). Prueba `categoria_todas`.
- Munición: subcategoría = calibre; bio, trazadora, color y peso son atributos combinables (chips de filtro), sacados de specs o del nombre.
- Precio por unidad: campo «Unidades por pack» (units) o deducido del nombre; €/ud o €/1000 si ≥500 uds. Filtros combinables en todas las categorías: color, material, talla, específicos (golf: tees material/altura, bolas capas/nuevas-recuperadas; munición) y las etiquetas del usuario (#etiqueta).
- Consejos: «¿buen momento?» con historial de 90 días (mínimo / por debajo de la media / caro ahora); cesta óptima por tienda para llegar al envío gratis (módulo de Inicio y ficha).
- Compatibilidades («Aplica a»): una entrada sirve si todas sus palabras están en el artículo y el calibre coincide (Rhino 6 mm ≠ 4,5 mm). Ficha: «Sirve para» y «Accesorios compatibles».
- Compartir algo que ya tenías: abre su ficha para vincular o fusionar.
- Revisión: el globo cuenta solo lo nuevo desde la última visita (+🥚 si pasa de 99). Gasto de Claude y espacio de fotos en Ajustes (aproximado).

## IVA y datos de tienda (17 nov 2026)
- «IVA no incluido» (`vatExcl`): en tienda de la UE se suma el IVA de destino (el de Ajustes, 21 % España), porque desde 2021 (ventanilla única OSS) la tienda de la UE cobra el IVA del país del comprador. Fuera de la UE no se suma (ya va en la importación). Claude lo detecta al leer («sin IVA», «+IVA», «excl. VAT», «HT»…).
- Ficha: botones separados «Comprobar precio» y «Comprobar stock» (este solo toca la disponibilidad).
- Editor: «Rellenar con lo de esta tienda» copia portes, envío gratis, cupón, moneda, UE e IVA del artículo más reciente de la misma tienda que lo tenga; solo lo vacío y quedan como supuestos.
- Ficha técnica con listas fijas (SPECS: 4.º elemento = opciones, 5.º = varias a la vez): sistema, gas compatible (varias), batería (tipo, voltaje, mAh, C, conector, formato, incluida), pilas (tipo y número), cargador incluido, culata, raíles y tipo de raíl (varias), calibre, hop-up, modo de disparo, cargador. Un valor antiguo fuera de la lista se conserva como opción más. FPS, m/s y julios admiten rangos («120–250 fps»).
- «Esta tienda no me lo envía» (`noShip`, en Editar): es de la tienda (basta un artículo marcado; desmarcar lo quita de todos). Sus ofertas salen al final con chip «No envía» y no cuentan para mejor precio, totales, consejos ni avisos.
- Editar a la vez: en modo seleccionar (también en Revisión) botón «Editar N a la vez»: categoría, subcategoría, marca, modelo, añadir etiquetas y «Aplica a», y hasta dos datos de ficha técnica. Solo cambia lo rellenado.
- Misma tienda con nombre distinto: todo compara con `shopKey` (minúsculas, sin espacios, sin www ni dominio): «iGUN Airsoft» = «Igunairsoft» = igunairsoft.com. «Editar a la vez» permite unificar el nombre de la tienda y rellenar portes/envío gratis/cupón con los de su tienda.
- Seleccionar: mantener pulsado 0,5 s un artículo (tarjeta, fila de Revisión) entra en modo seleccionar con él marcado (tarjeta de producto = todas sus ofertas pendientes). Barra: «Borrar N» con doble toque. Revisión: botón Borrar en cada fila.
- Editar a la vez, portes: casillas para escribir portes, envío gratis y cupón a todos; o «copiar de otro artículo de su tienda» con un desplegable por tienda (si hay varios valores distintos, hay que elegir; si no hay ninguno, se avisa). Mantener pulsado conserva la posición de la lista.

## Seguridad (17 nov 2026)
- Prueba `seguridad_xss`: datos maliciosos en todos los campos (web leída, lista compartida) no ejecutan código; enlaces solo http(s) (`safeUrl`), texto siempre con `esc`. Mantenerla en verde: un XSS permitiría robar la clave de Anthropic del dispositivo.
- La clave de Anthropic solo va a api.anthropic.com; no se sube a Firestore ni entra en la copia de seguridad. Firebase en plan Spark (sin facturación).
- No poner correos reales en el repositorio (es público).

## Tiendas (21 nov 2026)
- `js/17-tiendas.js`: ficha de cada tienda (clave `shopKey`): país, envía sí/no, precios con/sin IVA, portes, envío gratis desde, siempre gratis, pedido mínimo, cupón, plazo, recogida, formas de pago, valoración, dirección, teléfono, WhatsApp, correo, soporte, personas que atienden, notas.
- Portes, envío gratis, IVA, país y «no envía» de la tienda valen para todos sus artículos que no tengan su propio dato (`shipOf`, `freeOf`, `hasShipInfo`, `vatExclOf`; el del artículo manda). Así deja de faltar «envío» en Revisión.
- Se guarda en localStorage `shops` y, con sesión, en `profiles/{uid}.shops` (merge por tienda, gana `updatedAt`); sin cambiar reglas de Firestore. Ojo: el perfil lo leen las personas con las que se comparte.
- Pestaña «Tiendas» (antes «Por tienda») en Explorar: chips con la ficha, botón «Ficha de la tienda», «+ Nueva tienda» y «Otras tiendas guardadas».
- Sugerencias en «Tiendas» (`shopSuggest`): para portes, envío gratis, cupón, país e IVA cuenta los valores de sus artículos (no los copiados) y propone el mayoritario («6,90 € en 2 de 5 · otros: 4,50 € (1)»). «Aplicar a los N sin dato» lo guarda en la ficha de la tienda; «Aplicar a todos» (doble toque) además cambia los artículos que tenían otro valor. Si la ficha ya tiene el valor, ya no se propone «a los sin dato». Listado de cada tienda plegado (`<details>`, se recuerda en `shopOpen`).
- Comprobar marcados: el botón muestra «Comprobando i/N…», nunca se queda colgado (try/finally) y siempre da mensaje final con los que no se pudieron leer. Segundo toque del icono ↻ sin nada marcado: avisa.

## Tendencias (27 nov 2026)
- `js/18-tendencias.js`, pestaña «Tendencias» en Explorar: periodo (7 días, mes, año, desde el principio), resumen (bajan, suben, bajada acumulada) y apartados Bajadas, Subidas, Mínimo histórico, Bajada engañosa y Todos. Variación = precio al inicio del periodo (último registro anterior, o el primero dentro) frente al actual. Respeta los filtros. Si el historial es más corto que el periodo, lo avisa.
- Comprobación optimizada (27 nov 2026): `askClaude({url,quick:true})` usa `CHECK_PROMPT` (solo precio, portes, cupón, moneda, stock e IVA; mismas reglas que FIELDS), una sola lectura web recortada (`max_content_tokens` 30000) y `max_tokens` 1500. Las masivas (marcados y «Comprobar todos») saltan lo comprobado hace <24 h y las tiendas que bloquean (`bulkSplit`), van de 3 en 3 (`runPool`) y lo dicen en el mensaje final. En la ficha, si se comprobó hace <24 h avisa y hay que pulsar otra vez.
- Inicio, «Seguimiento de precios»: cada bajada abre su ficha; «↓ bajadas», «↑ subidas» y «Ver tendencias ›» llevan a Tendencias (desde el principio).
- Portes «según peso o pedido» (`shipMode:'weight'` en la ficha de la tienda): no se aplican los portes de la ficha ni los copiados de otro artículo (`shipGuessed`); el artículo queda con «envío» por rellenar. Ficha del producto: desglose del coste (`costBreak`: precio + portes y de dónde salen + importación/IVA = total).

## Bases y accesorios (27 nov 2026)
- Sin anidar: base = réplica/arma (`isBase`, por categoría con `WEAPON_RE`); accesorio = lo demás, y dice a qué sirve en «Aplica a». Ficha de una base: «Sus accesorios en tu lista»; ficha de un accesorio: «Sirve para» (solo bases) con chip Exclusivo de X / Sirve para N / Accesorio general (`accKind`; versiones de la misma réplica cuentan una).
- «Detectar accesorios y para qué sirven» (Filtros y herramientas, `inferCompat`): propone «Aplica a» para accesorios sin él cuyo nombre cita el modelo de una base (M401, KAR98K…); se aplican los marcados.
- Comprar: alternativas solo del mismo producto (`relation` descarta categoría distinta y base↔accesorio); por defecto solo viene marcado el mismo producto en otra tienda; botón principal «Solo marcar comprado». Comprar una base no toca sus accesorios; avisa de cuántos hay pendientes.
- Descuento fantasma (27 nov 2026): de lo leído por Claude solo cuenta `discount` si hay código de cupón (`discOk`); la rebaja ya aplicada (tachado, «Black Friday -35 %») se restaba dos veces. Arreglo único al abrir (`fixPhantomDiscounts`, marca `fixDisc1`): quita esos descuentos y corrige el histórico.
- Vincular (28 nov 2026): el selector incluye también lo comprado y las alternativas (marcados «ya comprado»); vincular no cambia su estado.

## Portes por tramos de peso (29 nov 2026)
- `js/19-portes-peso.js`: en la ficha de la tienda con «Según peso o pedido» aparece «Tarifa por peso»: zonas (nombre, países, prepago / contra reembolso) con tramos «hasta X kg → Y €», embalaje (kg) y divisor volumétrico opcionales. Se guarda en `shops[k].shipRates` (`tareKg`, `volDiv`).
- «Pegar la tabla de la web» (`parseRates`): lee en el móvil, sin Claude, textos como «World 4: Delivery to … Spain, Portugal using payment in advance · 0-3 kg 29,00 € · 3,01-10 kg 32,80 €…» (varias zonas, países en inglés o español, forma de pago).
- Destino: España (`destCountry()`, localStorage `destCountry`, por defecto ES). Se usan las zonas con ese país (o sin países); si hay varias, la más barata. Sin zona para el destino o pasando del último tramo: sin dato (no se inventan portes).
- Peso del artículo: «Peso para envío (kg)» (`shipKg`, también lo lee Claude si la web lo da) o, si no, el de la ficha técnica (`specs.weight`). «Medidas del paquete (cm)» (`shipDims`) + divisor → peso volumétrico; se cobra el mayor, más el embalaje.
- `shipOf`/`hasShipInfo`/`shipSrc` usan la tabla (el portes propio del artículo sigue mandando). Desglose: «tabla por peso: 0,83 kg → tramo 0–3 kg · World 4 · prepago». Sin peso, «Falta: peso para envío».
- «Tiendas»: resumen de la tabla y envío de todo lo pendiente junto (`orderShip`: suma de pesos, un solo tramo, frente a lo que costaría por separado).
- Caso de prueba `portes_tabla`: tabla pública de A.F.G. (afg-defense.eu, World 4 = España: 0-3 kg 29 €, -10 kg 32,80 €, -20 kg 37,80 €, -31,5 kg 41,85 €).

## Volver a leer en la ficha (29 nov 2026)
- Ficha de un producto con ofertas «Sin leer» que tienen enlace o capturas (`canReread`): el primer botón es «Volver a leer (N)» (`#pfReread`, `rereadProduct`: lee todas sus ofertas sin leer con `rereadItem`). «Comprobar precio/stock» solo cuenta y comprueba las ofertas ya leídas (si todas están sin leer, no sale).
- En la fila de una oferta sin leer, «Volver a leer» va a la vista (en lugar de «Comprobar precio») y el chip dice «Sin datos · pulsa Volver a leer». Prueba `releer_ficha`.

## Familias y versiones (29 nov 2026)
- `js/20-familias.js`: `famOf(it)` agrupa por el arma real con una tabla de alias (`FAMILIES`: Luger P08, Mauser C96/M712, Beretta 92/M9, Hi-Capa/2011, 1911, Glock, M4/AR-15, HK416, MP5, AK, G36, Kar98k…), mirando primero «Modelo / plataforma» y luego el nombre. Si no está en la tabla, la plataforma escrita es su propia familia. Lo concreto va antes («KP-08 Hi-Capa» no es una Luger).
- Ficha: «Otras versiones de X» (debajo de compatibles) con los productos de la misma familia y misma categoría (un cargador no se mezcla con pistolas), la propia marcada «esta», el mejor total de cada una y solo los datos que cambian entre ellas (`FAM_ATTRS`: marca, fabricado por, sistema, licencia, calibre, cargador, culata, cañón, longitud, color, versión, material, potencia). Tocar una abre su ficha.
- Ficha técnica: nuevos «Licencia oficial» (`license`: Sí (marcajes oficiales) / No (sin licencia)) y «Fabricado por» (`oem`, p. ej. KWC para Umarex); Claude los lee solo si la web lo dice. Prueba `familias`.

## Precio a mano y rebajas (29 nov 2026)
- `js/21-precio-manual.js`: «Anotar precio» (ficha: arriba si hay ofertas sin leer o sin enlace, en cada oferta y en el Histórico). Hoja `#mpSheet`: fecha (no futura), precio, o % de descuento sobre el «precio normal» (por defecto el más alto de 90 días); si la oferta está sin leer, también el nombre. Va al historial con `src:'manual'` (y `pct`, `base`); si es el registro más reciente pasa a ser el precio actual. El mismo día anotado otra vez corrige, no duplica. En «Ver registros» sale «a mano» y ✕ para quitarlo.
- `js/22-rebajas.js`: fechas por año (`eventsOfYear`): Black Friday (semana antes del 4.º viernes de noviembre hasta el Cyber Monday), 11.11, Navidad (1–24 dic), rebajas de enero (7 ene–28 feb) y de verano (jul–ago), tu cumpleaños ±7 días (Ajustes, localStorage `birthday`, solo en el móvil) y aniversario de la tienda ±7 días (ficha de la tienda, `anniv`). `dropsOf`: registros al menos un 3 % por debajo del máximo de los 90 días anteriores que caen en esas fechas. Histórico: «Ha bajado en Black Friday 2025: −20 %» (o, sin historial propio, lo de otros artículos de la tienda) y la próxima fecha. Prueba `precio_manual`.

## Prioridad 0–9 (29 nov 2026)
- `prio` va de 0 a 9 (9 = lo quiero ya, 0 = algún día). Los antiguos alta/media/baja se leen como 8/5/2 sin migrar (`prioV`); sin prioridad = −1 al ordenar (`prioN`). La del producto es la mayor de sus ofertas pendientes (`groupPrio`).
- Se pone en Editar, en «Editar N a la vez» y en la ficha (`#pfPrio`, junto a «Avísame»; se guarda en todas sus ofertas pendientes). Chip «Prioridad N» (rojo 7–9, ámbar 4–6, gris 0–3). «Listo para comprar» y Regalos ordenan por prioridad. Prueba `prioridad`.
- Revisión › Errores de lectura: resumen «Te bloquean N tiendas (M artículos): X (n)…» (`blockedShops`, artículos pendientes con `checkErr:'blocked'`), para decidir si merece la pena leer desde el navegador. Prueba `tiendas_bloquean`.
- Marcador «Guardar en Comparador» (Ajustes; `#import=`, ya existía): si el enlace coincide con un artículo leído y pendiente (`sameUrlItem`/`urlKey`: sin «#», sin utm/fbclid/gclid, sin www ni «/» final), lo actualiza con `checkItem(it,'price',page)` (precio, portes, stock, historial, quita `checkErr`) en vez de crear otro. Si no, lo añade como antes. Prueba `marcador_actualiza`.
- Sustituir sin preguntar (29 nov 2026, pedido por Carlos): al guardar algo nuevo (`afterShare` → `replaceOld`), si hay una oferta pendiente de la misma tienda con el mismo enlace (`urlKey`), o una «Sin leer» de la misma tienda y mismo producto, se fusiona quedándose la nueva (`fuseItems`; la vieja a Descartados con `mergedInto`, sin la nota «No se pudo leer»). Prueba `marcador_sustituye`.
- Leer en tanda (`js/23-tanda.js`): en Revisión › Errores, «Leer en tanda (N)» con los pendientes con enlace que bloquean o están sin leer (`batchNeeds`). Cola en localStorage `batchQ`; barra fija `#batchBar` (i/N, «Abrir siguiente», «Parar»); salta lo ya arreglado. En la app instalada abre la tienda en Chrome (`window.open`), en pestaña de Chrome en la misma. Prueba `tanda`.
- Ofertas repetidas de una tienda (29 nov 2026): mismo enlace (`urlKey`) = mismo artículo, se fusionan solas al abrir (`autoFuseSameUrl`, se queda la más reciente). Desde el 1 dic 2026 también alternativas, sueños y comprados con el mismo estado; los comprados solo si no se distinguen (mismo pagado, sin pedido o nota distintos) y conservan la fecha de compra más antigua (Secutor de Ítaca apuntada dos veces). Prueba `fusion_comprados`. Si no, el aviso de la ficha (`fuseBoxHtml`) enseña foto, nombre y total de cada una, «Mismo enlace ✓ / Enlaces distintos», lo que cambia (`fuseDiff`: nombre, versión, color, talla, referencia, stock), «Ver 1 / Ver 2», «Fusionar» y «Son distintos» (`notSame` con clave `fuse:id|id`). Prueba `fusion_clara`.
- Publicar: Carlos quiere que se suba sin preguntar cuando las pruebas están en verde.
- Clave en la cuenta (30 nov 2026, decisión de Carlos: su Google tiene doble verificación): `js/24-clave-nube.js`, casilla «Guardarla en mi cuenta» (localStorage `keyCloud`, por defecto sí). Al entrar, si el aparato no tiene clave la baja; guardar/quitar en Ajustes la sube/borra. Va a `users/{uid}/private/keys` (regla nueva en `firestore.rules`, hay que publicarla en Firebase); nunca a `profiles` ni a la copia de seguridad. Prueba `clave_nube`.
- Revisión, cada fila (30 nov 2026): tocar la foto o el nombre abre la ficha (`data-open`, salvo en modo seleccionar); en lugar del botón «Ficha», enlace a la web con el dominio («tienda.com ↗», `webHost`; se puede mantener pulsado para copiar). Prueba `revision_fila`.
- «Datos incompletos» (30 nov 2026): la marca vieja `incomplete` solo cuenta si `missingList` aún tiene algo (había 45 artículos completos que salían por la marca). Prueba `incompleto_viejo`.
- Mismo enlace = mismo artículo aunque la tienda se lea con otro nombre (30 nov 2026): `replaceOld` y `autoFuseSameUrl` comparan solo `urlKey` (que ya lleva el dominio); al sustituir se conserva el nombre de tienda que ya usabas. `urlKey` quita también `_gl`, `_ga`, `gad_*`, `msclkid`… Pruebas `mismo_enlace_otro_nombre`, `urlkey_seguimiento`.
- «Revisar monedas» (30 nov 2026): lo convertido ya revisado (`curChecked`) no vuelve a salir (`curSuspects`). Ojo: Taiwangun da USD a la lectura desde servidor y EUR a Carlos en su navegador; sus precios buenos salen al leer con el marcador. Prueba `monedas_revisadas`.
- Marcador en una alternativa (`alt`, 30 nov 2026): `sameUrlItem` también la encuentra y la actualiza (primero busca pendientes). Prueba `marcador_alternativa`.
- Sincronización (30 nov 2026): en la primera foto de la nube, lo que el aparato tiene y la nube no se sube (`listenMine`); antes se quedaba solo en el móvil y móvil y ordenador no cuadraban. Cada aparato deja un resumen en `users/{uid}/private/diag_<aparato>` (`syncDiag`: versión, nº de artículos, estados, Revisión, ids solo en ese aparato) para comparar. Ajustes enseña la versión (`#appVer`). Pruebas `diag_sync`, `version_ajustes`.

## Sueños imposibles (30 nov 2026)
- `js/25-suenos.js`: estado `status:'dream'` = lo que Carlos quiere tener pero duda mucho que compre. No es pendiente: fuera de totales, avisos, consejos, comprobaciones masivas y Revisión. Pestaña «✨ Sueños» en Listas y tarjeta «Sueños imposibles» en Mis listas; botones «¡Lo quiero de verdad!» (vuelve a pendiente) y «Descartar». Ficha: «✨ Pasar a Sueños» / «Sacar de Sueños».
- Sembrado una vez por aparato (`seed_dreams1`, ids fijos `dream1-*`, no se duplica con la nube): ICS MGL en 8 tiendas, Matrix/CAW revólver (descatalogado), CA M134-A2 (Airsoftshop.cz en CZK, Evike Europe, Gunfire), CA M132, CA M133 y Specna SA-M23, con precio y stock del 30 nov 2026. Lo que ya tuviera pendiente de esas réplicas (no granadas ni accesorios) pasa también a Sueños. Carlos no se plantea nada de HPA nativo. Prueba `suenos`.

## Mis cosas (30 nov 2026)
- `js/26-mis-cosas.js`, pestaña «🧰 Mis cosas» en Compras (entre Comprados y Descartados): cada cosa comprada que sea réplica (`isBase`) o a la que le sirva algún accesorio tuyo, con «Mejoras y accesorios por comprar» (pendientes o sueños cuyo «Aplica a» la describe, `accessoriesFor`), «Consumibles» y «Ya los tienes»; botón «+ Apuntar accesorio o mejora» (editor con «Aplica a» = su plataforma o nombre). Abajo «Consumibles generales» (marcados consumible que no son de una cosa concreta: gas, bolas, tees, guantes…) y Recompra. Pedido por Carlos para ir añadiendo mejoras a lo comprado (p. ej. montura Kar98K). Prueba `mis_cosas`.

## Buscar en todo (30 nov 2026)
- `js/27-buscar-todo.js`: en «Filtros y herramientas», casillas «Incluir comprados y alternativas» (localStorage `inclOwned`) e «Incluir descartados» (`inclDisc`). Con texto en el buscador, «Ya lo tienes» (comprados y alternativas) sale siempre, sin casilla (Carlos buscaba «Itaca» y no salía su Secutor comprada); debajo, botón «Ver también descartados» (`data-incldisc`, mismo ajuste que la casilla). Con alguna búsqueda o filtro activo, Explorar añade debajo «Ya lo tienes» y «En descartados» (sin los fusionados, `mergedInto`), con fecha, chip de estado y motivo de descarte. Pedido por Carlos para buscar accesorios sabiendo lo que ya tiene o descartó. Prueba `buscar_todo`.
- Al comprar, las otras ofertas del mismo producto pasan a alternativa (`alt`, `altOf`) y se ven en la ficha y con la casilla.
- Fotos (30 nov 2026): cada sueño lleva su foto (`img` en `DREAM_ITEMS`, sacada de la web de la tienda). `patchDreams` (marca `seed_dreams2`) completa los ya sembrados sin foto y corrige precio/stock/enlace solo si nadie los ha comprobado después (Gunfire M133 1.512,50 € sin stock; Dismatac 255 € últimas unidades, envío gratis desde 100 €). Suministros Airsoft no tiene foto (página de categoría, todo agotado). Prueba `suenos_fotos`.

## Directorio de tiendas por temas (30 nov 2026)
- `js/28-directorio.js`: campo «Temas» (`topics`, texto separado por comas, chips Airsoft/Golf/Huerto/LEGO/Ropa y calzado/Juguetes/Hogar/Tecnología/Radio) en la ficha de la tienda. En «Tiendas», arriba, «📒 Directorio de tiendas por temas» plegable (se recuerda en `dirOpen`): cada tema con sus tiendas (país, ★, envío gratis, Web ↗, Ficha). Sin temas en la ficha, se deducen de las categorías de sus artículos («tema deducido»).
- Sembrado una vez (`seed_shopsgolf1`): fichas de Decathlon (Golf) y de las tiendas de airsoft vistas el 30 nov (AirsoftPro, AFG, Gunfire, Evike Europe, Hobby Expert, Airsoftshop.cz, Catus, Dismatac, Suministros, Taiwangun). A una ficha existente solo se le suman temas y lo vacío. Golf: bolas Inesis Distance 100 x12 (8,99 €) y red de práctica Inesis (69,99 €) de Decathlon, pendientes, ids `golf1-*`. Prueba `directorio`.

## Buscar en mis tiendas (30 nov 2026)
- `js/29-buscar-tiendas.js`: botón «🔎 Buscar en mis tiendas» en la ficha (busca su nombre) y debajo de la búsqueda de Explorar (busca lo escrito). Hoja `#ksSheet`: llama a Claude con `web_search_20250305` y `allowed_domains` = dominios de los enlaces de tus artículos (`knownShops`: hasta 30, sin marketplaces ni tiendas «no envía», ordenadas por compras y artículos). Resultados (`ksClean`): solo enlaces http(s) de esas tiendas, sin repetir, en € (FX), lo agotado al final; «Ver ↗», «＋ Añadir» (lo lee y guarda con `processShared`) o «ya en tu lista». Siempre «Ver también en Google» (búsqueda `site:` en esas webs). Pedido por Carlos para comprobar cargadores (USP Compact, KJ G23) en todas sus tiendas. Busca por nombre (español, inglés y nombre del fabricante) y, desde la ficha, también por código (`ksCodes`: mpn y EAN de sus ofertas; Tokyo Marui: referencia de 6 cifras → JAN 4952839xxxxxx); hasta 8 búsquedas; chip «encontrado por código». Desde la ficha, la lista incluye también las ofertas que ya tienes en ella (`ksMine`, con su total con portes), ordenado por total estimado (`ksTotal`: precio en € + portes de la ficha de su tienda + IVA de importación si es de fuera de la UE, igual que `calc`; «sin portes conocidos» si la tienda no los tiene) y con «★ el más barato»; si la respuesta llega cortada se rescatan las ofertas completas. Prueba `buscar_tiendas`.

## ¿Es el mismo producto? (30 nov 2026)
- `js/30-mismo-producto.js`: en la ficha, debajo de los botones, recuadro «¿Es el mismo producto?» con los productos de tu lista (pendientes, alternativas, comprados o sueños) que parecen el mismo con otro nombre (`likely` entre cualquiera de sus ofertas; nunca réplica con accesorio, `isBase`), con tiendas, mejor total y «X € más barato». «Es el mismo: vincular aquí» (`sameLink`: pasan a esta ficha con su categoría) y «Son distintos» (`notSame`, clave `same:k1|k2`). Motivo: el MAC11 de Hobby Expert (36,79 €) estaba en otra ficha y la del de AirsoftPro decía «1 tienda, 65,61 €». Prueba `mismo_producto`.

## Vincular accesorios (1 dic 2026)
- `js/31-vincular-accesorios.js`: botón «🔗 Vincular accesorios» en la ficha (en un accesorio dice «🔗 Sirve para…»), en Mis cosas (cada réplica) y en Filtros y herramientas. Hoja `#vaSheet` con dos listas filtrables y marcables: Accesorios (no `isBase`) y Réplicas (`isBase`), por producto y en cualquier estado salvo descartado. Guardar añade a cada accesorio marcado el modelo de cada réplica marcada en «Aplica a» (`vaToken`: su «Modelo / plataforma» o su nombre), sin repetir. Abierta desde una réplica, sus accesorios ya vinculados salen marcados y desmarcar uno le quita las entradas que encajan con ella (`fits`). Pedido por Carlos: vincular varios cargadores con varias réplicas a la vez. Prueba `vincular_accesorios`.

## Cupones aparte y compras (1 dic 2026)
- `calc`: un descuento con código (cupón) en algo no comprado NO entra en el total (los cupones caducan); `calc().coupon` = {code, disc, total con cupón}. En lo comprado sí cuenta (es lo que pagaste). Ficha: debajo del desglose, «🏷️ Con el cupón X (−Y) se quedaría en Z · sujeto a comprobar que el descuento siga activo». «Mínimo de 90 días» añade «· hay cupón, sujeto a comprobar dto». Si el producto no tiene nada pendiente y está comprado, la cabecera dice «Lo compraste por» (lo pagado). Pedido por Carlos (Thompson de Evike Europe con CEZAR5). Prueba `cupon_aparte`.
- Ficha: chip «🔗 N accesorios ↓» (o «N réplicas» en un accesorio) junto al stock que baja a «Sus accesorios en tu lista» (`#pfAcc`, al final de la ficha). También en réplicas ya compradas (prueba `ficha_comprada_botones`).
- Comprados (1 dic 2026): cada compra tiene «Ver ficha» (`data-open`). Prueba `compra_ver_ficha`.

## Secciones (3 dic 2026)
- `js/32-secciones.js`: secciones (aficiones) por encima de las categorías. Si hay artículos de más de una, «Mis categorías» (Inicio) y la rejilla de Explorar enseñan primero las secciones (`secGrid`, `data-sec`); al tocar una salen sus categorías con «‹ Secciones» y «Todo <sección>» (`flt.sec` filtra en `matches`). Por defecto, categorías con «golf» → Golf y el resto → Airsoft (`secOf`). Se cambia (o se crea una sección nueva) manteniendo pulsada la categoría, en la hoja de la portada (`#ccSec`). Se guarda en localStorage `catSec` y en `profiles/{uid}.catSec` (gana `at`). Prueba `secciones`.
