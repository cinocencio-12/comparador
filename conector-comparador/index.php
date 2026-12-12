<?php
// Conector Comparador · index.php
// Servidor MCP (HTTP, JSON-RPC 2.0) para que Claude lea y escriba en el Comparador (Firebase comparador12).
// Dirección para Claude: https://TU-DOMINIO/conector-comparador/mcp/<TOKEN>
// Independiente del conector12s: no comparte archivos, claves ni configuración con él.

declare(strict_types=0);
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$cfg = @include __DIR__ . '/config.php';
if (!is_array($cfg)) {
    http_response_code(500);
    echo json_encode(['error' => 'Falta config.php']);
    exit;
}

// Acceso: solo con el token secreto de la dirección (o cabecera Authorization: Bearer).
$token = isset($_GET['t']) ? (string)$_GET['t'] : '';
if ($token === '' && !empty($_SERVER['HTTP_AUTHORIZATION']) && stripos($_SERVER['HTTP_AUTHORIZATION'], 'Bearer ') === 0) {
    $token = trim(substr($_SERVER['HTTP_AUTHORIZATION'], 7));
}
if (strlen($cfg['token']) < 32 || !hash_equals($cfg['token'], $token)) {
    usleep(300000);
    http_response_code(404);
    echo json_encode(['error' => 'No encontrado']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    echo json_encode(['error' => 'Usa POST']);
    exit;
}

require __DIR__ . '/src/Firestore.php';
require __DIR__ . '/src/Herramientas.php';

$entrada = json_decode((string)file_get_contents('php://input'), true);
if (!is_array($entrada)) {
    echo json_encode(['jsonrpc' => '2.0', 'id' => null, 'error' => ['code' => -32700, 'message' => 'JSON no válido']]);
    exit;
}

function responder($msg, $cfg)
{
    $id = array_key_exists('id', $msg) ? $msg['id'] : null;
    $metodo = isset($msg['method']) ? $msg['method'] : '';
    $p = isset($msg['params']) && is_array($msg['params']) ? $msg['params'] : [];
    if ($id === null) return null; // notificaciones (p. ej. notifications/initialized): sin respuesta
    $ok = function ($r) use ($id) { return ['jsonrpc' => '2.0', 'id' => $id, 'result' => $r]; };
    switch ($metodo) {
        case 'initialize':
            $ver = isset($p['protocolVersion']) ? $p['protocolVersion'] : '2025-06-18';
            return $ok([
                'protocolVersion' => $ver,
                'capabilities' => ['tools' => ['listChanged' => false]],
                'serverInfo' => ['name' => 'conector-comparador', 'title' => 'Conector Comparador', 'version' => '1.0.0'],
                'instructions' => 'Conector del Comparador de Carlos (Firebase comparador12). Busca antes de crear para no duplicar; '
                    . 'para accesorios rellena aplica_a; usa las categorías de la app (Pistolas, Cargadores, Piezas externas, Equipamiento…). No borra nada: para quitar un artículo, descártalo.',
            ]);
        case 'ping':
            return $ok(new stdClass());
        case 'tools/list':
            return $ok(['tools' => Herramientas::lista()]);
        case 'tools/call':
            try {
                $fs = new Firestore($cfg['proyecto'], $cfg['clave_servicio'], $cfg['cache_token']);
                $h = new Herramientas($fs, $cfg);
                $r = $h->ejecutar(isset($p['name']) ? $p['name'] : '', isset($p['arguments']) ? $p['arguments'] : []);
                return $ok(['content' => [['type' => 'text', 'text' => json_encode($r, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT)]], 'isError' => false]);
            } catch (Throwable $e) {
                return $ok(['content' => [['type' => 'text', 'text' => 'Error: ' . $e->getMessage()]], 'isError' => true]);
            }
    }
    return ['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => -32601, 'message' => 'Método no disponible: ' . $metodo]];
}

$lote = isset($entrada[0]);
$salida = [];
foreach ($lote ? $entrada : [$entrada] as $m) {
    $r = responder(is_array($m) ? $m : [], $cfg);
    if ($r !== null) $salida[] = $r;
}
if (!$salida) {
    http_response_code(202);
    exit;
}
echo json_encode($lote ? $salida : $salida[0], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
