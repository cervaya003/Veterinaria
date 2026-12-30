// Rutas con hash (#/pedir/bano/2): funcionan en cualquier hosting estático y en la app instalada.
// El cambio de pantalla usa View Transitions: el navegador anima de una a otra sin librerías.
import { prefersReducedMotion } from "./motion.js";

export const href = (path) => `#${path}`;
export const currentPath = () => location.hash.replace(/^#/, "") || "/";
export const navigate = (path, { replace = false } = {}) => {
  if (replace) {
    history.replaceState(null, "", href(path));
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else location.hash = path;
};

export function startRouter(outlet, render) {
  const show = () => {
    const page = render(currentPath());
    // `null`: la ruta redirigió a otra.
    if (!page) return;
    if (outlet.firstChild !== page) outlet.replaceChildren(page);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  window.addEventListener("hashchange", () => {
    if (!document.startViewTransition || prefersReducedMotion()) show();
    else {
      // Si la persona navega muy rápido, el navegador cancela la animación anterior: no es un error.
      const transition = document.startViewTransition(show);
      transition.ready.catch(() => {});
      transition.finished.catch(() => {});
    }
  });
  show();
}
