/* Círculo de plasma de la cabecera: sigue al puntero y vuelve a su sitio al parar.
   Las partículas de dentro están en plasma.js */
(() => {
  const cabecera = document.querySelector('.cabecera');
  if (!cabecera) return;
  const lente = cabecera.querySelector('.lente');
  const hueco = cabecera.querySelector('.portada .hueco');
  const plasma = crearPlasma(lente.querySelector('canvas'));
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');

  const ESPERA = 2500;          // milisegundos quieto antes de volver a su sitio

  let ancho = 0, alto = 0, radio = 100;
  let x = null, y = 0;              // centro actual del círculo
  let destinoX = 0, destinoY = 0;   // hacia dónde va
  let reposoX = 0, reposoY = 0;     // su sitio cuando nadie lo mueve
  let ultimoToque = -1e9, anterior = 0, visible = true;
  let textos = [];

  const medirTextos = () => {
    const base = lente.getBoundingClientRect();
    textos = [...lente.querySelectorAll('.titular, .hueco span, .entrada p')].map((e) => {
      const r = e.getBoundingClientRect();
      return [r.left - base.left, r.top - base.top, r.width, r.height];
    });
  };

  const pintar = (dt) => plasma.pintar(dt, textos, { x, y, radio });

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
    if (cambia) plasma.sembrar(ancho, alto);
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
