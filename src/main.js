import "@fontsource-variable/figtree";
import "./styles/site.css";
import van from "vanjs-core";
import { applyTheme } from "./core/theme.js";
import { applyUpdate, registerServiceWorker, updateReady } from "./core/pwa.js";
import { navigate, startRouter } from "./core/router.js";
import ContactPage from "./contact/ContactPage.js";
import Emergency from "./layout/Emergency.js";
import { installDialog, startInstallOffer } from "./layout/InstallDialog.js";
import { editDialog } from "./ui/EditDialog.js";
import { CLINIC } from "./data/clinic.js";
import { findService } from "./data/services.js";
import HomePage from "./home/HomePage.js";
import RequestPage from "./request/RequestPage.js";
import SentPage from "./request/SentPage.js";
import { firstPendingStep, openRequest, requests, restore } from "./request/store.js";
import RequestsPage from "./requests/RequestsPage.js";

const { div, button, p, span } = van.tags;
const RESTORE_LIMIT_MS = 500;

let requestPage = null;

function showRequest(id, number) {
  openRequest(id);
  const allowed = Math.min(number, firstPendingStep());
  if (allowed !== number) {
    navigate(`/pedir/${id}/${allowed}`, { replace: true });
    return null;
  }
  // Entre pasos se conserva la página: Canela no se reinicia.
  if (!requestPage?.isConnected || requestPage.serviceId !== id) requestPage = RequestPage(id);
  requestPage.show(number);
  return requestPage;
}

function render(path) {
  const [page, id, step] = path.split("/").filter(Boolean);
  if (page === "pedir" && findService(id)) return showRequest(id, Math.min(Math.max(Number(step) || 1, 1), 3));
  if (page === "enviada") {
    const request = requests.rawVal.find(({ folio }) => folio === id);
    if (request) return SentPage(request);
  }
  if (page === "solicitudes") return RequestsPage();
  if (page === "contacto") return ContactPage();
  return HomePage();
}

applyTheme(CLINIC.colors);
document.title = `${CLINIC.name} | ${CLINIC.slogan.join(" ")}`;

const outlet = div();
van.add(document.getElementById("app"), outlet, Emergency(), editDialog, installDialog, () =>
  updateReady.val ? div({ class: "update", role: "status" }, p("Hay una versión nueva."), button({ type: "button", class: "button button-line", onclick: applyUpdate }, "Actualizar")) : span(),
);

registerServiceWorker();
startInstallOffer();
// Si el almacenamiento del navegador tarda o falla, la página abre de todos modos.
Promise.race([restore(), new Promise((resolve) => setTimeout(resolve, RESTORE_LIMIT_MS))]).then(() => startRouter(outlet, render));
