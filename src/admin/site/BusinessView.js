// Negocio: nombre, contacto, horario y días cerrados.
import van from "vanjs-core";
import { WEEK_ORDER, dayName, formatTime, longDate, today } from "../../core/dates.js";
import Icon from "../../ui/Icon.js";
import { Field, Switch } from "../../ui/form.js";
import { Select, SelectField } from "../fields.js";
import { PHONE, bind, change, draft, errors, read, structure, write } from "./siteStore.js";

const { button, div, h2, input, label, li, p, section, span, ul } = van.tags;

const TIMES = Array.from({ length: 48 }, (_, index) => ({ id: index * 30, name: formatTime(index * 30) })).slice(10);
const DAYS_AHEAD = [7, 14, 21, 30, 60].map((days) => ({ id: days, name: `${days} días` }));

const Card = (title, ...children) => section({ class: "card" }, h2({ class: "subtitle" }, title), children);

const Identity = () =>
  Card(
    "Nombre y frase",
    Field({ label: "Nombre del negocio", maxlength: 40, ...bind("clinic.name") }),
    Field({ label: "Nombre corto", maxlength: 14, hint: "Va en la camioneta y en la app.", ...bind("clinic.shortName") }),
    div({ class: "filter-pair" }, Field({ label: "Frase, línea 1", maxlength: 11, ...bind("clinic.slogan.0") }), Field({ label: "Frase, línea 2", maxlength: 7, ...bind("clinic.slogan.1") })),
    p({ class: "field-hint" }, "Es el letrero grande de la portada. Por eso cada línea es corta."),
  );

const Contact = () =>
  Card(
    "Contacto",
    Field({ label: "Teléfono para llamadas", type: "tel", inputmode: "tel", maxlength: 20, hint: "También es el de urgencias.", ...bind("clinic.phone", PHONE) }),
    Field({ label: "WhatsApp", type: "tel", inputmode: "tel", maxlength: 20, ...bind("clinic.whatsapp", PHONE) }),
    Field({ label: "Dirección", multiline: true, maxlength: 160, hint: "La usa el botón «Cómo llegar».", ...bind("clinic.address") }),
  );

function DayRow(day) {
  const path = `clinic.week.${day}`;
  const hours = read(path);
  const setOpen = (on) => {
    // Al abrir un día, copia el horario de otro día abierto.
    const example = read("clinic.week").find(Boolean) ?? { opens: 540, closes: 1140 };
    change((next) => (next.clinic.week[day] = on ? { ...example } : null), { reshape: true });
  };
  const time = (key, text) => Select({ "aria-label": `${dayName(day)}, ${text}`, options: TIMES, value: hours[key], onchange: (minutes) => write(`${path}.${key}`, Number(minutes)) });
  return li(
    { class: "day-row" },
    Switch({ label: dayName(day), checked: Boolean(hours), onchange: setOpen }),
    hours ? div({ class: "day-hours" }, time("opens", "abre"), span("a"), time("closes", "cierra")) : p({ class: "muted" }, "Cerrado"),
    p({ class: "field-error" }, () => errors.val[path] ?? ""),
  );
}

function ClosedDates() {
  const dates = read("clinic.closedDates");
  const picker = input({ id: "closed-date", class: "input", type: "date", min: today() });
  const add = () => {
    if (!picker.value || dates.includes(picker.value)) return;
    change((next) => (next.clinic.closedDates = [...dates, picker.value].sort()), { reshape: true });
  };
  const remove = (key) => change((next) => (next.clinic.closedDates = dates.filter((item) => item !== key)), { reshape: true });
  return Card(
    "Días que no abres",
    p({ class: "field-hint" }, "Festivos o vacaciones. Esos días nadie puede pedir cita."),
    dates.length ? ul({ class: "closed-dates" }, dates.map((key) => li(span(longDate(key)), button({ type: "button", class: "icon-button", "aria-label": `Quitar ${longDate(key)}`, onclick: () => remove(key) }, Icon("close", "size-5"))))) : null,
    div({ class: "field" }, label({ for: "closed-date" }, "Fecha"), div({ class: "input-action" }, picker, button({ type: "button", class: "button button-line", onclick: add }, "Agregar"))),
  );
}

export default function BusinessView() {
  return {
    subtitle: "Lo que la gente ve de ti en la página.",
    content: () => (
      structure.val,
      div(
        { class: "cards" },
        div(Identity(), Contact()),
        div(
          Card("Horario", ul({ class: "week" }, WEEK_ORDER.map(DayRow))),
          ClosedDates(),
          Card("Citas", SelectField({ id: "days-ahead", label: "¿Con cuánta anticipación pueden pedir?", options: DAYS_AHEAD, value: draft.rawVal.clinic.maxDaysAhead, onchange: (days) => write("clinic.maxDaysAhead", Number(days)) })),
        ),
      )
    ),
  };
}
