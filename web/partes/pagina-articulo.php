<?php
/* El diseño de la página de artículo. Recibe $a, el artículo ya leído.
   Con $editar = true es el editor: la misma página, con los textos editables y la barra de admin/barra.php */
$editar ??= false;
$completo = trim($a['titulo'] . ' ' . $a['subtitulo']);
$foto = imagen($a['imagen']);
$fecha = fecha($a['fecha']);
?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= limpio($completo) ?> · BeyondTheCMB</title>
<?php if ($a['borrador'] || $editar): ?>
  <meta name="robots" content="noindex">
<?php endif ?>
  <meta name="description" content="<?= limpio($a['entradilla']) ?>">
  <link rel="canonical" href="https://beyondthecmb.com/<?= $a['nombre'] ?>/">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="es_ES">
  <meta property="og:site_name" content="BeyondTheCMB">
  <meta property="og:title" content="<?= limpio($completo) ?>">
  <meta property="og:description" content="<?= limpio($a['entradilla']) ?>">
  <meta property="og:url" content="https://beyondthecmb.com/<?= $a['nombre'] ?>/">
  <meta property="og:image" content="https://beyondthecmb.com<?= limpio($foto) ?>">
<?php if ($fecha): ?>
  <meta property="article:published_time" content="<?= limpio($a['fecha']) ?>">
<?php endif ?>
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#050507">
  <link rel="icon" href="/img/icono.svg?v=2" type="image/svg+xml">
  <link rel="preload" href="/fuentes/unbounded.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/estilo.css">
  <link rel="stylesheet" href="/css/articulo.css">
  <script src="/js/escalas.js" defer></script>
<?php if ($editar): ?>
  <link rel="stylesheet" href="/admin/admin.css">
  <script src="/admin/editor.js" defer></script>
<?php else: ?>
  <script src="/js/articulo.js" defer></script>
<?php endif ?>
<?php if (preg_match('/^\[pieza: *(doble-rendija|agua-que-hierve|luz-del-pasado)\]/m', $a['texto'])): ?>
  <script src="/js/juegos.js" defer></script>
<?php endif ?>
<?php if (preg_match('/^\[pieza: *(ruta-pereza|juego-asientos|autobus-pisos|pasillo-[a-z]+)\]/m', $a['texto'])): ?>
  <script src="/js/electrones.js" defer></script>
<?php endif ?>
</head>
<body>
  <div class="pagina">
    <a class="saltar" href="#texto">Saltar al contenido</a>

<?php
[$actual, $dentro_de] = [$a['pagina'], true];
require $editar ? dirname(__DIR__) . '/admin/barra.php' : __DIR__ . '/barra.php';
?>

    <main>
      <article>
        <header class="apertura escena <?= $a['fondo'] ?>" style="--oscuridad:<?= $a['capa'] ?>%">
          <canvas aria-hidden="true"></canvas>
<?php if ($editar): ?>
          <div class="presentacion">
            <p class="tipo"><span id="ver-tipo"><?= limpio($a['tipo']) ?></span> · <a id="ver-seccion"><?= limpio($a['seccion']) ?></a></p>
            <h1><b class="campo" data-campo="titulo" data-hueco="Título del artículo"><?= limpio($a['titulo']) ?></b><span class="campo" data-campo="subtitulo" data-hueco="Subtítulo (opcional)"><?= limpio($a['subtitulo']) ?></span></h1>
            <p class="entradilla campo" data-campo="entradilla" data-hueco="Una o dos frases para presentar el artículo"><?= limpio($a['entradilla']) ?></p>
            <time id="ver-fecha"><?= $fecha ?></time>
          </div>
          <div class="video" id="portada"><img class="<?= borde($a) ?>" src="<?= limpio($foto) ?>" alt=""<?= $foto ? '' : ' hidden' ?>><button type="button" class="boton-foto">Elegir imagen</button><label class="borde"<?= $foto ? '' : ' hidden' ?>><input type="checkbox" id="borde" value="blanco"<?= borde($a) ? ' checked' : '' ?>> Borde blanco</label><span class="boton" <?= $a['codigo'] ? '' : 'hidden' ?>>Ver el vídeo</span></div>
          <label class="oscuridad">Oscuridad del fondo <input type="range" id="oscuridad" data-campo="oscuridad" data-base="<?= OSCURIDAD ?>" min="0" max="80" step="5" value="<?= $a['capa'] ?>"> <output id="ver-oscuridad"></output></label>
<?php else: ?>
          <div class="presentacion">
            <p class="tipo"><?= limpio($a['tipo']) ?> · <a href="<?= $a['pagina'] ?>"><?= limpio($a['seccion']) ?></a></p>
            <h1><?= limpio($a['titulo']) ?><?php if ($a['subtitulo'] !== ''): ?> <span><?= limpio($a['subtitulo']) ?></span><?php endif ?></h1>
            <p class="entradilla"><?= limpio($a['entradilla']) ?></p>
<?php if ($fecha): ?>
            <time datetime="<?= limpio($a['fecha']) ?>"><?= $fecha ?></time>
<?php endif ?>
          </div>
<?php if ($a['codigo']): ?>
          <?= video($a['codigo'], $foto, $completo, borde($a)) ?>

<?php else: ?>
          <div class="video"><?php if ($foto): ?><img class="<?= borde($a) ?>" src="<?= limpio($foto) ?>" alt=""><?php endif ?></div>
<?php endif ?>
<?php endif ?>
        </header>

        <div class="texto" id="texto">
<?= texto($a['texto']) ?>
        </div>
      </article>

<?php if (!$editar): ?>
      <section class="publicaciones seguir">
        <h2 class="franja">Sigue explorando</h2>
        <div class="lista">
<?php array_map('tarjeta', relacionados($a)) ?>
        </div>
      </section>
<?php endif ?>
    </main>

<?php if (!$editar) readfile(__DIR__ . '/pie.html') ?>
  </div>
</body>
</html>
