// Detalle de una cita: qué pidieron, quién, y lo que sigue (confirmar, cambiar horario, avanzar o cancelar).
import van from "vanjs-core";
import { formatTime, startTimes, today } from "../../core/dates.js";
import { formatPhone, formatPrice } from "../../core/format.js";
import { describePet } from "../../data/services.js";
import { PERIODS, describeRide, describeWhen } from "../../request/describe.js";
import { isClosedRequest, stagesOf } from "../../request/stages.js";
import Icon from "../../ui/Icon.js";
import { NoticeBar } from "../Notices.js";
import { SelectField } from "../fields.js";
import { notify } from "../notify.js";
import { appointments, findConflict, isNew, updateAppointment } from "./appointmentStore.js";
import StatusPill from "./StatusPill.js";
import { titleOf, whatsappTo } from "./describe.js";

const { a, button, dd, dialog, div, dl, dt, h2, h3, input, label, li, ol, p, section, span } = van.tags;

const VACCINES = { si: "Al día", no: "No las tiene", "no-se": "No sabe" };
const RIDE_MINUTES = 60;

const openFolio = van.state(null);
const current = van.derive(() => appointments.val.find(({ folio }) => folio === openFolio.val) ?? null);

const panel = dialog(
  { class: "modal drawer", tabindex: -1, "aria-labelledby": "cita-title", onclick: (event) => event.target === panel && panel.close(), onclose: () => (openFolio.val = null) },
  NoticeBar({ class: "drawer-notice" }),
  () => (current.val ? Detail(current.val) : div()),
);
export const appointmentDialog = panel;

export function openAppointment(folio) {
  openFolio.val = folio;
  const request = appointments.rawVal.find((item) => item.folio === folio);
  if (isNew(request)) updateAppointment(request, { seen: true });
  panel.showModal();
  panel.focus();
  panel.scrollTop = 0;
}

const change = (request, changes, text) => notify(text, { undo: updateAppointment(request, changes) });
export const confirmAppointment = (request, changes) => change(request, { status: "confirmada", seen: true, ...changes }, `Confirmaste: ${titleOf(request)}.`);

/** Formulario para mover la cita. Solo ofrece horas en que el negocio está abierto. */
function ScheduleForm(request, close) {
  const isStay = Boolean(request.from);
  const values = { date: van.state(request.date), from: van.state(request.from), to: van.state(request.to) };
  const isQuote = typeof request.time === "string";
  let time = request.time;
  const error = van.state("");
  const dateField = (id, text) => div({ class: "field" }, label({ for: `move-${id}` }, text), input({ id: `move-${id}`, class: "input", type: "date", min: today(), value: values[id].rawVal, onchange: (event) => ((values[id].val = event.target.value), (error.val = "")) }));

  const timeField = () => {
    const date = values.date.val;
    const options = !date ? [] : isQuote ? PERIODS : startTimes(date, request.minutes ?? RIDE_MINUTES).map((start) => ({ id: start, name: formatTime(start) }));
    if (!options.some(({ id }) => id === time)) time = options[0]?.id ?? null;
    if (!options.length) return p({ class: "field-error" }, "Ese día no hay horarios. Elige otro.");
    return SelectField({ id: "move-time", label: "Hora", options, value: time, onchange: (id) => (time = isQuote ? id : Number(id)) });
  };

  const submit = () => {
    const changes = isStay ? { from: values.from.rawVal, to: values.to.rawVal } : { date: values.date.rawVal, time };
    if (isStay ? !changes.from || !changes.to || changes.to <= changes.from : !changes.date || time === null) {
      error.val = isStay ? "La salida debe ser después de la llegada." : "Elige un día y una hora.";
      return;
    }
    change(request, changes, `Nuevo horario: ${describeWhen({ ...request, ...changes })}.`);
  };
  return div(
    { class: "cita-move" },
    div({ class: "filter-pair" }, isStay ? [dateField("from", "Llega"), dateField("to", "Se va")] : [dateField("date", "Día"), timeField]),
    p({ class: "field-error", role: "alert" }, () => error.val),
    div({ class: "edit-buttons" }, button({ type: "button", class: "button button-line", onclick: close }, "Volver"), button({ type: "button", class: "button button-primary", onclick: submit }, "Cambiar")),
  );
}

function Actions(request) {
  const canceling = van.state(false);
  const next = stagesOf(request)[stagesOf(request).findIndex(({ id }) => id === request.status) + 1];
  const waiting = request.status === "recibida";
  let price = request.total;

  if (request.status === "cancelada") return div({ class: "cita-actions" }, button({ type: "button", class: "button button-line", onclick: () => change(request, { status: "recibida" }, "La cita volvió a «Por confirmar».") }, "Reactivar cita"));
  if (!next) return null;

  const cancel = () => change(request, { status: "cancelada" }, waiting ? "Rechazaste la solicitud." : "Cancelaste la cita.");
  return div(
    { class: "cita-actions" },
    waiting && request.total === null
      ? div({ class: "field" }, label({ for: "quote-price" }, "Precio (opcional)"), input({ id: "quote-price", class: "input", inputmode: "numeric", maxlength: 6, placeholder: "Ej. 450", oninput: (event) => (price = Number(event.target.value.replace(/\D/g, "")) || null) }))
      : null,
    () =>
      canceling.val
        ? div(
            { class: "edit-remove" },
            p(waiting ? "¿Seguro que no puedes atenderla?" : "¿Seguro que quieres cancelar esta cita?"),
            div({ class: "edit-buttons" }, button({ type: "button", class: "button button-line", onclick: () => (canceling.val = false) }, "Volver"), button({ type: "button", class: "button button-remove", onclick: cancel }, waiting ? "Sí, rechazar" : "Sí, cancelar")),
          )
        : div(
            { class: "edit-buttons" },
            button({ type: "button", class: "button button-line", onclick: () => (canceling.val = true) }, waiting ? "Rechazar" : "Cancelar cita"),
            waiting
              ? button({ type: "button", class: "button button-primary", onclick: () => confirmAppointment(request, { total: price }) }, Icon("check", "size-5"), "Confirmar")
              : button({ type: "button", class: "button button-primary", onclick: () => change(request, { status: next.id }, `${request.pet.name}: ${next.name}.`) }, `Siguiente: ${next.name}`),
          ),
  );
}

function Detail(request) {
  const moving = van.state(false);
  const { client, pet } = request;
  const stages = stagesOf(request);
  const reached = stages.findIndex(({ id }) => id === request.status);
  const conflict = request.status === "recibida" ? findConflict(request) : null;
  const facts = [
    ["Mascota", `${pet.name}, ${describePet(pet).toLowerCase()}`],
    ["Traslado", request.ride && describeRide(request.ride)],
    ["Vacunas", VACCINES[request.vaccines]],
    ["Total estimado", formatPrice(request.total)],
  ].filter(([, value]) => value);

  return div(
    { class: "drawer-content" },
    div(
      { class: "drawer-head" },
      div({ class: "drawer-top" }, StatusPill(request), span({ class: "muted" }, `#${request.folio}`), button({ type: "button", class: "icon-button", "aria-label": "Cerrar", onclick: () => panel.close() }, Icon("close"))),
      h2({ class: "title", id: "cita-title" }, titleOf(request)),
      () =>
        moving.val
          ? ScheduleForm(request, () => (moving.val = false))
          : div({ class: "cita-when" }, p(Icon("calendar", "size-5"), describeWhen(request)), isClosedRequest(request) ? null : button({ type: "button", class: "link", onclick: () => (moving.val = true) }, "Cambiar horario")),
      conflict ? p({ class: "note note--warn" }, `Se cruza con otra cita confirmada: ${titleOf(conflict)}, ${formatTime(conflict.time)}.`) : null,
    ),
    dl({ class: "facts" }, facts.map(([term, value]) => div(dt(term), dd(value)))),
    request.note ? section(h3({ class: "subtitle" }, "Nota"), p(request.note)) : null,
    section(
      { class: "cita-person" },
      h3({ class: "subtitle" }, client.name),
      client.address ? a({ class: "link", href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(client.address)}`, target: "_blank", rel: "noopener" }, Icon("pin", "size-5"), [client.address, client.references].filter(Boolean).join(". ")) : null,
      div(
        { class: "edit-buttons" },
        a({ class: "button button-line", href: `tel:${client.phone}`, "aria-label": `Llamar al ${formatPhone(client.phone)}` }, Icon("phone", "size-5"), "Llamar"),
        a({ class: "button button-line", href: whatsappTo(request), target: "_blank", rel: "noopener" }, Icon("chat", "size-5"), request.status === "recibida" ? "WhatsApp" : "Avisarle"),
      ),
    ),
    reached > 0 ? ol({ class: "stages" }, stages.map(({ name }, index) => li({ class: index < reached || index === stages.length - 1 && index === reached ? "is-done" : index === reached ? "is-current" : "" }, div(p(name))))) : null,
    Actions(request),
  );
}
