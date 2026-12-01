/* ─────────────────────────────────────────────────────────────
   NUBE COMPARTIDA (Supabase)
   Cada dato es una fila de la tabla «estado_compartido», así lo que
   guarda un celular no borra lo que guardó el otro.
   La tabla se crea una sola vez con supabase/estado_compartido.sql

   Si no hay internet, lo pendiente queda en el celular y se envía
   la próxima vez que se abra una página.
   ───────────────────────────────────────────────────────────── */
(function () {
  const URL_TABLA = 'https://bqzbztepkpgxllrlnzuz.supabase.co/rest/v1/estado_compartido';
  const CLAVE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJxemJ6dGVwa3BneGxscmxuenV6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU4NTAyMTksImV4cCI6MjEwMTQyNjIxOX0.R2HKUSd3zZ4H5dqHoxBfbLr2mrAr6u5I2MhK0ru0dv8';
  const PENDIENTES = 'nube_pendientes';

  const cabeceras = (extra) => Object.assign({ apikey: CLAVE_ANON, Authorization: 'Bearer ' + CLAVE_ANON }, extra);

  const leerPendientes = () => {
    try { return JSON.parse(localStorage.getItem(PENDIENTES)) || {}; } catch (e) { return {}; }
  };
  const escribirPendientes = (p) => {
    try { localStorage.setItem(PENDIENTES, JSON.stringify(p)); } catch (e) { /* sin memoria */ }
  };

  async function subir(filas, reemplazar) {
    if (!filas.length) return true;
    try {
      const r = await fetch(URL_TABLA + '?on_conflict=clave', {
        method: 'POST',
        headers: cabeceras({
          'Content-Type': 'application/json',
          Prefer: `resolution=${reemplazar ? 'merge' : 'ignore'}-duplicates,return=minimal`
        }),
        body: JSON.stringify(filas),
        keepalive: JSON.stringify(filas).length < 60000
      });
      return r.ok;
    } catch (e) { return false; }
  }

  let cola = Promise.resolve();
  function enviarPendientes() {
    cola = cola.then(async () => {
      const lote = Object.entries(leerPendientes());
      for (const reemplazar of [false, true]) {
        const parte = lote.filter(([, x]) => x.reemplazar === reemplazar);
        const filas = parte.map(([clave, x]) => ({ clave, valor: x.valor, actualizado: x.hora }));
        if (!filas.length || !(await subir(filas, reemplazar))) continue;
        // solo se borra lo que no haya cambiado mientras se enviaba
        const quedan = leerPendientes();
        parte.forEach(([clave, x]) => { if (quedan[clave] && quedan[clave].hora === x.hora) delete quedan[clave]; });
        escribirPendientes(quedan);
      }
    });
    return cola;
  }

  function anotar(datos, reemplazar) {
    const p = leerPendientes();
    const hora = new Date().toISOString();
    for (const [clave, valor] of Object.entries(datos)) {
      // «crear» nunca pisa un cambio que todavía está por enviarse
      if (!reemplazar && p[clave]) continue;
      p[clave] = { valor, reemplazar, hora };
    }
    escribirPendientes(p);
    return enviarPendientes();
  }

  window.Nube = {
    /* Guarda y reemplaza lo que hubiera: { clave: valor } */
    guardar: (datos) => anotar(datos, true),

    /* Guarda solo lo que todavía no exista en la nube */
    crear: (datos) => anotar(datos, false),

    /* Devuelve { clave: valor } de las claves que empiezan así, o null si no hubo conexión */
    async leer(prefijo) {
      await enviarPendientes();
      try {
        const todo = {};
        for (let desde = 0; ; desde += 1000) {
          const r = await fetch(
            `${URL_TABLA}?select=clave,valor&clave=like.${encodeURIComponent(prefijo)}*&order=clave&limit=1000&offset=${desde}`,
            { headers: cabeceras(), cache: 'no-store' }
          );
          if (!r.ok) return null;
          const filas = await r.json();
          filas.forEach((f) => { todo[f.clave] = f.valor; });
          if (filas.length < 1000) break;
        }
        // lo que aún no se ha podido enviar manda sobre lo leído
        for (const [clave, x] of Object.entries(leerPendientes())) {
          if (clave.startsWith(prefijo) && (x.reemplazar || !(clave in todo))) todo[clave] = x.valor;
        }
        return todo;
      } catch (e) { return null; }
    },

    /* Ejecuta «fn» ahora y cada vez que se vuelve a mirar la página */
    alVolver(fn) {
      fn();
      document.addEventListener('visibilitychange', () => { if (!document.hidden) fn(); });
      window.addEventListener('online', fn);
    }
  };
})();
