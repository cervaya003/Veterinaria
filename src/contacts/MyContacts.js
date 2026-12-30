import van from "vanjs-core";
import { formatPhone } from "../core/format.js";
import { contacts } from "../request/store.js";
import Icon from "../ui/Icon.js";
import { openContact } from "./contactDialog.js";

const { section, h2, ul, li, button, span, div } = van.tags;

/** Datos de una persona en su tarjeta. */
export const ContactLines = ({ name, phone, email }) => span({ class: "choice-two" }, span(name), span({ class: "choice-hint" }, formatPhone(phone)), email ? span({ class: "choice-hint" }, email) : null);

/** Aparece cuando ya hay alguien guardado; se guarda sola con la primera solicitud. */
export default function MyContacts() {
  return () =>
    contacts.val.length
      ? section(
          { class: "saved" },
          h2({ class: "subtitle" }, "Dueño o encargado"),
          ul(
            { class: "saved-list saved-list--wide" },
            contacts.val.map((contact) => li(button({ type: "button", class: "saved-card", "aria-label": `Editar a ${contact.name}`, onclick: () => openContact(contact) }, ContactLines(contact), Icon("edit", "size-5")))),
          ),
        )
      : div();
}
