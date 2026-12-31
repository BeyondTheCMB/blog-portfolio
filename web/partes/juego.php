<?php
/* Lo que hay a la derecha del título en las páginas de listado. Recibe $cual y $publicaciones.
   Los dibujos y las cuentas están en js/juegos.js */
?>
<?php if ($cual === 'cuantica'): ?>
        <div class="juego" data-juego="rendijas">
          <h2>¿Onda o partícula? Depende de si miras</h2>
          <canvas aria-hidden="true"></canvas>
          <div class="mandos">
            <button type="button" class="boton" aria-pressed="false">Mirar por dónde pasan</button>
            <output></output>
          </div>
        </div>
<?php elseif ($cual === 'ciencia-cotidiana'): ?>
        <div class="juego" data-juego="hervir">
          <h2>¿A qué temperatura hierve el agua?</h2>
          <canvas aria-hidden="true"></canvas>
          <div class="mandos">
            <input type="range" min="0" max="7" step="1" value="1" aria-label="Lugar">
            <output></output>
          </div>
        </div>
<?php elseif ($cual === 'cosmos'): ?>
        <div class="juego" data-juego="pasado">
          <h2>Mirar lejos es mirar al pasado</h2>
          <canvas aria-hidden="true"></canvas>
          <div class="mandos">
            <input type="range" min="0" max="6" step="1" value="0" aria-label="Hasta dónde miras">
            <output></output>
          </div>
        </div>
<?php elseif ($publicaciones): $una = $publicaciones[array_rand($publicaciones)] ?>
        <div class="juego azar" data-juego="plasma">
          <canvas aria-hidden="true"></canvas>
          <h2>¿No sabes cuál elegir?</h2>
          <a class="boton boton-negro" href="<?= $una['enlace'] ?>"><?= $cual === 'videos' ? 'Un vídeo al azar' : 'Un artículo al azar' ?></a>
        </div>
<?php endif ?>
