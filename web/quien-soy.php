<?php
/* «Quién soy»: la presentación breve. El resto está en sobre-mi.php */
require __DIR__ . '/lib/contenido.php';
header('Cache-Control: no-cache');

// El traductor: las entradas que tienen «Idea sin traducir» e «Idea fuerza de la metáfora». Se escriben en /admin, en Datos
$ideas = array_filter(lista(), fn($a) => $a[IDEAS[0]] !== '' && $a[IDEAS[1]] !== '');
?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Quién soy: Enric Ponce de León · BeyondTheCMB</title>
  <meta name="description" content="Enric Ponce de León, físico y comunicador científico. Traduciendo ideas complejas en narrativas accesibles.">
  <link rel="canonical" href="https://beyondthecmb.com/quien-soy/">
  <meta property="og:type" content="profile">
  <meta property="og:locale" content="es_ES">
  <meta property="og:site_name" content="BeyondTheCMB">
  <meta property="og:title" content="Enric Ponce de León · BeyondTheCMB">
  <meta property="og:description" content="Enric Ponce de León, físico y comunicador científico. Traduciendo ideas complejas en narrativas accesibles.">
  <meta property="og:url" content="https://beyondthecmb.com/quien-soy/">
  <meta property="og:image" content="https://beyondthecmb.com/img/compartir.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#050507">
  <link rel="icon" href="/img/icono.svg?v=2" type="image/svg+xml">
  <link rel="preload" href="/fuentes/unbounded.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/estilo.css">
  <link rel="stylesheet" href="/css/quien-soy.css">
  <script src="/js/agujero.js" defer></script>
  <script src="/js/traductor.js" defer></script>
</head>
<body>
  <div class="pagina">
    <a class="saltar" href="#sobre-mi">Saltar al contenido</a>

<?php require __DIR__ . '/partes/barra.php' ?>

    <main>
      <!-- El agujero negro está calculado siguiendo los rayos de luz, no es una foto de archivo -->
      <section class="hola">
        <div class="agujero"></div>
        <canvas aria-hidden="true"></canvas>
        <div class="nombre">
          <h1><span>Enric</span> Ponce de León</h1>
          <p class="oficio">Comunicador científico</p>
          <p>Traduciendo ideas complejas en<br>narrativas accesibles</p>
          <div class="enlaces">
            <a href="https://www.linkedin.com/in/enricponcedeleonabad/" aria-label="LinkedIn"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M8.3 18.3H5.7v-8.6h2.6zM7 8.6a1.55 1.55 0 1 1 0-3.1 1.55 1.55 0 0 1 0 3.1M18.3 18.3h-2.6v-4.2c0-1-.1-2.3-1.4-2.3s-1.6 1.1-1.6 2.2v4.3H10V9.7h2.6v1.2c.4-.7 1.2-1.4 2.5-1.4 2.7 0 3.2 1.8 3.2 4.1z"/></svg></a>
            <a href="https://www.youtube.com/@BeyondTheCMB" aria-label="YouTube"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M21.8 8s-.2-1.4-.8-2c-.8-.8-1.6-.8-2-.8C16.200 5 12 5 12 5s-4.200 0-7 .2c-.4 0-1.200 0-2 .8-.6.6-.8 2-.8 2S2 9.600 2 11.200v1.500c0 1.600.2 3.300.2 3.300s.2 1.400.8 2c.8.8 1.800.8 2.200.9 1.600.1 6.800.2 6.800.2s4.200 0 7-.2c.4 0 1.200 0 2-.8.6-.6.8-2 .8-2s.2-1.700.2-3.300v-1.500C22 9.600 21.800 8 21.800 8M9.900 14.600V9l5.400 2.800z"/></svg></a>
            <a href="mailto:enricponceleon@outlook.es" aria-label="Correo electrónico"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M19 5H5a2 2 0 0 0-2 2v10c0 1.100.9 2 2 2h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2m.5 12c0 .3-.2.5-.5.5H5a.5.5 0 0 1-.5-.5V9.800l7.500 5.600 7.500-5.600zm0-9.100L12 13.600 4.500 7.900V7c0-.3.2-.5.5-.5h14c.3 0 .5.2.5.5z"/></svg></a>
          </div>
          <a class="boton" href="https://beyondthecmb.com/quien-soy/portfolio-esp/">Portfolio</a>
        </div>
        <div class="retrato"><img src="/img/enric.webp" width="710" height="954" alt="Enric, sonriendo y con los brazos cruzados"></div>
      </section>

      <section id="sobre-mi">
        <h2 class="franja">Sobre mí</h2>
        <div class="breve">
          <div class="presentacion">
          <p>¡Hola! Soy Enric, <strong>físico y comunicador científico.</strong></p>
          <p>Me dedico a <strong>traducir ideas científicas complejas</strong> en historias que todos puedan entender y disfrutar. Desde pequeño siempre me fascinó entender cómo funciona el mundo, pero si hay algo que me fascina aún más es <strong>explicar estas cosas que tanto me asombran.</strong></p>
          <p>Sea en el formato que sea, <strong>comunicar ciencia</strong> es mi pasión, pero debo admitir que el formato vídeo es el que me ha conquistado desde siempre.</p>
          <p>Ahora, <strong>tú eliges:</strong> ¿vemos alguno de mis trabajos o te cuento más sobre mí?</p>
          <div class="botones">
            <a class="boton" href="/quien-soy/sobre-mi/">Quiero saber más sobre ti</a>
            <a class="boton boton-negro" href="https://beyondthecmb.com/quien-soy/portfolio-esp/">Quiero ver tu portfolio</a>
          </div>
          </div>
<?php if ($ideas): ?>
          <!-- Cada idea tiene dos caras, una encima de otra: la de física y la metáfora, que se abre en círculo desde el botón -->
          <div class="traductor" hidden>
            <h3 class="reto">Ponme a prueba</h3>
            <div class="ideas" aria-live="polite">
<?php foreach (array_values($ideas) as $n => $a): [$idea, $fisica] = partir($a[IDEAS[0]]); [$metafora, $porque] = partir($a[IDEAS[1]]) ?>
              <div class="idea<?= $n ? '' : ' actual' ?>">
                <div class="cara">
                  <h4><?= limpio($idea) ?></h4>
                  <p class="fisica"><?= formula($fisica) ?></p>
                </div>
                <div class="cara metafora">
                  <p class="que-es"><?= limpio($idea) ?></p>
                  <h4><?= limpio($metafora) ?></h4>
                  <p><?= limpio($porque) ?></p>
                  <a href="<?= $a['enlace'] ?>"><?= $a['tipo'] === 'Vídeo' ? 'Ver el vídeo' : 'Leer el artículo' ?></a>
                </div>
              </div>
<?php endforeach ?>
            </div>
            <div class="pulsar"><button type="button" class="boton">Tradúcelo</button><span><?= '1 de ' . count($ideas) ?></span></div>
          </div>
<?php endif ?>
        </div>
      </section>
    </main>

<?php readfile(__DIR__ . '/partes/pie.html') ?>
  </div>
</body>
</html>
