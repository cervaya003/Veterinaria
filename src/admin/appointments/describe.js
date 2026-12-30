// Textos de una cita vista por el dueño.
import { addDays, formatTime, longDate, nightsBetween, today } from "../../core/dates.js";
import { formatPrice } from "../../core/format.js";
import { CLINIC } from "../../data/clinic.js";
import { describeWhen } from "../../request/describe.js";
import { isFinished, stagesOf } from "../../request/stages.js";

export const titleOf = ({ serviceName, pet }) => `${serviceName} para ${pet.name}`;

export function statusOf(request) {
  if (request.status === "recibida") return { name: "Por confirmar", tone: "waiting" };
  if (request.status === "cancelada") return { name: "Cancelada", tone: "canceled" };
  const { name } = stagesOf(request).find(({ id }) => id === request.status) ?? { name: "Confirmada" };
  return { name, tone: isFinished(request) ? "done" : "going" };
}

export function shortTime({ time, from, to }) {
  if (from && to) {
    const nights = nightsBetween(from, to);
    return `${nights} ${nights === 1 ? "noche" : "noches"}`;
  }
  return typeof time === "number" ? formatTime(time) : { manana: "Mañana", tarde: "Tarde" }[time] ?? "";
}

export function dayTitle(key) {
  const now = today();
  const name = longDate(key);
  if (key === now) return `Hoy, ${name}`;
  if (key === addDays(now, 1)) return `Mañana, ${name}`;
  return name.replace(/^./, (letter) => letter.toUpperCase());
}

/** Mensaje de WhatsApp para el cliente, según cómo va su cita. */
export function messageFor(request) {
  const { client, folio, status, total } = request;
  const hello = `Hola, ${client.name.split(" ")[0]}. Te escribimos de ${CLINIC.name}.`;
  const what = `${titleOf(request)}, ${describeWhen(request).replace(/^./, (letter) => letter.toLowerCase())}`;
  if (status === "recibida") return `${hello} Recibimos tu solicitud #${folio}: ${what}.`;
  if (status === "cancelada") return `${hello} No vamos a poder atender tu solicitud #${folio}: ${what}. ¿Te acomoda otro día?`;
  if (status === "confirmada") return `${hello} Tu cita está confirmada: ${what}.${total === null ? "" : ` Total estimado: ${formatPrice(total)}.`} Folio #${folio}.`;
  return `${hello} Así va tu cita #${folio}: ${statusOf(request).name}.`;
}
export const whatsappTo = (request) => `https://wa.me/52${request.client.phone}?text=${encodeURIComponent(messageFor(request))}`;
