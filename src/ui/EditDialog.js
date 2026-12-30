// Ventana para agregar, editar o quitar algo guardado (mascotas y personas).
import van from "vanjs-core";
import Icon from "./Icon.js";

const { div, button, dialog, form, h2, p } = van.tags;

const panel = dialog({ class: "modal edit-dialog", "aria-labelledby": "edit-dialog-title", onclick: (event) => event.target === panel && panel.close() });
export const editDialog = panel;

/** `fields`: formulario con `element` y `read()` (datos o null). Con `onRemove` aparece «Quitar», que pide confirmación. */
export function openEditor({ title, fields, onSave, onRemove, removeText }) {
  const asking = van.state(false);
  const save = (event) => {
    event.preventDefault();
    const data = fields.read();
    if (!data) return;
    onSave(data);
    panel.close();
  };
  const remove = () => {
    onRemove();
    panel.close();
  };
  panel.replaceChildren(
    form(
      { class: "modal-content", novalidate: true, onsubmit: save },
      button({ type: "button", class: "icon-button modal-close", "aria-label": "Cerrar", onclick: () => panel.close() }, Icon("close")),
      h2({ class: "title", id: "edit-dialog-title" }, title),
      fields.element,
      () =>
        asking.val
          ? div(
              { class: "edit-remove" },
              p(removeText),
              div({ class: "edit-buttons" }, button({ type: "button", class: "button button-line", onclick: () => (asking.val = false) }, "Cancelar"), button({ type: "button", class: "button button-remove", onclick: remove }, "Sí, quitar")),
            )
          : div(
              { class: "edit-buttons" },
              onRemove ? button({ type: "button", class: "button button-line", onclick: () => (asking.val = true) }, Icon("trash", "size-5"), "Quitar") : null,
              button({ type: "submit", class: "button button-primary" }, "Guardar"),
            ),
    ),
  );
  panel.showModal();
}

/** Lápiz que va encima de una tarjeta elegible. */
export const EditButton = (name, onclick) => button({ type: "button", class: "icon-button choice-edit", "aria-label": `Editar a ${name}`, onclick }, Icon("edit", "size-5"));
