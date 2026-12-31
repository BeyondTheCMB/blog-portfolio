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
$fondo = $dato === 'seccion' ? SECCIONES[sencillo($titulo)][0] : '';
if ($dato === 'tipo') $titulo .= 's';
$actual = "/$cual/";
$descripcion = limpio(preg_replace('/\[([^\]]+)\]\([^)]+\)/', '$1', $parrafos[0]));
$publicaciones = listado($cual);

// PRUEBA (temporal): dos cabeceras interactivas. ?prueba=1 o ?prueba=3 la elige y se recuerda al cambiar de página
$prueba = (string) ($_GET['prueba'] ?? $_COOKIE['prueba'] ?? '');
if (isset($_GET['prueba'])) setcookie('prueba', $prueba, ['path' => '/', 'samesite' => 'Lax']);
if (!in_array($prueba, ['0', '1', '3'], true)) $prueba = '';
$clases = ['1' => ' interactiva', '3' => ' con-objeto sin-galaxia'][$prueba] ?? '';
$presentacion = function () use ($titulo, $parrafos) { ?>
        <div class="presentacion">
          <h1><?= $titulo ?></h1>
          <div>
<?php foreach ($parrafos as $p): ?>
            <p class="entradilla"><?= frase($p) ?></p>
<?php endforeach ?>
          </div>
        </div>
<?php };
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
<?php if ($clases): ?>
  <link rel="stylesheet" href="/css/prueba-cabeceras.css">
  <script src="/js/plasma.js" defer></script>
  <script src="/js/prueba-cabeceras.js" defer></script>
<?php endif ?>
</head>
<body>
  <div class="pagina">
    <a class="saltar" href="#publicaciones">Saltar al contenido</a>

<?php require __DIR__ . '/partes/barra.php' ?>

    <main>
      <header class="apertura indice <?= ($fondo ? "escena $fondo" : 'planck') . $clases ?>" style="--oscuridad:<?= $fondo ? OSCURIDAD : 0 ?>%">
<?php if ($fondo): ?>
        <canvas aria-hidden="true"></canvas>
<?php endif ?>
<?php $presentacion() ?>
<?php if ($prueba === '3'): ?>
        <canvas class="objeto" data-objeto="<?= $fondo ?: 'cmb' ?>" aria-hidden="true"></canvas>
<?php elseif ($prueba === '1' && !$fondo): ?>
        <div class="asoma" aria-hidden="true" inert><canvas></canvas><?php $presentacion() ?></div>
<?php endif ?>
      </header>

      <section class="publicaciones" id="publicaciones" aria-label="Publicaciones">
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
<?php if ($prueba !== ''): ?>
    <nav class="prueba" aria-label="Cabeceras de prueba">Cabecera:
<?php foreach (['0' => 'Actual', '1' => '1 · Fondo', '3' => '3 · Objeto'] as $n => $rotulo): ?>
      <a href="?prueba=<?= $n ?>"<?= (string) $n === $prueba ? ' aria-current="true"' : '' ?>><?= $rotulo ?></a>
<?php endforeach ?>
    </nav>
    <style>
      .prueba { position: fixed; z-index: 9; left: 50%; bottom: 14px; transform: translateX(-50%); display: flex; align-items: center; gap: 4px; padding: 4px 4px 4px 16px; border: 2px solid #8466ff; border-radius: 28px; background: #050507; font-size: 15px; font-weight: 600; white-space: nowrap; }
      .prueba a { display: flex; align-items: center; min-height: 40px; padding: 0 14px; border-radius: 22px; }
      .prueba a[aria-current] { background: #fff; color: #050507; }
      @media (max-width: 480px) { .prueba { padding-left: 4px; font-size: 14px; text-indent: 0; } .prueba a { padding: 0 11px; } }
    </style>
<?php endif ?>
  </div>
</body>
</html>
