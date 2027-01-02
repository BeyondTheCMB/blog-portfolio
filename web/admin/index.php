<?php
/* El editor de la web: entrar, ver la lista de artículos, escribir, subir imágenes y publicar.
   Todo se guarda en DATOS (ver lib/contenido.php), fuera de la carpeta de la web. */
require dirname(__DIR__) . '/lib/contenido.php';
require dirname(__DIR__) . '/lib/sesion.php';

header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
header('X-Frame-Options: DENY');
header('Referrer-Policy: same-origin');

const VACIO = "---\ntipo: Artículo\nsección: Cuántica\nestado: borrador\n---\n";

function responder(array $datos, int $codigo = 200): never {
  http_response_code($codigo);
  header('Content-Type: application/json');
  echo json_encode($datos, JSON_UNESCAPED_UNICODE);
  exit;
}

function ir(string $a): never {
  header("Location: $a", true, 303);
  exit;
}

/* Escribe el archivo entero en otro sitio y luego lo cambia, para que nunca quede a medias */
function escribir(string $archivo, string $contenido): bool {
  $previo = $archivo . '.' . bin2hex(random_bytes(4));
  return file_put_contents($previo, $contenido) === strlen($contenido) && rename($previo, $archivo);
}

/* La primera vez crea la carpeta de datos y copia en ella los artículos que vienen en GitHub */
function preparar(): bool {
  foreach (['', '/img', '/sesiones', '/papelera'] as $c) {
    if (!is_dir(DATOS . $c) && !@mkdir(DATOS . $c, 0700)) return false;
  }
  file_put_contents(DATOS . '/.htaccess', "Require all denied\n");
  if (!is_dir(DATOS . '/articulos')) {
    $previa = DATOS . '/articulos-copia';
    if (!is_dir($previa) && !mkdir($previa, 0700)) return false;
    foreach (glob(dirname(__DIR__) . '/articulos/*.md') as $f) copy($f, $previa . '/' . basename($f));
    rename($previa, DATOS . '/articulos');
  }
  return true;
}

/* Las fichas «En WordPress» cuyo artículo ya está adaptado en web/articulos/. Nunca incluye nada que ya tenga texto.
   Cada una sale con el contenido listo para guardar: lo que la ficha ya tuviera relleno manda sobre lo de GitHub */
function por_traer(): array {
  $salida = [];
  foreach (lista() as $a) {
    $archivo = dirname(__DIR__) . "/articulos/$a[nombre].md";
    if ($a['texto'] !== '' || !is_file($archivo)) continue;
    $listo = interpretar($a['nombre'], file_get_contents($archivo));
    if (!$listo || $listo['texto'] === '') continue;
    $cabecera = '';
    foreach (CAMPOS as $campo => $rotulo) {
      $valor = $a[$campo] !== '' ? $a[$campo] : $listo[$campo];
      if ($valor !== '') $cabecera .= "$rotulo: $valor\n";
    }
    $salida[$a['nombre']] = "---\n$cabecera---\n\n$listo[texto]\n";
  }
  return $salida;
}

/* Como mucho diez intentos fallidos cada cuarto de hora desde la misma conexión */
function intentos(bool $fallo = false): int {
  $archivo = DATOS . '/intentos.json';
  $todos = is_file($archivo) ? (json_decode(file_get_contents($archivo), true) ?: []) : [];
  $todos = array_filter($todos, fn($i) => $i[0] > time() - 900);
  $yo = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '');
  if ($fallo) {
    $todos[] = [time(), $yo];
    escribir($archivo, json_encode(array_values($todos)));
    sleep(1);
  }
  return count(array_filter($todos, fn($i) => $i[1] === $yo));
}

$error = '';
$post = $_SERVER['REQUEST_METHOD'] === 'POST';
$accion = (string) ($_GET['accion'] ?? '');

// Solo se aceptan cambios pedidos desde la propia web
if ($post && parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_HOST) !== explode(':', $_SERVER['HTTP_HOST'])[0]) {
  responder(['error' => 'Petición de otra web.'], 403);
}

if ($post && !dentro() && ($accion === 'entrar' || $accion === 'crear')) {
  $clave = (string) ($_POST['clave'] ?? '');
  if (is_dir(DATOS) && intentos() >= 10) {
    $error = 'Demasiados intentos. Prueba otra vez dentro de un cuarto de hora.';
  } elseif ($accion === 'crear' && clave() === '') {
    if (!hash_equals(INSTALACION, hash('sha256', trim((string) ($_POST['codigo'] ?? ''))))) {
      if (is_dir(DATOS)) intentos(true); else sleep(1);
      $error = 'El código de instalación no es correcto.';
    } elseif (mb_strlen($clave) < 10) {
      $error = 'La contraseña tiene que tener al menos 10 caracteres.';
    } elseif ($clave !== ($_POST['repetida'] ?? '')) {
      $error = 'Las dos contraseñas no coinciden.';
    } elseif (!preparar() || !escribir(DATOS . '/clave.php', '<?php return ' . var_export(password_hash($clave, PASSWORD_DEFAULT), true) . ";\n")) {
      $error = 'El servidor no deja crear la carpeta de datos. Díselo a Claude.';
    } else {
      entrar();
      ir('/admin/');
    }
  } elseif ($accion === 'entrar' && clave() !== '') {
    if (password_verify($clave, clave())) {
      entrar();
      ir('/admin/');
    }
    intentos(true);
    $error = 'Esa no es la contraseña.';
  }
}

if (!dentro()) {
  if ($post && !in_array($accion, ['entrar', 'crear'], true)) responder(['error' => 'La sesión ha caducado. Entra en /admin en otra pestaña y vuelve a guardar: el texto sigue aquí.'], 401);
  require __DIR__ . '/entrada.php';
  exit;
}

if ($post && $accion === 'salir') {
  $_SESSION = [];
  session_destroy();
  ir('/admin/');
}

if ($post && $accion === 'guardar') {
  $d = json_decode(file_get_contents('php://input'), true);
  $nombre = (string) ($d['nombre'] ?? '');
  $antes = (string) ($d['antes'] ?? '');
  $raiz = dirname(__DIR__);
  if (!preg_match('/^[a-z0-9]+(-[a-z0-9]+)*$/D', $nombre) || strlen($nombre) > 120) {
    responder(['error' => 'La dirección solo puede llevar minúsculas sin tildes, números y guiones.'], 422);
  }
  if (is_dir("$raiz/$nombre") || isset(LISTADOS[$nombre])) responder(['error' => 'Esa dirección ya la usa la web. Elige otra.'], 422);
  $actual = $antes === '' ? null : leer($antes);
  if ($nombre !== $antes && leer($nombre)) responder(['error' => 'Ya hay otro artículo con esa dirección. Elige otra.'], 422);
  if ($nombre !== $antes && $actual && !$actual['borrador']) responder(['error' => 'Un artículo publicado no puede cambiar de dirección: los enlaces dejarían de funcionar.'], 422);
  $cabecera = '';
  foreach (CAMPOS as $campo => $rotulo) {
    $valor = trim(preg_replace('/\s+/u', ' ', (string) ($d['datos'][$campo] ?? '')));
    // Las ideas se apuntan aunque estén vacías: así se sabe que se han quitado a propósito
    if ($valor !== '' || (in_array($campo, IDEAS, true) && isset($d['datos'][$campo]))) $cabecera .= "$rotulo: $valor\n";
  }
  $md = "---\n$cabecera---\n\n" . trim(str_replace("\r", '', (string) ($d['texto'] ?? ''))) . "\n";
  $nuevo = interpretar($nombre, $md);
  if (!$nuevo) responder(['error' => 'No se ha podido guardar: falta algún dato.'], 422);
  if (!$nuevo['borrador']) {
    foreach (['titulo' => 'el título', 'imagen' => 'la imagen', 'fecha' => 'la fecha', 'descripcion corta' => 'la descripción corta'] as $campo => $que) {
      if ($nuevo[$campo] === '') responder(['error' => "Para publicarlo falta $que."], 422);
    }
    if (fecha($nuevo['fecha']) === '') responder(['error' => 'La fecha no es correcta.'], 422);
    // Una ficha del WordPress se puede retocar sin texto; un artículo nuevo, no
    if ($nuevo['texto'] === '' && !($actual && $actual['texto'] === '' && !$actual['borrador'])) responder(['error' => 'Para publicarlo falta el texto.'], 422);
  }
  if (!escribir(DATOS . "/articulos/$nombre.md", $md)) responder(['error' => 'El servidor no ha podido guardar el archivo.'], 500);
  if ($actual && $nombre !== $antes) unlink(DATOS . "/articulos/$antes.md");
  responder(['nombre' => $nombre, 'enlace' => $nuevo['enlace']]);
}

if ($post && $accion === 'traer') {
  foreach (por_traer() as $nombre => $md) escribir(DATOS . "/articulos/$nombre.md", $md);
  ir('/admin/');
}

if ($post && $accion === 'imagen') {
  $f = $_FILES['imagen'] ?? null;
  if (!$f || $f['error'] !== UPLOAD_ERR_OK) responder(['error' => 'La imagen no ha llegado bien. Puede que pese demasiado.'], 422);
  $tipos = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp', IMAGETYPE_GIF => 'gif'];
  $ext = $tipos[@getimagesize($f['tmp_name'])[2] ?? 0] ?? '';
  if ($ext === '') responder(['error' => 'Solo se pueden subir imágenes JPG, PNG, WebP o GIF.'], 422);
  $base = strtr(sencillo(pathinfo($f['name'], PATHINFO_FILENAME)), ['ñ' => 'n', 'ü' => 'u', 'ç' => 'c', 'à' => 'a', 'è' => 'e', 'ò' => 'o']);
  $base = substr(trim(preg_replace('/[^a-z0-9]+/', '-', $base), '-'), 0, 60) ?: 'imagen';
  for ($n = 1, $nombre = "$base.$ext"; is_file(DATOS . "/img/$nombre") || is_file(dirname(__DIR__) . "/img/$nombre");) $nombre = $base . '-' . ++$n . ".$ext";
  if (!move_uploaded_file($f['tmp_name'], DATOS . "/img/$nombre")) responder(['error' => 'El servidor no ha podido guardar la imagen.'], 500);
  responder(['nombre' => $nombre]);
}

if ($post && $accion === 'borrar') {
  $a = leer((string) ($_POST['nombre'] ?? ''));
  if ($a) rename(DATOS . "/articulos/$a[nombre].md", DATOS . "/papelera/$a[nombre]-" . date('Ymd-His') . '.md');
  ir('/admin/');
}

if ($accion === 'copia') {
  $zip = new ZipArchive();
  $archivo = tempnam(sys_get_temp_dir(), 'copia');
  $zip->open($archivo, ZipArchive::OVERWRITE);
  foreach (['articulos', 'img'] as $c) {
    foreach (glob(DATOS . "/$c/*") as $f) $zip->addFile($f, "$c/" . basename($f));
  }
  $zip->close();
  header('Content-Type: application/zip');
  header('Content-Disposition: attachment; filename="beyondthecmb-' . date('Y-m-d') . '.zip"');
  readfile($archivo);
  unlink($archivo);
  exit;
}

if ($accion === 'nuevo' || $accion === 'editar') {
  $a = $accion === 'nuevo' ? interpretar('', VACIO) : leer((string) ($_GET['a'] ?? ''));
  if (!$a) ir('/admin/');
  if ($accion === 'nuevo') $a['fecha'] = date('Y-m-d');
  $editar = true;
  require dirname(__DIR__) . '/partes/pagina-articulo.php';
  exit;
}

$articulos = lista(true);
require __DIR__ . '/lista.php';
