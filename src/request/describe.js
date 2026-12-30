// Textos de una solicitud: los comparten el resumen, la pantalla final, WhatsApp y el calendario.
import { dayAndMonth, formatTime, longDate } from "../core/dates.js";
import { CLINIC } from "../data/clinic.js";
import { RIDES } from "../data/services.js";

export const PERIODS = [
  { id: "manana", name: "Por la mañana" },
  { id: "tarde", name: "Por la tarde" },
];

export function describeWhen({ from, to, date, time }) {
  if (from && to) return `Del ${dayAndMonth(from)} al ${dayAndMonth(to)}`;
  if (!date) return "";
  const hour = typeof time === "number" ? `, ${formatTime(time)}` : time ? `, ${PERIODS.find((item) => item.id === time).name.toLowerCase()}` : "";
  return `${longDate(date)}${hour}`.replace(/^./, (letter) => letter.toUpperCase());
}

export const describeRide = (ride) => RIDES.find((item) => item.id === ride)?.name ?? "";

export const whatsappLink = (request) => {
  const text = request
    ? `Hola, soy ${request.client.name}. Escribo por mi solicitud #${request.folio}: ${request.serviceName} para ${request.pet.name}. ${describeWhen(request)}.`
    : "Hola, quiero información para mi mascota.";
  return `https://wa.me/52${CLINIC.whatsapp}?text=${encodeURIComponent(text)}`;
};

/** Archivo .ics: lo abren el calendario de iPhone, Android, Google y Outlook. */
export function calendarFile(request) {
  const compact = (key) => key.replaceAll("-", "");
  const clock = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}${String(minutes % 60).padStart(2, "0")}00`;
  const start = request.from ?? request.date;
  const end = request.to ?? request.date;
  const timed = typeof request.time === "number";
  const escape = (text) => text.replace(/([,;\\])/g, "\\$1");
  const nextDay = (key) => {
    const [year, month, day] = key.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
  };
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Canela Veterinaria//ES",
    "BEGIN:VEVENT",
    `UID:${request.folio}@canela-veterinaria`,
    `DTSTAMP:${new Date(request.createdAt).toISOString().replace(/[-:]|\.\d{3}/g, "")}`,
    timed ? `DTSTART:${compact(start)}T${clock(request.time)}` : `DTSTART;VALUE=DATE:${compact(start)}`,
    timed ? `DTEND:${compact(end)}T${clock(request.time + (request.minutes ?? 60))}` : `DTEND;VALUE=DATE:${compact(nextDay(end))}`,
    `SUMMARY:${escape(`${request.serviceName} de ${request.pet.name}`)}`,
    `LOCATION:${escape(`${CLINIC.name}, ${CLINIC.address}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
