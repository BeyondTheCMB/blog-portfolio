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

    <header class="barra">
      <a class="logo" href="/" aria-label="BeyondTheCMB, inicio"><svg width="46" height="46" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="arco" gradientUnits="userSpaceOnUse" x1="-14" y1="-31" x2="31" y2="14"><stop stop-color="#FF8A2B"/><stop offset=".5" stop-color="#D8649A"/><stop offset="1" stop-color="#8466FF"/></linearGradient></defs><g transform="translate(15.34 84.66) scale(0.8565)"><path d="M-13.8 -31.1A34 34 0 0 1 31.1 13.8A67.0 67.0 0 0 0 -13.8 -31.1Z" fill="url(#arco)"/><path d="M-1.4 -40.5L0.4 -48.0L18.4 -73.7L14.3 -37.9A40.5 40.5 0 0 0 -1.4 -40.5ZM20.3 -35.1L38.6 -58.4L94.8 -94.8L58.4 -38.6L35.1 -20.2A40.5 40.5 0 0 0 20.3 -35.1ZM37.9 -14.3L73.7 -18.4L48.0 -0.4L40.5 1.4A40.5 40.5 0 0 0 37.9 -14.3Z" fill="#fff"/></g></svg>beyondthecmb</a>
      <nav class="menu" aria-label="Principal">
        <a href="https://beyondthecmb.com/cuantica/">Cuántica</a>
        <a href="https://beyondthecmb.com/ciencia-cotidiana/">Ciencia cotidiana</a>
        <a href="https://beyondthecmb.com/cosmos-es/">Cosmos</a>
        <a href="https://beyondthecmb.com/videos/">Vídeos</a>
        <a href="https://beyondthecmb.com/quien-soy/portfolio-esp/">Portfolio</a>
        <a href="https://beyondthecmb.com/en/home/" lang="en" aria-label="English">EN</a>
      </nav>
    </header>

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

      <section class="empezar" id="empezar">
        <h2 class="franja">¿Por dónde quieres empezar?</h2>
        <!-- De lo más pequeño a lo más grande: el tamaño de un átomo, de una taza y de una galaxia -->
        <div class="escalas" style="--oscuridad:<?= OSCURIDAD ?>%">
          <a class="escala cuantica" href="https://beyondthecmb.com/cuantica/">
            <canvas aria-hidden="true"></canvas>
            <span class="tamano">0,0000000001 m</span>
            <b>Cuántica</b>
            <span class="que">La ciencia de lo más pequeño.</span>
            <span class="entrar">Explorar</span>
          </a>
          <a class="escala cafe" href="https://beyondthecmb.com/ciencia-cotidiana/">
            <canvas aria-hidden="true"></canvas>
            <span class="tamano">0,1 m</span>
            <b>Ciencia<br>cotidiana</b>
            <span class="que">La ciencia de todos los días.</span>
            <span class="entrar">Explorar</span>
          </a>
          <a class="escala galaxia" href="https://beyondthecmb.com/cosmos-es/">
            <canvas aria-hidden="true"></canvas>
            <span class="tamano">1.000.000.000.000.000.000.000 m</span>
            <b>Cosmos</b>
            <span class="que">La ciencia de lo más grande.</span>
            <span class="entrar">Explorar</span>
          </a>
        </div>
      </section>
    </main>

    <footer class="pie">
      <a class="logo" href="/" aria-label="BeyondTheCMB, inicio"><svg width="46" height="46" viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(15.34 84.66) scale(0.8565)"><path d="M-13.8 -31.1A34 34 0 0 1 31.1 13.8A67.0 67.0 0 0 0 -13.8 -31.1Z" fill="url(#arco)"/><path d="M-1.4 -40.5L0.4 -48.0L18.4 -73.7L14.3 -37.9A40.5 40.5 0 0 0 -1.4 -40.5ZM20.3 -35.1L38.6 -58.4L94.8 -94.8L58.4 -38.6L35.1 -20.2A40.5 40.5 0 0 0 20.3 -35.1ZM37.9 -14.3L73.7 -18.4L48.0 -0.4L40.5 1.4A40.5 40.5 0 0 0 37.9 -14.3Z" fill="#fff"/></g></svg>beyondthecmb</a>
      <div class="redes">
        <a href="https://beyondthecmb.com/contacto/">Contacto</a>
        <a href="https://www.youtube.com/@BeyondTheCMB">YouTube</a>
        <a href="https://www.instagram.com/beyondthecmb/">Instagram</a>
        <a href="https://www.linkedin.com/in/enricponcedeleonabad/">LinkedIn</a>
      </div>
      <span class="derechos">© 2026 BeyondTheCMB</span>
    </footer>
  </div>
</body>
</html>
