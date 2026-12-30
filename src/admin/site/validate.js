import { WEEK_ORDER, dayName } from "../../core/dates.js";
import { INK, MIN_CONTRAST, contrast } from "./color.js";

const HEX = /^#[0-9a-f]{6}$/i;

/** Devuelve los problemas por campo: { "clinic.phone": "Escribe el teléfono a 10 dígitos." }. */
export function validate({ clinic, services }) {
  const problems = {};
  const need = (ok, path, text) => {
    if (!ok) problems[path] = text;
  };
  need(clinic.name.trim(), "clinic.name", "Escribe el nombre del negocio.");
  need(clinic.shortName.trim(), "clinic.shortName", "Escribe un nombre corto.");
  clinic.slogan.forEach((line, index) => need(line.trim(), `clinic.slogan.${index}`, "Escribe esta línea."));
  need(clinic.phone.length === 10, "clinic.phone", "Escribe el teléfono a 10 dígitos.");
  need(clinic.whatsapp.length === 10, "clinic.whatsapp", "Escribe el WhatsApp a 10 dígitos.");
  need(clinic.address.trim(), "clinic.address", "Escribe la dirección.");
  for (const day of WEEK_ORDER) {
    const hours = clinic.week[day];
    need(!hours || hours.opens < hours.closes, `clinic.week.${day}`, `${dayName(day)}: la hora de cerrar debe ser después de abrir.`);
  }
  need(HEX.test(clinic.colors.main) && contrast(clinic.colors.main, "#ffffff") >= MIN_CONTRAST, "clinic.colors.main", "Es muy claro: encima lleva letras blancas y no se leerían. Elige uno más oscuro.");
  need(HEX.test(clinic.colors.accent) && contrast(clinic.colors.accent, INK) >= MIN_CONTRAST, "clinic.colors.accent", "Es muy oscuro: encima lleva letras oscuras y no se leerían. Elige uno más claro.");
  for (const key of ["pickup", "dropoff", "both"]) need(clinic.transport[key] !== null, `clinic.transport.${key}`, "Escribe el precio.");

  services.forEach((service, index) => {
    need(service.name.trim(), `services.${index}.name`, "Escribe el nombre del servicio.");
    service.options.forEach((option, position) => need(option.name.trim(), `services.${index}.options.${position}.name`, "Escribe el nombre."));
  });
  need(services.some(({ active }) => active !== false), "services", "Deja al menos un servicio encendido.");
  return problems;
}
