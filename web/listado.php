<?php
/* Las páginas que reúnen publicaciones: una por sección (/cuantica/…), /videos/ y /articulos/.
   Sus textos están en LISTADOS, en lib/contenido.php, y la dirección la traduce .htaccess */
require __DIR__ . '/lib/contenido.php';

$cual = (string) ($_GET['l'] ?? '');
if (!isset(LISTADOS[$cual])) {
  require __DIR__ . '/404.php';
  exit;
}
header('Cache-Control: no-cache');
[$dato, $titulo, $parrafos] = LISTADOS[$cual];
$fondo = $dato === 'seccion' ? SECCIONES[sencillo($titulo)][0] : ['videos' => 'pantalla', 'articulos' => 'letras'][$cual];
if ($dato === 'tipo') $titulo .= 's';
$actual = "/$cual/";
$descripcion = limpio(preg_replace('/\[([^\]]+)\]\([^)]+\)/', '$1', $parrafos[0]));
$publicaciones = listado($cual);
// Las letras del fondo de /articulos/ forman este artículo entero (si un día no está, el más nuevo)
const DE_FONDO = 'los-electrones-tambien-van-en-autobus';
$letras = '';
if ($fondo === 'letras') {
  $a = leer(DE_FONDO);
  if (!$a || $a['borrador'] || $a['texto'] === '') $a = $publicaciones[0] ?? null;
  if ($a) $letras = limpio(corrido($a));
}
?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= $titulo ?> · BeyondTheCMB</title>
  <meta name="description" content="<?= $descripcion ?>">
  <link rel="canonical" href="https://beyondthecmb.com<?= $actual ?>">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="es_ES">
  <meta property="og:site_name" content="BeyondTheCMB">
  <meta property="og:title" content="<?= $titulo ?> · BeyondTheCMB">
  <meta property="og:description" content="<?= $descripcion ?>">
  <meta property="og:url" content="https://beyondthecmb.com<?= $actual ?>">
  <meta property="og:image" content="https://beyondthecmb.com/img/compartir.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#050507">
  <link rel="icon" href="/img/icono.svg?v=2" type="image/svg+xml">
  <link rel="preload" href="/fuentes/unbounded.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/estilo.css">
  <link rel="stylesheet" href="/css/articulo.css">
  <script src="/js/escalas.js" defer></script>
</head>
<body>
  <div class="pagina">
    <a class="saltar" href="#publicaciones">Saltar al contenido</a>

<?php require __DIR__ . '/partes/barra.php' ?>

    <main>
      <!-- El fondo responde al cursor: las escenas están en js/escalas.js -->
      <header class="apertura indice escena interactiva <?= $fondo ?>" style="--oscuridad:<?= $dato === 'seccion' ? OSCURIDAD : 0 ?>%">
        <canvas aria-hidden="true"<?= $fondo === 'letras' ? ' data-texto="' . $letras . '"' : '' ?>></canvas>
        <div class="presentacion">
          <h1><?= $titulo ?></h1>
          <div>
<?php foreach ($parrafos as $p): ?>
            <p class="entradilla"><?= frase($p) ?></p>
<?php endforeach ?>
          </div>
        </div>
      </header>

      <section class="publicaciones de-<?= $fondo ?>" id="publicaciones" aria-label="Publicaciones">
<?php if ($publicaciones): ?>
        <div class="lista">
<?php array_map('tarjeta', $publicaciones) ?>
        </div>
<?php else: ?>
        <p class="lista">Todavía no hay nada por aquí. ¡Vuelve pronto!</p>
<?php endif ?>
      </section>

<?php require __DIR__ . '/partes/empezar.php' ?>
    </main>

<?php readfile(__DIR__ . '/partes/pie.html') ?>
  </div>
</body>
</html>
