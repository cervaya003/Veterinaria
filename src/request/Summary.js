import van from "vanjs-core";
import { formatPrice } from "../core/format.js";
import { describeRide, describeWhen } from "./describe.js";
import { currentOption, currentPet, currentService, draft, quote } from "./store.js";

const { section, h2, p, dl, div, dt, dd } = van.tags;

const values = () => Object.fromEntries(Object.entries(draft).map(([key, state]) => [key, state.val]));

/** Resumen vivo: se completa conforme se elige. */
export default function Summary() {
  return section(
    { class: "summary" },
    h2("Resumen"),
    () => {
      const service = currentService();
      if (!service) return dl();
      const option = currentOption();
      const data = values();
      const rows = [
        ["Servicio", service.options.length > 1 && option ? option.name : service.name],
        ["Para", currentPet()?.name],
        ["Cuándo", describeWhen(data)],
        ["Traslado", data.ride && describeRide(data.ride)],
      ].filter(([, value]) => value);
      return dl(rows.map(([term, value]) => div(dt(term), dd(value))));
    },
    () => {
      const { lines, total } = quote();
      if (total === undefined) return p({ class: "summary-pay" }, "Pagas en la veterinaria");
      return div(
        lines.length > 1 ? dl({ class: "summary-lines" }, lines.map(({ label, price }) => div(dt(label), dd(formatPrice(price))))) : null,
        div({ class: "summary-total" }, p("Total estimado"), p(formatPrice(total))),
        p({ class: "summary-pay" }, "Pagas en la veterinaria"),
      );
    },
  );
}
