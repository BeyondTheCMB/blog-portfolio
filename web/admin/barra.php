<div class="editor" id="editor" data-antes="<?= $a['nombre'] ?>" data-estado="<?= $a['borrador'] ? 'borrador' : 'publicado' ?>" data-imagen="<?= limpio($a['imagen']) ?>">
      <div class="fila">
        <a class="volver" href="/admin/">← Artículos</a>
        <span class="aviso" id="aviso" role="status"></span>
        <button type="button" id="abrir-datos" aria-expanded="false" aria-controls="datos">Datos</button>
        <button type="button" id="guardar"></button>
        <button type="button" class="principal" id="publicar"></button>
      </div>
      <div class="fila formato" role="toolbar" aria-label="Formato del texto">
        <button type="button" data-orden="h2">Título</button>
        <button type="button" data-orden="h3">Subtítulo</button>
        <button type="button" data-orden="bold" title="Ctrl+B"><b>Negrita</b></button>
        <button type="button" data-orden="italic" title="Ctrl+I"><i>Cursiva</i></button>
        <button type="button" data-orden="enlace">Enlace</button>
        <button type="button" data-orden="insertUnorderedList">Lista</button>
        <button type="button" data-orden="insertOrderedList">Lista 1, 2, 3</button>
        <button type="button" data-orden="blockquote">Cita</button>
        <button type="button" data-orden="imagen">Imagen</button>
        <button type="button" data-orden="video">Vídeo</button>
      </div>
      <div class="datos" id="datos" hidden>
        <label>Sección
          <select data-campo="seccion">
<?php foreach (['Cuántica', 'Ciencia cotidiana', 'Cosmos'] as $s): ?>
            <option data-fondo="<?= SECCIONES[sencillo($s)][0] ?>" <?= sencillo($s) === sencillo($a['seccion']) ? 'selected' : '' ?>><?= $s ?></option>
<?php endforeach ?>
          </select></label>
        <label>Tipo <input data-campo="tipo" list="tipos" value="<?= limpio($a['tipo']) ?>"><datalist id="tipos"><option>Artículo<option>Vídeo<option>Experimentos</datalist></label>
        <label>Fecha <input type="date" data-campo="fecha" value="<?= limpio($a['fecha']) ?>"></label>
        <label>Vídeo de YouTube (opcional) <input type="url" data-campo="video" placeholder="https://www.youtube.com/watch?v=…" value="<?= limpio($a['video']) ?>"></label>
        <label class="ancho">Dirección en la web <input id="nombre" value="<?= $a['nombre'] ?>" placeholder="Sale sola del título" autocapitalize="none" <?= $a['nombre'] !== '' && !$a['borrador'] ? 'readonly title="No se puede cambiar porque ya está publicado"' : '' ?>></label>
        <label class="ancho">Descripción corta, para las tarjetas <textarea data-campo="descripcion corta" rows="2"><?= limpio($a['descripcion corta']) ?></textarea></label>
        <label class="ancho">Descripción larga, para cuando sea la última publicación <textarea data-campo="descripcion larga" rows="3"><?= limpio($a['descripcion larga']) ?></textarea></label>
      </div>
    </div>
    <input type="file" id="archivo" accept="image/jpeg,image/png,image/webp,image/gif" hidden>
    <div class="sobre-foto" id="sobre-foto" hidden>
      <button type="button" data-lado="izquierda">Izquierda</button><button type="button" data-lado="centro">Centro</button><button type="button" data-lado="derecha">Derecha</button><button type="button" data-lado="">Quitar</button>
    </div>
    <dialog id="pedir"><form method="dialog"><label><span></span><input type="url" required placeholder="https://"></label><div><button value="no" formnovalidate>Cancelar</button><button class="principal" value="si">Añadir</button></div></form></dialog>
