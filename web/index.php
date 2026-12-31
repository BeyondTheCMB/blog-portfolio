<?php
require __DIR__ . '/lib/contenido.php';
header('Cache-Control: no-cache');
?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>BeyondTheCMB: la ciencia detrás de lo cotidiano</title>
  <meta name="description" content="Descubre la ciencia detrás de lo más cotidiano, lo más grande y lo más pequeño… e incluso más allá del CMB.">
  <link rel="canonical" href="https://beyondthecmb.com/">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="es_ES">
  <meta property="og:title" content="BeyondTheCMB">
  <meta property="og:description" content="Descubre la ciencia detrás de lo más cotidiano, lo más grande y lo más pequeño… e incluso más allá del CMB.">
  <meta property="og:url" content="https://beyondthecmb.com/">
  <meta property="og:image" content="https://beyondthecmb.com/img/compartir.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#050507">
  <link rel="icon" href="/img/icono.svg?v=2" type="image/svg+xml">
  <link rel="preload" href="/fuentes/unbounded.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/estilo.css">
  <script src="/js/plasma.js" defer></script>
  <script src="/js/cabecera.js" defer></script>
  <script src="/js/escalas.js" defer></script>
</head>
<body>
  <div class="pagina">
    <a class="saltar" href="#publicaciones">Saltar al contenido</a>

<?php require __DIR__ . '/partes/barra.php' ?>

    <main>
      <!-- Cabecera. El bloque «lente» repite los textos en negro: es lo que se ve dentro del círculo.
           Si cambias el titular o la entrada, cámbialos en los dos sitios. -->
      <section class="cabecera">
        <div class="cmb mueve"></div>
        <div class="velo"></div>
        <div class="portada">
          <h1 class="titular">Esto es<br>lo que ves</h1>
          <div class="hueco"></div>
          <div class="entrada">
            <p>Descubre la ciencia detrás de lo más cotidiano, lo más grande y lo más pequeño… e incluso más allá del CMB.</p>
            <div class="botones">
              <a class="boton" href="#publicaciones">¡Quiero explorarlo!</a>
              <a class="boton boton-negro" href="https://beyondthecmb.com/quien-soy/">Vale, pero… ¿tú quién eres?</a>
            </div>
          </div>
        </div>
        <a class="bajar" href="#publicaciones" aria-label="Bajar a las últimas publicaciones"></a>
        <div class="lente" aria-hidden="true">
          <div class="niebla mueve"></div>
          <canvas></canvas>
          <div class="portada">
            <div class="titular">Esto es<br>lo que ves</div>
            <div class="hueco"><span>Y todo esto<br>lo que pasa<br>detrás</span></div>
            <div class="entrada">
              <p>Descubre la ciencia detrás de lo más cotidiano, lo más grande y lo más pequeño… e incluso más allá del CMB.</p>
              <div class="botones">
                <span class="boton">¡Quiero explorarlo!</span>
                <span class="boton boton-negro">Vale, pero… ¿tú quién eres?</span>
              </div>
            </div>
          </div>
          <span class="bajar"></span>
        </div>
      </section>

      <!-- Últimas publicaciones: las seis más nuevas. La primera sale en grande con la descripción «larga»
           y las demás enseñan la «corta». Se escriben en /admin -->
      <section class="publicaciones" id="publicaciones">
        <h2 class="franja">Últimas publicaciones</h2>
        <div class="lista">
<?php array_map('tarjeta', array_slice(lista(), 0, 6)) ?>
        </div>
      </section>

<?php require __DIR__ . '/partes/empezar.php' ?>
    </main>

<?php readfile(__DIR__ . '/partes/pie.html') ?>
  </div>
</body>
</html>
