/* El editor: se escribe sobre la propia página del artículo.
   Al guardar, la página se convierte en el texto con marcas (## Título, **negrita**…) que lee lib/contenido.php. */
(() => {
  const $ = (s) => document.querySelector(s);
  const editor = $('#editor'), texto = $('#texto'), aviso = $('#aviso'), datos = $('#datos');
  const portada = $('#portada'), sobreFoto = $('#sobre-foto'), archivo = $('#archivo'), apertura = $('.apertura');
  let antes = editor.dataset.antes, estado = editor.dataset.estado, imagen = editor.dataset.imagen;
  let cambios = false, guardando = false, nombreAMano = antes !== '';

  const avisar = (t, mal = false) => { aviso.textContent = t; aviso.classList.toggle('mal', mal); };
  const rotulos = () => {
    $('#guardar').textContent = estado === 'borrador' ? 'Guardar borrador' : 'Pasar a borrador';
    $('#publicar').textContent = estado === 'borrador' ? 'Publicar' : 'Guardar cambios';
  };
  const cambio = () => { cambios = true; if (!guardando) avisar('Hay cambios sin guardar'); };
  rotulos();

  /* ---- De la página al texto con marcas ---- */
  const BLOQUES = 'P,DIV,H1,H2,H3,H4,H5,H6,UL,OL,BLOCKQUOTE,FIGURE,TABLE,TR,SECTION,ARTICLE,PRE';
  const esBloque = (n) => n.nodeType === 1 && n.matches(BLOQUES);
  const proteger = (t) => t.replace(/[\\*[\]]/g, '\\$&');

  // Trozos de texto seguidos, cada uno con su formato
  const trozos = (nodo, f = {}, lista = []) => {
    for (const n of nodo.childNodes) {
      if (n.nodeType === 3) {
        const t = n.data.replace(/[\s\u200B]+/g, (e) => (e.includes('\u00A0') && e.length === 1 ? '\u00A0' : e.replace(/\u200B/g, '') ? ' ' : ''));
        if (t) lista.push({ t, ...f });
      } else if (n.nodeName === 'BR') {
        lista.push({ t: '\n', ...f });
      } else if (n.nodeType === 1 && !['STYLE', 'SCRIPT'].includes(n.nodeName)) {
        const peso = n.style.fontWeight, g = { ...f };
        if (peso) g.b = peso === 'bold' || peso >= 600;
        else if (n.matches('b, strong')) g.b = true;
        if (n.style.fontStyle) g.i = n.style.fontStyle === 'italic';
        else if (n.matches('i, em')) g.i = true;
        const url = n.matches('a[href]') ? n.getAttribute('href') : '';
        if (/^(https?:\/\/|mailto:|\/|#)/.test(url)) g.a = url;
        trozos(n, g, lista);
      }
    }
    return lista;
  };
  // Agrupa los trozos que comparten un formato y los envuelve, dejando los espacios fuera de las marcas
  const envolver = (lista, claves) => {
    if (!claves.length) return lista.map((x) => proteger(x.t)).join('');
    const [c, ...resto] = claves;
    let sale = '';
    for (let i = 0; i < lista.length;) {
      let j = i;
      while (j < lista.length && (lista[j][c] || '') === (lista[i][c] || '')) j++;
      const dentro = envolver(lista.slice(i, j), resto), valor = lista[i][c];
      const [, a, m, z] = dentro.match(/^(\s*)([^]*?)(\s*)$/);
      if (!valor || !m) sale += dentro;
      else if (c === 'a') sale += `${a}[${m}](${valor.replace(/[()\s]/g, (s) => `%${s.charCodeAt(0).toString(16)}`)})${z}`;
      // La marca no puede cruzar un salto de línea
      else sale += a + m.split(/(\s*\n\s*)/).map((l, k) => (k % 2 || !l ? l : (c === 'b' ? `**${l}**` : `*${l}*`))).join('') + z;
      i = j;
    }
    return sale;
  };
  const frase = (lista) => envolver(lista, ['b', 'i', 'a']).replace(/ *\n */g, '\n').trim();
  // Una línea que empieza como si fuera una marca se protege, para que siga siendo texto
  const parrafo = (t) => t.replace(/^(#|>|-(?= )|!)/gm, '\\$1').replace(/^(\d+)\.(?= )/gm, '$1\\.').replace(/^---/gm, '\\---').replace(/\n{2,}/g, '\n');

  const aMarcas = (raiz) => {
    const sale = [];
    let suelto = [];
    const cerrar = () => {
      const t = parrafo(frase(suelto));
      if (t) sale.push(t);
      suelto = [];
    };
    for (const n of raiz.childNodes) {
      if (!esBloque(n)) {
        // Google Docs envuelve todo en una <b>: si dentro hay bloques, se sigue por dentro
        if (n.nodeType === 1 && n.querySelector('p, h1, h2, h3, ul, ol, table')) { cerrar(); sale.push(aMarcas(n)); continue; }
        const caja = document.createElement('div');
        caja.append(n.cloneNode(true));
        suelto.push(...trozos(caja));
        continue;
      }
      cerrar();
      if (n.dataset.bloque) sale.push(n.dataset.bloque);
      else if (n.matches('figure[data-imagen]')) {
        const pie = n.querySelector('figcaption');
        const lado = ['derecha', 'izquierda'].find((l) => n.classList.contains(l));
        sale.push(`![${pie ? frase(trozos(pie)).replace(/\n/g, ' ') : ''}](${n.dataset.imagen})${lado ? `{${lado}}` : ''}`);
      } else if (n.matches('h1, h2, h3, h4, h5, h6')) {
        const t = frase(trozos(n).map((x) => ({ ...x, b: false }))).replace(/\n/g, ' ');
        if (t) sale.push(`${n.matches('h1, h2') ? '##' : '###'} ${t}`);
      } else if (n.matches('ul, ol')) {
        const puntos = [...n.querySelectorAll('li')].map((li) => {
          const copia = li.cloneNode(true);
          copia.querySelectorAll('ul, ol').forEach((l) => l.remove());
          return frase(trozos(copia)).replace(/\n/g, ' ');
        }).filter(Boolean);
        if (puntos.length) sale.push(puntos.map((p, i) => (n.nodeName === 'OL' ? `${i + 1}. ${p}` : `- ${p}`)).join('\n'));
      } else if (n.matches('blockquote')) {
        const t = [...n.children].some(esBloque) ? [...n.children].map((h) => frase(trozos(h))).filter(Boolean).join('\n') : frase(trozos(n));
        if (t) sale.push(t.replace(/^/gm, '> '));
      } else if ([...n.children].some((h) => esBloque(h) || h.querySelector(BLOQUES))) sale.push(aMarcas(n));
      else { suelto.push(...trozos(n)); cerrar(); }
    }
    cerrar();
    return sale.filter(Boolean).join('\n\n');
  };

  /* ---- Escribir ---- */
  for (const c of document.querySelectorAll('.campo')) {
    c.contentEditable = 'true';
    c.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
    c.addEventListener('paste', (e) => {
      e.preventDefault();
      document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\s+/g, ' '));
    });
    c.addEventListener('drop', (e) => e.preventDefault());
    c.addEventListener('input', () => { if (!c.textContent.trim()) c.textContent = ''; });
  }

  const fijar = (raiz) => {
    for (const f of raiz.querySelectorAll('figure[data-imagen]')) {
      f.contentEditable = 'false';
      let pie = f.querySelector('figcaption');
      if (!pie) f.append(pie = document.createElement('figcaption'));
      pie.contentEditable = 'true';
    }
    for (const b of raiz.querySelectorAll('[data-bloque]')) b.contentEditable = 'false';
  };
  const ordenar = () => {
    // El navegador mete a veces la lista dentro del párrafo: se saca
    for (const l of texto.querySelectorAll('p > ul, p > ol')) l.parentNode.replaceWith(...l.parentNode.childNodes);
    // Siempre queda un párrafo al final para seguir escribiendo
    if (texto.lastElementChild?.nodeName !== 'P') texto.insertAdjacentHTML('beforeend', '<p><br></p>');
    texto.classList.toggle('vacio', texto.children.length === 1 && !texto.textContent.trim());
  };
  texto.contentEditable = 'true';
  // Intro sale de la cita (con Mayús, salta de línea dentro) y no parte el pie de foto
  texto.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey) return;
    if (e.target.closest('figcaption')) return void e.preventDefault();
    const cita = bloqueActual();
    if (cita?.nodeName !== 'BLOCKQUOTE') return;
    e.preventDefault();
    const sigue = cita.nextElementSibling;
    if (sigue?.nodeName !== 'P' || sigue.textContent.trim()) cita.insertAdjacentHTML('afterend', '<p><br></p>');
    marca = document.createRange();
    marca.setStart(cita.nextElementSibling, 0);
    volverAMarca();
    cambio();
  });
  document.execCommand('defaultParagraphSeparator', false, 'p');
  fijar(texto);
  ordenar();
  document.addEventListener('input', () => { ordenar(); cambio(); });

  // Al pegar desde otra página se queda solo el formato que tiene la plantilla
  const escapar = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const enHtml = (lista) => lista.map(({ t, b, i, a }) => {
    let h = t === '\n' ? '<br>' : escapar(t);
    if (i) h = `<em>${h}</em>`;
    if (b) h = `<strong>${h}</strong>`;
    return a ? `<a href="${escapar(a)}">${h}</a>` : h;
  }).join('');
  const bloquesLimpios = (raiz) => {
    const sale = [];
    let suelto = [];
    const cerrar = () => { if (suelto.some((x) => x.t.trim())) sale.push(['p', enHtml(suelto)]); suelto = []; };
    for (const n of raiz.childNodes) {
      if (n.nodeType === 1 && n.matches('style, script, meta, link, title')) continue;
      const bloque = esBloque(n);
      if (!bloque && !(n.nodeType === 1 && n.querySelector('p, h1, h2, h3, ul, ol, table'))) {
        const caja = document.createElement('div');
        caja.append(n.cloneNode(true));
        suelto.push(...trozos(caja));
        continue;
      }
      cerrar();
      if (bloque && n.matches('ul, ol')) {
        const li = [...n.querySelectorAll('li')].map((l) => `<li>${enHtml(trozos(l))}</li>`).join('');
        if (li) sale.push([n.nodeName.toLowerCase(), li]);
      } else if (bloque && n.matches('h1, h2, h3, h4, h5, h6')) {
        if (n.textContent.trim()) sale.push([n.matches('h1, h2') ? 'h2' : 'h3', enHtml(trozos(n).map((x) => ({ ...x, b: false })))]);
      } else if (n.querySelector(BLOQUES)) sale.push(...bloquesLimpios(n));
      else if (n.textContent.trim()) sale.push([n.matches('blockquote') ? 'blockquote' : 'p', enHtml(trozos(n))]);
    }
    cerrar();
    return sale;
  };
  texto.addEventListener('paste', (e) => {
    e.preventDefault();
    const foto = [...e.clipboardData.files].find((f) => f.type.startsWith('image/'));
    const html = e.clipboardData.getData('text/html'), plano = e.clipboardData.getData('text/plain');
    if (foto && !plano) return void meterImagen(foto);
    if (e.target.closest?.('figcaption')) return void document.execCommand('insertText', false, plano.replace(/\s+/g, ' '));
    if (/^\s*https?:\/\/\S+\s*$/.test(plano) && codigoVideo(plano)) return void meterVideo(plano.trim());
    let bloques;
    if (html) bloques = bloquesLimpios(new DOMParser().parseFromString(html, 'text/html').body);
    else bloques = plano.split(/\n\s*\n/).filter((t) => t.trim()).map((t) => ['p', escapar(t.trim()).replace(/\r?\n/g, '<br>')]);
    if (!bloques.length) return;
    if (bloques.length === 1 && bloques[0][0] === 'p') document.execCommand('insertHTML', false, bloques[0][1]);
    else document.execCommand('insertHTML', false, bloques.map(([t, h]) => `<${t}>${h}</${t}>`).join(''));
    ordenar();
  });
  texto.addEventListener('drop', (e) => {
    const foto = [...e.dataTransfer.files].find((f) => f.type.startsWith('image/'));
    if (foto) { e.preventDefault(); meterImagen(foto); }
  });

  /* ---- Barra de formato ---- */
  let marca = null;    // último sitio del texto en el que estaba el cursor
  const guardarMarca = () => {
    const s = getSelection();
    if (s.rangeCount && texto.contains(s.anchorNode)) marca = s.getRangeAt(0).cloneRange();
  };
  const volverAMarca = () => {
    texto.focus({ preventScroll: true });
    if (!marca || !texto.contains(marca.startContainer)) {
      marca = document.createRange();
      marca.selectNodeContents(texto.lastElementChild);
      marca.collapse(true);
    }
    const s = getSelection();
    s.removeAllRanges();
    s.addRange(marca);
  };
  const bloqueActual = () => {
    let n = marca && texto.contains(marca.startContainer) ? marca.startContainer : texto.lastElementChild;
    while (n && n !== texto && n.parentNode !== texto) n = n.parentNode;
    return n === texto ? texto.children[marca.startOffset] || texto.lastElementChild : n;
  };
  const meterBloque = (html) => {
    const caja = document.createElement('div');
    caja.innerHTML = html;
    const nuevo = caja.firstElementChild, aqui = bloqueActual();
    const vacio = aqui?.nodeName === 'P' && !aqui.textContent.trim() && !aqui.querySelector('img');
    if (aqui) aqui.after(nuevo); else texto.append(nuevo);
    if (vacio && nuevo.nextElementSibling) aqui.remove();
    else if (vacio) { nuevo.after(aqui); }
    fijar(texto);
    ordenar();
    cambio();
    marca = document.createRange();
    marca.setStart(nuevo.nextElementSibling, 0);
    volverAMarca();
    return nuevo;
  };

  const pedir = (pregunta, valor = '') => new Promise((listo) => {
    const d = $('#pedir'), campo = d.querySelector('input');
    d.querySelector('span').textContent = pregunta;
    campo.value = valor;
    d.returnValue = 'no';
    d.addEventListener('close', () => listo(d.returnValue === 'si' ? campo.value.trim() : ''), { once: true });
    d.showModal();
  });
  const codigoVideo = (u) => u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:\S*&)?v=|embed\/|shorts\/))([\w-]{11})/)?.[1];
  const meterVideo = (url) => {
    const v = codigoVideo(url);
    if (!v) return avisar('Esa dirección no es de un vídeo de YouTube.', true);
    meterBloque(`<div class="centro" data-bloque="https://www.youtube.com/watch?v=${v}"><a class="video"><img src="https://i.ytimg.com/vi/${v}/hqdefault.jpg" alt=""><span class="boton">Ver el vídeo</span></a></div>`);
  };

  const ordenes = {
    async enlace() {
      const puesto = marca && (marca.startContainer.nodeType === 1 ? marca.startContainer : marca.startContainer.parentElement).closest('a');
      if (!puesto && (!marca || marca.collapsed)) return avisar('Primero selecciona las palabras que quieres enlazar.', true);
      if (puesto) { const r = document.createRange(); r.selectNodeContents(puesto); marca = r; }
      const r = marca.cloneRange();
      const url = await pedir('¿A qué dirección lleva el enlace?', puesto?.getAttribute('href') || '');
      marca = r;
      volverAMarca();
      if (url) document.execCommand('createLink', false, url);
      else if (puesto) document.execCommand('unlink');
    },
    async video() {
      const url = await pedir('Pega la dirección del vídeo de YouTube');
      if (url) meterVideo(url);
    },
    imagen() { elegirImagen(meterImagen); },
  };
  const pulsados = () => {
    const n = marca && texto.contains(getSelection().anchorNode) ? bloqueActual()?.nodeName.toLowerCase() : '';
    for (const b of document.querySelectorAll('[data-orden]')) {
      const o = b.dataset.orden;
      const si = ['h2', 'h3', 'blockquote'].includes(o) ? n === o : /^(bold|italic|insert)/.test(o) && !!n && document.queryCommandState(o);
      b.setAttribute('aria-pressed', si && !(o === 'bold' && /^h/.test(n)));
    }
  };
  document.addEventListener('selectionchange', () => { guardarMarca(); pulsados(); });
  for (const b of document.querySelectorAll('[data-orden]')) {
    b.addEventListener('mousedown', (e) => e.preventDefault());
    b.addEventListener('click', () => {
      const o = b.dataset.orden;
      if (ordenes[o]) return void ordenes[o]();
      volverAMarca();
      if (['h2', 'h3', 'blockquote'].includes(o)) {
        const quitar = bloqueActual()?.nodeName.toLowerCase() === o;
        if (quitar && o === 'blockquote') document.execCommand('outdent');
        document.execCommand('formatBlock', false, quitar ? 'p' : o);
      } else document.execCommand(o);
      ordenar();
      guardarMarca();
      pulsados();
    });
  }

  /* ---- Imágenes ---- */
  let alElegir = null;
  const elegirImagen = (f) => { alElegir = f; archivo.value = ''; archivo.click(); };
  archivo.addEventListener('change', () => { if (archivo.files[0]) alElegir(archivo.files[0]); });
  // Las fotos grandes se reducen aquí antes de subirlas
  const reducir = async (f) => {
    if (f.type === 'image/gif') return f;
    const foto = await createImageBitmap(f).catch(() => null);
    if (!foto) return f;
    const k = Math.min(1, 1920 / foto.width, 1920 / foto.height);
    if (k === 1 && f.size < 600000) return f;
    const c = document.createElement('canvas');
    c.width = Math.round(foto.width * k);
    c.height = Math.round(foto.height * k);
    c.getContext('2d').drawImage(foto, 0, 0, c.width, c.height);
    const menor = await new Promise((r) => c.toBlob(r, f.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp', 0.86));
    return menor && (k < 1 || menor.size < f.size) ? new File([menor], f.name, { type: menor.type }) : f;
  };
  const pedirServidor = async (accion, cuerpo) => {
    let r, j;
    try {
      r = await fetch(`/admin/?accion=${accion}`, { method: 'POST', body: cuerpo });
      j = await r.json();
    } catch {
      throw Error(r ? 'El servidor ha fallado. Prueba otra vez.' : 'No hay conexión. Prueba otra vez.');
    }
    if (!r.ok) throw Error(j.error);
    return j;
  };
  const subir = async (f) => {
    avisar('Subiendo la imagen…');
    const cuerpo = new FormData(), menor = await reducir(f);
    cuerpo.append('imagen', menor, menor.name);
    const { nombre } = await pedirServidor('imagen', cuerpo);
    return nombre;
  };
  const meterImagen = async (f) => {
    try {
      const nombre = await subir(f);
      meterBloque(`<figure class="centro" data-imagen="${nombre}"><img src="/img/${nombre}" alt=""></figure>`);
    } catch (e) { avisar(e.message, true); }
  };
  portada.querySelector('.boton-foto').addEventListener('click', () => elegirImagen(async (f) => {
    try {
      imagen = await subir(f);
      const img = portada.querySelector('img');
      img.src = `/img/${imagen}`;
      img.hidden = false;
      cambio();
    } catch (e) { avisar(e.message, true); }
  }));

  let elegida = null;
  const elegir = (n) => {
    elegida?.classList.remove('elegida');
    elegida = n;
    sobreFoto.hidden = !n;
    if (!n) return;
    n.classList.add('elegida');
    const r = n.getBoundingClientRect(), base = sobreFoto.offsetParent?.getBoundingClientRect() || { left: 0, top: -scrollY };
    sobreFoto.style.left = `${r.left - base.left + 12}px`;
    sobreFoto.style.top = `${r.top - base.top + 12}px`;
    for (const b of sobreFoto.children) {
      if (b.dataset.lado) { b.hidden = !n.matches('figure'); b.setAttribute('aria-pressed', n.classList.contains(b.dataset.lado)); }
    }
  };
  document.addEventListener('click', (e) => {
    if (sobreFoto.contains(e.target)) return;
    elegir(texto.contains(e.target) && !e.target.closest('figcaption') ? e.target.closest('figure, [data-bloque]') : null);
  });
  texto.addEventListener('click', (e) => { if (e.target.closest('a')) e.preventDefault(); });
  sobreFoto.addEventListener('click', (e) => {
    const lado = e.target.dataset.lado;
    if (lado === undefined || !elegida) return;
    const n = elegida;
    if (lado) { n.classList.remove('izquierda', 'centro', 'derecha'); n.classList.add(lado); elegir(n); } else { elegir(null); n.remove(); ordenar(); }
    cambio();
  });

  /* ---- Datos ---- */
  $('#abrir-datos').addEventListener('click', (e) => {
    datos.hidden = !datos.hidden;
    e.target.setAttribute('aria-expanded', !datos.hidden);
  });
  const campo = (c) => datos.querySelector(`[data-campo="${c}"]`);
  const nombre = $('#nombre'), titulo = $('[data-campo=titulo]');
  const aDireccion = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100).replace(/-$/, '');
  titulo.addEventListener('input', () => { if (!nombreAMano) nombre.value = aDireccion(titulo.textContent); });
  nombre.addEventListener('input', () => { nombreAMano = nombre.value !== ''; });
  nombre.addEventListener('change', () => { nombre.value = aDireccion(nombre.value); });
  campo('tipo').addEventListener('input', (e) => { $('#ver-tipo').textContent = e.target.value; });
  campo('fecha').addEventListener('input', (e) => {
    $('#ver-fecha').textContent = e.target.value && new Date(`${e.target.value}T12:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  });
  campo('video').addEventListener('input', (e) => { portada.querySelector('.boton').hidden = !codigoVideo(e.target.value); });
  campo('seccion').addEventListener('change', (e) => {
    $('#ver-seccion').textContent = e.target.value;
    apertura.classList.remove('cuantica', 'cafe', 'galaxia');
    apertura.classList.add(e.target.selectedOptions[0].dataset.fondo);
    window.cambiarFondo?.(apertura);
  });

  /* ---- Guardar ---- */
  const guardar = async (nuevoEstado) => {
    if (guardando) return;
    if (!nombre.value) nombre.value = aDireccion(titulo.textContent) || `borrador-${Date.now()}`;
    const d = { imagen, estado: nuevoEstado };
    for (const c of document.querySelectorAll('[data-campo]')) d[c.dataset.campo] = 'value' in c ? c.value : c.textContent;
    guardando = true;
    cambios = false;
    avisar('Guardando…');
    document.querySelectorAll('#guardar, #publicar').forEach((b) => { b.disabled = true; });
    try {
      const r = await pedirServidor('guardar', JSON.stringify({ antes, nombre: nombre.value, datos: d, texto: aMarcas(texto) }));
      antes = r.nombre;
      estado = nuevoEstado;
      nombreAMano = true;
      nombre.readOnly = estado !== 'borrador';
      history.replaceState(null, '', `/admin/?accion=editar&a=${antes}`);
      avisar(cambios ? 'Hay cambios sin guardar' : estado === 'borrador' ? 'Borrador guardado. ' : 'Publicado. ');
      if (!cambios && r.enlace.startsWith(`/${antes}`)) {
        const ver = Object.assign(document.createElement('a'), { href: r.enlace, target: '_blank', textContent: 'Ver cómo queda' });
        ver.style.textDecoration = 'underline';
        aviso.append(ver);
      }
    } catch (e) {
      cambios = true;
      avisar(e.message, true);
      if (/dirección|fecha|descripción/.test(e.message)) { datos.hidden = false; $('#abrir-datos').setAttribute('aria-expanded', true); }
    }
    guardando = false;
    rotulos();
    document.querySelectorAll('#guardar, #publicar').forEach((b) => { b.disabled = false; });
  };
  $('#guardar').addEventListener('click', () => {
    if (estado !== 'borrador' && !confirm('El artículo dejará de verse en la web hasta que lo publiques otra vez. ¿Seguir?')) return;
    guardar('borrador');
  });
  $('#publicar').addEventListener('click', () => guardar('publicado'));
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); guardar(estado); }
  });
  addEventListener('beforeunload', (e) => { if (cambios) e.preventDefault(); });
})();
