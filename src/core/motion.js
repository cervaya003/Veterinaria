export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const lerp = (from, to, amount) => from + (to - from) * amount;

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
export const prefersReducedMotion = () => reduced.matches;

/** Resorte amortiguado: `x` persigue a `t`. `stiffness` = fuerza, `damping` = freno (menos freno, más rebote). */
export function spring(stiffness, damping, start = 0) {
  return {
    x: start,
    v: 0,
    t: start,
    step(dt) {
      // Pasos cortos: con cuadros lentos un resorte fuerte se volvería inestable.
      const steps = Math.ceil(dt / 0.008);
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        this.v += ((this.t - this.x) * stiffness - this.v * damping) * h;
        this.x += this.v * h;
      }
    },
  };
}
