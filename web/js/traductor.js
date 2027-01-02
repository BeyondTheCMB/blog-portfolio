/* «Ponme a prueba»: enseña una idea como se dice en física y, al pulsar, la traduce a la metáfora de Enric */
(() => {
  const caja = document.querySelector('.traductor');
  if (!caja) return;
  const ideas = [...caja.querySelectorAll('.idea')];
  const boton = caja.querySelector('button');
  const cuenta = caja.querySelector('.pulsar span');
  const SIGNOS = 'ψΩλΔ∑∂ħαβγμ∫π√∞≈⟩|';
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let cual = 0, reloj = 0;

  // Las letras salen de un revoltijo de símbolos y se van colocando de izquierda a derecha
  const descifrar = (e) => {
    const html = e.dataset.html ??= e.innerHTML;
    cancelAnimationFrame(reloj);
    e.innerHTML = html;
    const texto = e.textContent;
    if (quieto.matches) return;
    e.setAttribute('aria-label', texto);
    const inicio = performance.now();
    const paso = (t) => {
      const hechas = Math.floor((t - inicio) / 700 * texto.length);
      e.textContent = [...texto].map((l, k) => (k < hechas || l === ' ' ? l : SIGNOS[Math.floor(Math.random() * SIGNOS.length)])).join('');
      if (hechas < texto.length) reloj = requestAnimationFrame(paso); else e.innerHTML = html;
    };
    reloj = requestAnimationFrame(paso);
  };

  boton.addEventListener('click', () => {
    if (!ideas[cual].classList.contains('traducida')) {
      ideas[cual].classList.add('traducida');
      descifrar(ideas[cual].querySelector('.metafora h4'));
      boton.textContent = 'Otra idea';
      return;
    }
    ideas[cual].classList.remove('traducida', 'actual');
    cual = (cual + 1) % ideas.length;
    ideas[cual].classList.add('actual');
    cuenta.textContent = `${cual + 1} de ${ideas.length}`;
    boton.textContent = 'Tradúcelo';
  });
  caja.hidden = false;
})();
