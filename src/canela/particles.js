// Ambiente de cada servicio sobre un solo <canvas>: burbujas, viento, sueño y pelotas de festejo.
// El lienzo no entiende variables de CSS: se le pasa el color ya resuelto.
const accent = () => getComputedStyle(document.documentElement).getPropertyValue("--color-ball").trim();
const TAU = Math.PI * 2;
const random = (min, max) => min + Math.random() * (max - min);

const EMITTERS = {
  bano: {
    every: 0.09,
    create: (area) => ({ kind: "bubble", x: area.x + random(-0.55, 0.55) * area.w, y: area.y + random(-0.1, 0.5) * area.w, vx: random(-12, 12), vy: random(-70, -30), r: random(4, 15), life: random(1.6, 3) }),
  },
  hospedaje: {
    every: 0.85,
    create: (area) => ({ kind: "z", x: area.x + area.w * 0.34, y: area.y - area.w * 0.02, vx: random(14, 26), vy: random(-34, -24), r: random(16, 30), life: 2.6 }),
  },
  traslado: {
    every: 0.045,
    create: (area, size) => ({ kind: "wind", x: -80, y: random(0.08, 0.92) * size.h, vx: random(700, 1250), vy: 0, r: random(40, 130), life: 3 }),
  },
  otro: {
    every: 0.9,
    create: (area) => ({ kind: "question", x: area.x + random(-0.5, 0.5) * area.w, y: area.y - area.w * 0.02, vx: random(-8, 8), vy: -34, r: random(22, 36), life: 1.8 }),
  },
};

export function createParticles(canvas) {
  const context = canvas.getContext("2d");
  let items = [];
  let size = { w: 0, h: 0 };
  let wait = 0;

  const draw = {
    bubble(p, fade) {
      context.globalAlpha = fade;
      context.fillStyle = "rgba(255,255,255,.22)";
      context.strokeStyle = "rgba(255,255,255,.9)";
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(p.x + Math.sin(p.age * 3 + p.r) * 6, p.y, p.r, 0, TAU);
      context.fill();
      context.stroke();
      context.beginPath();
      context.arc(p.x + Math.sin(p.age * 3 + p.r) * 6 - p.r * 0.3, p.y - p.r * 0.35, p.r * 0.2, 0, TAU);
      context.fillStyle = "#fff";
      context.fill();
    },
    wind(p) {
      context.globalAlpha = 0.34;
      context.strokeStyle = "#fff";
      context.lineWidth = 3;
      context.lineCap = "round";
      context.beginPath();
      context.moveTo(p.x, p.y);
      context.lineTo(p.x + p.r, p.y);
      context.stroke();
    },
    z: (p, fade) => letter("z", p, fade, "#fff"),
    question: (p, fade) => letter("?", p, fade, accent()),
    ball(p) {
      context.globalAlpha = 1;
      context.save();
      context.translate(p.x, p.y);
      context.rotate(p.age * p.spin);
      context.fillStyle = accent();
      context.beginPath();
      context.arc(0, 0, p.r, 0, TAU);
      context.fill();
      context.strokeStyle = "#fff";
      context.lineWidth = Math.max(1.5, p.r * 0.13);
      context.beginPath();
      context.arc(-p.r * 1.15, 0, p.r * 0.85, -0.72, 0.72);
      context.stroke();
      context.beginPath();
      context.arc(p.r * 1.15, 0, p.r * 0.85, Math.PI - 0.72, Math.PI + 0.72);
      context.stroke();
      context.restore();
    },
  };

  function letter(text, p, fade, color) {
    context.globalAlpha = fade;
    context.fillStyle = color;
    context.font = `800 ${p.r * Math.min(1, 0.4 + p.age)}px "Figtree Variable", sans-serif`;
    context.fillText(text, p.x + Math.sin(p.age * 2.4) * 8, p.y);
  }

  return {
    resize(w, h) {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      size = { w, h };
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    },
    /** Pelotas de tenis que caen y rebotan (solicitud enviada). */
    celebrate(count = 26) {
      for (let i = 0; i < count; i++) {
        items.push({ kind: "ball", x: random(0, size.w), y: random(-size.h * 1.3, -20), vx: random(-60, 60), vy: random(0, 120), r: random(7, 17), spin: random(-6, 6), bounce: random(0.45, 0.72), life: 5.5, age: 0 });
      }
    },
    /** `area`: centro y ancho de la cabeza, en píxeles de la escena. `floor`: altura del borde donde se apoya. */
    update(dt, mood, area, floor) {
      const emitter = EMITTERS[mood];
      wait -= dt;
      if (emitter && wait <= 0 && items.length < 90) {
        wait = emitter.every;
        items.push({ ...emitter.create(area, size), age: 0 });
      }
      if (!items.length) return;

      context.clearRect(0, 0, size.w, size.h);
      items = items.filter((p) => p.age < p.life && p.x < size.w + 160 && p.y < size.h + 40);
      for (const p of items) {
        p.age += dt;
        if (p.kind === "ball") {
          p.vy += 1500 * dt;
          if (p.y + p.r > floor && p.vy > 0) {
            p.y = floor - p.r;
            p.vy *= -p.bounce;
          }
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        draw[p.kind](p, Math.min(1, p.age * 5, (p.life - p.age) * 1.6));
      }
      context.globalAlpha = 1;
      if (!items.length) context.clearRect(0, 0, size.w, size.h);
    },
  };
}
