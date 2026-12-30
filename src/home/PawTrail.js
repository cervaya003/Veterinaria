import van from "vanjs-core";

const { svg } = van.tags("http://www.w3.org/2000/svg");
const PRINT = `<ellipse cx="0" cy="6" rx="8" ry="6.500"/><circle cx="-10" cy="-2" r="3.300"/><circle cx="-4" cy="-8" r="3.500"/><circle cx="4" cy="-8" r="3.500"/><circle cx="10" cy="-2" r="3.300"/>`;
const STEPS = 11;

/** Huellas que cruzan la hoja, como si Canela acabara de pasar. */
export default function PawTrail() {
  const node = svg({ viewBox: "0 0 430 84", class: "trail", "aria-hidden": "true" });
  node.innerHTML = Array.from({ length: STEPS }, (_, i) => {
    const x = 416 - i * 39;
    const y = 42 + Math.sin(i * 0.62) * 13 + (i % 2 ? 12 : -12);
    return `<g style="animation-delay:${i * 0.3}s"><g transform="translate(${x} ${y.toFixed(1)}) rotate(${(-88 + Math.cos(i * 0.62) * -14).toFixed(1)})">${PRINT}</g></g>`;
  }).join("");
  return node;
}
