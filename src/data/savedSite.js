// Lo que el dueño cambió desde /admin. Mientras no haya servidor se guarda en este navegador:
// se lee al abrir la página, antes de dibujar nada.
const STORAGE_KEY = "veterinaria.site.v1";

export function loadSite() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {};
  } catch {
    return {};
  }
}

/** Lanza un error si el navegador no deja guardar (almacenamiento lleno o bloqueado). */
export const saveSite = (site) => localStorage.setItem(STORAGE_KEY, JSON.stringify(site));
