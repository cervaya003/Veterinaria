// Los dos colores de la marca. El resto de la paleta y los dibujos salen de estas variables.
export const themeStyle = ({ main, accent }) => `--color-blue:${main};--color-ball:${accent}`;

export function applyTheme({ main, accent }) {
  const { style } = document.documentElement;
  style.setProperty("--color-blue", main);
  style.setProperty("--color-ball", accent);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", main);
}
