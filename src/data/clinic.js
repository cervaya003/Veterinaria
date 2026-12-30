// Datos del negocio. Son de muestra: cuando exista el API, llegarán de GET /site.
// Todo esto se puede cambiar desde /admin.
import { loadSite } from "./savedSite.js";

// Horas en minutos desde la medianoche (540 = 9:00 am).
const OPEN_DAY = { opens: 540, closes: 1140 };

export const DEFAULT_CLINIC = {
  name: "Canela Veterinaria",
  shortName: "Canela",
  slogan: ["En buenas", "patas"],
  logo: "",
  logoHasName: false,
  colors: { main: "#1b4b9b", accent: "#ddf04b" },
  // Números sin asignar, para que nadie le marque a un desconocido por error.
  phone: "5500000000",
  whatsapp: "5500000000",
  address: "Av. Universidad 418, Col. Narvarte, CDMX",
  // De domingo (0) a sábado (6). Null = cerrado.
  week: [null, ...Array.from({ length: 6 }, () => ({ ...OPEN_DAY }))],
  // Festivos y vacaciones: "AAAA-MM-DD".
  closedDates: [],
  maxDaysAhead: 21,
  maxNights: 30,
  transport: { withServices: true, pickup: 50, dropoff: 50, both: 90, firstSlotHour: 10 },
};

export const CLINIC = { ...structuredClone(DEFAULT_CLINIC), ...loadSite().clinic };
