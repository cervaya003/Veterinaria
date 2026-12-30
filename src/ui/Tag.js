import van from "vanjs-core";

const { div, span } = van.tags;

/** Placa de collar con el folio. */
export default function Tag(folio, { swing = false } = {}) {
  return div({ class: `tag ${swing ? "tag--swing" : ""}`, "aria-label": `Folio ${folio}` }, span({ class: "tag-ring", "aria-hidden": "true" }), span({ class: "tag-plate" }, `#${folio}`));
}
