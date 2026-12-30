// Paso 1: ¿para quién es y qué necesita?
import van from "vanjs-core";
import { formatDuration, formatPrice } from "../core/format.js";
import { describePet } from "../data/services.js";
import { openPet } from "../pets/PetDialog.js";
import PetForm from "../pets/PetForm.js";
import { EditButton } from "../ui/EditDialog.js";
import { Choices, Field } from "../ui/form.js";
import { addPet, currentService, draft, optionPrice, pets } from "./store.js";

const { div, h1, h2, span } = van.tags;
const NEW_PET = "nueva";

export default function PetStep() {
  const service = currentService();
  const form = PetForm("pet");
  const errors = { pet: van.state(""), option: van.state(""), note: van.state("") };
  const selected = van.state(pets.rawVal.length ? draft.petId.rawVal : NEW_PET);
  const isNew = van.derive(() => selected.val === NEW_PET);
  // Tamaño que se está capturando: actualiza los precios al momento.
  const shownPet = van.derive(() => (isNew.val ? { animal: form.animal.val ?? "perro", size: form.size.val ?? "mediano" } : pets.val.find((pet) => pet.id === selected.val)));

  // Se redibuja al editar o quitar una mascota desde su lápiz.
  const petChoices = () => {
    const saved = pets.val;
    if (selected.rawVal !== NEW_PET && !saved.some((pet) => pet.id === selected.rawVal)) selected.val = saved.length ? null : NEW_PET;
    if (!saved.length) return div({ class: "hidden" });
    return div(
      Choices({
        name: "pet",
        title: "Tu mascota",
        hideTitle: true,
        options: [...saved, { id: NEW_PET, name: "Otra mascota", isNew: true }],
        value: selected,
        error: errors.pet,
        layout: "pets",
        render: (pet) => span({ class: "choice-two" }, span(pet.name), span({ class: "choice-hint" }, pet.isNew ? "Agregar" : describePet(pet))),
        action: (pet) => (pet.isNew ? null : EditButton(pet.name, () => openPet(pet))),
        onPick: (id) => (draft.petId.val = id === NEW_PET ? null : id),
      }),
    );
  };

  const element = div(
    h1({ class: "title" }, "¿A quién vamos a cuidar?"),
    petChoices,
    div({ class: () => (isNew.val ? "" : "hidden") }, form.element),
    service.options.length > 1
      ? Choices({
          name: "option",
          title: service.optionsTitle,
          options: service.options,
          value: draft.option,
          error: errors.option,
          render: (option) =>
            span({ class: "choice-row" }, span({ class: "choice-two" }, span(option.name), span({ class: "choice-hint" }, formatDuration(option.minutes))), span({ class: "choice-price" }, () => formatPrice(optionPrice(option, shownPet.val)))),
        })
      : null,
    service.noteLabel && service.mode !== "stay"
      ? div(
          { class: "block" },
          h2({ class: "sr-only" }, "Detalles"),
          Field({
            id: "note",
            label: service.mode === "quote" ? service.noteLabel : `${service.noteLabel} (opcional)`,
            placeholder: service.notePlaceholder,
            multiline: true,
            maxlength: 400,
            value: draft.note.rawVal,
            error: errors.note,
            oninput: (event) => ((draft.note.val = event.target.value), (errors.note.val = "")),
          }),
        )
      : null,
  );

  return {
    element,
    submit() {
      errors.pet.val = selected.rawVal ? "" : "Elige a quién vamos a cuidar.";
      const creating = selected.rawVal === NEW_PET;
      const data = creating ? form.read() : null;
      errors.option.val = draft.option.rawVal ? "" : "Elige una opción.";
      errors.note.val = service.mode === "quote" && !draft.note.rawVal.trim() ? "Cuéntanos qué necesitas." : "";
      if ((creating && !data) || Object.values(errors).some((error) => error.rawVal)) return false;
      if (creating) draft.petId.val = addPet(data).id;
      return true;
    },
  };
}
