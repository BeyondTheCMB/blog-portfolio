<?php
/* Enseña un artículo en /NOMBRE/ (la dirección la traduce .htaccess). El diseño está en partes/pagina-articulo.php */
require __DIR__ . '/lib/contenido.php';
require __DIR__ . '/lib/sesion.php';

$a = leer((string) ($_GET['a'] ?? ''));
if ($a && estrenar($a['nombre'])) $a = leer($a['nombre']);
// Una versión nueva todavía sin publicar se ve en /NOMBRE/?version=nueva
$nueva = __DIR__ . '/propuestas/' . ($a['nombre'] ?? '') . '.md';
if ($a && ($_GET['version'] ?? '') === 'nueva' && is_file($nueva)) {
  $a = ['borrador' => true] + interpretar($a['nombre'], file_get_contents($nueva));
  header('Cache-Control: no-store');
  require __DIR__ . '/partes/pagina-articulo.php';
  exit;
}
if (!$a || $a['texto'] === '' || ($a['borrador'] && !dentro())) {   // los borradores, solo para quien ha entrado en /admin
  require __DIR__ . '/404.php';
  exit;
}
header('Cache-Control: ' . ($a['borrador'] ? 'no-store' : 'no-cache'));
require __DIR__ . '/partes/pagina-articulo.php';
