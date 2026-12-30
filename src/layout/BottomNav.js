import van from "vanjs-core";
import { href } from "../core/router.js";
import Icon from "../ui/Icon.js";
import { NAV } from "./Header.js";
import { InstallNavItem } from "./InstallDialog.js";

const { nav, a, span } = van.tags;

export default function BottomNav(current) {
  return nav(
    { class: "bottomnav", "aria-label": "Principal" },
    NAV.map(({ path, name, icon }) => a({ href: href(path), ...(path === current && { "aria-current": "page" }) }, Icon(icon), span(name))),
    InstallNavItem(),
  );
}
