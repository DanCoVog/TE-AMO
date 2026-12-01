/* Los cinco juegos. Cada uno recibe (caja, datos, ganar) y devuelve cómo apagarse. */
window.Juegos = (() => {
  const crear = (etiqueta, clase, texto) => {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    if (etiqueta === 'button') e.type = 'button';
    return e;
  };
  const mezclar = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function rasca(caja, datos, ganar) {
    const zona = crear('div', 'rasca');
    const premio = crear('p', 'rasca-premio', datos.premio);
    premio.setAttribute('aria-hidden', 'true');
    const lienzo = crear('canvas');
    lienzo.setAttribute('aria-label', 'Capa de nieve para rascar');
    const atajo = crear('button', 'enlace', 'Descubrir sin rascar');
    zona.append(premio, lienzo);
    caja.append(zona, atajo);
    let pintando = false, listo = false, ctx;

    const terminar = () => { if (listo) return; listo = true; lienzo.classList.add('fuera'); premio.removeAttribute('aria-hidden'); atajo.remove(); ganar(); };
    const preparar = requestAnimationFrame(() => {
      const r = zona.getBoundingClientRect();
      const w = zona.clientWidth || r.width, h = zona.clientHeight || r.height;
      lienzo.width = w; lienzo.height = h;
      ctx = lienzo.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#b9c8ee'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 220; i++) { ctx.fillStyle = i % 2 ? '#d6e0fa' : '#fff'; ctx.beginPath(); ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 3 + 1, 0, 6.29); ctx.fill(); }
      ctx.fillStyle = '#1b2f6b'; ctx.font = '700 26px Caveat, cursive'; ctx.textAlign = 'center';
      ctx.fillText('Rasca aquí', w / 2, h / 2 + 8);
    });
    let previo = null;
    const rascar = (e) => {
      if (!pintando || listo || !ctx) return;
      const r = lienzo.getBoundingClientRect();
      const p = [(e.clientX - r.left) * lienzo.width / r.width, (e.clientY - r.top) * lienzo.height / r.height];
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 46; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(...(previo || p)); ctx.lineTo(p[0] + .1, p[1]); ctx.stroke();
      previo = p;
    };
    const medir = () => {
      pintando = false; previo = null;
      if (listo || !ctx) return;
      const d = ctx.getImageData(0, 0, lienzo.width, lienzo.height).data;
      let libres = 0, total = 0;
      for (let i = 3; i < d.length; i += 64) { total++; if (d[i] === 0) libres++; }
      if (libres / total > .45) terminar();
    };
    lienzo.addEventListener('pointerdown', (e) => { pintando = true; lienzo.setPointerCapture(e.pointerId); rascar(e); });
    lienzo.addEventListener('pointermove', rascar);
    lienzo.addEventListener('pointerup', medir);
    lienzo.addEventListener('pointercancel', medir);
    atajo.addEventListener('click', terminar);
    return () => cancelAnimationFrame(preparar);
  }

  function corazones(caja, datos, ganar) {
    const META = 10;
    const marcador = crear('p', 'marcador', `0 de ${META}`);
    marcador.setAttribute('aria-live', 'polite');
    const arena = crear('div', 'arena');
    const empezar = crear('button', 'boton oscuro', 'Empezar');
    arena.append(empezar);
    caja.append(marcador, arena);
    let puntos = 0, reloj = 0;

    const soltar = () => {
      if (arena.querySelectorAll('.corazon').length >= 4) return;
      const c = crear('button', 'corazon', '♥');
      c.setAttribute('aria-label', 'Atrapar corazón');
      c.style.left = 4 + Math.random() * 78 + '%';
      c.style.top = window.Efectos.quieto ? 8 + Math.random() * 65 + '%' : '100%';
      arena.append(c);
      if (!window.Efectos.quieto) {
        c.animate([{ transform: 'translateY(0)' }, { transform: `translateY(-${arena.clientHeight + 60}px)` }],
          { duration: 3200 + Math.random() * 1600, easing: 'linear' }).onfinish = () => c.remove();
      }
      c.addEventListener('click', () => {
        c.remove(); puntos++; marcador.textContent = `${puntos} de ${META}`;
        if (puntos >= META) { clearInterval(reloj); arena.replaceChildren(crear('span', 'arena-fin', '♥')); ganar(); }
        else if (window.Efectos.quieto) soltar();
      });
    };
    empezar.addEventListener('click', () => { empezar.remove(); soltar(); reloj = setInterval(soltar, 620); });
    return () => clearInterval(reloj);
  }

  function memoria(caja, datos, ganar) {
    const figuras = [['🎄', 'árbol'], ['🎁', 'regalo'], ['⭐', 'estrella'], ['❤️', 'corazón'], ['🔔', 'campana'], ['⛄', 'muñeco de nieve']];
    const rejilla = crear('div', 'memoria');
    const estado = crear('p', 'marcador', '0 de 6 parejas');
    estado.setAttribute('aria-live', 'polite');
    caja.append(estado, rejilla);
    let abiertas = [], hechas = 0, espera = 0;
    mezclar([...figuras, ...figuras]).forEach(([f, nombre], n) => {
      const c = crear('button', 'ficha');
      c.setAttribute('aria-label', `Ficha ${n + 1}, tapada`);
      const cara = crear('span', '', f); cara.setAttribute('aria-hidden', 'true');
      c.append(cara);
      c.addEventListener('click', () => {
        if (abiertas.length === 2 || c.classList.contains('vista')) return;
        c.classList.add('vista'); c.setAttribute('aria-label', `Ficha ${n + 1}, ${nombre}`);
        abiertas.push({ c, f, n });
        if (abiertas.length < 2) return;
        const [a, b] = abiertas;
        if (a.f === b.f) {
          a.c.classList.add('pareja'); b.c.classList.add('pareja'); abiertas = [];
          estado.textContent = `${++hechas} de 6 parejas`;
          if (hechas === 6) ganar();
        } else {
          espera = setTimeout(() => {
            for (const x of [a, b]) { x.c.classList.remove('vista'); x.c.setAttribute('aria-label', `Ficha ${x.n + 1}, tapada`); }
            abiertas = [];
          }, 800);
        }
      });
      rejilla.append(c);
    });
    return () => clearTimeout(espera);
  }

  function preguntas(caja, datos, ganar) {
    const zona = crear('div', 'quiz');
    zona.setAttribute('aria-live', 'polite');
    caja.append(zona);
    const lista = datos.preguntas || [];
    const mostrar = (i) => {
      const q = lista[i];
      zona.replaceChildren(crear('p', 'quiz-n', `Pregunta ${i + 1} de ${lista.length}`), crear('p', 'quiz-p', q.p));
      const opciones = crear('div', 'opciones');
      q.o.forEach((texto) => {
        const b = crear('button', 'opcion', texto);
        b.addEventListener('click', () => {
          [...opciones.children].forEach(x => { x.disabled = true; });
          b.classList.add('elegida');
          const sigue = crear('button', 'boton oscuro', i + 1 < lista.length ? 'Siguiente pregunta' : 'Ver mi premio');
          sigue.addEventListener('click', () => {
            if (i + 1 < lista.length) mostrar(i + 1);
            else { zona.replaceChildren(); ganar(); }
          });
          zona.append(crear('p', 'quiz-r', q.r), sigue);
          sigue.focus();
        });
        opciones.append(b);
      });
      zona.append(opciones);
    };
    if (lista.length) mostrar(0); else ganar();
    return () => {};
  }

  function ruleta(caja, datos, ganar) {
    const ops = datos.opciones || [];
    const n = ops.length, paso = 360 / n;
    const colores = ['#d1405a', '#1e5a4c', '#b67a12', '#2c46a0'];
    const punto = (g, r) => [150 + r * Math.sin(g * Math.PI / 180), 150 - r * Math.cos(g * Math.PI / 180)];
    let svg = '';
    ops.forEach((_, i) => {
      const [x1, y1] = punto(i * paso, 142), [x2, y2] = punto((i + 1) * paso, 142);
      const c = colores[(i === n - 1 && i % 4 === 0) ? 1 : i % 4];
      const [tx, ty] = punto((i + .5) * paso, 90);
      svg += `<path d="M150 150L${x1} ${y1}A142 142 0 0 1 ${x2} ${y2}Z" fill="${c}"/><text x="${tx}" y="${ty}" transform="rotate(${(i + .5) * paso} ${tx} ${ty})">${i + 1}</text>`;
    });
    const zona = crear('div', 'ruleta');
    zona.innerHTML = `<div class="aguja" aria-hidden="true"></div><svg viewBox="0 0 300 300" aria-hidden="true">${svg}<circle cx="150" cy="150" r="22" fill="#ffc65c"/></svg>`;
    const rueda = zona.querySelector('svg');
    const leyenda = crear('ol', 'leyenda');
    ops.forEach(o => leyenda.append(crear('li', '', o)));
    const salida = crear('p', 'marcador'); salida.setAttribute('aria-live', 'polite');
    const girar = crear('button', 'boton oscuro', 'Girar la ruleta');
    caja.append(zona, leyenda, girar, salida);
    let angulo = 0, espera = 0;
    girar.addEventListener('click', () => {
      girar.disabled = true; salida.textContent = 'Girando…';
      const elegido = Math.random() * n | 0;
      angulo += 1800 + ((360 - (elegido + .5) * paso - angulo % 360) + 360) % 360;
      rueda.style.transform = `rotate(${angulo}deg)`;
      espera = setTimeout(() => {
        salida.textContent = `Salió: ${ops[elegido]}`;
        [...leyenda.children].forEach((li, i) => li.classList.toggle('elegida', i === elegido));
        girar.disabled = false; girar.textContent = 'Girar otra vez'; ganar();
      }, window.Efectos.quieto ? 100 : 3300);
    });
    return () => clearTimeout(espera);
  }

  return { rasca, corazones, memoria, preguntas, ruleta };
})();
