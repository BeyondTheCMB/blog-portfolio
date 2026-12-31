/* Escenas de «¿Por dónde quieres empezar?»: ondas cuánticas, una taza de café y una galaxia.
   La espiral de la galaxia y la de la leche en el café son la misma, a propósito.
   En reposo se mueven muy despacio, y a velocidad normal la zona que tiene el cursor encima
   (en pantallas táctiles, la que queda en el centro).
   Las cabeceras de los artículos (clase «escena») llevan el fondo de su sección, siempre en reposo:
   ondas en Cuántica, burbujas en Ciencia cotidiana y una galaxia grande y tenue en Cosmos. */
(() => {
  const zonas = [...document.querySelectorAll('.escala, .escena')];
  if (!zonas.length) return;
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
  const VUELTA = Math.PI * 2;
  const REPOSO = 0.12;          // velocidad sin cursor, respecto a la normal
  const azar = (a, b) => a + Math.random() * (b - a);
  const normal = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

  // Punto de una espiral de dos brazos: t va de 0 (centro) a 1 (borde)
  const espiral = (t, brazo, radio, desvio = 0) => {
    const a = brazo * Math.PI + 1.1 * Math.log(1 + 14 * t) * 2.2 + desvio;
    return [Math.cos(a) * t * radio, Math.sin(a) * t * radio];
  };

  const ESCALA = Math.min(2, window.devicePixelRatio || 1);

  // Dibuja una vez en un lienzo cuadrado aparte; después solo hay que girarlo
  const estampa = (radio, dibujar) => {
    const c = document.createElement('canvas');
    c.width = c.height = Math.ceil(radio * 2 * ESCALA);
    const g = c.getContext('2d');
    g.scale(ESCALA, ESCALA);
    g.translate(radio, radio);
    dibujar(g);
    return c;
  };

  const dibujarGalaxia = (radio) => estampa(radio, (g) => {
    g.globalCompositeOperation = 'lighter';
    const luz = g.createRadialGradient(0, 0, 0, 0, 0, radio * 0.55);
    luz.addColorStop(0, 'rgba(255,226,170,.95)');
    luz.addColorStop(0.16, 'rgba(255,190,120,.5)');
    luz.addColorStop(0.5, 'rgba(150,120,220,.16)');
    luz.addColorStop(1, 'rgba(90,120,255,0)');
    g.fillStyle = luz;
    g.fillRect(-radio, -radio, radio * 2, radio * 2);
    for (let i = 0; i < Math.max(4200, radio * radio / 25); i++) {
      const t = Math.random() ** 0.75 * 0.95;
      const [x, y] = espiral(t, i % 2, radio, normal() * (i % 5 ? 0.45 : 1.5));
      const joven = Math.random() < 0.12;
      g.fillStyle = joven ? 'rgba(255,150,180,.8)' : t < 0.25 ? 'rgba(255,224,180,.55)' : 'rgba(175,205,255,.6)';
      g.beginPath();
      g.arc(x, y, joven ? azar(0.8, 1.7) : azar(0.4, 1.3), 0, VUELTA);
      g.fill();
    }
  });

  const dibujarLeche = (radio) => estampa(radio, (g) => {
    g.lineCap = 'round';
    for (const [grosor, color] of [[0.17, 'rgba(240,214,176,.16)'], [0.1, 'rgba(246,226,196,.4)'], [0.045, 'rgba(255,246,230,.9)']]) {
      g.strokeStyle = color;
      for (const brazo of [0, 1]) {
        for (let k = 2; k < 60; k++) {
          const t = k / 60;
          g.lineWidth = radio * grosor * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.7 + 0.5;
          g.beginPath();
          g.moveTo(...espiral(t * 0.88, brazo, radio));
          g.lineTo(...espiral((t + 1 / 60) * 0.88, brazo, radio));
          g.stroke();
        }
      }
    }
  });

  const preparar = (lienzo) => {
    const g = lienzo.getContext('2d');
    const w = lienzo.offsetWidth, h = lienzo.offsetHeight;
    lienzo.width = w * ESCALA;
    lienzo.height = h * ESCALA;
    g.setTransform(ESCALA, 0, 0, ESCALA, 0, 0);
    return { g, w, h };
  };

  // Rectángulos [x, y, ancho, alto] de los textos, para no pintar partículas encima
  const medirTextos = (zona, lienzo) => {
    const base = lienzo.getBoundingClientRect();
    return [...zona.querySelectorAll('.tamano, b, .que, .entrar, .presentacion > *')].map((e) => {
      const r = e.getBoundingClientRect();
      return [r.left - base.left, r.top - base.top, r.width, r.height];
    });
  };

  // Doble rendija: dos ondas que salen por la izquierda e interfieren.
  // Los puntos son electrones: aparecen al azar, pero solo donde las dos ondas se refuerzan
  const escenaOndas = (zona, lienzo) => {
    const CELDA = 5;                 // la onda se calcula cada 5 px y se suaviza al ampliarla
    const LONGITUD = 46;             // longitud de onda en píxeles
    const K = VUELTA / LONGITUD;
    const campo = document.createElement('canvas');
    const c = campo.getContext('2d');
    let l, imagen, fases, puntos = [], textos = [], t = 0;
    const distancias = (x, y) => [Math.hypot(x + 30, y - l.h * 0.28), Math.hypot(x + 30, y - l.h * 0.72)];
    const sortear = (p) => {
      for (;;) {
        const x = azar(0, l.w), y = azar(0, l.h);
        if (textos.some(([tx, ty, w, h]) => x > tx - 5 && x < tx + w + 5 && y > ty - 4 && y < ty + h + 4)) continue;
        const [a, b] = distancias(x, y);
        if (Math.random() < Math.cos(K * (a - b) / 2) ** 6) return Object.assign(p, { x, y, edad: 0, vida: azar(0.8, 2.4) });
      }
    };
    return {
      medir() {
        l = preparar(lienzo);
        textos = medirTextos(zona, lienzo);
        campo.width = Math.ceil(l.w / CELDA);
        campo.height = Math.ceil(l.h / CELDA);
        imagen = c.createImageData(campo.width, campo.height);
        imagen.data.fill(255);
        fases = new Float32Array(campo.width * campo.height * 2);
        for (let k = 0; k < fases.length / 2; k++) {
          const [a, b] = distancias((k % campo.width) * CELDA, Math.floor(k / campo.width) * CELDA);
          fases[2 * k] = K * a;
          fases[2 * k + 1] = K * b;
        }
        puntos = Array.from({ length: Math.round(l.w * l.h / 1500) }, () => {
          const p = sortear({});
          p.edad = azar(0, p.vida);
          return p;
        });
      },
      pintar(dt) {
        t += dt;
        const { g, w, h } = l;
        const avance = t * 3.2;
        for (let k = 0; k < fases.length / 2; k++) {
          const onda = Math.cos(fases[2 * k] - avance) + Math.cos(fases[2 * k + 1] - avance);
          imagen.data[4 * k + 3] = onda > 0 ? 42 * onda * onda : 0;
        }
        c.putImageData(imagen, 0, 0);
        g.clearRect(0, 0, w, h);
        g.imageSmoothingQuality = 'high';
        g.drawImage(campo, 0, 0, campo.width * CELDA, campo.height * CELDA);
        for (const p of puntos) {
          p.edad += dt;
          if (p.edad > p.vida) sortear(p);
          g.fillStyle = `rgba(213,200,255,${(Math.sin(Math.PI * p.edad / p.vida)).toFixed(2)})`;
          g.beginPath();
          g.arc(p.x, p.y, 2.2, 0, VUELTA);
          g.fill();
        }
      },
    };
  };

  const escenaGalaxia = (zona, lienzo) => {
    const grande = zona.classList.contains('escena');
    let l, radio, imagen, estrellas = [], t = 0;
    return {
      medir() {
        l = preparar(lienzo);
        radio = grande ? Math.min(l.w * 0.5, l.h * 0.95) : Math.min(l.w * 0.28, l.h * 0.43);
        imagen = dibujarGalaxia(radio);
        estrellas = Array.from({ length: Math.round(l.w * l.h / 2200) }, () => [azar(0, l.w), azar(0, l.h), azar(0.5, 1.5), azar(0, VUELTA), azar(0.6, 2)]);
      },
      pintar(dt) {
        t += dt;
        const { g, w, h } = l;
        g.clearRect(0, 0, w, h);
        for (const [x, y, r, fase, ritmo] of estrellas) {
          g.fillStyle = `rgba(255,255,255,${(0.45 + 0.35 * Math.sin(fase + t * ritmo)).toFixed(2)})`;
          g.beginPath();
          g.arc(x, y, r, 0, VUELTA);
          g.fill();
        }
        g.save();
        if (grande) {
          g.globalAlpha = 0.75;
          if (zona.classList.contains('indice') && w >= 900) g.translate(w * 0.76, h * 0.56);   // a la derecha del texto
          else g.translate(w * 0.3, h * 0.98);
        } else {
          g.translate(w - radio * 1.02, h - radio * 0.6);
        }
        g.rotate(-0.45);
        g.scale(1, 0.55);      // vista inclinada
        g.rotate(-t * 0.14);
        g.drawImage(imagen, -radio, -radio, radio * 2, radio * 2);
        g.restore();
      },
    };
  };

  const escenaCafe = (zona, lienzo) => {
    let l, radio, imagen, t = 0;
    const circulo = (g, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(0, 0, r, 0, VUELTA); g.fill(); };
    return {
      medir() {
        l = preparar(lienzo);
        radio = Math.min(l.w * 0.13, l.h * 0.18);
        imagen = dibujarLeche(radio * 0.8);
      },
      pintar(dt) {
        t += dt;
        const { g, w, h } = l;
        g.clearRect(0, 0, w, h);
        g.save();
        g.translate(w - radio * 1.7, h - radio * 0.8);   // entera por los lados: a la derecha sigue Cosmos
        // Plato
        g.save();
        g.shadowColor = 'rgba(0,0,0,.45)';
        g.shadowBlur = 40 * ESCALA;
        g.shadowOffsetY = 12 * ESCALA;
        circulo(g, radio * 1.42, '#DDE6F5');
        g.restore();
        circulo(g, radio * 1.36, '#F4F7FC');
        circulo(g, radio * 1.1, '#E2E9F5');
        // Asa y taza
        g.save();
        g.rotate(-1.9);
        g.strokeStyle = '#FFFFFF';
        g.lineWidth = radio * 0.15;
        g.beginPath();
        g.ellipse(radio * 1.08, 0, radio * 0.24, radio * 0.2, 0, 0, VUELTA);
        g.stroke();
        g.restore();
        circulo(g, radio, '#FFFFFF');
        circulo(g, radio * 0.88, '#C9D3E4');
        // Café con la espiral de leche
        const cafe = g.createRadialGradient(0, 0, radio * 0.1, 0, 0, radio * 0.85);
        cafe.addColorStop(0, '#8A5330');
        cafe.addColorStop(0.8, '#5A2F18');
        cafe.addColorStop(1, '#3A1C0D');
        circulo(g, radio * 0.85, cafe);
        g.rotate(-t * 0.35);
        g.drawImage(imagen, -radio * 0.8, -radio * 0.8, radio * 1.6, radio * 1.6);
        g.restore();
      },
    };
  };

  // Burbujas que suben: crecen un poco por el camino, porque arriba hay menos presión
  const escenaBurbujas = (zona, lienzo) => {
    let l, burbujas = [], t = 0;
    const nueva = (b, y) => Object.assign(b, { x: azar(0, l.w), y, r: 3 + 26 * Math.random() ** 3, fase: azar(0, VUELTA) });
    return {
      medir() {
        l = preparar(lienzo);
        burbujas = Array.from({ length: Math.round(l.w * l.h / 9000) }, () => nueva({}, azar(0, l.h)));
      },
      pintar(dt) {
        t += dt;
        const { g, w, h } = l;
        g.clearRect(0, 0, w, h);
        for (const b of burbujas) {
          b.y -= dt * (90 + b.r * 9);       // las grandes suben más deprisa
          if (b.y < -40) nueva(b, h + 40);
          const r = b.r * (1.25 - 0.4 * b.y / h);
          const x = b.x + Math.sin(b.fase + t * 5) * r * 0.35;
          const brillo = g.createRadialGradient(x - r * 0.3, b.y - r * 0.35, 0, x, b.y, r);
          brillo.addColorStop(0, 'rgba(255,255,255,.05)');
          brillo.addColorStop(0.75, 'rgba(190,215,255,.07)');
          brillo.addColorStop(1, 'rgba(215,230,255,.34)');
          g.fillStyle = brillo;
          g.beginPath();
          g.arc(x, b.y, r, 0, VUELTA);
          g.fill();
          g.strokeStyle = 'rgba(255,255,255,.6)';
          g.lineWidth = Math.max(1, r * 0.09);
          g.lineCap = 'round';
          g.beginPath();
          g.arc(x, b.y, r * 0.72, Math.PI * 1.08, Math.PI * 1.42);
          g.stroke();
        }
      },
    };
  };

  const crear = { cuantica: escenaOndas, galaxia: escenaGalaxia, cafe: escenaCafe };
  const montar = (zona) => {
    const tipo = Object.keys(crear).find((c) => zona.classList.contains(c));
    const lienzo = zona.querySelector('canvas');
    const deArticulo = zona.classList.contains('escena');
    const crearEscena = deArticulo && tipo === 'cafe' ? escenaBurbujas : crear[tipo];
    const escena = { ...crearEscena(zona, lienzo), ritmo: REPOSO, activa: false, visible: false };
    new IntersectionObserver((e) => { escena.visible = e[0].isIntersecting; }).observe(zona);
    // El lienzo no cambia de tamaño al ensancharse la zona, así que esto solo salta al cambiar la ventana
    new ResizeObserver(() => { if (lienzo.offsetWidth) { escena.medir(); escena.pintar(0); } }).observe(lienzo);
    if (deArticulo) return escena;
    if (matchMedia('(hover: none)').matches) {
      new IntersectionObserver((e) => { escena.activa = e[0].isIntersecting; }, { rootMargin: '-50% 0px' }).observe(zona);
    }
    zona.addEventListener('mouseenter', () => { escena.activa = true; });
    zona.addEventListener('mouseleave', () => { escena.activa = false; });
    zona.addEventListener('focus', () => { escena.activa = true; });
    zona.addEventListener('blur', () => { escena.activa = false; });
    return escena;
  };
  const escenas = zonas.map(montar);
  // Para el editor: al cambiar de sección, cambia el fondo de la cabecera
  window.cambiarFondo = (zona) => {
    zona.querySelector('canvas').replaceWith(document.createElement('canvas'));
    escenas.splice(0, escenas.length, montar(zona));
  };
  document.fonts?.ready.then(() => escenas.forEach((e) => { e.medir(); e.pintar(0); }));

  let anterior = 0;
  const paso = (t) => {
    requestAnimationFrame(paso);
    const dt = Math.min(0.05, (t - anterior) / 1000);
    anterior = t;
    if (sinMovimiento.matches) return;
    for (const e of escenas) {
      e.ritmo += ((e.activa ? 1 : REPOSO) - e.ritmo) * 0.06;   // acelera y frena con suavidad
      if (!e.visible) continue;
      e.pintar(dt * e.ritmo);
    }
  };
  requestAnimationFrame(paso);
})();
