/* Nieve, estrellas, fuegos artificiales, chispas y cajita de música. */
window.Efectos = (() => {
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nieve y estrellas fugaces ---------- */
  const lienzo = document.getElementById('nieve');
  const ctx = lienzo.getContext('2d');
  let copos = [], fugaces = [], ancho = 0, alto = 0, nevando = !quieto, cuadro = 0, antes = 0;

  function medir() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ancho = window.innerWidth; alto = window.innerHeight;
    for (const c of [lienzo, fuegosLienzo]) {
      c.width = ancho * dpr; c.height = alto * dpr;
      c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const cuantos = Math.round(Math.min(150, ancho / 8 + 30));
    copos = Array.from({ length: cuantos }, () => nuevoCopo(Math.random() * alto));
    pintar(0);
  }
  const nuevoCopo = (y = -8) => ({
    x: Math.random() * ancho, y, r: Math.random() * 2.2 + .6,
    v: Math.random() * 28 + 16, f: Math.random() * 6.28
  });

  function pintar(dt) {
    ctx.clearRect(0, 0, ancho, alto);
    ctx.fillStyle = '#fff';
    for (const c of copos) {
      c.y += c.v * dt; c.f += dt; c.x += Math.sin(c.f) * 12 * dt;
      if (c.y > alto + 8) Object.assign(c, nuevoCopo());
      ctx.globalAlpha = .35 + c.r / 5;
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 6.29); ctx.fill();
    }
    fugaces = fugaces.filter(f => f.vida > 0);
    for (const f of fugaces) {
      f.vida -= dt; f.x += f.vx * dt; f.y += f.vy * dt;
      const g = ctx.createLinearGradient(f.x, f.y, f.x - f.vx * .25, f.y - f.vy * .25);
      g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.globalAlpha = Math.min(1, f.vida * 2);
      ctx.strokeStyle = g; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - f.vx * .25, f.y - f.vy * .25); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function bucle(t) {
    const dt = Math.min((t - antes) / 1000 || 0, .05); antes = t;
    pintar(dt);
    cuadro = (nevando || fugaces.length) ? requestAnimationFrame(bucle) : 0;
  }
  const arrancar = () => { if (!cuadro) { antes = performance.now(); cuadro = requestAnimationFrame(bucle); } };

  function nieve(si) { nevando = si; if (si) arrancar(); }
  function estrellaFugaz() {
    if (quieto) return;
    fugaces.push({ x: ancho * (.15 + Math.random() * .35), y: alto * (.08 + Math.random() * .15), vx: 420, vy: 190, vida: 1.1 });
    arrancar();
  }

  /* ---------- Fuegos artificiales en forma de corazón ---------- */
  const fuegosLienzo = document.getElementById('fuegos');
  const fx = fuegosLienzo.getContext('2d');
  let chispasF = [], cuadroF = 0;

  function estallar(x, y, corazon) {
    const color = ['#ffc65c', '#ff6b81', '#8fe3c4', '#a9c4ff'][Math.floor(Math.random() * 4)];
    for (let i = 0; i < 56; i++) {
      const a = (i / 56) * 6.283;
      let vx, vy;
      if (corazon) {
        vx = 16 * Math.sin(a) ** 3 * 11;
        vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 11;
      } else {
        const v = 80 + Math.random() * 120; vx = Math.cos(a) * v; vy = Math.sin(a) * v;
      }
      chispasF.push({ x, y, vx, vy, vida: 1.8, color: corazon ? '#ff6b81' : color });
    }
  }
  function fuegos() {
    if (quieto) return;
    let n = 0;
    const lanzar = () => {
      const corazon = n % 3 === 0;
      estallar(corazon ? ancho / 2 : ancho * (.15 + Math.random() * .7), alto * (corazon ? .25 : .12 + Math.random() * .3), corazon);
      if (!cuadroF) { let t0 = performance.now(); const paso = (t) => {
        const dt = Math.min((t - t0) / 1000, .05); t0 = t;
        fx.clearRect(0, 0, ancho, alto);
        chispasF = chispasF.filter(c => c.vida > 0);
        for (const c of chispasF) {
          c.vida -= dt; c.vx *= .975; c.vy = c.vy * .975 + 40 * dt; c.x += c.vx * dt; c.y += c.vy * dt;
          fx.globalAlpha = Math.max(0, Math.min(1, c.vida)); fx.fillStyle = c.color;
          fx.beginPath(); fx.arc(c.x, c.y, 2.6, 0, 6.29); fx.fill();
        }
        cuadroF = chispasF.length ? requestAnimationFrame(paso) : 0;
        if (!cuadroF) fx.clearRect(0, 0, ancho, alto);
      }; cuadroF = requestAnimationFrame(paso); }
      if (++n < 9) setTimeout(lanzar, 520);
    };
    lanzar();
  }

  /* ---------- Chispas al abrir una casa ---------- */
  function chispas(elemento) {
    if (quieto) return;
    const r = elemento.getBoundingClientRect();
    for (let i = 0; i < 16; i++) {
      const s = document.createElement('i');
      s.className = 'chispa'; s.textContent = i % 3 ? '✦' : '♥';
      s.style.left = r.left + r.width / 2 + 'px'; s.style.top = r.top + r.height * .6 + 'px';
      document.body.append(s);
      const a = Math.random() * 6.28, d = 45 + Math.random() * 70;
      s.animate([
        { transform: 'translate(-50%,-50%) scale(.9)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d - 30}px)) scale(1.3)`, opacity: 0 }
      ], { duration: 650 + Math.random() * 350, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).onfinish = () => s.remove();
    }
  }

  /* ---------- Cajita de música (melodías de dominio público) ---------- */
  const N = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
  const leer = (s) => s.split(' ').map(x => { const [n, d] = x.split(':'); return [N[n], +d]; });
  const NOCHE_DE_PAZ = leer('G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:3');
  const CAMPANAS = leer('E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4');

  let audio = null, volumen = null, sonando = false, reloj = 0, siguiente = 0, i = 0, tema = 0;

  function nota(f, cuando, dur, fuerza = .22) {
    for (const [mult, v] of [[1, fuerza], [2.01, fuerza * .28], [3.98, fuerza * .09]]) {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'sine'; o.frequency.value = f * mult;
      g.gain.setValueAtTime(0.0001, cuando);
      g.gain.exponentialRampToValueAtTime(v, cuando + .012);
      g.gain.exponentialRampToValueAtTime(0.0001, cuando + dur + .9);
      o.connect(g).connect(volumen); o.start(cuando); o.stop(cuando + dur + 1);
    }
  }
  function programar() {
    const temas = [[NOCHE_DE_PAZ, .62], [CAMPANAS, .3]];
    while (siguiente < audio.currentTime + .4) {
      const [melodia, pulso] = temas[tema];
      const [f, d] = melodia[i];
      nota(f, siguiente, d * pulso);
      siguiente += d * pulso;
      if (++i >= melodia.length) { i = 0; tema = (tema + 1) % temas.length; siguiente += 1.6; }
    }
  }
  async function musica(si) {
    if (si) {
      const Contexto = window.AudioContext || window.webkitAudioContext;
      if (!Contexto) return false;
      if (!audio) { audio = new Contexto(); volumen = audio.createGain(); volumen.connect(audio.destination); }
      await audio.resume();
      volumen.gain.value = .8;
      siguiente = audio.currentTime + .1; sonando = true;
      clearInterval(reloj); reloj = setInterval(programar, 100); programar();
    } else {
      sonando = false; clearInterval(reloj);
      if (audio) { volumen.gain.setTargetAtTime(0, audio.currentTime, .05); setTimeout(() => { if (!sonando) audio.suspend(); }, 250); }
    }
    return sonando;
  }
  function campanita() {
    if (!sonando) return;
    [N.C5, N.E5, N.G5, N.C5 * 2].forEach((f, k) => nota(f, audio.currentTime + k * .07, .15, .16));
  }
  document.addEventListener('visibilitychange', () => {
    if (!audio || !sonando) return;
    if (document.hidden) { clearInterval(reloj); audio.suspend(); }
    else { audio.resume().then(() => { siguiente = audio.currentTime + .1; clearInterval(reloj); reloj = setInterval(programar, 100); }); }
  });

  let anchoPrevio = window.innerWidth, espera = 0;
  window.addEventListener('resize', () => {
    clearTimeout(espera);
    espera = setTimeout(() => { if (window.innerWidth !== anchoPrevio || Math.abs(window.innerHeight - alto) > 120) { anchoPrevio = window.innerWidth; medir(); } }, 200);
  });
  medir();
  if (nevando) arrancar();

  return { quieto, nieve, estaNevando: () => nevando, estrellaFugaz, fuegos, chispas, musica, campanita };
})();
