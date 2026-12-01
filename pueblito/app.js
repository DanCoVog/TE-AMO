(() => {
  const R = window.REGALO, D = window.Dibujos, E = window.Efectos;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const crear = (etiqueta, clase, texto) => {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    if (etiqueta === 'button') e.type = 'button';
    return e;
  };

  /* ---------- Fecha (con modo ensayo: ?ensayo=12) ---------- */
  const pedido = Number(new URLSearchParams(location.search).get('ensayo'));
  const ensayo = Number.isInteger(pedido) && pedido >= 1 && pedido <= 26 ? pedido : 0;
  const inicio = Date.now();
  const ahora = () => ensayo ? new Date(new Date(R.anio, 11, ensayo, 10).getTime() + Date.now() - inicio) : new Date();
  const seEnciende = (dia) => new Date(R.anio, 11, dia);
  const NAVIDAD = new Date(R.anio, 11, 25);           // la medianoche del 24
  const disponible = (dia) => ahora() >= seEnciende(dia);

  /* ---------- Memoria del celular ---------- */
  const CLAVE = `pueblito-${R.anio}${ensayo ? '-ensayo' : ''}`;
  let guardado = { abiertas: [], canjeados: [], ganados: [] };
  try { Object.assign(guardado, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (_) { /* sin memoria */ }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(guardado)); } catch (_) { /* sin memoria */ } };
  const abierta = (d) => guardado.abiertas.includes(d);

  /* ---------- Avance compartido (el modo ensayo nunca sale del celular) ---------- */
  const nube = ensayo ? null : window.Nube;
  const PREFIJO = `pueblito:${R.anio}:`;
  const enNube = (lista, d) => `${PREFIJO}${lista}:${d}`;
  const crearEnNube = (lista, d) => nube?.crear({ [enNube(lista, d)]: true });
  const guardarCanje = (d, usado) => nube?.guardar({ [enNube('canjeados', d)]: usado });

  /* ---------- Textos y dibujos ---------- */
  $$('[data-para]').forEach(e => { e.textContent = R.paraQuien; });
  $$('[data-de]').forEach(e => { e.textContent = R.deParte; });
  document.body.insertAdjacentHTML('afterbegin', D.defs);
  $('#montes').innerHTML = D.montes();
  $('#guirnalda').innerHTML = D.guirnalda();
  $('#trineo').innerHTML = D.trineo;

  const CALLES = [['Calle del Primer Abrazo', 1, 6], ['Callejón de las Risas', 7, 12], ['Plaza de las Velitas', 13, 18], ['Subida de la Nochebuena', 19, 23]];
  for (const [nombre, desde, hasta] of CALLES) {
    const calle = crear('div', 'calle');
    calle.append(crear('h3', '', nombre));
    const fila = crear('ul', 'casas');
    for (let d = desde; d <= hasta; d++) {
      const li = crear('li');
      const b = crear('button', 'casa');
      b.dataset.dia = d;
      b.innerHTML = D.casa(d);
      b.append(crear('span', 'numero', String(d)), crear('span', 'estado'));
      li.append(b); fila.append(li);
    }
    calle.append(fila);
    $('#calles').append(calle);
  }
  const grande = crear('button', 'casa mansion');
  grande.dataset.dia = 24;
  grande.innerHTML = D.casaGrande();
  grande.append(crear('span', 'numero', '24'), crear('span', 'estado'));
  $('#casa-grande').append(grande);

  for (let d = 1; d <= 24; d++) $('#bombillos').append(crear('li'));

  /* ---------- Estados de las casas ---------- */
  const proximoPendiente = () => {
    const hoy = Math.min(24, ahora() >= seEnciende(1) ? Math.floor((ahora() - seEnciende(1)) / 864e5) + 1 : 0);
    if (!hoy) return 0;
    if (!abierta(hoy)) return hoy;
    for (let d = 1; d <= hoy; d++) if (!abierta(d)) return d;
    return 0;
  };

  function pintarEstados() {
    const t = ahora();
    $$('.casa').forEach(b => {
      const d = +b.dataset.dia;
      const lista = disponible(d), vista = lista && abierta(d);
      const hoy = t.getFullYear() === R.anio && t.getMonth() === 11 && t.getDate() === d;
      b.classList.toggle('dormida', !lista);
      b.classList.toggle('lista', lista && !vista);
      b.classList.toggle('vista', vista);
      b.classList.toggle('hoy', hoy);
      const estado = !lista ? 'Duerme' : vista ? 'Abierta' : hoy ? 'Es hoy' : 'Ábreme';
      $('.estado', b).textContent = estado;
      b.setAttribute('aria-label', `Casa ${d}, ${d} de diciembre. ${!lista ? 'Todavía no se puede abrir' : vista ? 'Ya abierta' : 'Lista para abrir'}`);
    });
    const n = guardado.abiertas.filter(disponible).length;
    $$('#bombillos li').forEach((li, i) => li.classList.toggle('encendido', abierta(i + 1) && disponible(i + 1)));
    $('#avance').textContent = n === 0 ? 'Tu guirnalda tiene 24 bombillos. Cada casa que abras prende uno.' : n === 24 ? 'Encendiste las 24. El pueblo entero brilla por ti.' : `Llevas ${n} de 24 bombillos encendidos.`;
    const nv = vales().filter(d => !guardado.canjeados.includes(d)).length;
    $('#n-vales').textContent = nv;
    $('#btn-vales').setAttribute('aria-label', `Mis vales, ${nv} sin usar`);
    const p = proximoPendiente();
    $('#btn-hoy').textContent = p ? `Abrir la casa ${p}` : 'Pasear por el pueblo';
    $('#grande-sub').textContent = disponible(24) ? 'Ya está encendida. Entra.' : 'Se enciende el 24 de diciembre.';
  }

  /* ---------- Relojes ---------- */
  const partes = (ms) => {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
  };
  const ponerCifras = (caja, ms) => {
    const p = partes(ms);
    for (const k in p) { const e = $(`[data-u="${k}"]`, caja); const v = String(p[k]).padStart(2, '0'); if (e.textContent !== v) e.textContent = v; }
  };
  let encendidas = -1;
  function tic() {
    const t = ahora();
    let n = 0; while (n < 24 && t >= seEnciende(n + 1)) n++;
    if (n !== encendidas) {
      const habia = encendidas; encendidas = n; pintarEstados();
      if (habia >= 0 && n > habia) { avisar(`Se acaba de encender la casa ${n}.`); E.estrellaFugaz(); }
    }
    const titulo = $('#reloj-titulo'), cifras = $('#cifras-proxima');
    let texto;
    if (n < 24) {
      texto = n === 0 ? 'La primera casa se enciende en' : `La casa ${n + 1} se enciende en`;
      ponerCifras(cifras, seEnciende(n + 1) - t); cifras.hidden = false;
    } else if (t < NAVIDAD) {
      texto = 'Todo el pueblo está encendido. Navidad llega en';
      ponerCifras(cifras, NAVIDAD - t); cifras.hidden = false;
    } else { texto = '¡Feliz Navidad!'; cifras.hidden = true; }
    if (titulo.textContent !== texto) titulo.textContent = texto;
    const faltaNavidad = NAVIDAD - t;
    $('#t-nochebuena').textContent = faltaNavidad > 0 ? 'Para la medianoche de Nochebuena faltan' : '¡Ya es Navidad!';
    ponerCifras($('#cifras-navidad'), faltaNavidad);
    // reloj de la torre
    const h = $('#aguja-h'), m = $('#aguja-m');
    h.setAttribute('transform', `rotate(${(t.getHours() % 12) * 30 + t.getMinutes() / 2} 150 105)`);
    m.setAttribute('transform', `rotate(${t.getMinutes() * 6} 150 105)`);
    // tiempo juntos
    if (/^\d{4}-\d{2}-\d{2}$/.test(R.desde)) {
      const [a, mm, dd] = R.desde.split('-').map(Number);
      const dias = Math.floor((t - new Date(a, mm - 1, dd)) / 864e5);
      if (dias >= 0) { $('#juntos').hidden = false; $('#juntos').textContent = `Y llevamos ${dias.toLocaleString('es-CO')} días juntos.`; }
    }
  }

  /* ---------- Avisos ---------- */
  let apagarAviso = 0;
  function avisar(texto) {
    const t = $('#toast');
    // si hay una ventana abierta, el aviso va dentro para que se vea
    const ventana = $$('dialog').find(d => d.open);
    (ventana || document.body).append(t);
    t.textContent = texto; t.classList.add('visible');
    clearTimeout(apagarAviso); apagarAviso = setTimeout(() => t.classList.remove('visible'), 3600);
  }

  const faltan = (ms) => {
    const p = partes(ms);
    if (p.d) return `${p.d} ${p.d === 1 ? 'día' : 'días'} y ${p.h} h`;
    if (p.h) return `${p.h} h y ${p.m} min`;
    return p.m ? `${p.m} min y ${p.s} s` : `${p.s} segundos`;
  };

  /* ---------- Ventana de cada casa ---------- */
  const carta = $('#carta');
  let apagarJuego = null, abriendo = false;

  function pulsarCasa(boton) {
    const d = +boton.dataset.dia;
    if (abriendo) return;
    if (!disponible(d)) {
      boton.classList.remove('temblor'); void boton.offsetWidth; boton.classList.add('temblor');
      avisar(`Todavía no, ${R.paraQuien}. La casa ${d} se enciende en ${faltan(seEnciende(d) - ahora())}.`);
      return;
    }
    if (abierta(d)) { mostrarCarta(d); return; }
    abriendo = true;
    guardado.abiertas.push(d); guardar(); crearEnNube('abiertas', d); pintarEstados();
    boton.classList.add('abriendo');
    E.chispas(boton); E.campanita();
    setTimeout(() => {
      boton.classList.remove('abriendo'); abriendo = false;
      mostrarCarta(d);
      if (d === 24) E.fuegos();
    }, E.quieto ? 60 : 820);
  }

  function mostrarCarta(d) {
    const dato = R.dias[d - 1];
    const cuerpo = $('#carta-cuerpo');
    apagarJuego?.(); apagarJuego = null;
    cuerpo.replaceChildren();
    carta.className = `tipo-${dato.tipo}`;
    $('#carta-fecha').textContent = `${d} de diciembre`;
    $('#carta-titulo').textContent = dato.titulo;

    if (dato.foto) {
      const img = crear('img', 'foto'); img.src = dato.foto; img.alt = `Foto: ${dato.titulo}`; img.loading = 'lazy';
      img.addEventListener('error', () => img.remove());
      cuerpo.append(img);
    }

    if (dato.tipo === 'vale') {
      const v = crear('div', 'vale');
      v.append(crear('p', 'vale-sello', 'Vale por'), crear('p', 'vale-titulo', dato.titulo), crear('p', '', dato.texto), crear('p', 'firma', R.deParte));
      cuerpo.append(v, botonCanje(d, () => mostrarCarta(d)));
      cuerpo.append(crear('p', 'pista', 'Queda guardado en «Mis vales».'));
    } else if (dato.tipo === 'cancion') {
      const disco = crear('div', 'disco'); disco.setAttribute('aria-hidden', 'true'); disco.append(crear('span', '', '♥'));
      const a = crear('a', 'boton oscuro', 'Escuchar la canción');
      a.href = dato.enlace || `https://www.youtube.com/results?search_query=${encodeURIComponent(`${dato.cancion} ${dato.artista}`)}`;
      a.target = '_blank'; a.rel = 'noopener';
      a.addEventListener('click', () => ponerMusica(false));
      cuerpo.append(disco, crear('p', 'cancion', dato.cancion), crear('p', 'artista', dato.artista), crear('p', 'mano', dato.texto), a);
    } else if (dato.tipo === 'juego') {
      cuerpo.append(crear('p', '', dato.texto));
      const caja = crear('div', 'juego');
      const premio = crear('div', 'premio'); premio.hidden = true; premio.setAttribute('role', 'status');
      cuerpo.append(caja, premio);
      const mostrarPremio = () => {
        premio.hidden = false;
        premio.replaceChildren(crear('p', 'mano', dato.premio));
        if (dato.juego !== 'ruleta') {
          const otra = crear('button', 'enlace', 'Jugar otra vez');
          otra.addEventListener('click', () => { premio.hidden = true; jugar(); });
          premio.append(otra);
        }
      };
      const jugar = () => {
        apagarJuego?.(); caja.replaceChildren();
        apagarJuego = window.Juegos[dato.juego](caja, dato, () => {
          if (!guardado.ganados.includes(d)) { guardado.ganados.push(d); guardar(); crearEnNube('ganados', d); }
          mostrarPremio(); E.campanita(); E.chispas(premio);
        });
      };
      if (!window.Juegos[dato.juego]) caja.append(crear('p', '', 'Este juego no existe. Revisa config.js.'));
      else if (guardado.ganados.includes(d) && dato.juego !== 'ruleta') mostrarPremio();
      else jugar();
    } else {
      const texto = crear('div', 'mano');
      String(dato.texto).split(/\n+/).forEach((linea, i) => { const p = crear('p', '', linea); p.style.setProperty('--i', i); texto.append(p); });
      cuerpo.append(texto, crear('p', 'firma', R.deParte));
      if (d === 24) {
        const otra = crear('button', 'boton oscuro', 'Ver los fuegos otra vez');
        otra.addEventListener('click', () => { carta.close(); E.fuegos(); });
        cuerpo.append(otra);
      }
    }

    const nav = crear('div', 'paso');
    for (const [destino, rotulo] of [[d - 1, 'Casa anterior'], [d + 1, 'Casa siguiente']]) {
      if (destino >= 1 && destino <= 24 && abierta(destino) && disponible(destino)) {
        const b = crear('button', 'enlace', rotulo);
        b.addEventListener('click', () => { mostrarCarta(destino); $('#carta-titulo').focus(); });
        nav.append(b);
      }
    }
    if (nav.children.length) cuerpo.append(nav);

    if (!carta.open) carta.showModal();
    $('.papel', carta).scrollTop = 0;
    $('#carta-titulo').focus({ preventScroll: true });
  }

  /* ---------- Vales ---------- */
  function vales() { return R.dias.map((x, i) => i + 1).filter(d => R.dias[d - 1].tipo === 'vale' && abierta(d) && disponible(d)); }

  function botonCanje(d, repintar) {
    const caja = crear('div', 'canje');
    const dato = R.dias[d - 1];
    if (guardado.canjeados.includes(d)) {
      const deshacer = crear('button', 'enlace', 'Marcar como no usado');
      deshacer.addEventListener('click', () => { guardado.canjeados = guardado.canjeados.filter(x => x !== d); guardar(); guardarCanje(d, false); pintarEstados(); repintar(); });
      caja.append(crear('p', 'usado', 'Canjeado'), deshacer);
    } else {
      const a = crear('a', 'boton oscuro', 'Canjear por WhatsApp');
      const numero = String(R.whatsapp).replace(/\D/g, '');
      const mensaje = `Quiero canjear mi vale del ${d} de diciembre: ${dato.titulo}`;
      a.href = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
      a.target = '_blank'; a.rel = 'noopener';
      a.addEventListener('click', () => setTimeout(() => { guardado.canjeados.push(d); guardar(); guardarCanje(d, true); pintarEstados(); repintar(); }, 300));
      caja.append(a);
    }
    return caja;
  }

  function pintarVales() {
    const cuerpo = $('#vales-cuerpo');
    const lista = vales();
    cuerpo.replaceChildren();
    if (!lista.length) {
      cuerpo.append(crear('p', 'vacio', 'Aún no tienes vales. Aparecen cuando abres ciertas casas.'));
      return;
    }
    for (const d of lista) {
      const v = crear('article', 'vale mini' + (guardado.canjeados.includes(d) ? ' gastado' : ''));
      v.append(crear('p', 'vale-sello', `${d} de diciembre`), crear('h4', 'vale-titulo', R.dias[d - 1].titulo), crear('p', '', R.dias[d - 1].texto), botonCanje(d, pintarVales));
      cuerpo.append(v);
    }
  }

  /* ---------- Controles ---------- */
  $$('.casa').forEach(b => b.addEventListener('click', () => pulsarCasa(b)));
  $$('dialog').forEach(dlg => {
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-cerrar]')) dlg.close(); });
    dlg.addEventListener('close', () => {
      if (dlg === carta) { apagarJuego?.(); apagarJuego = null; $('#carta-cuerpo').replaceChildren(); }
      document.body.append($('#toast'));
    });
  });
  $('#btn-vales').addEventListener('click', () => { pintarVales(); $('#vales').showModal(); $('#vales-titulo').focus(); });

  const irA = (el, bloque = 'start') => el.scrollIntoView({ behavior: E.quieto ? 'auto' : 'smooth', block: bloque });
  $('#btn-hoy').addEventListener('click', () => {
    const p = proximoPendiente();
    const destino = p ? $(`.casa[data-dia="${p}"]`) : $('#pueblo');
    irA(destino, p ? 'center' : 'start');
    destino.focus({ preventScroll: true });
    if (p) setTimeout(() => pulsarCasa(destino), E.quieto ? 80 : 900);
  });
  $('.saltar').addEventListener('click', (e) => { e.preventDefault(); irA($('#pueblo')); $('#pueblo').focus({ preventScroll: true }); });

  async function ponerMusica(si) {
    const b = $('#btn-musica');
    const sonando = await E.musica(si);
    b.setAttribute('aria-pressed', String(sonando));
    b.setAttribute('aria-label', sonando ? 'Quitar música' : 'Poner música');
    if (si && !sonando) avisar('Este celular no deja reproducir la música.');
  }
  $('#btn-musica').addEventListener('click', () => ponerMusica($('#btn-musica').getAttribute('aria-pressed') !== 'true'));

  function ponerNieve(si) {
    E.nieve(si);
    document.body.classList.toggle('pausado', !si);
    const b = $('#btn-nieve');
    b.setAttribute('aria-pressed', String(si));
    b.setAttribute('aria-label', si ? 'Pausar la nieve' : 'Activar la nieve');
  }
  ponerNieve(E.estaNevando());
  $('#btn-nieve').addEventListener('click', () => ponerNieve(!E.estaNevando()));

  const deseos = ['Pide un deseo. Yo ya pedí el mío: tú.', 'Deseo pedido. La luna guarda el secreto.', 'La luna dice que alguien te está pensando.'];
  let deseo = 0;
  $('#luna').addEventListener('click', () => { E.estrellaFugaz(); avisar(deseos[deseo++ % deseos.length]); });

  if (ensayo) {
    const aviso = $('#aviso-ensayo');
    aviso.hidden = false;
    aviso.append(`Ensayo: día ${ensayo}`);
    const borrar = crear('button', 'enlace', 'Reiniciar');
    borrar.addEventListener('click', () => { try { localStorage.removeItem(CLAVE); } catch (_) { /* nada */ } location.reload(); });
    const salir = crear('a', 'enlace', 'Salir'); salir.href = location.pathname;
    aviso.append(borrar, salir);
  }

  tic();
  setInterval(tic, 1000);

  nube?.alVolver(async () => {
    const listas = ['abiertas', 'ganados', 'canjeados'];
    const mios = {};
    for (const lista of listas) for (const d of guardado[lista]) mios[enNube(lista, d)] = true;
    await nube.crear(mios);
    const remoto = await nube.leer(PREFIJO);
    if (!remoto) return;
    const antes = JSON.stringify(guardado);
    for (const lista of listas) {
      for (let d = 1; d <= 24; d++) {
        const valor = remoto[enNube(lista, d)];
        const esta = guardado[lista].includes(d);
        if (valor === true && !esta) guardado[lista].push(d);
        if (valor === false && esta) guardado[lista] = guardado[lista].filter(x => x !== d);
      }
    }
    if (JSON.stringify(guardado) === antes) return;
    guardar(); pintarEstados();
    if ($('#vales').open) pintarVales();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tic(); });

  /* ---------- Nota que se ilumina ---------- */
  const nota = $('#nota-texto');
  R.nota.split(' ').forEach(p => nota.append(crear('span', 'palabra', p), ' '));

  /* ---------- Animaciones (si GSAP no carga, todo se ve igual) ---------- */
  if (!window.gsap || !window.ScrollTrigger) return;
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.luna', { y: 60, autoAlpha: 0, duration: 1.1 })
      .from('.linea > span', { yPercent: 110, duration: .8, stagger: .12 }, '-=.8')
      .from('.para, .entrada, .reloj, .portada .botones', { y: 18, autoAlpha: 0, duration: .5, stagger: .08 }, '-=.45')
      .from('.foco', { opacity: 0, duration: .25, stagger: .025 }, '-=.6');
    const alBajar = { trigger: '.portada', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.m1', { yPercent: 16, ease: 'none', scrollTrigger: alBajar });
    gsap.to('.m2', { yPercent: 8, ease: 'none', scrollTrigger: { ...alBajar } });
    gsap.to('.luna', { y: 140, ease: 'none', scrollTrigger: { ...alBajar } });
    gsap.fromTo('.trineo', { x: () => -260 }, { x: () => window.innerWidth + 260, y: -70, duration: 14, ease: 'none', repeat: -1, repeatDelay: 9, delay: 2.5 });
    gsap.from('#cifras-navidad > span', { y: 26, autoAlpha: 0, duration: .5, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: '.nochebuena', start: 'top 75%' } });
    $$('.calle').forEach(c => gsap.from($$('li', c), { y: 34, opacity: 0, duration: .5, stagger: .06, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 85%', once: true } }));
    gsap.fromTo('.palabra', { opacity: .14 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.nota', start: 'top 70%', end: 'center 45%', scrub: true } });
    gsap.from('#casa-grande', { scale: .9, autoAlpha: 0, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.grande', start: 'top 70%', once: true } });
    // el botón de nieve también detiene el trineo
    const trineo = gsap.getTweensOf('.trineo')[0];
    const observar = new MutationObserver(() => trineo.paused(document.body.classList.contains('pausado')));
    observar.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return () => observar.disconnect();
  });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
