<?php
/* Lo que comparten la portada, los artículos y el editor: leer y guardar los archivos de los artículos
   y convertir su texto en HTML. */

// Los artículos y las imágenes del editor viven FUERA de la carpeta de la web, porque Hostinger borra
// de ella todo lo que no esté en GitHub. Hasta que se estrena el editor se usan los de articulos/.
define('DATOS', getenv('DATOS_WEB') ?: dirname(__DIR__, 2) . '/datos-web');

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
  return $nombre === '' || preg_match('~^(https?:)?/~', $nombre) ? $nombre : "/img/$nombre";
}

function codigo_youtube(string $url): string {
  return preg_match('~(?:youtu\.be/|youtube\.com/(?:watch\?(?:\S*&)?v=|embed/|shorts/))([\w-]{11})~', $url, $m) ? $m[1] : '';
}

function carpeta(): string {
  return is_dir(DATOS . '/articulos') ? DATOS . '/articulos' : dirname(__DIR__) . '/articulos';
}

const CAMPOS = [
  'titulo' => 'título', 'subtitulo' => 'subtítulo', 'entradilla' => 'entradilla',
  'descripcion corta' => 'descripción corta', 'descripcion larga' => 'descripción larga',
  'tipo' => 'tipo', 'seccion' => 'sección', 'fecha' => 'fecha', 'imagen' => 'imagen', 'video' => 'vídeo', 'estado' => 'estado',
];

/* Lee un artículo: los datos de arriba, entre las dos líneas ---, y el texto */
function leer(string $nombre): ?array {
  if (!preg_match('/^[a-z0-9-]+$/D', $nombre)) return null;
  $archivo = carpeta() . "/$nombre.md";
  return is_file($archivo) ? interpretar($nombre, file_get_contents($archivo)) : null;
}

function interpretar(string $nombre, string $todo): ?array {
  $todo = str_replace(["\r\n", "\u{FEFF}"], ["\n", ''], $todo);
  if (!preg_match('/^\s*---\s*\n(.*?)\n---[ \t]*(?:\n(.*))?$/s', $todo, $m)) return null;
  $a = array_fill_keys(array_keys(CAMPOS), '');
  foreach (explode("\n", $m[1]) as $linea) {
    [$dato, $valor] = array_pad(explode(':', $linea, 2), 2, '');
    $a[sencillo($dato)] = trim($valor);
  }
  $a['nombre'] = $nombre;
  $a['texto'] = trim($m[2] ?? '');
  $a['borrador'] = sencillo($a['estado']) === 'borrador';
  $a['codigo'] = codigo_youtube($a['video']);
  [$a['fondo'], $a['pagina']] = SECCIONES[sencillo($a['seccion'])] ?? ['galaxia', '/'];
  // Los que todavía no tienen texto enlazan al WordPress
  $a['enlace'] = $a['texto'] === '' ? "https://beyondthecmb.com/$nombre/" : "/$nombre/";
  return $a;
}

/* Todos los artículos, del más nuevo al más antiguo */
function lista(bool $borradores = false): array {
  $todos = [];
  foreach (glob(carpeta() . '/*.md') as $archivo) {
    $a = leer(basename($archivo, '.md'));
    if ($a && ($borradores || !$a['borrador'])) $todos[] = $a;
  }
  usort($todos, fn($x, $y) => [$y['fecha'], $x['nombre']] <=> [$x['fecha'], $y['nombre']]);
  return $todos;
}

function fecha(string $f): string {
  return preg_match('/^(\d{4})-(\d\d)-(\d\d)$/D', $f, $m) && checkdate((int) $m[2], (int) $m[3], (int) $m[1])
    ? (int) $m[3] . ' de ' . MESES[$m[2] - 1] . ' de ' . $m[1] : '';
}

/* Tarjeta de un artículo, para la portada y «Sigue explorando» */
function tarjeta(array $a): void {
  $foto = limpio(imagen($a['imagen'])); ?>
        <article class="post">
          <a href="<?= $a['enlace'] ?>">
            <span class="foto">
<?php if ($foto): ?>
              <img class="apagada" src="<?= $foto ?>" alt="" loading="lazy">
              <img class="color" src="<?= $foto ?>" alt="" loading="lazy">
<?php endif ?>
            </span>
            <span class="tipo"><?= limpio($a['tipo'] . ' · ' . $a['seccion']) ?></span>
            <h3><?= limpio(trim($a['titulo'] . ' ' . $a['subtitulo'])) ?></h3>
            <span class="resumen corta"><?= limpio($a['descripcion corta']) ?></span>
            <span class="resumen larga"><?= limpio($a['descripcion larga'] ?: $a['descripcion corta']) ?></span>
          </a>
        </article>
<?php
}

function video(string $codigo, string $imagen, string $titulo): string {
  // YouTube no se carga hasta que se pulsa (lo hace js/articulo.js)
  return '<a class="video" href="https://www.youtube.com/watch?v=' . $codigo . '" data-video="' . $codigo . '" data-titulo="' . limpio($titulo) . '">'
    . '<img src="' . limpio($imagen) . '" alt=""><span class="boton">Ver el vídeo</span></a>';
}

// Formato de unas palabras: [así]{literata, grande}
const LETRAS = ['instrument', 'unbounded', 'literata', 'jetbrains', 'caveat'];
const TAMANOS = ['pequeño', 'grande', 'enorme'];
// Fondos de un cuadro de texto
const FONDOS = ['oscuro', 'lila', 'azul', 'claro', 'linea'];
const MARCAS = ['subrayado' => 'u', 'arriba' => 'sup', 'abajo' => 'sub'];

function con_formato(string $texto, string $formato): string {
  $clases = [];
  foreach (preg_split('/\s*,\s*/', trim($formato)) as $f) {
    if (in_array($f, LETRAS, true)) $clases[] = "letra-$f";
    elseif (in_array($f, TAMANOS, true)) $clases[] = 'tam-' . str_replace('ñ', 'n', $f);
    elseif (isset(MARCAS[$f])) $texto = '<' . MARCAS[$f] . ">$texto</" . MARCAS[$f] . '>';
  }
  return $clases ? '<span class="' . implode(' ', $clases) . "\">$texto</span>" : $texto;
}

/* Formato de un bloque entero: {ancho: 10-80; interlineado: 1.5; alinear: centro} en la línea de antes.
   El ancho dice dónde empieza y dónde acaba, en tanto por ciento. Devuelve los atributos de HTML */
function medidas(string $t): string {
  $datos = $estilo = '';
  foreach (explode(';', $t) as $par) {
    [$que, $valor] = array_map('trim', array_pad(explode(':', $par, 2), 2, ''));
    if ($que === 'ancho' && preg_match('/^(\d{1,2}(?:\.5)?)-(\d{1,3}(?:\.5)?)$/D', $valor, $m) && $m[2] <= 100 && $m[2] - $m[1] >= 10) {
      $datos .= " data-ancho=\"$valor\"";
      $estilo .= "--de:$m[1];--a:$m[2];";
    } elseif ($que === 'interlineado' && preg_match('/^[1-3](\.\d{1,2})?$/D', $valor)) {
      $datos .= " data-interlineado=\"$valor\"";
      $estilo .= "--inter:$valor;";
    } elseif ($que === 'alinear' && in_array($valor, ['centro', 'derecha', 'justificado'], true)) {
      $datos .= " data-alinear=\"$valor\"";
    }
  }
  return $datos . ($estilo ? " style=\"$estilo\"" : '');
}

/* Negritas, cursivas y enlaces dentro de un párrafo */
function frase(string $t): string {
  // Una barra invertida delante de un signo lo deja tal cual: \* es un asterisco
  $t = preg_replace_callback('/\\\\([!-\/:-@\[-`{-~])/', fn($m) => "\x03" . ord($m[1]) . "\x04", $t);
  $t = limpio($t);
  $enlaces = [];
  $t = preg_replace_callback('~\[([^\]]+)\]\(((?:https?://|mailto:|/|#)[^\s)]*)\)~', function ($m) use (&$enlaces) {
    $enlaces[] = '<a href="' . $m[2] . '">';
    return "\x01" . (count($enlaces) - 1) . "\x02$m[1]</a>";
  }, $t);
  $t = preg_replace_callback('/\[([^\[\]]+)\]\{([\p{L}, ]+)\}/u', fn($m) => con_formato($m[1], $m[2]), $t);
  $t = preg_replace('/\*\*(?=\S)(.+?)(?<=\S)\*\*(?!\*)/su', '<strong>$1</strong>', $t);
  $t = preg_replace('/\*(?=\S)(.+?)(?<=\S)\*/su', '<em>$1</em>', $t);
  $t = preg_replace_callback('/\x01(\d+)\x02/', fn($m) => $enlaces[$m[1]], $t);
  return preg_replace_callback('/\x03(\d+)\x04/', fn($m) => limpio(chr($m[1])), $t);
}

/* Una maqueta: cuadros de texto y marcos de imagen colocados en una rejilla de 40 columnas.
   Cada uno empieza con {caja: x y ancho alto; …} o {marco: x y ancho alto; imagen: foto.jpg; …}, medidos en casillas */
function maqueta(string $t): string {
  $html = '';
  $trozos = preg_split('/^\{(caja|marco): *([^{}]+)\}[ \t]*$/mu', $t, -1, PREG_SPLIT_DELIM_CAPTURE);
  for ($i = 1; $i < count($trozos); $i += 3) {
    [$tipo, $datos, $dentro] = array_slice($trozos, $i, 3);
    $partes = explode(';', $datos);
    if (!preg_match('/^(\d{1,2}) (\d{1,3}) (\d{1,2}) (\d{1,3})$/D', trim(array_shift($partes)), $m)) $m = [0, 0, 0, 40, 6];
    [$x, $y, $w, $h] = array_map('intval', array_slice($m, 1));
    $x = min($x, 38);
    $w = max(2, min($w, 40 - $x));
    $h = max(1, $h);
    $o = [];
    foreach ($partes as $par) {
      [$que, $valor] = array_map('trim', array_pad(explode(':', $par, 2), 2, ''));
      $o[$que] = $valor;
    }
    $estilo = "--x:$x;--y:$y;--w:$w;--h:$h;";
    $atributos = " data-lugar=\"$x $y $w $h\"";
    if (preg_match('/^-?\d{1,3}$/D', $o['capa'] ?? '')) {
      $atributos .= " data-capa=\"$o[capa]\"";
      $estilo .= "--capa:$o[capa];";
    }
    if (preg_match('/^(\d{1,2}|100) (\d{1,2}|100)$/D', $o['foco'] ?? '', $f)) {
      $atributos .= " data-foco=\"$o[foco]\"";
      $estilo .= "--foco:$f[1]% $f[2]%;";
    }
    foreach (['fondo' => FONDOS, 'forma' => ['redonda', 'circulo'], 'ajuste' => ['entera']] as $que => $valores) {
      if (in_array($o[$que] ?? '', $valores, true)) $atributos .= " data-$que=\"$o[$que]\"";
    }
    if ($tipo === 'caja') {
      $html .= "<div class=\"caja\"$atributos style=\"$estilo\"><div class=\"dentro\">" . texto($dentro) . "</div></div>\n";
      continue;
    }
    $foto = $o['imagen'] ?? '';
    $v = codigo_youtube($o['video'] ?? '');
    if ($v) $atributos .= ' data-video="https://www.youtube.com/watch?v=' . $v . '"';
    elseif ($foto !== '') $atributos .= ' data-imagen="' . limpio($foto) . '"';
    $html .= "<div class=\"caja marco\"$atributos style=\"$estilo\">"
      . ($v ? video($v, "https://i.ytimg.com/vi/$v/hqdefault.jpg", 'Vídeo de YouTube') : ($foto === '' ? '' : '<img src="' . limpio(imagen($foto)) . '" alt="" loading="lazy">'))
      . "</div>\n";
  }
  return "<div class=\"maqueta\">\n$html</div>\n";
}

/* Convierte el texto del artículo en HTML, bloque a bloque */
function texto(string $t): string {
  $partes = preg_split('/^\{maqueta\}[ \t]*\n(.*?)^\{fin\}[ \t]*$/msu', $t, -1, PREG_SPLIT_DELIM_CAPTURE);
  if (count($partes) > 1) {
    return implode('', array_map(fn($p, $i) => $i % 2 ? maqueta($p) : texto($p), $partes, array_keys($partes)));
  }
  // Títulos, imágenes, vídeos, piezas y listas cuentan como bloque aunque no se deje una línea en blanco
  $t = preg_replace('~^(#{2,3} .+|!\[.*\]\(.+\)(?:\{\w+\})?|https?://\S+|\[pieza:.*\]|\{[^{}]+\})[ \t]*$~mu', "\n$1\n", $t);
  $t = preg_replace('/^(?!- |\d+\. |\s)(.+)\n(?=- |\d+\. )/mu', "$1\n\n", $t);
  $html = $medidas = '';
  foreach (preg_split('/\n\s*\n/', trim($t)) as $b) {
    $b = trim($b);
    if ($b === '') continue;
    if (preg_match('/^\{([^{}]+)\}$/', $b, $m)) {    // vale para el bloque que viene después
      $medidas = medidas($m[1]);
      continue;
    }
    $e = '';
    if (preg_match('/^(##|###) (.+)$/u', $b, $m)) {
      $n = strlen($m[1]);
      $e = "<h$n>" . frase($m[2]) . "</h$n>\n";
    } elseif (preg_match('/^!\[(.*)\]\((\S+)\)(?:\{(derecha|izquierda)\})?$/u', $b, $m)) {
      $pie = $m[1] === '' ? '' : '<figcaption>' . frase($m[1]) . '</figcaption>';
      $e = '<figure class="' . ($m[3] ?? 'centro') . '" data-imagen="' . limpio($m[2]) . '"><img src="' . limpio(imagen($m[2])) . '" alt="" loading="lazy">' . "$pie</figure>\n";
    } elseif (preg_match('~^https?://\S+$~', $b) && ($v = codigo_youtube($b))) {
      $e = '<div class="centro" data-bloque="' . limpio($b) . '">' . video($v, "https://i.ytimg.com/vi/$v/hqdefault.jpg", 'Vídeo de YouTube') . "</div>\n";
    } elseif (preg_match('/^\[pieza: *([a-z0-9-]+)\]$/', $b, $m)) {
      $pieza = dirname(__DIR__) . "/piezas/$m[1].html";
      if (is_file($pieza)) $e = '<div class="pieza" data-bloque="' . limpio($b) . '">' . file_get_contents($pieza) . "</div>\n";
    } elseif (preg_match('/^(- |\d+\. )/', $b)) {
      $tipo = $b[0] === '-' ? 'ul' : 'ol';
      $puntos = preg_split('/^(?:- |\d+\. )/m', $b, -1, PREG_SPLIT_NO_EMPTY);
      $e = "<$tipo>" . implode('', array_map(fn($p) => '<li>' . frase(trim($p)) . '</li>', $puntos)) . "</$tipo>\n";
    } elseif ($b[0] === '>') {
      $e = '<blockquote>' . nl2br(frase(preg_replace('/^> ?/m', '', $b))) . "</blockquote>\n";
    } else {
      $e = '<p>' . nl2br(frase($b)) . "</p>\n";
    }
    $html .= $medidas === '' ? $e : preg_replace('/^<\w+/', '$0' . $medidas, $e);
    $medidas = '';
  }
  return $html;
}

/* Tres artículos más: primero los de la misma sección y, dentro de eso, los más nuevos */
function relacionados(array $a): array {
  $otros = array_filter(lista(), fn($o) => $o['nombre'] !== $a['nombre']);
  usort($otros, fn($x, $y) => [$y['fondo'] === $a['fondo'], $y['fecha']] <=> [$x['fondo'] === $a['fondo'], $x['fecha']]);
  return array_slice($otros, 0, 3);
}
