import van from "vanjs-core";
import { CLINIC } from "../data/clinic.js";
import { href } from "../core/router.js";

const { a, img, span } = van.tags;
const { svg, path, circle, ellipse } = van.tags("http://www.w3.org/2000/svg");

/** `clinic`: para dibujarlo con cambios que todavía no se guardan (vista previa del panel). */
export default function Logo(clinic = CLINIC) {
  return a(
    { href: href("/"), class: "logo", ...(clinic.logo && clinic.logoHasName && { "aria-label": clinic.name }) },
    clinic.logo ? img({ class: "logo-image", src: clinic.logo, alt: "" }) : svg(
      { viewBox: "0 0 40 44", class: "h-10 w-9", "aria-hidden": "true" },
      circle({ cx: 20, cy: 6, r: 4, fill: "none", stroke: "currentColor", "stroke-width": 3 }),
      circle({ cx: 20, cy: 26, r: 18, fill: "var(--color-ball)" }),
      ellipse({ cx: 20, cy: 31, rx: 6.5, ry: 5.2, fill: "#13233A" }),
      path({ d: "M11.200 25.500h.01M16.400 20h.01M23.600 20h.01M28.800 25.500h.01", stroke: "#13233A", "stroke-width": 5.2, "stroke-linecap": "round" }),
    ),
    clinic.logo && clinic.logoHasName ? null : span(clinic.name),
  );
}
