<?php
/* Lo que comparten la portada, los artículos y el editor: leer y guardar los archivos de los artículos
   y convertir su texto en HTML. */

// Los artículos y las imágenes del editor viven FUERA de la carpeta de la web, porque Hostinger borra
// de ella todo lo que no esté en GitHub. Hasta que se estrena el editor se usan los de articulos/.
define('DATOS', getenv('DATOS_WEB') ?: dirname(__DIR__, 2) . '/datos-web');

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// Cada sección: el fondo de la cabecera y su página
const SECCIONES = [
  'cuantica' => ['cuantica', '/cuantica/'],
  'ciencia cotidiana' => ['cafe', '/ciencia-cotidiana/'],
  'cosmos' => ['galaxia', '/cosmos/'],
];

// Todo artículo es de uno de estos dos tipos
const TIPOS = ['Vídeo', 'Artículo'];

// Las páginas que reúnen publicaciones: su dirección, qué dato y qué valor las elige, el título y los párrafos de
// presentación. Si se añade una, hay que ponerla también en el menú (partes/barra.php) y en .htaccess
const LISTADOS = [
  'cuantica' => ['seccion', 'Cuántica', [
    'Lo más pequeño: átomos, bosones, fotones y… ¿cuerdas? Este es el territorio de la física cuántica y todas sus reglas tan extrañas y fascinantes.',
    'Gatos que están vivos y muertos, ondas que son partículas y partículas que son ondas… Aquí hablamos de los ladrillos del Universo y de las 3 fuerzas que los gobiernan.']],
  'ciencia-cotidiana' => ['seccion', 'Ciencia cotidiana', [
    'La ciencia detrás de las cosas que nos rodean en el día a día. ¿Por qué esa hamburguesa está TAN buena? ¿Cómo puede enfriar una nevera? ¿Por qué el cielo es azul y esa nube tiene forma de yunque?',
    'Aquí hablamos de todas esas preguntas que nos surgen en el día a día y, finalmente, les damos solución.']],
  'cosmos' => ['seccion', 'Cosmos', [
    'Lo más grande: planetas, estrellas, galaxias e incluso el propio Universo entero. Este es el territorio de la Relatividad General, del Redshift y de los ingredientes que forman el Universo a gran escala.',
    'Aquí hablamos del Universo y su inmensidad y del Fondo Cósmico de Microondas que inspira el nombre de este blog.']],
  'videos' => ['tipo', 'Vídeo', [
    'Dicen que una imagen vale más que mil palabras. Y con esa misma lógica, 25 imágenes por segundo valen más que 25.000 palabras por segundo.',
    'Aquí encontrarás vídeos explicando cualquier temática científica que se te ocurra. También están todos en [mi canal de YouTube](https://www.youtube.com/@BeyondTheCMB).']],
  'articulos' => ['tipo', 'Artículo', [
    'Para leer con calma: historias, comparaciones y experimentos para entender la ciencia a tu ritmo.']],
];

// Capa negra sobre el fondo de la cabecera, en %. Cada artículo puede llevar la suya con «oscuridad»
const OSCURIDAD = 35;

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
  'tipo' => 'tipo', 'seccion' => 'sección', 'fecha' => 'fecha', 'imagen' => 'imagen', 'video' => 'vídeo', 'borde' => 'borde', 'oscuridad' => 'oscuridad', 'estado' => 'estado',
];

/* Clase del borde blanco de la miniatura, para las que no lo traen en la propia imagen */
function borde(array $a): string {
  return $a['borde'] === 'blanco' ? 'con-borde' : '';
}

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
  $a['texto'] = separar(trim($m[2] ?? ''));
  $a['borrador'] = sencillo($a['estado']) === 'borrador';
  $a['codigo'] = codigo_youtube($a['video']);
  // «Experimentos» y cualquier otro tipo antiguo cuentan como artículo
  $tipo = sencillo($a['tipo']);
  $a['tipo'] = TIPOS[str_starts_with($tipo, 'video') || ($tipo === '' && $a['codigo']) ? 0 : 1];
  [$a['fondo'], $a['pagina']] = SECCIONES[sencillo($a['seccion'])] ?? ['galaxia', '/'];
  $a['capa'] = preg_match('/^\d{1,2}$/D', $a['oscuridad']) ? min(80, (int) $a['oscuridad']) : OSCURIDAD;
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

/* Las publicaciones de una página de LISTADOS */
function listado(string $cual): array {
  [$dato, $valor] = LISTADOS[$cual];
  return array_values(array_filter(lista(), fn($a) => sencillo($a[$dato]) === sencillo($valor)));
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
              <img class="apagada <?= borde($a) ?>" src="<?= $foto ?>" alt="" loading="lazy">
              <img class="color <?= borde($a) ?>" src="<?= $foto ?>" alt="" loading="lazy">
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

function video(string $codigo, string $imagen, string $titulo, string $clase = ''): string {
  // YouTube no se carga hasta que se pulsa (lo hace js/articulo.js)
  return '<a class="video" href="https://www.youtube.com/watch?v=' . $codigo . '" data-video="' . $codigo . '" data-titulo="' . limpio($titulo) . '">'
    . '<img class="' . $clase . '" src="' . limpio($imagen) . '" alt=""><span class="boton">Ver el vídeo</span></a>';
}

// Formato de unas palabras: [así]{literata, grande}
const LETRAS = ['instrument', 'unbounded', 'literata', 'jetbrains', 'caveat'];
const TAMANOS = ['pequeño', 'grande', 'enorme'];
// Fondos de un cuadro de texto
const FONDOS = ['oscuro', 'lila', 'azul', 'claro', 'linea', 'premio'];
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
  $t = preg_replace_callback('~\[((?:[^\[\]]|\[[^\[\]]+\]\{[^{}]+\})+)\]\(((?:https?://|mailto:|/|#)[^\s)]*)\)~', function ($m) use (&$enlaces) {
    $enlaces[] = '<a href="' . $m[2] . '">';
    return "\x01" . (count($enlaces) - 1) . "\x02$m[1]</a>";
  }, $t);
  $t = preg_replace_callback('/\[([^\[\]]+)\]\{([\p{L}, ]+)\}/u', fn($m) => con_formato($m[1], $m[2]), $t);
  $t = preg_replace('/\*\*(?=\S)(.+?)(?<=\S)\*\*(?!\*)/su', '<strong>$1</strong>', $t);
  $t = preg_replace('/\*(?=\S)(.+?)(?<=\S)\*/su', '<em>$1</em>', $t);
  $t = preg_replace_callback('/\x01(\d+)\x02/', fn($m) => $enlaces[$m[1]], $t);
  return preg_replace_callback('/\x03(\d+)\x04/', fn($m) => limpio(chr($m[1])), $t);
}

// Formas para maquetar: las que son polígonos, con sus puntos en un cuadrado de 100 × 100
const POLIGONOS = [
  'triangulo' => '50,0 100,100 0,100',
  'rombo' => '50,0 100,50 50,100 0,50',
  'hexagono' => '25,0 75,0 100,50 75,100 25,100 0,50',
  'estrella' => '50,0 61.8,38.2 100,38.2 69.1,61.8 80.9,100 50,76.4 19.1,100 30.9,61.8 0,38.2 38.2,38.2',
  'bocadillo' => '0,0 100,0 100,76 42,76 20,100 24,76 0,76',
];
const FORMAS = ['linea' => 'Línea', 'flecha' => 'Flecha', 'rectangulo' => 'Rectángulo', 'redondeado' => 'Rectángulo redondeado', 'circulo' => 'Círculo',
  'triangulo' => 'Triángulo', 'rombo' => 'Rombo', 'hexagono' => 'Hexágono', 'estrella' => 'Estrella', 'bocadillo' => 'Bocadillo'];

/* Dibujo de una forma. Las líneas van de esquina a esquina de su cuadro, o rectas si solo ocupa una fila o una columna.
   El editor copia estos dibujos y recoloca las líneas con la misma regla (dibujar() en admin/editor.js) */
function dibujo(string $tipo, int $w = 2, int $h = 1, string $hacia = 'se'): string {
  static $n = 0;
  if (isset(POLIGONOS[$tipo])) return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="' . POLIGONOS[$tipo] . '"/></svg>';
  if ($tipo === 'circulo') return '<svg aria-hidden="true"><ellipse cx="50%" cy="50%" rx="50%" ry="50%"/></svg>';
  if ($tipo !== 'linea' && $tipo !== 'flecha') return '<svg aria-hidden="true"><rect width="100%" height="100%"' . ($tipo === 'redondeado' ? ' rx="18"' : '') . '/></svg>';
  $x = $w === 1 ? [50, 50] : ($hacia[1] === 'o' ? [100, 0] : [0, 100]);
  $y = $h === 1 ? [50, 50] : ($hacia[0] === 'n' ? [100, 0] : [0, 100]);
  $linea = "<line x1=\"$x[0]%\" y1=\"$y[0]%\" x2=\"$x[1]%\" y2=\"$y[1]%\"";
  if ($tipo === 'linea') return "<svg aria-hidden=\"true\">$linea/></svg>";
  $id = 'punta-' . ++$n;
  return "<svg aria-hidden=\"true\"><marker id=\"$id\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"5\" markerHeight=\"5\" orient=\"auto\" overflow=\"visible\"><path d=\"M1 1 9 5 1 9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/></marker>$linea marker-end=\"url(#$id)\"/></svg>";
}

/* Una maqueta: cuadros de texto, formas y marcos de imagen colocados en una rejilla de 40 columnas.
   Cada uno empieza con {caja: x y ancho alto; …}, {marco: x y ancho alto; imagen: foto.jpg; …} o
   {forma: x y ancho alto; tipo: circulo; …}, medidos en casillas */
function maqueta(string $t): string {
  $html = '';
  $trozos = preg_split('/^\{(caja|marco|forma): *([^{}]+)\}[ \t]*$/mu', $t, -1, PREG_SPLIT_DELIM_CAPTURE);
  for ($i = 1; $i < count($trozos); $i += 3) {
    [$tipo, $datos, $dentro] = array_slice($trozos, $i, 3);
    $partes = explode(';', $datos);
    if (!preg_match('/^(\d{1,2}) (\d{1,3}) (\d{1,2}) (\d{1,3})$/D', trim(array_shift($partes)), $m)) $m = [0, 0, 0, 40, 6];
    [$x, $y, $w, $h] = array_map('intval', array_slice($m, 1));
    $x = min($x, 39);
    $w = max(1, min($w, 40 - $x));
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
    foreach (['fondo' => FONDOS, 'vertical' => ['centro', 'abajo'], 'forma' => ['redonda', 'circulo'], 'ajuste' => ['entera']] as $que => $valores) {
      if (in_array($o[$que] ?? '', $valores, true)) $atributos .= " data-$que=\"$o[$que]\"";
    }
    // Logo y texto de un premio recolocados a mano: x, y y ancho, en tanto por ciento del ancho del cuadro
    foreach (['logo', 'texto'] as $que) {
      if ($tipo === 'caja' && preg_match('/^\d{1,3}(\.\d)? \d{1,3}(\.\d)? \d{1,3}(\.\d)?$/D', $o[$que] ?? '')) {
        $p = explode(' ', $o[$que]);
        $atributos .= " data-$que=\"$o[$que]\"";
        $estilo .= "--$que-x:$p[0];--$que-y:$p[1];--$que-w:$p[2];";
      }
    }
    if ($tipo === 'forma') {
      $que = isset(FORMAS[$o['tipo'] ?? '']) ? $o['tipo'] : 'rectangulo';
      $hacia = in_array($o['hacia'] ?? '', ['so', 'ne', 'no'], true) ? $o['hacia'] : 'se';
      $color = preg_match('/^#[0-9a-f]{6}$/D', $o['color'] ?? '') ? $o['color'] : '#8466ff';
      $atributos .= " data-tipo=\"$que\" data-color=\"$color\"" . ($hacia === 'se' ? '' : " data-hacia=\"$hacia\"");
      $estilo .= "--color:$color;";
      if (preg_match('/^\d{1,3}$/D', $o['giro'] ?? '')) {
        $atributos .= " data-giro=\"$o[giro]\"";
        $estilo .= "--giro:$o[giro];";
      }
      foreach (['grosor' => ['fino', 'grueso'], 'trazo' => ['rayas', 'puntos'], 'relleno' => ['no'], 'opacidad' => ['media', 'baja']] as $k => $valores) {
        if (in_array($o[$k] ?? '', $valores, true)) $atributos .= " data-$k=\"$o[$k]\"";
      }
      $html .= "<div class=\"caja forma\"$atributos style=\"$estilo\">" . dibujo($que, $w, $h, $hacia) . "</div>\n";
      continue;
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

/* Publica la versión de propuestas/ que lleve «publicar: sí», una sola vez: cambia el texto y deja los datos de arriba como
   estén en el editor. La versión anterior se guarda antes en la papelera, y esa copia sirve de marca de que ya se hizo */
function estrenar(string $nombre): bool {
  $nueva = dirname(__DIR__) . "/propuestas/$nombre.md";
  $vieja = DATOS . "/articulos/$nombre.md";
  if (!is_file($nueva) || !is_file($vieja) || !is_dir(DATOS . '/papelera')) return false;
  $propuesta = interpretar($nombre, file_get_contents($nueva));
  if (sencillo($propuesta['publicar'] ?? '') !== 'si' || $propuesta['texto'] === '') return false;
  $previa = DATOS . "/papelera/$nombre-antes-" . substr(hash('sha256', $propuesta['texto']), 0, 10) . '.md';
  if (is_file($previa)) return false;
  $antes = file_get_contents($vieja);
  if (!preg_match('/^\s*---\s*\n.*?\n---[ \t]*(?=\n|$)/s', str_replace("\r\n", "\n", $antes), $m)) return false;
  $f = @fopen($previa, 'x');
  if (!$f || fwrite($f, $antes) !== strlen($antes) || !fclose($f)) return false;
  $listo = "$m[0]\n\n$propuesta[texto]\n";
  $previo = "$vieja." . bin2hex(random_bytes(4));
  return file_put_contents($previo, $listo) === strlen($listo) && rename($previo, $vieja);
}

// Las animaciones que llevaban dentro su título y su descripción: [título, animación, filas que ocupa a 15 columnas, descripción, sus filas]
const JUNTAS = [
  'leyenda-autobus' => ['Quién es quién en este autobús', 'quien-es-quien', 12, '', 0],
  'orden-pisos' => ['La ruta de la pereza', 'ruta-pereza', 19, '[pieza: mensaje-ruta]', 4],
  'autobus-hund' => ['', 'pasillo-hund', 15, '[Un autobús con tapicería de ALSA llenándose de electrones. Cada flecha es un viajero.]{pequeño}', 3],
  'autobus-pauli' => ['', 'pasillo-pauli', 15, '[El mismo autobús con los últimos pasajeros en entrar. Toca apretarse.]{pequeño}', 3],
  'sienta-electrones' => ['Sienta a los cuatro electrones', 'juego-asientos', 10, '[pieza: mensaje-asientos]', 4],
  'autobus-atomico' => ['El autobús atómico', 'autobus-pisos', 18, '[pieza: mensaje-autobus]', 5],
];

/* Cambia cada animación de JUNTAS por un cuadro para el título, otro para la animación y otro para la descripción, así cada
   uno se mueve por su cuenta en el editor. Se hace al leer: el archivo cambia cuando el artículo se guarda */
function separar(string $t): string {
  $cuales = implode('|', array_keys(JUNTAS));
  if (!preg_match("/^\\[pieza: *($cuales)\\]/m", $t)) return $t;
  $t = preg_replace_callback('/^\{maqueta\}[ \t]*\n.*?^\{fin\}[ \t]*$/msu', function ($maqueta) use ($cuales) {
    $sola = "/^\\{caja: *(\\d+) (\\d+) (\\d+) (\\d+)([^{}]*)\\}\\s*\\[pieza: *($cuales)\\]\\s*?\\n(?=\\s*\\{)/mu";
    if (!preg_match($sola, $maqueta[0])) return $maqueta[0];
    // Los cuadros de texto de al lado tienen que medir lo que ocupan: si no, las filas crecen y separan los cuadros nuevos
    $abajo = 0;
    $nueva = preg_replace_callback('/^\{caja: *(\d+) (\d+) (\d+) (\d+)([^{}]*)\}\s*\n(.*?)(?=^\{)/msu', function ($m) use (&$abajo) {
      [, $x, $y, $w, $h, $mas, $dentro] = $m;
      if (str_contains($dentro, '[pieza:')) return $m[0];
      $filas = 0;
      foreach (preg_split('/\n\s*\n|\n(?=\d+\. |- )/', trim($dentro)) as $b) {
        $letras = mb_strlen(preg_replace('/^#+ |\*\*/u', '', $b));
        $filas += str_starts_with($b, '#') ? 1.4 * ceil($letras / ($w * 1.5)) + ($filas ? 2.5 : 1) : 1.24 * ceil($letras / ($w * 2.85)) + 0.95;
      }
      $h = max((int) $h, (int) ceil($filas));
      $abajo = max($abajo, $y + $h);
      return "{caja: $x $y $w $h$mas}\n$dentro";
    }, $maqueta[0]);
    return preg_replace_callback($sola, function ($m) use ($abajo) {
      [, $x, $y, $w, , $mas, $cual] = $m;
      [$titulo, $pieza, $alto, $texto, $filas] = JUNTAS[$cual];
      if (!str_starts_with($pieza, 'pasillo') && $pieza !== 'quien-es-quien') $alto = (int) ceil($alto * $w / 15);
      $cosas = array_filter([["### $titulo", $titulo === '' ? 0 : 2], ["[pieza: $pieza]", $alto], [$texto, $filas]], fn($c) => $c[1]);
      // Si estaba centrado o abajo, el conjunto se queda a la misma altura que antes
      $sobra = max(0, $abajo - $y - array_sum(array_column($cosas, 1)));
      if (str_contains($mas, 'vertical: centro')) $y += intdiv($sobra, 2);
      elseif (str_contains($mas, 'vertical: abajo')) $y += $sobra;
      $mas = preg_replace('/; *vertical: *\w+/', '', $mas);
      $salida = '';
      foreach ($cosas as [$que, $h]) {
        $salida .= "{caja: $x $y $w $h$mas}\n$que\n";
        $y += $h;
      }
      return $salida;
    }, $nueva);
  }, $t);
  // Las que no estaban solas en su cuadro se separan ahí mismo, una cosa debajo de otra
  return preg_replace_callback("/^\\[pieza: *($cuales)\\][ \\t]*$/mu", function ($m) {
    [$titulo, $pieza, , $texto] = JUNTAS[$m[1]];
    return trim(($titulo === '' ? '' : "### $titulo\n\n") . "[pieza: $pieza]\n\n$texto");
  }, $t);
}

/* Un artículo en texto corrido: un párrafo por línea, los títulos con # delante, sin pies de foto ni piezas */
function corrido(array $a): string {
  $html = preg_replace(['~<figure.*?</figure>~s', '~<p[^>]*>(?:<\w+>)*<span class="[^"]*tam-pequeno.*?</p>~s'], '', texto(preg_replace('/^\[pieza:.*\][ \t]*$/mu', '', $a['texto'])));
  preg_match_all('~<(p|h2|h3|li|blockquote)\b[^>]*>(.*?)</\1>~s', $html, $m, PREG_SET_ORDER);
  $lineas = ['# ' . trim("$a[titulo] $a[subtitulo]")];
  foreach ($m as [, $tipo, $dentro]) {
    $t = trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags(str_replace('<br', ' <br', $dentro)), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
    if ($t !== '') $lineas[] = ($tipo[0] === 'h' ? '# ' : '') . $t;
  }
  return implode("\n", $lineas);
}

/* Tres artículos más: primero los de la misma sección y, dentro de eso, los más nuevos */
function relacionados(array $a): array {
  $otros = array_filter(lista(), fn($o) => $o['nombre'] !== $a['nombre']);
  usort($otros, fn($x, $y) => [$y['fondo'] === $a['fondo'], $y['fecha']] <=> [$x['fondo'] === $a['fondo'], $x['fecha']]);
  return array_slice($otros, 0, 3);
}
