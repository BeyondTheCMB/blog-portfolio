<?php
/* Plantilla de los artículos. Junta el diseño con el contenido de articulos/NOMBRE.md
   y lo enseña en beyondthecmb.com/NOMBRE/ (la dirección la traduce .htaccess).
   Para escribir o cambiar un artículo no hace falta tocar este archivo. */

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// Cada sección: el fondo de la cabecera y su página
const SECCIONES = [
  'cuantica' => ['cuantica', 'https://beyondthecmb.com/cuantica/'],
  'ciencia cotidiana' => ['cafe', 'https://beyondthecmb.com/ciencia-cotidiana/'],
  'cosmos' => ['galaxia', 'https://beyondthecmb.com/cosmos-es/'],
];

function limpio(string $t): string {
  return htmlspecialchars($t, ENT_QUOTES, 'UTF-8');
}

// Quita tildes y mayúsculas, para que «Título» y «titulo» valgan igual
function sencillo(string $t): string {
  return strtr(mb_strtolower(trim($t), 'UTF-8'), ['á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u']);
}

function imagen(string $nombre): string {
  return preg_match('~^(https?:)?/~', $nombre) ? $nombre : "/img/$nombre";
}

function codigo_youtube(string $url): string {
  return preg_match('~(?:youtu\.be/|youtube\.com/(?:watch\?(?:\S*&)?v=|embed/|shorts/))([\w-]{11})~', $url, $m) ? $m[1] : '';
}

/* Lee un artículo: los datos de arriba, entre las dos líneas ---, y el texto */
function leer(string $nombre): ?array {
  $archivo = __DIR__ . "/articulos/$nombre.md";
  if (!preg_match('/^[a-z0-9-]+$/', $nombre) || !is_file($archivo)) return null;
  $todo = str_replace(["\r\n", "\u{FEFF}"], ["\n", ''], file_get_contents($archivo));
  if (!preg_match('/^\s*---\s*\n(.*?)\n---[ \t]*(?:\n(.*))?$/s', $todo, $m)) return null;
  $a = array_fill_keys(['titulo', 'subtitulo', 'entradilla', 'descripcion corta', 'tipo', 'seccion', 'fecha', 'imagen', 'video', 'oculto'], '');
  foreach (explode("\n", $m[1]) as $linea) {
    [$dato, $valor] = array_pad(explode(':', $linea, 2), 2, '');
    $a[sencillo($dato)] = trim($valor);
  }
  $a['nombre'] = $nombre;
  $a['texto'] = trim($m[2] ?? '');
  $a['oculto'] = sencillo($a['oculto']) === 'si';
  $a['video'] = codigo_youtube($a['video']);
  [$a['fondo'], $a['pagina']] = SECCIONES[sencillo($a['seccion'])] ?? ['galaxia', '/'];
  // Los que todavía no tienen texto enlazan al WordPress
  $a['enlace'] = $a['texto'] === '' ? "https://beyondthecmb.com/$nombre/" : "/$nombre/";
  return $a;
}

function video(string $codigo, string $imagen, string $titulo): string {
  // YouTube no se carga hasta que se pulsa (lo hace js/articulo.js)
  return '<a class="video" href="https://www.youtube.com/watch?v=' . $codigo . '" data-video="' . $codigo . '" data-titulo="' . limpio($titulo) . '">'
    . '<img src="' . limpio($imagen) . '" alt=""><span class="boton">Ver el vídeo</span></a>';
}

/* Negritas, cursivas y enlaces dentro de un párrafo */
function frase(string $t): string {
  $t = limpio($t);
  $enlaces = [];
  $t = preg_replace_callback('~\[([^\]]+)\]\(((?:https?://|mailto:|/|#)[^\s)]*)\)~', function ($m) use (&$enlaces) {
    $enlaces[] = '<a href="' . $m[2] . '">';
    return "\x01" . (count($enlaces) - 1) . "\x02$m[1]</a>";
  }, $t);
  $t = preg_replace('/\*\*(?=\S)(.+?)(?<=\S)\*\*/su', '<strong>$1</strong>', $t);
  $t = preg_replace('/\*(?=\S)(.+?)(?<=\S)\*/su', '<em>$1</em>', $t);
  return preg_replace_callback('/\x01(\d+)\x02/', fn($m) => $enlaces[$m[1]], $t);
}

/* Convierte el texto del artículo en HTML, bloque a bloque */
function texto(string $t): string {
  // Títulos, imágenes, vídeos, piezas y listas cuentan como bloque aunque no se deje una línea en blanco
  $t = preg_replace('~^(#{2,3} .+|!\[.*\]\(.+\)(?:\{\w+\})?|https?://\S+|\[pieza:.*\])[ \t]*$~mu', "\n$1\n", $t);
  $t = preg_replace('/^(?!- |\d+\. |\s)(.+)\n(?=- |\d+\. )/mu', "$1\n\n", $t);
  $html = '';
  foreach (preg_split('/\n\s*\n/', trim($t)) as $b) {
    $b = trim($b);
    if ($b === '') continue;
    if (preg_match('/^(##|###) (.+)$/u', $b, $m)) {
      $n = strlen($m[1]);
      $html .= "<h$n>" . frase($m[2]) . "</h$n>\n";
    } elseif (preg_match('/^!\[(.*)\]\((\S+)\)(?:\{(derecha|izquierda)\})?$/u', $b, $m)) {
      $pie = $m[1] === '' ? '' : '<figcaption>' . frase($m[1]) . '</figcaption>';
      $html .= '<figure class="' . ($m[3] ?? 'centro') . '"><img src="' . limpio(imagen($m[2])) . '" alt="" loading="lazy">' . "$pie</figure>\n";
    } elseif (preg_match('~^https?://\S+$~', $b) && ($v = codigo_youtube($b))) {
      $html .= '<div class="centro">' . video($v, "https://i.ytimg.com/vi/$v/hqdefault.jpg", 'Vídeo de YouTube') . "</div>\n";
    } elseif (preg_match('/^\[pieza: *([a-z0-9-]+)\]$/', $b, $m)) {
      $pieza = __DIR__ . "/piezas/$m[1].html";
      if (is_file($pieza)) $html .= '<div class="pieza">' . file_get_contents($pieza) . "</div>\n";
    } elseif (preg_match('/^(- |\d+\. )/', $b)) {
      $tipo = $b[0] === '-' ? 'ul' : 'ol';
      $puntos = preg_split('/^(?:- |\d+\. )/m', $b, -1, PREG_SPLIT_NO_EMPTY);
      $html .= "<$tipo>" . implode('', array_map(fn($p) => '<li>' . frase(trim($p)) . '</li>', $puntos)) . "</$tipo>\n";
    } elseif ($b[0] === '>') {
      $html .= '<blockquote>' . nl2br(frase(preg_replace('/^> ?/m', '', $b))) . "</blockquote>\n";
    } else {
      $html .= '<p>' . nl2br(frase($b)) . "</p>\n";
    }
  }
  return $html;
}

/* Tres artículos más: primero los de la misma sección y, dentro de eso, los más nuevos */
function relacionados(array $a): array {
  $otros = [];
  foreach (glob(__DIR__ . '/articulos/*.md') as $archivo) {
    $o = leer(basename($archivo, '.md'));
    if ($o && $o['nombre'] !== $a['nombre'] && !$o['oculto']) $otros[] = $o;
  }
  usort($otros, fn($x, $y) => [$y['fondo'] === $a['fondo'], $y['fecha']] <=> [$x['fondo'] === $a['fondo'], $x['fecha']]);
  return array_slice($otros, 0, 3);
}

$a = leer($_GET['a'] ?? '');
if (!$a || $a['texto'] === '') {
  http_response_code(404);
  readfile(__DIR__ . '/404.html');
  exit;
}
header('Cache-Control: no-cache');
$completo = trim($a['titulo'] . ' ' . $a['subtitulo']);
$foto = imagen($a['imagen']);
$fecha = preg_match('/^(\d{4})-(\d\d)-(\d\d)$/', $a['fecha'], $f) && checkdate((int) $f[2], (int) $f[3], (int) $f[1])
  ? (int) $f[3] . ' de ' . MESES[$f[2] - 1] . ' de ' . $f[1] : '';
?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= limpio($completo) ?> · BeyondTheCMB</title>
<?php if ($a['oculto']): ?>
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
  <meta property="article:published_time" content="<?= $a['fecha'] ?>">
<?php endif ?>
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#050507">
  <link rel="icon" href="/img/icono.svg?v=2" type="image/svg+xml">
  <link rel="preload" href="/fuentes/unbounded.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/estilo.css">
  <link rel="stylesheet" href="/css/articulo.css">
  <script src="/js/escalas.js" defer></script>
  <script src="/js/articulo.js" defer></script>
</head>
<body>
  <div class="pagina">
    <a class="saltar" href="#texto">Saltar al contenido</a>

<?php readfile(__DIR__ . '/partes/barra.html') ?>

    <main>
      <article>
        <header class="apertura escena <?= $a['fondo'] ?>">
          <canvas aria-hidden="true"></canvas>
          <div class="presentacion">
            <p class="tipo"><?= limpio($a['tipo']) ?> · <a href="<?= $a['pagina'] ?>"><?= limpio($a['seccion']) ?></a></p>
            <h1><?= limpio($a['titulo']) ?><?php if ($a['subtitulo'] !== ''): ?> <span><?= limpio($a['subtitulo']) ?></span><?php endif ?></h1>
            <p class="entradilla"><?= limpio($a['entradilla']) ?></p>
<?php if ($fecha): ?>
            <time datetime="<?= $a['fecha'] ?>"><?= $fecha ?></time>
<?php endif ?>
          </div>
<?php if ($a['video']): ?>
          <?= video($a['video'], $foto, $completo) ?>

<?php else: ?>
          <div class="video"><img src="<?= limpio($foto) ?>" alt=""></div>
<?php endif ?>
        </header>

        <div class="texto" id="texto">
<?= texto($a['texto']) ?>
        </div>
      </article>

      <section class="publicaciones seguir">
        <h2 class="franja">Sigue explorando</h2>
        <div class="lista">
<?php foreach (relacionados($a) as $r): ?>
        <article class="post">
          <a href="<?= $r['enlace'] ?>">
            <span class="foto">
              <img class="apagada" src="<?= limpio(imagen($r['imagen'])) ?>" alt="" loading="lazy">
              <img class="color" src="<?= limpio(imagen($r['imagen'])) ?>" alt="" loading="lazy">
            </span>
            <span class="tipo"><?= limpio($r['tipo']) ?> · <?= limpio($r['seccion']) ?></span>
            <h3><?= limpio(trim($r['titulo'] . ' ' . $r['subtitulo'])) ?></h3>
            <span class="resumen corta"><?= limpio($r['descripcion corta']) ?></span>
          </a>
        </article>
<?php endforeach ?>
        </div>
      </section>
    </main>

<?php readfile(__DIR__ . '/partes/pie.html') ?>
  </div>
</body>
</html>
