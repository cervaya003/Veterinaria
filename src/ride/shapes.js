// Geometría para dibujar cuerpos blandos: patas, orejas y cola son «tubos» que se doblan y cambian de grosor.
const mix = (a, b, t) => a + (b - a) * t;
const round = (value) => Math.round(value * 10) / 10;

function catmull(a, b, c, d, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
}

/** Contorno cerrado y suave que pasa junto a los puntos. */
function smoothClosed(points) {
  const middle = (p, q) => [round((p[0] + q[0]) / 2), round((p[1] + q[1]) / 2)];
  const start = middle(points.at(-1), points[0]);
  return `M${start}${points.map((point, i) => `Q${round(point[0])} ${round(point[1])} ${middle(point, points[(i + 1) % points.length])}`).join("")}Z`;
}

/** Tubo a lo largo de `points` ([x, y]) con el radio de cada punto en `radii`. Devuelve el atributo `d`. */
export function tube(points, radii, steps = 4) {
  const spine = [];
  const last = points.length - 1;
  for (let i = 0; i < last; i++) {
    const [a, b, c, d] = [points[Math.max(i - 1, 0)], points[i], points[i + 1], points[Math.min(i + 2, last)]];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      spine.push([catmull(a[0], b[0], c[0], d[0], t), catmull(a[1], b[1], c[1], d[1], t), mix(radii[i], radii[i + 1], t)]);
    }
  }
  spine.push([...points[last], radii[last]]);

  const left = [];
  const right = [];
  const angleAt = (i) => {
    const from = spine[Math.max(i - 1, 0)];
    const to = spine[Math.min(i + 1, spine.length - 1)];
    return Math.atan2(to[1] - from[1], to[0] - from[0]);
  };
  spine.forEach(([x, y, r], i) => {
    const angle = angleAt(i) + Math.PI / 2;
    left.push([x + Math.cos(angle) * r, y + Math.sin(angle) * r]);
    right.unshift([x - Math.cos(angle) * r, y - Math.sin(angle) * r]);
  });
  const cap = ([x, y, r], angle) => [0.9, 0, -0.9].map((turn) => [x + Math.cos(angle + turn) * r * 1.08, y + Math.sin(angle + turn) * r * 1.08]);
  return smoothClosed([...left, ...cap(spine.at(-1), angleAt(spine.length - 1)), ...right, ...cap(spine[0], angleAt(0) + Math.PI)]);
}

/** Articulación intermedia de dos huesos entre `from` y `to`. `bend`: 1 o -1, hacia dónde dobla. */
export function joint(from, to, upper, lower, bend) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const distance = Math.min(Math.hypot(dx, dy), upper + lower - 0.5) || 1;
  const along = (upper * upper - lower * lower + distance * distance) / (2 * distance);
  const side = Math.sqrt(Math.max(upper * upper - along * along, 0)) * bend;
  const [ux, uy] = [dx / (Math.hypot(dx, dy) || 1), dy / (Math.hypot(dx, dy) || 1)];
  return [from[0] + ux * along - uy * side, from[1] + uy * along + ux * side];
}

/** Valor de una línea de tiempo [[momento, valor], …] en `p`. */
export function track(p, keys, ease = (t) => t) {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [to, value] = keys[i];
    if (p > to) continue;
    const [from, previous] = keys[i - 1];
    return mix(previous, value, ease((p - from) / (to - from)));
  }
  return keys.at(-1)[1];
}
export const smooth = (t) => t * t * (3 - 2 * t);
