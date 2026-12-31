<?php
/* Las tres secciones, de lo más pequeño a lo más grande. En la página de una de ellas, esa no se puede pulsar */
$actual ??= '';
$abrir = fn($s, $fondo) => $actual === "/$s/" ? "<div class=\"escala $fondo actual\">" : "<a class=\"escala $fondo\" href=\"/$s/\">";
$cerrar = fn($s) => $actual === "/$s/" ? '<span class="aqui">Estás aquí</span></div>' : '<span class="entrar">Explorar</span></a>';
?>
      <section class="empezar" id="empezar">
        <h2 class="franja"><?= $actual === '' ? '¿Por dónde quieres empezar?' : '¿Y ahora, hacia dónde?' ?></h2>
        <!-- De lo más pequeño a lo más grande: el tamaño de un átomo, de una taza y de una galaxia -->
        <div class="escalas" style="--oscuridad:<?= OSCURIDAD ?>%">
          <?= $abrir('cuantica', 'cuantica') ?>

            <canvas aria-hidden="true"></canvas>
            <span class="tamano">0,0000000001 m</span>
            <b>Cuántica</b>
            <span class="que">La ciencia de lo más pequeño.</span>
            <?= $cerrar('cuantica') ?>
          <?= $abrir('ciencia-cotidiana', 'cafe') ?>

            <canvas aria-hidden="true"></canvas>
            <span class="tamano">0,1 m</span>
            <b>Ciencia<br>cotidiana</b>
            <span class="que">La ciencia de todos los días.</span>
            <?= $cerrar('ciencia-cotidiana') ?>
          <?= $abrir('cosmos', 'galaxia') ?>

            <canvas aria-hidden="true"></canvas>
            <span class="tamano">1.000.000.000.000.000.000.000 m</span>
            <b>Cosmos</b>
            <span class="que">La ciencia de lo más grande.</span>
            <?= $cerrar('cosmos') ?>
        </div>
      </section>
