import van from "vanjs-core";
import { isNew } from "./appointmentStore.js";
import { statusOf } from "./describe.js";

const { span } = van.tags;

export default function StatusPill(request) {
  const { name, tone } = statusOf(request);
  return span({ class: `pill pill--${tone}` }, isNew(request) ? "Nueva" : name);
}
