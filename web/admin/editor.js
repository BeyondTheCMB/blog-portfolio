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
  const cambio = () => { cambios = true; pintarRegla(); if (!guardando) avisar('Hay cambios sin guardar'); };
  rotulos();

  /* ---- De la página al texto con marcas ---- */
  const BLOQUES = 'P,DIV,H1,H2,H3,H4,H5,H6,UL,OL,BLOCKQUOTE,FIGURE,TABLE,TR,SECTION,ARTICLE,PRE';
  const esBloque = (n) => n.nodeType === 1 && n.matches(BLOQUES);
  const proteger = (t) => t.replace(/[\\*[\]]/g, '\\$&');

  const LETRAS = ['instrument', 'unbounded', 'literata', 'jetbrains', 'caveat'];
  const TAMANOS = { 2: 'pequeño', 5: 'grande', 6: 'enorme' };
  // Formato de unas palabras: [así]{literata, grande}
  const formato = (x) => [x.l, x.s, x.u && 'subrayado', x.v].filter(Boolean).join(', ');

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
        if (n.matches('u')) g.u = true;
        if (n.matches('sup')) g.v = 'arriba';
        if (n.matches('sub')) g.v = 'abajo';
        if (n.matches('font[face]')) g.l = LETRAS.includes(n.face) ? n.face : '';
        if (n.matches('font[size]')) g.s = TAMANOS[n.size] || '';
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
      const valorDe = (x) => (c === 'f' ? formato(x) : x[c]) || '';
      while (j < lista.length && valorDe(lista[j]) === valorDe(lista[i])) j++;
      const dentro = envolver(lista.slice(i, j), resto), valor = valorDe(lista[i]);
      const [, a, m, z] = dentro.match(/^(\s*)([^]*?)(\s*)$/);
      if (!valor || !m) sale += dentro;
      else if (c === 'a') sale += `${a}[${m}](${valor.replace(/[()\s]/g, (s) => `%${s.charCodeAt(0).toString(16)}`)})${z}`;
      // La marca no puede cruzar un salto de línea
      else sale += a + m.split(/(\s*\n\s*)/).map((l, k) => (k % 2 || !l ? l : (c === 'f' ? `[${l}]{${valor}}` : c === 'b' ? `**${l}**` : `*${l}*`))).join('') + z;
      i = j;
    }
    return sale;
  };
  const frase = (lista) => envolver(lista, ['b', 'i', 'f', 'a']).replace(/ *\n */g, '\n').trim();
  // Una línea que empieza como si fuera una marca se protege, para que siga siendo texto
  const parrafo = (t) => t.replace(/^(#|>|-(?= )|!|\{)/gm, '\\$1').replace(/^(\d+)\.(?= )/gm, '$1\\.').replace(/^---/gm, '\\---').replace(/\n{2,}/g, '\n');

  // Lo que se le ha puesto al bloque entero va delante, en su propia línea
  const medidas = (n) => {
    const m = ['ancho', 'interlineado', 'alinear'].filter((k) => n.dataset?.[k]).map((k) => `${k}: ${n.dataset[k]}`).join('; ');
    return m && `{${m}}\n\n`;
  };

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
      const m = medidas(n);
      if (n.dataset.bloque) sale.push(m + n.dataset.bloque);
      else if (n.matches('figure[data-imagen]')) {
        const pie = n.querySelector('figcaption');
        const lado = ['derecha', 'izquierda'].find((l) => n.classList.contains(l));
        sale.push(`${m}![${pie ? frase(trozos(pie)).replace(/\n/g, ' ') : ''}](${n.dataset.imagen})${lado ? `{${lado}}` : ''}`);
      } else if (n.matches('h1, h2, h3, h4, h5, h6')) {
        const t = frase(trozos(n).map((x) => ({ ...x, b: false }))).replace(/\n/g, ' ');
        if (t) sale.push(`${m}${n.matches('h1, h2') ? '##' : '###'} ${t}`);
      } else if (n.matches('ul, ol')) {
        const puntos = [...n.querySelectorAll('li')].map((li) => {
          const copia = li.cloneNode(true);
          copia.querySelectorAll('ul, ol').forEach((l) => l.remove());
          return frase(trozos(copia)).replace(/\n/g, ' ');
        }).filter(Boolean);
        if (puntos.length) sale.push(m + puntos.map((p, i) => (n.nodeName === 'OL' ? `${i + 1}. ${p}` : `- ${p}`)).join('\n'));
      } else if (n.matches('blockquote')) {
        const t = [...n.children].some(esBloque) ? [...n.children].map((h) => frase(trozos(h))).filter(Boolean).join('\n') : frase(trozos(n));
        if (t) sale.push(m + t.replace(/^/gm, '> '));
      } else if ([...n.children].some((h) => esBloque(h) || h.querySelector(BLOQUES))) sale.push(aMarcas(n));
      else {
        const t = parrafo(frase(trozos(n)));
        if (t) sale.push(m + t);
      }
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
    for (const s of raiz.querySelectorAll('span[class*=letra-], span[class*=tam-]')) {
      const f = document.createElement('font');
      const letra = s.className.match(/letra-(\w+)/)?.[1], tam = s.className.match(/tam-(\w+)/)?.[1];
      if (letra) f.face = letra;
      if (tam) f.size = { pequeno: 2, grande: 5, enorme: 6 }[tam];
      f.append(...s.childNodes);
      s.replaceWith(f);
    }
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
    apuntar();
  });
  document.execCommand('defaultParagraphSeparator', false, 'p');
  fijar(texto);
  ordenar();
  let tamano = 3;
  const ajustarTamano = () => { for (const f of texto.querySelectorAll('font[size="7"]')) f.size = tamano; };
  document.addEventListener('input', (e) => { ajustarTamano(); ordenar(); cambio(); if (texto.contains(e.target)) apuntar(); });

  // Al pegar desde otra página se queda solo el formato que tiene la plantilla
  const escapar = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const enHtml = (lista) => lista.map(({ t, b, i, a, u, v, l, s }) => {
    let h = t === '\n' ? '<br>' : escapar(t);
    if (v) h = v === 'arriba' ? `<sup>${h}</sup>` : `<sub>${h}</sub>`;
    if (u && !a) h = `<u>${h}</u>`;
    if (l) h = `<font face="${l}">${h}</font>`;
    if (s) h = `<font size="${Object.keys(TAMANOS).find((k) => TAMANOS[k] === s)}">${h}</font>`;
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
    const s = getSelection(), ya = s.rangeCount && s.getRangeAt(0);
    // Si la selección ya está en su sitio no se toca: se perdería la negrita recién pulsada
    if (ya && ['startContainer', 'startOffset', 'endContainer', 'endOffset'].every((k) => ya[k] === marca[k])) return;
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
    apuntarYa();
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

  /* ---- Deshacer: se guarda cómo estaba el texto, porque el navegador no recuerda imágenes ni medidas ---- */
  let historia = [], paso = -1, espera = 0;
  const camino = (n, o) => {
    const c = [o];
    for (; n !== texto; n = n.parentNode) { if (!n) return null; c.unshift([...n.parentNode.childNodes].indexOf(n)); }
    return c;
  };
  const alSitio = (c) => {
    let n = texto;
    for (const k of c.slice(0, -1)) n = n.childNodes[k] || n;
    return [n, Math.min(c.at(-1), n.nodeType === 3 ? n.length : n.childNodes.length)];
  };
  const foto = () => {
    const c = texto.cloneNode(true);
    c.querySelectorAll('.elegida').forEach((n) => n.classList.remove('elegida'));
    return c.innerHTML;
  };
  const apuntarYa = () => {
    clearTimeout(espera);
    espera = 0;
    const html = foto(), dentro = marca && texto.contains(marca.startContainer);
    const cursor = dentro ? [camino(marca.startContainer, marca.startOffset), camino(marca.endContainer, marca.endOffset)] : null;
    if (historia[paso]?.html === html) { historia[paso].cursor = cursor; return; }
    historia = [...historia.slice(Math.max(0, paso - 99), paso + 1), { html, cursor }];
    paso = historia.length - 1;
  };
  const apuntar = () => { clearTimeout(espera); espera = setTimeout(apuntarYa, 350); };
  const irA = (d) => {
    if (espera) apuntarYa();
    if (!historia[paso + d]) return;
    paso += d;
    elegir(null);
    texto.innerHTML = historia[paso].html;
    ordenar();
    const c = historia[paso].cursor;
    marca = null;
    if (c?.[0]) {
      marca = document.createRange();
      marca.setStart(...alSitio(c[0]));
      marca.setEnd(...alSitio(c[1]));
    }
    volverAMarca();
    cambio();
    pulsados();
  };

  /* ---- Bloques elegidos: la imagen marcada, o todos los que toca la selección ---- */
  const bloques = () => {
    if (elegida) return [elegida];
    if (!marca || !texto.contains(marca.startContainer)) return [];
    if (marca.collapsed) return [bloqueActual()].filter(Boolean);
    return [...texto.children].filter((n) => marca.intersectsNode(n));
  };
  // Pone al bloque el aspecto de sus medidas, igual que hace medidas() en lib/contenido.php
  const vestir = (n) => {
    const [de, a] = (n.dataset.ancho || '').split('-');
    n.removeAttribute('style');
    if (a) { n.style.setProperty('--de', de); n.style.setProperty('--a', a); }
    if (n.dataset.interlineado) n.style.setProperty('--inter', n.dataset.interlineado);
  };
  const medir = (que, valor) => {
    for (const n of bloques()) {
      if (valor) n.dataset[que] = valor; else delete n.dataset[que];
      vestir(n);
    }
    cambio();
    apuntarYa();
  };

  // Cambia el tipo de cada bloque elegido (p, h2, h3 o blockquote) sin perder ni sus medidas ni la selección
  const estilo = (o) => {
    const { startContainer: ini, startOffset: i0, endContainer: fin, endOffset: f0 } = marca;
    const cambiado = new Map();
    const crear = (viejo) => {
      const n = document.createElement(o);
      Object.assign(n.dataset, viejo.dataset);
      vestir(n);
      n.append(...viejo.childNodes);
      cambiado.set(viejo, n);
      return n;
    };
    for (const b of bloques()) {
      if (b.matches('p, h2, h3, blockquote')) b.replaceWith(crear(b));
      else if (b.matches('ul, ol')) b.replaceWith(...[...b.children].map(crear));
    }
    const nodo = (n) => cambiado.get(n) || n;
    marca = document.createRange();
    marca.setStart(nodo(ini), Math.min(i0, nodo(ini).childNodes.length || nodo(ini).length || 0));
    marca.setEnd(nodo(fin), Math.min(f0, nodo(fin).childNodes.length || nodo(fin).length || 0));
    volverAMarca();
    cambio();
  };

  const ordenes = {
    deshacer() { irA(-1); },
    rehacer() { irA(1); },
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
    limpiar() {
      if (!elegida) {
        volverAMarca();
        document.execCommand('removeFormat');
        for (const b of bloques()) {
          for (const f of b.querySelectorAll('font')) if (getSelection().containsNode(f, true) && !marca.collapsed) f.replaceWith(...f.childNodes);
        }
      }
      for (const n of bloques()) {
        for (const k of ['ancho', 'interlineado', 'alinear']) delete n.dataset[k];
        vestir(n);
      }
      cambio();
      apuntarYa();
      pulsados();
    },
  };
  for (const a of ['izquierda', 'centro', 'derecha', 'justificado']) {
    ordenes[`alinear-${a}`] = () => { medir('alinear', a === 'izquierda' ? '' : a); pulsados(); };
  }

  // Antes de cada orden: la selección tal como está ahora, y lo último escrito, apuntado para deshacer
  const empezar = () => { guardarMarca(); if (espera) apuntarYa(); };
  const boton = (o) => $(`[data-orden=${o}]`);
  const pulsados = () => {
    const n = bloques()[0], dentro = n && !elegida;
    const letra = dentro && (marca.startContainer.nodeType === 1 ? marca.startContainer : marca.startContainer.parentElement);
    for (const o of ['bold', 'italic', 'underline', 'superscript', 'subscript', 'insertUnorderedList', 'insertOrderedList']) {
      boton(o).setAttribute('aria-pressed', !!dentro && document.queryCommandState(o) && !(o === 'bold' && /^H/.test(n.nodeName)) && !(o === 'underline' && !!letra.closest('a')));
    }
    for (const a of ['izquierda', 'centro', 'derecha', 'justificado']) boton(`alinear-${a}`).setAttribute('aria-pressed', !!n && (n.dataset.alinear || 'izquierda') === a);
    const nombre = n?.nodeName.toLowerCase();
    boton('estilo').value = ['h2', 'h3', 'blockquote'].includes(nombre) ? nombre : 'p';
    boton('letra').value = (letra && letra.closest('font[face]')?.face) || 'normal';
    if (document.activeElement !== boton('tamano')) boton('tamano').value = (letra && letra.closest('font[size]')?.size) || '3';
    boton('interlineado').value = n?.dataset.interlineado || '';
    pintarRegla();
  };
  document.addEventListener('selectionchange', () => { guardarMarca(); pulsados(); });

  for (const s of document.querySelectorAll('select[data-orden]')) {
    s.addEventListener('change', () => {
      const o = s.dataset.orden, v = s.value;
      empezar();
      if (o === 'interlineado') medir('interlineado', v);
      if (elegida) return;
      volverAMarca();
      if (o === 'estilo') estilo(v);
      if (marca.collapsed && (o === 'letra' || o === 'tamano')) {
        // Sin nada seleccionado, vale para lo que se escriba a partir de aquí: se entra en un <font> con un carácter invisible
        const f = document.createElement('font');
        if (o === 'letra') f.face = v; else f.size = v;
        f.append('\u200B');
        marca.insertNode(f);
        marca = document.createRange();
        marca.setStart(f.firstChild, 1);
        volverAMarca();
      } else if (o === 'letra') document.execCommand('fontName', false, v);
      // El navegador se salta el tamaño «mediano»: se marca con el 7, que no se usa, y se cambia por el elegido
      else if (o === 'tamano') { tamano = v; document.execCommand('fontSize', false, 7); ajustarTamano(); }
      ordenar();
      guardarMarca();
      apuntar();
      pulsados();
    });
  }
  for (const b of document.querySelectorAll('button[data-orden]')) {
    b.addEventListener('mousedown', (e) => e.preventDefault());
    b.addEventListener('click', () => {
      const o = b.dataset.orden;
      empezar();
      if (ordenes[o]) return void ordenes[o]();
      volverAMarca();
      document.execCommand(o);
      ordenar();
      guardarMarca();
      apuntar();
      pulsados();
    });
  }
  texto.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'z' || k === 'y') { e.preventDefault(); irA(k === 'y' || e.shiftKey ? 1 : -1); }
  });
  texto.addEventListener('beforeinput', (e) => {
    if (e.inputType === 'historyUndo' || e.inputType === 'historyRedo') { e.preventDefault(); irA(e.inputType === 'historyUndo' ? -1 : 1); }
  });

  /* ---- Regla ---- */
  const regla = $('#regla'), tramo = regla.querySelector('.tramo'), guias = $('#guias');
  const topes = { de: regla.querySelector('[data-lado=de]'), a: regla.querySelector('[data-lado=a]') };
  // De dónde a dónde va ahora un bloque, en tanto por ciento del ancho del texto
  const extension = (n) => {
    if (n.dataset.ancho) return n.dataset.ancho.split('-').map(Number);
    const caja = regla.getBoundingClientRect(), r = n.getBoundingClientRect();
    return [r.left, r.right].map((x) => Math.max(0, Math.min(100, Math.round((x - caja.left) / caja.width * 40) * 2.5)));
  };
  function pintarRegla() {
    const n = bloques()[0];
    regla.toggleAttribute('data-quieta', !n);
    const [de, a] = n ? extension(n) : [0, 100];
    tramo.style.left = topes.de.style.left = `${de}%`;
    tramo.style.width = `${a - de}%`;
    topes.a.style.left = `${a}%`;
    topes.de.setAttribute('aria-valuenow', de);
    topes.a.setAttribute('aria-valuenow', a);
  }
  const extender = (lado, x) => {
    for (const n of bloques()) {
      let [de, a] = extension(n);
      const v = Math.max(0, Math.min(100, Math.round(x / 2.5) * 2.5));
      if (lado === 'de') de = Math.min(v, a - 10); else a = Math.max(v, de + 10);
      // Las imágenes con texto al lado siguen pegadas a su borde
      if (n.matches('figure.derecha')) a = 100;
      if (n.matches('figure.izquierda')) de = 0;
      if (de === 0 && a === 100 && !n.matches('figure, .centro')) delete n.dataset.ancho;
      else n.dataset.ancho = `${de}-${a}`;
      vestir(n);
    }
    cambio();
    if (elegida) elegir(elegida);
  };
  for (const [lado, tope] of Object.entries(topes)) {
    tope.addEventListener('mousedown', (e) => e.preventDefault());
    tope.addEventListener('pointerdown', (e) => {
      if (!bloques().length) return avisar('Primero pon el cursor en un párrafo.', true);
      tope.setPointerCapture(e.pointerId);
      const mover = (m) => {
        const caja = regla.getBoundingClientRect();
        extender(lado, (m.clientX - caja.left) / caja.width * 100);
        const t = tramo.getBoundingClientRect();
        Object.assign(guias.style, { left: `${t.left}px`, width: `${t.width}px`, top: `${caja.bottom}px` });
        guias.hidden = false;
      };
      tope.addEventListener('pointermove', mover);
      const fin = () => {
        tope.removeEventListener('pointermove', mover);
        guias.hidden = true;
        apuntarYa();
      };
      tope.addEventListener('lostpointercapture', fin, { once: true });
    });
    tope.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: -2.5, ArrowRight: 2.5 }[e.key];
      if (!d || !bloques().length) return;
      e.preventDefault();
      extender(lado, Number(tope.getAttribute('aria-valuenow')) + d);
      apuntar();
    });
  }
  regla.addEventListener('dblclick', () => medir('ancho', ''));
  addEventListener('resize', () => { pintarRegla(); if (elegida) elegir(elegida); });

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
    if (!n) return void pulsados();
    n.classList.add('elegida');
    const r = n.getBoundingClientRect(), base = sobreFoto.offsetParent?.getBoundingClientRect() || { left: 0, top: -scrollY };
    sobreFoto.style.left = `${r.left - base.left + 12}px`;
    sobreFoto.style.top = `${r.top - base.top + 12}px`;
    for (const b of sobreFoto.children) {
      if (b.dataset.lado) { b.hidden = !n.matches('figure'); b.setAttribute('aria-pressed', n.classList.contains(b.dataset.lado)); }
    }
    pulsados();
  };
  document.addEventListener('click', (e) => {
    if (sobreFoto.contains(e.target) || editor.contains(e.target)) return;
    elegir(texto.contains(e.target) && !e.target.closest('figcaption') ? e.target.closest('figure, [data-bloque]') : null);
  });
  texto.addEventListener('click', (e) => { if (e.target.closest('a')) e.preventDefault(); });
  sobreFoto.addEventListener('click', (e) => {
    const lado = e.target.dataset.lado;
    if (lado === undefined || !elegida) return;
    const n = elegida;
    if (lado) { n.classList.remove('izquierda', 'centro', 'derecha'); n.classList.add(lado); delete n.dataset.ancho; vestir(n); elegir(n); } else { elegir(null); n.remove(); ordenar(); }
    cambio();
    apuntarYa();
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
  apuntarYa();
  pintarRegla();
  addEventListener('beforeunload', (e) => { if (cambios) e.preventDefault(); });
})();
