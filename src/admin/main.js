import "@fontsource-variable/figtree";
import "../styles/site.css";
import "../styles/admin.css";
import van from "vanjs-core";
import { startRouter } from "../core/router.js";
import { applyTheme } from "../core/theme.js";
import { CLINIC } from "../data/clinic.js";
import { restore } from "../request/store.js";
import AdminPage from "./AdminPage.js";
import LoginPage from "./LoginPage.js";
import Notices from "./Notices.js";
import { appointmentDialog } from "./appointments/AppointmentDialog.js";
import { isSignedIn } from "./session.js";
import { isDirty } from "./site/siteStore.js";

const { div } = van.tags;

applyTheme(CLINIC.colors);
document.title = `Panel | ${CLINIC.name}`;

const outlet = div();
van.add(document.getElementById("app"), outlet, appointmentDialog, Notices());

startRouter(outlet, (path) => (isSignedIn.rawVal ? AdminPage(path) : LoginPage()));
// Al entrar o salir se vuelve a dibujar la misma ruta.
let wasSignedIn = isSignedIn.rawVal;
van.derive(() => {
  if (isSignedIn.val === wasSignedIn) return;
  wasSignedIn = isSignedIn.val;
  window.dispatchEvent(new HashChangeEvent("hashchange"));
});

// Las solicitudes hechas en este mismo navegador también aparecen en el panel.
restore();

window.addEventListener("beforeunload", (event) => isDirty.rawVal && event.preventDefault());
