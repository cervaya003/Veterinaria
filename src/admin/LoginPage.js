import van from "vanjs-core";
import Scene from "../canela/Scene.js";
import Icon from "../ui/Icon.js";
import Logo from "../ui/Logo.js";
import { checkPassword, signIn } from "./session.js";

const { a, button, div, form, h1, header, input, label, main, p } = van.tags;

// Tiempo para que Canela festeje antes de abrir el panel.
const WELCOME_MS = 800;

export default function LoginPage() {
  const visible = van.state(false);
  const error = van.state("");
  const entering = van.state(false);
  // Canela cierra los ojos cuando la contraseña está a la vista.
  const mood = van.derive(() => (entering.val ? "happy" : error.val ? "otro" : visible.val ? "shy" : "idle"));

  const password = input({
    id: "password",
    class: "input",
    type: () => (visible.val ? "text" : "password"),
    autocomplete: "current-password",
    "aria-invalid": () => String(Boolean(error.val)),
    "aria-describedby": "password-message",
    oninput: () => (error.val = ""),
  });

  const submit = (event) => {
    event.preventDefault();
    if (entering.rawVal) return;
    if (!checkPassword(password.value)) {
      error.val = password.value ? "Esa no es la contraseña. Inténtalo otra vez." : "Escribe tu contraseña.";
      password.select();
      return;
    }
    entering.val = true;
    setTimeout(signIn, WELCOME_MS);
  };

  return div(
    { class: "page login" },
    Scene({ variant: "login", mood, intro: "rise" }, header({ class: "topbar wrap" }, Logo())),
    main(
      { class: "sheet" },
      form(
        { class: "wrap login-form", novalidate: true, onsubmit: submit },
        h1({ class: "title" }, "Entra a tu panel"),
        div(
          { class: "field" },
          label({ for: "password" }, "Contraseña"),
          div(
            { class: "login-password" },
            password,
            button({ type: "button", class: "icon-button", "aria-label": () => (visible.val ? "Ocultar contraseña" : "Ver contraseña"), onclick: () => ((visible.val = !visible.val), password.focus()) }, () => Icon(visible.val ? "eyeOff" : "eye")),
          ),
          p({ id: "password-message", class: "field-error", role: "alert" }, () => error.val),
        ),
        button({ type: "submit", class: "button button-primary" }, () => (entering.val ? "Abriendo" : "Entrar")),
        a({ class: "link", href: "/" }, Icon("back", "size-5"), "Volver a la página"),
      ),
    ),
  );
}
