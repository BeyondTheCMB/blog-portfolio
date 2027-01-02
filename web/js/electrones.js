/* Las animaciones del artículo de la regla de Hund: [pieza: ruta-pereza], [pieza: pasillo-hund], [pieza: pasillo-pauli],
   [pieza: juego-asientos] y [pieza: autobus-pisos]. Lo que cuentan tres de ellas va aparte, en [pieza: mensaje-ruta],
   [pieza: mensaje-asientos] y [pieza: mensaje-autobus]. El HTML está en piezas/ y el aspecto, en css/articulo.css */
document.querySelectorAll('[data-electrones]').forEach((juego) => {
  const tablero = juego.querySelector('.tablero');
  // La descripción que va cambiando es otra pieza, que puede estar en cualquier sitio del artículo o no estar
  const clase = juego.dataset.electrones;
  const cual = [...document.querySelectorAll(`[data-electrones=${clase}]`)].indexOf(juego);
  const salida = document.querySelectorAll(`[data-mensaje=${clase}] output`)[cual] || document.createElement('output');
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

  /* Los pisos colocados por altura (n) y letra (l), como paradas de una línea de autobús que los recorre en orden de llenado */
  const orden = () => {
    const pisos = [];
    for (let suma = 1; suma <= 8; suma++) for (let l = 3; l >= 0; l--) if (suma - l > l && suma - l < 8) pisos.push({ n: suma - l, l, suma, nombre: suma - l + LETRAS[l] });
    const X = (l) => 92 + l * 92, Y = (n) => 468 - n * 48;
    // La línea sube en diagonal por los pisos que empatan, da la vuelta y vuelve por el hueco hasta la diagonal siguiente
    const puntos = [];
    pisos.forEach((p, i) => {
      const antes = pisos[i - 1];
      if (antes && antes.suma !== p.suma) {
        const s = antes.suma, d = 0.36;
        puntos.push([-d, s + d], [-d, s + d + 0.5], [p.l + d, s + 0.5 - p.l - d], [p.l + d, s + 1 - p.l - d]);
      }
      p.en = puntos.push([p.l, p.n]) - 1;
    });
    const xy = puntos.map(([l, n]) => [X(l), Y(n)]);
    const camino = (hasta) => xy.slice(0, hasta + 1).map(([x, y], k, t) => {
      if (!k) return `M${x} ${y}`;
      if (k === t.length - 1) return `L${x} ${y}`;
      const hacia = ([a, b]) => { const d = Math.hypot(a - x, b - y), r = Math.min(13, d / 2); return `${x + (a - x) * r / d} ${y + (b - y) * r / d}`; };
      return `L${hacia(t[k - 1])}Q${x} ${y} ${hacia(t[k + 1])}`;
    }).join('');
    // Cada orbital es una nube: los puntos caen donde es más fácil encontrar al electrón
    let semilla = 7;
    const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
    const nube = (l) => {
      let t = '';
      for (let k = 0; k < 150;) {
        const a = azar() * 2 * Math.PI, r = l ? 4 + 23 * Math.sqrt(azar()) : 19 * azar();
        if (l && azar() > Math.cos(l * a) ** 4 * Math.sin(Math.PI * r / 29)) continue;
        t += `<circle cx="${(X(l) + r * Math.sin(a)).toFixed(1)}" cy="${(30 - r * Math.cos(a)).toFixed(1)}" r="${(0.6 + azar() * 0.7).toFixed(1)}"/>`;
        k++;
      }
      return t;
    };
    tablero.innerHTML = `<svg class="ruta" viewBox="0 0 400 446" aria-hidden="true">
      <g class="nubes">${[0, 1, 2, 3].map(nube).join('')}</g>
      ${[1, 2, 3, 4, 5, 6, 7].map((n) => `<path class="suelo" d="M34 ${Y(n)}H400"/><text class="eje" x="0" y="${Y(n) + 5}">n = ${n}</text>`).join('')}
      ${[0, 1, 2, 3].map((l) => `<text class="eje" x="${X(l)}" y="74" text-anchor="middle"><tspan>${LETRAS[l]}</tspan>, l = ${l}</text>`).join('')}
      <path class="linea" d="${camino(xy.length - 1)}"/><path class="linea hecha" d="${camino(xy.length - 1)}"/>
      ${pisos.map((p) => `<g class="parada" transform="translate(${X(p.l)} ${Y(p.n)})"><circle r="15.5"/><text y="5" text-anchor="middle">${p.nombre}</text></g>`).join('')}
      <g class="bus"><path d="M-15-30q0-5 5-5h20q5 0 5 5v21h-30z"/><path class="vidrio" d="M-11-31h22v6h-22zM-11-20h13v6h-13zM5-20h6v11h-6z"/><circle cx="-8" cy="-8" r="3.6"/><circle cx="8" cy="-8" r="3.6"/></g>
    </svg>`;
    const hecha = tablero.querySelector('.hecha'), bus = tablero.querySelector('.bus'), paradas = [...tablero.querySelectorAll('.parada')];
    const regla = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    for (const p of pisos) { regla.setAttribute('d', camino(p.en)); p.largo = regla.getTotalLength(); }
    const total = pisos.at(-1).largo;
    let va = 0, cuadro = 0;
    const colocar = (largo) => {
      va = largo;
      const { x, y } = hecha.getPointAtLength(largo);
      bus.setAttribute('transform', `translate(${x} ${y - 9})`);
      hecha.style.strokeDasharray = `${largo} ${total + 1}`;
    };
    const ver = () => {
      const i = barra.value - 1, p = pisos[i], antes = pisos[i - 1], luego = pisos[i + 1];
      paradas.forEach((q, k) => { q.classList.toggle('llena', k < i); q.classList.toggle('actual', k === i); });
      cancelAnimationFrame(cuadro);
      if (quieto.matches) colocar(p.largo);
      else {
        const desde = va, t0 = performance.now(), dura = Math.min(1100, 350 + Math.abs(p.largo - desde) * 2);
        const paso = (t) => {
          const k = Math.max(0, Math.min(1, (t - t0) / dura));
          colocar(desde + (p.largo - desde) * k * k * (3 - 2 * k));
          if (k < 1) cuadro = requestAnimationFrame(paso);
        };
        cuadro = requestAnimationFrame(paso);
      }
      let por = 'Es la suma más baja que queda.';
      if (!antes) por = 'El piso que menos pereza da se llena el primero.';
      else if (p.nombre === '4s') por = 'Empata con el 3p, que está más abajo y va antes. Pero gana al 3d, que suma 5.';
      else if (antes.suma === p.suma) por = `Empata con el ${antes.nombre}, que está más abajo y va antes.`;
      else if (luego?.suma === p.suma) por = `Empata con el ${luego.nombre}, pero va antes por estar más abajo.`;
      decir(`${p.nombre}: ${p.n} + ${p.l} = ${p.suma}`, por);
      barra.setAttribute('aria-valuetext', `${i + 1}.º, ${p.nombre}`);
    };
    // La primera vez que se ve, recorre la línea solo hasta que alguien toca la barra o una parada
    let reloj = 0;
    const parar = () => { clearInterval(reloj); reloj = -1; };
    barra.addEventListener('input', () => { parar(); ver(); });
    paradas.forEach((q, k) => q.addEventListener('click', () => { parar(); barra.value = k + 1; ver(); }));
    new IntersectionObserver(([e]) => {
      if (reloj < 0 || quieto.matches) return;
      clearInterval(reloj);
      if (e.isIntersecting) reloj = setInterval(() => { if (barra.value >= 19) return parar(); barra.value++; ver(); }, 1900);
    }, { threshold: 0.6 }).observe(tablero);
    ver();
  };

  /* El autobús visto desde arriba. Parte 1: cada viajero busca una isleta vacía. Parte 2: entran los que tienen que compartir */
  const pasillo = () => {
    const compartir = juego.dataset.parte === '2';
    const isletas = Array.from({ length: 8 }, () => crear('isleta', [crear('asiento'), crear('asiento')]));
    const puerta = crear('puerta'), suelo = crear('suelo', [...isletas, crear('volante'), puerta]);
    tablero.append(crear('desde-arriba', suelo));
    // Se llenan de delante (abajo) hacia atrás
    const turno = [6, 7, 4, 5, 2, 3, 0, 1].map((k) => isletas[k]);
    let animaciones = [];
    const centro = (e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
    const poner = (isleta, abajo) => {
      const e = electron(abajo);
      isleta.append(e);
      isleta.classList.toggle('compartida', abajo);
      return e;
    };
    const empezar = () => {
      animaciones.forEach((a) => a.cancel());
      animaciones = [];
      isletas.forEach((i) => { i.querySelectorAll('.electron').forEach((e) => e.remove()); i.classList.remove('compartida'); });
      if (compartir) turno.forEach((i) => poner(i, false));
      if (quieto.matches) return turno.forEach((i) => poner(i, compartir));
      const [px, py] = centro(puerta), medio = centro(suelo)[0];
      turno.forEach((i, k) => {
        // Entra por la puerta, va por el pasillo hasta su fila y se sienta
        const e = poner(i, compartir);
        if (compartir) i.classList.remove('compartida');
        const [x, y] = centro(e), fila = y;
        const a = e.animate([
          { transform: `translate(${px - x - 40}px, ${py - y}px)`, opacity: 0 },
          { transform: `translate(${px - x}px, ${py - y}px)`, opacity: 1, offset: 0.15 },
          { transform: `translate(${medio - x}px, ${py - y}px)`, offset: 0.4 },
          { transform: `translate(${medio - x}px, ${fila - y}px)`, offset: 0.78 },
          { transform: 'none' },
        ], { duration: 1500, delay: 300 + 800 * k, fill: 'backwards', easing: 'linear' });
        if (compartir) {
          // El que ya estaba se aparta cuando el nuevo llega a su fila
          const aparta = i.animate([], { duration: 1, delay: 300 + 800 * k + 1000 });
          aparta.onfinish = () => i.classList.add('compartida');
          animaciones.push(aparta);
        }
        animaciones.push(a);
      });
    };
    juego.querySelector('button').addEventListener('click', empezar);
    juego.querySelector('button').hidden = quieto.matches;
    if (compartir) turno.forEach((i) => poner(i, false));
    const mirar = new IntersectionObserver(([e]) => { if (e.isIntersecting) { mirar.disconnect(); empezar(); } }, { threshold: 0.6 });
    mirar.observe(tablero);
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

  ({ orden, pasillo, sentar, autobus })[juego.dataset.electrones]();
});
