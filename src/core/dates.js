// Fechas como "AAAA-MM-DD" y horas como minutos desde la medianoche (630 = 10:30).
import { CLINIC } from "../data/clinic.js";

const pad = (value) => String(value).padStart(2, "0");
export const toKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const fromKey = (key) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
};
export const addDays = (key, days) => {
  const date = fromKey(key);
  date.setDate(date.getDate() + days);
  return toKey(date);
};
export const today = () => toKey(new Date());
export const nightsBetween = (from, to) => Math.round((fromKey(to) - fromKey(from)) / 86_400_000);
export const isClosed = (key) => CLINIC.closedDays.includes(fromKey(key).getDay());

const text = (options) => {
  const format = new Intl.DateTimeFormat("es-MX", options);
  return (key) => format.format(fromKey(key)).replace(".", "");
};
export const weekdayShort = text({ weekday: "short" });
export const monthName = text({ month: "long", year: "numeric" });
export const dayAndMonth = text({ day: "numeric", month: "short" });
export const longDate = text({ weekday: "long", day: "numeric", month: "long" });

export function formatTime(minutes) {
  const hour = Math.floor(minutes / 60);
  return `${hour % 12 || 12}:${pad(minutes % 60)}\u00a0${hour < 12 ? "am" : "pm"}`;
}

/** Horas de inicio de un día. `earliest`: primera hora posible si antes hay que recoger a la mascota. */
export function startTimes(key, duration, earliest = CLINIC.opens * 60) {
  if (!key || isClosed(key)) return [];
  const now = new Date();
  const soonest = key === toKey(now) ? now.getHours() * 60 + now.getMinutes() + 60 : 0;
  const times = [];
  for (let start = CLINIC.opens * 60; start + duration <= CLINIC.closes * 60; start += 30) if (start >= earliest && start >= soonest) times.push(start);
  return times;
}

export function openStatus(now = new Date()) {
  const minutes = now.getHours() * 60 + now.getMinutes();
  const isOpen = !CLINIC.closedDays.includes(now.getDay()) && minutes >= CLINIC.opens * 60 && minutes < CLINIC.closes * 60;
  if (isOpen) return { isOpen, label: `Abierto, cierra ${formatTime(CLINIC.closes * 60)}` };
  let key = toKey(now);
  if (minutes >= CLINIC.opens * 60) key = addDays(key, 1);
  while (isClosed(key)) key = addDays(key, 1);
  const when = key === toKey(now) ? "hoy" : key === addDays(toKey(now), 1) ? "mañana" : `el ${new Intl.DateTimeFormat("es-MX", { weekday: "long" }).format(fromKey(key))}`;
  return { isOpen, label: `Cerrado, abre ${when} ${formatTime(CLINIC.opens * 60)}` };
}
