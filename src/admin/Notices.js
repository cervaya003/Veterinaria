// Avisos flotantes: el resultado de la última acción (con «Deshacer») y los cambios sin guardar.
import van from "vanjs-core";
import { discard, isDirty, save } from "./site/siteStore.js";
import { notice, notify } from "./notify.js";

const { button, div, p } = van.tags;

const undo = () => {
  notice.rawVal.undo();
  notice.val = null;
};

/** Va suelto en la página y también dentro del detalle de una cita, que al abrirse tapa todo lo demás. */
export const NoticeBar = (attributes = {}) =>
  div({ role: "status", ...attributes }, () => (notice.val ? div({ class: "notice" }, p(notice.val.text), notice.val.undo ? button({ type: "button", onclick: undo }, "Deshacer") : null) : div()));

export default function Notices() {
  return div(
    { class: "notices" },
    NoticeBar(),
    () =>
      isDirty.val
        ? div(
            { class: "notice notice--save" },
            p("Cambios sin guardar"),
            button({ type: "button", onclick: () => (discard(), notify("Quedó como estaba.")) }, "Descartar"),
            button({ type: "button", class: "button button-save", onclick: save }, "Guardar"),
          )
        : div(),
  );
}
