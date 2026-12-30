import van from "vanjs-core";

const { div, button, span } = van.tags;

/** Pestañas. En pantallas grandes se ven todas a la vez, en columnas (lo decide el CSS). `tabs`: [{ id, name, content }]. Las flechas del teclado cambian de una a otra. */
export default function Tabs({ label, tabs }) {
  const current = van.state(0);
  const buttons = tabs.map(({ id, name }, index) =>
    button({ type: "button", role: "tab", id: `tab-${id}`, "aria-controls": `panel-${id}`, "aria-selected": () => String(current.val === index), tabindex: () => (current.val === index ? 0 : -1), onclick: () => (current.val = index) }, name),
  );
  const onkeydown = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const next = (current.rawVal + step + tabs.length) % tabs.length;
    current.val = next;
    buttons[next].focus();
  };
  return div(
    { class: "tab-group" },
    div({ class: "tabs", role: "tablist", "aria-label": label, style: () => `--count:${tabs.length};--current:${current.val}`, onkeydown }, span({ class: "tabs-pill", "aria-hidden": "true" }), buttons),
    tabs.map(({ id, content }, index) => div({ class: () => `tab-panel ${current.val === index ? "" : "is-hidden"}`, role: "tabpanel", id: `panel-${id}`, "aria-labelledby": `tab-${id}` }, content)),
  );
}
