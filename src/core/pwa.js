// App instalable (PWA): service worker, aviso de instalación.
//
// - Android / Chrome / Edge: el navegador dispara `beforeinstallprompt`; lo guardamos y mostramos nuestro propio
//   ventana (una vez) y la opción «Instalar» del menú.
// - iPhone / iPad: no existe ese evento; se muestran las instrucciones «Compartir → Agregar a inicio».
import van from "vanjs-core";

const OFFERED_KEY = "veterinaria.install.offered";

/** El evento guardado para lanzar la instalación cuando el usuario toque «Instalar». */
let deferredPrompt = null;

export const canInstall = van.state(false);
export const isInstalled = van.state(window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true);
export const updateReady = van.state(false);

const userAgent = navigator.userAgent || "";
export const isIos = /iphone|ipad|ipod/i.test(userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
/** En iPhone instalan los navegadores completos; los que abren Instagram o Facebook por dentro no dicen «Safari» y no pueden. */
export const showIosGuide = isIos && /safari/i.test(userAgent) && !isInstalled.val;
/** ¿Tiene caso ofrecer la instalación aquí y ahora? */
export const installable = van.derive(() => !isInstalled.val && (canInstall.val || showIosGuide));

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredPrompt = event;
  canInstall.val = true;
});

window.addEventListener("appinstalled", () => {
  deferredPrompt = null;
  canInstall.val = false;
  isInstalled.val = true;
});

/** Lanza el aviso nativo de instalación. Devuelve true si el usuario aceptó. */
export async function promptInstall() {
  if (!deferredPrompt) return false;
  // Cada evento sirve una vez. Si la persona dice que no, el navegador puede mandar otro enseguida: no hay que borrarlo.
  const event = deferredPrompt;
  deferredPrompt = null;
  event.prompt();
  const { outcome } = await event.userChoice.catch(() => ({ outcome: "dismissed" }));
  canInstall.val = Boolean(deferredPrompt);
  return outcome === "accepted";
}

/** La ventana de instalación se ofrece una sola vez por navegador. */
export function wasOffered() {
  try {
    return localStorage.getItem(OFFERED_KEY) !== null;
  } catch {
    // Almacenamiento bloqueado: no se podría recordar, así que mejor no insistir en cada visita.
    return true;
  }
}

export function rememberOffer() {
  try {
    localStorage.setItem(OFFERED_KEY, "1");
  } catch {
    // Almacenamiento bloqueado.
  }
}

let registration = null;

/** Registra el service worker (solo en producción: en desarrollo estorba la recarga en caliente de Vite). */
export function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || import.meta.env.DEV) return;
  window.addEventListener("load", async () => {
    try {
      registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      // Una versión nueva quedó instalada y esperando: ofrecemos actualizar.
      const watch = (worker) =>
        worker?.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) updateReady.val = true;
        });
      if (registration.waiting && navigator.serviceWorker.controller) updateReady.val = true;
      watch(registration.installing);
      registration.addEventListener("updatefound", () => watch(registration.installing));
      // Revisa si hay versión nueva cada hora mientras la app esté abierta.
      setInterval(() => registration.update().catch(() => {}), 60 * 60 * 1000);
    } catch (error) {
      console.warn("No se pudo registrar el service worker", error);
    }
  });

  // Solo se recarga al ACTUALIZAR (ya había un service worker). En la primera visita, `clients.claim()`
  // también dispara este evento y recargar ahí haría perder lo que el usuario estaba escribiendo.
  const hadController = Boolean(navigator.serviceWorker.controller);
  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing || !hadController) return;
    refreshing = true;
    location.reload();
  });
}

/** Activa la versión nueva (el service worker en espera) y recarga. */
export function applyUpdate() {
  registration?.waiting?.postMessage({ type: "SKIP_WAITING" });
}
