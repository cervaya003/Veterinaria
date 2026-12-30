// Etapas de una solicitud. Las comparten «Mis solicitudes» y el panel del dueño.

/** Etapas según el servicio y el traslado. Las primeras dos existen siempre. */
export function stagesOf({ service, ride, pet }) {
  const stages = [{ id: "recibida", name: "Recibida", hint: "Te confirmamos en breve." }, { id: "confirmada", name: "Confirmada" }];
  const picksUp = ride === "pickup" || ride === "both";
  if (picksUp) stages.push({ id: "en-camino", name: `Vamos por ${pet.name}` });
  if (service !== "traslado" || ride !== "dropoff") stages.push({ id: "en-clinica", name: "En la veterinaria" });
  if (service !== "traslado") stages.push({ id: "listo", name: "Listo" });
  if (ride === "dropoff" || ride === "both") stages.push({ id: "en-casa", name: "De regreso en casa" });
  return stages;
}

export const isCanceled = ({ status }) => status === "cancelada";
/** Llegó a su última etapa. */
export const isFinished = (request) => stagesOf(request).at(-1).id === request.status;
export const isClosedRequest = (request) => isCanceled(request) || isFinished(request);
