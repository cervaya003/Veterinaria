import van from "vanjs-core";
import { PRICE, bind } from "./siteStore.js";

const { div, input, label, p, span } = van.tags;

/** Campo de precio en pesos. */
export default function PriceField({ path, label: text, required = false }) {
  const { id, value, error, oninput } = bind(path, PRICE);
  return div(
    { class: "field" },
    label({ for: id }, text),
    div({ class: "price" }, span({ "aria-hidden": "true" }, "$"), input({ id, class: "input", type: "text", inputmode: "numeric", maxlength: 6, value, placeholder: required ? "" : "Por cotizar", "aria-invalid": () => String(Boolean(error.val)), oninput })),
    p({ class: "field-error", "aria-live": "polite" }, () => error.val),
  );
}
