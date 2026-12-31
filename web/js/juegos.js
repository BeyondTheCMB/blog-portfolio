/* Los juegos de las cabeceras de listado (partes/juego.php): las dos rendijas en Cuántica, el agua que hierve en
   Ciencia cotidiana, la luz del pasado en Cosmos y el círculo de plasma en Vídeos y Artículos */
(() => {
  const juego = document.querySelector('.juego');
  if (!juego) return;
  const lienzo = juego.querySelector('canvas');
  const salida = juego.querySelector('output');
  const g = lienzo.getContext('2d');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const VUELTA = Math.PI * 2;
  const azar = (a, b) => a + Math.random() * (b - a);
  let w = 0, h = 0;

  const medir = () => {
    const e = Math.min(2, window.devicePixelRatio || 1);
    w = lienzo.offsetWidth;
    h = lienzo.offsetHeight;
    lienzo.width = w * e;
    lienzo.height = h * e;
    g.setTransform(e, 0, 0, e, 0, 0);
  };
  const bola = (x, y, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, VUELTA); g.fill(); };
  const decir = (fuerte, texto) => {
    const b = document.createElement('b');
    b.textContent = fuerte;
    salida.replaceChildren(b, ` ${texto}`);
  };

  /* Una barra con paradas. También se puede pulsar o arrastrar sobre el dibujo si «alPulsar» dice qué parada toca */
  const paradas = (alCambiar, alPulsar) => {
    const barra = juego.querySelector('input');
    const cambiar = () => alCambiar(Number(barra.value), barra);
    barra.addEventListener('input', cambiar);
    if (alPulsar) {
      const ir = (e) => { barra.value = alPulsar(e.clientX - lienzo.getBoundingClientRect().left); cambiar(); };
      lienzo.style.cursor = 'pointer';
      lienzo.addEventListener('pointerdown', ir);
      lienzo.addEventListener('pointermove', (e) => { if (e.buttons) ir(e); });
    }
    cambiar();
  };

  /* Doble rendija. Cada electrón deja un punto en la pantalla. Sin mirar, los puntos siguen el patrón de interferencia;
     si se sabe por qué rendija pasa cada uno, queda la misma mancha ancha, pero sin franjas */
  const rendijas = () => {
    const boton = juego.querySelector('button');
    const MAXIMO = 2600;
    let mirar = false, puntos = [], vuelos = [], t = 0, pendientes = 0;
    const barrera = () => w * 0.3, pantalla = () => w * 0.64;
    const rendija = (k) => h * (k ? 0.6 : 0.4);
    const sortear = () => {
      for (;;) {
        const y = Math.random();
        const u = (y - 0.5) * 5.2;                       // de −2,6 a 2,6
        const mancha = Math.exp(-u * u / 2.2);
        if (Math.random() < mancha * (mirar ? 0.5 : Math.cos(u * 3.6) ** 2)) return { x: Math.random(), y };
      }
    };
    const explicar = () => {
      boton.textContent = mirar ? 'Dejar de mirar' : 'Mirar por dónde pasan';
      boton.setAttribute('aria-pressed', mirar);
      if (mirar) decir('Estás mirando.', 'Sabes por qué rendija pasa cada electrón, y las franjas desaparecen.');
      else decir('Nadie mira.', 'Cada electrón pasa como una onda por las dos rendijas, y salen franjas.');
    };
    const empezar = () => {
      vuelos = [];
      puntos = Array.from({ length: quieto.matches ? 1500 : 60 }, sortear);
    };
    boton.addEventListener('click', () => { mirar = !mirar; explicar(); empezar(); pintar(0); });
    explicar();
    empezar();
    const pintar = (dt) => {
      t += dt;
      pendientes += dt * 150;
      for (; pendientes > 1; pendientes--) {
        puntos.push(sortear());
        if (puntos.length > MAXIMO) puntos.shift();
      }
      const b = barrera(), p = pantalla();
      g.clearRect(0, 0, w, h);
      // Cañón de electrones
      g.fillStyle = '#fff';
      g.fillRect(0, h / 2 - 11, 26, 22);
      g.fillRect(26, h / 2 - 5, 9, 10);
      g.save();
      g.beginPath();
      g.rect(36, 0, p - 36, h);
      g.clip();
      if (!mirar) {
        // Ondas: una llega a la barrera y de cada rendija sale otra
        g.lineWidth = 2;
        const L = 22;
        for (let r = (t * 40) % L; r < b - 36; r += L) {
          g.strokeStyle = 'rgba(213,200,255,.6)';
          g.beginPath();
          g.arc(36, h / 2, r, -0.75, 0.75);
          g.stroke();
        }
        g.beginPath();
        g.rect(b, 0, p - b, h);
        g.clip();
        for (const k of [0, 1]) {
          for (let r = (t * 40) % L; r < w * 0.55; r += L) {
            g.strokeStyle = `rgba(213,200,255,${(0.75 * (1 - r / (w * 0.55))).toFixed(2)})`;
            g.beginPath();
            g.arc(b, rendija(k), r, -1.35, 1.35);
            g.stroke();
          }
        }
      } else {
        if (!quieto.matches && Math.random() < dt * 14) vuelos.push({ k: Math.random() < 0.5 ? 0 : 1, y: sortear().y * h, s: 0 });
        vuelos = vuelos.filter((v) => (v.s += dt * 1.5) < 1);
        for (const v of vuelos) {
          const corte = (b - 36) / (p - 36);
          const [x, y] = v.s < corte
            ? [36 + v.s * (p - 36), h / 2 + (rendija(v.k) - h / 2) * v.s / corte]
            : [36 + v.s * (p - 36), rendija(v.k) + (v.y - rendija(v.k)) * (v.s - corte) / (1 - corte)];
          bola(x, y, 4, '#fff');
        }
      }
      g.restore();
      // Barrera con las dos rendijas
      g.fillStyle = '#fff';
      const a = h * 0.035;
      for (const [y0, y1] of [[0, rendija(0) - a], [rendija(0) + a, rendija(1) - a], [rendija(1) + a, h]]) g.fillRect(b - 3, y0, 6, y1 - y0);
      if (mirar) {
        // Un ojo delante de cada rendija
        for (const k of [0, 1]) {
          const x = b + 24, y = rendija(k) + (k ? 28 : -28);
          g.fillStyle = '#fff';
          g.beginPath();
          g.moveTo(x - 15, y);
          g.quadraticCurveTo(x, y - 17, x + 15, y);
          g.quadraticCurveTo(x, y + 17, x - 15, y);
          g.fill();
          bola(x, y, 5, '#2C1385');
        }
      }
      // Pantalla
      g.fillStyle = 'rgba(5,5,7,.6)';
      g.fillRect(p, 0, w - p, h);
      g.fillStyle = 'rgba(226,217,255,.85)';
      for (const q of puntos) g.fillRect(p + 3 + q.x * (w - p - 6), 2 + q.y * (h - 4), 2, 2);
    };
    return pintar;
  };

  /* Agua que hierve antes cuanto más se sube. La presión sale de la atmósfera estándar y la temperatura, de la ecuación de Antoine */
  const hervir = () => {
    const SITIOS = [['En el mar Muerto', -430], ['Al nivel del mar', 0], ['En Madrid', 650], ['En Ciudad de México', 2240], ['En la cima del Teide', 3715],
      ['En el campo base del Everest', 5364], ['En la cima del Aconcagua', 6961], ['En la cima del Everest', 8849]];
    const grados = (m) => 1730.63 / (8.07131 - Math.log10(760 * (1 - 2.25577e-5 * m) ** 5.25588)) - 233.426;
    const n = SITIOS.length;
    const x = (i) => 34 + i * (w - 68) / (n - 1);
    const y = (i) => {
      const a = Math.floor(Math.min(i, n - 2)), m = SITIOS[a][1] + (SITIOS[a + 1][1] - SITIOS[a][1]) * (i - a);
      return h - 26 - (m + 430) / 9279 * (h - 100);
    };
    let sitio = 1, donde = 1, burbujas = [];
    paradas((i, barra) => {
      sitio = i;
      const [lugar, m] = SITIOS[i];
      const texto = `${m.toLocaleString('es-ES', { useGrouping: 'always' })} m`;
      decir(`${Math.round(grados(m))} °C`, `${lugar} (${texto}). ${i < 2 ? 'Cuanto más aire tienes encima, más cuesta que hierva.' : 'Con menos aire encima, el agua hierve antes.'}`);
      barra.setAttribute('aria-valuetext', `${lugar}, ${texto}: ${Math.round(grados(m))} grados`);
      if (quieto.matches) { donde = i; if (w) pintar(0); }
    }, (px) => Math.round((px - 34) / (w - 68) * (n - 1)));
    function pintar(dt) {
      donde += (sitio - donde) * Math.min(1, dt * 7);
      g.clearRect(0, 0, w, h);
      // La montaña, con algo de relieve entre parada y parada
      const falda = g.createLinearGradient(0, 0, 0, h);
      falda.addColorStop(0, '#E8F0FF');
      falda.addColorStop(0.32, '#8FB0F5');
      falda.addColorStop(1, '#11306F');
      g.fillStyle = falda;
      g.beginPath();
      g.moveTo(0, h);
      g.lineTo(0, y(0));
      for (let i = 0; i <= (n - 1) * 6; i++) g.lineTo(x(i / 6), y(i / 6) + (i % 6 && i > 12 ? [0, 5, -4, 6, -3, 4][i % 6] : 0));
      g.lineTo(w, y(n - 1) + 34);
      g.lineTo(w, h);
      g.fill();
      for (let i = 0; i < n; i++) bola(x(i), y(i), i === sitio ? 6 : 4, i === sitio ? '#FF8A2B' : '#fff');
      // La olla
      const ox = x(donde), oy = y(donde) - 10;
      if (dt && Math.random() < dt * 16) burbujas.push({ x: azar(-15, 15), y: 0, r: azar(1.5, 4.5), v: azar(22, 40) });
      if (quieto.matches) burbujas = [[-9, -8, 3], [2, -18, 4], [10, -10, 2]].map(([bx, by, r]) => ({ x: bx, y: by, r, v: 0 }));
      burbujas = burbujas.filter((b) => (b.y -= b.v * dt) > -36);
      for (const b of burbujas) {
        g.strokeStyle = `rgba(255,255,255,${(1 + b.y / 36).toFixed(2)})`;
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(ox + b.x, oy - 28 + b.y, b.r, 0, VUELTA);
        g.stroke();
      }
      g.fillStyle = '#fff';
      g.fillRect(ox - 31, oy - 21, 62, 5);
      g.beginPath();
      g.roundRect(ox - 22, oy - 27, 44, 27, [2, 2, 7, 7]);
      g.fill();
      g.fillStyle = '#3557D2';
      g.fillRect(ox - 19, oy - 27, 38, 5);
    }
    return pintar;
  };

  /* Un ocular que enseña cosas cada vez más lejanas y dice cuándo salió la luz que nos llega */
  const pasado = () => {
    const COSAS = [
      ['La Luna: hace 1,3 segundos.', 'Menos de lo que tardas en leer esta frase.'],
      ['El Sol: hace 8 minutos.', 'Lo justo para hacerte un café.'],
      ['Próxima Centauri: hace 4,2 años.', 'Y es la estrella más cercana después del Sol.'],
      ['Las Pléyades: hace unos 440 años.', 'Galileo todavía no había mirado por un telescopio.'],
      ['El centro de la Vía Láctea: hace unos 26.000 años.', 'Aquí pintábamos en las cuevas.'],
      ['Andrómeda: hace 2,5 millones de años.', 'Nuestra especie aún no existía.'],
      ['El CMB: hace 13.800 millones de años.', 'Es la luz más antigua que podemos ver.'],
    ];
    const cmb = new Image();
    cmb.src = '/img/cmb.webp';
    cmb.onload = () => { if (w) pintar(0); };
    const semilla = Array.from({ length: 700 }, () => [Math.random(), Math.random(), Math.random(), (Math.random() + Math.random() + Math.random()) / 1.5 - 1]);
    const brillo = (x, y, r, colores) => {
      const l = g.createRadialGradient(x, y, 0, x, y, r);
      colores.forEach(([p, c]) => l.addColorStop(p, c));
      g.fillStyle = l;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    };
    // Cada dibujo va centrado en 0,0 dentro de un círculo de radio R
    const DIBUJOS = [
      (R) => {
        bola(0, 0, R * 0.62, '#D9D6D0');
        for (const [x, y, r] of [[-0.2, -0.22, 0.17], [0.12, -0.26, 0.12], [0.25, -0.05, 0.13], [-0.3, 0.08, 0.16], [0.02, 0.05, 0.07], [0.33, 0.2, 0.06]]) bola(x * R, y * R, r * R, '#AFABA6');
        bola(-0.06 * R, 0.42 * R, 0.05 * R, '#F3F1EC');
      },
      (R) => { brillo(0, 0, R, [[0, '#FFF7D6'], [0.42, '#FFE08A'], [0.5, 'rgba(255,170,50,.7)'], [1, 'rgba(255,120,20,0)']]); bola(0, 0, R * 0.45, '#FFF3C4'); },
      (R) => { brillo(0, 0, R * 0.55, [[0, '#FFD2B0'], [0.12, '#FF6A3C'], [0.3, 'rgba(255,80,40,.35)'], [1, 'rgba(255,60,30,0)']]); },
      (R) => { for (const [x, y, r] of [[-0.02, 0.02, 1], [-0.44, 0.08, 0.8], [-0.47, -0.04, 0.5], [0.3, -0.12, 0.75], [0.22, 0.2, 0.75], [0.42, 0.1, 0.7], [0.36, -0.24, 0.6], [0.5, -0.04, 0.45], [0.16, -0.28, 0.4]]) {
        brillo(x * R, y * R, r * R * 0.24, [[0, '#fff'], [0.16, '#CFE0FF'], [0.35, 'rgba(110,150,255,.4)'], [1, 'rgba(90,130,255,0)']]); } },
      (R) => {
        g.rotate(-0.5);
        brillo(0, 0, R * 0.8, [[0, 'rgba(255,235,190,1)'], [0.25, 'rgba(255,180,100,.6)'], [1, 'rgba(200,90,60,0)']]);
        for (const [a, b, c, d] of semilla) bola((a * 2 - 1) * R, d * R * 0.4, 0.5 + b * 1.1, c < 0.3 ? 'rgba(255,190,140,.8)' : 'rgba(255,245,225,.75)');
      },
      (R) => {
        g.rotate(-0.6);
        g.scale(1, 0.32);
        brillo(0, 0, R * 0.9, [[0, '#FFF1CF'], [0.14, 'rgba(255,215,160,.8)'], [0.5, 'rgba(150,160,240,.35)'], [1, 'rgba(100,120,255,0)']]);
        semilla.forEach(([a, b, , d], i) => {
          const s = 0.12 + 0.78 * a, f = (i % 2) * Math.PI + 5 * s + d * 0.6;
          bola(Math.cos(f) * s * R, Math.sin(f) * s * R, 0.6 + b, 'rgba(205,220,255,.7)');
        });
      },
      (R) => { if (cmb.naturalWidth) { const e = 2.1 * R / cmb.naturalHeight; g.drawImage(cmb, -cmb.naturalWidth * e / 2, -1.05 * R, cmb.naturalWidth * e, 2.1 * R); } },
    ];
    let cual = 0, donde = 0;
    paradas((i, barra) => {
      cual = i;
      decir(...COSAS[i]);
      barra.setAttribute('aria-valuetext', COSAS[i].join(' '));
      if (quieto.matches) { donde = i; if (w) pintar(0); }
    });
    function pintar(dt) {
      donde += (cual - donde) * Math.min(1, dt * 6);
      if (Math.abs(cual - donde) < 0.004) donde = cual;
      const R = Math.min(h, w) / 2 - 4;
      g.clearRect(0, 0, w, h);
      g.save();
      g.translate(w / 2, h / 2);
      bola(0, 0, R, '#050507');
      g.clip();
      semilla.slice(0, 60).forEach(([a, b, c]) => bola((a * 2 - 1) * R, (b * 2 - 1) * R, 0.4 + c * 0.8, 'rgba(255,255,255,.5)'));
      // Al alejarse, lo cercano crece y se va mientras aparece lo siguiente
      for (const i of new Set([Math.floor(donde), Math.ceil(donde)])) {
        const lejos = i - donde;
        g.save();
        g.globalAlpha = 1 - Math.abs(lejos);
        g.scale(2 ** -lejos, 2 ** -lejos);
        DIBUJOS[i](R);
        g.restore();
      }
      g.restore();
      g.strokeStyle = '#fff';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(w / 2, h / 2, R, 0, VUELTA);
      g.stroke();
    }
    return pintar;
  };

  const plasma = () => {
    const p = window.crearPlasma(lienzo);
    let textos = [], antes = 0;
    return (dt) => {
      if (antes !== w) {
        antes = w;
        p.sembrar(w, h);
        const base = lienzo.getBoundingClientRect(), r = juego.querySelector('h2').getBoundingClientRect();
        textos = [[r.left - base.left, r.top - base.top, r.width, r.height]];
      }
      p.pintar(dt, textos);
    };
  };

  medir();
  const pintar = { rendijas, hervir, pasado, plasma }[juego.dataset.juego]();
  let visible = true, anterior = 0;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(juego);
  new ResizeObserver(() => { medir(); pintar(0); }).observe(lienzo);
  const paso = (t) => {
    requestAnimationFrame(paso);
    const dt = Math.min(0.05, (t - anterior) / 1000);
    anterior = t;
    if (visible && !quieto.matches) pintar(dt);
  };
  requestAnimationFrame(paso);
})();
