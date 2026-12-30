// Estado de la solicitud en curso y de lo que este dispositivo recuerda (datos, mascotas y solicitudes).
import van from "vanjs-core";
import { nightsBetween } from "../core/dates.js";
import { STORAGE_KEY, forgetClient, loadClient, saveClient } from "../core/secureStorage.js";
import { CLINIC } from "../data/clinic.js";
import { findService, priceOf } from "../data/services.js";

const EMPTY_CLIENT = { address: "", references: "", contactId: null };
const emptyDraft = () => ({ option: null, petId: null, note: "", date: null, time: null, from: null, to: null, ride: null, vaccines: null });

export const client = { ...EMPTY_CLIENT };
/** Lo que se va escribiendo de una persona nueva, antes de guardarla. */
export const newContact = {};
export const contacts = van.state([]);
export const pets = van.state([]);
export const requests = van.state([]);
export const serviceId = van.state(null);
export const draft = Object.fromEntries(Object.entries(emptyDraft()).map(([key, value]) => [key, van.state(value)]));

const newId = () => crypto.randomUUID?.() ?? String(Date.now());
const clearNewContact = () => Object.keys(newContact).forEach((key) => delete newContact[key]);

export async function restore() {
  const saved = await loadClient();
  if (!saved) return;
  const { name, phone, email, ...rest } = saved.client;
  Object.assign(client, rest);
  // Antes se guardaba una sola persona, junto con la dirección.
  const previous = name && /^\d{10}$/.test(phone) ? [{ id: newId(), name, phone, email }] : [];
  contacts.val = saved.contacts ?? previous;
  pets.val = saved.pets ?? [];
  requests.val = saved.requests ?? [];
}
export const persist = () => saveClient({ client, contacts: contacts.rawVal, pets: pets.rawVal, requests: requests.rawVal });

/** Cambia una solicitud ya enviada (lo usa el panel). Relee antes de guardar, para no pisar lo que haya cambiado en otra pestaña. */
export async function updateRequest(folio, changes) {
  await restore();
  requests.val = requests.rawVal.map((request) => (request.folio === folio ? { ...request, ...changes } : request));
  await persist();
}

// Si el panel, abierto en otra pestaña, confirma una cita, aquí se ve sin recargar.
window.addEventListener("storage", async ({ key }) => {
  if (key !== STORAGE_KEY) return;
  const saved = await loadClient();
  if (saved) requests.val = saved.requests ?? [];
});

export async function forgetEverything() {
  Object.assign(client, EMPTY_CLIENT);
  clearNewContact();
  contacts.val = [];
  pets.val = [];
  requests.val = [];
  serviceId.val = null;
  await forgetClient();
}

export function addPet(data) {
  const pet = { id: newId(), ...data };
  pets.val = [...pets.rawVal, pet];
  persist();
  return pet;
}
export function updatePet(id, data) {
  pets.val = pets.rawVal.map((pet) => (pet.id === id ? { id, ...data } : pet));
  persist();
}
export function removePet(id) {
  if (draft.petId.rawVal === id) draft.petId.val = null;
  pets.val = pets.rawVal.filter((pet) => pet.id !== id);
  persist();
}

export function addContact(data) {
  const contact = { id: newId(), ...data };
  contacts.val = [...contacts.rawVal, contact];
  clearNewContact();
  persist();
  return contact;
}
export function updateContact(id, data) {
  contacts.val = contacts.rawVal.map((contact) => (contact.id === id ? { id, ...data } : contact));
  persist();
}
export function removeContact(id) {
  contacts.val = contacts.rawVal.filter((contact) => contact.id !== id);
  persist();
}

/** Empieza una solicitud nueva. Si ya había una del mismo servicio a medias, la conserva. */
export function openRequest(id, { fresh = false } = {}) {
  if (!fresh && serviceId.rawVal === id) return;
  const { options, mode } = findService(id);
  const next = emptyDraft();
  if (options.length === 1) next.option = options[0].id;
  if (mode === "ride") next.ride = "both";
  if (pets.rawVal.length === 1) next.petId = pets.rawVal[0].id;
  for (const [key, value] of Object.entries(next)) draft[key].val = value;
  serviceId.val = id;
}

export const currentService = () => findService(serviceId.val);
export const currentPet = () => pets.val.find((pet) => pet.id === draft.petId.val);
export const currentOption = () => currentService()?.options.find((option) => option.id === draft.option.val);

const sizeOf = (pet) => (pet?.animal === "perro" ? pet.size : "chico");
export const optionPrice = (option, pet = currentPet()) => priceOf(option, sizeOf(pet));

/** Renglones del resumen y total estimado (null = por cotizar). */
export function quote() {
  const service = currentService();
  const option = currentOption();
  const lines = [];
  if (!service || !option) return { lines, total: undefined };
  const nights = draft.from.val && draft.to.val ? nightsBetween(draft.from.val, draft.to.val) : 0;
  const base = optionPrice(option);
  if (service.mode === "stay") {
    if (nights) lines.push({ label: `${nights} ${nights === 1 ? "noche" : "noches"}`, price: base * nights });
  } else if (service.mode !== "ride") lines.push({ label: option.name, price: base });
  if (draft.ride.val) lines.push({ label: service.mode === "ride" ? "Traslado" : "Traslado a domicilio", price: CLINIC.transport[draft.ride.val] });
  if (!lines.length) return { lines, total: undefined };
  return { lines, total: lines.some((line) => line.price === null) ? null : lines.reduce((sum, line) => sum + line.price, 0) };
}

const step1Ready = () => Boolean(currentPet() && draft.option.val && (currentService().mode !== "quote" || draft.note.val.trim()));
const step2Ready = () => {
  const { mode } = currentService();
  if (mode === "stay") return Boolean(draft.from.val && draft.to.val && draft.vaccines.val);
  return Boolean(draft.date.val && draft.time.val !== null);
};
/** Primer paso sin terminar: evita entrar por la URL a un paso que todavía no toca. */
export const firstPendingStep = () => (!step1Ready() ? 1 : !step2Ready() ? 2 : 3);
