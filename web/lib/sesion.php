<?php
/* Entrada al editor: una contraseña, guardada cifrada fuera de la carpeta de la web */

// Huella del código de instalación, que solo sirve para crear la contraseña la primera vez.
// Si se olvida la contraseña: borrar datos-web/clave.php en Hostinger y volver a usar el código.
const INSTALACION = '8fab20431227db2c988632d9ad570b8239183bc000886319fa913c898f5314d8';

function sesion(): void {
  if (session_status() === PHP_SESSION_ACTIVE) return;
  $mes = 30 * 86400;
  ini_set('session.gc_maxlifetime', (string) $mes);
  ini_set('session.use_strict_mode', '1');
  session_save_path(DATOS . '/sesiones');
  session_name('btc_admin');
  session_set_cookie_params([
    'lifetime' => $mes, 'path' => '/', 'httponly' => true, 'samesite' => 'Strict',
    'secure' => !in_array(explode(':', $_SERVER['HTTP_HOST'] ?? '')[0], ['localhost', '127.0.0.1'], true),
  ]);
  session_start();
}

function clave(): string {
  return is_file(DATOS . '/clave.php') ? (string) require DATOS . '/clave.php' : '';
}

function dentro(): bool {
  if (empty($_COOKIE['btc_admin']) || clave() === '') return false;
  sesion();
  // Al cambiar la contraseña dejan de valer las sesiones anteriores
  return hash_equals(hash('sha256', clave()), $_SESSION['clave'] ?? '');
}

function entrar(): void {
  sesion();
  session_regenerate_id(true);
  $_SESSION['clave'] = hash('sha256', clave());
}
