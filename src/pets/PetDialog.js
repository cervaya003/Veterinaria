import { addPet, removePet, updatePet } from "../request/store.js";
import { openEditor } from "../ui/EditDialog.js";
import PetForm from "./PetForm.js";

/** Sin `pet`, agrega una nueva. */
export const openPet = (pet) =>
  openEditor({
    title: pet ? `Editar a ${pet.name}` : "Nueva mascota",
    fields: PetForm("edit-pet", pet),
    onSave: (data) => (pet ? updatePet(pet.id, data) : addPet(data)),
    onRemove: pet && (() => removePet(pet.id)),
    removeText: pet && `¿Quitar a ${pet.name}? Las solicitudes que ya hiciste no cambian.`,
  });
