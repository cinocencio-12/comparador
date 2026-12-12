<?php
// Conector Comparador · configuración. Copia este archivo como config.php y rellénalo.
// config.php y la clave .json NO se suben nunca a GitHub.
return [
    // Token secreto de la dirección del conector (mínimo 32 caracteres). Genera uno nuevo, por ejemplo:
    //   php -r "echo bin2hex(random_bytes(24));"
    'token' => 'CAMBIA_ESTO_POR_UN_TOKEN_LARGO_Y_ALEATORIO',
    // Proyecto de Firebase del comparador
    'proyecto' => 'comparador12',
    // Ruta a la clave de la cuenta de servicio (descargada de Firebase). Mejor fuera de la carpeta pública.
    'clave_servicio' => __DIR__ . '/privado/clave-servicio.json',
    // Archivo donde se guarda el permiso temporal de Google (se crea solo)
    'cache_token' => __DIR__ . '/privado/token.cache',
    // Tu cuenta del comparador: con el correo se localiza tu UID solo. Si lo prefieres, pon el UID directamente.
    'email' => 'tu-correo@ejemplo.com',
    'uid' => '',
];
