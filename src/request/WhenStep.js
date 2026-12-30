// Paso 2: ¿cuándo? Cambia según el servicio: con hora, por noches, un traslado o a convenir.
import van from "vanjs-core";
import { addDays, fromKey, formatTime, isClosed, longDate, nightsBetween, startTimes, today, weekdayShort } from "../core/dates.js";
import { formatPrice } from "../core/format.js";
import { CLINIC } from "../data/clinic.js";
import { RIDES } from "../data/services.js";
import { Choices, Field, Switch } from "../ui/form.js";
import Calendar from "./Calendar.js";
import { PERIODS } from "./describe.js";
import { currentOption, currentPet, currentService, draft, optionPrice } from "./store.js";

const { div, h1, label, input, span, p, fieldset, legend } = van.tags;

const VACCINES = [
  { id: "si", name: "Sí" },
  { id: "no", name: "No" },
  { id: "no-se", name: "No sé" },
];
const RIDE_MINUTES = 60;

const picksUp = () => draft.ride.val === "pickup" || draft.ride.val === "both";

function timesFor(date) {
  const { mode } = currentService();
  if (mode === "quote") return date && !isClosed(date) ? PERIODS : [];
  const minutes = mode === "ride" ? RIDE_MINUTES : currentOption().minutes;
  // Si pasamos por la mascota, la cita empieza cuando ya dio tiempo de traerla.
  const earliest = mode === "slot" && picksUp() ? CLINIC.transport.firstSlotHour * 60 : undefined;
  return startTimes(date, minutes, earliest).map((time) => ({ id: time, name: formatTime(time) }));
}

function DayPicker({ error, onPick }) {
  const days = Array.from({ length: CLINIC.maxDaysAhead + 1 }, (_, index) => addDays(today(), index));
  return fieldset(
    { class: "choices" },
    legend({ class: "sr-only" }, "Día"),
    div(
      { class: "days" },
      days.map((key) => {
        const closed = !timesFor(key).length;
        return label(
          { class: `day ${closed ? "is-closed" : ""}` },
          input({ type: "radio", name: "date", value: key, disabled: closed, checked: () => draft.date.val === key, "aria-label": `${longDate(key)}${closed ? ", no disponible" : ""}`, onchange: () => onPick(key) }),
          span({ class: "day-name" }, key === today() ? "hoy" : weekdayShort(key)),
          span({ class: "day-number" }, fromKey(key).getDate()),
        );
      }),
    ),
    p({ class: "field-error", "aria-live": "polite" }, () => error.val),
  );
}

export default function WhenStep() {
  const service = currentService();
  const pet = currentPet();
  const isStay = service.mode === "stay";
  const isRide = service.mode === "ride";
  const errors = { date: van.state(""), time: van.state(""), vaccines: van.state("") };

  // Si al cambiar el día o el traslado la hora elegida ya no existe, se suelta.
  const keepValidTime = () => {
    if (draft.time.rawVal !== null && !timesFor(draft.date.rawVal).some(({ id }) => id === draft.time.rawVal)) draft.time.val = null;
  };
  const pickDay = (key) => {
    draft.date.val = key;
    errors.date.val = "";
    keepValidTime();
  };
  const setRide = (ride) => {
    draft.ride.val = ride;
    // El estado de VanJS se lee ya actualizado; solo el dibujo espera al siguiente cuadro.
    keepValidTime();
  };

  const rideChoices = () =>
    Choices({
      name: "ride",
      title: isRide ? "¿Qué necesitas?" : "¿Qué hacemos?",
      hideTitle: !isRide,
      options: RIDES,
      value: draft.ride,
      layout: "stack",
      render: ({ id, name }) => span({ class: "choice-row" }, span(name), span({ class: "choice-price" }, `${isRide ? "" : "+"}${formatPrice(CLINIC.transport[id])}`)),
      onPick: setRide,
    });

  const timesHost = div();
  van.derive(() => {
    const times = draft.date.val ? timesFor(draft.date.val) : null;
    timesHost.replaceChildren(
      times
        ? Choices({ name: "time", title: isRide ? "¿A qué hora pasamos?" : service.mode === "quote" ? "¿En qué horario?" : "Hora", options: times, value: draft.time, error: errors.time, layout: "times" })
        : p({ class: "muted" }, "Elige un día para ver las horas."),
    );
  });

  const rideNote = p({ class: "note", "aria-live": "polite" }, () => {
    if (!draft.ride.val) return "";
    if (isStay) return "Te confirmamos la hora del traslado por WhatsApp.";
    if (typeof draft.time.val !== "number") return "";
    if (isRide) return `${draft.ride.val === "dropoff" ? "Entregamos" : "Pasamos"} entre ${formatTime(draft.time.val)} y ${formatTime(draft.time.val + RIDE_MINUTES)}.`;
    if (picksUp()) return `Pasamos por ${pet.name} entre ${formatTime(draft.time.val - 60)} y ${formatTime(draft.time.val)}.`;
    return `Te llevamos a ${pet.name} al terminar.`;
  });

  const transport = CLINIC.transport.withServices && div(
    { class: "transport" },
    Switch({ label: `Recoger a ${pet.name} en casa`, hint: `Desde ${formatPrice(CLINIC.transport.pickup)}`, checked: Boolean(draft.ride.rawVal), onchange: (on) => setRide(on ? "both" : null) }),
    div({ class: () => (draft.ride.val ? "transport-options" : "hidden") }, rideChoices()),
  );

  const element = isStay
    ? div(
        h1({ class: "title" }, "¿Qué días se queda?"),
        Calendar({ from: draft.from, to: draft.to, onChange: () => (errors.date.val = "") }),
        p({ class: "stay-total", "aria-live": "polite" }, () => {
          if (!draft.from.val) return "Toca el día que llega.";
          if (!draft.to.val) return "Ahora toca el día que se va.";
          const nights = nightsBetween(draft.from.val, draft.to.val);
          return `${nights} ${nights === 1 ? "noche" : "noches"}, ${formatPrice(nights * optionPrice(currentOption()))}`;
        }),
        p({ class: "field-error", "aria-live": "polite" }, () => errors.date.val),
        Choices({ name: "vaccines", title: "¿Tiene sus vacunas al día?", options: VACCINES, value: draft.vaccines, error: errors.vaccines, layout: "row" }),
        div({ class: "block" }, Field({ id: "note", label: `${service.noteLabel} (opcional)`, placeholder: service.notePlaceholder, multiline: true, maxlength: 400, value: draft.note.rawVal, oninput: (event) => (draft.note.val = event.target.value) })),
        transport || null,
        rideNote,
      )
    : div(h1({ class: "title" }, "¿Cuándo?"), isRide ? rideChoices() : null, DayPicker({ error: errors.date, onPick: pickDay }), timesHost, (service.mode === "slot" && transport) || null, rideNote);

  return {
    element,
    submit() {
      if (isStay) {
        errors.date.val = draft.from.rawVal && draft.to.rawVal ? "" : "Elige el día que llega y el día que se va.";
        errors.vaccines.val = draft.vaccines.rawVal ? "" : "Elige una opción.";
      } else {
        errors.date.val = draft.date.rawVal ? "" : "Elige un día.";
        errors.time.val = !draft.date.rawVal || draft.time.rawVal !== null ? "" : service.mode === "quote" ? "Elige un horario." : "Elige una hora.";
      }
      return !Object.values(errors).some((error) => error.rawVal);
    },
  };
}
