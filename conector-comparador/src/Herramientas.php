<?php
// Conector Comparador · Herramientas.php
// Herramientas MCP sobre los artículos del Comparador (Firestore: users/{uid}/items/{id}).
// Escribe los documentos con el mismo formato que la app (js/12-nube.js), para que el móvil los recoja solo.

class Herramientas
{
    private $fs;
    private $cfg;
    private $uid;

    // Nombres en castellano que acepta el conector → campo de la app.
    const CAMPOS = [
        'producto' => 'product', 'variante' => 'variant', 'marca' => 'brand', 'modelo' => 'platform',
        'tienda' => 'store', 'url' => 'url', 'precio' => 'price', 'moneda' => 'currency',
        'portes' => 'shipping', 'envio_gratis_desde' => 'freeFrom', 'cupon' => 'code', 'descuento' => 'discount',
        'categoria' => 'category', 'subcategoria' => 'sub', 'grupo' => 'group', 'aplica_a' => 'compat',
        'ficha' => 'specs', 'disponibilidad' => 'availability', 'notas' => 'notes', 'descripcion' => 'description',
        'etiquetas' => 'tags', 'color' => 'color', 'talla' => 'size', 'prioridad' => 'prio',
        'sku' => 'sku', 'ean' => 'ean', 'mpn' => 'mpn', 'iva_no_incluido' => 'vatExcl',
        'mis_notas' => 'myNotes', 'mis_enlaces' => 'myLinks',
    ];
    const ESTADOS = ['pending' => 'pendiente', 'bought' => 'comprado', 'discarded' => 'descartado', 'dream' => 'sueño imposible', 'alt' => 'alternativa'];

    public function __construct($fs, $cfg)
    {
        $this->fs = $fs;
        $this->cfg = $cfg;
    }

    // ---------- descripción de las herramientas (tools/list) ----------
    public static function lista()
    {
        $art = [
            'producto' => ['type' => 'string', 'description' => 'Nombre del artículo'],
            'tienda' => ['type' => 'string', 'description' => 'Nombre de la tienda'],
            'url' => ['type' => 'string', 'description' => 'Enlace a la ficha del artículo en la tienda'],
            'precio' => ['type' => 'number', 'description' => 'Precio actual (con IVA, sin portes)'],
            'moneda' => ['type' => 'string', 'description' => 'Código ISO: EUR, USD, GBP, PLN, CZK… (por defecto EUR)'],
            'portes' => ['type' => 'number'],
            'envio_gratis_desde' => ['type' => 'number'],
            'cupon' => ['type' => 'string'],
            'marca' => ['type' => 'string'],
            'modelo' => ['type' => 'string'],
            'variante' => ['type' => 'string'],
            'categoria' => ['type' => 'string', 'description' => 'Categoría de la app: Pistolas, Cargadores, Piezas externas, Equipamiento, Golf, LEGO…'],
            'subcategoria' => ['type' => 'string'],
            'grupo' => ['type' => 'string', 'description' => 'Nombre común para vincular el mismo artículo de varias tiendas'],
            'aplica_a' => ['type' => 'string', 'description' => 'Para accesorios: a qué réplica o artículo sirve (p. ej. «WE P08»)'],
            'ficha' => ['type' => 'object', 'description' => 'Ficha técnica con las claves de la app: system, gas, fps, ms, joules, blowback, hopup, caliber, fireMode, magCap, magType, magMaterial, material, length, weight, bbWeight, shotsPerFill, safety, holster, color, included…'],
            'disponibilidad' => ['type' => 'string'],
            'notas' => ['type' => 'string'],
            'mis_notas' => ['type' => 'string', 'description' => '«Mi ficha» del producto, apartado Notas (texto libre de Carlos). Se guarda en el artículo editado; la app enseña la más reciente de las ofertas del producto.'],
            'mis_enlaces' => ['type' => 'string', 'description' => '«Mi ficha», apartado Enlaces: una línea por enlace, «Título | https://…». Sustituye la lista entera.'],
            'descripcion' => ['type' => 'string'],
            'etiquetas' => ['type' => 'string'],
            'fotos' => ['type' => 'array', 'items' => ['type' => 'string'], 'description' => 'Direcciones de fotos del producto'],
            'estado' => ['type' => 'string', 'enum' => ['pendiente', 'sueño imposible'], 'description' => 'Por defecto pendiente'],
            'quitar_error' => ['type' => 'boolean', 'description' => 'Solo al editar: quita la marca de error de lectura (poner un precio nuevo ya la quita)'],
            'moneda_revisada' => ['type' => 'boolean', 'description' => 'Solo al editar: el precio en € ya está comprobado (sale de «Revisar monedas»)'],
            'quitar_supuestos' => ['type' => 'boolean', 'description' => 'Solo al editar: los portes/cupón copiados de otro artículo dejan de ser «supuestos»'],
        ];
        $soloLectura = ['readOnlyHint' => true, 'destructiveHint' => false];
        $escritura = ['readOnlyHint' => false, 'destructiveHint' => false, 'idempotentHint' => false];
        return [
            ['name' => 'ping', 'title' => 'Comprobar el conector',
                'description' => 'Comprueba que el conector llega a Firebase y cuántos artículos hay.',
                'inputSchema' => ['type' => 'object', 'properties' => new stdClass()], 'annotations' => $soloLectura],
            ['name' => 'articulos_buscar', 'title' => 'Buscar artículos',
                'description' => 'Busca artículos del comparador por texto (nombre, marca, tienda, grupo, notas), categoría, tienda o estado. Devuelve una lista corta; para ver todo, usa articulo_leer.',
                'inputSchema' => ['type' => 'object', 'properties' => [
                    'texto' => ['type' => 'string'], 'categoria' => ['type' => 'string'], 'tienda' => ['type' => 'string'],
                    'estado' => ['type' => 'string', 'enum' => ['pendiente', 'comprado', 'descartado', 'sueño imposible', 'alternativa', 'todos'], 'description' => 'Por defecto: pendientes y comprados'],
                    'max' => ['type' => 'integer', 'description' => 'Máximo de resultados (por defecto 50)'],
                ]], 'annotations' => $soloLectura],
            ['name' => 'articulo_leer', 'title' => 'Leer un artículo',
                'description' => 'Devuelve todos los datos de un artículo (ficha técnica, historial de precios, estado…), sin las fotos.',
                'inputSchema' => ['type' => 'object', 'properties' => ['id' => ['type' => 'string']], 'required' => ['id']], 'annotations' => $soloLectura],
            ['name' => 'articulo_crear', 'title' => 'Añadir un artículo',
                'description' => 'Añade un artículo al comparador. Si ya existe uno de la misma tienda con el mismo enlace, lo actualiza en lugar de duplicarlo.',
                'inputSchema' => ['type' => 'object', 'properties' => $art, 'required' => ['producto', 'tienda']], 'annotations' => $escritura],
            ['name' => 'articulo_editar', 'title' => 'Editar un artículo',
                'description' => 'Cambia datos de un artículo. Solo toca lo que se envía; la ficha técnica se combina con la que ya tiene. Si cambia el precio, se apunta en el historial.',
                'inputSchema' => ['type' => 'object', 'properties' => ['id' => ['type' => 'string'], 'cambios' => ['type' => 'object', 'properties' => $art]], 'required' => ['id', 'cambios']], 'annotations' => $escritura],
            ['name' => 'articulo_comprado', 'title' => 'Marcar como comprado',
                'description' => 'Marca un artículo como comprado. Si no se da el precio pagado, se usa precio + portes.',
                'inputSchema' => ['type' => 'object', 'properties' => [
                    'id' => ['type' => 'string'], 'precio_pagado' => ['type' => 'number', 'description' => 'Total pagado por todas las unidades, con su parte de portes'],
                    'cantidad' => ['type' => 'integer', 'description' => 'Unidades compradas (por defecto 1)'],
                    'pedido' => ['type' => 'string', 'description' => 'Tienda y número de pedido, p. ej. «Anareus 421643»'],
                    'nota' => ['type' => 'string', 'description' => 'Nota de la compra (portes del pedido, descuentos…)'],
                    'fecha' => ['type' => 'string', 'description' => 'AAAA-MM-DD; por defecto la que ya tenga o hoy'],
                ], 'required' => ['id']], 'annotations' => $escritura],
            ['name' => 'precio_anotar', 'title' => 'Anotar un precio con fecha',
                'description' => 'Apunta en el historial un precio de una fecha pasada (lo que costó al comprarlo, lo que alguien vio hace 20 días…). Si es el registro más reciente, pasa a ser el precio actual. El mismo día anotado otra vez se corrige, no se duplica.',
                'inputSchema' => ['type' => 'object', 'properties' => [
                    'id' => ['type' => 'string'], 'precio' => ['type' => 'number', 'description' => 'Precio por unidad, con IVA y sin portes'],
                    'fecha' => ['type' => 'string', 'description' => 'AAAA-MM-DD (no futura)'],
                    'portes' => ['type' => 'number', 'description' => 'Portes de ese momento, si se saben'],
                    'disponibilidad' => ['type' => 'string'],
                ], 'required' => ['id', 'precio', 'fecha']], 'annotations' => $escritura],
            ['name' => 'tienda_editar', 'title' => 'Editar la ficha de una tienda',
                'description' => 'Rellena la ficha de una tienda (portes a España, envío gratis desde, siempre gratis, según peso, país, si envía, cupón, notas). Vale para todos sus artículos que no tengan su propio dato. Solo cambia lo que se envía.',
                'inputSchema' => ['type' => 'object', 'properties' => [
                    'tienda' => ['type' => 'string', 'description' => 'Nombre de la tienda (se compara sin mayúsculas, espacios ni dominio)'],
                    'portes' => ['type' => 'number'], 'envio_gratis_desde' => ['type' => 'number'],
                    'siempre_gratis' => ['type' => 'boolean'], 'segun_peso' => ['type' => 'boolean'],
                    'pais' => ['type' => 'string'], 'envia' => ['type' => 'boolean', 'description' => 'false = no envía a España'],
                    'cupon' => ['type' => 'string'], 'notas' => ['type' => 'string'], 'web' => ['type' => 'string'],
                ], 'required' => ['tienda']], 'annotations' => $escritura],
            ['name' => 'exportar_copia', 'title' => 'Copia completa para revisar',
                'description' => 'Guarda en el servidor (carpeta privada) una copia completa de los artículos y de tu perfil (tiendas, secciones) para revisarla fuera. Devuelve solo cuántos hay.',
                'inputSchema' => ['type' => 'object', 'properties' => new stdClass()], 'annotations' => $soloLectura],
            ['name' => 'articulos_fusionar', 'title' => 'Fusionar duplicados',
                'description' => 'Junta dos entradas que son el mismo artículo (p. ej. la misma compra apuntada dos veces): el principal se queda con el historial, fotos y datos de ambos; el otro queda oculto como fusionado (mergedInto), no se borra.',
                'inputSchema' => ['type' => 'object', 'properties' => [
                    'id_principal' => ['type' => 'string'], 'id_otro' => ['type' => 'string'],
                ], 'required' => ['id_principal', 'id_otro']], 'annotations' => $escritura],
            ['name' => 'articulo_estado', 'title' => 'Cambiar el estado',
                'description' => 'Pasa un artículo a pendiente, descartado o sueño imposible (no borra nada).',
                'inputSchema' => ['type' => 'object', 'properties' => [
                    'id' => ['type' => 'string'], 'estado' => ['type' => 'string', 'enum' => ['pendiente', 'descartado', 'sueño imposible']],
                ], 'required' => ['id', 'estado']], 'annotations' => $escritura],
            ['name' => 'articulos_vincular', 'title' => 'Vincular artículos',
                'description' => 'Vincula el mismo artículo de varias tiendas poniéndoles el mismo grupo.',
                'inputSchema' => ['type' => 'object', 'properties' => [
                    'ids' => ['type' => 'array', 'items' => ['type' => 'string']], 'grupo' => ['type' => 'string', 'description' => 'Por defecto, el nombre del primero'],
                ], 'required' => ['ids']], 'annotations' => $escritura],
            ['name' => 'son_distintos', 'title' => 'Marcar como distintos',
                'description' => 'Como «Son distintos» de la app: dos productos que parecían el mismo dejan de salir en Posibles duplicados (se guarda en tu perfil y vale en todos tus aparatos).',
                'inputSchema' => ['type' => 'object', 'properties' => [
                    'id_1' => ['type' => 'string'], 'id_2' => ['type' => 'string'],
                ], 'required' => ['id_1', 'id_2']], 'annotations' => $escritura],
            ['name' => 'tiendas_listar', 'title' => 'Ver tiendas',
                'description' => 'Lista las tiendas guardadas en el comparador con sus portes, envío gratis, país y cupón.',
                'inputSchema' => ['type' => 'object', 'properties' => new stdClass()], 'annotations' => $soloLectura],
        ];
    }

    // ---------- utilidades ----------
    private function uid()
    {
        if ($this->uid) return $this->uid;
        if (!empty($this->cfg['uid'])) return $this->uid = $this->cfg['uid'];
        $p = $this->fs->buscarIgual('profiles', 'email', strtolower($this->cfg['email']));
        if (!$p) throw new Exception('No encuentro tu cuenta del comparador. Pon tu UID en config.php.');
        return $this->uid = $p[0]['id'];
    }

    private function col()
    {
        return 'users/' . $this->uid() . '/items';
    }

    private static function nuevoId()
    {
        return base_convert((string)(int)(microtime(true) * 1000), 10, 36) . substr(base_convert(bin2hex(random_bytes(4)), 16, 36), 0, 5);
    }

    private static function ahora()
    {
        return gmdate('Y-m-d\TH:i:s.000\Z');
    }

    private static function ms()
    {
        return (int)round(microtime(true) * 1000);
    }

    private static function shopKey($s)
    {
        $s = strtolower(trim((string)$s));
        $s = preg_replace('#^https?://#', '', $s);
        $s = preg_replace('#^www\.#', '', $s);
        $s = preg_replace('#/.*$#', '', $s);
        $s = preg_replace('#\.(com|es|net|org|eu|pl|cz|sk|de|fr|it|pt|co\.uk|uk|shop|store)$#', '', $s);
        return preg_replace('#[^a-z0-9]#', '', $s);
    }

    private static function urlKey($u)
    {
        return rtrim(preg_replace('#^https?://(www\.)?#', '', strtolower(trim((string)$u))), '/');
    }

    private static function estadoApp($e)
    {
        $e = strtolower(trim((string)$e));
        $m = ['pendiente' => 'pending', 'comprado' => 'bought', 'descartado' => 'discarded', 'sueño imposible' => 'dream', 'sueno imposible' => 'dream', 'alternativa' => 'alt'];
        return isset($m[$e]) ? $m[$e] : (isset(self::ESTADOS[$e]) ? $e : null);
    }

    private static function num($v)
    {
        if ($v === null || $v === '') return null;
        if (is_string($v)) $v = str_replace(',', '.', preg_replace('/[^0-9,.\-]/', '', $v));
        return is_numeric($v) ? round((float)$v, 2) : null;
    }

    // Pasa los datos recibidos (en castellano) a campos de la app.
    private static function mapear($a)
    {
        $o = [];
        foreach ($a as $k => $v) {
            $c = isset(self::CAMPOS[$k]) ? self::CAMPOS[$k] : (in_array($k, self::CAMPOS, true) ? $k : null);
            if ($c === null) continue;
            if (in_array($c, ['price', 'shipping', 'freeFrom', 'discount'], true)) {
                $v = self::num($v);
                if ($v === null) continue;
            } elseif ($c === 'specs') {
                $v = is_array($v) ? array_map(function ($x) { return is_scalar($x) ? (string)$x : json_encode($x, JSON_UNESCAPED_UNICODE); }, $v) : [];
            } elseif ($c === 'currency') {
                $v = strtoupper(trim((string)$v));
            } elseif (is_string($v)) {
                $v = trim($v);
            }
            $o[$c] = $v;
        }
        // «Mi ficha»: la app se queda con la más reciente de las ofertas del producto
        if (isset($o['myNotes']) || isset($o['myLinks'])) $o['myAt'] = gmdate('Y-m-d\\TH:i:s.000\\Z');
        return $o;
    }

    private static function resumen($i)
    {
        return [
            'id' => $i['id'],
            'producto' => isset($i['product']) ? $i['product'] : '',
            'marca' => isset($i['brand']) ? $i['brand'] : '',
            'tienda' => isset($i['store']) ? $i['store'] : '',
            'precio' => isset($i['price']) ? $i['price'] : null,
            'moneda' => isset($i['currency']) ? $i['currency'] : 'EUR',
            'portes' => isset($i['shipping']) ? $i['shipping'] : null,
            'estado' => self::ESTADOS[isset($i['status']) && isset(self::ESTADOS[$i['status']]) ? $i['status'] : 'pending'],
            'categoria' => trim((isset($i['category']) ? $i['category'] : '') . (empty($i['sub']) ? '' : ' / ' . $i['sub'])),
            'grupo' => isset($i['group']) ? $i['group'] : '',
            'url' => isset($i['url']) ? $i['url'] : '',
        ];
    }

    private function leerItem($id)
    {
        if (!preg_match('/^[A-Za-z0-9_\-]{1,80}$/', (string)$id)) throw new Exception('Identificador no válido.');
        $it = $this->fs->leer($this->col() . '/' . $id);
        if (!$it) throw new Exception('No existe ningún artículo con id ' . $id);
        return $it;
    }

    private function guardarItem($it)
    {
        $it['updatedAt'] = self::ms();
        if (!isset($it['visibleTo'])) $it['visibleTo'] = [];
        if (!isset($it['images'])) $it['images'] = [];
        // La ficha técnica siempre es un mapa (aunque esté vacía), como en la app.
        $it['specs'] = (object)(isset($it['specs']) && is_array($it['specs']) ? $it['specs'] : []);
        $this->fs->guardar($this->col() . '/' . $it['id'], $it);
    }

    private static function apuntarPrecio(&$it)
    {
        if (!isset($it['price']) || $it['price'] === null) return;
        $total = round((float)$it['price'] + (float)(isset($it['shipping']) ? $it['shipping'] : 0), 2);
        $h = isset($it['history']) && is_array($it['history']) ? $it['history'] : [];
        $h[] = ['at' => self::ahora(), 'price' => (float)$it['price'], 'total' => $total, 'avail' => isset($it['availability']) ? (string)$it['availability'] : '', 'src' => 'claude'];
        $it['history'] = $h;
        $it['checkedAt'] = self::ahora();
    }

    // ---------- herramientas ----------
    public function ejecutar($nombre, $a)
    {
        $a = is_array($a) ? $a : [];
        switch ($nombre) {
            case 'ping': return $this->ping();
            case 'articulos_buscar': return $this->buscar($a);
            case 'articulo_leer': return $this->leer($a);
            case 'articulo_crear': return $this->crear($a);
            case 'articulo_editar': return $this->editar($a);
            case 'articulo_comprado': return $this->comprado($a);
            case 'articulo_estado': return $this->estado($a);
            case 'articulos_vincular': return $this->vincular($a);
            case 'articulos_fusionar': return $this->fusionar($a);
            case 'precio_anotar': return $this->anotar($a);
            case 'exportar_copia': return $this->exportar();
            case 'tienda_editar': return $this->tiendaEditar($a);
            case 'son_distintos': return $this->sonDistintos($a);
            case 'tiendas_listar': return $this->tiendas();
        }
        throw new Exception('Herramienta desconocida: ' . $nombre);
    }

    private function ping()
    {
        $items = $this->fs->listar($this->col());
        $porEstado = [];
        foreach ($items as $i) {
            $e = self::ESTADOS[isset($i['status']) && isset(self::ESTADOS[$i['status']]) ? $i['status'] : 'pending'];
            $porEstado[$e] = (isset($porEstado[$e]) ? $porEstado[$e] : 0) + 1;
        }
        return ['ok' => true, 'proyecto' => $this->cfg['proyecto'], 'articulos' => count($items), 'por_estado' => $porEstado];
    }

    private function buscar($a)
    {
        $items = $this->fs->listar($this->col());
        $est = isset($a['estado']) ? $a['estado'] : '';
        $estApp = $est === 'todos' ? null : ($est ? self::estadoApp($est) : '');
        $txt = isset($a['texto']) ? mb_strtolower(trim($a['texto'])) : '';
        $palabras = $txt === '' ? [] : preg_split('/\s+/', $txt);
        $cat = isset($a['categoria']) ? mb_strtolower(trim($a['categoria'])) : '';
        $tienda = isset($a['tienda']) ? self::shopKey($a['tienda']) : '';
        $max = isset($a['max']) ? max(1, min(300, (int)$a['max'])) : 50;
        $out = [];
        foreach ($items as $i) {
            $st = isset($i['status']) ? $i['status'] : 'pending';
            if ($estApp === '' && !in_array($st, ['pending', 'bought'], true)) continue;
            if ($estApp && $st !== $estApp) continue;
            if ($cat && mb_strpos(mb_strtolower((isset($i['category']) ? $i['category'] : '') . ' ' . (isset($i['sub']) ? $i['sub'] : '')), $cat) === false) continue;
            if ($tienda && self::shopKey(isset($i['store']) ? $i['store'] : '') !== $tienda) continue;
            if ($palabras) {
                $heno = mb_strtolower(implode(' ', array_map('strval', array_filter([
                    isset($i['product']) ? $i['product'] : '', isset($i['brand']) ? $i['brand'] : '', isset($i['store']) ? $i['store'] : '',
                    isset($i['group']) ? $i['group'] : '', isset($i['platform']) ? $i['platform'] : '', isset($i['variant']) ? $i['variant'] : '',
                    isset($i['notes']) ? $i['notes'] : '', isset($i['compat']) ? $i['compat'] : '', isset($i['tags']) ? $i['tags'] : '',
                ], 'is_scalar'))));
                $vale = true;
                foreach ($palabras as $p) if (mb_strpos($heno, $p) === false) { $vale = false; break; }
                if (!$vale) continue;
            }
            $out[] = self::resumen($i);
        }
        $total = count($out);
        return ['encontrados' => $total, 'mostrados' => min($total, $max), 'articulos' => array_slice($out, 0, $max)];
    }

    private function leer($a)
    {
        $it = $this->leerItem(isset($a['id']) ? $a['id'] : '');
        $it['fotos'] = count(isset($it['images']) ? $it['images'] : []);
        unset($it['images']);
        return $it;
    }

    private function crear($a)
    {
        $d = self::mapear($a);
        if (empty($d['product']) || empty($d['store'])) throw new Exception('Faltan el producto y la tienda.');
        $existente = null;
        if (!empty($d['url'])) {
            foreach ($this->fs->listar($this->col()) as $i) {
                if (self::shopKey(isset($i['store']) ? $i['store'] : '') === self::shopKey($d['store'])
                    && self::urlKey(isset($i['url']) ? $i['url'] : '') === self::urlKey($d['url'])) {
                    $existente = $i;
                    break;
                }
            }
        }
        if ($existente) {
            $r = $this->editar(['id' => $existente['id'], 'cambios' => $a]);
            $r['aviso'] = 'Ya existía en esa tienda con el mismo enlace: se ha actualizado en lugar de duplicarlo.';
            return $r;
        }
        $it = array_merge([
            'id' => self::nuevoId(), 'product' => '', 'store' => '', 'price' => 0, 'currency' => 'EUR',
            'discount' => 0, 'discountType' => 'eur', 'category' => '', 'status' => 'pending', 'createdAt' => self::ahora(),
        ], $d);
        $est = isset($a['estado']) ? self::estadoApp($a['estado']) : null;
        if ($est === 'dream') $it['status'] = 'dream';
        if (!isset($it['specs'])) $it['specs'] = [];
        $fotos = isset($a['fotos']) && is_array($a['fotos']) ? $a['fotos'] : [];
        $it['images'] = [];
        foreach (array_slice($fotos, 0, 8) as $u) {
            if (preg_match('#^https?://#i', (string)$u)) $it['images'][] = ['u' => (string)$u];
        }
        $it['history'] = [];
        if (!empty($it['price'])) self::apuntarPrecio($it);
        $it['addedBy'] = 'claude';
        $this->guardarItem($it);
        return ['creado' => true, 'articulo' => self::resumen($it)];
    }

    private function editar($a)
    {
        $it = $this->leerItem(isset($a['id']) ? $a['id'] : '');
        $c = isset($a['cambios']) && is_array($a['cambios']) ? $a['cambios'] : [];
        $d = self::mapear($c);
        if (!$d && empty($c['fotos']) && empty($c['quitar_error']) && empty($c['moneda_revisada']) && empty($c['quitar_supuestos'])) throw new Exception('No hay cambios que aplicar.');
        $precioAntes = isset($it['price']) ? (float)$it['price'] : null;
        if (isset($d['specs'])) {
            $d['specs'] = array_merge(isset($it['specs']) ? (array)$it['specs'] : [], $d['specs']);
        }
        $it = array_merge($it, $d);
        if (!empty($c['fotos']) && is_array($c['fotos'])) {
            $imgs = isset($it['images']) && is_array($it['images']) ? $it['images'] : [];
            foreach ($c['fotos'] as $u) if (preg_match('#^https?://#i', (string)$u)) $imgs[] = ['u' => (string)$u];
            $it['images'] = $imgs;
        }
        if (isset($d['price']) && $d['price'] !== $precioAntes) self::apuntarPrecio($it);
        if (isset($d['price']) || !empty($c['quitar_error'])) { $it['checkErr'] = ''; }
        if (!empty($c['moneda_revisada'])) $it['curChecked'] = true;
        if (!empty($c['quitar_supuestos'])) unset($it['inherited']);
        $this->guardarItem($it);
        return ['editado' => true, 'campos' => array_keys($d), 'articulo' => self::resumen($it)];
    }

    private function comprado($a)
    {
        $it = $this->leerItem(isset($a['id']) ? $a['id'] : '');
        $pagado = isset($a['precio_pagado']) ? self::num($a['precio_pagado']) : null;
        if ($pagado === null) $pagado = round((float)(isset($it['price']) ? $it['price'] : 0) + (float)(isset($it['shipping']) ? $it['shipping'] : 0), 2);
        $fecha = !empty($a['fecha']) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $a['fecha']) ? $a['fecha'] . 'T12:00:00.000Z'
            : (!empty($it['boughtAt']) && (isset($it['status']) ? $it['status'] : '') === 'bought' ? $it['boughtAt'] : self::ahora());
        $it['status'] = 'bought';
        $it['boughtAt'] = $fecha;
        $it['paid'] = $pagado;
        if (isset($a['cantidad'])) $it['qty'] = max(1, (int)round((float)$a['cantidad']));
        if (!empty($a['pedido'])) $it['fromOrder'] = trim((string)$a['pedido']);
        if (isset($a['nota'])) $it['buyNote'] = trim((string)$a['nota']);
        $this->guardarItem($it);
        return ['comprado' => true, 'pagado' => $pagado, 'cantidad' => isset($it['qty']) ? $it['qty'] : 1, 'articulo' => self::resumen($it)];
    }

    private function estado($a)
    {
        $it = $this->leerItem(isset($a['id']) ? $a['id'] : '');
        $e = self::estadoApp(isset($a['estado']) ? $a['estado'] : '');
        if (!in_array($e, ['pending', 'discarded', 'dream'], true)) throw new Exception('Estado no válido: usa pendiente, descartado o sueño imposible.');
        if ($e === 'pending') { $it['boughtAt'] = null; $it['paid'] = null; }
        $it['status'] = $e;
        $this->guardarItem($it);
        return ['ok' => true, 'articulo' => self::resumen($it)];
    }

    private function vincular($a)
    {
        $ids = isset($a['ids']) && is_array($a['ids']) ? array_values(array_unique($a['ids'])) : [];
        if (count($ids) < 2) throw new Exception('Hacen falta al menos dos artículos.');
        $items = array_map(function ($id) { return $this->leerItem($id); }, $ids);
        $grupo = !empty($a['grupo']) ? trim($a['grupo']) : (!empty($items[0]['group']) ? $items[0]['group'] : $items[0]['product']);
        foreach ($items as $it) {
            $it['group'] = $grupo;
            $this->guardarItem($it);
        }
        return ['vinculados' => count($items), 'grupo' => $grupo];
    }

    private function tiendaEditar($a)
    {
        $nombre = trim((string)(isset($a['tienda']) ? $a['tienda'] : ''));
        $k = self::shopKey($nombre);
        if ($k === '') throw new Exception('Falta la tienda.');
        $p = $this->fs->leer('profiles/' . $this->uid());
        $shops = $p && isset($p['shops']) && is_array($p['shops']) ? $p['shops'] : [];
        $rec = isset($shops[$k]) && is_array($shops[$k]) ? $shops[$k] : [];
        unset($rec['deleted']);
        if (empty($rec['name'])) $rec['name'] = $nombre;
        $map = ['portes' => 'shipping', 'envio_gratis_desde' => 'freeFrom', 'pais' => 'country', 'cupon' => 'code', 'notas' => 'notes', 'web' => 'url'];
        foreach ($map as $es => $en) if (isset($a[$es]) && $a[$es] !== '') $rec[$en] = in_array($en, ['shipping', 'freeFrom'], true) ? (float)$a[$es] : trim((string)$a[$es]);
        if (isset($a['siempre_gratis'])) $rec['freeAlways'] = $a['siempre_gratis'] ? '1' : '';
        if (isset($a['segun_peso'])) $rec['shipMode'] = $a['segun_peso'] ? 'weight' : '';
        if (isset($a['envia'])) $rec['ships'] = $a['envia'] ? 'si' : 'no';
        $rec['updatedAt'] = self::ms();
        $this->fs->guardarCampo('profiles/' . $this->uid(), 'shops.`' . $k . '`', $rec);
        return ['ok' => true, 'clave' => $k, 'ficha' => $rec];
    }

    // Igual que la app: key(groupName(it)) (js/02) y pairK (js/05).
    private static function claveGrupo($it)
    {
        $t = function ($v) { return trim((string)$v); };
        $g = $t(isset($it['group']) ? $it['group'] : '');
        if ($g === '') $g = implode(' · ', array_values(array_filter([$t(isset($it['product']) ? $it['product'] : ''), $t(isset($it['variant']) ? $it['variant'] : '')], 'strlen')));
        if ($g === '') $g = 'Sin nombre';
        return preg_replace('/\s+/u', ' ', mb_strtolower($g, 'UTF-8'));
    }

    private function sonDistintos($a)
    {
        $x = $this->leerItem(isset($a['id_1']) ? $a['id_1'] : '');
        $y = $this->leerItem(isset($a['id_2']) ? $a['id_2'] : '');
        $k = [self::claveGrupo($x), self::claveGrupo($y)];
        if ($k[0] === $k[1]) throw new Exception('Los dos están en la misma ficha (mismo grupo): no son un posible duplicado.');
        sort($k, SORT_STRING);
        $par = implode('||', $k);
        $p = $this->fs->leer('profiles/' . $this->uid());
        $ns = $p && isset($p['notSame']) && is_array($p['notSame']) ? array_values($p['notSame']) : [];
        if (!in_array($par, $ns, true)) { $ns[] = $par; $this->fs->guardarCampo('profiles/' . $this->uid(), 'notSame', $ns); }
        return ['ok' => true, 'par' => $par, 'total' => count($ns)];
    }

    private function exportar()
    {
        $items = $this->fs->listar($this->col());
        $perfil = $this->fs->leer('profiles/' . $this->uid());
        $dir = dirname(__DIR__) . '/privado';
        $f = $dir . '/copia-revision.json';
        file_put_contents($f, json_encode(['items' => $items, 'profile' => $perfil, 'at' => self::ahora()], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
        @chmod($f, 0600);
        return ['ok' => true, 'articulos' => count($items), 'archivo' => 'privado/copia-revision.json', 'bytes' => filesize($f)];
    }

    // Igual que «Anotar precio» de la app (js/21): src 'manual', mismo día se sustituye.
    private function anotar($a)
    {
        $it = $this->leerItem(isset($a['id']) ? $a['id'] : '');
        $p = self::num(isset($a['precio']) ? $a['precio'] : null);
        if ($p === null || $p <= 0) throw new Exception('Falta un precio válido.');
        $f = isset($a['fecha']) ? (string)$a['fecha'] : '';
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $f)) throw new Exception('La fecha va como AAAA-MM-DD.');
        if (strtotime($f) > time() + 86400) throw new Exception('La fecha no puede ser futura.');
        $at = $f . 'T12:00:00.000Z';
        $port = isset($a['portes']) ? self::num($a['portes']) : null;
        $e = ['at' => $at, 'price' => round($p, 2), 'total' => round($p + ($port !== null ? $port : (float)(isset($it['shipping']) ? $it['shipping'] : 0)), 2),
            'avail' => isset($a['disponibilidad']) ? (string)$a['disponibilidad'] : '', 'src' => 'manual'];
        $h = array_values(array_filter(isset($it['history']) ? (array)$it['history'] : [], function ($x) use ($f) {
            return !(is_array($x) && (isset($x['src']) ? $x['src'] : '') === 'manual' && substr((string)$x['at'], 0, 10) === $f);
        }));
        $ultimo = 0;
        foreach ($h as $x) if (is_array($x) && !empty($x['at'])) $ultimo = max($ultimo, strtotime($x['at']));
        $h[] = $e;
        usort($h, function ($x, $y) { return strtotime($x['at']) - strtotime($y['at']); });
        $it['history'] = $h;
        $actual = strtotime($at) >= $ultimo;
        if ($actual) { $it['price'] = round($p, 2); $it['manualAt'] = $at; $it['checkedAt'] = self::ahora(); }
        $this->guardarItem($it);
        return ['anotado' => true, 'precio_actual' => $actual, 'registros' => count($h), 'articulo' => self::resumen($it)];
    }

    // Igual que fuseItems de la app (js/05): historial y fotos juntos, datos vacíos rellenados; el otro, descartado con mergedInto.
    private function fusionar($a)
    {
        $k = $this->leerItem(isset($a['id_principal']) ? $a['id_principal'] : '');
        $o = $this->leerItem(isset($a['id_otro']) ? $a['id_otro'] : '');
        if ($k['id'] === $o['id']) throw new Exception('Son el mismo artículo.');
        $h = [];
        foreach (array_merge(isset($k['history']) ? (array)$k['history'] : [], isset($o['history']) ? (array)$o['history'] : []) as $x) {
            if (is_array($x) && !empty($x['at'])) $h[$x['at'] . '|' . (isset($x['price']) ? $x['price'] : '')] = $x;
        }
        uasort($h, function ($x, $y) { return strcmp((string)$x['at'], (string)$y['at']); });
        $k['history'] = array_values($h);
        $im = isset($k['images']) ? (array)$k['images'] : [];
        $vistas = array_map(function ($v) { return json_encode($v); }, $im);
        foreach (isset($o['images']) ? (array)$o['images'] : [] as $v) if (!in_array(json_encode($v), $vistas, true)) $im[] = $v;
        $k['images'] = $im;
        foreach (['url', 'brand', 'variant', 'sku', 'mpn', 'ean', 'platform', 'compat', 'size', 'color', 'sub', 'category', 'description', 'code', 'availability', 'group'] as $f) {
            if (trim((string)(isset($k[$f]) && is_scalar($k[$f]) ? $k[$f] : '')) === '' && isset($o[$f]) && is_scalar($o[$f]) && trim((string)$o[$f]) !== '') $k[$f] = $o[$f];
        }
        $nk = trim((string)(isset($k['notes']) ? $k['notes'] : ''));
        $no = trim((string)(isset($o['notes']) ? $o['notes'] : ''));
        if ($no !== '' && mb_strpos($nk, $no) === false) $k['notes'] = trim($nk . "\n" . $no);
        if (!empty($o['specs'])) $k['specs'] = array_merge((array)$o['specs'], isset($k['specs']) ? (array)$k['specs'] : []);
        $o['status'] = 'discarded';
        $o['discardedAt'] = self::ahora();
        $o['discardReason'] = 'fusionado con la otra entrada de ' . (isset($k['store']) ? $k['store'] : 'la tienda');
        $o['mergedInto'] = $k['id'];
        $this->guardarItem($k);
        $this->guardarItem($o);
        return ['fusionado' => true, 'queda' => self::resumen($k), 'oculto' => $o['id']];
    }

    private function tiendas()
    {
        $p = $this->fs->leer('profiles/' . $this->uid());
        $s = $p && isset($p['shops']) && is_array($p['shops']) ? $p['shops'] : [];
        $o = [];
        foreach ($s as $k => $t) {
            if (!is_array($t)) continue;
            $o[] = array_filter([
                'clave' => $k, 'nombre' => isset($t['name']) ? $t['name'] : '', 'web' => isset($t['url']) ? $t['url'] : '',
                'temas' => isset($t['topics']) ? $t['topics'] : '', 'pais' => isset($t['country']) ? $t['country'] : '',
                'envia' => isset($t['ships']) ? $t['ships'] : '', 'portes' => isset($t['shipping']) ? $t['shipping'] : '',
                'envio_gratis_desde' => isset($t['freeFrom']) ? $t['freeFrom'] : '', 'pedido_minimo' => isset($t['minOrder']) ? $t['minOrder'] : '',
                'cupon' => isset($t['code']) ? $t['code'] : '', 'plazo' => isset($t['days']) ? $t['days'] : '',
                'valoracion' => isset($t['rating']) ? $t['rating'] : '', 'notas' => isset($t['notes']) ? $t['notes'] : '',
            ], function ($v) { return $v !== '' && $v !== false && $v !== null; });
        }
        return ['tiendas' => count($o), 'lista' => $o];
    }
}
