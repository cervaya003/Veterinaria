// Citas inventadas para enseñar el panel sin servidor. Se generan alrededor del día de hoy.
import { addDays, isClosed, today } from "../../core/dates.js";

const DAY_MS = 86_400_000;

/** El día abierto número `count` a partir de hoy (0 = hoy, o el siguiente si hoy está cerrado). */
function openDay(count) {
  let key = today();
  for (let tries = 0, left = count; tries < 40; tries += 1) {
    if (!isClosed(key) && left-- <= 0) return key;
    key = addDays(key, 1);
  }
  return key;
}

const dog = (name, size) => ({ name, animal: "perro", size });
const cat = (name) => ({ name, animal: "gato", size: null });
const slot = (service, option, serviceName, minutes, total) => ({ service, option, serviceName, minutes, total });

const ROWS = [
  { ...slot("consulta", "general", "Consulta general", 30, 350), day: 0, time: 600, status: "en-clinica", pet: cat("Michi"), client: "Laura Prueba", note: "No quiere comer desde ayer" },
  { ...slot("bano", "bano-completo", "Baño completo", 60, 370), day: 0, time: 720, status: "confirmada", pet: dog("Rocky", "mediano"), client: "Ana Prueba", ride: "both", address: "Calle de Ejemplo 12, Col. Muestra", references: "Portón verde" },
  { ...slot("vacunas", "antirrabica", "Antirrábica", 30, 260), day: 0, time: 990, status: "recibida", pet: dog("Luna", "chico"), client: "Mario Prueba" },
  { ...slot("consulta", "seguimiento", "Revisión o seguimiento", 30, 250), day: 0, time: 1050, status: "recibida", pet: dog("Bruno", "grande"), client: "Sofía Prueba", note: "Revisión de los puntos" },
  { ...slot("bano", "bano-corte", "Baño y corte", 105, 340), day: 1, time: 600, status: "recibida", pet: dog("Coco", "chico"), client: "Diego Prueba", note: "Le da miedo la secadora" },
  { ...slot("consulta", "general", "Consulta general", 30, 350), day: 1, time: 660, status: "confirmada", pet: cat("Nube"), client: "Elena Prueba" },
  { ...slot("traslado", "viaje", "Recoger y entregar", null, 50), day: 1, time: 780, status: "recibida", pet: dog("Max", "grande"), client: "Pablo Prueba", ride: "pickup", address: "Av. de Muestra 45, Col. Ejemplo", references: "" },
  { ...slot("vacunas", "multiple", "Vacuna múltiple", 30, 380), day: 2, time: 570, status: "confirmada", pet: dog("Kira", "mediano"), client: "Carla Prueba" },
  { ...slot("otro", "cotizar", "Otro servicio", null, null), day: 2, time: "tarde", status: "recibida", pet: dog("Thor", "grande"), client: "Hugo Prueba", note: "Quiero que aprenda a caminar con correa" },
  { ...slot("hospedaje", "noche", "Hospedaje", null, 750), day: 3, nights: 3, status: "recibida", pet: dog("Toby", "mediano"), client: "Rosa Prueba", vaccines: "si", note: "Come dos veces al día" },
  { ...slot("bano", "bano-completo", "Baño completo", 60, 360), day: -1, time: 660, status: "listo", pet: dog("Simba", "grande"), client: "Iván Prueba" },
  { ...slot("vacunas", "desparasitacion", "Desparasitación", 30, 180), day: -1, time: 1020, status: "cancelada", pet: cat("Pelusa"), client: "Nora Prueba" },
];

export function createSamples() {
  return ROWS.map(({ day, nights, client, address = "", references = "", ride = null, vaccines = null, note = "", time = null, ...rest }, index) => {
    const date = day < 0 ? addDays(today(), day) : openDay(day);
    return {
      ...rest,
      folio: String(4101 + index * 7),
      createdAt: Date.now() - (index + 1) * (DAY_MS / 9),
      seen: rest.status !== "recibida" || index === 2,
      date: nights ? null : date,
      time,
      from: nights ? date : null,
      to: nights ? addDays(date, nights) : null,
      ride,
      vaccines,
      note,
      // Teléfonos sin asignar.
      client: { name: client, phone: "5500000000", email: "", address, references },
    };
  });
}
