/* Círculo de plasma de la cabecera: sigue al puntero y vuelve a su sitio al parar.
   Dentro se mueven protones (rojos), electrones (azules) y fotones (ámbar).
   Cada fotón viaja en línea recta hasta un electrón, choca con él y sale en otra dirección. */
(() => {
  const cabecera = document.querySelector('.cabecera');
  if (!cabecera) return;
  const lente = cabecera.querySelector('.lente');
  const hueco = cabecera.querySelector('.portada .hueco');
  const lienzo = lente.querySelector('canvas');
  const g = lienzo.getContext('2d');
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');

  const VUELTA = Math.PI * 2;
  const ESPERA = 2500;          // milisegundos quieto antes de volver a su sitio
  const VELOCIDAD_LUZ = 150;    // píxeles por segundo
  const LARGO_ESTELA = 85;      // píxeles de camino que deja ver cada fotón
  const DESTELLO = 0.35;        // segundos que brilla un electrón tras un choque

  let ancho = 0, alto = 0, radio = 100, escala = 1;
  let x = null, y = 0;              // centro actual del círculo
  let destinoX = 0, destinoY = 0;   // hacia dónde va
  let reposoX = 0, reposoY = 0;     // su sitio cuando nadie lo mueve
  let ultimoToque = -1e9, anterior = 0, visible = true;
  let protones = [], electrones = [], fotones = [], textos = [];

  const azar = (a, b) => a + Math.random() * (b - a);

  const dentro = (px, py) => px > 0 && py > 0 && px < ancho && py < alto;

  const crear = (velocidad) => ({
    x: azar(0, ancho), y: azar(0, alto), angulo: azar(0, VUELTA), v: velocidad,
    destello: 0, reservado: false,
  });

  // Punto en el que el fotón alcanzará al electrón, que también se mueve en línea recta
  const encuentro = (f, e) => {
    const dx = e.x - f.x, dy = e.y - f.y;
    const vx = Math.cos(e.angulo) * e.v, vy = Math.sin(e.angulo) * e.v;
    const a = VELOCIDAD_LUZ ** 2 - e.v ** 2;
    const b = dx * vx + dy * vy;
    const t = (b + Math.sqrt(b * b + a * (dx * dx + dy * dy))) / a;
    return { e, t, x: e.x + vx * t, y: e.y + vy * t };
  };

  // Elige el siguiente electrón: cercano, libre y, si se puede, con un cambio de dirección visible
  const apuntar = (f) => {
    const buenos = [];
    let reserva = null;
    for (const e of electrones) {
      if (e.reservado || e === f.ultimo) continue;
      const c = encuentro(f, e);
      if (!dentro(c.x, c.y)) continue;
      const d = c.t * VELOCIDAD_LUZ;
      const cambio = Math.atan2(c.y - f.y, c.x - f.x) - f.angulo;
      const giro = Math.abs(Math.atan2(Math.sin(cambio), Math.cos(cambio)));
      if (d > 22 && d < 72 && giro > 0.6 && giro < 2.7) buenos.push(c);
      if (d > 12 && (!reserva || c.t < reserva.t)) reserva = c;
    }
    const c = buenos.length ? buenos[Math.floor(azar(0, buenos.length))] : reserva;
    f.objetivo = c ? c.e : null;
    if (!c) return;
    c.e.reservado = true;
    f.angulo = Math.atan2(c.y - f.y, c.x - f.x);
    f.resto = c.t;
  };

  const chocar = (f) => {
    const e = f.objetivo;
    f.x = e.x;
    f.y = e.y;
    f.ultimo = e;
    f.estela.push({ x: e.x, y: e.y });
    if (f.estela.length > 4) f.estela.shift();
    e.reservado = false;
    e.destello = DESTELLO;
    e.angulo = f.angulo + azar(-1, 1);   // el electrón sale empujado por el fotón
    e.v = azar(12, 34);
    apuntar(f);
  };

  const avanzar = (dt) => {
    for (const p of protones) {
      p.angulo += azar(-2, 2) * dt;
      p.x = (p.x + Math.cos(p.angulo) * p.v * dt + ancho) % ancho;
      p.y = (p.y + Math.sin(p.angulo) * p.v * dt + alto) % alto;
    }
    for (const e of electrones) {
      e.x += Math.cos(e.angulo) * e.v * dt;
      e.y += Math.sin(e.angulo) * e.v * dt;
      e.destello = Math.max(0, e.destello - dt);
      // Al llegar al borde da la vuelta, para no saltar de un lado a otro
      if (!e.reservado && !dentro(e.x, e.y)) e.angulo = Math.atan2(alto / 2 - e.y, ancho / 2 - e.x);
    }
    for (const f of fotones) {
      if (!f.objetivo) { apuntar(f); continue; }
      f.x += Math.cos(f.angulo) * VELOCIDAD_LUZ * dt;
      f.y += Math.sin(f.angulo) * VELOCIDAD_LUZ * dt;
      f.resto -= dt;
      if (f.resto <= 0) chocar(f);
    }
  };

  const medirTextos = () => {
    const base = lente.getBoundingClientRect();
    textos = [...lente.querySelectorAll('.titular, .hueco span, .entrada p')].map((e) => {
      const r = e.getBoundingClientRect();
      return [r.left - base.left, r.top - base.top, r.width, r.height];
    });
  };

  const sembrar = () => {
    escala = Math.min(2, window.devicePixelRatio || 1);
    lienzo.width = ancho * escala;
    lienzo.height = alto * escala;
    g.setTransform(escala, 0, 0, escala, 0, 0);
    const n = Math.round(ancho * alto / 3100);
    protones = Array.from({ length: n }, () => crear(azar(3, 8)));
    electrones = Array.from({ length: n }, () => crear(azar(8, 20)));
    fotones = Array.from({ length: Math.round(n * 0.48) }, () => ({
      ...crear(VELOCIDAD_LUZ), estela: [], ultimo: null, objetivo: null, resto: 0,
    }));
    for (let k = 0; k < 90; k++) avanzar(1 / 30);   // para empezar con las estelas ya hechas
  };

  const bola = (px, py, r, color) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(px, py, r, 0, VUELTA);
    g.fill();
  };

  const pintar = (dt) => {
    if (dt) avanzar(dt);
    g.clearRect(0, 0, ancho, alto);
    const cerca = (o, margen) => Math.hypot(o.x - x, o.y - y) < radio + margen;

    for (const f of fotones) {
      if (!cerca(f, 200)) continue;
      // La estela recorre hacia atrás el camino del fotón y se apaga poco a poco
      let desde = f, recorrido = 0;
      for (let k = f.estela.length - 1; k >= 0 && recorrido < LARGO_ESTELA; k--) {
        const hasta = f.estela[k];
        const largo = Math.hypot(hasta.x - desde.x, hasta.y - desde.y);
        const ux = (hasta.x - desde.x) / largo, uy = (hasta.y - desde.y) / largo;
        const tramo = Math.min(largo, LARGO_ESTELA - recorrido);
        for (let d = 0; d < tramo; d += 6) {
          const fin = Math.min(tramo, d + 6);
          const fuerza = 1 - (recorrido + d) / LARGO_ESTELA;
          g.strokeStyle = `rgba(240,150,0,${(0.85 * fuerza ** 1.4).toFixed(2)})`;
          g.lineWidth = 0.8 + 1.8 * fuerza;
          g.beginPath();
          g.moveTo(desde.x + ux * d, desde.y + uy * d);
          g.lineTo(desde.x + ux * fin, desde.y + uy * fin);
          g.stroke();
        }
        recorrido += largo;
        desde = hasta;
      }
      bola(f.x, f.y, 2.6, '#F59A00');
    }
    for (const p of protones) if (cerca(p, 10)) bola(p.x, p.y, 5.5, '#FF5A3C');
    for (const e of electrones) {
      if (!cerca(e, 20)) continue;
      const brillo = e.destello / DESTELLO;
      if (brillo) bola(e.x, e.y, 4 + 8 * (1 - brillo), `rgba(245,154,0,${(0.5 * brillo).toFixed(2)})`);
      bola(e.x, e.y, 3.6, '#3B5BFF');
    }

    // Borra con suavidad las partículas detrás de los textos: se dibuja fuera
    // del lienzo y solo cae dentro la sombra difuminada
    const fuera = 9000;
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.shadowColor = 'rgba(0,0,0,0.9)';
    g.shadowBlur = 26 * escala;
    g.shadowOffsetX = fuera * escala;
    for (const [tx, ty, w, h] of textos) g.fillRect(tx - fuera - 6, ty - 4, w + 12, h + 8);
    g.restore();
  };

  const colocar = () => {
    lente.style.clipPath = `circle(${radio.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
  };

  const medir = () => {
    const cambia = ancho !== cabecera.offsetWidth || alto !== cabecera.offsetHeight;
    ancho = cabecera.offsetWidth;
    alto = cabecera.offsetHeight;
    radio = hueco.offsetWidth / 2;
    reposoX = hueco.offsetLeft + radio;
    reposoY = hueco.offsetTop + hueco.offsetHeight / 2;
    if (x === null || sinMovimiento.matches) { x = destinoX = reposoX; y = destinoY = reposoY; }
    medirTextos();
    if (cambia) sembrar();
    colocar();
    pintar(0);
  };

  const seguir = (e) => {
    const r = cabecera.getBoundingClientRect();
    destinoX = e.clientX - r.left;
    destinoY = e.clientY - r.top;
    ultimoToque = performance.now();
    if (sinMovimiento.matches) { x = destinoX; y = destinoY; colocar(); pintar(0); }
  };

  const paso = (t) => {
    requestAnimationFrame(paso);
    if (!visible || sinMovimiento.matches) return;
    if (t - ultimoToque > ESPERA) {
      destinoX = reposoX + radio * 0.03 * Math.cos(t / 2300);
      destinoY = reposoY + radio * 0.03 * Math.sin(t / 1700);
    }
    x += (destinoX - x) * 0.08;
    y += (destinoY - y) * 0.08;
    colocar();
    pintar(Math.min(0.05, (t - anterior) / 1000));
    anterior = t;
  };

  cabecera.addEventListener('pointermove', seguir);
  cabecera.addEventListener('pointerdown', seguir);
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(cabecera);
  new ResizeObserver(medir).observe(cabecera);
  document.fonts?.ready.then(medir);
  medir();
  requestAnimationFrame(paso);
})();
