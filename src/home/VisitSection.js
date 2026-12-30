import van from "vanjs-core";
import { today, fromKey, groupedHours } from "../core/dates.js";
import { formatPhone } from "../core/format.js";
import { CLINIC } from "../data/clinic.js";
import { whatsappLink } from "../request/describe.js";
import Icon from "../ui/Icon.js";

const { section, div, h2, p, a, dl, dt, dd } = van.tags;

export default function VisitSection({ heading = h2 } = {}) {
  const weekday = fromKey(today()).getDay();
  return section(
    { class: "visit wrap" },
    div(
      heading({ class: "title" }, "Aquí nos encuentras"),
      p({ class: "visit-address" }, CLINIC.address),
      a({ class: "link", href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CLINIC.address)}`, target: "_blank", rel: "noopener" }, Icon("pin", "size-5"), "Cómo llegar"),
    ),
    dl(
      { class: "hours" },
      groupedHours().map(({ label, value, days }) => div({ class: days.includes(weekday) ? "is-today" : "" }, dt(label), dd(value))),
    ),
    div(
      { class: "visit-actions" },
      a({ class: "button button-primary", href: whatsappLink(), target: "_blank", rel: "noopener" }, Icon("chat", "size-5"), "Escribir por WhatsApp"),
      a({ class: "button button-line", href: `tel:${CLINIC.phone}` }, Icon("phone", "size-5"), `Llamar al ${formatPhone(CLINIC.phone)}`),
    ),
  );
}
