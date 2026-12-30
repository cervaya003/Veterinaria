import van from "vanjs-core";
import { CLINIC } from "../data/clinic.js";
import { href } from "../core/router.js";

const { a, span } = van.tags;
const { svg, path, circle, ellipse } = van.tags("http://www.w3.org/2000/svg");

export default function Logo() {
  return a(
    { href: href("/"), class: "logo" },
    svg(
      { viewBox: "0 0 40 44", class: "h-10 w-9", "aria-hidden": "true" },
      circle({ cx: 20, cy: 6, r: 4, fill: "none", stroke: "currentColor", "stroke-width": 3 }),
      circle({ cx: 20, cy: 26, r: 18, fill: "#DDF04B" }),
      ellipse({ cx: 20, cy: 31, rx: 6.5, ry: 5.2, fill: "#13233A" }),
      path({ d: "M11.200 25.500h.01M16.400 20h.01M23.600 20h.01M28.800 25.500h.01", stroke: "#13233A", "stroke-width": 5.2, "stroke-linecap": "round" }),
    ),
    span(CLINIC.name),
  );
}
