<?php require __DIR__ . '/cabeza.php'; $primera = clave() === '' ?>
<body class="entrada-admin">
  <form method="post" action="/admin/?accion=<?= $primera ? 'crear' : 'entrar' ?>">
    <h1><?= $primera ? 'Estrena tu editor' : 'Editor' ?></h1>
<?php if ($primera): ?>
    <p>Elige la contraseña con la que entrarás a partir de ahora.</p>
    <label>Código de instalación <input name="codigo" required autocomplete="off" autocapitalize="none"></label>
<?php endif ?>
    <label>Contraseña<?= $primera ? ' (10 caracteres o más)' : '' ?> <input type="password" name="clave" required <?= $primera ? 'minlength="10" autocomplete="new-password"' : 'autocomplete="current-password" autofocus' ?>></label>
<?php if ($primera): ?>
    <label>Repite la contraseña <input type="password" name="repetida" required autocomplete="new-password"></label>
<?php endif ?>
<?php if ($error): ?>
    <p class="aviso mal" role="alert"><?= limpio($error) ?></p>
<?php endif ?>
    <button class="boton"><?= $primera ? 'Crear contraseña y entrar' : 'Entrar' ?></button>
  </form>
</body>
</html>
