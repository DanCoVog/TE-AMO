// Copia los archivos de las librerías desde node_modules a libs/
// para que las páginas funcionen sin build (GitHub Pages / abrir el HTML).
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const files = {
  'gsap/dist/gsap.min.js': 'libs/gsap/gsap.min.js',
  'gsap/dist/ScrollTrigger.min.js': 'libs/gsap/ScrollTrigger.min.js',
  'gsap/dist/SplitText.min.js': 'libs/gsap/SplitText.min.js',
  'gsap/dist/DrawSVGPlugin.min.js': 'libs/gsap/DrawSVGPlugin.min.js',
  'gsap/dist/MorphSVGPlugin.min.js': 'libs/gsap/MorphSVGPlugin.min.js',
  'gsap/dist/MotionPathPlugin.min.js': 'libs/gsap/MotionPathPlugin.min.js',
  'gsap/dist/CustomEase.min.js': 'libs/gsap/CustomEase.min.js',
  'gsap/dist/Physics2DPlugin.min.js': 'libs/gsap/Physics2DPlugin.min.js',
  'gsap/dist/TextPlugin.min.js': 'libs/gsap/TextPlugin.min.js',
  'lenis/dist/lenis.min.js': 'libs/lenis/lenis.min.js',
  'lenis/dist/lenis.css': 'libs/lenis/lenis.css',
};

for (const [from, to] of Object.entries(files)) {
  const src = path.join(root, 'node_modules', from);
  const dst = path.join(root, to);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  console.log('✓', to);
}
