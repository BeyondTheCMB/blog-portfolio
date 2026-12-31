<?php
/* La barra de arriba de toda la web. $actual es la dirección que se marca en el menú y $dentro_de dice que
   no es esa misma página, sino un artículo suyo. En pantallas estrechas el menú se abre con el botón */
$actual ??= '';
$dentro_de ??= false;
?>
    <header class="barra">
      <a class="logo" href="/" aria-label="BeyondTheCMB, inicio"><svg width="46" height="46" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="arco" gradientUnits="userSpaceOnUse" x1="-14" y1="-31" x2="31" y2="14"><stop stop-color="#FF8A2B"/><stop offset=".5" stop-color="#D8649A"/><stop offset="1" stop-color="#8466FF"/></linearGradient></defs><g transform="translate(15.34 84.66) scale(0.8565)"><path d="M-13.8 -31.1A34 34 0 0 1 31.1 13.8A67.0 67.0 0 0 0 -13.8 -31.1Z" fill="url(#arco)"/><path d="M-1.4 -40.5L0.4 -48.0L18.4 -73.7L14.3 -37.9A40.5 40.5 0 0 0 -1.4 -40.5ZM20.3 -35.1L38.6 -58.4L94.8 -94.8L58.4 -38.6L35.1 -20.2A40.5 40.5 0 0 0 20.3 -35.1ZM37.9 -14.3L73.7 -18.4L48.0 -0.4L40.5 1.4A40.5 40.5 0 0 0 37.9 -14.3Z" fill="#fff"/></g></svg>beyondthecmb</a>
      <button type="button" class="abrir-menu" popovertarget="menu">Menú</button>
      <nav class="menu" id="menu" popover aria-label="Principal">
<?php foreach ([['/cuantica/', 'Cuántica'], ['/ciencia-cotidiana/', 'Ciencia cotidiana'], ['/cosmos/', 'Cosmos'], [], ['/videos/', 'Vídeos'], ['/articulos/', 'Artículos'], []] as $m): ?>
        <?= $m ? "<a href=\"$m[0]\"" . ($m[0] === $actual ? ' aria-current="' . ($dentro_de ? 'true' : 'page') . '"' : '') . ">$m[1]</a>" : '<i></i>' ?>

<?php endforeach ?>
        <a href="https://beyondthecmb.com/quien-soy/portfolio-esp/">Portfolio</a>
        <a href="https://beyondthecmb.com/en/home/" lang="en" aria-label="English">EN</a>
      </nav>
    </header>
