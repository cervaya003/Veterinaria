// Único punto de contacto con el servidor. Sin VITE_API_URL la app funciona como muestra:
// la solicitud se guarda solo en este dispositivo y no le llega a nadie.
const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, "");

export const isDemo = !API_URL;

export async function sendRequest(request) {
  if (isDemo) {
    await new Promise((resolve) => setTimeout(resolve, 450));
    return { folio: String(1000 + Math.floor(Math.random() * 9000)), status: "recibida" };
  }
  const response = await fetch(`${API_URL}/requests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`El servidor respondió ${response.status}`);
  return response.json();
}
