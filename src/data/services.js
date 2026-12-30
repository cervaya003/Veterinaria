import { CLINIC } from "./clinic.js";
import { loadSite } from "./savedSite.js";

// `mode` define cómo se pide un servicio: con hora (slot), por días (stay), un traslado (ride) o a convenir (quote).
// Los precios pueden ser uno solo, por tamaño ({ chico, mediano, grande }) o null (por cotizar).
// `active: false` lo quita de la página sin borrarlo.
export const DEFAULT_SERVICES = [
  {
    id: "consulta",
    name: "Consulta",
    mode: "slot",
    optionsTitle: "¿Qué tipo de consulta?",
    options: [
      { id: "general", name: "Consulta general", price: 350, minutes: 30 },
      { id: "seguimiento", name: "Revisión o seguimiento", price: 250, minutes: 30 },
    ],
    noteLabel: "¿Qué le pasa?",
    notePlaceholder: "Ej. No quiere comer desde ayer",
  },
  {
    id: "vacunas",
    name: "Vacunas",
    mode: "slot",
    optionsTitle: "¿Cuál necesita?",
    options: [
      { id: "antirrabica", name: "Antirrábica", price: 260, minutes: 30 },
      { id: "multiple", name: "Vacuna múltiple", price: 380, minutes: 30 },
      { id: "desparasitacion", name: "Desparasitación", price: 180, minutes: 30 },
    ],
  },
  {
    id: "bano",
    name: "Baño y estética",
    mode: "slot",
    optionsTitle: "¿Qué le hacemos?",
    options: [
      { id: "bano-completo", name: "Baño completo", price: { chico: 220, mediano: 280, grande: 360 }, minutes: 60 },
      { id: "bano-corte", name: "Baño y corte", price: { chico: 340, mediano: 420, grande: 520 }, minutes: 105 },
    ],
    noteLabel: "¿Algo que debamos saber?",
    notePlaceholder: "Ej. Le da miedo la secadora",
  },
  {
    id: "hospedaje",
    name: "Hospedaje",
    mode: "stay",
    options: [{ id: "noche", name: "Hospedaje", price: { chico: 200, mediano: 250, grande: 300 } }],
    noteLabel: "Comida, medicinas o cuidados especiales",
    notePlaceholder: "Ej. Come dos veces al día",
  },
  { id: "traslado", name: "Recoger y entregar", mode: "ride", options: [{ id: "viaje", name: "Traslado", price: 0 }] },
  {
    id: "otro",
    name: "Otro servicio",
    mode: "quote",
    options: [{ id: "cotizar", name: "Otro servicio", price: null }],
    noteLabel: "Cuéntanos qué necesitas",
    notePlaceholder: "Ej. Quiero que aprenda a caminar con correa",
  },
];

export const ALL_SERVICES = loadSite().services ?? structuredClone(DEFAULT_SERVICES);
/** Los que se ofrecen en la página. */
export const SERVICES = ALL_SERVICES.filter(({ active }) => active !== false);

export const findService = (id) => SERVICES.find((service) => service.id === id);

export const ANIMALS = [
  { id: "perro", name: "Perro" },
  { id: "gato", name: "Gato" },
  { id: "otro", name: "Otro" },
];

export const SIZES = [
  { id: "chico", name: "Chico", hint: "hasta 10 kg" },
  { id: "mediano", name: "Mediano", hint: "10 a 25 kg" },
  { id: "grande", name: "Grande", hint: "más de 25 kg" },
];

export const RIDES = [
  { id: "pickup", name: "Solo recoger" },
  { id: "dropoff", name: "Solo entregar" },
  { id: "both", name: "Recoger y entregar" },
];

export const priceOf = (option, size = "mediano") => (option?.price && typeof option.price === "object" ? option.price[size] : option?.price);

/** Precio más bajo de un servicio, para «Desde $…». Null si se cotiza. */
export function lowestPrice({ mode, options }, transport = CLINIC.transport) {
  const prices = mode === "ride" ? [transport.pickup, transport.dropoff] : options.flatMap(({ price }) => (price && typeof price === "object" ? Object.values(price) : [price]));
  const known = prices.filter((price) => typeof price === "number");
  return known.length ? Math.min(...known) : null;
}

export const describePet = (pet) => {
  const animal = ANIMALS.find((item) => item.id === pet.animal)?.name ?? "";
  return pet.animal === "perro" ? `${animal} ${SIZES.find((size) => size.id === pet.size)?.name.toLowerCase() ?? ""}`.trim() : animal === "Otro" ? "Mascota" : animal;
};
