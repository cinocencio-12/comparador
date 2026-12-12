# Conector Comparador

Conector MCP para que Claude lea y escriba en el Comparador (Firebase **comparador12**).
Es **independiente del conector12s**: carpeta, clave, token y dirección propios. No toca nada del conector12s.

## Qué puede hacer Claude con él
- `ping`: comprobar que llega a Firebase y cuántos artículos hay.
- `articulos_buscar`: buscar por texto, categoría, tienda o estado.
- `articulo_leer`: ver un artículo completo (ficha técnica, historial…).
- `articulo_crear`: añadir un artículo. Si ya existe en la misma tienda con el mismo enlace, lo actualiza en vez de duplicarlo.
- `articulo_editar`: cambiar datos (la ficha técnica se combina; si cambia el precio, se apunta en el historial).
- `articulo_comprado`: marcar como comprado (precio pagado y fecha).
- `articulo_estado`: pasar a pendiente, descartado o sueño imposible. **No borra nada.**
- `articulos_vincular`: vincular el mismo artículo de varias tiendas.
- `tiendas_listar`: ver las fichas de tiendas.

Escribe con el mismo formato que la app, así que el móvil recoge los cambios solo al abrirla.

## Despliegue automático
Cada cambio en esta carpeta que se sube a GitHub se publica solo en OVH (`.github/workflows/conector-comparador.yml`, por SFTP).
El workflow crea `config.php` y `privado/clave-servicio.json` a partir de los secretos del repositorio; nunca están en el código.

Secretos (GitHub → Settings → Secrets and variables → Actions), una sola vez:
- `OVH_SFTP_USER` y `OVH_SFTP_PASSWORD`: acceso SFTP del alojamiento de OVH.
- `FIREBASE_CLAVE`: contenido completo del `.json` de la cuenta de servicio (Firebase → comparador12 → Configuración → Cuentas de servicio → Generar nueva clave privada).
- `CONECTOR_TOKEN`: token secreto de la dirección (32+ letras y números).
- `COMPARADOR_EMAIL`: correo de la cuenta del comparador.
- Opcionales: `OVH_SFTP_HOST` (por defecto ssh.cluster103.hosting.ovh.net) y `OVH_DESTINO` (por defecto www/conector-comparador).

Después, en Claude: Ajustes → Conectores → Añadir conector personalizado, con la dirección
`https://<dominio del alojamiento>/conector-comparador/mcp/<CONECTOR_TOKEN>`.

## Seguridad
- Quien tenga la dirección completa (con el token) puede leer y cambiar tus artículos: no la compartas. Si se filtra, cambia el token en `config.php` y vuelve a añadir el conector.
- La clave de la cuenta de servicio da acceso de administrador a Firestore: solo en `privado/`, que el `.htaccess` bloquea.
- El conector solo trabaja sobre **tu** cuenta (`users/{tu uid}/items`) y nunca borra artículos.
