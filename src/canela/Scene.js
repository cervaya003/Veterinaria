// Escenario azul donde vive Canela. Lo usan el inicio (con titular y pelota), los pasos de la solicitud
// (versión chica, mira el campo que estás llenando) y la pantalla final (festejo).
import van from "vanjs-core";
import { clamp, prefersReducedMotion } from "../core/motion.js";
import { emergencyOpen } from "../layout/Emergency.js";
import { createBackdrop } from "./backdrop.js";
import { createBall } from "./createBall.js";
import { VIEW, createCanela } from "./createCanela.js";
import { createParticles } from "./particles.js";

const { div, canvas, span } = van.tags;
const { svg, circle, path } = van.tags("http://www.w3.org/2000/svg");

const POINTER_MEMORY_MS = 3500;

export function BallArt() {
  return svg(
    { viewBox: "0 0 40 40", "aria-hidden": "true", class: "size-full" },
    circle({ cx: 20, cy: 20, r: 20, fill: "var(--color-ball)" }),
    path({ d: "M6 6c9 7 9 21 0 28M34 6c-9 7-9 21 0 28", fill: "none", stroke: "#fff", "stroke-width": "2.6" }),
  );
}

/**
 * `mood`: estado de VanJS con el gesto actual. `ballSlot`: elemento cuyo lugar ocupa la pelota (opcional).
 * `intro`: "play" (entrada completa), "rise" (solo se asoma) o "none" (ya está ahí).
 */
export default function Scene({ variant, mood, ballSlot, ballNode, intro = "rise", celebrate = false, onReady, onThrow }, ...children) {
  const dogHost = div({ class: "scene-dog" });
  const pawsHost = div({ class: "scene-paws" });
  const airCanvas = canvas({ class: "scene-air", "aria-hidden": "true" });
  const backdrop = createBackdrop();
  const clip = div(
    { class: "scene-clip" },
    div({ class: "scene-night", "aria-hidden": "true" }, span({ class: "scene-moon" }), Array.from({ length: 14 }, (_, i) => span({ class: "scene-star", style: `left:${(i * 37 + 9) % 97}%;top:${(i * 23 + 7) % 62}%;animation-delay:${(i % 5) * 0.4}s` }))),
    backdrop.node,
    children,
    dogHost,
    airCanvas,
    ballNode,
  );
  const root = div({ class: `scene scene--${variant}`, "data-mood": () => mood.val }, clip, pawsHost);

  const canela = createCanela({ dogHost, pawsHost, risen: intro === "none" });
  const particles = createParticles(airCanvas);
  const pointer = { x: 0, y: 0, at: -Infinity };
  const onPointer = (event) => Object.assign(pointer, { x: event.clientX, y: event.clientY, at: performance.now() });

  let bounds = null;
  let dog = null;
  let visible = true;
  let ball = null;
  let wander = { x: 0, y: 0, until: 0 };
  let currentMood = "";

  function measure() {
    const clipRect = clip.getBoundingClientRect();
    const dogRect = dogHost.getBoundingClientRect();
    const pawsRect = pawsHost.getBoundingClientRect();
    if (!clipRect.width) return false;
    bounds = { left: clipRect.left, top: clipRect.top, width: clipRect.width, height: clipRect.height, floor: dogRect.bottom - clipRect.top, dog: dogRect.width, paws: pawsRect.top };
    dog = { left: dogRect.left, top: dogRect.top, scale: dogRect.width / VIEW.width };
    return true;
  }

  const mouthInScene = () => {
    const { x, y } = canela.mouth;
    return { x: dog.left - bounds.left + x * dog.scale, y: dog.top - bounds.top + y * dog.scale };
  };

  function homeOfBall() {
    const rect = ballSlot.getBoundingClientRect();
    return { x: rect.left - bounds.left + rect.width / 2, y: rect.top - bounds.top + rect.height / 2, r: rect.width / 2 };
  }

  /** Qué mira: la pelota en juego, el cursor, el campo con foco o, si no pasa nada, algo al azar. */
  function gazeAt(now) {
    const eye = { x: dog.left + 220 * dog.scale, y: dog.top + 160 * dog.scale };
    let target = null;
    if (ball && ["drag", "fly", "return"].includes(ball.state)) target = { x: ball.x + bounds.left, y: ball.y + bounds.top };
    else if (now - pointer.at < POINTER_MEMORY_MS) target = pointer;
    else if ((variant === "flow" || variant === "login") && document.activeElement?.matches("input, textarea")) {
      const rect = document.activeElement.getBoundingClientRect();
      target = { x: rect.left + Math.min(rect.width, 160), y: rect.top + rect.height / 2 };
    }
    if (target) {
      const reach = Math.max(window.innerWidth * 0.34, 220);
      return { x: clamp((target.x - eye.x) / reach, -1, 1), y: clamp((target.y - eye.y) / (reach * 0.8), -1, 1) };
    }
    if (now > wander.until) wander = { x: (Math.random() - 0.5) * 1.5, y: Math.random() * 0.8 - 0.2, until: now + 1300 + Math.random() * 2200 };
    return wander;
  }

  function applyMood() {
    const wanted = emergencyOpen.val ? "alert" : mood.val;
    if (currentMood === wanted) return;
    currentMood = wanted;
    canela.setMood(currentMood);
    canela.nudge(currentMood === "idle" ? 20 : -60);
  }

  function start() {
    if (!measure()) return requestAnimationFrame(start);
    particles.resize(bounds.width, bounds.height);
    const resizing = new ResizeObserver(() => measure() && particles.resize(bounds.width, bounds.height));
    resizing.observe(clip);
    const watching = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    watching.observe(clip);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });

    if (ballNode) ball = createBall({ node: ballNode, getHome: homeOfBall, getBounds: () => bounds, onThrow });

    if (prefersReducedMotion()) {
      ball?.settle();
      van.derive(() => {
        canela.setMood(mood.val);
        canela.pose();
      });
      onReady?.();
      return;
    }

    let startedAt = performance.now();
    let last = startedAt;
    let entered = intro !== "play";
    if (intro === "play") ball?.enter();
    else ball?.settle();
    if (intro !== "none") setTimeout(() => canela.rise(), intro === "play" ? 330 : 120);
    if (celebrate) setTimeout(() => particles.celebrate(), 450);
    if (entered) onReady?.();

    requestAnimationFrame(function frame(now) {
      if (!root.isConnected) {
        resizing.disconnect();
        watching.disconnect();
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("pointerdown", onPointer);
        return;
      }
      requestAnimationFrame(frame);
      const dt = clamp((now - last) / 1000, 0.001, 0.034);
      last = now;
      if (!visible) return;

      measure();
      applyMood();
      let reach = 0;
      if (ball) {
        const mouth = mouthInScene();
        const happened = ball.update(dt, mouth, now - startedAt > 750);
        if (happened === "caught") {
          canela.hold(true);
          canela.excite(1.4);
          canela.nudge(Math.sign(ball.vx || 1) * 130);
        } else if (happened === "returned") {
          canela.hold(false);
          canela.nudge(-110);
          if (!entered) {
            entered = true;
            onReady?.();
          }
        }
        if (ball.state === "fly") reach = clamp(1.25 - Math.hypot(mouth.x - ball.x, mouth.y - ball.y) / (bounds.dog * 0.6), 0, 1);
      }
      if (celebrate && now - startedAt < 4500) canela.excite(1);
      canela.update(dt, gazeAt(now), reach);
      backdrop.look(canela.look.x, canela.look.y);
      particles.update(dt, currentMood, { x: dog.left - bounds.left + 220 * dog.scale, y: dog.top - bounds.top + 70 * dog.scale, w: 230 * dog.scale }, bounds.floor);
    });
  }
  requestAnimationFrame(start);
  return root;
}
