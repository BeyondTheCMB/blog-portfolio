<?php
/* El formulario de contacto: comprueba lo que llega y lo manda al correo de Enric. No guarda los mensajes */

const CORREO = 'enricponceleon@outlook.es';
const REMITENTE = 'web@beyondthecmb.com';   // del propio dominio, para que no lo tomen por correo falso
const ENVIADO = 'Mensaje lanzado. ¡Gracias por escribirme!';
const TOPE = 40;                            // mensajes al día, por si un robot se cuela

/* Devuelve '' si el mensaje ha salido, o lo que hay que corregir */
function mandar(array $datos): string {
  $d = [];
  foreach (['nombre', 'correo', 'mensaje', 'web'] as $c) {
    $d[$c] = is_string($datos[$c] ?? null) ? trim(mb_scrub($datos[$c], 'UTF-8')) : '';
  }
  if ($d['web'] !== '') return '';   // casilla invisible: solo la rellenan los robots, y no hace falta que lo sepan
  $nombre = mb_substr(preg_replace('/[\x00-\x1F\x7F]+/', ' ', $d['nombre']), 0, 100);
  if ($nombre === '' || $d['mensaje'] === '') return 'Faltan el nombre o el mensaje.';
  if (!filter_var($d['correo'], FILTER_VALIDATE_EMAIL)) return 'Revisa tu correo electrónico: parece que le falta algo.';
  if (mb_strlen($d['mensaje']) > 5000) return 'El mensaje es demasiado largo. El máximo son 5.000 letras.';

  $fallo = 'El mensaje no ha podido salir. Escríbeme directamente a ' . CORREO . '.';
  if (!hay_sitio()) return $fallo;
  $salio = @mail(
    CORREO,
    mb_encode_mimeheader("Mensaje de $nombre desde la web", 'UTF-8', 'B', "\r\n"),
    chunk_split(base64_encode("$nombre ($d[correo]) te ha escrito desde beyondthecmb.com:\n\n$d[mensaje]\n")),
    ['From' => 'BeyondTheCMB <' . REMITENTE . '>', 'Reply-To' => $d['correo'], 'MIME-Version' => '1.0',
     'Content-Type' => 'text/plain; charset=UTF-8', 'Content-Transfer-Encoding' => 'base64'],
  );
  return $salio ? '' : $fallo;
}

/* Cuenta los mensajes del día en datos-web/. Solo guarda la fecha y el número */
function hay_sitio(): bool {
  if (!is_dir(DATOS)) return true;
  $f = @fopen(DATOS . '/mensajes-hoy.txt', 'c+');
  if (!$f) return true;
  flock($f, LOCK_EX);
  [$dia, $n] = array_pad(explode(' ', (string) stream_get_contents($f)), 2, 0);
  $n = $dia === date('Y-m-d') ? (int) $n + 1 : 1;
  ftruncate($f, 0);
  rewind($f);
  fwrite($f, date('Y-m-d') . " $n");
  fclose($f);
  return $n <= TOPE;
}
