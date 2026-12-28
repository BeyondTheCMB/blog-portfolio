<?php
/* Sirve en /img/ las imágenes subidas desde el editor, que están fuera de la carpeta de la web */
require __DIR__ . '/lib/contenido.php';

$tipos = ['jpg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp', 'gif' => 'image/gif'];
$f = (string) ($_GET['f'] ?? '');
if (!preg_match('/^[a-z0-9-]+\.(jpg|png|webp|gif)$/D', $f, $m) || !is_file(DATOS . "/img/$f")) {
  http_response_code(404);
  exit;
}
header('Content-Type: ' . $tipos[$m[1]]);
header('Content-Length: ' . filesize(DATOS . "/img/$f"));
header('X-Content-Type-Options: nosniff');
header('Cache-Control: public, max-age=604800');
readfile(DATOS . "/img/$f");
