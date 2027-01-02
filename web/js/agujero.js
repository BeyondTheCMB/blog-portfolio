/* Cabeceras con el agujero negro: la luz sale del cursor y el agujero la desvía, o se la traga.
   Cada fotón sigue la ecuación de la luz en el espacio curvado de Schwarzschild, la misma con la que se hizo la imagen */
(() => {
  const agujero = document.querySelector('.agujero');
  if (!agujero) return;
  const cabecera = agujero.parentElement;
  const lienzo = cabecera.querySelector('canvas');
  const g = lienzo.getContext('2d');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');

  const VELOCIDAD = 330;     // píxeles por segundo, lejos del agujero
  const ESTELA = 30;         // puntos de camino que deja ver cada fotón
  const TOPE = 260;          // fotones a la vez
  const ESPERA = 2500;       // milisegundos sin tocar nada antes de que salga luz sola
  const COLORES = ['#FFB22E', '#FFD98A', '#FF8A2B'];

  let ancho = 0, alto = 0, cx = 0, cy = 0, rs = 20;   // rs: radio del horizonte, en píxeles
  let fotones = [], visible = true, anterior = 0, ultimo = -1e9, ultimaOla = -1e9, soltado = 0;

  const medir = () => {
    const base = cabecera.getBoundingClientRect(), a = agujero.getBoundingClientRect();
    const escala = Math.min(2, devicePixelRatio || 1);
    ancho = base.width;
    alto = base.height;
    cx = a.left - base.left + a.width / 2;
    cy = a.top - base.top + a.height / 2;
    rs = a.width * 0.0245;
    lienzo.width = ancho * escala;
    lienzo.height = alto * escala;
    g.setTransform(escala, 0, 0, escala, 0, 0);
  };

  const lanzar = (x, y, angulo) => {
    if (fotones.length >= TOPE || Math.hypot(x - cx, y - cy) < rs * 1.6) return;
    fotones.push({ x, y, vx: Math.cos(angulo), vy: Math.sin(angulo), edad: 0, fin: 0, camino: [], color: COLORES[Math.floor(Math.random() * 3)] });
  };

  // Una vuelta de cálculo en pasos cortos: cerca del agujero la trayectoria se curva mucho
  const mover = (f, dt) => {
    const pasos = Math.ceil(VELOCIDAD * dt / (rs * 0.12)), d = VELOCIDAD * dt / pasos;
    for (let k = 0; k < pasos; k++) {
      const x = f.x - cx, y = f.y - cy, r = Math.hypot(x, y);
      if (r < rs * 1.05) { f.fin = 1; return; }
      const h = x * f.vy - y * f.vx, a = -1.5 * rs * h * h / r ** 5;
      f.vx += a * x * d;
      f.vy += a * y * d;
      f.x += f.vx * d;
      f.y += f.vy * d;
    }
    if (f.x < -60 || f.y < -60 || f.x > ancho + 60 || f.y > alto + 60 || f.edad > 9) f.fin = 1;
  };

  const pintar = (dt) => {
    g.clearRect(0, 0, ancho, alto);
    g.lineCap = 'round';
    for (const f of fotones) {
      f.edad += dt;
      if (!f.fin) {
        mover(f, dt);
        f.camino.push([f.x, f.y]);
        if (f.camino.length > ESTELA) f.camino.shift();
      } else f.camino.splice(0, 2);     // ya no avanza: la estela se recoge
      const n = f.camino.length, entrada = Math.min(1, f.edad * 4);
      g.strokeStyle = g.fillStyle = f.color;
      for (let k = 1; k < n; k++) {
        g.globalAlpha = 0.85 * entrada * (k / n) ** 1.6;
        g.lineWidth = 0.6 + 1.6 * k / n;
        g.beginPath();
        g.moveTo(...f.camino[k - 1]);
        g.lineTo(...f.camino[k]);
        g.stroke();
      }
      if (!f.fin) {
        g.globalAlpha = entrada;
        g.beginPath();
        g.arc(f.x, f.y, 2.2, 0, 7);
        g.fill();
      }
    }
    g.globalAlpha = 1;
    fotones = fotones.filter((f) => !f.fin || f.camino.length > 1);
  };

  // Un frente de luz que baja hacia el agujero: los rayos entran en paralelo y salen cada uno por su lado
  const ola = () => {
    const y = Math.max(0, cy - rs * 11);
    for (let k = -8; k <= 6; k++) lanzar(cx + k * rs * 0.95, y, Math.PI / 2);
  };

  const sitio = (e) => {
    const r = cabecera.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  cabecera.addEventListener('pointermove', (e) => {
    if (quieto.matches || e.pointerType === 'touch') return;
    ultimo = performance.now();
    if (ultimo - soltado < 45) return;
    soltado = ultimo;
    const [x, y] = sitio(e);
    lanzar(x, y, Math.atan2(cy - y, cx - x) + (Math.random() - 0.5) * 1.1);
  });
  cabecera.addEventListener('pointerdown', (e) => {
    if (quieto.matches || e.target.closest('a')) return;
    ultimo = performance.now();
    const [x, y] = sitio(e);
    for (let k = 0; k < 56; k++) lanzar(x, y, k * Math.PI / 28);
  });

  const paso = (t) => {
    requestAnimationFrame(paso);
    const dt = Math.min(0.04, (t - anterior) / 1000);
    anterior = t;
    if (!visible || quieto.matches) return;
    if (t - ultimo > ESPERA && t - ultimaOla > 5200) { ultimaOla = t; ola(); }
    pintar(dt);
  };
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(cabecera);
  new ResizeObserver(medir).observe(cabecera);
  medir();
  requestAnimationFrame(paso);
})();
