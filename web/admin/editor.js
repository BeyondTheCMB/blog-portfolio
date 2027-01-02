/* El editor: se escribe sobre la propia página del artículo.
   Al guardar, la página se convierte en el texto con marcas (## Título, **negrita**…) que lee lib/contenido.php. */
(() => {
  const $ = (s) => document.querySelector(s);
  const editor = $('#editor'), texto = $('#texto'), aviso = $('#aviso'), datos = $('#datos');
  const portada = $('#portada'), sobreFoto = $('#sobre-foto'), archivo = $('#archivo'), apertura = $('.apertura');
  let antes = editor.dataset.antes, estado = editor.dataset.estado, imagen = editor.dataset.imagen;
  const tiradores = $('#tiradores'), sobreCaja = $('#sobre-caja');
  let activa = null, encuadrando = false;    // el cuadro o marco elegido de una maqueta
  let cambios = false, guardando = false, nombreAMano = antes !== '';

  const avisar = (t, mal = false) => { aviso.textContent = t; aviso.classList.toggle('mal', mal); };
  const rotulos = () => {
    $('#guardar').textContent = estado === 'borrador' ? 'Guardar borrador' : 'Pasar a borrador';
    $('#publicar').textContent = estado === 'borrador' ? 'Publicar' : 'Guardar cambios';
  };
  const cambio = () => { cambios = true; if (activa) crecer(activa); colocar(); pintarRegla(); repasar(); if (!guardando) avisar('Hay cambios sin guardar'); };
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

  // Los cuadros se guardan en orden de lectura, que es como salen en el móvil
  const lugar = (c) => c.dataset.lugar.split(' ').map(Number);
  const OPCIONES = ['capa', 'fondo', 'logo', 'texto', 'vertical', 'forma', 'ajuste', 'foco', 'imagen', 'video', 'tipo', 'hacia', 'color', 'grosor', 'trazo', 'relleno', 'opacidad', 'giro'];
  const maquetaAMarcas = (m) => {
    const cajas = [...m.children].sort((a, b) => lugar(a)[1] - lugar(b)[1] || lugar(a)[0] - lugar(b)[0]);
    // Un texto pegado justo debajo de una imagen es su pie: va detrás de ella
    for (const marco of cajas.filter((c) => c.matches('.marco'))) {
      const [x, y, w, h] = lugar(marco);
      const i = cajas.findIndex((c) => { const l = lugar(c); return !c.matches('.marco, .forma') && !c.dataset.fondo && l[0] === x && l[2] === w && l[1] === y + h && l[3] <= 4; });
      if (i > -1) cajas.splice(cajas.indexOf(marco) + (cajas.indexOf(marco) < i ? 1 : 0), 0, ...cajas.splice(i, 1));
    }
    return ['{maqueta}', ...cajas.map((c) => {
      const datos = [c.dataset.lugar, ...OPCIONES.filter((k) => c.dataset[k]).map((k) => `${k}: ${c.dataset[k]}`)].join('; ');
      if (c.matches('.forma')) return `{forma: ${datos}}`;
      return c.matches('.marco') ? `{marco: ${datos}}` : `{caja: ${datos}}\n\n${aMarcas(c.firstElementChild)}`.trim();
    }), '{fin}'].join('\n\n');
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
      if (n.matches('.maqueta')) sale.push(maquetaAMarcas(n));
      else if (n.dataset.bloque) sale.push(m + n.dataset.bloque);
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
  for (const c of document.querySelectorAll('.campo, .idea-campo')) {
    c.contentEditable = 'true';
    c.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
    c.addEventListener('paste', (e) => {
      e.preventDefault();
      document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\s+/g, ' '));
    });
    c.addEventListener('drop', (e) => e.preventDefault());
    c.addEventListener('input', () => { if (!c.textContent.trim()) c.textContent = ''; });
  }

  // Las ideas del traductor admiten formato de letra, pero no el resto de la barra
  const EN_IDEAS = ['bold', 'italic', 'underline', 'superscript', 'subscript'];
  const ideaActual = () => document.activeElement?.closest('.idea-campo');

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
    for (const b of raiz.querySelectorAll('[data-bloque], .maqueta')) b.contentEditable = 'false';
    for (const d of raiz.querySelectorAll('.dentro')) d.contentEditable = 'true';
  };
  const ordenar = () => {
    // El navegador mete a veces la lista dentro del párrafo: se saca
    for (const l of texto.querySelectorAll('p > ul, p > ol')) l.parentNode.replaceWith(...l.parentNode.childNodes);
    for (const d of texto.querySelectorAll('.dentro')) {
      if (!d.firstElementChild && !d.textContent.trim()) d.innerHTML = '<p><br></p>';
      d.classList.toggle('vacio', d.children.length === 1 && d.firstElementChild.nodeName === 'P' && !d.textContent.trim());
    }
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
    if (cita?.nodeName !== 'BLOCKQUOTE') {
      // Si se acaba de quitar la negrita, el navegador la vuelve a poner en la línea nueva
      const quitadas = Object.entries({ bold: 'b, strong', italic: 'i, em', underline: 'u' }).filter(([o]) => !document.queryCommandState(o)).map(([, m]) => m).join();
      texto.addEventListener('input', () => {
        guardarMarca();
        const n = bloqueActual(), sobran = quitadas && !n.textContent.trim() ? [...n.querySelectorAll(quitadas)] : [];
        if (!sobran.length) return;
        for (const m of sobran) m.replaceWith(...m.childNodes);
        marca = document.createRange();
        marca.setStart(n.querySelector('br')?.parentNode || n, 0);
        volverAMarca();
      }, { once: true });
      return;
    }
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
  document.addEventListener('input', (e) => { if (sobreCaja.contains(e.target)) return; ajustarTamano(); ordenar(); cambio(); if (texto.contains(e.target)) apuntar(); });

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
    if (!foto) return;
    e.preventDefault();
    const marco = e.target.closest?.('.marco');
    if (marco) ponerFoto(marco, foto); else meterImagen(foto);
  });

  /* ---- Barra de formato ---- */
  let marca = null;    // último sitio del texto en el que estaba el cursor
  const guardarMarca = () => {
    const s = getSelection();
    if (s.rangeCount && texto.contains(s.anchorNode)) marca = s.getRangeAt(0).cloneRange();
  };
  // Dónde se está escribiendo: el artículo o un cuadro de texto
  const raizDe = (n) => (n?.nodeType === 1 ? n : n?.parentElement)?.closest('.dentro') || texto;
  const volverAMarca = () => {
    raizDe(marca && texto.contains(marca.startContainer) ? marca.startContainer : null).focus({ preventScroll: true });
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
    const raiz = raizDe(n);
    while (n && n !== raiz && n.parentNode !== raiz) n = n.parentNode;
    return n === raiz ? raiz.children[marca.startOffset] || raiz.lastElementChild : n;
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
    if (activa) return void nuevaCaja(marcoDe({ video: `https://www.youtube.com/watch?v=${v}` }));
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
    activar(null);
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
    if (activa?.matches('.marco, .forma')) return [];
    if (!marca || !texto.contains(marca.startContainer)) return [];
    if (marca.collapsed) return [bloqueActual()].filter((n) => n && !n.matches('.maqueta'));
    return [...raizDe(marca.startContainer).children].filter((n) => marca.intersectsNode(n) && !n.matches('.maqueta'));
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
    cuadro() { encajar() || nuevaCaja(cajaDe()); },
    // Un premio ya montado: solo hay que escribir encima
    premio() {
      const c = cajaDe();
      c.firstChild.innerHTML = '<p>¡Este vídeo tiene premio!</p><h3>Nombre del premio</h3><p><b>Categoría del premio</b></p><p>Edición y año</p>';
      Object.assign(c.dataset, { fondo: 'premio' });
      poner(c, [0, 0, 17, 11]);
      nuevaCaja(c);
      marca = document.createRange();
      marca.selectNodeContents(c.querySelector('h3'));
      volverAMarca();
    },
    marco() { (elegida && encajar()) || nuevaCaja(marcoDe({})); },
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
    if (ideaActual()) {
      for (const o of EN_IDEAS) boton(o).setAttribute('aria-pressed', document.queryCommandState(o));
      return;
    }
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
  document.addEventListener('selectionchange', () => {
    guardarMarca();
    const s = getSelection(), n = s.rangeCount && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement);
    if (n && (texto.contains(n) || n.closest('.campo'))) activar(n.closest('.caja'));
    pulsados();
  });

  for (const s of document.querySelectorAll('select[data-orden]')) {
    s.addEventListener('change', () => {
      const o = s.dataset.orden, v = s.value;
      if (activa?.matches('.marco, .forma')) return void pulsados();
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
      if (ideaActual()) {
        if (EN_IDEAS.includes(o) || o === 'limpiar') document.execCommand(o === 'limpiar' ? 'removeFormat' : o);
        return void pulsados();
      }
      // Con un marco elegido no hay texto al que dar formato
      if (activa?.matches('.marco, .forma') && !['deshacer', 'rehacer', 'cuadro', 'premio', 'marco', 'imagen', 'video'].includes(o)) return;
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
    // Seleccionar todo, dentro de un cuadro, es solo su texto
    const cuadro = k === 'a' && e.target.closest('.dentro');
    if (cuadro) { e.preventDefault(); getSelection().selectAllChildren(cuadro); }
  });
  texto.addEventListener('beforeinput', (e) => {
    // Borrar junto a una maqueta no se la lleva por delante
    const s = getSelection(), atras = e.inputType.startsWith('deleteContentB');
    if (s.isCollapsed && s.rangeCount && /^delete/.test(e.inputType) && raizDe(s.anchorNode) === texto) {
      const n = bloqueActual(), vecino = atras ? n?.previousElementSibling : n?.nextElementSibling;
      const r = document.createRange();
      if (n) r.selectNodeContents(n);
      if (n && atras) r.setEnd(s.anchorNode, s.anchorOffset); else if (n) r.setStart(s.anchorNode, s.anchorOffset);
      // Una línea vacía junto a una maqueta, una imagen o un vídeo se quita ella, no lo de al lado
      if (vecino?.matches('.maqueta, figure, [data-bloque]') && estaVacio(n)) { e.preventDefault(); return void quitarLinea(n); }
      if (vecino?.matches('.maqueta') && !r.toString()) return void e.preventDefault();
    }
    if (e.inputType === 'historyUndo' || e.inputType === 'historyRedo') { e.preventDefault(); irA(e.inputType === 'historyUndo' ? -1 : 1); }
  });

  /* ---- Regla ---- */
  const regla = $('#regla'), tramo = regla.querySelector('.tramo'), guias = $('#guias');
  const topes = { de: regla.querySelector('[data-lado=de]'), a: regla.querySelector('[data-lado=a]') };
  // De dónde a dónde va ahora un bloque, en tanto por ciento del ancho del texto
  const extension = (n) => {
    if (n.matches('.caja')) { const [x, , w] = lugar(n); return [x * 2.5, (x + w) * 2.5]; }
    if (n.dataset.ancho) return n.dataset.ancho.split('-').map(Number);
    const caja = regla.getBoundingClientRect(), r = n.getBoundingClientRect();
    return [r.left, r.right].map((x) => Math.max(0, Math.min(100, Math.round((x - caja.left) / caja.width * 40) * 2.5)));
  };
  function pintarRegla() {
    const n = activa || bloques()[0];
    regla.toggleAttribute('data-quieta', !n);
    const [de, a] = n ? extension(n) : [0, 100];
    tramo.style.left = topes.de.style.left = `${de}%`;
    tramo.style.width = `${a - de}%`;
    topes.a.style.left = `${a}%`;
    topes.de.setAttribute('aria-valuenow', de);
    topes.a.setAttribute('aria-valuenow', a);
  }
  const extender = (lado, x) => {
    for (const n of activa ? [activa] : bloques()) {
      let [de, a] = extension(n);
      const v = Math.max(0, Math.min(100, Math.round(x / 2.5) * 2.5));
      if (lado === 'de') de = Math.min(v, a - 10); else a = Math.max(v, de + 10);
      if (activa) { const [, y, , h] = lugar(n); poner(n, [de / 2.5, y, (a - de) / 2.5, h]); continue; }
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
      if (!activa && !bloques().length) return avisar('Primero pon el cursor en un párrafo.', true);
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
      if (!d || !(activa || bloques().length)) return;
      e.preventDefault();
      extender(lado, Number(tope.getAttribute('aria-valuenow')) + d);
      apuntar();
    });
  }
  regla.addEventListener('dblclick', () => {
    if (!activa) return medir('ancho', '');
    const [, y, , h] = lugar(activa);
    poner(activa, [0, y, 40, h]);
    cambio();
    apuntarYa();
  });
  addEventListener('resize', () => { pintarRegla(); colocar(); if (elegida) elegir(elegida); });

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
      avisar('Hay cambios sin guardar');
      if (activa) return void nuevaCaja(marcoDe({ imagen: nombre }));
      meterBloque(`<figure class="centro" data-imagen="${nombre}"><img src="/img/${nombre}" alt=""></figure>`);
    } catch (e) { avisar(e.message, true); }
  };
  // Borde blanco de la miniatura. Al elegir otra imagen se pone solo si ella no lo trae ya
  const borde = $('#borde');
  const bordear = () => portada.querySelector('img').classList.toggle('con-borde', borde.checked);
  borde.addEventListener('change', () => { bordear(); cambio(); });
  const traeBorde = async (f) => {
    const foto = await createImageBitmap(f).catch(() => null);
    if (!foto) return false;
    const c = document.createElement('canvas'), lado = 200, x = c.getContext('2d');
    c.width = c.height = lado;
    x.fillRect(0, 0, lado, lado);
    x.drawImage(foto, 0, 0, lado, lado);
    const { data } = x.getImageData(0, 0, lado, lado);
    const blanco = (i, j) => [0, 1, 2].every((k) => data[(j * lado + i) * 4 + k] > 235);
    const puntos = Array.from({ length: lado }, (_, i) => i);
    return [(i) => [1, i], (i) => [lado - 2, i], (i) => [i, 1], (i) => [i, lado - 2]].every((en) => puntos.filter((i) => blanco(...en(i))).length > lado * 0.95);
  };
  portada.querySelector('.boton-foto').addEventListener('click', () => elegirImagen(async (f) => {
    try {
      imagen = await subir(f);
      const img = portada.querySelector('img');
      img.src = `/img/${imagen}`;
      img.hidden = false;
      borde.parentNode.hidden = false;
      borde.checked = !(await traeBorde(f));
      bordear();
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
    if ([sobreFoto, editor, sobreCaja, tiradores, capaMarcas, archivo, $('#pedir')].some((n) => n.contains(e.target)) || !e.target.isConnected) return;
    if (!e.target.closest('.caja')) activar(null);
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

  /* ---- Maqueta: cuadros de texto y marcos de imagen sobre una rejilla de 40 columnas ---- */
  function poner(c, l) {
    c.dataset.lugar = l.join(' ');
    ['--x', '--y', '--w', '--h'].forEach((k, i) => c.style.setProperty(k, l[i]));
  }
  const cajaDe = (nodos = []) => {
    const c = document.createElement('div');
    c.className = 'caja';
    c.innerHTML = '<div class="dentro"></div>';
    c.firstChild.append(...nodos);
    poner(c, [0, 0, 19, 6]);
    return c;
  };
  const marcoDe = (d) => {
    const c = document.createElement('div');
    c.className = 'caja marco';
    Object.assign(c.dataset, d);
    if (d.imagen) c.innerHTML = `<img src="/img/${d.imagen}" alt="">`;
    if (d.video) c.innerHTML = `<a class="video"><img src="https://i.ytimg.com/vi/${codigoVideo(d.video)}/hqdefault.jpg" alt=""><span class="boton">Ver el vídeo</span></a>`;
    poner(c, [0, 0, 19, 11]);
    return c;
  };
  // Formas: el dibujo se copia del menú, que lo hace dibujo() en lib/contenido.php
  const esLinea = (c) => c.dataset.tipo === 'linea' || c.dataset.tipo === 'flecha';
  // Dónde empieza y acaba una línea dentro de su cuadro, en tanto por ciento
  const puntas = (c) => {
    const [, , w, h] = lugar(c), hacia = c.dataset.hacia || 'se';
    const x = w === 1 ? [50, 50] : hacia[1] === 'o' ? [100, 0] : [0, 100], y = h === 1 ? [50, 50] : hacia[0] === 'n' ? [100, 0] : [0, 100];
    return [[x[0], y[0]], [x[1], y[1]]];
  };
  function dibujar(c) {
    c.style.setProperty('--color', c.dataset.color);
    c.style.setProperty('--giro', c.dataset.giro || 0);
    if (!esLinea(c)) return;
    const [a, b] = puntas(c), linea = c.querySelector('line:not(.toque)'), punta = c.querySelector('marker');
    if (punta) {
      punta.id = `punta-${Math.random().toString(36).slice(2)}`;
      linea.setAttribute('marker-end', `url(#${punta.id})`);
    }
    // Encima va otra, ancha y transparente, para poder cogerla con el ratón
    let toque = c.querySelector('.toque');
    if (!toque) { toque = linea.cloneNode(); toque.removeAttribute('marker-end'); toque.classList.add('toque'); linea.after(toque); }
    for (const l of [linea, toque]) ['x1', 'y1', 'x2', 'y2'].forEach((k, i) => l.setAttribute(k, `${[...a, ...b][i]}%`));
  }
  const TAMANO = { linea: [19, 1], flecha: [10, 1], rectangulo: [12, 7], redondeado: [12, 7], bocadillo: [12, 8] };
  const formaDe = (tipo) => {
    const c = document.createElement('div');
    c.className = 'caja forma';
    Object.assign(c.dataset, { tipo, color: '#8466ff' });
    c.innerHTML = $(`[data-nueva=${tipo}]`).innerHTML;
    poner(c, [0, 0, ...(TAMANO[tipo] || [8, 8])]);
    dibujar(c);
    return c;
  };
  const chocan = ([x, y, w, h], [x2, y2, w2, h2]) => x < x2 + w2 && x2 < x + w && y < y2 + h2 && y2 < y + h;
  const fondoDe = (m) => Math.max(0, ...[...m.children].map((c) => lugar(c)[1] + lugar(c)[3]));

  // Un premio tiene dentro el logo y el texto, que se pueden recolocar. Todo en tanto por ciento del ancho del cuadro
  const esPremio = (c) => c?.dataset.fondo === 'premio';
  const partes = (c) => {
    const ancho = c.clientWidth, d = c.firstElementChild, s = getComputedStyle(d), l = getComputedStyle(c, '::before'), n = parseFloat;
    const mide = (...v) => v.map((x) => Math.round(x / ancho * 1000) / 10);
    return {
      logo: mide(n(l.left), n(l.top) + new DOMMatrix(l.transform).f, n(l.width)),
      texto: mide(n(s.paddingLeft), d.offsetTop + n(s.paddingTop), d.clientWidth - n(s.paddingLeft) - n(s.paddingRight)),
      alto: mide(d.clientHeight - n(s.paddingTop) - n(s.paddingBottom))[0],
    };
  };
  const ponerParte = (c, que, v) => {
    const m = v.map((x) => Math.round(Math.max(0, x) * 10) / 10);
    c.dataset[que] = m.join(' ');
    ['x', 'y', 'w'].forEach((k, i) => c.style.setProperty(`--${que}-${k}`, m[i]));
  };

  // Si el texto no cabe en su cuadro, el cuadro crece y empuja lo que tiene debajo
  // Cuando se borra texto vuelve a encoger, hasta el alto que tenía antes de crecer (o del todo, con minimo = 1)
  const altos = new WeakMap();
  function crecer(c, minimo) {
    if (c.matches('.marco, .forma') || getComputedStyle(c.parentNode).display !== 'grid') return;
    const [x, y, w, h] = lugar(c), borde = c.offsetHeight - c.clientHeight;
    if (minimo || !altos.has(c)) altos.set(c, minimo || h);
    let justo = Math.ceil((c.firstElementChild.offsetHeight + borde) / (c.parentNode.clientWidth / 40) - 0.03);
    if (esPremio(c) && c.dataset.logo) {
      const [, ly, lw] = c.dataset.logo.split(' ').map(Number);
      justo = Math.max(justo, Math.ceil((ly + lw) / 100 * w - 0.03));
    }
    const falta = Math.max(altos.get(c), justo) - h;
    if (!falta) return;
    const bajan = [c], resto = [...c.parentNode.children].filter((o) => o !== c);
    for (const p of bajan) {
      const [px, py, pw, ph] = lugar(p);
      for (const o of resto) {
        const [ox, oy, ow] = lugar(o);
        if (!bajan.includes(o) && oy >= py + ph && ox < px + pw && px < ox + ow) bajan.push(o);
      }
    }
    poner(c, [x, y, w, h + falta]);
    const movidos = bajan.slice(1).map((o) => { const [ox, oy, ow, oh] = lugar(o); return [o, [ox, oy + falta, ow, oh]]; });
    // Al encoger, lo de debajo sube solo si no va a chocar con otra cosa
    const quietos = resto.filter((o) => !bajan.includes(o));
    if (falta < 0 && movidos.some(([o, l]) => quietos.some((q) => chocan(l, lugar(q)) && !chocan(lugar(o), lugar(q))))) return;
    for (const [o, l] of movidos) poner(o, l);
  }

  const activar = (c) => {
    if (c === activa) return;
    activa = c;
    encuadrar(false);
    colocar();
    pintarRegla();
  };
  const encuadrar = (si) => {
    encuadrando = si && !!activa?.dataset.imagen && !activa.dataset.ajuste;
    tiradores.classList.toggle('encuadrando', encuadrando);
    sobreCaja.querySelector('[data-caja=encuadrar]').setAttribute('aria-pressed', encuadrando);
    if (encuadrando) avisar('Arrastra la foto para elegir qué parte se ve.');
  };
  // Pone los tiradores y el menú alrededor del cuadro activo
  function colocar() {
    if (activa && !texto.contains(activa)) activa = null;
    tiradores.hidden = sobreCaja.hidden = !activa;
    if (!activa) return;
    const recta = esLinea(activa), figura = !recta && activa.matches('.forma');
    const suyos = [];    // qué botones del menú le tocan
    if (activa.matches('.marco')) suyos.push('marco', activa.dataset.imagen && 'foto');
    else if (activa.matches('.forma')) suyos.push('forma', recta ? 'trazo' : 'figura', activa.dataset.relleno && 'trazo');
    else suyos.push('texto', esPremio(activa) && activa.dataset.logo && 'premio');
    tiradores.dataset.de = recta ? 'linea' : figura ? 'figura' : '';
    if (recta) puntas(activa).forEach(([px, py], i) => Object.assign(tiradores.querySelector(`[data-tira=punta${i}]`).style, { left: `${px}%`, top: `${py}%` }));
    for (const n of sobreCaja.children) {
      if (n.dataset.de) n.hidden = !suyos.includes(n.dataset.de);
      if (n.dataset.opcion) n.value = activa.dataset[n.dataset.opcion] || '';
    }
    sobreCaja.querySelector('[data-caja=foto]').textContent = activa.dataset.imagen || activa.dataset.video ? 'Cambiar' : 'Elegir imagen';
    const r = activa.getBoundingClientRect(), base = tiradores.offsetParent?.getBoundingClientRect() || { left: -scrollX, top: -scrollY };
    Object.assign(tiradores.style, { left: `${r.left - base.left}px`, top: `${r.top - base.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    const p = esPremio(activa) && partes(activa), k = activa.clientWidth / 100;
    for (const n of tiradores.querySelectorAll('.parte')) {
      n.hidden = !p;
      if (!p) continue;
      const [x, y, w] = p[n.dataset.parte];
      Object.assign(n.style, { left: `${x * k - 2}px`, top: `${y * k - 2}px`, width: `${w * k}px`, height: `${(n.dataset.parte === 'logo' ? w : p.alto) * k}px` });
    }
    // El menú va encima del cuadro; si ahí lo tapa la barra, justo debajo de ella
    const alto = sobreCaja.offsetHeight, tope = editor.getBoundingClientRect().bottom + 6;
    const arriba = Math.min(Math.max(r.top - alto - 14, tope), Math.max(r.bottom + 14, r.top - alto - 14));
    sobreCaja.style.top = `${arriba - base.top}px`;
    sobreCaja.style.left = `${Math.max(8, Math.min(r.left, document.documentElement.clientWidth - sobreCaja.offsetWidth - 8)) - base.left}px`;
  }
  addEventListener('scroll', colocar, { passive: true });

  const escribirEn = (c) => {
    marca = document.createRange();
    marca.selectNodeContents(c.querySelector('.dentro').lastElementChild);
    marca.collapse(false);
    volverAMarca();
  };
  const elegirCaja = (c) => {
    elegir(null);
    if (c.matches('.marco, .forma')) { getSelection().removeAllRanges(); document.activeElement.blur(); }
    activar(c);
  };
  const nuevaMaqueta = () => {
    const m = document.createElement('div');
    m.className = 'maqueta';
    return m;
  };
  // Añade un cuadro: a la derecha del activo si hay hueco; si no, debajo de todo
  function nuevaCaja(c, copia, encima) {
    const aqui = bloqueActual();
    let m = activa?.parentNode;
    if (!m && aqui?.previousElementSibling?.matches('.maqueta') && !aqui.textContent.trim()) m = aqui.previousElementSibling;
    if (!m) {
      m = nuevaMaqueta();
      const vacio = aqui.matches('p') && !aqui.textContent.trim();
      if (vacio) aqui.before(m); else aqui.after(m);
    }
    const [, , w, h] = lugar(c);
    let sitio = [0, fondoDe(m) + (m.children.length ? 1 : 0), w, h];
    if (encima) {
      const [ex, ey, ew, eh] = lugar(encima), hueco = ew > 4 ? 1 : 0;
      sitio = [ex + hueco, ey, ew - 2 * hueco, eh];
    }
    else if (activa) {
      const [ax, ay, aw, ah] = lugar(activa), x = ax + aw + 1, ancho = Math.min(copia || c.matches('.forma') ? w : 40, 40 - x);
      const lado = [x, ay, ancho, c.matches('.marco') && !copia ? Math.max(h, ah) : h];
      if (ancho >= Math.min(8, w) && ![...m.children].some((o) => chocan(lado, lugar(o)))) sitio = lado;
    }
    poner(c, sitio);
    if (c.matches('.forma')) dibujar(c);
    // Lo nuevo queda delante
    if (m.children.length) {
      c.dataset.capa = Math.max(0, ...[...m.children].map((o) => Number(o.dataset.capa || 0))) + 1;
      c.style.setProperty('--capa', c.dataset.capa);
    }
    m.append(c);
    fijar(texto);
    ordenar();
    elegirCaja(c);
    if (!c.matches('.marco, .forma')) escribirEn(c);
    cambio();
    apuntarYa();
    c.scrollIntoView({ block: 'nearest' });
  }
  // Mete en cuadros los párrafos e imágenes seleccionados en el artículo
  function encajar() {
    if (activa || (!elegida && (!marca || marca.collapsed))) return false;
    const suyos = bloques().filter((n) => n.parentNode === texto);
    if (!suyos.length) return false;
    let m = suyos[0].previousElementSibling;
    if (!m?.matches('.maqueta')) { m = nuevaMaqueta(); suyos[0].before(m); }
    elegir(null);
    let c, y = fondoDe(m) + (m.children.length ? 1 : 0);
    const anadir = (nueva, l) => { m.append(nueva); fijar(texto); poner(nueva, l); crecer(nueva); y += lugar(nueva)[3]; return nueva; };
    for (let i = 0; i < suyos.length; i++) {
      const n = suyos[i], video = n.dataset.bloque?.startsWith('http') && n.dataset.bloque;
      if (n.matches('figure') || video) {
        const [de, a] = extension(n), w = (a - de) / 2.5, foto = n.querySelector('img'), pie = n.querySelector('figcaption');
        const alto = video ? w * 9 / 16 : w * (foto.naturalHeight / foto.naturalWidth || 0.6);
        c = anadir(marcoDe(video ? { video } : { imagen: n.dataset.imagen }), [de / 2.5, y, w, Math.max(2, Math.round(alto))]);
        if (pie?.textContent.trim()) {
          const p = document.createElement('p');
          p.append(...pie.childNodes);
          anadir(cajaDe([p]), [de / 2.5, y, w, 1]);
        }
        n.remove();
      } else {
        const juntos = [n];
        while (suyos[i + 1] && !suyos[i + 1].matches('figure, [data-bloque^=http]')) juntos.push(suyos[++i]);
        c = anadir(cajaDe(juntos), [0, y, 40, 1]);
      }
      y += 1;
    }
    ordenar();
    elegirCaja(c);
    if (!c.matches('.marco, .forma')) escribirEn(c);
    cambio();
    apuntarYa();
    return true;
  }
  async function ponerFoto(c, f) {
    try {
      const nombre = await subir(f);
      delete c.dataset.video;
      delete c.dataset.foco;
      c.style.removeProperty('--foco');
      c.dataset.imagen = nombre;
      c.innerHTML = `<img src="/img/${nombre}" alt="">`;
      cambio();
      apuntarYa();
    } catch (e) { avisar(e.message, true); }
  }

  // Mientras se arrastra, la página no se recoloca sola: ni para compensar lo que crece ni con desplazamiento suave
  const paginaQuieta = (si) => document.documentElement.classList.toggle('arrastrando', si);

  // Arrastrar: mover el cuadro, estirarlo por un lado o mover la foto dentro de su marco
  const arrastrar = (e, modo) => {
    if (e.button || getComputedStyle(activa.parentNode).display !== 'grid') return;
    e.preventDefault();
    if (espera) apuntarYa();
    const c = activa, m = c.parentNode, antes = [...m.children].map((n) => [n, lugar(n)]);
    // La posición del ratón se mide desde la esquina de la maqueta: así da igual que la página se desplace
    const enMaqueta = (ev) => { const r = m.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
    const [x, y, w, h] = lugar(c), [x0, y0] = enMaqueta(e), foto = c.querySelector('img');
    const foco = (c.dataset.foco || '50 50').split(' ').map(Number);
    const centro = c.getBoundingClientRect(), extremos = esLinea(c) && puntas(c);
    const vertical = /^(mover|punta.|n.?|s.?)$/.test(modo);
    let movido = false, raton, cuadro = 0;
    // Con el ratón en el borde de la ventana, la página avanza poco a poco; solo si se ha ido hacia ese borde
    const avanzar = () => {
      cuadro = 0;
      const y1 = raton.clientY, techo = editor.getBoundingClientRect().bottom + 10, suelo = innerHeight - 30;
      const pasa = y1 > suelo && y1 > e.clientY + 4 ? y1 - suelo
        : y1 < techo && y1 < e.clientY - 4 && m.getBoundingClientRect().top < techo + 60 ? y1 - techo : 0;
      const habia = scrollY;
      if (pasa) scrollBy(0, Math.sign(pasa) * Math.min(6, 1 + Math.abs(pasa) / 8));
      if (scrollY !== habia) mover(raton);
    };
    const mover = (ev) => {
      const [ax, ay] = enMaqueta(ev), px = ax - x0, py = ay - y0, celda = m.clientWidth / 40;
      if (!movido && Math.hypot(px, py) < 4) return;
      if (!movido) paginaQuieta(true);
      movido = true;
      if (modo === 'foto') {
        const k = Math.max(c.clientWidth / foto.naturalWidth, c.clientHeight / foto.naturalHeight);
        const sobra = [foto.naturalWidth * k - c.clientWidth, foto.naturalHeight * k - c.clientHeight];
        const f = [px, py].map((d, i) => (sobra[i] < 1 ? 50 : Math.round(Math.max(0, Math.min(100, foco[i] - d / sobra[i] * 100)))));
        c.dataset.foco = f.join(' ');
        c.style.setProperty('--foco', `${f[0]}% ${f[1]}%`);
        return;
      }
      if (modo === 'gira') {
        // De 15 en 15 grados; con Mayús, de uno en uno
        const g = Math.atan2(ev.clientY - centro.top - centro.height / 2, ev.clientX - centro.left - centro.width / 2) * 180 / Math.PI - 90;
        const giro = (Math.round(g / (ev.shiftKey ? 1 : 15)) * (ev.shiftKey ? 1 : 15) + 720) % 360;
        if (giro) c.dataset.giro = giro; else delete c.dataset.giro;
        dibujar(c);
        return;
      }
      m.classList.add('moviendo');
      // La maqueta no encoge hasta soltar: si no, al final de la página todo se movería bajo el ratón
      m.style.minHeight = `${m.offsetHeight}px`;
      const dx = Math.round(px / celda), dy = Math.round(py / celda);
      for (const [n, l] of antes) poner(n, l);
      let de = x, a = x + w, arriba = y, abajo = y + h;
      if (modo.startsWith('punta')) {
        // El otro extremo no se mueve: el cuadro va de la casilla de uno a la del otro
        const i = Number(modo.at(-1)), casillas = extremos.map(([ex, ey]) => [x + (ex === 100 ? w - 1 : 0), y + (ey === 100 ? h - 1 : 0)]);
        casillas[i] = [Math.max(0, Math.min(39, casillas[i][0] + dx)), Math.max(0, casillas[i][1] + dy)];
        const [[x1, y1], [x2, y2]] = casillas;
        de = Math.min(x1, x2); a = Math.max(x1, x2) + 1; arriba = Math.min(y1, y2); abajo = Math.max(y1, y2) + 1;
        const hacia = (y2 < y1 ? 'n' : 's') + (x2 < x1 ? 'o' : 'e');
        if (hacia === 'se') delete c.dataset.hacia; else c.dataset.hacia = hacia;
      } else if (modo === 'mover') {
        de = Math.max(0, Math.min(40 - w, x + dx));
        a = de + w;
        arriba = Math.max(0, y + dy);
        abajo = arriba + h;
      } else {
        if (modo.includes('o')) de = Math.max(0, Math.min(a - 2, x + dx));
        if (modo.includes('e')) a = Math.min(40, Math.max(de + 2, x + w + dx));
        if (modo.includes('n')) arriba = Math.max(0, Math.min(abajo - 1, y + dy));
        if (modo.includes('s')) abajo = Math.max(arriba + 1, y + h + dy);
      }
      poner(c, [de, arriba, a - de, abajo - arriba]);
      if (extremos) dibujar(c);
      altos.delete(c);    // el alto que se deja a mano es el que cuenta
      crecer(c);
      const justo = lugar(c)[3];
      if (/^n/.test(modo) && justo > abajo - arriba) {
        // Al bajar el borde de arriba, se para donde ya no cabe el texto; el de abajo no se mueve
        for (const [n, l] of antes) poner(n, l);
        poner(c, [de, Math.max(0, abajo - justo), a - de, justo]);
        altos.delete(c);
        crecer(c);
      }
      colocar();
      pintarRegla();
      raton = ev;
      if (vertical && !cuadro) cuadro = requestAnimationFrame(avanzar);
    };
    const fin = () => {
      removeEventListener('pointermove', mover);
      removeEventListener('pointerup', fin);
      removeEventListener('pointercancel', fin);
      cancelAnimationFrame(cuadro);
      m.classList.remove('moviendo');
      m.style.minHeight = '';
      if (!m.getAttribute('style')) m.removeAttribute('style');
      if (!movido) return;
      paginaQuieta(false);
      colocar();
      // Al soltar llega un clic, que puede caer fuera del cuadro y quitarle la selección
      const nada = (ev) => ev.stopPropagation();
      addEventListener('click', nada, true);
      setTimeout(() => removeEventListener('click', nada, true));
      cambio();
      apuntarYa();
    };
    addEventListener('pointermove', mover);
    addEventListener('pointerup', fin);
    addEventListener('pointercancel', fin);
  };
  texto.addEventListener('pointerdown', (e) => {
    const c = e.target.closest('.caja');
    if (!c || e.target.closest('.dentro')) return;
    e.preventDefault();
    if (!c.matches('.marco, .forma')) return;
    elegirCaja(c);
    if (e.pointerType !== 'touch') arrastrar(e, encuadrando ? 'foto' : 'mover');
  });
  // En un cuadro, pulsar en el hueco que queda debajo del texto pone el cursor al final
  texto.addEventListener('mousedown', (e) => {
    const c = e.target.closest('.caja');
    if (!c || e.target.closest('.dentro')) return;
    e.preventDefault();
    if (!c.matches('.marco, .forma')) escribirEn(c);
  });
  texto.addEventListener('dblclick', (e) => {
    // Doble clic en una figura: se escribe encima
    if (e.target.closest('.forma') && !esLinea(activa)) {
      const c = cajaDe();
      c.dataset.vertical = 'centro';
      c.querySelector('.dentro').innerHTML = '<p data-alinear="centro"><br></p>';
      return void nuevaCaja(c, false, activa);
    }
    if (!e.target.closest('.marco')) return;
    if (activa.dataset.imagen) encuadrar(!encuadrando);
    else if (!activa.dataset.video) accionesCaja.foto();
  });
  // Mover o estirar el logo o el texto dentro de un premio
  const arrastrarParte = (e, modo) => {
    if (e.button) return;
    e.preventDefault();
    if (espera) apuntarYa();
    const c = activa, k = c.clientWidth / 100, p = partes(c), alto = c.clientHeight / k;
    const enCuadro = (ev) => { const r = c.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }, [x0, y0] = enCuadro(e);
    const [que, ancho] = modo.split('-'), [x, y, w] = p[que], h = que === 'logo' ? w : p.alto;
    let movido = false;
    const mover = (ev) => {
      const [ax, ay] = enCuadro(ev), dx = (ax - x0) / k, dy = (ay - y0) / k;
      if (!movido && Math.hypot(dx, dy) * k < 4) return;
      if (!movido) paginaQuieta(true);
      // Al tocar uno por primera vez, el otro se queda donde está
      if (!movido) for (const o of ['logo', 'texto']) ponerParte(c, o, p[o]);
      movido = true;
      if (ancho !== 'ancho') {
        // Al llegar al borde derecho, el texto se estrecha; el logo se para
        const nx = Math.max(0, Math.min(que === 'logo' ? 100 - w : 80, x + dx));
        ponerParte(c, que, [nx, Math.min(Math.max(0, alto - h), y + dy), Math.min(w, 100 - nx)]);
      }
      else if (que === 'logo') ponerParte(c, que, [x, y, Math.max(8, Math.min(100 - x, alto - y, w + Math.max(dx, dy)))]);
      else ponerParte(c, que, [x, y, Math.max(20, Math.min(100 - x, w + dx))]);
      crecer(c);
      colocar();
    };
    const fin = () => {
      removeEventListener('pointermove', mover);
      removeEventListener('pointerup', fin);
      removeEventListener('pointercancel', fin);
      if (!movido) return;
      paginaQuieta(false);
      const nada = (ev) => ev.stopPropagation();
      addEventListener('click', nada, true);
      setTimeout(() => removeEventListener('click', nada, true));
      cambio();
      apuntarYa();
    };
    addEventListener('pointermove', mover);
    addEventListener('pointerup', fin);
    addEventListener('pointercancel', fin);
  };
  tiradores.addEventListener('pointerdown', (e) => {
    if (e.target.dataset.parte) arrastrarParte(e, e.target.dataset.parte);
    else arrastrar(e, e.target.dataset.tira);
  });
  tiradores.addEventListener('dblclick', (e) => {
    if (e.target.dataset.tira !== 'gira') return;
    delete activa.dataset.giro;
    dibujar(activa);
    cambio();
    apuntarYa();
  });
  tiradores.addEventListener('mousedown', (e) => e.preventDefault());

  const empujar = (dx, dy) => {
    const [x, y, w, h] = lugar(activa);
    poner(activa, [Math.max(0, Math.min(40 - w, x + dx)), Math.max(0, y + dy), w, h]);
    cambio();
    apuntar();
  };
  const accionesCaja = {
    foto() { const c = activa; elegirImagen((f) => ponerFoto(c, f)); },
    encuadrar() {
      if (activa.dataset.ajuste) { delete activa.dataset.ajuste; cambio(); apuntarYa(); }
      encuadrar(!encuadrando);
    },
    recolocar() {
      for (const que of ['logo', 'texto']) {
        delete activa.dataset[que];
        ['x', 'y', 'w'].forEach((k) => activa.style.removeProperty(`--${que}-${k}`));
      }
      cambio();
      apuntarYa();
    },
    delante() { capa(Math.max, 1); },
    detras() { capa(Math.min, -1); },
    duplicar() {
      const c = activa.cloneNode(true);
      nuevaCaja(c, true);
    },
    quitar() {
      const m = activa.parentNode;
      activa.remove();
      if (!m.children.length) m.remove();
      activar(null);
      ordenar();
      cambio();
      apuntarYa();
    },
  };
  const capa = (cual, d) => {
    const v = cual(...[...activa.parentNode.children].filter((c) => c !== activa).map((c) => Number(c.dataset.capa || 0)), 0) + d;
    activa.dataset.capa = v;
    activa.style.setProperty('--capa', v);
    cambio();
    apuntarYa();
  };
  sobreCaja.addEventListener('mousedown', (e) => { if (!e.target.closest('select, input')) e.preventDefault(); });
  sobreCaja.addEventListener('pointerdown', (e) => { if (e.target.dataset.caja === 'mover') { encuadrar(false); arrastrar(e, 'mover'); } });
  sobreCaja.addEventListener('click', (e) => accionesCaja[e.target.dataset.caja]?.());
  sobreCaja.addEventListener('input', (e) => { if (e.target.type === 'color') activa.style.setProperty('--color', e.target.value); });
  const formas = $('#formas');
  formas.addEventListener('mousedown', (e) => e.preventDefault());
  $('#abrir-formas').addEventListener('mousedown', (e) => e.preventDefault());
  formas.addEventListener('beforetoggle', () => {
    const r = $('#abrir-formas').getBoundingClientRect();
    Object.assign(formas.style, { top: `${r.bottom + 6}px`, left: `${Math.max(8, Math.min(r.left, innerWidth - 310))}px` });
  });
  formas.addEventListener('click', (e) => {
    const tipo = e.target.closest('button')?.dataset.nueva;
    if (!tipo) return;
    empezar();
    formas.hidePopover();
    nuevaCaja(formaDe(tipo));
  });
  sobreCaja.addEventListener('change', (e) => {
    const k = e.target.dataset.opcion;
    if (e.target.value) activa.dataset[k] = e.target.value; else delete activa.dataset[k];
    if (activa.matches('.forma')) dibujar(activa);
    encuadrar(false);
    cambio();
    apuntarYa();
  });
  document.addEventListener('keydown', (e) => {
    // Con un marco elegido, o recién quitado, el cursor no está en el texto
    if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key) && document.activeElement === document.body) {
      e.preventDefault();
      return void irA(/y/i.test(e.key) || e.shiftKey ? 1 : -1);
    }
    const enMover = document.activeElement.dataset.caja === 'mover';
    if (!activa || !(enMover || (activa.matches('.marco, .forma') && document.activeElement === document.body))) return;
    const flecha = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    const k = e.key.toLowerCase();
    if (flecha) { e.preventDefault(); empujar(...flecha); }
    else if (!enMover && (k === 'delete' || k === 'backspace')) { e.preventDefault(); accionesCaja.quitar(); }
    else if (k === 'escape') activar(null);
  });

  /* ---- Marcas ocultas (¶): enseña los finales de párrafo, los espacios y los huecos, con un botón para quitar cada hueco ---- */
  const capaMarcas = $('#marcas'), verMarcas = $('#ver-marcas'), quitarTodos = $('#quitar-huecos');
  const LINEAS = 'p, h2, h3, blockquote, li';
  function estaVacio(n) {
    return !!n?.matches(LINEAS) && !n.textContent.replace(/[\s\u200B]/g, '') && !n.querySelector('img');
  }
  // Quita una línea vacía y deja el cursor en la de al lado
  function quitarLinea(n) {
    const sigue = n.nextElementSibling, antes = n.previousElementSibling, lista = n.matches('li') && n.parentNode;
    if (!sigue && n.parentNode === texto && !antes?.matches(LINEAS)) return;    // la última, para poder seguir escribiendo
    n.remove();
    if (lista && !lista.children.length) lista.remove();
    ordenar();
    const a = [sigue, antes].find((v) => v?.isConnected && v.matches(LINEAS));
    marca = null;
    if (a) {
      marca = document.createRange();
      marca.selectNodeContents(a);
      marca.collapse(a === sigue);
      volverAMarca();
    }
    cambio();
    apuntarYa();
  }
  const buscarHuecos = () => {
    const lista = [];
    for (const n of texto.querySelectorAll(LINEAS)) {
      // La última línea del artículo siempre está, y la de un cuadro vacío es la del cuadro
      const ultima = n.parentNode === texto && !n.nextElementSibling && !n.previousElementSibling?.matches(LINEAS);
      const sola = n.parentNode.matches('.dentro') && n.parentNode.children.length === 1;
      if (estaVacio(n) && !ultima && !sola) lista.push({ que: 'Línea vacía', caja: n.getBoundingClientRect(), quitar: () => quitarLinea(n) });
    }
    for (const m of texto.querySelectorAll('.maqueta')) {
      if (getComputedStyle(m).display !== 'grid') continue;
      const cajas = [...m.children], r = m.getBoundingClientRect(), celda = r.width / 40;
      for (const c of cajas) {
        const dentro = c.querySelector('.dentro');
        if (!dentro || c.dataset.fondo) continue;
        const rc = c.getBoundingClientRect(), sobra = rc.bottom - dentro.getBoundingClientRect().bottom;
        const debajo = cajas.some((o) => o !== c && chocan(lugar(o), lugar(c)));
        if (!dentro.textContent.trim() && !dentro.querySelector('img')) {
          lista.push({ que: 'Cuadro vacío', caja: rc, quitar() { c.remove(); if (!m.children.length) m.remove(); if (activa === c) activar(null); ordenar(); } });
        } else if (sobra > celda * 2 && !c.dataset.vertical && !debajo) {
          lista.push({ que: 'Cuadro más alto que su texto', caja: new DOMRect(rc.left, rc.bottom - sobra, rc.width, sobra), quitar: () => crecer(c, 1) });
        }
      }
      // Filas en las que no hay nada: arriba del todo, o más de una seguida entre cuadros
      let y = 0;
      for (const [, cy, , ch] of cajas.map(lugar).sort((a, b) => a[1] - b[1])) {
        const deja = y ? 1 : 0, hueco = cy - y - deja, desde = y;
        if (hueco > 0) {
          const arriba = Math.max(r.top, ...cajas.filter((c) => lugar(c)[1] < cy).map((c) => c.getBoundingClientRect().bottom));
          const abajo = Math.min(...cajas.filter((c) => lugar(c)[1] >= cy).map((c) => c.getBoundingClientRect().top));
          lista.push({ que: 'Filas vacías', caja: new DOMRect(r.left, arriba, r.width, abajo - arriba), quitar() {
            for (const c of m.children) { const [x, v, w, h] = lugar(c); if (v > desde) poner(c, [x, v - hueco, w, h]); }
          } });
        }
        y = Math.max(y, cy + ch);
      }
    }
    return lista;
  };
  let turno = 0;
  function repasar() {
    if (verMarcas.getAttribute('aria-pressed') !== 'true') return;
    cancelAnimationFrame(turno);
    turno = requestAnimationFrame(pintarMarcas);
  }
  function pintarMarcas() {
    const ver = verMarcas.getAttribute('aria-pressed') === 'true';
    texto.classList.toggle('con-marcas', ver);
    capaMarcas.replaceChildren();
    CSS.highlights?.delete('espacios');
    CSS.highlights?.delete('espacios-de-mas');
    const huecos = ver ? buscarHuecos() : [];
    quitarTodos.hidden = !ver;
    quitarTodos.disabled = !huecos.length;
    quitarTodos.textContent = huecos.length ? `Quitar huecos (${huecos.length})` : 'No hay huecos';
    if (!ver) return;
    const base = capaMarcas.offsetParent?.getBoundingClientRect() || { left: -scrollX, top: -scrollY };
    const colocado = (n, r) => { Object.assign(n.style, { left: `${r.left - base.left}px`, top: `${r.top - base.top}px`, width: `${r.width}px`, height: `${r.height}px` }); capaMarcas.append(n); };
    for (const h of huecos) {
      const n = document.createElement('div'), b = document.createElement('button');
      n.className = 'hueco';
      b.type = 'button';
      b.textContent = `${h.que} ✕`;
      b.title = 'Quitar este hueco';
      b.addEventListener('click', () => { if (espera) apuntarYa(); h.quitar(); cambio(); apuntarYa(); });
      n.append(b);
      colocado(n, h.caja);
    }
    // Saltos de línea dentro de un párrafo (Mayús + Intro)
    for (const br of texto.querySelectorAll('br')) {
      const p = br.closest(LINEAS);
      if (!p || estaVacio(p) || !br.previousSibling) continue;
      const r = document.createRange();
      r.selectNodeContents(p);
      r.setEndBefore(br);
      const u = [...r.getClientRects()].at(-1), n = document.createElement('span');
      if (!u) continue;
      n.className = 'salto';
      n.textContent = '↵';
      colocado(n, new DOMRect(u.right + 3, u.top, 0, u.height));
    }
    // Espacios: un punto debajo de cada uno, y marcados los repetidos
    if (!window.Highlight) return;
    const uno = [], mas = [], hojas = document.createTreeWalker(texto, NodeFilter.SHOW_TEXT);
    while (hojas.nextNode()) {
      const t = hojas.currentNode;
      if (!t.parentElement.closest(`${LINEAS}, figcaption`) || t.parentElement.closest('[data-bloque]')) continue;
      for (const s of t.data.matchAll(/[ \u00A0]+/g)) {
        const r = document.createRange();
        r.setStart(t, s.index);
        r.setEnd(t, s.index + s[0].length);
        (s[0].length > 1 ? mas : uno).push(r);
      }
    }
    CSS.highlights.set('espacios', new Highlight(...uno));
    CSS.highlights.set('espacios-de-mas', new Highlight(...mas));
  }
  for (const b of [verMarcas, quitarTodos, capaMarcas]) b.addEventListener('mousedown', (e) => e.preventDefault());
  verMarcas.addEventListener('click', () => {
    verMarcas.setAttribute('aria-pressed', verMarcas.getAttribute('aria-pressed') !== 'true');
    pintarMarcas();
  });
  quitarTodos.addEventListener('click', () => {
    if (espera) apuntarYa();
    // Al quitar uno puede aparecer otro (un cuadro vacío deja filas vacías)
    const previo = paso;
    for (let i = 0, h; i < 500 && (h = buscarHuecos()[0]); i++) h.quitar();
    // Todo cuenta como un solo paso al deshacer
    historia.length = previo + 1;
    paso = previo;
    cambio();
    apuntarYa();
    pintarMarcas();
  });
  new ResizeObserver(repasar).observe(texto);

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

  const oscuridad = $('#oscuridad');
  const oscurecer = () => {
    apertura.style.setProperty('--oscuridad', `${oscuridad.value}%`);
    $('#ver-oscuridad').textContent = `${oscuridad.value} %${oscuridad.value === oscuridad.dataset.base ? ' (normal)' : ''}`;
  };
  oscuridad.addEventListener('input', oscurecer);
  oscurecer();

  /* ---- Guardar ---- */
  const guardar = async (nuevoEstado) => {
    if (guardando) return;
    if (!nombre.value) nombre.value = aDireccion(titulo.textContent) || `borrador-${Date.now()}`;
    const d = { imagen, borde: borde.checked ? borde.value : '', estado: nuevoEstado };
    for (const c of document.querySelectorAll('[data-campo]')) d[c.dataset.campo] = 'value' in c ? c.value : c.matches('.idea-campo') ? frase(trozos(c)) : c.textContent;
    // Con la oscuridad normal no se guarda nada, y así sigue a la base si un día cambia
    if (oscuridad.value === oscuridad.dataset.base) d.oscuridad = '';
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
  texto.querySelectorAll('.forma').forEach(dibujar);
  apuntarYa();
  pintarRegla();
  addEventListener('beforeunload', (e) => { if (cambios) e.preventDefault(); });
})();
