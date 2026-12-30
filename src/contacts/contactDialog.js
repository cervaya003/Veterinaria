import { removeContact, updateContact } from "../request/store.js";
import { openEditor } from "../ui/EditDialog.js";
import ContactForm from "./ContactForm.js";

export const openContact = (contact) =>
  openEditor({
    title: "Editar datos",
    fields: ContactForm("edit-contact", { ...contact }),
    onSave: (data) => updateContact(contact.id, data),
    onRemove: () => removeContact(contact.id),
    removeText: `¿Quitar a ${contact.name}? Las solicitudes que ya hiciste no cambian.`,
  });
