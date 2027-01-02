<div class="editor" id="editor" data-antes="<?= $a['nombre'] ?>" data-estado="<?= $a['borrador'] ? 'borrador' : 'publicado' ?>" data-imagen="<?= limpio($a['imagen']) ?>">
      <div class="fila">
        <a class="volver" href="/admin/">← Artículos</a>
        <span class="aviso" id="aviso" role="status"></span>
        <button type="button" id="quitar-huecos" hidden></button>
        <button type="button" id="ver-marcas" aria-pressed="false" title="Ver marcas ocultas: párrafos, espacios y huecos" aria-label="Ver marcas ocultas">¶</button>
        <button type="button" id="abrir-datos" aria-expanded="false" aria-controls="datos">Datos</button>
        <button type="button" id="guardar"></button>
        <button type="button" class="principal" id="publicar"></button>
      </div>
      <div class="fila formato" role="toolbar" aria-label="Formato del texto">
        <button type="button" data-orden="deshacer" title="Deshacer (Ctrl+Z)" aria-label="Deshacer"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5 3.5 8.5 7 12"/><path d="M4 8.5h7.5a4 4 0 0 1 0 8H8"/></svg></button>
        <button type="button" data-orden="rehacer" title="Rehacer (Ctrl+Y)" aria-label="Rehacer"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m13 5 3.5 3.5L13 12"/><path d="M16 8.5H8.5a4 4 0 0 0 0 8H12"/></svg></button>
        <i class="sep"></i>
        <select data-orden="estilo" title="Estilo" aria-label="Estilo"><option value="p">Texto</option><option value="h2">Título</option><option value="h3">Subtítulo</option><option value="blockquote">Cita</option></select>
        <select data-orden="letra" title="Fuente" aria-label="Fuente"><option value="normal">Fuente</option><option value="instrument">Instrument Sans</option><option value="unbounded">Unbounded</option><option value="literata">Literata</option><option value="jetbrains">JetBrains Mono</option><option value="caveat">Caveat</option></select>
        <select data-orden="tamano" title="Tamaño" aria-label="Tamaño"><option value="2">Pequeño</option><option value="3">Mediano</option><option value="5">Grande</option><option value="6">Muy grande</option></select>
        <i class="sep"></i>
        <button type="button" data-orden="bold" title="Negrita (Ctrl+B)" aria-label="Negrita"><b>N</b></button>
        <button type="button" data-orden="italic" title="Cursiva (Ctrl+I)" aria-label="Cursiva"><i>K</i></button>
        <button type="button" data-orden="underline" title="Subrayado (Ctrl+U)" aria-label="Subrayado"><u>S</u></button>
        <button type="button" data-orden="superscript" title="Superíndice" aria-label="Superíndice">x<sup>2</sup></button>
        <button type="button" data-orden="subscript" title="Subíndice" aria-label="Subíndice">x<sub>2</sub></button>
        <i class="sep"></i>
        <button type="button" data-orden="alinear-izquierda" title="Alinear a la izquierda" aria-label="Alinear a la izquierda"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 4.5h14M3 8.2h9M3 11.8h14M3 15.5h9"/></svg></button>
        <button type="button" data-orden="alinear-centro" title="Centrar" aria-label="Centrar"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 4.5h14M5.5 8.2h9M3 11.8h14M5.5 15.5h9"/></svg></button>
        <button type="button" data-orden="alinear-derecha" title="Alinear a la derecha" aria-label="Alinear a la derecha"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 4.5h14M8 8.2h9M3 11.8h14M8 15.5h9"/></svg></button>
        <button type="button" data-orden="alinear-justificado" title="Justificar" aria-label="Justificar"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 4.5h14M3 8.2h14M3 11.8h14M3 15.5h14"/></svg></button>
        <select data-orden="interlineado" title="Interlineado" aria-label="Interlineado"><option value="1.15">↕ 1,15</option><option value="1.4">↕ 1,4</option><option value="">↕ 1,7</option><option value="2">↕ 2</option><option value="2.5">↕ 2,5</option></select>
        <i class="sep"></i>
        <button type="button" data-orden="insertUnorderedList" title="Lista de puntos" aria-label="Lista de puntos"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 5h9M8 10h9M8 15h9"/><path d="M3.8 5h.01M3.8 10h.01M3.8 15h.01" stroke-width="3"/></svg></button>
        <button type="button" data-orden="insertOrderedList" title="Lista numerada" aria-label="Lista numerada"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M9 5h8M9 10h8M9 15h8"/><path d="M3 3.8 4.3 3v4.5M3 12.6c.3-1 2.4-1 2.3.3C5.2 14 3 15 3 16.5h2.5" stroke-width="1.3"/></svg></button>
        <i class="sep"></i>
        <button type="button" data-orden="enlace" title="Enlace" aria-label="Enlace"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 11.5a3 3 0 0 0 4.3 0l2.7-2.7a3 3 0 0 0-4.3-4.3l-1 1"/><path d="M11.5 8.5a3 3 0 0 0-4.3 0l-2.7 2.7a3 3 0 0 0 4.3 4.3l1-1"/></svg></button>
        <button type="button" data-orden="imagen" title="Imagen" aria-label="Imagen"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="4" width="15" height="12" rx="1.5"/><circle cx="7" cy="8.3" r="1.3"/><path d="m3 14.5 4.2-3.7 2.8 2.4 3-3 4.3 4"/></svg></button>
        <button type="button" data-orden="video" title="Vídeo de YouTube" aria-label="Vídeo de YouTube"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="4" width="15" height="12" rx="2.5"/><path d="M8.5 7.5v5l4-2.5z" fill="currentColor"/></svg></button>
        <i class="sep"></i>
        <button type="button" data-orden="cuadro" title="Cuadro de texto. Si hay párrafos seleccionados, los mete dentro" aria-label="Cuadro de texto"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="3.5" width="15" height="13"/><path d="M6.5 7h7M10 7v6.5"/></svg></button>
        <button type="button" data-orden="marco" title="Marco de imagen" aria-label="Marco de imagen"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="3.5" width="15" height="13"/><path d="m2.5 3.5 15 13M17.5 3.5l-15 13" stroke-width="1.2"/></svg></button>
        <button type="button" data-orden="premio" title="Premio" aria-label="Premio"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3h8v5a4 4 0 0 1-8 0zM6 4.5H3.2c0 2.8 1 4 3 4.3M14 4.5h2.8c0 2.8-1 4-3 4.3M10 12v3M6.5 17h7M8 15h4v2H8z"/></svg></button>
        <button type="button" id="abrir-formas" popovertarget="formas" title="Formas y líneas" aria-label="Formas y líneas"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="8.5" width="9" height="8.5"/><circle cx="12.7" cy="7.3" r="4.8"/></svg></button>
        <i class="sep"></i>
        <button type="button" data-orden="limpiar" title="Quitar formato" aria-label="Quitar formato"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 4.5h11M10.5 4.5 8.5 15.5"/><path d="m12.5 11.5 4.5 4.5M17 11.5 12.5 16"/></svg></button>
      </div>
      <div class="formas" id="formas" popover>
<?php foreach (FORMAS as $f => $rotulo): ?>
        <button type="button" data-nueva="<?= $f ?>" title="<?= $rotulo ?>" aria-label="<?= $rotulo ?>"><?= dibujo($f) ?></button>
<?php endforeach ?>
      </div>
      <!-- De dónde a dónde va el párrafo o la imagen en la que está el cursor -->
      <div class="regla" id="regla">
        <div class="tramo"></div>
        <button type="button" class="tope" data-lado="de" role="slider" aria-label="Dónde empieza el párrafo" aria-valuemin="0" aria-valuemax="100"></button>
        <button type="button" class="tope" data-lado="a" role="slider" aria-label="Dónde acaba el párrafo" aria-valuemin="0" aria-valuemax="100"></button>
      </div>
      <div class="datos" id="datos" hidden>
        <label>Sección
          <select data-campo="seccion">
<?php foreach (['Cuántica', 'Ciencia cotidiana', 'Cosmos'] as $s): ?>
            <option data-fondo="<?= SECCIONES[sencillo($s)][0] ?>" <?= sencillo($s) === sencillo($a['seccion']) ? 'selected' : '' ?>><?= $s ?></option>
<?php endforeach ?>
          </select></label>
        <label>Tipo
          <select data-campo="tipo">
<?php foreach (TIPOS as $t): ?>
            <option <?= $t === $a['tipo'] ? 'selected' : '' ?>><?= $t ?></option>
<?php endforeach ?>
          </select></label>
        <label>Fecha <input type="date" data-campo="fecha" value="<?= limpio($a['fecha']) ?>"></label>
        <label>Vídeo de YouTube (opcional) <input type="url" data-campo="video" placeholder="https://www.youtube.com/watch?v=…" value="<?= limpio($a['video']) ?>"></label>
        <label class="ancho">Dirección en la web <input id="nombre" value="<?= $a['nombre'] ?>" placeholder="Sale sola del título" autocapitalize="none" <?= $a['nombre'] !== '' && !$a['borrador'] ? 'readonly title="No se puede cambiar porque ya está publicado"' : '' ?>></label>
        <label class="ancho">Descripción corta, para las tarjetas <textarea data-campo="descripcion corta" rows="2"><?= limpio($a['descripcion corta']) ?></textarea></label>
        <label class="ancho">Descripción larga, para cuando sea la última publicación <textarea data-campo="descripcion larga" rows="3"><?= limpio($a['descripcion larga']) ?></textarea></label>
        <p class="ancho nota">Para el traductor de «Quién soy». Lo que va antes de los dos puntos sale como título. Aquí funcionan negrita, cursiva, subrayado, superíndice, subíndice y quitar formato. El artículo aparece allí si tiene las dos ideas y está publicado.</p>
        <div class="ancho"><span id="rotulo-idea">Idea sin traducir</span><div class="idea-campo" data-campo="idea sin traducir" role="textbox" aria-labelledby="rotulo-idea" data-hueco="Regla de Hund: el estado fundamental es el de máxima multiplicidad de espín, 2S + 1."><?= frase($a['idea sin traducir']) ?></div></div>
        <div class="ancho"><span id="rotulo-metafora">Idea fuerza de la metáfora</span><div class="idea-campo" data-campo="idea fuerza de la metafora" role="textbox" aria-labelledby="rotulo-metafora" data-hueco="Un viaje en autobús: nadie se sienta al lado de otro mientras queden asientos libres."><?= frase($a['idea fuerza de la metafora']) ?></div></div>
      </div>
    </div>
    <input type="file" id="archivo" accept="image/jpeg,image/png,image/webp,image/gif" hidden>
    <div class="sobre-foto" id="sobre-foto" hidden>
      <button type="button" data-lado="izquierda">Izquierda</button><button type="button" data-lado="centro">Centro</button><button type="button" data-lado="derecha">Derecha</button><button type="button" data-lado="">Quitar</button>
    </div>
    <div class="guias" id="guias" hidden></div>
    <div id="marcas"></div>
    <!-- Lo que sale alrededor del cuadro o marco elegido -->
    <div class="tiradores" id="tiradores" hidden>
<?php foreach (['no', 'n', 'ne', 'e', 'se', 's', 'so', 'o'] as $l): ?>
      <i data-tira="<?= $l ?>"></i>
<?php endforeach ?>
      <i data-tira="punta0"></i><i data-tira="punta1"></i>
      <!-- Solo en los premios: el logo y el texto, cada uno por su lado -->
      <div class="parte" data-parte="logo" title="Arrastra el logo"><i data-parte="logo-ancho" title="Tamaño del logo"></i></div>
      <div class="parte" data-parte="texto"><b data-parte="texto-mover" title="Arrastra el texto">✥</b><i data-parte="texto-ancho" title="Ancho del texto"></i></div>
      <i data-tira="gira" title="Arrastra para girar. Doble clic: sin giro"></i>
    </div>
    <div class="sobre-foto" id="sobre-caja" role="toolbar" aria-label="Cuadro elegido" hidden>
      <button type="button" class="mover" data-caja="mover" title="Arrastra para mover (o usa las flechas del teclado)">✥ Mover</button>
      <select data-opcion="fondo" data-de="texto" aria-label="Fondo del cuadro"><option value="">Sin fondo</option><option value="oscuro">Fondo oscuro</option><option value="lila">Fondo lila</option><option value="azul">Fondo azul</option><option value="claro">Fondo claro</option><option value="linea">Solo línea</option><option value="premio">Premio</option></select>
      <select data-opcion="vertical" data-de="texto" aria-label="Altura del texto en el cuadro"><option value="">Texto arriba</option><option value="centro">Texto al medio</option><option value="abajo">Texto abajo</option></select>
      <button type="button" data-caja="foto" data-de="marco">Elegir imagen</button>
      <button type="button" data-caja="encuadrar" data-de="foto" title="Mover la foto dentro del marco (o doble clic en ella)">Encuadrar</button>
      <select data-opcion="ajuste" data-de="foto" aria-label="Ajuste de la imagen"><option value="">Llenar el marco</option><option value="entera">Imagen entera</option></select>
      <select data-opcion="forma" data-de="marco" aria-label="Forma del marco"><option value="">Recto</option><option value="redonda">Redondeado</option><option value="circulo">Círculo</option></select>
      <input type="color" data-opcion="color" data-de="forma" list="colores" title="Color" aria-label="Color de la forma">
      <datalist id="colores"><?php foreach (['#8466ff', '#d5c8ff', '#4a25c4', '#ff8a2b', '#3557d2', '#11306f', '#ffffff', '#201d2e'] as $c): ?><option value="<?= $c ?>"><?php endforeach ?></datalist>
      <select data-opcion="relleno" data-de="figura" aria-label="Relleno"><option value="">Rellena</option><option value="no">Solo borde</option></select>
      <select data-opcion="grosor" data-de="trazo" aria-label="Grosor"><option value="fino">Fino</option><option value="">Medio</option><option value="grueso">Grueso</option></select>
      <select data-opcion="trazo" data-de="trazo" aria-label="Tipo de línea"><option value="">Continua</option><option value="rayas">A rayas</option><option value="puntos">De puntos</option></select>
      <select data-opcion="opacidad" data-de="forma" aria-label="Transparencia"><option value="">Opaca</option><option value="media">Algo transparente</option><option value="baja">Muy transparente</option></select>
      <button type="button" data-caja="recolocar" data-de="premio" title="Devolver el logo y el texto a su sitio">Recolocar</button>
      <button type="button" data-caja="delante" title="Traer delante">Delante</button><button type="button" data-caja="detras" title="Llevar detrás">Detrás</button>
      <button type="button" data-caja="duplicar">Duplicar</button><button type="button" data-caja="quitar">Quitar</button>
    </div>
    <dialog id="pedir"><form method="dialog"><label><span></span><input type="url" required placeholder="https://"></label><div><button value="no" formnovalidate>Cancelar</button><button class="principal" value="si">Añadir</button></div></form></dialog>
