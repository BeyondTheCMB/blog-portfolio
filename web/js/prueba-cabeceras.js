/* PRUEBA (temporal): cabeceras interactivas de los listados.
   1 · «asoma»: círculo de plasma alrededor del cursor en Vídeos y Artículos. Las otras tres están en escalas.js.
   3 · «objeto»: nubes de puntos que se giran arrastrando: un orbital, una taza, una galaxia y el mapa del CMB */
(() => {
  const VUELTA = Math.PI * 2;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const azar = (a, b) => a + Math.random() * (b - a);
  const normal = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(VUELTA * Math.random());
  const animar = (zona, pintar) => {
    let visible = true, anterior = 0;
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(zona);
    const paso = (t) => {
      requestAnimationFrame(paso);
      const dt = Math.min(0.05, (t - anterior) / 1000);
      anterior = t;
      if (visible && !quieto.matches) pintar(dt);
    };
    requestAnimationFrame(paso);
  };

  /* ---- 1 · Plasma alrededor del cursor ---- */
  const asoma = document.querySelector('.asoma');
  if (asoma) {
    const zona = asoma.parentElement;
    const plasma = window.crearPlasma(asoma.querySelector('canvas'));
    let w = 0, h = 0, x = 0, y = 0, dentro = false, meta = [0, 0], textos = [], t = 0, radio = 0;
    const pintar = (dt) => {
      t += dt;
      const [mx, my] = dentro ? meta : [w * (w < 900 ? 0.76 : 0.42) + 14 * Math.sin(t * 0.7), (w < 900 ? 70 : h / 2) + 10 * Math.sin(t * 0.9)];
      const R = (w < 900 ? 62 : 104) * (dentro ? 1.15 : 1), f = Math.min(1, dt * (dentro ? 12 : 3));
      x += (mx - x) * f;
      y += (my - y) * f;
      radio += (R - radio) * Math.min(1, dt * 5);
      asoma.style.clipPath = `circle(${radio.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
      plasma.pintar(dt, textos, { x, y, radio });
    };
    const medir = () => {
      const nuevo = w !== zona.offsetWidth || h !== zona.offsetHeight;
      w = zona.offsetWidth;
      h = zona.offsetHeight;
      const base = asoma.getBoundingClientRect();
      textos = [...asoma.querySelectorAll('h1, p')].map((e) => { const r = e.getBoundingClientRect(); return [r.left - base.left, r.top - base.top, r.width, r.height]; });
      if (nuevo) { plasma.sembrar(w, h); x = w * 0.42; y = h / 2; }
      if (quieto.matches) for (let k = 0; k < 20; k++) pintar(0.05);
    };
    new ResizeObserver(medir).observe(zona);
    document.fonts?.ready.then(medir);
    const mover = (e) => { const r = zona.getBoundingClientRect(); meta = [e.clientX - r.left, e.clientY - r.top]; dentro = true; };
    zona.addEventListener('pointermove', mover);
    zona.addEventListener('pointerdown', mover);
    for (const s of ['pointerleave', 'pointercancel']) zona.addEventListener(s, () => { dentro = false; });
    animar(zona, pintar);
  }

  /* ---- 3 · Objetos ----
     Cada punto es [x, y, z, color, tamaño, normal]. «y» crece hacia arriba y el objeto cabe en una esfera de radio 1.
     Si lleva normal, es de una superficie opaca: solo se ve cuando mira hacia aquí */
  const lienzo = document.querySelector('.objeto');
  if (!lienzo) return;
  const g = lienzo.getContext('2d');

  // Orbital 3d z² del hidrógeno: los puntos se sortean con |ψ|², y el color es el signo de ψ
  const orbital = () => {
    const p = [];
    while (p.length < 6500) {
      const r = Math.random() * 24, c = azar(-1, 1), a = azar(0, VUELTA);
      const angular = 3 * c * c - 1, densidad = r ** 6 * Math.exp(-2 * r / 3) * angular ** 2;   // r² de más por el volumen
      if (Math.random() * 7200 > densidad) continue;
      const s = Math.sqrt(1 - c * c) * r / 21;
      p.push([s * Math.cos(a), c * r / 21, s * Math.sin(a), angular > 0 ? '#FFFFFF' : '#FFA86B', 1.7]);
    }
    p.push([0, 0, 0, '#FF5A3C', 7]);
    return p;
  };

  const espiral = (t, brazo) => brazo * Math.PI + 2.4 * Math.log(1 + 14 * t);

  const taza = () => {
    const p = [];
    const perfil = (v) => 0.36 + 0.3 * v ** 0.55;         // radio según la altura, de 0 (base) a 1 (borde)
    for (let k = 0; k < 11000; k++) {
      const v = Math.random() ** 0.8, a = azar(0, VUELTA), r = perfil(v), y = -0.55 + v * 0.95;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const luz = 0.5 + 0.5 * Math.cos(a - 2.2);
      p.push([r * c, y, r * s, `hsl(222 ${Math.round(45 - 30 * luz)}% ${Math.round(66 + 32 * luz)}%)`, 3, [c * 0.97, -0.25, s * 0.97]]);
      if (v > 0.8) p.push([(r - 0.03) * c, y, (r - 0.03) * s, '#A9B9DE', 3, [-c, 0.25, -s]]);
    }
    for (let k = 0; k < 500; k++) { const a = azar(0, VUELTA); p.push([0.66 * Math.cos(a), 0.4, 0.66 * Math.sin(a), '#FFFFFF', 2.2]); }
    // Asa: medio anillo a un lado
    for (let k = 0; k < 2200; k++) {
      const a = azar(-1.75, 1.75), b = azar(0, VUELTA), n = [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)];
      p.push([0.58 + 0.34 * Math.cos(a) + 0.065 * n[0], 0.05 + 0.25 * Math.sin(a) + 0.065 * n[1], 0.065 * n[2], n[1] > 0 ? '#FFFFFF' : '#B9C6E4', 2.6, n, true]);
    }
    // Café, con la misma espiral de leche que la portada
    for (let k = 0; k < 5200; k++) {
      const t = Math.sqrt(Math.random()), a = azar(0, VUELTA);
      p.push([0.6 * t * Math.cos(a), 0.27, 0.6 * t * Math.sin(a), Math.random() < 0.5 ? '#8A5330' : '#6B3A1E', 3.6, [0, 1, 0]]);
    }
    for (let k = 0; k < 1300; k++) {
      const t = Math.random() ** 0.7 * 0.92, a = espiral(t, k % 2) + normal() * 0.13;
      p.push([0.58 * t * Math.cos(a), 0.275, 0.58 * t * Math.sin(a), '#FFF1DC', 2.8, [0, 1, 0]]);
    }
    return p;
  };

  const galaxia = () => {
    const p = [];
    for (let k = 0; k < 7500; k++) {
      const nucleo = k < 1600;
      const t = nucleo ? Math.abs(normal()) * 0.11 : Math.random() ** 0.7;
      const a = nucleo ? azar(0, VUELTA) : espiral(t, k % 2) + normal() * (k % 5 ? 0.24 : 0.9);
      const joven = !nucleo && Math.random() < 0.09;
      p.push([t * Math.cos(a), normal() * (nucleo ? 0.06 : 0.018), t * Math.sin(a),
        nucleo ? '#FFDFA8' : joven ? '#FF96B4' : t < 0.3 ? '#FFE3BC' : Math.random() < 0.3 ? '#FFFFFF' : '#A9C6FF', joven ? 2.4 : azar(1, 1.9)]);
    }
    return p;
  };

  // Todo el cielo visto desde fuera, como un globo. Los colores salen del mapa del banner
  const cmb = (imagen) => {
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 320;
    const o = c.getContext('2d', { willReadFrequently: true });
    o.drawImage(imagen, 0, 0, 640, 320);
    const d = o.getImageData(0, 0, 640, 320).data;
    const N = 13000;
    return Array.from({ length: N }, (_, k) => {
      const y = 1 - 2 * (k + 0.5) / N, a = k * 2.399963, s = Math.sqrt(1 - y * y);
      const lon = Math.abs((a % VUELTA) / Math.PI - 1);    // en espejo, para que no haya costura
      const i = 4 * (Math.floor((0.5 - y / 2) * 319) * 640 + Math.floor(lon * 639));
      const n = [s * Math.cos(a), y, s * Math.sin(a)];
      return [...n.map((q) => q * 0.97), `rgb(${d[i]} ${d[i + 1]} ${d[i + 2]})`, 3.4, n];
    });
  };

  let puntos = [], w = 0, h = 0, giro = 0.5, cabeceo = 0.42, vg = 0, vc = 0, agarrado = null;
  const cual = lienzo.dataset.objeto;
  if (cual === 'cuantica') cabeceo = 0.3;
  if (cual === 'galaxia') cabeceo = 0.75;
  if (cual === 'cafe') giro = -0.5;
  const luz = cual === 'galaxia' || cual === 'cuantica';
  const pintar = (dt) => {
    if (!agarrado) {
      giro += (vg + 0.22) * dt;                            // solo gira despacio; con impulso, más
      cabeceo += vc * dt;
      vg *= Math.exp(-1.6 * dt);
      vc *= Math.exp(-1.6 * dt);
    }
    cabeceo = Math.max(-1.45, Math.min(1.45, cabeceo));
    // La galaxia puede salirse por arriba y por abajo: ahí la corta el borde de la cabecera
    const R = cual === 'galaxia' ? Math.min(w * 0.5, h * 0.6) : Math.min(w, h - 40) / 2 * (cual === 'cafe' ? 1.12 : 0.98);
    const [cg, sg, cc, sc] = [Math.cos(giro), Math.sin(giro), Math.cos(cabeceo), Math.sin(cabeceo)];
    const cx = w / 2, cy = h / 2 + (cual === 'cafe' ? h * 0.02 : 0);
    g.clearRect(0, 0, w, h);
    g.globalCompositeOperation = luz ? 'lighter' : 'source-over';
    // Profundidad de una dirección tras girar: positiva si mira hacia aquí
    const fondo = (x, y, z) => y * sc + (z * cg - x * sg) * cc;
    for (const [x, y, z, color, tam, n, asa] of puntos) {
      if (n && fondo(...n) < 0.03) continue;
      const zf = fondo(x, y, z), cerca = 1 + zf * 0.18;
      if (asa && z * cg < x * sg) {
        // La parte del asa que queda detrás de la taza no se ve
        const px = x * cg + z * sg, py = y * cc - (z * cg - x * sg) * sc;
        if (Math.abs(px) < 0.66 && py < 0.4 * cc + Math.max(0, sc) * Math.sqrt(0.4356 - px * px)) continue;
      }
      g.globalAlpha = n ? 1 : Math.max(0.15, Math.min(1, 0.62 + zf * 0.45));
      g.fillStyle = color;
      const s = tam * cerca * Math.max(0.8, R / 200);
      g.fillRect(cx + (x * cg + z * sg) * R * cerca - s / 2, cy - (y * cc - (z * cg - x * sg) * sc) * R * cerca - s / 2, s, s);
    }
    g.globalAlpha = 1;
  };
  const medir = () => {
    const e = Math.min(2, window.devicePixelRatio || 1);
    w = lienzo.offsetWidth;
    h = lienzo.offsetHeight;
    lienzo.width = w * e;
    lienzo.height = h * e;
    g.setTransform(e, 0, 0, e, 0, 0);
    pintar(0);
  };
  if (cual === 'cmb') {
    const imagen = new Image();
    imagen.onload = () => { puntos = cmb(imagen); pintar(0); };
    imagen.src = '/img/cmb.webp';
  } else puntos = { cuantica: orbital, cafe: taza, galaxia }[cual]();
  new ResizeObserver(medir).observe(lienzo);

  lienzo.addEventListener('pointerdown', (e) => { lienzo.setPointerCapture(e.pointerId); agarrado = [e.clientX, e.clientY, e.timeStamp]; vg = vc = 0; });
  lienzo.addEventListener('pointermove', (e) => {
    if (!agarrado) return;
    const dx = (e.clientX - agarrado[0]) * 0.009, dy = (e.clientY - agarrado[1]) * 0.009, dt = Math.max(0.008, (e.timeStamp - agarrado[2]) / 1000);
    giro += dx;
    cabeceo += dy;
    vg = 0.6 * vg + 0.4 * dx / dt;
    vc = 0.6 * vc + 0.4 * dy / dt;
    agarrado = [e.clientX, e.clientY, e.timeStamp];
    if (quieto.matches) pintar(0);
  });
  for (const s of ['pointerup', 'pointercancel']) {
    lienzo.addEventListener(s, (e) => { if (agarrado && e.timeStamp - agarrado[2] > 80) vg = vc = 0; agarrado = null; });
  }
  animar(lienzo, pintar);
})();
