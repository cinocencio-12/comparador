# Código de la app, por partes

`index.html` solo tiene la estructura (pantallas, formularios) y carga, en este orden:

| Archivo | Qué hay |
|---|---|
| `css/01-base.css` … `css/04-identidad.css` | Estilos por capas: base, interfaz, Comparador 2.0 e identidad visual (violeta/naranja, claro y oscuro). La última manda. |
| `01-base.js` | Formato de números y euros, IndexedDB, fotos (copia en el móvil, fotos rotas). |
| `02-datos.js` | Cálculo del coste total (portes, importación), agrupación, búsqueda, filtros, precio por unidad, parecidos. |
| `03-vistas.js` | Pintar listas, espacios, categorías, historial de precios. |
| `04-inicio-y-navegacion.js` | Botón atrás de Android, preferencias, Inicio, secciones. |
| `05-avisos-listas-revision.js` | Avisos de precio/stock, listas y regalos, compras, Centro de revisión. |
| `06-ficha.js` | Ficha de producto (pestañas, fusionar, vincular, categorías distintas), tendencias, regalos. |
| `07-ajustes-categorias.js` | Ajustes, categorías y subcategorías, ficha técnica. |
| `08-claude-y-monedas.js` | Lectura con Claude, monedas y cambio, guardar desde el marcador. |
| `09-editor.js` | Formulario de crear/editar, copiar datos, modos del editor. |
| `10-fotos-y-acciones.js` | Buscar fotos, acciones de cada oferta, visor de fotos, copia de seguridad, etiquetas. |
| `11-comprobar-y-comprar.js` | Comprobar precios, comprar, releer, clasificar, completar fotos. |
| `12-nube.js` | Firebase: cuenta, sincronización, compartir, reservas. |
| `13-consejos.js` | ¿Buen momento para comprar? (90 días) y cesta óptima por tienda (envío gratis). |
| `14-compatibles.js` | «Aplica a»: qué accesorio sirve para qué artículo, respetando modelo y calibre. |
| `15-costes.js` | Gasto aproximado de Claude y espacio de fotos (Ajustes). |
| `17-tiendas.js` | Ficha de cada tienda (portes, IVA, país, envía, contacto…) que vale para todos sus artículos. |
| `16-arranque.js` | Arranque de la app. Siempre el último (se carga después de 17 a 22). |

Los archivos comparten variables globales (no son módulos ES): el orden importa. Un nombre nuevo no debe coincidir con
uno del navegador (`tests/run.py paneles` lo comprueba).

## Antes de publicar
1. `python3 tests/run.py` → todo en verde.
2. `python3 tools/bump.py` → sube la versión en `APP_V`, `version.json` y los `?v=` de css/js.
| `18-tendencias.js` | Pestaña Tendencias: bajadas/subidas por periodo, mínimo histórico, bajada engañosa. |
| `21-precio-manual.js` | «Anotar precio»: precio o % y fecha a mano al historial (tiendas que no se leen). |
| `24-clave-nube.js` | Clave de Anthropic guardada en tu cuenta (users/{uid}/private, solo el dueño) para tenerla en todos tus aparatos. |
| `23-tanda.js` | «Leer en tanda»: cola de artículos que las tiendas no dejan leer; abre uno a uno para guardarlos con el marcador. |
| `22-rebajas.js` | Fechas de rebajas (Black Friday, Navidad, enero, verano, 11.11, tu cumpleaños, aniversario de la tienda) y cuándo baja cada artículo. |
| `20-familias.js` | Familias de modelos (Luger P08, M4, MP5…): «Otras versiones de este modelo» en la ficha, con lo que cambia entre ellas. |
| `19-portes-peso.js` | Tarifas de envío por tramos de peso y zona (ficha de la tienda), peso volumétrico, envío del pedido junto. |
| `25-suenos.js` | Sueños imposibles (estado `dream`): Listas › Sueños, «Pasar a Sueños» / «Sacar de Sueños» en la ficha, y los sueños que dejó apuntados Claude (miniguns y lanzagranadas de tambor). |
| `26-mis-cosas.js` | Compras › «Mis cosas»: lo comprado con sus mejoras y accesorios por comprar, los que ya tienes y sus consumibles; consumibles generales (gas, bolas, tees…) y Recompra. |
| `27-buscar-todo.js` | Casillas «Incluir comprados y alternativas» e «Incluir descartados»: al buscar o filtrar en Explorar salen también debajo. |
| `28-directorio.js` | Directorio de tiendas por temas (airsoft, golf, huerto…) en «Tiendas»; campo «Temas» en la ficha de la tienda; tiendas y primeros artículos de golf apuntados por Claude. |
| `29-buscar-tiendas.js` | «🔎 Buscar en mis tiendas»: busca un producto solo en las tiendas conocidas (búsqueda web de Claude limitada a sus dominios), con precio, stock, «Ver» y «＋ Añadir»; y la misma búsqueda en Google. |
| `30-mismo-producto.js` | Ficha: «¿Es el mismo producto?» con los de tu lista que parecen el mismo con otro nombre (`likely`), si salen más baratos, «Vincular aquí» y «Son distintos». |
| `31-vincular-accesorios.js` | «🔗 Vincular accesorios»: hoja con accesorios y réplicas marcables (varios con varios); añade a cada accesorio el modelo de cada réplica en «Aplica a»; desde una réplica, desmarcar desvincula. |
| `32-secciones.js` | Secciones (Airsoft, Golf…) por encima de las categorías; la sección se cambia al mantener pulsada la categoría. |
| `33-ficha-planta.js` | Ficha de planta (campos del Garden Planner), pegar ficha copiada, categorías y subcategorías de Huerto. |
| `34-enciclopedia.js` | Enciclopedia del Garden Planner (`data/plantas.json`, se renueva con `tools/gp_sync.py`): buscar en el editor, completar al abrir y «De qué va». |
| `35-lego.js` | LEGO: ficha del set (tema, piezas, edad…), datos sacados del nombre, €/pieza, filtros y PVP oficial / enlaces en la ficha. |
- `36-carrito.js`: «Pegar carrito» (leer un carrito copiado de la web sin Claude, emparejar con la lista, total con portes e importación, actualizar precios o marcar comprado).
- `37-grafica.js`: gráfica comparativa del Histórico (una línea por tienda, años, con portes, tocar un punto).
- `38-mi-ficha.js`: pestaña «Mi ficha» (notas y enlaces propios del producto) y sembrado de la del REC7.
- `39-envios-y-promos.js`: varias agencias de envío y promociones con fechas en la ficha de la tienda.
- `40-cestas.js`: cestas de la compra por meses o sueltas (Listas › Cestas, módulo de Inicio); estilos en `css/05-cestas.css`.
- `41-cestas-compartidas.js`: cestas entre varias personas (cada una publica sus líneas en su cuenta y lee las de las demás).
- `42-mis-categorias.js`: categorías propias aparte de las generales y pregunta de categoría al guardar algo no reconocido.
- `43-astronomia.js`: ordena las cosas de telescopio en sus categorías (Telescopios, Accesorios de telescopio, Astrofotografía…).
- `44-detalles-aficiones.js`, `45-detalles-casa-y-mas.js`, `45b-detalles-motor-y-calzado.js`, `45c-detalles-hobbies.js`, `45d-detalles-coleccionismo.js`, `45e-detalles-cultura-y-joyeria.js`, `45f-detalles-deporte.js`, `45g-detalles-bolsos-casa-y-regalos.js`, `45h-detalles-musica-ciclismo-y-movilidad.js`, `45i-detalles-peluches-squishies-y-balines.js`, `45j-detalles-aparatos-belleza-y-masaje.js`, `45k-detalles-domotica-y-seguridad.js` y `45l-detalles-armas-y-ciencias.js` (y `43b-categorias-separadas.js`: de qué categoría antigua sale cada una): catálogo de detalles de cada categoría y subcategoría (solo datos; el formato se explica en el 44).
- `46-detalles-y-filtros.js`: reconoce los detalles en el nombre, filtros por grupos con recuento, campos del editor y lo que se pide a Claude al leer; estilos en `css/07-filtros.css`.
- `47-datos-imprescindibles.js`: qué datos no pueden faltar en cada categoría (solo datos).
- `48-fichas-completas.js`: «Ficha incompleta»: avisos, apartado de Revisión y hoja para rellenar, marcar desconocido o ignorar; estilos en `css/08-fichas.css`.
- `49-portes-de-la-tienda.js`: editor, botón «De la tienda» en «Envío» (copia los portes de la ficha de la tienda).
- `50-etiquetas.js`: hoja para corregir etiquetas y modelos, sugerencias del editor y arreglo de etiquetas partidas en letras; estilos en `css/09-etiquetas.css`.
- `51-recogida-y-vendedores.js`: recoger en la tienda sin portes, vendedores favoritos, tienda favorita y «Mis tiendas» en Inicio; estilos en `css/10-tiendas-y-modelos.css`.
- `52-comparar-modelos.js`: comparador entre modelos de la misma categoría.
- `53-revisar-monedas.js`: por qué sale cada fila de «Revisar monedas» y arreglo ahí mismo.
