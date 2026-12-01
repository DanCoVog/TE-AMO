# Pueblito de Adviento

Calendario de adviento de regalo: 24 casas que se encienden una por día en diciembre de 2026.

## Antes de enviárselo
1. Abre `config.js` con el Bloc de notas.
2. Cambia `paraQuien`, `deParte` y, si quieres, `desde` y `whatsapp`.
3. Revisa los 24 días: los textos y los vales son borradores. Cumple solo lo que vayas a cumplir.
4. Guarda y recarga la página.

Para una foto: crea la carpeta `fotos`, mete la imagen y agrega `foto: "fotos/nombre.jpg"` en ese día.

## Probar un día futuro
Agrega `?ensayo=24` al final de la dirección (cualquier número del 1 al 26). No gasta el avance de ella.

## Verla en el computador
1. Si te llegó comprimida (`.zip`), haz clic derecho y elige «Extraer todo».
2. Entra en la carpeta y haz doble clic en `index.html`.
3. Se abre en el navegador. Necesita internet.

## Cosas que conviene saber
- Las casas se abren según la fecha del celular. Si alguien la adelanta, se abren antes.
- Los textos se pueden leer mirando el código de la página.
- El avance y los vales se comparten entre celulares por Supabase (ver `supabase/estado_compartido.sql`). El modo `?ensayo` no se comparte.
- Necesita internet: las letras y GSAP se cargan desde fuera.

## Archivos
| Archivo | Qué tiene |
|---|---|
| `config.js` | Todo lo personal |
| `index.html`, `estilos.css` | Página y diseño |
| `app.js` | Fechas, relojes, casas y vales |
| `dibujos.js` | Casas, montañas y trineo en SVG |
| `efectos.js` | Nieve, fuegos, chispas y música |
| `juegos.js` | Los cinco juegos |

**Librería:** GSAP y ScrollTrigger (animaciones de entrada y al bajar). La música se genera en el navegador con melodías de dominio público. No usa fotos ni imágenes de terceros.
