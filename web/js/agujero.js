/* Cabeceras con el agujero negro: el cursor hace de pozo gravitatorio y curva con suavidad lo que tiene debajo.
   Es una versión más tranquila de la lente de /cosmos/.
   Sin cursor no se mueve nada */
(() => {
  const agujero = document.querySelector('.agujero');
  if (!agujero) return;
  const cabecera = agujero.parentElement;
  const lienzo = cabecera.querySelector('canvas');
  const g = lienzo.getContext('2d');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const ESCALA = Math.min(1.5, devicePixelRatio || 1);   // más nítido no se aprecia y costaría el doble

  const LENTE = 150;      // hasta dónde llega el efecto, en píxeles
  const HONDO = 0.74;     // cuánto curva en el centro, de 0 a 1. Por debajo de 1 no da la vuelta a la imagen y queda suave
  const ANCHO = 62;       // lo ancho que es el pozo, en píxeles

  const R = Math.round(LENTE * ESCALA), lado = 2 * R;
  // Cuánto se desvía cada punto de la lente. Llega a cero en el borde, para que no se note dónde acaba
  const desvio = new Float32Array(lado * lado);
  for (let j = 0; j < lado; j++) {
    for (let i = 0; i < lado; i++) {
      const d2 = (i - R) ** 2 + (j - R) ** 2;
      if (d2 < R * R) desvio[j * lado + i] = HONDO / (1 + d2 / (ANCHO * ESCALA) ** 2) * (1 - (d2 / (R * R)) ** 2);
    }
  }
  const salida = g.createImageData(lado, lado), despues = salida.data;

  const fondo = document.createElement('canvas'), f = fondo.getContext('2d', { willReadFrequently: true });
  let listo = false, dentro = false, fuerza = 0, x = 0, y = 0, destinoX = 0, destinoY = 0, pendiente = 0;

  const cargar = (elemento) => {
    const i = new Image();
    i.src = getComputedStyle(elemento).backgroundImage.match(/url\("?(.*?)"?\)/)[1];
    return i.decode().then(() => i);
  };

  // El mismo fondo que pone quien-soy.css, pero en un lienzo, para poder curvarlo
  const medir = (estrellas, imagen) => {
    const w = cabecera.clientWidth, h = cabecera.clientHeight, caja = cabecera.getBoundingClientRect(), a = agujero.getBoundingClientRect();
    for (const c of [lienzo, fondo]) { c.width = w * ESCALA; c.height = h * ESCALA; }
    f.scale(ESCALA, ESCALA);
    const giro = 100 * Math.PI / 180, sen = Math.sin(giro), cos = Math.cos(giro), largo = (w * Math.abs(sen) + h * Math.abs(cos)) / 2;
    const color = f.createLinearGradient(w / 2 - sen * largo, h / 2 + cos * largo, w / 2 + sen * largo, h / 2 - cos * largo);
    color.addColorStop(0.25, '#050507');
    color.addColorStop(0.75, '#0B0820');
    color.addColorStop(1, '#07060F');
    f.fillStyle = color;
    f.fillRect(0, 0, w, h);
    const an = 1600, al = an * estrellas.naturalHeight / estrellas.naturalWidth;
    for (let px = (w - an) / 2 % an - an; px < w; px += an) for (let py = (h - al) / 2 % al - al; py < h; py += al) f.drawImage(estrellas, px, py, an, al);
    f.globalCompositeOperation = 'screen';
    f.globalAlpha = getComputedStyle(agujero).opacity;
    f.drawImage(imagen, a.left - caja.left, a.top - caja.top, a.width, a.height);
    listo = true;
  };

  const paso = () => {
    pendiente = 0;
    fuerza += ((dentro ? 1 : 0) - fuerza) * 0.1;
    x += (destinoX - x) * 0.2;
    y += (destinoY - y) * 0.2;
    g.clearRect(0, 0, lienzo.width, lienzo.height);
    if (!dentro && fuerza < 0.01) { fuerza = 0; return; }
    const px = Math.round(x * ESCALA) - R, py = Math.round(y * ESCALA) - R;
    const antes = f.getImageData(px, py, lado, lado).data;
    for (let j = 0, k = 0; j < lado; j++) {
      for (let i = 0; i < lado; i++, k++) {
        const o = k * 4, d = desvio[k] * fuerza;
        if (!d) { despues[o + 3] = 0; continue; }
        // Mezcla los cuatro puntos vecinos, para que al estirar no salgan dientes de sierra
        const a = R + (i - R) * (1 - d), b = R + (j - R) * (1 - d), ia = a | 0, ib = b | 0, u = a - ia, v = b - ib;
        const p = (ib * lado + ia) * 4, q = p + lado * 4;
        for (let c = 0; c < 4; c++) {
          despues[o + c] = (antes[p + c] * (1 - u) + antes[p + 4 + c] * u) * (1 - v) + (antes[q + c] * (1 - u) + antes[q + 4 + c] * u) * v;
        }
      }
    }
    g.putImageData(salida, px, py);
    // Solo sigue mientras algo cambie
    if (fuerza < 0.99 || !dentro || Math.hypot(destinoX - x, destinoY - y) > 0.3) pedir();
  };
  const pedir = () => { pendiente ||= requestAnimationFrame(paso); };

  const mover = (e) => {
    if (!listo || quieto.matches) return;
    const c = cabecera.getBoundingClientRect();
    destinoX = e.clientX - c.left;
    destinoY = e.clientY - c.top;
    if (!fuerza) [x, y] = [destinoX, destinoY];
    dentro = true;
    pedir();
  };
  const salir = () => { dentro = false; if (fuerza) pedir(); };
  cabecera.addEventListener('pointermove', mover);
  cabecera.addEventListener('pointerdown', mover);
  cabecera.addEventListener('pointerleave', salir);
  cabecera.addEventListener('pointercancel', salir);

  Promise.all([cargar(cabecera), cargar(agujero)]).then((imagenes) => {
    new ResizeObserver(() => medir(...imagenes)).observe(cabecera);
  });
})();
