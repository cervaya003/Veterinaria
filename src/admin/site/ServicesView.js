// Servicios: encender o apagar cada uno, y editar sus tipos, precios y duración.
import van from "vanjs-core";
import { formatDuration, formatPrice } from "../../core/format.js";
import { href } from "../../core/router.js";
import { SIZES, lowestPrice } from "../../data/services.js";
import Icon from "../../ui/Icon.js";
import ServiceArt from "../../ui/ServiceArt.js";
import { Field, Switch } from "../../ui/form.js";
import { SelectField } from "../fields.js";
import { notify } from "../notify.js";
import PriceField from "./PriceField.js";
import { bind, change, draft, errors, read, structure, write } from "./siteStore.js";

const { a, button, div, h2, li, p, section, span, ul } = van.tags;

const DURATIONS = Array.from({ length: 16 }, (_, index) => (index + 1) * 15).map((minutes) => ({ id: minutes, name: formatDuration(minutes) }));
const HOURS = Array.from({ length: 13 }, (_, index) => index + 7).map((hour) => ({ id: hour, name: `${hour % 12 || 12}:00 ${hour < 12 ? "am" : "pm"}` }));

const bySize = (price) => price !== null && typeof price === "object";
const isActive = ({ active }) => active !== false;

function summary(service, transport) {
  if (!isActive(service)) return "No aparece en la página";
  const price = lowestPrice(service, transport);
  const count = service.mode === "slot" ? `${service.options.length} ${service.options.length === 1 ? "tipo" : "tipos"}, ` : "";
  return price === null ? `${count}por cotizar`.replace(/^p/, "P") : `${count}desde ${formatPrice(price)}`.replace(/^d/, "D");
}

function ServiceList(current) {
  return ul(
    { class: "service-list" },
    draft.rawVal.services.map(({ id }, index) => {
      const live = () => draft.val.services[index];
      return li(
        { class: () => `service-item ${isActive(live()) ? "" : "is-off"}` },
        a({ href: href(`/servicios/${id}`), ...(id === current && { "aria-current": "true" }) }, ServiceArt(id), span({ class: "choice-two" }, span(() => live().name), span({ class: "choice-hint" }, () => summary(live(), draft.val.clinic.transport))), Icon("right", "size-5")),
      );
    }),
  );
}

function OptionCard(service, index, position) {
  const path = `services.${index}.options.${position}`;
  const option = service.options[position];
  const sized = bySize(option.price);
  const remove = () => {
    const before = structuredClone(draft.rawVal);
    change((next) => next.services[index].options.splice(position, 1), { reshape: true });
    errors.val = {};
    notify(`Quitaste «${option.name || "sin nombre"}».`, { undo: () => change((next) => (next.services = before.services), { reshape: true }) });
  };
  const setSized = (on) =>
    change(
      (next) => {
        const target = next.services[index].options[position];
        target.price = on ? { chico: target.price, mediano: target.price, grande: target.price } : target.price.chico;
      },
      { reshape: true },
    );
  return li(
    { class: "option-card" },
    div(
      { class: "option-top" },
      Field({ label: "Nombre", maxlength: 40, ...bind(`${path}.name`) }),
      service.options.length > 1 ? button({ type: "button", class: "icon-button", title: "Quitar", "aria-label": `Quitar ${option.name}`, onclick: remove }, Icon("trash")) : null,
    ),
    div(
      { class: `option-row ${sized ? "is-sized" : ""}` },
      sized ? SIZES.map(({ id, name }) => PriceField({ path: `${path}.price.${id}`, label: name })) : PriceField({ path: `${path}.price`, label: "Precio" }),
      SelectField({ id: `${path}.minutes`.replaceAll(".", "-"), label: "Duración", options: DURATIONS, value: option.minutes, onchange: (minutes) => write(`${path}.minutes`, Number(minutes)) }),
    ),
    Switch({ label: "Precio según el tamaño del perro", checked: sized, onchange: setSized }),
  );
}

function Options(service, index) {
  const add = () => {
    change((next) => next.services[index].options.push({ id: `tipo-${Date.now().toString(36)}`, name: "", price: null, minutes: 30 }), { reshape: true });
    // Espera a que se dibuje la tarjeta nueva para llevar ahí el cursor.
    setTimeout(() => document.getElementById(`services-${index}-options-${service.options.length}-name`)?.focus(), 60);
  };
  return section(
    { class: "block" },
    h2({ class: "subtitle" }, `Tipos de ${service.name.toLowerCase()}`),
    ul({ class: "option-list" }, service.options.map((_, position) => OptionCard(service, index, position))),
    button({ type: "button", class: "button button-line", onclick: add }, Icon("plus", "size-5"), "Agregar otro"),
  );
}

function StayPrices(index) {
  return section({ class: "block" }, h2({ class: "subtitle" }, "Precio por noche"), div({ class: "option-row is-sized is-three" }, SIZES.map(({ id, name }) => PriceField({ path: `services.${index}.options.0.price.${id}`, label: name }))));
}

function RidePrices() {
  return section(
    { class: "block" },
    h2({ class: "subtitle" }, "Precio del traslado"),
    div({ class: "option-row is-sized is-three" }, PriceField({ path: "clinic.transport.pickup", label: "Solo recoger", required: true }), PriceField({ path: "clinic.transport.dropoff", label: "Solo entregar", required: true }), PriceField({ path: "clinic.transport.both", label: "Las dos cosas", required: true })),
    SelectField({ id: "first-slot", label: "Primera cita del día cuando pasamos por la mascota", options: HOURS, value: read("clinic.transport.firstSlotHour"), onchange: (hour) => write("clinic.transport.firstSlotHour", Number(hour)) }),
    Switch({ label: "Ofrecerlo junto con otros servicios", hint: "Por ejemplo, pasar por la mascota para su baño.", checked: read("clinic.transport.withServices"), onchange: (on) => write("clinic.transport.withServices", on) }),
  );
}

function Editor(id) {
  const index = draft.rawVal.services.findIndex((service) => service.id === id);
  const service = draft.rawVal.services[index];
  return div(
    { class: "service-editor" },
    a({ class: "link service-back", href: href("/servicios") }, Icon("back", "size-5"), "Servicios"),
    div({ class: "transport" }, Switch({ label: "Ofrecer este servicio", hint: "Apagado, desaparece de tu página. Tus precios se conservan.", checked: isActive(service), onchange: (on) => write(`services.${index}.active`, on) })),
    div({ class: "block" }, Field({ label: "Nombre del servicio", maxlength: 24, ...bind(`services.${index}.name`) })),
    service.mode === "slot" ? Options(service, index) : service.mode === "stay" ? StayPrices(index) : service.mode === "ride" ? RidePrices() : p({ class: "note" }, "Aquí la gente te cuenta qué necesita. Tú le pones precio al confirmar su solicitud."),
  );
}

export default function ServicesView([id]) {
  const known = draft.rawVal.services.some((service) => service.id === id);
  // En pantallas grandes se ven la lista y un servicio a la vez; en el teléfono, uno u otro (lo decide el CSS).
  const shown = known ? id : draft.rawVal.services[0].id;
  return {
    subtitle: "Enciende, apaga y pon precio a lo que ofreces.",
    content: div(
      { class: `services ${known ? "is-editing" : ""}` },
      () => (structure.val, div({ class: "service-side" }, ServiceList(shown), p({ class: "field-error" }, () => errors.val.services ?? ""))),
      () => (structure.val, Editor(shown)),
    ),
  };
}
