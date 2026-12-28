/* Páginas de artículo: carga el vídeo al pulsarlo y corta el bizcocho al llegar a él. */
(() => {
  // Sin JavaScript, el enlace abre el vídeo en YouTube
  for (const video of document.querySelectorAll('.video')) {
    video.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const caja = document.createElement('div');
      caja.className = 'video';
      const marco = document.createElement('iframe');
      marco.src = `https://www.youtube-nocookie.com/embed/${video.dataset.video}?autoplay=1&rel=0`;
      marco.title = video.dataset.titulo;
      marco.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      marco.allowFullscreen = true;
      marco.referrerPolicy = 'strict-origin-when-cross-origin';
      caja.append(marco);
      video.replaceWith(caja);
      marco.focus();
    });
  }

  const bizcocho = document.querySelector('.bizcocho');
  if (bizcocho) {
    new IntersectionObserver((e, ojo) => {
      if (!e[0].isIntersecting) return;
      bizcocho.classList.add('cortado');
      ojo.disconnect();
    }, { threshold: 0.6 }).observe(bizcocho);
  }
})();
