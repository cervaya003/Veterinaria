// Controles que comparten las secciones del panel.
import van from "vanjs-core";

const { button, div, label, option, select, span } = van.tags;

/** Lista desplegable nativa. `options`: [{ id, name }]. */
export const Select = ({ options, value, onchange, ...attributes }) =>
  select({ class: "input select", onchange: (event) => onchange(event.target.value), ...attributes }, options.map(({ id, name }) => option({ value: String(id), selected: String(id) === String(value) }, name)));

export const SelectField = ({ id, label: text, ...rest }) => div({ class: "field" }, label({ for: id }, text), Select({ id, ...rest }));

/** Fila de filtros: uno activo a la vez. `count` (opcional) dice cuántas hay en cada uno. */
export const Chips = ({ label: text, options, value, count }) =>
  div(
    { class: "chips", role: "group", "aria-label": text },
    options.map(({ id, name }) => button({ type: "button", class: "chip", "aria-pressed": () => String(value.val === id), onclick: () => (value.val = id) }, name, count ? span({ class: "chip-count" }, () => count(id)) : null)),
  );
