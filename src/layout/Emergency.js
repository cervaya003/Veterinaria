// Pestaña de urgencias: vive en la orilla, se encoge sola y abre una ventana para llamar.
import van from "vanjs-core";
import { openStatus } from "../core/dates.js";
import { formatPhone } from "../core/format.js";
import { CLINIC } from "../data/clinic.js";
import Icon from "../ui/Icon.js";

const { div, button, span, dialog, h2, p, a } = van.tags;
const SHRINK_MS = 4500;

export const emergencyOpen = van.state(false);

export default function Emergency() {
  const small = van.state(false);
  const shrink = () => (small.val = true);
  setTimeout(shrink, SHRINK_MS);
  window.addEventListener("scroll", shrink, { once: true, passive: true });

  const status = p({ class: "urgent-status" });
  const panel = dialog(
    {
      class: "modal urgent-panel",
      "aria-labelledby": "urgent-title",
      onclose: () => (emergencyOpen.val = false),
      // Un toque fuera de la ventana la cierra.
      onclick: (event) => event.target === panel && panel.close(),
    },
    div(
      { class: "modal-content" },
      button({ type: "button", class: "icon-button modal-close", "aria-label": "Cerrar", onclick: () => panel.close() }, Icon("close")),
      h2({ class: "title", id: "urgent-title" }, "¿Es una urgencia?"),
      p({ class: "muted" }, "Llámanos y te decimos qué hacer mientras llegas."),
      a({ class: "urgent-call", href: `tel:${CLINIC.phone}` }, span({ class: "urgent-ring" }, Icon("phone", "size-7")), span({ class: "urgent-lines" }, span("Llamar ahora"), span({ class: "urgent-number" }, formatPhone(CLINIC.phone)))),
      status,
    ),
  );
  const open = () => {
    const { isOpen, label } = openStatus();
    status.textContent = `${label}.`;
    status.classList.toggle("is-open", isOpen);
    emergencyOpen.val = true;
    panel.showModal();
  };
  return div(
    { class: "urgent" },
    button({ type: "button", class: () => `urgent-tab ${small.val ? "is-small" : ""}`, "aria-haspopup": "dialog", "aria-label": "Urgencia", onclick: open }, Icon("phone"), span({ class: "urgent-label", "aria-hidden": "true" }, span("Urgencia"))),
    panel,
  );
}
