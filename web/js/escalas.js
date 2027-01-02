/* Escenas de «¿Por dónde quieres empezar?»: ondas cuánticas, una taza de café y una galaxia.
   La espiral de la galaxia y la de la leche en el café son la misma, a propósito.
   En reposo se mueven muy despacio, y a velocidad normal la zona que tiene el cursor encima
   (en pantallas táctiles, la que queda en el centro).
   Las cabeceras de los artículos (clase «escena») llevan el fondo de su sección, siempre en reposo:
   ondas en Cuántica, burbujas en Ciencia cotidiana y una galaxia grande y tenue en Cosmos.
   Las de /cuantica/, /videos/ y demás listados (clase «interactiva») además responden al cursor. */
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
    return [...zona.querySelectorAll('.tamano, b, .que, .entrar, .presentacion > :not(div), .presentacion p')].map((e) => {
      // Lo que ocupan las palabras, no el bloque entero
      const palabras = document.createRange();
      palabras.selectNodeContents(e);
      const r = (e.matches('.presentacion *') ? palabras : e).getBoundingClientRect();
      return [r.left - base.left, r.top - base.top, r.width, r.height];
    });
  };

  // Dónde está el puntero dentro de una cabecera «interactiva», y las pulsaciones pendientes
  const seguir = (zona, lienzo) => {
    if (!zona.classList.contains('interactiva')) return null;
    const r = { x: 0, y: 0, ax: 0, ay: 0, dentro: false, pulsados: [] };
    const mover = (e) => {
      const c = lienzo.getBoundingClientRect();
      const antes = r.dentro;
      Object.assign(r, { x: e.clientX - c.left, y: e.clientY - c.top, dentro: true });
      if (!antes) Object.assign(r, { ax: r.x, ay: r.y });
    };
    zona.addEventListener('pointermove', mover);
    zona.addEventListener('pointerdown', (e) => { mover(e); r.pulsados.push({ x: r.x, y: r.y }); });
    for (const s of ['pointerleave', 'pointercancel']) zona.addEventListener(s, () => { r.dentro = false; });
    return r;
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
    let agua, previa, resto = 0, gota = 1.5;      // ondas que levanta el cursor, en la misma cuadrícula
    const distancias = (x, y) => [Math.hypot(x + 30, y - l.h * 0.28), Math.hypot(x + 30, y - l.h * 0.72)];
    const sortear = (p) => {
      for (;;) {
        const x = azar(0, l.w), y = azar(0, l.h);
        if (textos.some(([tx, ty, w, h]) => x > tx - 5 && x < tx + w + 5 && y > ty - 4 && y < ty + h + 4)) continue;
        const [a, b] = distancias(x, y);
        if (Math.random() < Math.cos(K * (a - b) / 2) ** 6) return Object.assign(p, { x, y, edad: 0, vida: azar(0.8, 2.4) });
      }
    };
    const raton = seguir(zona, lienzo);
    const golpe = (x, y, fuerza, radio) => {
      const cx = x / CELDA, cy = y / CELDA;
      for (let j = Math.max(1, Math.floor(cy - radio * 2)); j <= Math.min(campo.height - 2, cy + radio * 2); j++) {
        for (let i = Math.max(1, Math.floor(cx - radio * 2)); i <= Math.min(campo.width - 2, cx + radio * 2); i++) {
          agua[j * campo.width + i] += fuerza * Math.exp(-((i - cx) ** 2 + (j - cy) ** 2) / radio ** 2);
        }
      }
    };
    // Ecuación de ondas: cada celda tira de sus vecinas. Las ondas del cursor interfieren entre sí y con las del fondo
    const mojar = (real) => {
      gota -= real;
      if (gota < 0) {
        gota = azar(1.6, 3);
        if (!raton.dentro) golpe(azar(0.3, 0.6) * l.w, azar(0.2, 0.8) * l.h, 1.6, 2.2);   // si nadie lo toca, caen gotas
      }
      for (const p of raton.pulsados.splice(0)) golpe(p.x, p.y, 4, 3);
      for (resto = Math.min(resto + real, 0.05); resto > 1 / 60; resto -= 1 / 60) {
        const paso = Math.min(30, Math.hypot(raton.x - raton.ax, raton.y - raton.ay));
        if (raton.dentro && paso > 0.5) golpe(raton.x, raton.y, paso * 0.035, 1.8);
        raton.ax = raton.x;
        raton.ay = raton.y;
        const n = campo.width;
        for (let j = 1; j < campo.height - 1; j++) {
          for (let k = j * n + 1; k < (j + 1) * n - 1; k++) {
            previa[k] = (2 * agua[k] - previa[k] + 0.22 * (agua[k - 1] + agua[k + 1] + agua[k - n] + agua[k + n] - 4 * agua[k])) * 0.986;
          }
        }
        [agua, previa] = [previa, agua];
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
        agua = new Float32Array(campo.width * campo.height);
        previa = new Float32Array(agua.length);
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
      pintar(dt, real = 0) {
        t += dt;
        const { g, w, h } = l;
        const avance = t * 3.2;
        if (raton) mojar(real);
        for (let k = 0; k < fases.length / 2; k++) {
          const onda = Math.cos(fases[2 * k] - avance) + Math.cos(fases[2 * k + 1] - avance) + (raton ? 2.4 * agua[k] : 0);
          imagen.data[4 * k + 3] = onda > 0 ? Math.min(235, 42 * onda * onda) : 0;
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
    const raton = seguir(zona, lienzo);
    // El cursor hace de lente gravitatoria: cada punto de la imagen, a distancia θ del centro, enseña lo que hay de verdad
    // en θ − θE²/θ. Hacia el borde el efecto se apaga para que no se note dónde acaba
    const ANILLO = 60, LENTE = 190;
    let x = null, y = 0, mapa, lado, salidaLente;
    const prepararLente = () => {
      const R = Math.round(LENTE * ESCALA);
      lado = 2 * R;
      mapa = new Int32Array(lado * lado).fill(-1);
      for (let j = 0; j < lado; j++) {
        for (let i = 0; i < lado; i++) {
          const dx = i - R, dy = j - R, d = Math.hypot(dx, dy) || 1;
          if (d >= R) { mapa[j * lado + i] = j * lado + i; continue; }
          const u = d / R, f = 1 - (ANILLO * ESCALA) ** 2 / (d * d) * (1 - u ** 4);
          const a = Math.round(R + dx * f), b = Math.round(R + dy * f);
          if (a >= 0 && b >= 0 && a < lado && b < lado) mapa[j * lado + i] = b * lado + a;
        }
      }
    };
    const curvar = (real) => {
      const { g, w, h } = l;
      const [ox, oy] = raton.dentro ? [raton.x, raton.y] : [w * (0.44 + 0.13 * Math.sin(tl * 0.3)), h * (0.42 + 0.2 * Math.sin(tl * 0.43))];
      tl += real;
      if (x === null) [x, y] = [ox, oy];
      x += (ox - x) * Math.min(1, real * (raton.dentro ? 12 : 2));
      y += (oy - y) * Math.min(1, real * (raton.dentro ? 12 : 2));
      const px = Math.round((x - LENTE) * ESCALA), py = Math.round((y - LENTE) * ESCALA);
      const antes = new Uint32Array(g.getImageData(px, py, lado, lado).data.buffer);
      salidaLente ??= g.createImageData(lado, lado);
      const despues = new Uint32Array(salidaLente.data.buffer);
      for (let k = 0; k < mapa.length; k++) despues[k] = mapa[k] < 0 ? 0 : antes[mapa[k]];
      g.putImageData(salidaLente, px, py);
    };
    let tl = 0;
    return {
      medir() {
        l = preparar(lienzo);
        if (raton) prepararLente();
        radio = grande ? Math.min(l.w * 0.5, l.h * 0.95) : Math.min(l.w * 0.28, l.h * 0.43);
        imagen = dibujarGalaxia(radio);
        estrellas = Array.from({ length: Math.round(l.w * l.h / (raton ? 700 : 2200)) }, () => [azar(0, l.w), azar(0, l.h), azar(0.5, 1.5), azar(0, VUELTA), azar(0.6, 2)]);
      },
      pintar(dt, real = 0) {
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
          g.globalAlpha = raton ? 1 : 0.75;
          g.translate(w * 0.3, h * 0.98);
        } else {
          g.translate(w - radio * 1.02, h - radio * 0.6);
        }
        g.rotate(-0.45);
        g.scale(1, 0.55);      // vista inclinada
        g.rotate(-t * 0.14);
        g.drawImage(imagen, -radio, -radio, radio * 2, radio * 2);
        g.restore();
        if (raton) curvar(real);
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
    let l, burbujas = [], gotas = [], t = 0;
    const raton = seguir(zona, lienzo);
    const nueva = (b, y) => Object.assign(b, { x: azar(0, l.w), y, r: 3 + 26 * Math.random() ** 3, fase: azar(0, VUELTA), vx: 0, vy: 0 });
    const donde = (b) => { const r = b.r * (1.25 - 0.4 * b.y / l.h); return [b.x + Math.sin(b.fase + t * 5) * r * 0.35, b.y, r]; };
    // Se apartan del cursor. Al pulsar una, explota; si no hay ninguna, salen unas cuantas nuevas
    const jugar = (real) => {
      for (const p of raton.pulsados.splice(0)) {
        const tocadas = burbujas.filter((b) => { const [x, y, r] = donde(b); return Math.hypot(x - p.x, y - p.y) < r + 10; });
        for (const b of tocadas) {
          const [x, y, r] = donde(b);
          for (let k = 0; k < 9; k++) gotas.push({ x, y, r, a: k * VUELTA / 9 + azar(-0.2, 0.2), s: 0 });
          nueva(b, l.h + 40);
        }
        if (!tocadas.length) for (let k = 0; k < 5; k++) burbujas.push({ ...nueva({}, p.y + azar(-12, 12)), x: p.x + azar(-22, 22), r: azar(4, 13), vx: azar(-60, 60), vy: azar(-90, 0), extra: true });
      }
      for (const b of burbujas) {
        if (raton.dentro) {
          const [x, y, r] = donde(b), d = Math.hypot(x - raton.x, y - raton.y) || 1, alcance = 85 + r;
          if (d < alcance) {
            b.vx += (x - raton.x) / d * (1 - d / alcance) * 1500 * real;
            b.vy += (y - raton.y) / d * (1 - d / alcance) * 1500 * real;
          }
        }
        b.x += b.vx * real;
        b.y += b.vy * real;
        b.vx *= Math.exp(-2.2 * real);
        b.vy *= Math.exp(-2.2 * real);
      }
      gotas = gotas.filter((q) => (q.s += real * 2.6) < 1);
      for (const q of gotas) {
        const d = q.r * (1 + 1.1 * q.s);
        l.g.fillStyle = `rgba(230,240,255,${(0.9 * (1 - q.s)).toFixed(2)})`;
        l.g.beginPath();
        l.g.arc(q.x + Math.cos(q.a) * d, q.y + Math.sin(q.a) * d + 14 * q.s ** 2, Math.max(1, q.r * 0.11), 0, VUELTA);
        l.g.fill();
      }
    };
    return {
      medir() {
        l = preparar(lienzo);
        burbujas = Array.from({ length: Math.round(l.w * l.h / 9000) }, () => nueva({}, azar(0, l.h)));
      },
      pintar(dt, real = 0) {
        t += dt;
        const { g, w, h } = l;
        g.clearRect(0, 0, w, h);
        if (raton) jugar(real);
        burbujas = burbujas.filter((b) => !b.extra || b.y > -40);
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

  const enTexto = (textos, x, y, m = 8) => textos.some(([tx, ty, w, h]) => x > tx - m && x < tx + w + m && y > ty - m && y < ty + h + m);

  // Una pantalla vista muy de cerca: cada punto son tres barras, roja, verde y azul, que juntas dan blanco.
  // El cursor la enciende y deja un rastro; al pulsar sale un anillo de luz. Si nadie la toca, se ve el signo de reproducir
  const escenaPantalla = (zona, lienzo) => {
    const P = 12, NIVELES = 14;
    const raton = seguir(zona, lienzo);
    let l, nx, ny, luz, apagado, anillos = [], t = 0, reposo = 1;
    return {
      medir() {
        l = preparar(lienzo);
        nx = Math.ceil(l.w / P);
        ny = Math.ceil(l.h / P);
        luz = new Float32Array(nx * ny);
        const textos = medirTextos(zona, lienzo);
        apagado = Float32Array.from({ length: nx * ny }, (_, k) => enTexto(textos, (k % nx + 0.5) * P, (Math.floor(k / nx) + 0.5) * P) ? 0.35 : 1);
      },
      pintar(dt, real = 0) {
        t += real;
        const { g, w, h } = l;
        if (raton) {
          for (const p of raton.pulsados.splice(0)) anillos.push({ ...p, s: 0 });
          anillos = anillos.filter((a) => (a.s += real * 1.1) < 1);
          reposo += ((raton.dentro ? 0.25 : 1) - reposo) * Math.min(1, real * 3);
        }
        const [cx, cy, T] = w >= 900 ? [w * 0.435, h / 2, Math.min(78, h * 0.26)] : [w / 2, h - 72, 46];
        const rojas = [], verdes = [], azules = [];
        for (const grupo of [rojas, verdes, azules]) for (let n = 0; n <= NIVELES; n++) grupo.push(new Path2D());
        const olvido = Math.exp(-1.7 * real), ax = raton?.ax ?? 0, ay = raton?.ay ?? 0;
        const sx = (raton?.x ?? 0) - ax, sy = (raton?.y ?? 0) - ay, largo = sx * sx + sy * sy;
        for (let j = 0; j < ny; j++) {
          for (let i = 0; i < nx; i++) {
            const k = j * nx + i, x = (i + 0.5) * P, y = (j + 0.5) * P;
            luz[k] *= olvido;
            if (raton?.dentro) {
              // Distancia al tramo recorrido desde la última vez, para que el rastro no quede a trozos
              const s = largo ? Math.max(0, Math.min(1, ((x - ax) * sx + (y - ay) * sy) / largo)) : 1;
              const d = Math.hypot(x - ax - s * sx, y - ay - s * sy);
              if (d < 62) luz[k] = Math.max(luz[k], (1 - d / 62) ** 0.8);
            }
            let blanco = luz[k];
            for (const a of anillos) blanco += Math.max(0, 1 - Math.abs(Math.hypot(x - a.x, y - a.y) - a.s * 360) / 26) * (1 - a.s);
            const ux = (x - cx) / T, uy = (y - cy) / T;
            if (ux > -0.7 && Math.abs(uy) < (1 - ux) * 0.56) blanco += reposo * (0.85 + 0.15 * Math.sin(t * 1.6 - ux * 2.5));
            const o1 = Math.sin(x * 0.011 + t * 0.5) + Math.sin(y * 0.021 - t * 0.37), o2 = Math.sin(x * 0.007 - y * 0.013 + t * 0.29);
            const f = apagado[k];
            const r = f * Math.min(1, 0.34 + 0.11 * o1 + blanco), v = f * Math.min(1, 0.1 + 0.07 * o2 + blanco), b = f * Math.min(1, 0.26 + 0.13 * o2 - 0.05 * o1 + blanco);
            rojas[Math.round(Math.max(0, r) * NIVELES)].rect(i * P + 1, j * P + 1, 2.6, P - 3);
            verdes[Math.round(Math.max(0, v) * NIVELES)].rect(i * P + 4.6, j * P + 1, 2.6, P - 3);
            azules[Math.round(Math.max(0, b) * NIVELES)].rect(i * P + 8.2, j * P + 1, 2.6, P - 3);
          }
        }
        if (raton) [raton.ax, raton.ay] = [raton.x, raton.y];
        g.clearRect(0, 0, w, h);
        for (const [grupo, color] of [[rojas, '255,86,92'], [verdes, '110,255,150'], [azules, '110,140,255']]) {
          for (let n = 1; n <= NIVELES; n++) { g.fillStyle = `rgba(${color},${(n / NIVELES).toFixed(2)})`; g.fill(grupo[n]); }
        }
      },
    };
  };

  // Letras sueltas que, cerca del cursor, vuelven a su sitio y se pueden leer: es un artículo entero, colocado alrededor
  // del título. Al pulsar salen despedidas y vuelven con el trozo siguiente. Si nadie toca nada, pasa solo
  const escenaLetras = (zona, lienzo) => {
    const raton = seguir(zona, lienzo);
    const LETRA = '600 19px Literata, Georgia, serif', TITULO = '600 17px Unbounded, sans-serif';
    const palabras = (lienzo.dataset.texto || '# BeyondTheCMB').split('\n').flatMap((linea) => {
      const titulo = linea.startsWith('# ');
      return linea.replace(/^# /, '').split(' ').map((p, k) => ({ p, titulo, salto: k === 0 }));
    });
    let l, paginas = [], pagina = 0, letras = [], t = azar(0, 20), desde = 0, cambio = null, velo = 1;
    // Reparte las palabras en páginas: en cada renglón, los huecos que dejan el título y la presentación
    const repartir = () => {
      const { g, w, h } = l;
      const textos = medirTextos(zona, lienzo);
      const margen = w >= 900 ? 24 : 14, huecos = [];
      for (let y = 26; y < h - 10; y += 30) {
        let libres = [[margen, w - margen]];
        for (const [tx, ty, tw, th] of textos) {
          if (y < ty - 16 || y > ty + th + 16) continue;
          libres = libres.flatMap(([a, b]) => [[a, Math.min(b, tx - 24)], [Math.max(a, tx + tw + 24), b]].filter(([c, d]) => d - c > 110));
        }
        huecos.push(...libres.map(([a, b]) => [a, b, y]));
      }
      const medidas = {};
      const ancho = (c, titulo) => {
        g.font = titulo ? TITULO : LETRA;
        return medidas[c + titulo] ??= g.measureText(c).width;
      };
      paginas = [[]];
      if (!huecos.length) return;
      let n = 0, x = huecos[0][0], vacio = true;
      const renglon = () => {
        if (++n === huecos.length) { n = 0; paginas.push([]); }
        x = huecos[n][0];
        vacio = true;
      };
      for (const { p, titulo, salto } of palabras) {
        if (salto && !vacio) {
          const y = huecos[n][2];
          do renglon(); while (n && huecos[n][2] === y);     // los párrafos empiezan en un renglón nuevo
        }
        const total = [...p].reduce((s, c) => s + ancho(c, titulo), 0);
        if (!vacio && x + total > huecos[n][1]) renglon();
        for (const c of p) {
          const a = ancho(c, titulo);
          paginas.at(-1).push([c, x + a / 2, huecos[n][2], titulo]);
          x += a;
        }
        x += 5.5;
        vacio = false;
      }
    };
    const ponerPagina = () => {
      desde = t;
      letras = paginas[pagina].map(([c, x, y, titulo]) => ({ c, x, y, titulo, dx: azar(-30, 30), dy: azar(-22, 22), giro: azar(-2.6, 2.6), fase: azar(0, VUELTA), orden: 0, golpe: 0 }));
    };
    const medir = () => {
      const antes = paginas.length;
      l = preparar(lienzo);
      repartir();
      if (paginas.length !== antes) pagina = 0;
      ponerPagina();
    };
    if (document.fonts) Promise.all([document.fonts.load(LETRA), document.fonts.load(TITULO)]).then(() => { if (l) { medir(); pintar(0); } });
    const pintar = (dt, real = 0) => {
      t += real;
      const { g, w, h } = l;
      const ancha = w >= 900;
      const [fx, fy] = raton?.dentro ? [raton.x, raton.y]
        : ancha ? [w * (0.42 + 0.05 * Math.sin(t * 0.31)), h * (0.5 + 0.22 * Math.sin(t * 0.47))] : [w * (0.5 + 0.12 * Math.sin(t * 0.31)), h - 74];
      const golpes = raton ? raton.pulsados.splice(0) : [];
      if (raton && cambio === null && (golpes.length || (!raton.dentro && t - desde > 16))) cambio = t + (golpes.length ? 0.35 : 0);
      if (cambio !== null && t > cambio) {
        velo = Math.max(0, velo - real * 4);
        if (!velo) { pagina = (pagina + 1) % paginas.length; ponerPagina(); cambio = null; }
      } else velo = Math.min(1, velo + real * 2.5);
      g.clearRect(0, 0, w, h);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#FFF3E4';
      // La zona ordenada es ancha y baja, para que quepan frases enteras
      const [rx, ry] = ancha ? [raton?.dentro ? 470 : 260, 115] : [210, 85];
      let fuente = null;
      for (const q of letras) {
        for (const p of golpes) {
          const d = Math.hypot(q.x - p.x, q.y - p.y);
          if (d < 300) { q.golpe = 1 - d / 300; q.gx = (q.x - p.x) / (d + 20); q.gy = (q.y - p.y) / (d + 20); }
        }
        const cerca = Math.max(0, Math.min(1, 2.2 * (1 - Math.hypot((q.x - fx) / rx, (q.y - fy) / ry))));
        const meta = cerca * cerca * (3 - 2 * cerca);
        q.orden += (meta - q.orden) * Math.min(1, real * (meta > q.orden ? 7 : 1.5));   // se ordenan deprisa y se desordenan despacio
        q.golpe *= Math.exp(-2 * real);
        const s = 1 - q.orden * (1 - q.golpe), e = q.golpe * 120;
        const a = s * (q.giro + 0.25 * Math.sin(t * 0.5 + q.fase)), cos = Math.cos(a) * ESCALA, sen = Math.sin(a) * ESCALA;
        if (fuente !== q.titulo) { fuente = q.titulo; g.font = fuente ? TITULO : LETRA; }
        g.globalAlpha = (0.24 + 0.76 * q.orden) * velo;
        g.setTransform(cos, sen, -sen, cos, (q.x + s * (q.dx + 7 * Math.sin(t * 0.4 + q.fase)) + e * (q.gx || 0)) * ESCALA, (q.y + s * (q.dy + 7 * Math.cos(t * 0.33 + q.fase)) + e * (q.gy || 0)) * ESCALA);
        g.fillText(q.c, 0, 0);
      }
      g.globalAlpha = 1;
      g.setTransform(ESCALA, 0, 0, ESCALA, 0, 0);
    };
    return { medir, pintar };
  };

  const crear = { cuantica: escenaOndas, galaxia: escenaGalaxia, cafe: escenaCafe, pantalla: escenaPantalla, letras: escenaLetras };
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
      e.pintar(dt * e.ritmo, dt);
    }
  };
  requestAnimationFrame(paso);
})();
