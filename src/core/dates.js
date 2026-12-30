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
/** Horario de un día ({ opens, closes }) o null si está cerrado. */
export const hoursOf = (key) => (CLINIC.closedDates.includes(key) ? null : CLINIC.week[fromKey(key).getDay()]);
export const isClosed = (key) => !hoursOf(key);

const text = (options) => {
  const format = new Intl.DateTimeFormat("es-MX", options);
  return (key) => format.format(fromKey(key)).replace(".", "");
};
const weekdayLong = text({ weekday: "long" });
export const weekdayShort = text({ weekday: "short" });
export const monthName = text({ month: "long", year: "numeric" });
export const dayAndMonth = text({ day: "numeric", month: "short" });
export const longDate = text({ weekday: "long", day: "numeric", month: "long" });

export function formatTime(minutes) {
  const hour = Math.floor(minutes / 60);
  return `${hour % 12 || 12}:${pad(minutes % 60)}\u00a0${hour < 12 ? "am" : "pm"}`;
}

/** Horas de inicio de un día. `earliest`: primera hora posible si antes hay que recoger a la mascota. */
export function startTimes(key, duration, earliest = 0) {
  const hours = key ? hoursOf(key) : null;
  if (!hours) return [];
  const now = new Date();
  const soonest = key === toKey(now) ? now.getHours() * 60 + now.getMinutes() + 60 : 0;
  const times = [];
  for (let start = hours.opens; start + duration <= hours.closes; start += 30) if (start >= earliest && start >= soonest) times.push(start);
  return times;
}

export function openStatus(now = new Date()) {
  const minutes = now.getHours() * 60 + now.getMinutes();
  const todayKey = toKey(now);
  const hours = hoursOf(todayKey);
  if (hours && minutes >= hours.opens && minutes < hours.closes) return { isOpen: true, label: `Abierto, cierra ${formatTime(hours.closes)}` };
  // Busca el siguiente día abierto (con tope, por si el negocio cerró todos los días).
  for (let days = hours && minutes < hours.opens ? 0 : 1; days <= 31; days += 1) {
    const key = addDays(todayKey, days);
    const next = hoursOf(key);
    if (!next) continue;
    const when = days === 0 ? "hoy" : days === 1 ? "mañana" : `el ${days < 7 ? weekdayLong(key) : dayAndMonth(key)}`;
    return { isOpen: false, label: `Cerrado, abre ${when} ${formatTime(next.opens)}` };
  }
  return { isOpen: false, label: "Cerrado por ahora" };
}

const DAY_NAMES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
export const dayName = (day) => DAY_NAMES[day];

/** Junta los días seguidos con el mismo horario: «Lunes a sábado, 9:00 am a 7:00 pm». */
export function groupedHours(week = CLINIC.week) {
  const groups = [];
  for (const day of WEEK_ORDER) {
    const hours = week[day];
    const value = hours ? `${formatTime(hours.opens)} a ${formatTime(hours.closes)}` : "Cerrado";
    const last = groups.at(-1);
    if (last?.value === value) last.days.push(day);
    else groups.push({ days: [day], value });
  }
  return groups.map(({ days, value }) => {
    const [first, last] = [dayName(days[0]), dayName(days.at(-1)).toLowerCase()];
    return { days, value, label: days.length === 1 ? first : `${first} ${days.length === 2 ? "y" : "a"} ${last}` };
  });
}
