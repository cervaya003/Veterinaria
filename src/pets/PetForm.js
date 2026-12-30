import van from "vanjs-core";
import { ANIMALS, SIZES } from "../data/services.js";
import { Choices, Field } from "../ui/form.js";

const { div, span } = van.tags;

/** Datos de una mascota. `prefix` evita ids repetidos cuando hay dos formularios en pantalla. */
export default function PetForm(prefix, pet = {}) {
  const name = van.state(pet.name ?? "");
  const animal = van.state(pet.animal ?? null);
  const size = van.state(pet.size ?? null);
  const errors = { name: van.state(""), animal: van.state(""), size: van.state("") };

  // En cuanto se escribe, las preguntas la llaman por su nombre.
  const called = (text) => () => (name.val.trim() ? `${text} ${name.val.trim()}?` : `${text}?`);

  const element = div(
    { class: "pet-form" },
    Field({ id: `${prefix}-name`, label: "¿Cómo se llama tu mascota?", placeholder: "Ej. Luna", value: name.rawVal, error: errors.name, autocomplete: "off", maxlength: 40, oninput: (event) => ((name.val = event.target.value), (errors.name.val = "")) }),
    Choices({ name: `${prefix}-animal`, title: called("¿Qué animalito es"), options: ANIMALS, value: animal, error: errors.animal, layout: "row" }),
    div(
      { class: () => (animal.val === "perro" ? "" : "hidden") },
      Choices({ name: `${prefix}-size`, title: called("¿De qué tamaño es"), options: SIZES, value: size, error: errors.size, layout: "row", render: ({ name: text, hint }) => span({ class: "choice-two" }, span(text), span({ class: "choice-hint" }, hint)) }),
    ),
  );

  return {
    element,
    animal,
    size,
    /** Devuelve los datos, o null si falta algo (y lo señala). */
    read() {
      const isDog = animal.rawVal === "perro";
      errors.name.val = name.rawVal.trim() ? "" : "Escribe el nombre de tu mascota.";
      errors.animal.val = animal.rawVal ? "" : "Elige una opción.";
      errors.size.val = isDog && !size.rawVal ? "Elige su tamaño." : "";
      if (Object.values(errors).some((error) => error.rawVal)) return null;
      return { name: name.rawVal.trim(), animal: animal.rawVal, size: isDog ? size.rawVal : null };
    },
  };
}
