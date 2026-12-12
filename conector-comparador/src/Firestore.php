<?php
// Conector Comparador · Firestore.php
// Acceso a Firestore por su API REST con una cuenta de servicio (sin librerías externas).
// Compatible con PHP 7.4 y superiores.

class Firestore
{
    private $proyecto;
    private $sa;
    private $cacheToken;

    public function __construct($proyecto, $rutaClave, $cacheToken)
    {
        $this->proyecto = $proyecto;
        $json = @file_get_contents($rutaClave);
        if ($json === false) {
            throw new Exception('No encuentro la clave de la cuenta de servicio en ' . $rutaClave);
        }
        $this->sa = json_decode($json, true);
        if (!$this->sa || empty($this->sa['client_email']) || empty($this->sa['private_key'])) {
            throw new Exception('La clave de la cuenta de servicio no es válida.');
        }
        $this->cacheToken = $cacheToken;
    }

    // ---------- autenticación ----------
    private static function b64url($s)
    {
        return rtrim(strtr(base64_encode($s), '+/', '-_'), '=');
    }

    private function token()
    {
        if (is_file($this->cacheToken)) {
            $c = json_decode((string)@file_get_contents($this->cacheToken), true);
            if ($c && !empty($c['t']) && $c['exp'] > time() + 120) {
                return $c['t'];
            }
        }
        $ahora = time();
        $cab = self::b64url(json_encode(['alg' => 'RS256', 'typ' => 'JWT']));
        $cuerpo = self::b64url(json_encode([
            'iss' => $this->sa['client_email'],
            'scope' => 'https://www.googleapis.com/auth/datastore',
            'aud' => 'https://oauth2.googleapis.com/token',
            'iat' => $ahora,
            'exp' => $ahora + 3600,
        ]));
        $firma = '';
        if (!openssl_sign($cab . '.' . $cuerpo, $firma, $this->sa['private_key'], 'sha256WithRSAEncryption')) {
            throw new Exception('No se pudo firmar con la clave de la cuenta de servicio.');
        }
        $jwt = $cab . '.' . $cuerpo . '.' . self::b64url($firma);
        $r = $this->http('POST', 'https://oauth2.googleapis.com/token', http_build_query([
            'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
            'assertion' => $jwt,
        ]), ['Content-Type: application/x-www-form-urlencoded'], false);
        if (empty($r['access_token'])) {
            throw new Exception('Google no ha dado acceso a Firestore.');
        }
        @file_put_contents($this->cacheToken, json_encode(['t' => $r['access_token'], 'exp' => $ahora + (int)$r['expires_in']]), LOCK_EX);
        @chmod($this->cacheToken, 0600);
        return $r['access_token'];
    }

    private function http($metodo, $url, $cuerpo = null, $cabeceras = [], $conToken = true)
    {
        if ($conToken) {
            $cabeceras[] = 'Authorization: Bearer ' . $this->token();
            $cabeceras[] = 'Content-Type: application/json';
        }
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_CUSTOMREQUEST => $metodo,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => $cabeceras,
            CURLOPT_TIMEOUT => 25,
        ]);
        if ($cuerpo !== null) {
            curl_setopt($ch, CURLOPT_POSTFIELDS, $cuerpo);
        }
        $res = curl_exec($ch);
        $cod = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $err = curl_error($ch);
        curl_close($ch);
        if ($res === false) {
            throw new Exception('Error de conexión con Google: ' . $err);
        }
        $j = json_decode($res, true);
        if ($cod === 404) {
            return null;
        }
        if ($cod >= 300) {
            $msg = isset($j['error']['message']) ? $j['error']['message'] : ('HTTP ' . $cod);
            throw new Exception('Firestore: ' . $msg);
        }
        return $j;
    }

    private function base()
    {
        return 'https://firestore.googleapis.com/v1/projects/' . rawurlencode($this->proyecto) . '/databases/(default)/documents';
    }

    private static function ruta($ruta)
    {
        return implode('/', array_map('rawurlencode', explode('/', $ruta)));
    }

    // ---------- conversión de valores ----------
    public static function aValor($v)
    {
        if ($v === null) return ['nullValue' => null];
        if (is_bool($v)) return ['booleanValue' => $v];
        if (is_int($v)) return ['integerValue' => (string)$v];
        if (is_float($v)) return ['doubleValue' => $v];
        if (is_string($v)) return ['stringValue' => $v];
        if (is_object($v)) return ['mapValue' => ['fields' => self::aCampos((array)$v)]];
        if (is_array($v)) {
            if ($v === [] ) return ['arrayValue' => new stdClass()];
            if (array_keys($v) === range(0, count($v) - 1)) {
                return ['arrayValue' => ['values' => array_map([self::class, 'aValor'], $v)]];
            }
            return ['mapValue' => ['fields' => self::aCampos($v)]];
        }
        return ['stringValue' => (string)$v];
    }

    public static function aCampos($datos)
    {
        $f = [];
        foreach ($datos as $k => $v) {
            $f[(string)$k] = self::aValor($v);
        }
        return $f ?: new stdClass();
    }

    public static function deValor($v)
    {
        if (array_key_exists('nullValue', $v)) return null;
        if (isset($v['booleanValue'])) return (bool)$v['booleanValue'];
        if (isset($v['integerValue'])) return (int)$v['integerValue'];
        if (isset($v['doubleValue'])) return (float)$v['doubleValue'];
        if (isset($v['stringValue'])) return $v['stringValue'];
        if (isset($v['timestampValue'])) return $v['timestampValue'];
        if (isset($v['arrayValue'])) {
            return array_map([self::class, 'deValor'], isset($v['arrayValue']['values']) ? $v['arrayValue']['values'] : []);
        }
        if (isset($v['mapValue'])) {
            return self::deCampos(isset($v['mapValue']['fields']) ? $v['mapValue']['fields'] : []);
        }
        return null;
    }

    public static function deCampos($campos)
    {
        $o = [];
        foreach ($campos as $k => $v) {
            $o[$k] = self::deValor($v);
        }
        return $o;
    }

    private static function deDoc($d)
    {
        $o = self::deCampos(isset($d['fields']) ? $d['fields'] : []);
        $partes = explode('/', $d['name']);
        $o['id'] = end($partes);
        return $o;
    }

    // ---------- operaciones ----------
    public function leer($ruta)
    {
        $r = $this->http('GET', $this->base() . '/' . self::ruta($ruta));
        return $r ? self::deDoc($r) : null;
    }

    public function listar($coleccion)
    {
        $todos = [];
        $pag = '';
        do {
            $url = $this->base() . '/' . self::ruta($coleccion) . '?pageSize=300' . ($pag ? '&pageToken=' . rawurlencode($pag) : '');
            $r = $this->http('GET', $url);
            foreach ((isset($r['documents']) ? $r['documents'] : []) as $d) {
                $todos[] = self::deDoc($d);
            }
            $pag = isset($r['nextPageToken']) ? $r['nextPageToken'] : '';
        } while ($pag);
        return $todos;
    }

    // Escribe el documento entero (igual que hace la app con set()).
    public function guardar($ruta, $datos)
    {
        unset($datos['id']);
        $this->http('PATCH', $this->base() . '/' . self::ruta($ruta), json_encode(['fields' => self::aCampos($datos)]));
    }

    // Cambia solo un campo (p. ej. shops.`clave`) sin tocar el resto del documento.
    public function guardarCampo($ruta, $campo, $valor)
    {
        $url = $this->base() . '/' . self::ruta($ruta) . '?updateMask.fieldPaths=' . rawurlencode($campo);
        $partes = explode('.', $campo);
        $obj = $valor;
        for ($i = count($partes) - 1; $i >= 0; $i--) $obj = [trim($partes[$i], '`') => $obj];
        $this->http('PATCH', $url, json_encode(['fields' => self::aCampos($obj)]));
    }

    public function buscarIgual($coleccion, $campo, $valor)
    {
        $q = ['structuredQuery' => [
            'from' => [['collectionId' => $coleccion]],
            'where' => ['fieldFilter' => ['field' => ['fieldPath' => $campo], 'op' => 'EQUAL', 'value' => self::aValor($valor)]],
            'limit' => 5,
        ]];
        $r = $this->http('POST', $this->base() . ':runQuery', json_encode($q));
        $o = [];
        foreach ((array)$r as $fila) {
            if (!empty($fila['document'])) $o[] = self::deDoc($fila['document']);
        }
        return $o;
    }
}
