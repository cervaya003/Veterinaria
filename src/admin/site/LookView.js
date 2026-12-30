// Apariencia: logo y colores, con una vista previa que cambia al momento.
import van from "vanjs-core";
import { formatPrice } from "../../core/format.js";
import { themeStyle } from "../../core/theme.js";
import { DEFAULT_CLINIC } from "../../data/clinic.js";
import { lowestPrice } from "../../data/services.js";
import { createBackdrop } from "../../canela/backdrop.js";
import Icon from "../../ui/Icon.js";
import Logo from "../../ui/Logo.js";
import ServiceArt from "../../ui/ServiceArt.js";
import { Switch } from "../../ui/form.js";
import { notify } from "../notify.js";
import { change, draft, errors, structure, write } from "./siteStore.js";

const { button, div, h2, img, input, label, p, section, span } = van.tags;

const PALETTES = [
  { name: "Canela", ...DEFAULT_CLINIC.colors },
  { name: "Bosque", main: "#1c5a45", accent: "#ffd166" },
  { name: "Uva", main: "#56328c", accent: "#ffc9de" },
  { name: "Terracota", main: "#a1401f", accent: "#ffe08a" },
  { name: "Laguna", main: "#0b6272", accent: "#ffcf5c" },
  { name: "Frambuesa", main: "#a01f52", accent: "#c8f0dc" },
];
const LOGO_WIDTH = 480;
const LOGO_HEIGHT = 200;

/** Achica el logo antes de guardarlo: sale de unos cuantos KB. */
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const picture = new Image();
    picture.src = url;
    await picture.decode();
    // Algunos SVG no dicen su tamaño.
    const width = picture.naturalWidth || LOGO_HEIGHT;
    const height = picture.naturalHeight || LOGO_HEIGHT;
    const scale = Math.min(1, LOGO_WIDTH / width, LOGO_HEIGHT / height);
    const canvas = Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) });
    canvas.getContext("2d").drawImage(picture, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.9);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function LogoCard() {
  const { logo, logoHasName } = draft.rawVal.clinic;
  const picker = input({
    type: "file",
    id: "logo-file",
    accept: "image/*",
    class: "sr-only",
    onchange: async () => {
      const [file] = picker.files;
      if (!file) return;
      try {
        const image = await shrink(file);
        change((next) => (next.clinic.logo = image), { reshape: true });
      } catch {
        notify("No pudimos abrir esa imagen. Prueba con un PNG o JPG.");
      }
    },
  });
  return section(
    { class: "card" },
    h2({ class: "subtitle" }, "Logo"),
    p({ class: "field-hint" }, "De preferencia un PNG con fondo transparente: va sobre tu color principal."),
    div(
      { class: "logo-field" },
      logo ? div({ class: "logo-preview" }, img({ src: logo, alt: "Tu logo" })) : null,
      picker,
      label({ class: "button button-line", for: "logo-file" }, Icon("image", "size-5"), logo ? "Cambiar" : "Subir logo"),
      logo ? button({ type: "button", class: "button button-line", onclick: () => change((next) => Object.assign(next.clinic, { logo: "", logoHasName: false }), { reshape: true }) }, Icon("trash", "size-5"), "Quitar") : null,
    ),
    logo ? Switch({ label: "Mi logo ya trae el nombre", hint: "Enciéndelo para no repetirlo al lado.", checked: logoHasName, onchange: (on) => write("clinic.logoHasName", on) }) : null,
  );
}

function ColorField({ name, label: text, hint }) {
  const path = `clinic.colors.${name}`;
  return div(
    { class: "color-field" },
    input({ type: "color", id: path.replaceAll(".", "-"), value: () => draft.val.clinic.colors[name], oninput: (event) => write(path, event.target.value) }),
    label({ for: path.replaceAll(".", "-") }, span(text), span({ class: "choice-hint" }, hint)),
    p({ class: "field-error", "aria-live": "polite" }, () => errors.val[path] ?? ""),
  );
}

function ColorsCard() {
  const isCurrent = ({ main, accent }) => draft.val.clinic.colors.main === main && draft.val.clinic.colors.accent === accent;
  const pick = ({ main, accent }) => {
    change((next) => (next.clinic.colors = { main, accent }));
    errors.val = {};
  };
  return section(
    { class: "card" },
    h2({ class: "subtitle" }, "Colores"),
    div(
      { class: "palettes", role: "group", "aria-label": "Combinaciones" },
      PALETTES.map((palette) => button({ type: "button", class: "palette", "aria-pressed": () => String(isCurrent(palette)), onclick: () => pick(palette) }, span({ class: "palette-colors", "aria-hidden": "true", style: `background:linear-gradient(115deg, ${palette.main} 62%, ${palette.accent} 62%)` }), palette.name)),
    ),
    ColorField({ name: "main", label: "Color principal", hint: "Portada y botones." }),
    ColorField({ name: "accent", label: "Color de acento", hint: "La pelota, lo que se elige y los detalles." }),
  );
}

/** La portada en chiquito, con los cambios que todavía no se guardan. */
function Preview() {
  return div(
    { class: "look-preview", inert: true, "aria-hidden": "true", style: () => themeStyle(draft.val.clinic.colors) },
    div(
      { class: "look-scene" },
      createBackdrop().node,
      () => div({ class: "look-logo" }, Logo(draft.val.clinic)),
      p({ class: "look-slogan" }, () => span(draft.val.clinic.slogan[0]), () => span(draft.val.clinic.slogan[1])),
      span({ class: "look-ball" }),
    ),
    () =>
      div(
        { class: "look-sheet" },
        draft.val.services.filter(({ active }) => active !== false).slice(0, 4).map((service, index) => {
          const price = lowestPrice(service, draft.val.clinic.transport);
          return div({ class: `tile ${index === 0 ? "is-active" : ""}` }, ServiceArt(service.id), span({ class: "tile-text" }, span(service.name), span({ class: "tile-price" }, price === null ? "Te cotizamos" : `Desde ${formatPrice(price)}`)));
        }),
        span({ class: "button button-primary" }, "Enviar solicitud"),
      ),
  );
}

export default function LookView() {
  return {
    subtitle: "Tu logo y tus colores en toda la página.",
    content: div({ class: "look" }, () => (structure.val, div({ class: "look-form" }, LogoCard(), ColorsCard())), div({ class: "look-side" }, p({ class: "filter-name" }, "Así se ve"), Preview())),
  };
}
