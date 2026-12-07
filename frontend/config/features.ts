// Interruptor global de la tienda + login de usuarios.
//
// Mientras esté en `false`:
//   - No se muestra el botón "Tienda" en el menú.
//   - No se muestra el bloque de login / "Mi cuenta" en la cabecera.
//   - El acceso directo por URL a /tienda, /carrito, /login, /registro y
//     /mi-cuenta redirige a la home (middleware.ts).
//
// Cuando la tienda esté lista para el público, cambia esto a `true` y haz
// deploy. No hay que tocar nada más: los botones y las páginas vuelven solos.
export const STORE_ENABLED = true;

// Interruptor global del módulo de eventos y registro de invitados en la página de inicio.
// Mientras esté en `true`:
//   - Muestra el widget lateral interactivo y el formulario de inscripción en la home.
// Cuando esté en `false`:
//   - Oculta completamente el módulo de eventos sin afectar al resto de la web.
export const EVENTS_ENABLED = false;

// URL pública del perfil de opiniones verificadas en Doctoralia; enlazada en el bloque de redes sociales del pie de página.
export const DOCTORALIA_REVIEWS_URL =
  "https://www.doctoralia.es/perfil/catalina-tenjo#profile-reviews";

// Interruptor de la campaña mensual de tarjetas regalo (Diciembre / Navidad).
export const DECEMBER_GIFT_CARDS_ENABLED = true;
