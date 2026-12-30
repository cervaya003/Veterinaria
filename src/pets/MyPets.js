import van from "vanjs-core";
import { describePet } from "../data/services.js";
import { pets } from "../request/store.js";
import Icon from "../ui/Icon.js";
import { openPet } from "./PetDialog.js";

const { section, div, h2, ul, li, button, span, p } = van.tags;

export default function MyPets() {
  return section(
    { class: "saved" },
    h2({ class: "subtitle" }, "Mis mascotas"),
    () =>
      pets.val.length
        ? ul(
            { class: "saved-list" },
            pets.val.map((pet) =>
              li(button({ type: "button", class: "saved-card", "aria-label": `Editar a ${pet.name}`, onclick: () => openPet(pet) }, span({ class: "choice-two" }, span(pet.name), span({ class: "choice-hint" }, describePet(pet))), Icon("edit", "size-5"))),
            ),
          )
        : p({ class: "muted" }, "Preséntanos a tu mascota y la próxima vez solo la eliges."),
    div(button({ type: "button", class: "button button-line", onclick: () => openPet() }, Icon("plus", "size-5"), "Agregar mascota")),
  );
}
