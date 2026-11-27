/* ─────────────────────────────────────────────────────────────
   CONFIGURACIÓN COMPARTIDA DE LAS PÁGINAS NUEVAS
   Cambia aquí el nombre, la firma o la canción y se actualiza
   en todas las páginas a la vez.
   ───────────────────────────────────────────────────────────── */
window.TE_AMO = {
  // Cómo se le dice a ella en las páginas
  nombre: 'Stefy',

  // Cómo firmas
  firma: 'Tuyo, en todas las vidas',

  // Nuestra canción
  cancion: {
    titulo: 'En las danzas y en los sueños',
    artista: 'Estoico & Valka · Cómo entrenar a tu dragón 2',
    // Si pones el archivo aquí, se usa este en lugar de YouTube
    mp3: '../assets/musica/cancion.mp3',
    // Videos de YouTube que SÍ se dejan incrustar (probados): si uno falla, prueba el siguiente.
    // Los videos "con letra" bloquean la inserción por derechos de autor (error 150).
    youtube: ['Sn5zGsCEerE', 'RC04pMCQmrk', 'pLGSQWlvcXs'],
    // Video del enlace "Escúchala en YouTube" cuando no se puede incrustar
    youtubeEnlace: 'e81y94Bi3jU',
  },

  // Carpeta de fotos: foto1.jpg, foto2.jpg … (ver assets/fotos/LEEME.txt)
  fotos: '../assets/fotos/',

  // Tu número de WhatsApp con indicativo y sin "+" (ej: 573001234567).
  // Si lo dejas vacío, WhatsApp le deja escoger a quién enviarlo.
  whatsapp: '',
};
