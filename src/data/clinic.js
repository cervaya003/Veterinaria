// Datos del negocio. Son de muestra: cuando exista el API, esto llegará de GET /site.
export const CLINIC = {
  name: "Canela Veterinaria",
  // Números sin asignar, para que nadie le marque a un desconocido por error.
  phone: "5500000000",
  whatsapp: "525500000000",
  address: "Av. Universidad 418, Col. Narvarte, CDMX",
  opens: 9,
  closes: 19,
  // 0 = domingo.
  closedDays: [0],
  hours: [
    { label: "Lunes a sábado", value: "9:00 am a 7:00 pm", days: [1, 2, 3, 4, 5, 6] },
    { label: "Domingo", value: "Cerrado", days: [0] },
  ],
  maxDaysAhead: 21,
  maxNights: 30,
  transport: { pickup: 50, dropoff: 50, both: 90, firstSlotHour: 10 },
};
