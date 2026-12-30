import van from "vanjs-core";
import { Field } from "../ui/form.js";

const { div } = van.tags;

/** Nombre, teléfono y correo de quien pide. Escribe directo en `values`, así no se pierde al cambiar de paso. */
export default function ContactForm(prefix, values) {
  const errors = { name: van.state(""), phone: van.state(""), email: van.state("") };
  const bind = (key) => ({
    id: `${prefix}-${key}`,
    value: values[key] ?? "",
    error: errors[key],
    oninput: (event) => {
      values[key] = event.target.value;
      errors[key].val = "";
    },
  });
  return {
    element: div(
      Field({ label: "Nombre del dueño o encargado", autocomplete: "name", maxlength: 80, ...bind("name") }),
      Field({ label: "Teléfono", type: "tel", inputmode: "tel", autocomplete: "tel-national", maxlength: 20, hint: "Te escribimos por WhatsApp para confirmar.", ...bind("phone") }),
      Field({ label: "Correo (opcional)", type: "email", inputmode: "email", autocomplete: "email", maxlength: 120, ...bind("email") }),
    ),
    /** Devuelve los datos limpios, o null si falta algo (y lo señala). */
    read() {
      const name = (values.name ?? "").trim();
      const email = (values.email ?? "").trim();
      // Con lada de país (+52) también es válido.
      const phone = (values.phone ?? "").replace(/\D/g, "").replace(/^52(?=\d{10}$)/, "");
      errors.name.val = name ? "" : "Escribe el nombre del dueño o encargado.";
      errors.phone.val = phone.length === 10 ? "" : "Escribe el teléfono a 10 dígitos.";
      errors.email.val = !email || /^\S+@\S+\.\S+$/.test(email) ? "" : "Revisa el correo, parece incompleto.";
      return Object.values(errors).some((error) => error.rawVal) ? null : { name, phone, email };
    },
  };
}
