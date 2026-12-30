// La historia de Canela, contada con el scroll: corre, sube a la camioneta, se baña, huye de la vacuna y vuelve a casa.
// Todo se calcula a partir de `p` (0 al empezar la sección, 1 al terminar): por eso también funciona hacia atrás.
import van from "vanjs-core";
import { clamp, prefersReducedMotion, spring } from "../core/motion.js";
import { href } from "../core/router.js";
import { createHead, createRunner } from "./runner.js";
import { smooth, track } from "./shapes.js";
import { cloudsArt, skylineArt, streetArt } from "./street.js";
import { HEART, bodyArt, doorArt, sillArt, tubBackArt, tubFrontArt, vaccineArt } from "./vanArt.js";

const { section, div, h2, p: text, a } = van.tags;
const { svg } = van.tags("http://www.w3.org/2000/svg");

const STOPS = [
  { from: 0, title: "Pasamos por tu mascota", text: "Dinos dónde y a qué hora. Llegamos hasta tu puerta." },
  { from: 0.24, title: "Viaja como le gusta", text: "Con ventana, buena compañía y las orejas al viento." },
  { from: 0.53, title: "Le damos su baño", text: "Con espuma, agua tibia y patito incluido." },
  { from: 0.69, title: "La vacuna dura un segundo", text: "El susto, tantito más. Nosotros le tenemos paciencia." },
  { from: 0.85, title: "Y de regreso a casa", text: "Te avisamos cuando va en camino." },
];

const VAN = { scale: 0.72, y: -148, door: 308 * 0.72, middle: 230, first: 660, second: 2640 };
const DOOR = [VAN.first + VAN.door, VAN.second + VAN.door];
const TUB = 2440;
const DOG_SCALE = 0.64;
const GROUND = 12;
const STRIDE = 165;

// Líneas de tiempo: [momento, valor].
const T = {
  van: [[0.285, VAN.first], [0.495, VAN.second], [0.86, VAN.second], [0.985, 4690]],
  camera: [[0, 70], [0.035, 70], [0.18, 760], [0.225, VAN.first + VAN.middle], [0.285, VAN.first + VAN.middle], [0.495, VAN.second + VAN.middle], [0.545, 2760], [0.61, 2430], [0.7, 2400], [0.735, 2430], [0.8, 2790], [0.835, VAN.second + VAN.middle], [0.86, VAN.second + VAN.middle], [0.985, 4690 + VAN.middle]],
  dogX: [[0.035, 0], [0.18, 740], [0.225, DOOR[0]], [0.51, DOOR[1]], [0.545, 2735], [0.585, 2590], [0.62, TUB], [0.735, TUB], [0.765, 2590], [0.8, 2735], [0.835, DOOR[1]]],
  door: [[0.228, 1], [0.255, 0], [0.5, 0], [0.514, 1], [0.838, 1], [0.858, 0]],
  headOut: [[0.252, 0], [0.285, 1], [0.488, 1], [0.5, 0], [0.852, 0], [0.88, 1]],
  foam: [[0.62, 0], [0.65, 1], [0.76, 1], [0.8, 0.35], [0.83, 0]],
  tubFoam: [[0.6, 0.55], [0.65, 1], [0.735, 1], [0.76, 0.7]],
  vaccineX: [[0.7, 2252], [0.725, 2268], [0.74, 2268], [0.82, 2640]],
  vaccineSize: [[0.685, 0], [0.7, 0.9]],
  night: [[0.84, 0], [0.95, 1]],
};
// Saltos: [inicio, fin, altura de salida, altura de llegada, altura del brinco].
const VAN_FLOOR = 22;
const TUB_FLOOR = -36;
const JUMPS = [
  [0.18, 0.225, GROUND, VAN_FLOOR, 34],
  [0.51, 0.545, VAN_FLOOR, GROUND, 40],
  [0.585, 0.62, GROUND, TUB_FLOOR, 128],
  [0.735, 0.765, TUB_FLOOR, GROUND, 128],
  [0.8, 0.835, GROUND, VAN_FLOOR, 34],
];
const DEPTH = [[0.19, 1], [0.225, 0.74], [0.51, 0.74], [0.54, 1], [0.81, 1], [0.835, 0.74]];

const between = (p, from, to) => p >= from && p <= to;

function layer(className, markup) {
  const node = svg({ class: className, "aria-hidden": "true" });
  node.innerHTML = markup;
  return node;
}

function heightOf(p) {
  let level = GROUND;
  for (const [from, to, start, end, rise] of JUMPS) {
    if (p > to) level = end;
    else if (p >= from) {
      const t = (p - from) / (to - from);
      return { y: start + (end - start) * t - Math.sin(t * Math.PI) * rise, leap: Math.sin(t * Math.PI), tilt: (t - 0.5) * 30 };
    }
  }
  return { y: level, leap: 0, tilt: 0 };
}

export default function RideSection() {
  const clouds = layer("ride-layer ride-clouds", cloudsArt);
  const skyline = layer("ride-layer ride-skyline", skylineArt);
  const street = layer("ride-layer ride-street", streetArt);
  const actors = layer(
    "ride-layer ride-actors",
    `<g transform="translate(${TUB} ${GROUND})">${tubBackArt}<g data-s="water" stroke="#8FC4FF" stroke-width="4" stroke-linecap="round">${[0, 1, 2, 3, 4].map((i) => `<path data-s="drop-${i}" d="M0 0v16"/>`).join("")}</g></g>
     <g data-s="van">${bodyArt}</g>
     <g data-s="dust" fill="#C7AF8C">${"<circle/>".repeat(4)}</g>
     <g data-s="dog"></g>
     <g data-s="van-front"><clipPath id="door-track"><path d="M-40-60H406V300H-40Z"/></clipPath><g class="van-body"><g data-s="door">${doorArt}</g><clipPath id="window-sill"><path d="M60-120H560V132H60Z"/></clipPath><g clip-path="url(#window-sill)"><g data-s="passenger"><path d="M-48 70c-8-34 8-52 30-52s38 20 34 54Z" fill="#C9763B"/><path d="M-42 42q28 22 54 4" fill="none" stroke="#13233A" stroke-width="11" stroke-linecap="round"/><g data-s="head"></g></g></g><g data-s="sill">${sillArt}</g></g></g>
     <g data-s="tub-front" transform="translate(${TUB} ${GROUND})">${tubFrontArt}</g>
     <g data-s="vaccine">${vaccineArt}</g>
     <g data-s="bubbles" fill="#fff" fill-opacity=".45" stroke="#fff" stroke-width="2">${"<circle/>".repeat(12)}</g>
     <g data-s="hearts" fill="#F08A8F">${`<path d="${HEART}"/>`.repeat(3)}</g>`,
  );
  const captions = STOPS.map((stop) => div({ class: "ride-caption" }, h2(stop.title), text(stop.text)));
  const stage = div(
    { class: "ride-stage" },
    div({ class: "ride-sky", "aria-hidden": "true" }),
    div({ class: "ride-sun", "aria-hidden": "true" }),
    clouds,
    skyline,
    div({ class: "ride-road", "aria-hidden": "true" }),
    street,
    actors,
    div({ class: "wrap ride-captions" }, captions),
    a({ class: "button button-primary ride-action", href: href("/pedir/traslado/1") }, "Pedir que pasen por mi mascota"),
  );
  const root = section({ class: "ride" }, stage);

  const s = Object.fromEntries([...actors.querySelectorAll("[data-s]")].map((node) => [node.dataset.s, node]));
  const wheels = actors.querySelectorAll(".wheel");
  const vanBodies = actors.querySelectorAll(".van-body");
  const runner = createRunner(s.dog);
  const passenger = createHead(s.head);
  const place = (node, value) => node.setAttribute("transform", value);
  const visible = (node, on) => (node.style.display = on ? "" : "none");

  const position = spring(60, 15);
  const motion = { dog: 0, van: 0 };
  const previous = { dog: null, van: null };
  let clock = 0;
  let dogInFront = false;
  let tubInFront = true;

  function draw(p, dt) {
    clock += dt;
    const { clientHeight: height, clientWidth: width } = stage;
    const scale = clamp(Math.min(height / 760, width / 560), 0.6, 1.3);
    const x = { dog: track(p, T.dogX), van: track(p, T.van, smooth) };
    // Velocidad real en pantalla: si la persona deja de deslizar, Canela se detiene.
    for (const key of ["dog", "van"]) {
      const speed = previous[key] === null ? 0 : (x[key] - previous[key]) / dt;
      motion[key] += (speed - motion[key]) * Math.min(1, dt * 12);
      previous[key] = x[key];
    }
    const camera = track(p, T.camera, smooth);
    const slide = (node, depth) => (node.style.transform = `translate3d(${(width / 2 - camera * depth * scale).toFixed(1)}px, 0, 0) scale(${scale})`);
    slide(street, 1);
    slide(actors, 1);
    slide(skyline, 0.3);
    slide(clouds, 0.1);
    stage.style.setProperty("--night", track(p, T.night).toFixed(3));

    // Camioneta: rueda, se mece y se inclina un poco al arrancar o frenar.
    const drive = clamp(Math.abs(motion.van) / 500, 0, 1);
    const bob = Math.sin(clock * 15) * 1.6 * drive + Math.sin(clock * 6.3) * 1.4 * drive;
    const chassis = `translate(${x.van} ${VAN.y}) scale(${VAN.scale})`;
    place(s.van, chassis);
    place(s["van-front"], chassis);
    vanBodies.forEach((node) => place(node, `translate(0 ${bob.toFixed(2)})`));
    wheels.forEach((node) => place(node, `rotate(${((x.van / (42 * VAN.scale)) * 57.3).toFixed(1)})`));
    const open = track(p, T.door, smooth);
    place(s.door, `translate(${-184 * open} ${-4 * Math.min(1, open * 5)})`);

    const out = track(p, T.headOut, smooth);
    visible(s.passenger, out > 0.01);
    visible(s.sill, open < 0.02);
    if (out > 0.01) {
      place(s.passenger, `translate(${306 + drive * 8} ${84 + (1 - out) * 110 + Math.sin(clock * 5) * 1.5}) scale(.98) rotate(${-6 + drive * 4})`);
      passenger.update(dt, { wind: drive, bounce: 0, mood: p > 0.975 ? "happy" : "normal", open: 0.55 + drive * 0.45 });
    }

    // Canela a pie. Pasa por delante de la puerta abierta; al cerrar, la puerta la cubre.
    const inFront = open > 0.97;
    if (inFront !== dogInFront) {
      dogInFront = inFront;
      s["van-front"][inFront ? "after" : "before"](s.dog);
    }
    const riding = between(p, 0.258, 0.499) || p > 0.86;
    visible(s.dog, !riding);
    const { y, leap, tilt } = heightOf(p);
    const speed = leap > 0 ? 0 : clamp(Math.abs(motion.dog) / 220, 0, 1);
    const facing = between(p, 0.5, 0.728) ? -1 : 1;
    const phase = ((x.dog * facing) / STRIDE) * Math.PI * 2;
    const foam = track(p, T.foam);
    const inTub = between(p, 0.62, 0.735);
    const scared = between(p, 0.7, 0.83);
    if (!riding) {
      const shiver = scared && inTub ? Math.sin(clock * 60) * 1.6 : 0;
      runner.update(dt, { x: x.dog + shiver, y: y + (inTub && !scared ? Math.sin(clock * 5) * 3 : 0), scale: DOG_SCALE * track(p, DEPTH), facing, phase, speed, leap, tilt, foam, mood: scared ? "scared" : inTub ? "happy" : "normal", open: inTub && !scared ? 0.9 : undefined });
    }
    [...s.dust.children].forEach((puff, i) => {
      const age = (Math.abs(phase) / (Math.PI * 2) + i / 4) % 1;
      puff.setAttribute("cx", x.dog - facing * (50 + age * 60));
      puff.setAttribute("cy", GROUND - 4 - age * 16);
      puff.setAttribute("r", 3 + age * 9);
      puff.style.opacity = riding ? 0 : speed * (1 - age) * 0.5;
    });

    // Tina: espuma, regadera y burbujas. Solo tapa a Canela durante el baño; la camioneta pasa por delante.
    const tubCovers = between(p, 0.57, 0.8);
    if (tubCovers !== tubInFront) {
      tubInFront = tubCovers;
      s[tubCovers ? "vaccine" : "van"].before(s["tub-front"]);
    }
    place(s.foam, `translate(0 -98) scale(1 ${track(p, T.tubFoam)}) translate(0 98)`);
    const washing = between(p, 0.6, 0.7);
    [0, 1, 2, 3, 4].forEach((i) => {
      const fall = (clock * 1.7 + i * 0.23) % 1;
      place(s[`drop-${i}`], `translate(${28 + i * 8} ${-208 + fall * 96})`);
      s[`drop-${i}`].style.opacity = washing ? 1 - fall * 0.5 : 0;
    });
    const bubbling = clamp(between(p, 0.6, 0.76) ? 1 : 0, 0, 1);
    s.bubbles.style.opacity = bubbling;
    if (bubbling)
      [...s.bubbles.children].forEach((bubble, i) => {
        const age = (clock * (0.22 + (i % 4) * 0.05) + i * 0.137) % 1;
        bubble.setAttribute("cx", TUB + Math.sin(i * 2.4) * 110 + Math.sin(clock * 2 + i) * 9);
        bubble.setAttribute("cy", -100 - age * 210);
        bubble.setAttribute("r", (5 + (i % 4) * 4) * Math.min(1, age * 6) * (age > 0.94 ? 0 : 1));
      });

    // La vacuna sale por la puerta y persigue a Canela.
    const size = track(p, T.vaccineSize, smooth);
    const vaccineX = track(p, T.vaccineX);
    visible(s.vaccine, size > 0.01);
    if (size > 0.01) {
      const chasing = between(p, 0.74, 0.82) ? 1 : 0;
      const hop = Math.abs(Math.sin(vaccineX / 24)) * 12 * chasing + Math.abs(Math.sin(clock * 5)) * 5 * (1 - chasing);
      place(s.vaccine, `translate(${vaccineX} ${GROUND}) scale(${size})`);
      place(s.vaccine.lastElementChild, `translate(0 ${-62 - hop}) rotate(${chasing ? 6 : Math.sin(clock * 5) * 4})`);
      [["leg-a", 0, -14], ["leg-b", Math.PI, 14]].forEach(([name, offset, hipX]) => {
        const angle = vaccineX / 24 + offset;
        const footX = hipX - Math.cos(angle) * 20 * chasing;
        const footY = -Math.max(0, Math.sin(angle)) * 14 * chasing;
        s[name].setAttribute("d", `M${hipX} ${-36 - hop}Q${hipX + 12} ${-18 + footY - hop / 2} ${footX} ${footY - 3}h10`);
      });
    }

    const arrived = clamp((p - 0.96) / 0.03, 0, 1);
    s.hearts.style.opacity = arrived;
    if (arrived)
      [...s.hearts.children].forEach((heart, i) => {
        const age = (clock * 0.42 + i / 3) % 1;
        place(heart, `translate(${x.van + 262 + i * 22 + Math.sin(clock * 2 + i * 2) * 8} ${-150 - age * 110}) scale(${(0.8 + i * 0.25) * Math.min(1, age * 5)})`);
        heart.style.opacity = Math.min(1, (1 - age) * 2);
      });

    const active = STOPS.findLastIndex(({ from }) => p >= from);
    captions.forEach((caption, index) => {
      caption.classList.toggle("is-active", index === active);
      caption.classList.toggle("is-past", index < active);
    });
  }

  const progressNow = () => {
    const rect = root.getBoundingClientRect();
    return clamp(-rect.top / (rect.height - stage.clientHeight || 1), 0, 1);
  };

  if (prefersReducedMotion()) {
    root.classList.add("is-still");
    requestAnimationFrame(() => {
      draw(0.4, 0.016);
      captions.forEach((caption, index) => caption.classList.toggle("is-active", index === 0));
    });
    return root;
  }

  let last = 0;
  let onScreen = false;
  let looping = false;
  function frame(now) {
    if (!onScreen || !root.isConnected) return (looping = false);
    requestAnimationFrame(frame);
    const dt = clamp((now - last) / 1000, 0.001, 0.034);
    last = now;
    position.t = progressNow();
    position.step(dt);
    draw(clamp(position.x, 0, 1), dt);
  }
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (!onScreen || looping) return;
    looping = true;
    last = performance.now();
    position.x = position.t = progressNow();
    position.v = 0;
    previous.dog = previous.van = null;
    requestAnimationFrame(frame);
  }).observe(root);
  return root;
}
