/* Círculo de plasma de la cabecera: sigue al puntero y vuelve a su sitio al parar.
   Dentro se mueven protones (rojos), electrones (azules) y fotones (ámbar). */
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

  let ancho = 0, alto = 0, radio = 100, escala = 1;
  let x = null, y = 0;              // centro actual del círculo
  let destinoX = 0, destinoY = 0;   // hacia dónde va
  let reposoX = 0, reposoY = 0;     // su sitio cuando nadie lo mueve
  let ultimoToque = -1e9, anterior = 0, visible = true;
  let particulas = [], fotones = [], textos = [];

  const azar = (a, b) => a + Math.random() * (b - a);

  // El fotón cambia de dirección al chocar y recuerda sus últimos puntos para dibujar la estela
  const choque = (f, avance) => {
    f.estela.push([f.x, f.y]);
    if (f.estela.length > 5) f.estela.shift();
    f.angulo += azar(0.7, 2.6) * (Math.random() < 0.5 ? -1 : 1);
    f.x += Math.cos(f.angulo) * avance;
    f.y += Math.sin(f.angulo) * avance;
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
    const n = Math.round(ancho * alto / 2300);
    particulas = Array.from({ length: n }, (_, i) => {
      const proton = i % 2 === 1;
      return { x: azar(0, ancho), y: azar(0, alto), proton, angulo: azar(0, VUELTA), v: proton ? azar(3, 8) : azar(18, 42) };
    });
    fotones = Array.from({ length: Math.round(n / 3) }, () => {
      const f = { x: azar(0, ancho), y: azar(0, alto), angulo: azar(0, VUELTA), resto: azar(10, 70), estela: [] };
      for (let k = 0; k < 4; k++) choque(f, azar(25, 70));
      return f;
    });
  };

  const pintar = (dt) => {
    g.clearRect(0, 0, ancho, alto);
    const cerca = (o, margen) => Math.hypot(o.x - x, o.y - y) < radio + margen;

    g.lineWidth = 2;
    g.lineJoin = 'round';
    for (const f of fotones) {
      f.x += Math.cos(f.angulo) * VELOCIDAD_LUZ * dt;
      f.y += Math.sin(f.angulo) * VELOCIDAD_LUZ * dt;
      f.resto -= VELOCIDAD_LUZ * dt;
      if (f.resto < 0) { choque(f, 0); f.resto = azar(20, 80); }
      if (f.x < 0 || f.y < 0 || f.x > ancho || f.y > alto) { f.x = azar(0, ancho); f.y = azar(0, alto); f.estela = []; }
      if (!cerca(f, 200)) continue;
      const puntos = [...f.estela, [f.x, f.y]];
      for (let k = 1; k < puntos.length; k++) {
        g.strokeStyle = `rgba(240,150,0,${(0.75 * k / puntos.length).toFixed(2)})`;
        g.beginPath();
        g.moveTo(...puntos[k - 1]);
        g.lineTo(...puntos[k]);
        g.stroke();
      }
      g.fillStyle = '#F59A00';
      g.beginPath();
      g.arc(f.x, f.y, 2.6, 0, VUELTA);
      g.fill();
    }

    for (const p of particulas) {
      p.angulo += azar(-2, 2) * dt;
      p.x = (p.x + Math.cos(p.angulo) * p.v * dt + ancho) % ancho;
      p.y = (p.y + Math.sin(p.angulo) * p.v * dt + alto) % alto;
      if (!cerca(p, 10)) continue;
      g.fillStyle = p.proton ? '#FF5A3C' : '#3B5BFF';
      g.beginPath();
      g.arc(p.x, p.y, p.proton ? 5.5 : 3, 0, VUELTA);
      g.fill();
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
