<?php require __DIR__ . '/cabeza.php' ?>
<body class="lista-admin">
  <header>
    <h1>Artículos</h1>
    <a class="boton" href="/admin/?accion=nuevo">Escribir uno nuevo</a>
  </header>
<?php if ($n = count(por_traer())): ?>
  <form class="traer" method="post" action="/admin/?accion=traer">
    <p><?= $n === 1 ? 'Hay un artículo del WordPress ya adaptado' : "Hay $n artículos del WordPress ya adaptados" ?> al formato nuevo. Los que ya has escrito aquí no se tocan.</p>
    <button class="boton">Traerlos a la web</button>
  </form>
<?php endif ?>
  <ul class="articulos">
<?php foreach ($articulos as $a): $fuera = $a['texto'] === '' && !$a['borrador'] ?>
    <li>
      <a class="abrir" href="/admin/?accion=editar&amp;a=<?= $a['nombre'] ?>">
        <span class="mini"><?php if ($a['imagen'] !== ''): ?><img class="<?= borde($a) ?>" src="<?= limpio(imagen($a['imagen'])) ?>" alt="" loading="lazy"><?php endif ?></span>
        <span><b><?= limpio($a['titulo'] ?: 'Sin título') ?></b>
        <small><?= limpio(implode(' · ', array_filter([$a['tipo'], $a['seccion'], fecha($a['fecha'])]))) ?></small></span>
      </a>
      <span class="estado <?= $a['borrador'] ? 'borrador' : ($fuera ? 'fuera' : '') ?>"><?= $a['borrador'] ? 'Borrador' : ($fuera ? 'En WordPress' : 'Publicado') ?></span>
<?php if (!$fuera): ?>
      <a class="ver" href="/<?= $a['nombre'] ?>/" target="_blank">Ver</a>
      <form method="post" action="/admin/?accion=borrar" data-titulo="<?= limpio($a['titulo'] ?: 'Sin título') ?>"><input type="hidden" name="nombre" value="<?= $a['nombre'] ?>"><button>Borrar</button></form>
<?php endif ?>
    </li>
<?php endforeach ?>
  </ul>
  <footer>
    <a href="/">Ver la web</a>
    <a href="/admin/?accion=copia">Descargar una copia de todo</a>
    <form method="post" action="/admin/?accion=salir"><button>Salir</button></form>
  </footer>
  <script>
    for (const f of document.querySelectorAll('form[data-titulo]')) {
      f.addEventListener('submit', (e) => { if (!confirm(`¿Borrar «${f.dataset.titulo}»? Dejará de verse en la web.`)) e.preventDefault(); });
    }
  </script>
</body>
</html>
