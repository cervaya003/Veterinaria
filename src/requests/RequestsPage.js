import van from "vanjs-core";
import Scene from "../canela/Scene.js";
import { today } from "../core/dates.js";
import { href, navigate } from "../core/router.js";
import BottomNav from "../layout/BottomNav.js";
import Header from "../layout/Header.js";
import MyContacts from "../contacts/MyContacts.js";
import MyPets from "../pets/MyPets.js";
import { describeWhen, whatsappLink } from "../request/describe.js";
import { contacts, draft, forgetEverything, openRequest, pets, requests } from "../request/store.js";
import Icon from "../ui/Icon.js";
import Tabs from "../ui/Tabs.js";
import Tag from "../ui/Tag.js";

const { div, main, section, h1, h2, h3, p, a, button, ol, li, ul } = van.tags;

/** Etapas según el servicio y el traslado. Las primeras dos existen siempre. */
function stagesOf({ service, ride, pet }) {
  const stages = [{ id: "recibida", name: "Recibida", hint: "Te confirmamos en breve." }, { id: "confirmada", name: "Confirmada" }];
  const picksUp = ride === "pickup" || ride === "both";
  if (picksUp) stages.push({ id: "en-camino", name: `Vamos por ${pet.name}` });
  if (service !== "traslado" || ride !== "dropoff") stages.push({ id: "en-clinica", name: "En la veterinaria" });
  if (service !== "traslado") stages.push({ id: "listo", name: "Listo" });
  if (ride === "dropoff" || ride === "both") stages.push({ id: "en-casa", name: "De regreso en casa" });
  return stages;
}

function ActiveRequest(request) {
  const stages = stagesOf(request);
  const current = Math.max(0, stages.findIndex(({ id }) => id === request.status));
  return li(
    { class: "request" },
    div({ class: "request-head" }, div(h3(`${request.serviceName} para ${request.pet.name}`), p({ class: "muted" }, describeWhen(request))), Tag(request.folio)),
    ol(
      { class: "stages" },
      stages.map(({ name, hint }, index) =>
        li({ title: name, class: index < current ? "is-done" : index === current ? "is-current" : "", ...(index === current && { "aria-current": "step" }) }, div(p(name), index === current && hint ? p({ class: "muted" }, hint) : null)),
      ),
    ),
    a({ class: "button button-line", href: whatsappLink(request), target: "_blank", rel: "noopener" }, Icon("chat", "size-5"), "Escribir por WhatsApp"),
  );
}

function PastRequest(request) {
  const repeat = () => {
    openRequest(request.service, { fresh: true });
    draft.option.val = request.option;
    if (pets.rawVal.some(({ id }) => id === request.pet.id)) draft.petId.val = request.pet.id;
    navigate(`/pedir/${request.service}/1`);
  };
  return li(
    { class: "past" },
    div(h3(`${request.serviceName} para ${request.pet.name}`), p({ class: "muted" }, describeWhen(request))),
    button({ type: "button", class: "button button-line", onclick: repeat }, "Pedir de nuevo"),
  );
}

function ForgetButton() {
  const asking = van.state(false);
  return () =>
    asking.val
      ? div(
          { class: "forget" },
          p("Se borran de este dispositivo tus datos, mascotas y solicitudes guardadas."),
          div({ class: "actions" }, button({ type: "button", class: "button button-line", onclick: () => (asking.val = false) }, "Cancelar"), button({ type: "button", class: "button button-primary", onclick: forgetEverything }, "Borrar")),
        )
      : button({ type: "button", class: "link", onclick: () => (asking.val = true) }, "Borrar mis datos de este dispositivo");
}

const isPast = (request) => (request.to ?? request.date) < today() || ["listo", "en-casa"].includes(request.status);

function RequestList() {
  return () => {
    if (!requests.val.length)
      return div(
        { class: "empty" },
        h2({ class: "title" }, "Todavía no has pedido nada"),
        p({ class: "muted" }, "Aquí vas a ver cómo va cada servicio que pidas."),
        a({ class: "button button-primary", href: href("/") }, "Pedir un servicio"),
      );
    const active = requests.val.filter((request) => !isPast(request));
    const past = requests.val.filter(isPast);
    return div(
      active.length ? ul({ class: "requests" }, active.map(ActiveRequest)) : null,
      past.length ? section(h2({ class: "subtitle" }, "Anteriores"), ul({ class: "requests" }, past.map(PastRequest))) : null,
    );
  };
}

function SavedData() {
  return div(div({ class: "saved-columns" }, MyPets(), MyContacts()), () => (requests.val.length || pets.val.length || contacts.val.length ? div(ForgetButton()) : div()));
}

export default function RequestsPage() {
  return div(
    { class: "page" },
    Scene({ variant: "flow", mood: van.state(requests.rawVal.length ? "idle" : "otro") }, Header("/solicitudes")),
    main(
      { class: "sheet" },
      div(
        { class: "wrap" },
        h1({ class: "title requests-title" }, "Mis solicitudes"),
        Tabs({
          label: "Mis solicitudes",
          tabs: [
            { id: "requests", name: "Solicitudes", content: RequestList() },
            { id: "saved", name: "Mascotas y datos", content: SavedData() },
          ],
        }),
      ),
    ),
    BottomNav("/solicitudes"),
  );
}
