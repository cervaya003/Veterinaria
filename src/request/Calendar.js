import van from "vanjs-core";
import { addDays, fromKey, isClosed, longDate, monthName, nightsBetween, toKey, today } from "../core/dates.js";
import { CLINIC } from "../data/clinic.js";
import Icon from "../ui/Icon.js";

const { div, button, span, p } = van.tags;
const WEEKDAYS = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];
const MONTHS_AHEAD = 6;

/** Calendario de llegada y salida. No se llega ni se sale en un día cerrado, pero la estancia puede incluirlo. */
export default function Calendar({ from, to, onChange }) {
  const start = fromKey(from.rawVal ?? today());
  const month = van.state(toKey(new Date(start.getFullYear(), start.getMonth(), 1)));
  const now = fromKey(today());
  const firstMonth = toKey(new Date(now.getFullYear(), now.getMonth(), 1));
  const lastMonth = toKey(new Date(now.getFullYear(), now.getMonth() + MONTHS_AHEAD, 1));
  const move = (step) => {
    const date = fromKey(month.rawVal);
    month.val = toKey(new Date(date.getFullYear(), date.getMonth() + step, 1));
  };
  const pick = (key) => {
    const picking = from.rawVal && !to.rawVal && key > from.rawVal && nightsBetween(from.rawVal, key) <= CLINIC.maxNights;
    if (picking) to.val = key;
    else {
      from.val = key;
      to.val = null;
    }
    onChange?.();
  };

  const grid = div({ class: "calendar-grid" });
  van.derive(() => {
    const first = fromKey(month.val);
    const offset = (first.getDay() + 6) % 7;
    const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const focused = document.activeElement?.dataset?.day;
    grid.replaceChildren(
      ...Array.from({ length: offset }, () => span()),
      ...Array.from({ length: days }, (_, index) => {
        const key = addDays(month.val, index);
        const edge = key === from.val ? "is-from" : key === to.val ? "is-to" : "";
        const inside = from.val && to.val && key > from.val && key < to.val ? "is-inside" : "";
        const complete = from.val && to.val ? "is-complete" : "";
        return button(
          { type: "button", "data-day": key, class: `calendar-day ${edge} ${inside} ${edge && complete}`, disabled: key < today() || isClosed(key), "aria-pressed": String(Boolean(edge)), "aria-label": longDate(key), onclick: () => pick(key) },
          span(index + 1),
        );
      }),
    );
    if (focused) grid.querySelector(`[data-day="${focused}"]`)?.focus();
  });

  return div(
    { class: "calendar" },
    div(
      { class: "calendar-head" },
      button({ type: "button", class: "icon-button", "aria-label": "Mes anterior", disabled: () => month.val <= firstMonth, onclick: () => move(-1) }, Icon("left")),
      p({ "aria-live": "polite" }, () => monthName(month.val)),
      button({ type: "button", class: "icon-button", "aria-label": "Mes siguiente", disabled: () => month.val >= lastMonth, onclick: () => move(1) }, Icon("right")),
    ),
    div({ class: "calendar-grid calendar-week", "aria-hidden": "true" }, WEEKDAYS.map((day) => span(day))),
    grid,
  );
}
