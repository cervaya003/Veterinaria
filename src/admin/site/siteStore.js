// Borrador de lo que el dueño personaliza. La página cambia hasta que toca «Guardar».
import van from "vanjs-core";
import { applyTheme } from "../../core/theme.js";
import { navigate } from "../../core/router.js";
import { ALL_SERVICES } from "../../data/services.js";
import { CLINIC } from "../../data/clinic.js";
import { saveSite } from "../../data/savedSite.js";
import { notify } from "../notify.js";
import { validate } from "./validate.js";

const published = van.state(JSON.stringify({ clinic: CLINIC, services: ALL_SERVICES }));
export const draft = van.state(JSON.parse(published.rawVal));
export const isDirty = van.derive(() => JSON.stringify(draft.val) !== published.val);
/** Sube al guardar: redibuja el logo y el nombre de la barra. */
export const savedVersion = van.state(0);
/** Sube cuando aparecen o se van campos: redibuja el formulario (escribir no lo redibuja). */
export const structure = van.state(0);
/** Problemas al guardar: { "clinic.phone": "Escribe…" }. */
export const errors = van.state({});

/** Cambia el borrador. `reshape`: el cambio agrega o quita campos. */
export function change(edit, { reshape = false } = {}) {
  const next = structuredClone(draft.rawVal);
  edit(next);
  draft.val = next;
  if (reshape) structure.val += 1;
}

export function discard() {
  draft.val = JSON.parse(published.rawVal);
  errors.val = {};
  structure.val += 1;
}

const keysOf = (path) => path.split(".");
export const read = (path) => keysOf(path).reduce((value, key) => value?.[key], draft.rawVal);
export function write(path, value) {
  change((next) => {
    const keys = keysOf(path);
    const last = keys.pop();
    keys.reduce((target, key) => target[key], next)[last] = value;
  });
  if (errors.rawVal[path]) errors.val = { ...errors.rawVal, [path]: "" };
}

/** Une un campo de texto con el borrador. `parse` limpia lo escrito antes de guardarlo. */
export const bind = (path, { parse = (text) => text, format = (value) => value ?? "" } = {}) => ({
  id: path.replaceAll(".", "-"),
  value: format(read(path)),
  error: van.derive(() => errors.val[path] ?? ""),
  oninput: (event) => write(path, parse(event.target.value)),
});

const digits = (text) => text.replace(/\D/g, "");
/** Precio en pesos. Vacío = por cotizar (null). */
export const PRICE = { parse: (text) => (digits(text) ? Number(digits(text)) : null) };
export const PHONE = { parse: (text) => digits(text).replace(/^52(?=\d{10}$)/, "") };

function showFirstProblem(path) {
  const [area, first] = keysOf(path);
  const look = ["colors", "logo"].includes(first);
  navigate(area === "services" ? (first === undefined ? "/servicios" : `/servicios/${draft.rawVal.services[first].id}`) : look ? "/apariencia" : "/negocio");
  setTimeout(() => {
    const field = document.getElementById(path.replaceAll(".", "-")) ?? document.querySelector(".admin .field-error:not(:empty)");
    field?.scrollIntoView({ block: "center" });
    field?.focus({ preventScroll: true });
  }, 400);
}

export function save() {
  const problems = validate(draft.rawVal);
  errors.val = problems;
  const [first] = Object.keys(problems);
  if (first) {
    notify(Object.keys(problems).length > 1 ? "Revisa los campos marcados." : problems[first]);
    showFirstProblem(first);
    return;
  }
  try {
    saveSite(draft.rawVal);
  } catch (error) {
    console.error(error);
    notify("No se pudo guardar: este navegador no tiene espacio o lo tiene bloqueado.");
    return;
  }
  published.val = JSON.stringify(draft.rawVal);
  Object.assign(CLINIC, structuredClone(draft.rawVal.clinic));
  applyTheme(CLINIC.colors);
  document.title = `Panel | ${CLINIC.name}`;
  savedVersion.val += 1;
  notify("Guardado. Tu página ya muestra los cambios.");
}
