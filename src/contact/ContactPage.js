import van from "vanjs-core";
import Scene from "../canela/Scene.js";
import { CLINIC } from "../data/clinic.js";
import VisitSection from "../home/VisitSection.js";
import BottomNav from "../layout/BottomNav.js";
import Header from "../layout/Header.js";
import Icon from "../ui/Icon.js";

const { div, main, a, h1, span } = van.tags;

export default function ContactPage() {
  return div(
    { class: "page" },
    Scene({ variant: "flow", mood: van.state("idle") }, Header("/contacto")),
    main(
      { class: "sheet" },
      VisitSection({ heading: h1 }),
      // Solo en el teléfono: en computadora está la pestaña lateral.
      div(
        { class: "wrap contact-urgent" },
        a({ class: "urgent-call", href: `tel:${CLINIC.phone}` }, span({ class: "urgent-ring" }, Icon("phone", "size-7")), span({ class: "urgent-lines" }, span({ class: "urgent-number" }, "¿Es una urgencia?"), span("Llama ahora y te decimos qué hacer"))),
      ),
    ),
    BottomNav("/contacto"),
  );
}
