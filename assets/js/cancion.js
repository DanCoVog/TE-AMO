/* ─────────────────────────────────────────────────────────────
   NUESTRA CANCIÓN — reproductor flotante compartido
   1. Si existe assets/musica/cancion.mp3 → usa ese archivo.
   2. Si no → incrusta el video de YouTube (necesita la página
      servida por http/https, p. ej. GitHub Pages).
   3. Si nada funciona → muestra un enlace para escucharla.
   Expone window.Cancion = { play, pause, toggle, abrir, cerrar }
   ───────────────────────────────────────────────────────────── */
(function () {
  const cfg = (window.TE_AMO && window.TE_AMO.cancion) || {};
  const ids = cfg.youtube || [];
  const KEY_T = 'teamo-cancion-t';
  const KEY_P = 'teamo-cancion-sonando';

  let modo = null;        // 'mp3' | 'yt' | 'link'
  let audio = null;
  let yt = null;
  let idIdx = 0;
  let sonando = false;
  let quierePlay = false;
  let listo;              // Promise que se resuelve cuando hay reproductor
  let marcarListo;

  /* ── DOM ── */
  const root = document.createElement('div');
  root.className = 'cancion';
  root.innerHTML = `
    <div class="cancion-panel" role="dialog" aria-label="Nuestra canción">
      <div class="cancion-cab">
        <small>Nuestra canción</small>
        <strong>${cfg.titulo || ''}</strong>
        <span>${cfg.artista || ''}</span>
      </div>
      <div class="cancion-player"><div id="cancion-yt"></div></div>
      <div class="cancion-aviso" hidden></div>
      <div class="cancion-ctrl">
        <button type="button" class="cancion-pp" aria-label="Reproducir">
          <svg class="i-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>
          <svg class="i-pause" viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>
        </button>
        <div class="cancion-barra"><i></i></div>
      </div>
      ${cfg.youtubeEnlace ? `<a class="cancion-original" href="https://www.youtube.com/watch?v=${cfg.youtubeEnlace}" target="_blank" rel="noopener">Versión con letra en YouTube ↗</a>` : ''}
    </div>
    <button type="button" class="cancion-btn" aria-label="Abrir nuestra canción" aria-expanded="false">
      <span class="cancion-disco"><span></span></span>
      <span class="cancion-ondas" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
    </button>`;

  const btn = root.querySelector('.cancion-btn');
  const pp = root.querySelector('.cancion-pp');
  const aviso = root.querySelector('.cancion-aviso');
  const barra = root.querySelector('.cancion-barra i');
  const playerBox = root.querySelector('.cancion-player');

  function setSonando(v) {
    sonando = v;
    root.classList.toggle('sonando', v);
    pp.setAttribute('aria-label', v ? 'Pausar' : 'Reproducir');
    try { sessionStorage.setItem(KEY_P, v ? '1' : '0'); } catch (e) {}
  }

  function abrir() { root.classList.add('abierta'); btn.setAttribute('aria-expanded', 'true'); init(); }
  function cerrar() { root.classList.remove('abierta'); btn.setAttribute('aria-expanded', 'false'); }

  btn.addEventListener('click', () => {
    root.classList.remove('invita');
    root.classList.contains('abierta') ? cerrar() : abrir();
  });
  pp.addEventListener('click', () => toggle());

  /* ── Tiempo guardado entre páginas ── */
  function tiempoGuardado() {
    try { return parseFloat(sessionStorage.getItem(KEY_T)) || 0; } catch (e) { return 0; }
  }
  function guardarTiempo() {
    let t = 0;
    if (modo === 'mp3' && audio) t = audio.currentTime;
    if (modo === 'yt' && yt && yt.getCurrentTime) t = yt.getCurrentTime();
    try { sessionStorage.setItem(KEY_T, String(t || 0)); } catch (e) {}
  }
  window.addEventListener('pagehide', guardarTiempo);

  /* ── Progreso ── */
  setInterval(() => {
    let p = 0;
    if (modo === 'mp3' && audio && audio.duration) p = audio.currentTime / audio.duration;
    if (modo === 'yt' && yt && yt.getDuration && yt.getDuration()) p = yt.getCurrentTime() / yt.getDuration();
    barra.style.transform = `scaleX(${p || 0})`;
  }, 500);

  /* ── Detectar MP3 local ── */
  function probarMp3() {
    return new Promise((res) => {
      if (!cfg.mp3) return res(null);
      const a = new Audio();
      let hecho = false;
      const fin = (ok) => { if (hecho) return; hecho = true; res(ok ? a : null); };
      a.preload = 'metadata';
      a.addEventListener('loadedmetadata', () => fin(true), { once: true });
      a.addEventListener('error', () => fin(false), { once: true });
      setTimeout(() => fin(false), 3000);
      a.src = cfg.mp3;
    });
  }

  /* ── YouTube ── */
  function cargarApiYT() {
    return new Promise((res, rej) => {
      if (window.YT && window.YT.Player) return res();
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev && prev(); res(); };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = rej;
      document.head.appendChild(s);
      setTimeout(() => rej(new Error('timeout')), 10000);
    });
  }

  function crearYT() {
    const host = document.getElementById('cancion-yt');
    yt = new YT.Player(host, {
      videoId: ids[idIdx],
      width: '100%',
      height: '100%',
      playerVars: {
        playsinline: 1, rel: 0, modestbranding: 1,
        start: Math.floor(tiempoGuardado()),
        origin: location.origin,
      },
      events: {
        onReady: () => { modo = 'yt'; marcarListo(); if (quierePlay) yt.playVideo(); },
        onStateChange: (e) => {
          if (e.data === 1) setSonando(true);
          if (e.data === 2 || e.data === 0) setSonando(false);
        },
        onError: () => {
          idIdx++;
          if (idIdx < ids.length) { yt.destroy(); playerBox.innerHTML = '<div id="cancion-yt"></div>'; crearYT(); }
          else modoEnlace();
        },
      },
    });
  }

  function modoEnlace() {
    modo = 'link';
    const original = root.querySelector('.cancion-original');
    if (original) original.remove();
    playerBox.hidden = true;
    pp.hidden = true;
    aviso.hidden = false;
    const id = cfg.youtubeEnlace || ids[0];
    const url = id ? `https://www.youtube.com/watch?v=${id}` : '#';
    aviso.innerHTML = `<a href="${url}" target="_blank" rel="noopener">Escúchala en YouTube ↗</a>`;
    marcarListo();
  }

  let iniciado = false;
  function init() {
    if (iniciado) return listo;
    iniciado = true;
    listo = new Promise((r) => (marcarListo = r));
    probarMp3().then((a) => {
      if (a) {
        modo = 'mp3';
        audio = a;
        const original = root.querySelector('.cancion-original');
        if (original) original.remove();
        audio.loop = true;
        playerBox.hidden = true;
        root.classList.add('modo-mp3');
        const t = tiempoGuardado();
        if (t) audio.currentTime = t;
        audio.addEventListener('play', () => setSonando(true));
        audio.addEventListener('pause', () => setSonando(false));
        marcarListo();
        if (quierePlay) audio.play().catch(() => {});
        return;
      }
      if (location.protocol === 'file:' || !ids.length) return modoEnlace();
      cargarApiYT().then(crearYT).catch(modoEnlace);
    });
    return listo;
  }

  function play() {
    quierePlay = true;
    init();
    if (modo === 'mp3') return audio.play().catch(() => {});
    if (modo === 'yt' && yt && yt.playVideo) return yt.playVideo();
  }
  function pause() {
    quierePlay = false;
    if (modo === 'mp3') audio.pause();
    if (modo === 'yt' && yt && yt.pauseVideo) yt.pauseVideo();
  }
  function toggle() { sonando ? pause() : play(); }

  window.Cancion = { play, pause, toggle, abrir, cerrar, init };

  function montar() {
    document.body.appendChild(root);
    // Si venía sonando de otra página, invita a seguir escuchando
    try { if (sessionStorage.getItem(KEY_P) === '1') root.classList.add('invita'); } catch (e) {}
    setTimeout(init, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
  else montar();
})();
