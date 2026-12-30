import van from "vanjs-core";
import { today } from "../../core/dates.js";
import { formatPrice } from "../../core/format.js";
import { describeRide } from "../../request/describe.js";
import { isClosedRequest } from "../../request/stages.js";
import Icon from "../../ui/Icon.js";
import ServiceArt from "../../ui/ServiceArt.js";
import { Chips, Select } from "../fields.js";
import { draft } from "../site/siteStore.js";
import { confirmAppointment, openAppointment } from "./AppointmentDialog.js";
import { DAY_FILTERS, STATUS_FILTERS, clearFilters, countOn, countStatus, filters, hasFilters, isNew, pendingCount, startOf, visible } from "./appointmentStore.js";
import StatusPill from "./StatusPill.js";
import { dayTitle, shortTime, titleOf } from "./describe.js";

const { aside, button, div, h2, h3, input, label, li, p, section, span, ul } = van.tags;

function Row(request) {
  return li(
    { class: `cita ${isNew(request) ? "is-new" : ""}` },
    button(
      { type: "button", class: "cita-open", onclick: () => openAppointment(request.folio) },
      span({ class: "cita-time" }, shortTime(request)),
      span({ class: "cita-art" }, ServiceArt(request.service)),
      span(
        { class: "cita-text" },
        span({ class: "cita-title" }, titleOf(request)),
        span({ class: "cita-client" }, request.client.name, request.ride && request.service !== "traslado" ? ` · ${describeRide(request.ride)}` : ""),
      ),
      span({ class: "cita-state" }, StatusPill(request), span({ class: "cita-price" }, formatPrice(request.total))),
    ),
    request.status === "recibida" ? button({ type: "button", class: "button button-primary cita-confirm", "aria-label": `Confirmar ${titleOf(request)}`, onclick: () => confirmAppointment(request) }, Icon("check", "size-5"), "Confirmar") : null,
  );
}

/** Agrupa por día: primero lo pendiente en orden, y al final lo que ya se cerró. */
function groupsOf(list) {
  const now = today();
  const groups = new Map();
  const put = (id, title, request) => groups.set(id, { title, items: [...(groups.get(id)?.items ?? []), request] });
  for (const request of list.filter((item) => !isClosedRequest(item))) {
    const start = startOf(request);
    if ((request.to ?? start) < now) put("old", "De días anteriores", request);
    else put(start < now ? now : start, dayTitle(start < now ? now : start), request);
  }
  const closed = list.filter(isClosedRequest);
  if (closed.length) groups.set("closed", { title: "Terminadas y canceladas", items: closed.reverse() });
  return [...groups.values()];
}

function List() {
  if (!visible.val.length)
    return div(
      { class: "empty" },
      h2({ class: "title" }, "No hay citas aquí"),
      p({ class: "muted" }, hasFilters() ? "Ninguna coincide con los filtros que elegiste." : "Cuando alguien pida un servicio, aparece aquí."),
      hasFilters() ? button({ type: "button", class: "button button-line", onclick: clearFilters }, "Quitar filtros") : null,
    );
  return div(groupsOf(visible.val).map(({ title, items }) => section({ class: "cita-group" }, h3({ class: "cita-day" }, title, span(items.length)), ul(items.map(Row)))));
}

// En el teléfono, fecha y servicio se abren aparte para que las citas queden a la vista.
const showMore = van.state(false);

const Filters = () =>
  aside(
    { class: () => `cita-filters ${showMore.val ? "is-open" : ""}`, "aria-label": "Filtros" },
    label({ class: "search" }, Icon("search", "size-5"), span({ class: "sr-only" }, "Buscar"), input({ class: "input", type: "search", placeholder: "Mascota, dueño o folio", value: filters.search, oninput: (event) => (filters.search.val = event.target.value) })),
    div({ class: "filter-group" }, p({ class: "filter-name" }, "Estado"), Chips({ label: "Estado", options: STATUS_FILTERS, value: filters.status, count: countStatus })),
    div({ class: "filter-group" }, p({ class: "filter-name" }, "Día"), Chips({ label: "Día", options: DAY_FILTERS, value: filters.day })),
    button({ type: "button", class: "link more-filters", "aria-expanded": () => String(showMore.val), onclick: () => (showMore.val = !showMore.val) }, () => (showMore.val ? "Menos filtros" : "Filtrar por fecha o servicio")),
    div(
      { class: "filter-pair" },
      div({ class: "field" }, label({ for: "filter-date" }, "Otra fecha"), input({ id: "filter-date", class: "input", type: "date", value: () => (/^\d/.test(filters.day.val) ? filters.day.val : ""), onchange: (event) => (filters.day.val = event.target.value) })),
      div({ class: "field" }, label({ for: "filter-service" }, "Servicio"), Select({ id: "filter-service", options: [{ id: "", name: "Todos" }, ...draft.rawVal.services.map(({ id, name }) => ({ id, name }))], value: filters.service.rawVal, onchange: (id) => (filters.service.val = id) })),
    ),
  );

export default function AppointmentsView() {
  const filterSlot = div(Filters());
  // «Quitar filtros» también regresa la lista desplegable a «Todos».
  van.derive(() => {
    const select = filterSlot.querySelector("#filter-service");
    if (select && select.value !== filters.service.val) select.value = filters.service.val;
  });
  return {
    subtitle: () => `${pendingCount.val} por confirmar, ${countOn(today())} para hoy`,
    content: div(
      { class: "citas" },
      filterSlot,
      div(List, p({ class: "note" }, "Versión de muestra: estas citas son inventadas. Si pides un servicio en este mismo navegador, también aparece aquí.")),
    ),
  };
}
