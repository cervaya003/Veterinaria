// Página de solicitud: Canela arriba y tres pasos abajo. La página se conserva entre pasos; solo cambia el contenido.
import van from "vanjs-core";
import Scene from "../canela/Scene.js";
import { formatPrice } from "../core/format.js";
import { href, navigate } from "../core/router.js";
import Icon from "../ui/Icon.js";
import ContactStep from "./ContactStep.js";
import PetStep from "./PetStep.js";
import Summary from "./Summary.js";
import WhenStep from "./WhenStep.js";
import { currentService, openRequest, quote } from "./store.js";

const { div, main, aside, a, p, span, button, form, ol, li } = van.tags;

const STEPS = [PetStep, WhenStep, ContactStep];

export default function RequestPage(id) {
  openRequest(id);
  const service = currentService();
  const step = van.state(1);
  const busy = van.state(false);
  const mood = van.state(id);
  const host = div({ class: "step" });
  let active = null;

  const progress = ol(
    { class: "progress", "aria-label": () => `Paso ${step.val} de ${STEPS.length}` },
    STEPS.map((_, index) => li({ class: () => (index + 1 < step.val ? "is-done" : index + 1 === step.val ? "is-current" : "") })),
  );

  async function submit(event) {
    event.preventDefault();
    if (busy.rawVal) return;
    busy.val = true;
    const result = await active.submit();
    busy.val = false;
    if (!result) {
      // Espera a que se dibujen los mensajes y lleva a la persona al primero.
      setTimeout(() => {
        const problem = [...host.querySelectorAll(".field-error")].find((node) => node.textContent);
        const group = problem?.closest(".field, .choices") ?? problem;
        group?.scrollIntoView({ block: "center", behavior: "smooth" });
        group?.querySelector("input:not(:disabled), textarea")?.focus({ preventScroll: true });
      }, 40);
      return;
    }
    if (step.rawVal < STEPS.length) navigate(`/pedir/${id}/${step.rawVal + 1}`);
    else navigate(`/enviada/${result}`, { replace: true });
  }

  const page = div(
    { class: "page flow" },
    Scene(
      { variant: "flow", mood, intro: "rise" },
      div(
        { class: "wrap flow-head" },
        a({ class: "back", href: () => (step.val === 1 ? href("/") : href(`/pedir/${id}/${step.val - 1}`)) }, Icon("back"), span(() => (step.val === 1 ? "Inicio" : "Atrás"))),
        p({ class: "flow-title" }, service.name),
      ),
    ),
    div(
      { class: "sheet" },
      form(
        { class: "wrap flow-body", novalidate: true, onsubmit: submit },
        main(div({ class: "progress-row" }, progress, p(() => `Paso ${step.val} de ${STEPS.length}`)), host),
        aside({ class: "flow-aside" }, Summary()),
        div(
          { class: "flow-actions" },
          p({ class: "flow-total" }, () => {
            const { total } = quote();
            return total === undefined ? "" : formatPrice(total);
          }),
          button({ type: "submit", class: "button button-primary", disabled: busy }, () => (busy.val ? "Enviando" : step.val === STEPS.length ? "Enviar solicitud" : "Continuar")),
        ),
      ),
    ),
  );

  return Object.assign(page, {
    serviceId: id,
    show(number) {
      document.documentElement.dataset.direction = number < step.rawVal ? "back" : "forward";
      step.val = number;
      active = STEPS[number - 1]();
      host.replaceChildren(active.element);
    },
  });
}
