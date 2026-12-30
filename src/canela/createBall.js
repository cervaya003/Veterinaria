// La pelota: es el punto final del titular, se puede lanzar y Canela la atrapa y la devuelve a su lugar.
import { clamp } from "../core/motion.js";

const GRAVITY = 1900;
const HELD_SECONDS = 0.95;
const MAX_FLIGHT = 2.6;

export function createBall({ node, getHome, getBounds, onThrow }) {
  const ball = { x: 0, y: 0, vx: 0, vy: 0, r: 20, spin: 0, state: "hidden", time: 0 };
  let trail = [];
  let flight = null;

  const place = () => {
    const squash = ball.state === "fly" ? clamp(Math.abs(ball.vy) / 5200, 0, 0.16) : 0;
    node.style.transform = `translate3d(${ball.x}px, ${ball.y}px, 0) rotate(${ball.spin}deg) scale(${1 - squash}, ${1 + squash})`;
    node.style.visibility = ball.state === "hidden" || ball.state === "held" ? "hidden" : "visible";
  };
  const go = (state) => {
    ball.state = state;
    ball.time = 0;
  };

  /** Arco exacto hasta un punto en `seconds`: así un lanzamiento con un toque siempre llega a la boca. */
  function arcTo(target, seconds) {
    ball.vx = (target.x - ball.x) / seconds;
    ball.vy = (target.y - ball.y) / seconds - (GRAVITY * seconds) / 2;
  }

  node.addEventListener("pointerdown", (event) => {
    if (ball.state === "held" || ball.state === "hidden") return;
    event.preventDefault();
    node.setPointerCapture(event.pointerId);
    go("drag");
    trail = [];
  });
  node.addEventListener("pointermove", (event) => {
    if (ball.state !== "drag") return;
    const bounds = getBounds();
    ball.x = clamp(event.clientX - bounds.left, ball.r, bounds.width - ball.r);
    ball.y = clamp(event.clientY - bounds.top, ball.r, bounds.floor - ball.r);
    trail.push({ x: ball.x, y: ball.y, at: event.timeStamp });
    trail = trail.filter((point) => event.timeStamp - point.at < 90);
  });
  const release = () => {
    if (ball.state !== "drag") return;
    const [first, last] = [trail[0], trail.at(-1)];
    const seconds = first && last ? (last.at - first.at) / 1000 : 0;
    const speed = seconds > 0.01 ? Math.hypot(last.x - first.x, last.y - first.y) / seconds : 0;
    go("fly");
    if (speed > 160) {
      flight = null;
      ball.vx = clamp((last.x - first.x) / seconds, -2200, 2200);
      ball.vy = clamp((last.y - first.y) / seconds, -2200, 2200);
    } else flight = "toMouth";
    onThrow?.();
  };
  node.addEventListener("pointerup", release);
  node.addEventListener("pointercancel", release);
  // Teclado: Enter o espacio la lanzan.
  node.addEventListener("click", (event) => {
    if (event.detail !== 0 || ball.state !== "home") return;
    go("fly");
    flight = "toMouth";
    onThrow?.();
  });

  return Object.assign(ball, {
    place,
    /** Entrada: cae desde arriba, rebota y Canela la atrapa. */
    enter() {
      const bounds = getBounds();
      ball.x = -ball.r;
      ball.y = bounds.height * 0.12;
      ball.vx = bounds.width * 0.62;
      ball.vy = 0;
      flight = null;
      go("fly");
      place();
    },
    settle() {
      Object.assign(ball, getHome());
      go("home");
      place();
    },
    /** Avanza un cuadro. `mouth`: boca en píxeles. Devuelve "caught" o "returned" cuando ocurre. */
    update(dt, mouth, canCatch) {
      ball.time += dt;
      const home = getHome();
      ball.r = home.r;

      if (ball.state === "home") {
        ball.x = home.x;
        ball.y = home.y;
        ball.spin *= 0.9;
      } else if (ball.state === "fly") {
        if (flight === "toMouth") {
          arcTo(mouth, 0.62);
          flight = null;
        }
        const bounds = getBounds();
        const distance = Math.hypot(mouth.x - ball.x, mouth.y - ball.y);
        const reach = bounds.dog * 0.42;
        // Canela se estira: cerca de su boca, la pelota se deja atrapar.
        if (canCatch && ball.time > 0.18 && distance < reach) {
          const pull = 1 - distance / reach;
          ball.vx += (mouth.x - ball.x) * 60 * pull * dt;
          ball.vy += (mouth.y - ball.y) * 60 * pull * dt;
        }
        ball.vy += GRAVITY * dt;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        ball.spin += ball.vx * dt * 0.6;
        if (ball.y > bounds.floor - ball.r && ball.vy > 0) {
          ball.y = bounds.floor - ball.r;
          ball.vy *= -0.72;
          ball.vx *= 0.92;
        }
        if (ball.x > bounds.width - ball.r && ball.vx > 0) ball.vx *= -0.8;
        if (ball.x < ball.r && ball.vx < 0) ball.vx *= -0.8;
        if ((canCatch && ball.time > 0.2 && distance < ball.r + bounds.dog * 0.09) || ball.time > MAX_FLIGHT) {
          if (ball.time > MAX_FLIGHT) go("return");
          else {
            go("held");
            place();
            return "caught";
          }
        }
      } else if (ball.state === "held") {
        ball.x = mouth.x;
        ball.y = mouth.y;
        if (ball.time > HELD_SECONDS) {
          go("return");
          ball.from = { x: ball.x, y: ball.y };
          place();
          return "returned";
        }
      } else if (ball.state === "return") {
        ball.from ??= { x: ball.x, y: ball.y };
        const t = clamp(ball.time / 0.62, 0, 1);
        const ease = 1 - (1 - t) ** 2;
        ball.x = ball.from.x + (home.x - ball.from.x) * ease;
        ball.y = ball.from.y + (home.y - ball.from.y) * ease - Math.sin(t * Math.PI) * getBounds().height * 0.2;
        ball.spin -= 520 * dt;
        if (t === 1) {
          ball.from = null;
          ball.spin = 0;
          go("home");
        }
      }
      place();
      return null;
    },
  });
}

