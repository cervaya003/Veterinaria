/** Para meter texto escrito por personas dentro de un dibujo SVG. */
export const escapeMarkup = (text) => String(text).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
const money = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
export const formatPrice = (value) => (value === null || value === undefined ? "Por cotizar" : money.format(value));
// CDMX, Guadalajara y Monterrey tienen lada de 2 dígitos; el resto del país, de 3.
export const formatPhone = (digits) => (/^(55|56|33|81)/.test(digits) ? digits.replace(/(\d{2})(\d{4})(\d{4})/, "$1 $2 $3") : digits.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3"));
export const formatDuration = (minutes) => [Math.floor(minutes / 60) && `${Math.floor(minutes / 60)} h`, minutes % 60 && `${minutes % 60} min`].filter(Boolean).join(" ");
