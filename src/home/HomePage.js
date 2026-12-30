import van from "vanjs-core";
import Scene, { BallArt } from "../canela/Scene.js";
import { prefersReducedMotion } from "../core/motion.js";
import { CLINIC } from "../data/clinic.js";
import { SERVICES, findService } from "../data/services.js";
import BottomNav from "../layout/BottomNav.js";
import Header from "../layout/Header.js";
import PawTrail from "./PawTrail.js";
import RideSection from "../ride/RideSection.js";
import ServiceGrid from "./ServiceGrid.js";
import VisitSection from "./VisitSection.js";

const { div, main, section, h1, h2, span, button, br } = van.tags;

const INTRO_KEY = "veterinaria.intro";
const TOUR_MS = 3200;

/** La entrada completa se ve una vez por visita; después Canela solo se asoma. */
function introKind() {
  try {
    if (sessionStorage.getItem(INTRO_KEY)) return "rise";
    sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    // Almacenamiento bloqueado: se muestra la entrada.
  }
  return "play";
}

export default function HomePage() {
  const mood = van.state("idle");
  const hinted = van.state(false);
  const thrown = van.state(false);
  const ballSlot = span({ class: "ball-slot", "aria-hidden": "true" });
  const ballNode = button({ class: "ball", type: "button", "aria-label": "Lánzale la pelota a Canela" }, BallArt());

  // En pantallas táctiles no hay cursor: Canela va mostrando sola cada servicio hasta que la persona toca algo.
  let tour = null;
  const stopTour = () => {
    if (!tour) return;
    clearInterval(tour);
    tour = null;
    mood.val = "idle";
  };
  const startTour = () => {
    if (!SERVICES.length || prefersReducedMotion() || !window.matchMedia("(hover: none)").matches || tour) return;
    let index = 0;
    tour = setInterval(() => {
      if (!page.isConnected) return stopTour();
      mood.val = index % 2 ? "idle" : SERVICES[(index / 2) % SERVICES.length].id;
      index += 1;
    }, TOUR_MS / 2 + 400);
    window.addEventListener("pointerdown", stopTour, { once: true, passive: true });
    window.addEventListener("scroll", stopTour, { once: true, passive: true });
  };

  const page = div(
    { class: "page home" },
    Scene(
      {
        variant: "home",
        mood,
        ballSlot,
        ballNode,
        intro: introKind(),
        onReady: () => {
          hinted.val = true;
          setTimeout(startTour, 1800);
        },
        onThrow: () => (thrown.val = true),
      },
      Header("/"),
      div(
        { class: "wrap headline-wrap" },
        h1({ class: "headline", "aria-label": CLINIC.slogan.join(" ") }, span({ class: "headline-line" }, CLINIC.slogan[0]), br(), span({ class: "headline-line" }, CLINIC.slogan[1], ballSlot)),
        span({ class: () => `ball-hint ${hinted.val && !thrown.val ? "is-visible" : ""}`, "aria-hidden": "true" }, "Lánzasela"),
      ),
    ),
    main(
      section(
        { class: "sheet services" },
        PawTrail(),
        div(
          { class: "wrap" },
          h2({ class: "title" }, "¿Qué necesita tu mascota?"),
          ServiceGrid({ mood, onTouch: stopTour }),
        ),
      ),
      // La historia trata de pasar por la mascota: sin ese servicio no tiene caso.
      findService("traslado") ? RideSection() : null,
      VisitSection(),
    ),
    BottomNav("/"),
  );
  return page;
}
