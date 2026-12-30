// Dibujos a color de cada servicio, con la misma paleta de Canela.
import van from "vanjs-core";

const { svg } = van.tags("http://www.w3.org/2000/svg");
const ink = "#13233A", blue = "var(--color-blue)", ball = "var(--color-ball)", fur = "#C9763B", cream = "#F8E4C6", sky = "#BFDDFB";

const ART = {
  consulta: `<path d="M22 12h-6v20a18 18 0 0 0 36 0V12h-6" fill="none" stroke="${blue}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 50v8a17 17 0 0 0 34 0v-9" fill="none" stroke="${blue}" stroke-width="7" stroke-linecap="round"/><circle cx="68" cy="40" r="13" fill="${ink}"/><circle cx="68" cy="40" r="7.500" fill="${ball}"/>`,
  vacunas: `<g transform="rotate(-42 40 42)"><path d="M64 42h18" stroke="${ink}" stroke-width="4" stroke-linecap="round"/><rect x="16" y="29" width="46" height="26" rx="6" fill="#fff" stroke="${blue}" stroke-width="5"/><path d="M34 34h23v16H34z" fill="${ball}"/><path d="M40 29v8M50 29v8" stroke="${blue}" stroke-width="3.500" stroke-linecap="round"/><path d="M15 26v32M2 34v16M4 42h11" stroke="${blue}" stroke-width="6" stroke-linecap="round"/></g>`,
  bano: `<g fill="#fff"><circle cx="22" cy="36" r="10"/><circle cx="36" cy="30" r="13"/><circle cx="52" cy="36" r="10"/></g><path d="M58 32c0-9 12-6 14-13 9-3 11 8 5 11 1 8-4 10-10 10s-9-3-9-8Z" fill="${ball}"/><path d="m80 20 7 2-7 4Z" fill="#F08A2E"/><path d="M6 40h72v6a24 24 0 0 1-24 24H30A24 24 0 0 1 6 46Z" fill="${blue}"/><rect x="2" y="36" width="80" height="9" rx="4.500" fill="${ink}"/><path d="m22 70-4 8M62 70l4 8" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>`,
  hospedaje: `<path d="M68 4a15 15 0 1 0 14 21A13 13 0 0 1 68 4Z" fill="${ink}"/><path d="M12 42h52v36H12z" fill="${cream}"/><path d="M2 44 38 14l36 30-6 7-30-24L8 51Z" fill="${fur}"/><path d="M24 78V60a14 14 0 0 1 28 0v18Z" fill="${blue}"/><circle cx="32" cy="64" r="2.600" fill="${ball}"/><circle cx="44" cy="64" r="2.600" fill="${ball}"/>`,
  traslado: `<path d="M4 22q0-8 8-8h38q6 0 9 5l9 15 10 3q6 2 6 9v14H4Z" fill="${blue}"/><path d="M50 20q4 0 6 4l7 11H50Z" fill="${sky}"/><rect x="12" y="21" width="30" height="17" rx="4" fill="${ink}"/><circle cx="27" cy="30" r="9" fill="${fur}"/><path d="M18 24c-6 2-6 13-1 14 4 0 5-9 6-13ZM36 24c6 2 6 13 1 14-4 0-5-9-6-13Z" fill="#8E4A23"/><circle cx="24" cy="30" r="1.700" fill="${ink}"/><circle cx="30" cy="30" r="1.700" fill="${ink}"/><rect x="78" y="44" width="6" height="8" rx="3" fill="${ball}"/><g fill="${ink}"><circle cx="22" cy="61" r="9"/><circle cx="64" cy="61" r="9"/></g><g fill="#CFD9E6"><circle cx="22" cy="61" r="4"/><circle cx="64" cy="61" r="4"/></g>`,
  otro: `<path d="M14 10h56a10 10 0 0 1 10 10v30a10 10 0 0 1-10 10H40L22 75V60h-8A10 10 0 0 1 4 50V20a10 10 0 0 1 10-10Z" fill="${blue}"/><g fill="${ball}"><ellipse cx="42" cy="43" rx="10" ry="8"/><circle cx="28" cy="35" r="4.200"/><circle cx="37" cy="26" r="4.600"/><circle cx="47" cy="26" r="4.600"/><circle cx="56" cy="35" r="4.200"/></g>`,
};

export default function ServiceArt(id) {
  const node = svg({ viewBox: "0 0 88 82", class: "tile-art", "aria-hidden": "true" });
  node.innerHTML = ART[id];
  return node;
}
