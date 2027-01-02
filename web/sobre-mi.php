<?php
/* «Sobre mí»: la versión larga de quien-soy.php */
header('Cache-Control: no-cache');
?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sobre mí: Enric Ponce de León · BeyondTheCMB</title>
  <meta name="description" content="Enric Ponce de León, físico y comunicador científico. Traduciendo ideas complejas en narrativas accesibles.">
  <link rel="canonical" href="https://beyondthecmb.com/quien-soy/sobre-mi/">
  <meta property="og:type" content="profile">
  <meta property="og:locale" content="es_ES">
  <meta property="og:site_name" content="BeyondTheCMB">
  <meta property="og:title" content="Enric Ponce de León · BeyondTheCMB">
  <meta property="og:description" content="Enric Ponce de León, físico y comunicador científico. Traduciendo ideas complejas en narrativas accesibles.">
  <meta property="og:url" content="https://beyondthecmb.com/quien-soy/sobre-mi/">
  <meta property="og:image" content="https://beyondthecmb.com/img/compartir.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#050507">
  <link rel="icon" href="/img/icono.svg?v=2" type="image/svg+xml">
  <link rel="preload" href="/fuentes/unbounded.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/estilo.css">
  <link rel="stylesheet" href="/css/quien-soy.css">
  <script src="/js/agujero.js" defer></script>
  <script src="/js/quien-soy.js" defer></script>
</head>
<body>
  <div class="pagina">
    <a class="saltar" href="#historia">Saltar al contenido</a>

<?php require __DIR__ . '/partes/barra.php' ?>

    <main>
      <section class="lejos">
        <div class="agujero"></div>
        <canvas aria-hidden="true"></canvas>
        <h1>Sobre mí</h1>
        <p class="lema">O como a mí me gusta más describirme: soy <strong>una especie de traductor</strong> que, en vez de traducir de un idioma a otro, <strong>traduce ideas científicas complejas</strong> en historias interesantes y <strong>accesibles para todo el mundo.</strong></p>
      </section>

      <!-- Un fotón va de un punto a otro según se baja, y en cada uno cambia de dirección. Lo dibuja js/quien-soy.js -->
      <section class="camino" id="historia" aria-label="Mi historia">
        <svg aria-hidden="true"><path class="recorrido"/><path class="estela"/><circle r="6"/></svg>
        <div class="etapa">
          <i></i>
          <h3>Mucha curiosidad</h3>
          <p>Desde bien pequeño siempre he tenido <strong>mucha curiosidad</strong> por cómo funcionan las cosas que me rodean, desde por qué enfría la nevera hasta por qué las nubes son como son. Pero lo que más me obsesionó durante mi adolescencia fue el Universo: leía libros sobre el Sistema Solar, veía documentales sobre el Universo y <strong>devoraba vídeos de divulgación científica en YouTube.</strong></p>
        </div>
        <div class="etapa">
          <i></i>
          <h3>No fue para nada fácil</h3>
          <p>Por eso mismo estudié física, para poder <strong>resolver más profundamente</strong> todas estas preguntas que me hacía. Estudiar física no fue para nada fácil, pero lo disfruté mucho a pesar de las dificultades. Gracias a esta formación, he ganado la capacidad de entender <strong>ideas muy abstractas y complejas,</strong> e incluso de <strong>conectar conceptos aparentemente alejados entre sí.</strong></p>
        </div>
        <div class="etapa">
          <i></i>
          <h3>«¡Ahora lo entiendo!»</h3>
          <p>Pero justamente lo que me enamoró de la física es lo que me hizo especializarme en comunicación científica: de la misma manera que a mí me hicieron amar la ciencia, yo quería <strong>ser capaz de inspirar y acercar todos estos conceptos a la gente.</strong> No se trata solo de simplificar, sino de encontrar <strong>esa metáfora que lo encaja todo</strong> de una manera natural y te hace pensar: <strong>«¡Ahora lo entiendo!»</strong></p>
        </div>
      </section>

      <section class="palos">
        <div>
          <p class="lema">Tanto durante mi formación como en mis experiencias profesionales y proyectos propios, he podido <strong>«tocar muchos palos» y descubrir diferentes maneras de comunicar ciencia.</strong></p>
          <p>Me interesa especialmente el formato vídeo, y por eso es a lo que más tiempo le he dedicado como hobby. Creo que es el formato <strong>más completo:</strong> te permite <strong>utilizar animaciones para visualizar conceptos</strong> que de otra manera sería complicadísimo, te permite desarrollar narrativas a partir de metáforas de una manera muy natural, y <strong>la voz e imagen</strong> le dan el toque de cercanía. Es <strong>el medio ideal para conseguir ese momento «Eureka»</strong> que tanto valoro como comunicador científico.</p>
        </div>
        <ul>
          <li>He creado <strong>posts e infografías</strong> para RRSS</li>
          <li>He dado <strong>charlas</strong> divulgativas e institucionales</li>
          <li>He hecho <strong>visitas guiadas</strong> a grandes infraestructuras científicas</li>
          <li>He escrito <strong>artículos</strong> en formato blog y en formato revista</li>
          <li>Incluso he podido <strong>crear y gestionar webs</strong> desde cero con WordPress y Drupal</li>
        </ul>
      </section>

      <section class="siguiente">
        <p class="lema">Ahora que me conoces un poco más, te propongo <strong>echarle un vistazo a mi portfolio.</strong> O, si lo prefieres, puedes volver al «front-end» estilo blog de BeyondTheCMB. Aunque a fin de cuentas, no deja de ser un portfolio reducido y algo más público…</p>
        <div class="botones">
          <a class="boton" href="https://beyondthecmb.com/quien-soy/portfolio-esp/">Ir a mi portfolio</a>
          <a class="boton boton-negro" href="/">Ir a BeyondTheCMB</a>
        </div>
      </section>
    </main>

<?php readfile(__DIR__ . '/partes/pie.html') ?>
  </div>
</body>
</html>
