// Parque detrás de Canela: tres capas que se mueven a distinta velocidad según hacia dónde mira.
// Se pinta con blanco y negro translúcidos para que funcione igual sobre el azul de día y el de noche.
import van from "vanjs-core";

const { svg } = van.tags("http://www.w3.org/2000/svg");
const { div, span } = van.tags;

const lit = (x, y, w = 12, h = 15) => `<rect class="lit" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/>`;
const home = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-48-52 0-92l48 40v52h-96Z"/><path d="M20-94h13v32H20z"/>${lit(-30, -42)}${lit(17, -42)}</g>`;
const tower = (x, y, floors) => `<g transform="translate(${x} ${y})"><rect x="-34" y="${-floors * 30 - 14}" width="68" height="${floors * 30 + 14}" rx="4"/>${Array.from({ length: floors }, (_, i) => lit(-22, -floors * 30 - 2 + i * 30) + lit(9, -floors * 30 - 2 + i * 30)).join("")}</g>`;
const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0v-50H5V0Z"/><path d="M0-128c28 0 38 20 34 40 11 24-9 40-34 40s-45-16-34-40c-4-20 6-40 34-40Z"/></g>`;
const pine = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-5 0v-16h-27l19-31h-12L0-104l25 57H13l19 31H5V0Z"/>`;
const fence = (from, to, y) => `<path d="M${from} ${y - 30}H${to}M${from} ${y - 14}H${to}" stroke="currentColor" stroke-width="5"/>${Array.from({ length: Math.floor((to - from) / 24) }, (_, i) => `<path d="M${from + i * 24 + 6} ${y + 12}v-52l6-8 6 8v52Z"/>`).join("")}`;
const cloud = "M30 60a26 26 0 0 1 2-52 40 40 0 0 1 72-4 30 30 0 0 1 44 26 17 17 0 0 1-2 30Z";

const LAYERS = [
  {
    depth: 10,
    markup: `<path d="M0 500V338q170-92 380-40t420-26 420 14 380-10v224Z"/>${tower(300, 306, 4)}${tower(376, 304, 6)}${home(470, 312, 0.9)}${tower(690, 300, 5)}${home(780, 288)}${tower(1010, 286, 6)}${tower(1086, 292, 4)}${home(1360, 296, 1.1)}${tower(1470, 286, 5)}${tower(120, 316, 5)}`,
  },
  {
    depth: 22,
    markup: `<path d="M0 500V398q220-66 460-14t520-22 620 6v132Z"/>${tree(70, 392, 1.1)}${pine(190, 376)}${pine(236, 374, 0.75)}${tree(560, 402, 0.95)}${pine(640, 402, 0.9)}${tree(890, 384, 1.15)}${pine(985, 374, 0.8)}${tree(1290, 370, 1.2)}${pine(1400, 372, 1.1)}${tree(1540, 372)}`,
  },
  { depth: 40, markup: `<path d="M-60 500v-46q400-34 860-10t860-8v64Z"/>${fence(-40, 1640, 452)}` },
];

/** Devuelve el fondo y `look(x, y)`, que lo desplaza un poco en sentido contrario a la mirada. */
export function createBackdrop() {
  const layers = LAYERS.map(({ markup }, index) => {
    const layer = svg({ viewBox: "0 0 1600 500", preserveAspectRatio: "xMidYMax slice", class: `park park-${index + 1}` });
    layer.innerHTML = markup;
    return layer;
  });
  const clouds = [0, 1, 2, 3].map((index) => {
    const node = svg({ viewBox: "0 0 166 62", class: `cloud cloud-${index + 1}` });
    node.innerHTML = `<path d="${cloud}"/>`;
    return node;
  });
  return {
    node: div({ class: "backdrop", "aria-hidden": "true" }, span({ class: "halo" }), clouds, layers),
    look(x, y) {
      layers.forEach((layer, index) => (layer.style.transform = `translate3d(${-x * LAYERS[index].depth}px, ${Math.max(0, -y) * LAYERS[index].depth * 0.3}px, 0)`));
    },
  };
}
