/* Todos los dibujos del pueblo, hechos con SVG. */
window.Dibujos = (() => {
  const PAREDES = ['#a83e55', '#2f6f78', '#c27a3c', '#5159a6', '#3f7a58', '#85619e', '#b8903a', '#9c4f3f'];
  const TECHOS = ['#35264f', '#6d2438', '#1f3f56', '#4a2f2a'];

  const pino = (x, y, e, c = '#1e5a4c') => `<g transform="translate(${x} ${y}) scale(${e})">
    <rect x="-2" y="-6" width="4" height="8" fill="#3b2a24"/>
    <path d="M0-46L13-26H6L17-10H9L20-4H-20L-9-10H-17L-6-26H-13Z" fill="${c}"/>
    <path d="M0-46L7-35Q0-31-7-35Z" fill="#eef3ff"/></g>`;

  function ventana(x, y, w, h, redonda) {
    const forma = redonda
      ? `M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}Z`
      : `M${x} ${y}h${w}v${h}h${-w}Z`;
    return `<path class="luz" d="${forma}"/>
      <path d="${forma}" fill="none" stroke="#f4e7d3" stroke-width="2.5"/>
      <path d="M${x + w / 2} ${y + 1}V${y + h}M${x} ${y + h * 0.58}H${x + w}" stroke="#f4e7d3" stroke-width="1.5"/>
      <path d="M${x - 3} ${y + h + 1}h${w + 6}" stroke="#eef3ff" stroke-width="3.500" stroke-linecap="round"/>`;
  }

  /* Cada día tiene una casa distinta, siempre la misma para ese día. */
  function casa(dia) {
    const pared = PAREDES[(dia * 3) % PAREDES.length];
    const techo = TECHOS[(dia * 5 + 1) % TECHOS.length];
    const forma = (dia * 7) % 4;
    const base = 142;
    const alto = [62, 72, 56, 68][(dia + forma) % 4];
    const arriba = base - alto;

    let tejado, nieve, cumbre;
    if (forma === 0) {            // dos aguas
      cumbre = arriba - 36;
      tejado = `M10 ${arriba + 4}L60 ${cumbre}L110 ${arriba + 4}Z`;
      nieve = `M10 ${arriba + 4}L60 ${cumbre}L110 ${arriba + 4}L100 ${arriba + 2}Q92 ${arriba - 14} 84 ${arriba - 10}Q74 ${arriba - 24} 66 ${arriba - 22}Q60 ${arriba - 34} 50 ${arriba - 20}Q40 ${arriba - 22} 34 ${arriba - 9}Q24 ${arriba - 12} 20 ${arriba + 2}Z`;
    } else if (forma === 1) {     // puntiagudo
      cumbre = arriba - 50;
      tejado = `M16 ${arriba + 4}L60 ${cumbre}L104 ${arriba + 4}Z`;
      nieve = `M60 ${cumbre}L80 ${arriba - 24}Q72 ${arriba - 28} 68 ${arriba - 20}Q61 ${arriba - 30} 55 ${arriba - 21}Q48 ${arriba - 29} 40 ${arriba - 24}Z`;
    } else if (forma === 2) {     // mansarda
      cumbre = arriba - 34;
      tejado = `M12 ${arriba + 3}L26 ${cumbre}H94L108 ${arriba + 3}Z`;
      nieve = `M24 ${cumbre + 4}Q24 ${cumbre - 4} 34 ${cumbre - 3}H88Q98 ${cumbre - 2} 96 ${cumbre + 5}Q88 ${cumbre + 11} 80 ${cumbre + 5}Q70 ${cumbre + 13} 60 ${cumbre + 5}Q48 ${cumbre + 12} 40 ${cumbre + 5}Q32 ${cumbre + 11} 24 ${cumbre + 4}Z`;
    } else {                      // cúpula
      cumbre = arriba - 38;
      tejado = `M14 ${arriba + 3}Q18 ${cumbre} 60 ${cumbre}Q102 ${cumbre} 106 ${arriba + 3}Z`;
      nieve = `M27 ${cumbre + 17}Q38 ${cumbre - 1} 60 ${cumbre}Q84 ${cumbre + 1} 93 ${cumbre + 17}Q84 ${cumbre + 14} 78 ${cumbre + 20}Q70 ${cumbre + 11} 60 ${cumbre + 17}Q49 ${cumbre + 11} 42 ${cumbre + 20}Q36 ${cumbre + 13} 27 ${cumbre + 17}Z`;
    }

    const puertaX = dia % 2 ? 26 : 72;
    const venX = dia % 2 ? 66 : 30;
    const redonda = dia % 3 === 0;
    const bombillos = [20, 33, 46, 59, 72, 85, 98].map((x, i) =>
      `<circle class="bombillo b${i % 3}" cx="${x}" cy="${arriba + 8 + (i % 2) * 2}" r="2.4"/>`).join('');

    return `<svg viewBox="0 0 120 156" aria-hidden="true" focusable="false">
      <ellipse class="halo" cx="60" cy="${arriba + 30}" rx="60" ry="58" fill="url(#g-halo)"/>
      <g class="humo" fill="#cdd8f5"><circle cx="86" cy="${cumbre + 2}" r="4"/><circle cx="89" cy="${cumbre - 6}" r="5"/><circle cx="85" cy="${cumbre - 15}" r="6"/></g>
      <rect x="80" y="${cumbre + 8}" width="12" height="${arriba - cumbre}" fill="#6b3b39"/>
      <rect x="78" y="${cumbre + 5}" width="16" height="5" rx="2.5" fill="#eef3ff"/>
      <rect x="18" y="${arriba}" width="84" height="${alto}" fill="${pared}"/>
      <path d="M18 ${arriba}h84v10H18Z" fill="#000" opacity=".18"/>
      <path d="${tejado}" fill="${techo}"/>
      <path d="${nieve}" fill="#eef3ff"/>
      <path d="M18 ${arriba + 6}Q39 ${arriba + 13} 60 ${arriba + 7}T102 ${arriba + 7}" fill="none" stroke="#12332c" stroke-width="1"/>
      ${bombillos}
      ${ventana(venX - 4, arriba + 18, 28, 26, redonda)}
      <path d="M${puertaX} ${base}V${base - 30}a11 11 0 0 1 22 0V${base}Z" class="hueco"/>
      <g class="puerta" style="transform-origin:${puertaX}px ${base}px">
        <path d="M${puertaX} ${base}V${base - 30}a11 11 0 0 1 22 0V${base}Z" fill="#5a3327" stroke="#f4e7d3" stroke-width="1.5"/>
        <circle cx="${puertaX + 11}" cy="${base - 26}" r="6" fill="none" stroke="#2f8266" stroke-width="3.500"/>
        <circle cx="${puertaX + 11}" cy="${base - 20}" r="2" fill="#d1405a"/>
        <circle cx="${puertaX + 17}" cy="${base - 12}" r="1.8" fill="#ffc65c"/>
      </g>
      <path d="M4 ${base + 5}Q22 ${base - 6} 44 ${base}Q66 ${base - 3} 80 ${base + 1}Q104 ${base - 7} 116 ${base + 5}Q116 ${base + 12} 104 ${base + 12}H16Q4 ${base + 12} 4 ${base + 5}Z" fill="#eef3ff"/>
      ${dia % 2 ? pino(108, base + 3, .62) : pino(12, base + 3, .55, '#25705c')}
    </svg>`;
  }

  function casaGrande() {
    const v = (x, y, w, h) => ventana(x, y, w, h, true);
    const bombillos = Array.from({ length: 19 }, (_, i) =>
      `<circle class="bombillo b${i % 3}" cx="${52 + i * 11}" cy="${172 + (i % 2) * 3}" r="3"/>`).join('');
    return `<svg viewBox="0 0 300 280" aria-hidden="true" focusable="false">
      <ellipse class="halo" cx="150" cy="160" rx="150" ry="125" fill="url(#g-halo)"/>
      <rect x="120" y="70" width="60" height="100" fill="#8f3350"/>
      <path d="M112 74L150 18L188 74Z" fill="#35264f"/>
      <path d="M150 18L165 40Q158 38 155 45Q149 36 143 44Q139 38 135 40Z" fill="#eef3ff"/>
      <path class="estrella" d="M150 0l4 10 11 1-8 7 2 11-9-6-9 6 2-11-8-7 11-1z" fill="#ffc65c"/>
      <circle cx="150" cy="105" r="19" fill="#f4e7d3" stroke="#35264f" stroke-width="4"/>
      <path id="aguja-h" d="M150 105V95" stroke="#35264f" stroke-width="3" stroke-linecap="round"/>
      <path id="aguja-m" d="M150 105V90" stroke="#35264f" stroke-width="1.800" stroke-linecap="round"/>
      <rect x="45" y="164" width="210" height="96" fill="#a83e55"/>
      <path d="M28 170L76 126H224L272 170Z" fill="#35264f"/>
      <path d="M72 130Q76 121 90 123H214Q228 122 228 131Q216 140 205 132Q190 143 175 132Q160 142 146 132Q130 143 115 132Q100 141 90 133Q80 140 72 130Z" fill="#eef3ff"/>
      ${bombillos}
      ${v(62, 190, 30, 40)}${v(100, 190, 30, 40)}${v(170, 190, 30, 40)}${v(208, 190, 30, 40)}${v(138, 132, 24, 26)}
      <path class="hueco" d="M132 260V212a18 18 0 0 1 36 0V260Z"/>
      <g class="puerta" style="transform-origin:132px 260px">
        <path d="M132 260V212a18 18 0 0 1 36 0V260Z" fill="#5a3327" stroke="#f4e7d3" stroke-width="2"/>
        <circle cx="150" cy="217" r="10" fill="none" stroke="#2f8266" stroke-width="5.500"/>
        <path d="M144 228l6-3 6 3-2 7-4-5-4 5z" fill="#d1405a"/>
      </g>
      <path d="M0 264Q40 246 92 258Q150 250 210 259Q262 246 300 264V280H0Z" fill="#eef3ff"/>
      ${pino(24, 262, 1.5)}${pino(278, 263, 1.7, '#25705c')}
    </svg>`;
  }

  function montes() {
    const lucecitas = [[90, 196], [150, 214], [262, 190], [520, 224], [575, 205], [700, 232], [905, 188], [980, 212], [1100, 200]]
      .map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-11 0V-12L0-22L11-12V0Z" fill="#0f1c47"/><path d="M-12-12L0-23L12-12" fill="none" stroke="#c9d6f7" stroke-width="3"/><rect x="-4" y="-10" width="8" height="7" fill="#ffc65c"/></g>`).join('');
    const bosque = (lista) => lista.map(([x, y, e]) => pino(x, y, e, '#14403a')).join('');
    return `
      <svg class="monte m1" viewBox="0 0 1200 320" preserveAspectRatio="xMidYMax slice"><path d="M0 220L170 80L300 175L450 50L640 200L800 90L960 185L1080 100L1200 170V320H0Z" fill="#243a7c"/><path d="M450 50L505 93L478 88L462 108L442 86L405 100ZM170 80L215 117L188 112L170 128L150 108L130 113ZM800 90L842 124L815 120L800 135L782 117L762 121Z" fill="#dfe8ff"/></svg>
      <svg class="monte m2" viewBox="0 0 1200 320" preserveAspectRatio="xMidYMax slice"><path d="M0 215Q150 140 330 205T680 215T960 175T1200 205V320H0Z" fill="#7f95cf"/>${lucecitas}</svg>
      <svg class="monte m3" viewBox="0 0 1200 320" preserveAspectRatio="xMidYMax slice"><path d="M0 262Q200 215 420 265T820 258T1200 245V320H0Z" fill="#eef3ff"/>${bosque([[40, 268, 1.5], [85, 280, 1.1], [330, 276, 1.2], [372, 270, 1.7], [760, 280, 1.3], [1130, 262, 1.8], [1170, 276, 1.2]])}</svg>`;
  }

  function guirnalda() {
    let s = '<path d="M0 8Q150 82 300 14Q450 82 600 14Q750 82 900 14Q1050 82 1200 8" fill="none" stroke="#2c7a62" stroke-width="3" vector-effect="non-scaling-stroke"/>';
    const colores = ['#ffc65c', '#ff6b81', '#8fe3c4', '#a9c4ff'];
    for (let i = 1; i < 24; i++) {
      const x = i * 50, t = (x % 300) / 300;
      const ini = x < 300 ? 8 : 14, fin = x >= 900 ? 8 : 14;
      const y = (1 - t) ** 2 * ini + 2 * (1 - t) * t * 82 + t * t * fin;
      s += `<g class="foco" style="--c:${colores[i % 4]}"><ellipse cx="${x}" cy="${y + 10}" rx="5" ry="9"/></g>`;
    }
    return s;
  }

  const trineo = `<svg viewBox="0 0 220 70" fill="#0a1130">
    <g stroke="#ffc65c" stroke-width=".8">
      <path d="M8 38q10 14 34 10l4-16q-8 8-18 4l-4-14q-12 2-16 16zM6 52q22 12 46 0M16 48v7M40 48v7"/>
      <circle cx="34" cy="25" r="7"/>
      ${[0, 62].map(d => `<g transform="translate(${95 + d} 0)"><path d="M0 34q8-9 24-6l8-12 9 1-4 8-6 3-3 12-4 1 4 17h-3l-8-15-10 1-9 15h-3l5-17-8-3-6 6z"/><path d="M34 16l-3-12m1 5l-6-4m9 11l8-10m-4 5l7 1" fill="none" stroke-width="1.600"/></g>`).join('')}
    </g>
    <path d="M46 36Q90 52 100 33T165 33" fill="none" stroke="#ffc65c" stroke-width="1"/>
    <circle cx="198" cy="20" r="2.5" fill="#ff5a6e"/>
  </svg>`;

  const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <radialGradient id="g-halo"><stop offset="0" stop-color="#ffc65c" stop-opacity=".55"/><stop offset="1" stop-color="#ffc65c" stop-opacity="0"/></radialGradient>
  </defs></svg>`;

  return { casa, casaGrande, montes, guirnalda, trineo, defs };
})();
