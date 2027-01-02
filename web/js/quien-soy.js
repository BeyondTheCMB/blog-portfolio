/* Página «Sobre mí»: el fotón que acompaña la historia */
(() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- El fotón: va en línea recta de electrón a electrón y sale hacia la sección siguiente ---- */
  const camino = document.querySelector('.camino');
  const [recorrido, estela] = camino.querySelectorAll('path');
  const foton = camino.querySelector('circle');
  const etapas = [...camino.querySelectorAll('.etapa')];
  let puntos = [];

  const avanzar = () => {
    // El fotón está siempre a la altura de dos tercios de la ventana
    const fondo = puntos.at(-1)[1];
    const y = quieto.matches ? fondo : Math.max(0, Math.min(fondo, innerHeight * 0.66 - camino.getBoundingClientRect().top));
    let d = `M${puntos[0]}`, x = puntos[0][0];
    for (let k = 1; k < puntos.length; k++) {
      const [ax, ay] = puntos[k - 1], [bx, by] = puntos[k];
      if (y >= by) { d += `L${puntos[k]}`; x = bx; continue; }
      x = ax + (bx - ax) * (y - ay) / (by - ay);
      d += `L${x} ${y}`;
      break;
    }
    estela.setAttribute('d', d);
    foton.setAttribute('cx', x);
    foton.setAttribute('cy', y);
    etapas.forEach((e, k) => e.classList.toggle('alcanzada', y >= puntos[k + 1][1]));
  };

  const medir = () => {
    const base = camino.getBoundingClientRect();
    const electrones = etapas.map((e) => {
      const r = e.querySelector('i').getBoundingClientRect();
      return [r.left + r.width / 2 - base.left, r.top + r.height / 2 - base.top];
    });
    const [primero, segundo] = electrones, ultimo = electrones.at(-1);
    const lado = segundo[0] - primero[0];
    puntos = [[primero[0] + lado * 0.6, 0], ...electrones, [ultimo[0] + lado * 0.9, base.height]];
    recorrido.setAttribute('d', `M${puntos.join('L')}`);
    avanzar();
  };
  new ResizeObserver(medir).observe(camino);
  addEventListener('scroll', avanzar, { passive: true });
})();
