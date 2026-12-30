// Paso 3: quién pide el servicio y, si hay traslado, a dónde vamos.
import van from "vanjs-core";
import ContactForm from "../contacts/ContactForm.js";
import { ContactLines } from "../contacts/MyContacts.js";
import { openContact } from "../contacts/contactDialog.js";
import { sendRequest } from "../core/api.js";
import { EditButton } from "../ui/EditDialog.js";
import { Choices, Field } from "../ui/form.js";
import Summary from "./Summary.js";
import { addContact, client, contacts, currentOption, currentPet, currentService, draft, newContact, persist, quote, requests } from "./store.js";

const { div, h1, p, span } = van.tags;
const NEW_CONTACT = "nueva";

export default function ContactStep() {
  const errors = { contact: van.state(""), address: van.state("") };
  const failed = van.state("");
  const needsAddress = Boolean(draft.ride.rawVal);
  const form = ContactForm("contact", newContact);
  const remembered = contacts.rawVal.find(({ id }) => id === client.contactId) ?? contacts.rawVal[0];
  const selected = van.state(remembered?.id ?? NEW_CONTACT);

  // Se redibuja al editar o quitar a alguien desde su lápiz.
  const contactChoices = () => {
    const saved = contacts.val;
    if (selected.rawVal !== NEW_CONTACT && !saved.some(({ id }) => id === selected.rawVal)) selected.val = saved[0]?.id ?? NEW_CONTACT;
    if (!saved.length) return div({ class: "hidden" });
    return div(
      Choices({
        name: "contact",
        title: "Dueño o encargado",
        options: [...saved, { id: NEW_CONTACT, isNew: true }],
        value: selected,
        error: errors.contact,
        render: (contact) => (contact.isNew ? span("Otra persona") : ContactLines(contact)),
        action: (contact) => (contact.isNew ? null : EditButton(contact.name, () => openContact(contact))),
      }),
    );
  };
  const bind = (key) => ({
    value: client[key],
    error: errors[key],
    oninput: (event) => {
      client[key] = event.target.value;
      if (errors[key]) errors[key].val = "";
    },
  });

  const element = div(
    h1({ class: "title" }, "Tus datos"),
    div({ class: "summary-inline" }, Summary()),
    contactChoices,
    div({ class: () => (selected.val === NEW_CONTACT ? "" : "hidden") }, form.element),
    needsAddress
      ? div(
          Field({ id: "address", label: "Dirección", autocomplete: "street-address", maxlength: 200, placeholder: "Calle, número y colonia", ...bind("address") }),
          Field({ id: "references", label: "Referencias (opcional)", maxlength: 200, placeholder: "Ej. Portón verde, junto a la farmacia", ...bind("references") }),
        )
      : null,
    p({ class: "field-error", role: "alert" }, () => failed.val),
  );

  return {
    element,
    /** Envía la solicitud y devuelve su folio (o false si falta algo). */
    async submit() {
      const creating = selected.rawVal === NEW_CONTACT;
      const data = creating ? form.read() : contacts.rawVal.find(({ id }) => id === selected.rawVal);
      errors.address.val = needsAddress && !client.address.trim() ? "Escribe la dirección para el traslado." : "";
      failed.val = "";
      if (!data || errors.address.rawVal) return false;

      if (creating) selected.val = addContact(data).id;
      client.contactId = selected.rawVal;
      const { name, phone, email } = data;
      const service = currentService();
      const option = currentOption();
      const { from, to, date, time, ride, vaccines, note } = Object.fromEntries(Object.entries(draft).map(([key, state]) => [key, state.rawVal]));
      const request = {
        service: service.id,
        serviceName: service.options.length > 1 ? option.name : service.name,
        option: option.id,
        minutes: option.minutes ?? null,
        pet: { ...currentPet() },
        date,
        time,
        from,
        to,
        ride,
        vaccines,
        note: note.trim(),
        total: quote().total,
        client: { name, phone, email, address: needsAddress ? client.address.trim() : "", references: needsAddress ? client.references.trim() : "" },
      };
      try {
        const { folio, status } = await sendRequest(request);
        requests.val = [{ ...request, folio, status, createdAt: Date.now() }, ...requests.rawVal];
        await persist();
        return folio;
      } catch (error) {
        console.error(error);
        failed.val = "No pudimos enviar tu solicitud. Revisa tu conexión e inténtalo de nuevo.";
        return false;
      }
    },
  };
}
