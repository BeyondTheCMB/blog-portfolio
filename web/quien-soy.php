<?php
/* «Quién soy»: presentación, historia y contacto. Los textos son los de las antiguas «Quién soy», «Sobre mí» y «Contacto» */
require __DIR__ . '/lib/contenido.php';
require __DIR__ . '/lib/correo.php';
header('Cache-Control: no-cache');

// El formulario llega aquí mismo. Con JavaScript solo se devuelve el resultado; sin él, se vuelve a la página
$aviso = '';
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
  $aviso = mandar($_POST);
  if (isset($_POST['directo'])) {
    http_response_code($aviso === '' ? 200 : 422);
    header('Content-Type: text/plain; charset=utf-8');
    exit($aviso);
  }
  if ($aviso === '') {
    header('Location: /quien-soy/?enviado#contacto', true, 303);
    exit;
  }
}
$enviado = isset($_GET['enviado']);
$puesto = fn(string $campo): string => is_string($_POST[$campo] ?? null) ? limpio($_POST[$campo]) : '';

const PORTFOLIO = 'https://beyondthecmb.com/quien-soy/portfolio-esp/';

// «Una especie de traductor»: cómo se llama en física, en qué lo convierte Enric y el artículo donde lo cuenta.
// Si el artículo no está publicado, su línea no sale
const TRADUCCIONES = [
  ['Densidad de energía del Universo', 'Un bizcocho', 'de-que-esta-hecho-el-universo-explicado-con-un-bizcocho'],
  ['Regla de Hund', 'Un viaje en autobús', 'los-electrones-tambien-van-en-autobus'],
  ['Superposición cuántica', 'La cola de una cafetería', 'quantum-cafe-superposicion-cuantica-en-la-cola-de-una-cafeteria'],
  ['Interacción electromagnética', 'Una conversación a pelotazos', 'hablando-a-pelotazos-como-se-comunican-los-electrones'],
];
$traducciones = [];
foreach (TRADUCCIONES as [$fisica, $historia, $nombre]) {
  $a = leer($nombre);
  if ($a && !$a['borrador']) $traducciones[] = [$fisica, $historia, $a];
}
$ultimo = array_values(array_filter(listado('videos'), fn($a) => $a['codigo'] !== ''))[0] ?? null;
$descripcion = 'Enric Ponce de León, físico y comunicador científico. Traduciendo ideas complejas en narrativas accesibles.';
?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Quién soy: Enric Ponce de León · BeyondTheCMB</title>
  <meta name="description" content="<?= $descripcion ?>">
  <link rel="canonical" href="https://beyondthecmb.com/quien-soy/">
  <meta property="og:type" content="profile">
  <meta property="og:locale" content="es_ES">
  <meta property="og:site_name" content="BeyondTheCMB">
  <meta property="og:title" content="Enric Ponce de León · BeyondTheCMB">
  <meta property="og:description" content="<?= $descripcion ?>">
  <meta property="og:url" content="https://beyondthecmb.com/quien-soy/">
  <meta property="og:image" content="https://beyondthecmb.com/img/compartir.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#050507">
  <link rel="icon" href="/img/icono.svg?v=2" type="image/svg+xml">
  <link rel="preload" href="/fuentes/unbounded.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/estilo.css">
  <link rel="stylesheet" href="/css/quien-soy.css">
  <script src="/js/plasma.js" defer></script>
  <script src="/js/quien-soy.js" defer></script>
</head>
<body>
  <div class="pagina">
    <a class="saltar" href="#sobre-mi">Saltar al contenido</a>

<?php require __DIR__ . '/partes/barra.php' ?>

    <main>
      <!-- El círculo es el mismo de la portada: aquí, lo que pasa detrás es él -->
      <section class="hola">
        <div class="cmb mueve"></div>
        <div class="velo"></div>
        <div class="saludo">
          <h1>¡Hola! Soy Enric, <span>físico y comunicador científico.</span></h1>
          <p>Me dedico a <strong>traducir ideas científicas complejas</strong> en historias que todos puedan entender y disfrutar. Desde pequeño siempre me fascinó entender cómo funciona el mundo, pero si hay algo que me fascina aún más es <strong>explicar estas cosas que tanto me asombran.</strong></p>
          <p>Ahora, <strong>tú eliges:</strong> ¿vemos alguno de mis trabajos o te cuento más sobre mí?</p>
          <div class="botones">
            <a class="boton" href="#sobre-mi">Quiero saber más sobre ti</a>
            <a class="boton boton-negro" href="<?= PORTFOLIO ?>">Quiero ver tus trabajos</a>
          </div>
        </div>
        <div class="retrato">
          <canvas aria-hidden="true"></canvas>
          <img src="/img/enric.webp" width="710" height="954" alt="Enric, sonriendo y con los brazos cruzados">
        </div>
      </section>

      <section id="sobre-mi">
        <h2 class="franja">Sobre mí</h2>
        <div class="traductor">
          <p class="lema">O como a mí me gusta más describirme: soy <strong>una especie de traductor</strong> que, en vez de traducir de un idioma a otro, <strong>traduce ideas científicas complejas</strong> en historias interesantes y <strong>accesibles para todo el mundo.</strong></p>
<?php if ($traducciones): ?>
          <ul class="diccionario">
<?php foreach ($traducciones as [$fisica, $historia, $a]): ?>
            <li><a href="<?= $a['enlace'] ?>">
              <span class="fisica"><?= $fisica ?></span>
              <span class="historia"><?= $historia ?></span>
              <img class="<?= borde($a) ?>" src="<?= limpio(imagen($a['imagen'])) ?>" alt="" loading="lazy">
            </a></li>
<?php endforeach ?>
          </ul>
<?php endif ?>
        </div>
      </section>

      <!-- Un fotón va de un punto a otro según se baja, y en cada uno cambia de dirección. Lo dibuja js/quien-soy.js -->
      <section class="camino" aria-label="Mi historia">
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
        <p class="lema">Tanto durante mi formación como en mis experiencias profesionales y proyectos propios, he podido <strong>«tocar muchos palos» y descubrir diferentes maneras de comunicar ciencia.</strong></p>
        <ul>
          <li>He creado <strong>posts e infografías</strong> para RRSS</li>
          <li>He dado <strong>charlas</strong> divulgativas e institucionales</li>
          <li>He hecho <strong>visitas guiadas</strong> a grandes infraestructuras científicas</li>
          <li>He escrito <strong>artículos</strong> en formato blog y en formato revista</li>
          <li>Incluso he podido <strong>crear y gestionar webs</strong> desde cero con WordPress y Drupal</li>
        </ul>
      </section>

      <section class="eureka">
        <div>
          <h3>Sea en el formato que sea, comunicar ciencia es mi pasión, pero debo admitir que el formato vídeo es el que me ha conquistado desde siempre.</h3>
          <p>Me interesa especialmente el formato vídeo, y por eso es a lo que más tiempo le he dedicado como hobby. Creo que es el formato <strong>más completo:</strong> te permite <strong>utilizar animaciones para visualizar conceptos</strong> que de otra manera sería complicadísimo, te permite desarrollar narrativas a partir de metáforas de una manera muy natural, y <strong>la voz e imagen</strong> le dan el toque de cercanía. Es <strong>el medio ideal para conseguir ese momento «Eureka»</strong> que tanto valoro como comunicador científico.</p>
        </div>
<?php if ($ultimo): ?>
        <a class="ultimo" href="<?= $ultimo['enlace'] ?>">
          <img class="<?= borde($ultimo) ?>" src="<?= limpio(imagen($ultimo['imagen'])) ?>" alt="" loading="lazy">
          <span>Mi último vídeo: <b><?= limpio($ultimo['titulo']) ?></b></span>
        </a>
<?php endif ?>
      </section>

      <section class="siguiente">
        <p class="lema">Ahora que me conoces un poco más, te propongo <strong>echarle un vistazo a mi portfolio.</strong> O, si lo prefieres, puedes volver al «front-end» estilo blog de BeyondTheCMB. Aunque a fin de cuentas, no deja de ser un portfolio reducido y algo más público…</p>
        <div class="botones">
          <a class="boton" href="<?= PORTFOLIO ?>">Ir a mi portfolio</a>
          <a class="boton boton-negro" href="/">Ir a BeyondTheCMB</a>
        </div>
      </section>

      <section id="contacto">
        <h2 class="franja">Contacto</h2>
        <div class="contacto<?= $enviado ? ' lanzada' : '' ?>">
          <div class="mision">
            <p>Si quieres contactar conmigo, puedes hacerlo aquí abajo. Carga tu mensaje en el Voyager, lánzalo y te responderé lo antes posible. Espero que no tarde tanto en responder como los 40 años que tardó la sonda real en salir del Sistema Solar…</p>
<?php readfile(__DIR__ . '/partes/voyager.svg') ?>
            <p class="firma"><b>Enric Ponce de León</b> Comunicador científico. Traduciendo ideas complejas en narrativas accesibles</p>
            <div class="directo">
              <a href="mailto:<?= CORREO ?>">Correo electrónico</a>
              <a href="https://www.linkedin.com/in/enricponcedeleonabad/">LinkedIn</a>
              <a href="https://www.youtube.com/@BeyondTheCMB">YouTube</a>
            </div>
          </div>
          <form action="/quien-soy/#contacto" method="post">
            <label>Nombre <input name="nombre" autocomplete="name" maxlength="100" required value="<?= $puesto('nombre') ?>"></label>
            <label>Correo electrónico <input name="correo" type="email" autocomplete="email" maxlength="200" required value="<?= $puesto('correo') ?>"></label>
            <label>Mensaje <textarea name="mensaje" rows="5" maxlength="5000" required><?= $puesto('mensaje') ?></textarea></label>
            <label class="trampa" aria-hidden="true">No rellenar <input name="web" tabindex="-1" autocomplete="off"></label>
            <button class="boton">Lanzar mensaje</button>
            <p class="aviso" role="status"><?= $enviado ? ENVIADO : limpio($aviso) ?></p>
          </form>
        </div>
      </section>
    </main>

<?php readfile(__DIR__ . '/partes/pie.html') ?>
  </div>
</body>
</html>
