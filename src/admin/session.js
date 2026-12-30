// Acceso al panel. MUESTRA: la contraseña vive en el navegador y no protege nada de verdad.
// Con el servidor, `signIn` debe pedirle la sesión a él y esta constante desaparece.
import van from "vanjs-core";

const DEMO_PASSWORD = "1234567890";
const SESSION_KEY = "veterinaria.admin.session";

function read() {
  try {
    return localStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export const isSignedIn = van.state(read());

export const checkPassword = (password) => password === DEMO_PASSWORD;

export function signIn() {
  try {
    localStorage.setItem(SESSION_KEY, "1");
  } catch {
    // Almacenamiento bloqueado: la sesión dura lo que la pestaña.
  }
  isSignedIn.val = true;
}

export function signOut() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Nada que borrar.
  }
  isSignedIn.val = false;
}
