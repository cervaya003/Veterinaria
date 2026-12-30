import van from "vanjs-core";
import Scene from "../canela/Scene.js";
import { isDemo } from "../core/api.js";
import { CLINIC } from "../data/clinic.js";
import { formatPrice } from "../core/format.js";
import { canInstall, isInstalled, promptInstall, showIosGuide } from "../core/pwa.js";
import { href } from "../core/router.js";
import BottomNav from "../layout/BottomNav.js";
import Header from "../layout/Header.js";
import Icon from "../ui/Icon.js";
import Tag from "../ui/Tag.js";
import { calendarFile, describeRide, describeWhen, whatsappLink } from "./describe.js";

const { div, main, h1, p, a, button, dl, dt, dd, span } = van.tags;

function downloadCalendar(request) {
  const url = URL.createObjectURL(new Blob([calendarFile(request)], { type: "text/calendar" }));
  a({ href: url, download: `cita-${request.folio}.ics` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function InstallCard() {
  return () => {
    if (isInstalled.val || !(canInstall.val || showIosGuide)) return span();
    return div(
      { class: "install" },
      div(p({ class: "install-title" }, "Tenla a la mano"), p(canInstall.val ? `Instala ${CLINIC.shortName} y pide sin buscar la página.` : "Toca Compartir y luego «Agregar a inicio».")),
      canInstall.val ? button({ type: "button", class: "button button-line", onclick: promptInstall }, Icon("download", "size-5"), "Instalar") : null,
    );
  };
}

export default function SentPage(request) {
  const rows = [
    ["Servicio", request.serviceName],
    ["Para", request.pet.name],
    ["Cuándo", describeWhen(request)],
    ["Traslado", request.ride && describeRide(request.ride)],
    ["Total estimado", formatPrice(request.total)],
  ].filter(([, value]) => value);
  return div(
    { class: "page sent" },
    Scene({ variant: "success", mood: van.state("happy"), intro: "rise", celebrate: true }, Header()),
    main(
      { class: "sheet" },
      div(
        { class: "wrap narrow" },
        div({ class: "sent-head" }, Tag(request.folio, { swing: true }), div(h1({ class: "title" }, "¡Listo! Recibimos tu solicitud"), p({ class: "muted" }, "Te confirmamos en breve por WhatsApp."))),
        isDemo ? p({ class: "note" }, "Versión de muestra: esta solicitud solo se guardó en este dispositivo.") : null,
        dl({ class: "facts" }, rows.map(([term, value]) => div(dt(term), dd(value)))),
        div(
          { class: "actions" },
          a({ class: "button button-primary", href: whatsappLink(request), target: "_blank", rel: "noopener" }, Icon("chat", "size-5"), "Escribir por WhatsApp"),
          button({ type: "button", class: "button button-line", onclick: () => downloadCalendar(request) }, Icon("calendar", "size-5"), "Agregar al calendario"),
        ),
        InstallCard(),
        a({ class: "link", href: href("/solicitudes") }, "Ver mis solicitudes", Icon("right", "size-5")),
      ),
    ),
    BottomNav(),
  );
}
