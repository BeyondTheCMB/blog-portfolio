<?php http_response_code(404) ?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Página no encontrada · BeyondTheCMB</title>
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="#050507">
  <link rel="icon" href="/img/icono.svg?v=2" type="image/svg+xml">
  <link rel="preload" href="/fuentes/unbounded.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/estilo.css">
</head>
<body>
  <div class="pagina">
<?php require __DIR__ . '/partes/barra.php' ?>

    <main class="perdida">
      <h1 class="titular">Hasta aquí no llega la luz</h1>
      <p>Esta página no existe o ha cambiado de sitio.</p>
      <a class="boton" href="/">Volver al inicio</a>
    </main>
  </div>
</body>
</html>
