// Citas del panel. Sin servidor: las de muestra más las que se pidan en este mismo navegador.
import van from "vanjs-core";
import { addDays, today } from "../../core/dates.js";
import { isCanceled, isClosedRequest, isFinished } from "../../request/stages.js";
import { requests, updateRequest } from "../../request/store.js";
import { createSamples } from "./samples.js";

const STORAGE_KEY = "veterinaria.admin.samples.v1";

// Las de muestra se renuevan cada día, para que siempre haya citas de hoy y de mañana.
function loadSamples() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.day === today()) return saved.items;
  } catch {
    // Dañadas o almacenamiento bloqueado: se generan otra vez.
  }
  return createSamples();
}

const samples = van.state(loadSamples());

const TIME_OF_PERIOD = { manana: 540, tarde: 780 };
export const startOf = ({ from, date }) => from ?? date;
const endOf = ({ to, date }) => to ?? date;
const minutesOf = ({ time }) => TIME_OF_PERIOD[time] ?? time ?? 0;

export const appointments = van.derive(() => [...requests.val, ...samples.val].sort((a, b) => startOf(a).localeCompare(startOf(b)) || minutesOf(a) - minutesOf(b)));

const isWaiting = ({ status }) => status === "recibida";
/** Por confirmar y sin abrir. */
export const isNew = (request) => isWaiting(request) && !request.seen;
export const pendingCount = van.derive(() => appointments.val.filter(isWaiting).length);
export const countOn = (key) => appointments.val.filter((request) => !isCanceled(request) && isBetween(request, key, key)).length;

/** Guarda un cambio y devuelve cómo deshacerlo. */
export function updateAppointment(request, changes) {
  const { folio } = request;
  const previous = Object.fromEntries(Object.keys(changes).map((key) => [key, request[key]]));
  const apply = (values) => {
    if (!samples.rawVal.some((item) => item.folio === folio)) return updateRequest(folio, values);
    samples.val = samples.rawVal.map((item) => (item.folio === folio ? { ...item, ...values } : item));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ day: today(), items: samples.rawVal }));
    } catch {
      // Almacenamiento bloqueado: el cambio dura lo que la pestaña.
    }
  };
  apply(changes);
  return () => apply(previous);
}

/** Cita ya confirmada que se cruza con el horario de `request` (o undefined). */
export function findConflict(request) {
  if (typeof request.time !== "number") return undefined;
  const end = (item) => item.time + (item.minutes ?? 60);
  return appointments.val.find((item) => item.folio !== request.folio && !isWaiting(item) && !isClosedRequest(item) && item.date === request.date && typeof item.time === "number" && item.time < end(request) && request.time < end(item));
}

/* Filtros */

export const STATUS_FILTERS = [
  { id: "todas", name: "Todas", test: () => true },
  { id: "nuevas", name: "Nuevas", test: isNew },
  { id: "por-confirmar", name: "Por confirmar", test: isWaiting },
  { id: "confirmadas", name: "Confirmadas", test: (request) => !isWaiting(request) && !isClosedRequest(request) },
  { id: "terminadas", name: "Terminadas", test: isFinished },
  { id: "canceladas", name: "Canceladas", test: isCanceled },
];
export const DAY_FILTERS = [
  { id: "", name: "Todos los días" },
  { id: "hoy", name: "Hoy" },
  { id: "manana", name: "Mañana" },
  { id: "semana", name: "Próximos 7 días" },
];

/** `day`: uno de DAY_FILTERS o una fecha "AAAA-MM-DD". */
export const filters = { status: van.state("todas"), day: van.state(""), service: van.state(""), search: van.state("") };

export function clearFilters() {
  filters.status.val = "todas";
  filters.day.val = "";
  filters.service.val = "";
  filters.search.val = "";
}
export const hasFilters = () => filters.status.val !== "todas" || Boolean(filters.day.val || filters.service.val || filters.search.val);

const isBetween = (request, from, to) => startOf(request) <= to && endOf(request) >= from;
const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

function matchesDay(request) {
  const day = filters.day.val;
  if (!day) return true;
  const now = today();
  const [from, to] = { hoy: [now, now], manana: [addDays(now, 1), addDays(now, 1)], semana: [now, addDays(now, 6)] }[day] ?? [day, day];
  return isBetween(request, from, to);
}

const matchesSearch = ({ folio, pet, client }) => plain(`${folio} ${pet.name} ${client.name} ${client.phone}`).includes(plain(filters.search.val.trim()));

/** Las que pasan todos los filtros, menos el de estado: con ellas se cuenta cada estado. */
const candidates = van.derive(() => appointments.val.filter((request) => matchesDay(request) && (!filters.service.val || request.service === filters.service.val) && matchesSearch(request)));
export const countStatus = (id) => candidates.val.filter(STATUS_FILTERS.find((item) => item.id === id).test).length;
export const visible = van.derive(() => candidates.val.filter(STATUS_FILTERS.find((item) => item.id === filters.status.val).test));
