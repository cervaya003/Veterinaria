// Piezas de formulario. Usan controles nativos: el teclado, el lector de pantalla y el autollenado funcionan solos.
import van from "vanjs-core";

const { div, label, input, textarea, fieldset, legend, span, p } = van.tags;

/** Campo con etiqueta y mensaje de error. `error` es un estado con el texto (o ""). */
export function Field({ id, label: text, hint, error, multiline = false, ...attributes }) {
  const control = (multiline ? textarea : input)({
    id,
    name: id,
    class: "input",
    "aria-invalid": () => String(Boolean(error?.val)),
    "aria-describedby": `${id}-message`,
    ...(multiline ? { rows: 3 } : { type: "text" }),
    ...attributes,
  });
  return div({ class: "field" }, label({ for: id }, text), control, p({ id: `${id}-message`, class: () => (error?.val ? "field-error" : "field-hint"), "aria-live": "polite" }, () => error?.val || hint || ""));
}

/** Grupo de opciones (una sola). `action`: botón extra dentro de una opción (opcional). `value` es un estado; `render` dibuja el contenido de cada opción. */
export function Choices({ name, title, hideTitle = false, options, value, error, layout = "stack", render = (option) => span(option.name), action, onPick }) {
  return fieldset(
    { class: `choices choices--${layout}` },
    legend({ class: hideTitle ? "sr-only" : "subtitle" }, title),
    div(
      { class: "choices-list" },
      options.map((option) => {
        const choice = label(
          { class: "choice" },
          input({
            type: "radio",
            name,
            value: String(option.id),
            checked: () => value.val === option.id,
            onchange: () => {
              value.val = option.id;
              if (error) error.val = "";
              onPick?.(option.id);
            },
          }),
          render(option),
        );
        const extra = action?.(option);
        return extra ? div({ class: "choice-wrap" }, choice, extra) : choice;
      }),
    ),
    p({ class: "field-error", "aria-live": "polite" }, () => error?.val || ""),
  );
}

export function Switch({ label: text, hint, checked, onchange }) {
  return label(
    { class: "switch" },
    span({ class: "switch-text" }, span(text), hint ? span({ class: "switch-hint" }, hint) : null),
    input({ type: "checkbox", role: "switch", checked, onchange: (event) => onchange(event.target.checked) }),
    span({ class: "switch-track", "aria-hidden": "true" }),
  );
}
