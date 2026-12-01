/*  ============================================================
    AQUÍ SE CAMBIA TODO LO PERSONAL.
    Cambia solo lo que está entre comillas. Guarda y recarga.
    Si un texto lleva comillas dentro, usa « » para no romper nada.
    ============================================================ */
window.REGALO = {
  paraQuien: "mi amor etefy",             // su nombre o apodo
  deParte: "Del loco de tu corazon", // tu nombre
  anio: 2026,
  desde: "",                      // fecha en que empezaron, así: "2024-03-15" (vacío = no se muestra)
  whatsapp: "573024175420",                 // tu número con 57, así: "573001234567" (vacío = ella elige el chat)

  // Texto que se va iluminando al bajar
  nota: "No quería darte un calendario con chocolates. Quería que cada noche de diciembre tuvieras un motivo para sonreír antes de dormir, y que supieras que alguien pensó en ti veinticuatro veces seguidas.",

  /*  Tipos de casa: "mensaje", "vale", "cancion", "juego" y "carta".
      Para poner una foto en cualquier día, agrega:  foto: "fotos/mi-foto.jpg"  */
  dias: [
    { tipo: "mensaje", titulo: "Empieza diciembre", texto: "Hoy arranca mi mes favorito para consentirte. Tienes 24 casas por encender y en cada una dejé algo para ti. Sin hacer trampa, ¿eh?" },
    { tipo: "vale", titulo: "Desayuno en la cama", texto: "Tú te quedas entre las cobijas. Yo me encargo de todo, hasta de recoger." },
    { tipo: "cancion", titulo: "La canción de hoy", cancion: "Estrella Fugaz", artista: "LÚA", texto: "Ponla, cierra los ojos y piensa que la estamos bailando en la sala." },
    { tipo: "juego", juego: "rasca", titulo: "Rasca y descubre", texto: "Pasa el dedo por la nieve para ver tu premio.", premio: "Un helado donde tú quieras. Pago yo." },
    { tipo: "mensaje", titulo: "Las cosas pequeñas", texto: "Me gustas en lo grande, pero me enamoran las cosas chiquitas: cómo te ríes, cómo me cuentas tu día y la cara que pones cuando algo te encanta." },
    { tipo: "vale", titulo: "Masaje de 20 minutos", texto: "Con música suave y sin mirar el reloj. Bueno, solo un poquito." },
    { tipo: "vale", titulo: "Noche de velitas", texto: "Hoy prendemos velitas juntos. Una por cada deseo, y la primera la prendes tú." },
    { tipo: "juego", juego: "memoria", titulo: "Parejas de Navidad", texto: "Encuentra las seis parejas. La mejor ya la encontré yo.", premio: "Ganaste un beso de los largos. Cóbralo cuando quieras." },
    { tipo: "mensaje", titulo: "Gracias", texto: "Gracias por quedarte en los días buenos y, sobre todo, en los difíciles. Contigo todo pesa menos." },
    { tipo: "vale", titulo: "Noche de película", texto: "Tú escoges la película, aunque ya la hayamos visto. Yo hago las crispetas." },
    { tipo: "cancion", titulo: "Para ti", cancion: "Niña Bonita", artista: "Dstance", texto: "Cuando la escuches, quédate con la idea del título. Eso eres para mí." },
    { tipo: "juego", juego: "corazones", titulo: "Atrapa mis corazones", texto: "Toca diez corazones antes de que se escapen.", premio: "Todos son tuyos. Y el de verdad, también." },
    { tipo: "mensaje", titulo: "Mi lugar", texto: "He estado en muchos sitios, pero mi preferido sigue siendo al lado tuyo, aunque no estemos haciendo nada." },
    { tipo: "vale", titulo: "Cena hecha por mí", texto: "Con mesa puesta y todo. Si sale mal, pedimos domicilio y no se habla más del tema." },
    {
      tipo: "juego", juego: "preguntas", titulo: "¿Qué tanto sabemos?", texto: "Tres preguntas. Aquí es imposible perder.", premio: "Respuesta perfecta: tú y yo.",
      preguntas: [
        { p: "¿Quién se enamoró primero?", o: ["Yo", "Tú", "Los dos a la vez"], r: "Digas lo que digas, yo caí rapidísimo." },
        { p: "¿Quién abraza mejor?", o: ["Yo, obvio", "Tú", "Toca comprobarlo"], r: "Habrá que repetir la prueba muchas veces." },
        { p: "¿Cuál es el plan perfecto?", o: ["Salir a comer", "Quedarnos en pijama", "Viajar"], r: "Anotado. Cualquiera me sirve si vas tú." }
      ]
    },
    { tipo: "vale", titulo: "Natilla y buñuelos", texto: "Hoy empiezan las novenas. Vale por una tarde de natilla, buñuelos y villancicos desafinados." },
    { tipo: "vale", titulo: "Una tarde sin celular", texto: "Guardo el teléfono y te miro a ti. Toda la tarde." },
    { tipo: "cancion", titulo: "Un clásico", cancion: "All I Want for Christmas Is You", artista: "Mariah Carey", texto: "Sí, es la de siempre. Y sí, lo que dice el título va en serio." },
    { tipo: "mensaje", titulo: "Admiración", texto: "Admiro la fuerza que tienes, incluso cuando tú no la ves. Si se te olvida, vuelve a leer esta casa." },
    {
      tipo: "juego", juego: "ruleta", titulo: "La ruleta de planes", texto: "Gira y lo que salga, se cumple.", premio: "Plan sellado. Pon la fecha.",
      opciones: ["Salir por luces", "Picnic", "Café y postre", "Baile en casa", "Foto juntos", "Tú eliges"]
    },
    { tipo: "vale", titulo: "Tienes la razón", texto: "Vale para ganar una discusión sin argumentos. Úsalo con sabiduría." },
    { tipo: "mensaje", titulo: "Lo que viene", texto: "Cuando pienso en el año que viene, en todos los planes apareces tú. Quiero más diciembres así." },
    { tipo: "cancion", titulo: "Antes de la gran noche", cancion: "Eres tú", artista: "Carla Morrison", texto: "Para bailar despacio. Mañana se enciende la casa grande." },
    { tipo: "carta", titulo: "Feliz Nochebuena", texto: "Llegamos a la última casa.\n\nDurante 24 días intenté decirte de formas distintas lo mismo: que te quiero, que me haces bien y que esta vida me gusta mucho más desde que estás en ella.\n\nNo sé qué haya debajo del árbol esta noche. Yo ya tengo mi regalo, y está leyendo esto.\n\nFeliz Navidad." }
  ]
};
