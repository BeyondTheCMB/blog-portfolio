/* Las tres piezas del artículo de la regla de Hund: [pieza: orden-pisos], [pieza: sienta-electrones]
   y [pieza: autobus-atomico]. El HTML está en piezas/ y el aspecto, en css/articulo.css */
document.querySelectorAll('[data-electrones]').forEach((juego) => {
  const tablero = juego.querySelector('.tablero');
  const salida = juego.querySelector('output');
  const barra = juego.querySelector('input');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const crear = (clase, dentro = '', tipo = 'div') => {
    const e = document.createElement(tipo);
    e.className = clase;
    e.append(...[dentro].flat().filter(Boolean));
    return e;
  };
  const decir = (fuerte, texto, ...mas) => salida.replaceChildren(crear('', fuerte, 'b'), ` ${texto}`, ...mas);
  const electron = (abajo) => crear(abajo ? 'electron abajo' : 'electron', '', 'i');
  // Un electrón que llega andando a su asiento desde otro sitio
  const venir = (e, desde, espera = 0) => {
    if (quieto.matches || !desde.width) return;
    const a = e.getBoundingClientRect();
    e.animate([{ transform: `translate(${desde.x + desde.width / 2 - a.x - a.width / 2}px, ${desde.y + desde.height / 2 - a.y - a.height / 2}px)` }, { transform: 'none' }],
      { duration: 480, delay: espera, easing: 'cubic-bezier(.3, .7, .2, 1)', fill: 'backwards' });
  };
  const LETRAS = 'spdf';

  /* Los pisos colocados por altura (n) y letra (l), y el camino que siguen los electrones al llenarlos */
  const orden = () => {
    const pisos = [];
    for (let suma = 1; suma <= 8; suma++) for (let l = 3; l >= 0; l--) if (suma - l > l && suma - l < 8) pisos.push({ n: suma - l, l, suma, nombre: suma - l + LETRAS[l] });
    const FORMAS = [
      '<circle cx="20" cy="20" r="11"/>',
      '<path d="M20 20C6 12 11 2 20 2s14 10 0 18zM20 20c-14 8-9 18 0 18s14-10 0-18z"/>',
      ...[4, 6].map((n) => Array.from({ length: n }, (_, k) => `<path transform="rotate(${45 * (n === 4) + 360 * k / n} 20 20)" d="M20 20C${n === 4 ? '9 12 13 2 20 2s11 10' : '13 12 15 2 20 2s5 10'} 0 18z"/>`).join('')),
    ];
    const rejilla = crear('rejilla');
    FORMAS.forEach((f, l) => {
      const c = crear('letra', `${LETRAS[l]}`);
      c.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 40 40" aria-hidden="true">${f}</svg>`);
      c.append(crear('', `l = ${l}`, 'small'));
      c.style.gridArea = `1 / ${l + 2}`;
      rejilla.append(c);
    });
    for (let n = 1; n <= 7; n++) {
      const c = crear('altura', `n = ${n}`);
      c.style.gridArea = `${9 - n} / 1`;
      rejilla.append(c);
    }
    pisos.forEach((p, i) => {
      p.boton = crear('piso', p.nombre, 'button');
      p.boton.type = 'button';
      p.boton.style.gridArea = `${9 - p.n} / ${p.l + 2}`;
      p.boton.addEventListener('click', () => { parar(); barra.value = i + 1; ver(); });
      rejilla.append(p.boton);
    });
    rejilla.insertAdjacentHTML('beforeend', '<svg class="camino" aria-hidden="true"><polyline/></svg>');
    tablero.append(rejilla);
    const ver = () => {
      const i = barra.value - 1, p = pisos[i], antes = pisos[i - 1], luego = pisos[i + 1];
      pisos.forEach((q, k) => { q.boton.classList.toggle('lleno', k < i); q.boton.classList.toggle('actual', k === i); });
      rejilla.querySelector('polyline').setAttribute('points', pisos.slice(0, i + 1).map(({ boton: b }) => `${b.offsetLeft + b.offsetWidth / 2},${b.offsetTop + b.offsetHeight / 2}`).join(' '));
      let por = 'Es la suma más baja que queda.';
      if (!antes) por = 'Es el piso que menos pereza da, así que se llena el primero.';
      else if (p.nombre === '4s') por = 'Empata con el 3p, que va antes por estar más abajo. Pero gana al 3d, que suma 5.';
      else if (antes.suma === p.suma) por = `Empata con el ${antes.nombre}, que va antes por estar más abajo.`;
      else if (luego?.suma === p.suma) por = `Empata con el ${luego.nombre}, pero va antes por estar más abajo.`;
      decir(p.nombre, `${p.n} + ${p.l} = ${p.suma}. ${por}`);
      barra.setAttribute('aria-valuetext', `${i + 1}.º, ${p.nombre}`);
    };
    // La primera vez que se ve, recorre el camino solo hasta que alguien toca la barra
    let reloj = 0;
    const parar = () => { clearInterval(reloj); reloj = -1; };
    barra.addEventListener('input', () => { parar(); ver(); });
    new ResizeObserver(ver).observe(rejilla);
    new IntersectionObserver(([e]) => {
      if (reloj < 0 || quieto.matches) return;
      clearInterval(reloj);
      if (e.isIntersecting) reloj = setInterval(() => { if (barra.value >= 19) return parar(); barra.value++; ver(); }, 1500);
    }, { threshold: 0.6 }).observe(juego);
  };

  /* El lector sienta a los electrones en el piso 2p y descubre las dos reglas */
  const sentar = () => {
    const boton = juego.querySelector('button');
    const isletas = [0, 1, 2].map(() => crear('isleta', [0, 1].map(() => crear('asiento', '', 'button'))));
    const cola = crear('cola');
    tablero.append(crear('planta', isletas), cola);
    const sitios = isletas.flatMap((i) => [...i.children]);
    let ocupado = false, vez = 0;
    const cuantos = (i) => i.querySelectorAll('.electron').length;
    const rotular = () => sitios.forEach((s, k) => {
      const e = s.firstChild;
      s.setAttribute('aria-label', `Isleta ${(k >> 1) + 1}, asiento ${k % 2 + 1}: ${e ? `electrón con la flecha hacia ${e.classList.contains('abajo') ? 'abajo' : 'arriba'}` : 'libre'}`);
    });
    const empezar = () => {
      vez++;
      ocupado = false;
      sitios.forEach((s) => { s.replaceChildren(); s.type = 'button'; });
      isletas.forEach((i) => i.classList.remove('mal'));
      cola.replaceChildren(...[0, 1, 2, 3].map(() => electron()));
      decir('Piso 2p.', 'Tres isletas vacías y cuatro electrones en la puerta. Pulsa un asiento para sentar al primero.');
      rotular();
    };
    sitios.forEach((s, k) => s.addEventListener('click', () => {
      const isleta = isletas[k >> 1], quedan = cola.children.length;
      if (ocupado || !quedan || s.firstChild) return;
      const pareja = cuantos(isleta) === 1, vacia = isletas.some((i) => !cuantos(i));
      const desde = cola.firstChild.getBoundingClientRect();
      const e = electron(pareja && !vacia);
      cola.firstChild.remove();
      s.append(e);
      venir(e, desde);
      if (pareja && vacia) {
        const esta = vez;
        ocupado = true;
        isleta.classList.add('mal');
        decir('¡Demasiado cerca!', 'Los dos tienen la misma carga y se repelen. Todavía hay isletas vacías: se vuelve a la cola.');
        setTimeout(() => {
          if (vez !== esta) return;
          const a = e.getBoundingClientRect();
          e.remove();
          isleta.classList.remove('mal');
          const otro = electron();
          cola.prepend(otro);
          venir(otro, a);
          ocupado = false;
        }, 1500);
        return;
      }
      rotular();
      if (quedan === 1) decir('¡Todos sentados!', 'El último ha tenido que compartir, y Pauli le obliga a poner la flecha al revés. Así queda el piso 2p del oxígeno.');
      else if (quedan === 2) decir('Regla de Hund.', 'Uno por isleta y todos con la flecha hacia arriba. Pero queda uno, y ya no hay isletas vacías…');
      else decir('Bien ancho.', 'Tiene la isleta para él solo. ¿Dónde pones al siguiente?');
    }));
    boton.addEventListener('click', empezar);
    empezar();
  };

  /* Un autobús con un piso por subnivel. La barra dice cuántos electrones suben, y se llena siguiendo las tres reglas */
  const autobus = () => {
    const ELEMENTOS = 'Hidrógeno,Helio,Litio,Berilio,Boro,Carbono,Nitrógeno,Oxígeno,Flúor,Neón,Sodio,Magnesio,Aluminio,Silicio,Fósforo,Azufre,Cloro,Argón,Potasio,Calcio'.split(',');
    const PISOS = [['1s', 1], ['2s', 1], ['2p', 3], ['3s', 1], ['3p', 3], ['4s', 1]];
    const cartel = crear('cartel');
    const puerta = crear('puerta');
    const asientos = [];                                  // en el orden en que se ocupan
    const plantas = PISOS.map(([nombre, n], piso) => {
      const isletas = Array.from({ length: n }, () => crear('isleta', [crear('asiento'), crear('asiento')]));
      for (const lado of [0, 1]) isletas.forEach((i) => asientos.push({ sitio: i.children[lado], piso, lado }));
      return crear('planta', [crear('nombre', nombre, 'b'), ...isletas]);
    });
    tablero.append(crear('autobus', [cartel, ...plantas.reverse(), crear('bajos', [crear('rueda'), puerta, crear('rueda')])]));
    plantas.reverse();
    tablero.setAttribute('aria-hidden', 'true');
    const SUPER = '⁰¹²³⁴⁵⁶';
    const ver = (mover) => {
      const z = Number(barra.value), ultimo = asientos[z - 1];
      let espera = 0;
      asientos.forEach((a, k) => {
        if (k >= z) a.sitio.replaceChildren();
        else if (!a.sitio.firstChild) {
          const e = electron(a.lado === 1);
          a.sitio.append(e);
          if (mover) venir(e, puerta.getBoundingClientRect(), 70 * espera++);
        }
      });
      const en = PISOS.map((_, p) => asientos.slice(0, z).filter((a) => a.piso === p).length);
      plantas.forEach((p, i) => p.classList.toggle('vacia', !en[i]));
      const [nombre, isletas] = PISOS[ultimo.piso], hay = en[ultimo.piso];
      cartel.textContent = `${z} ${ELEMENTOS[z - 1]}`;
      let texto = hay === 1 ? `Un solo electrón en el piso ${nombre}, con sitio de sobra.` : `En el ${nombre}, cada electrón tiene su isleta y la flecha hacia arriba. Es la regla de Hund.`;
      if (z === 19) texto = 'El último sube al 4s. El 3d se queda esperando, porque da más pereza.';
      else if (hay === 2 * isletas) texto = `El piso ${nombre} está lleno.${z < 20 ? ' El siguiente tendrá que subir.' : ' Ahora sí, el siguiente irá al 3d.'}`;
      else if (hay > isletas) texto = `En el ${nombre} ya no quedan isletas vacías: toca compartir, con la flecha al revés.`;
      const cuenta = en.map((c, p) => (c ? PISOS[p][0] + SUPER[c] : '')).filter(Boolean).join(' ');
      decir(ELEMENTOS[z - 1], '', crear('cuenta', cuenta, 'span'), texto);
      barra.setAttribute('aria-valuetext', `${z}, ${ELEMENTOS[z - 1]}`);
    };
    barra.addEventListener('input', () => ver(true));
    ver(false);
  };

  ({ orden, sentar, autobus })[juego.dataset.electrones]();
});
