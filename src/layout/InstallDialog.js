// Invitación a instalar la app: una ventana la primera vez que se entra desde el teléfono
// y la opción «Instalar» del menú inferior, que se queda hasta que la app esté instalada.
import van from "vanjs-core";
import { canInstall, installable, isIos, promptInstall, rememberOffer, wasOffered } from "../core/pwa.js";
import { currentPath } from "../core/router.js";
import { CLINIC } from "../data/clinic.js";
import Icon from "../ui/Icon.js";

const { button, dialog, div, h2, img, li, ol, p, span, strong } = van.tags;

// Deja terminar la entrada de Canela antes de interrumpir.
const OFFER_DELAY_MS = 3500;
const isPhone = () => window.matchMedia("(max-width: 767px)").matches;

const install = async () => {
  panel.close();
  await promptInstall();
};

const iosSteps = () =>
  ol(
    { class: "install-steps" },
    li(span({ class: "install-step-icon" }, Icon("share")), span("Toca ", strong("Compartir"), ". Si no lo ves, está en el menú de los tres puntos.")),
    li(span({ class: "install-step-icon" }, Icon("plus")), span("Elige ", strong("Agregar a inicio"), ".")),
  );

const panel = dialog(
  { class: "modal install-dialog", tabindex: -1, "aria-labelledby": "install-title", onclick: (event) => event.target === panel && panel.close() },
  div(
    { class: "install-art", "aria-hidden": "true" },
    div({ class: "install-phone" }, Array.from({ length: 4 }, () => span()), span({ class: "install-app" }, img({ src: "/icons/icon-192.png", alt: "", width: 76, height: 76 }), CLINIC.shortName), Array.from({ length: 4 }, () => span())),
  ),
  button({ type: "button", class: "icon-button modal-close install-close", "aria-label": "Cerrar", onclick: () => panel.close() }, Icon("close")),
  div(
    { class: "install-body" },
    h2({ class: "title", id: "install-title" }, `Ten a ${CLINIC.shortName} a la mano`),
    p("Instala la app y pide consulta, baño o vacunas con un toque, sin buscar la página."),
    isIos ? iosSteps() : null,
    isIos
      ? button({ type: "button", class: "button button-primary", onclick: () => panel.close() }, "Entendido")
      : [
          button({ type: "button", class: "button button-primary", onclick: install }, Icon("download", "size-5"), "Instalar la app"),
          button({ type: "button", class: "install-later", onclick: () => panel.close() }, "Ahora no"),
        ],
  ),
);
export const installDialog = panel;

// El foco va a la ventana, no a la «X»: así no aparece marcada al abrir.
const openPanel = () => {
  panel.showModal();
  panel.focus();
};

/** Opción del menú inferior. En iPhone el navegador no permite instalar con un botón: se muestran los pasos. */
export const InstallNavItem = () =>
  button({ type: "button", class: () => (installable.val ? "" : "is-hidden"), onclick: () => (isIos ? openPanel() : promptInstall()) }, Icon("download"), span("Instalar"));

/** Muestra la ventana una sola vez, y nunca a media solicitud. */
function offer() {
  if (!installable.val || wasOffered() || !isPhone() || currentPath().startsWith("/pedir") || document.querySelector("dialog[open]")) return;
  rememberOffer();
  openPanel();
}

export function startInstallOffer() {
  const soon = () => setTimeout(offer, OFFER_DELAY_MS);
  van.derive(() => installable.val && soon());
  window.addEventListener("hashchange", soon);
  // Si se instala desde el menú del navegador, la ventana ya no tiene caso.
  van.derive(() => !isIos && !canInstall.val && panel.open && panel.close());
}
