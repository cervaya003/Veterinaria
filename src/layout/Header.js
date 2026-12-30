import van from "vanjs-core";
import { openStatus } from "../core/dates.js";
import { href } from "../core/router.js";
import Logo from "../ui/Logo.js";

const { header, nav, a, span } = van.tags;

export const NAV = [
  { path: "/", name: "Inicio", icon: "home" },
  { path: "/solicitudes", name: "Mis solicitudes", icon: "list" },
  { path: "/contacto", name: "Contacto", icon: "phone" },
];

export default function Header(current) {
  const status = openStatus();
  return header(
    { class: "topbar wrap" },
    Logo(),
    nav(
      { class: "topbar-nav", "aria-label": "Principal" },
      NAV.map(({ path, name }) => a({ href: href(path), ...(path === current && { "aria-current": "page" }) }, name)),
    ),
    span({ class: `status ${status.isOpen ? "is-open" : ""}` }, status.label),
  );
}
