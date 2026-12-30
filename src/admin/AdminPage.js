// Marco del panel: barra superior, menú y la sección actual.
import van from "vanjs-core";
import { createBackdrop } from "../canela/backdrop.js";
import { href } from "../core/router.js";
import Icon from "../ui/Icon.js";
import Logo from "../ui/Logo.js";
import AppointmentsView from "./appointments/AppointmentsView.js";
import { pendingCount } from "./appointments/appointmentStore.js";
import { signOut } from "./session.js";
import BusinessView from "./site/BusinessView.js";
import LookView from "./site/LookView.js";
import ServicesView from "./site/ServicesView.js";
import { discard, isDirty, savedVersion } from "./site/siteStore.js";

const { a, button, div, h1, header, main, nav, p, span } = van.tags;

const SECTIONS = [
  { id: "citas", name: "Citas", icon: "calendar", view: AppointmentsView },
  { id: "servicios", name: "Servicios", icon: "tag", view: ServicesView },
  { id: "negocio", name: "Negocio", icon: "store", view: BusinessView },
  { id: "apariencia", name: "Apariencia", icon: "palette", view: LookView },
];

const PendingBadge = () => span({ class: () => (pendingCount.val ? "badge" : "hidden") }, pendingCount, span({ class: "sr-only" }, " por confirmar"));

const links = (current, withIcon) =>
  SECTIONS.map(({ id, name, icon }) =>
    a({ href: href(`/${id}`), ...(id === current && { "aria-current": "page" }) }, withIcon ? span({ class: "nav-icon" }, Icon(icon), id === "citas" ? PendingBadge() : null) : null, span(name), !withIcon && id === "citas" ? PendingBadge() : null),
  );

function leave() {
  if (isDirty.rawVal) {
    if (!confirm("Tienes cambios sin guardar. Si sales, se pierden.")) return;
    discard();
  }
  signOut();
}

export default function AdminPage(path) {
  const [id, ...rest] = path.split("/").filter(Boolean);
  const section = SECTIONS.find((item) => item.id === id) ?? SECTIONS[0];
  const { title = section.name, subtitle, content } = section.view(rest);
  return div(
    { class: "page admin" },
    div(
      { class: "admin-head" },
      createBackdrop().node,
      header(
        { class: "topbar wrap" },
        // Se redibuja al guardar un nombre o un logo nuevos.
        () => div((savedVersion.val, Logo())),
        nav({ class: "topbar-nav", "aria-label": "Panel" }, links(section.id, false)),
        div(
          { class: "admin-tools" },
          a({ href: "/", target: "_blank", rel: "noopener", title: "Ver mi página", "aria-label": "Ver mi página" }, Icon("external")),
          button({ type: "button", title: "Salir", "aria-label": "Salir", onclick: leave }, Icon("logout")),
        ),
      ),
      div({ class: "wrap admin-title" }, h1(title), subtitle ? p(subtitle) : null),
    ),
    main({ class: "sheet" }, div({ class: "wrap" }, content)),
    nav({ class: "bottomnav", "aria-label": "Panel" }, links(section.id, true)),
  );
}
