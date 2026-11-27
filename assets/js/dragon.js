/* ─────────────────────────────────────────────────────────────
   DRAGÓN ORIGINAL (silueta estilizada) — compartido
   Dragon.svg(clase)            → contenido SVG (viewBox 0 0 240 120)
   Dragon.aleteo(raiz, vel)     → timeline GSAP que bate las alas
   Dragon.boca                  → punto de la boca en el viewBox
   ───────────────────────────────────────────────────────────── */
(function () {
  const ALA = 'M152 64 C150 44 142 24 126 8 Q122 24 112 30 Q112 40 98 40 Q100 52 86 56 Q104 60 120 66 Z';
  const CUERPO = 'M228 62 C222 54 210 50 200 52 L196 42 L192 52 L186 46 L184 54 C172 58 160 62 148 64 C132 66 116 66 100 68 C80 70 56 78 30 92 L8 88 L18 100 L10 110 L32 100 C58 88 82 80 102 80 C120 80 138 80 152 74 C166 70 178 68 190 68 C204 68 218 68 228 62 Z';
  const PATAS = 'M122 80 C120 90 126 96 132 94 L130 88 Z M162 74 C162 84 168 88 174 86 L170 80 Z';

  function svg(extra = '') {
    return `<g class="ala ala-lejos" transform="translate(-10 -5)"><path class="${extra}" d="${ALA}"/></g>
            <path class="cuerpo ${extra}" d="${CUERPO}"/>
            <path class="patas ${extra}" d="${PATAS}"/>
            <g class="ala ala-cerca"><path class="${extra}" d="${ALA}"/></g>
            <circle class="ojo" cx="213" cy="58" r="2.4"/>`;
  }

  function aleteo(raiz, vel = 0.34) {
    const lejos = raiz.querySelector('.ala-lejos');
    const cerca = raiz.querySelector('.ala-cerca');
    const tl = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut', duration: vel } });
    tl.fromTo(cerca, { scaleY: 1 }, { scaleY: -0.45, svgOrigin: '136 66' }, 0)
      .fromTo(lejos, { scaleY: 0.92 }, { scaleY: -0.3, svgOrigin: '136 66' }, 0.05);
    return tl;
  }

  window.Dragon = { svg, aleteo, boca: { x: 229, y: 63 }, ancho: 240, alto: 120 };
})();
