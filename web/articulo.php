<?php
/* Enseña un artículo en /NOMBRE/ (la dirección la traduce .htaccess). El diseño está en partes/pagina-articulo.php */
require __DIR__ . '/lib/contenido.php';
require __DIR__ . '/lib/sesion.php';

$a = leer((string) ($_GET['a'] ?? ''));
if (!$a || $a['texto'] === '' || ($a['borrador'] && !dentro())) {   // los borradores, solo para quien ha entrado en /admin
  require __DIR__ . '/404.php';
  exit;
}
header('Cache-Control: ' . ($a['borrador'] ? 'no-store' : 'no-cache'));
require __DIR__ . '/partes/pagina-articulo.php';
