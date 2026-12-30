// Canela de perfil: corre, salta, se asoma y se asusta. Mira a la derecha; el suelo está en y = 0.
import { clamp, spring } from "../core/motion.js";
import { joint, tube } from "./shapes.js";

const FUR = "#C9763B", FUR_FAR = "#A45B2B", SADDLE = "#A9602E", CREAM = "#F8E4C6", CREAM_FAR = "#DDBF97", EAR = "#8E4A23", EAR_FAR = "#6F3819", INK = "#13233A", DARK = "#2B1A14";
const TAU = Math.PI * 2;
const rad = (degrees) => (degrees * Math.PI) / 180;

const HEAD = `
  <path data-r="ear-far" fill="${EAR_FAR}"/>
  <g data-r="jaw"><path d="M36 20c14 8 32 7 45-3-1 17-13 28-28 26-12-2-19-12-17-23Z" fill="#6B2327"/><path d="M33 22c4 22 26 32 42 14l3 5c-18 20-46 12-51-14Z" fill="${CREAM}"/></g>
  <path data-r="tongue" fill="#F08A8F"/>
  <path d="M-41 4C-46-34-16-52 12-48c21 3 33 17 38 33 16 2 32 6 38 18 5 12-3 23-20 26-17 4-30 9-50 11C-14 44-38 34-41 4Z" fill="${FUR}"/>
  <path d="M-41 4c3 30 27 40 59 36 10-1 18-3 26-5-30 0-62-6-85-31Z" fill="${SADDLE}" opacity=".55"/>
  <path d="M6-48c22-3 38 13 44 33 16 2 32 6 38 18 5 12-3 23-20 26-13 3-24 7-37 6C16 31 12 14 22 3c7-9 3-32-16-51Z" fill="${CREAM}"/>
  <path d="M84 12C76 25 56 28 41 19" fill="none" stroke="${DARK}" stroke-width="4" stroke-linecap="round"/>
  <path d="M74-8c4-8 21-6 22 4 1 9-9 14-16 11-7-2-10-8-6-15Z" fill="${DARK}"/><ellipse cx="83" cy="-6" rx="5" ry="2.600" fill="#fff" opacity=".5"/>
  <g fill="#D8B78E"><circle cx="54" cy="10" r="2.200"/><circle cx="62" cy="15" r="2.200"/><circle cx="50" cy="18" r="2.200"/></g>
  <ellipse data-r="brow" cx="20" cy="-33" rx="10" ry="5.500" fill="#E3A05F"/>
  <g data-r="eye-open"><ellipse cx="24" cy="-12" rx="12.500" ry="14.500" fill="#fff"/><g data-r="iris"><circle cx="27" cy="-11" r="10" fill="#5A2E17"/><circle cx="27" cy="-11" r="7" fill="#1C100C"/><circle cx="30.500" cy="-15.500" r="3.400" fill="#fff"/><circle cx="24" cy="-6.500" r="1.600" fill="#fff" opacity=".7"/></g></g>
  <path data-r="eye-happy" d="M12-8c4-13 21-13 25 0" fill="none" stroke="${DARK}" stroke-width="5" stroke-linecap="round"/>
  <path data-r="eye-blink" d="M12-11c6 8 19 8 25 0" fill="none" stroke="${DARK}" stroke-width="5" stroke-linecap="round"/>
  <path data-r="ear" fill="${EAR}"/><path data-r="ear-shine" fill="#A9643A"/>
  <g data-r="foam"><g fill="#D5E5F8"><circle cx="-30" cy="-34" r="16"/><circle cx="22" cy="-46" r="14"/></g><g fill="#fff"><circle cx="-22" cy="-46" r="17"/><circle cx="0" cy="-57" r="20"/><circle cx="20" cy="-52" r="14"/><circle cx="-36" cy="-30" r="11"/></g></g>
  <path data-r="sweat" d="M-20-78c7 10 11 15 11 21a11 11 0 0 1-22 0c0-6 4-11 11-21Z" fill="#8FC4FF"/>`;

const BODY = `
  <g data-r="far"><path data-r="hind-far" fill="${FUR_FAR}"/><path data-r="hind-far-paw" fill="${CREAM_FAR}"/><path data-r="front-far" fill="${FUR_FAR}"/><path data-r="front-far-paw" fill="${CREAM_FAR}"/></g>
  <path data-r="tail" fill="${SADDLE}"/><path data-r="tail-tip" fill="${CREAM}"/>
  <path data-r="torso" fill="${FUR}"/><path data-r="saddle" fill="${SADDLE}"/><path data-r="belly" fill="${CREAM}"/>
  <path data-r="hind" fill="${FUR}"/><path data-r="hind-paw" fill="${CREAM}"/><path data-r="front" fill="${FUR}"/><path data-r="front-paw" fill="${CREAM}"/>
  <path data-r="neck" fill="${FUR}"/><path data-r="chest" fill="${CREAM}"/>
  <g data-r="body-foam" fill="#fff"><circle cx="-52" cy="-118" r="15"/><circle cx="-28" cy="-124" r="20"/><circle cx="0" cy="-122" r="16"/><circle cx="22" cy="-120" r="11"/></g>
  <path data-r="collar" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
  <g data-r="tag"><circle cy="15" r="11" fill="var(--color-ball)"/><circle cy="3" r="4" fill="none" stroke="#CFD9E6" stroke-width="2.500"/><g fill="${INK}"><ellipse cy="18" rx="4" ry="3.200"/><circle cx="-5" cy="14" r="1.700"/><circle cx="-1.800" cy="11" r="1.700"/><circle cx="1.800" cy="11" r="1.700"/><circle cx="5" cy="14" r="1.700"/></g></g>`;

const collect = (root) => Object.fromEntries([...root.querySelectorAll("[data-r]")].map((node) => [node.dataset.r, node]));
const show = (node, visible) => (node.style.display = visible ? "" : "none");

/** Cabeza sola: la usa el cuerpo y también la ventana de la camioneta. */
export function createHead(group) {
  group.innerHTML = HEAD;
  const parts = collect(group);
  const base = spring(120, 8, 104);
  const tip = spring(70, 5, 96);
  const mouth = spring(160, 16);
  let clock = Math.random() * 3;

  const ear = (origin, first, second, size) => {
    const middle = [origin[0] + Math.cos(rad(first)) * 30 * size, origin[1] + Math.sin(rad(first)) * 30 * size];
    const end = [middle[0] + Math.cos(rad(second)) * 30 * size, middle[1] + Math.sin(rad(second)) * 30 * size];
    return [origin, middle, end];
  };

  return {
    /** `wind`: 0-1. `bounce`: sacudida del trote. `mood`: "normal", "happy" o "scared". */
    update(dt, { wind = 0, bounce = 0, mood = "normal", open = 0.5, foam = 0 }) {
      clock += dt;
      base.t = 104 + wind * 66 - bounce * 26 + (mood === "scared" ? 30 : 0);
      base.step(dt);
      tip.t = base.x - 8 + wind * 6 - bounce * 24;
      tip.step(dt);
      mouth.t = open;
      mouth.step(dt);
      const flap = Math.sin(clock * 17) * 7 * wind;
      const flapTip = Math.sin(clock * 17 - 1.3) * 20 * wind;

      const near = ear([-14, -31], base.x + flap, tip.x + flapTip, 1.1);
      parts.ear.setAttribute("d", tube(near, [9, 18, 12]));
      parts["ear-shine"].setAttribute("d", tube(near.map(([x, y]) => [x - 2, y - 3]), [2, 8, 3]));
      parts["ear-far"].setAttribute("d", tube(ear([4, -38], base.x + 14 - flap, tip.x + 10 - flapTip, 0.98), [8, 16, 11]));

      const gape = clamp(mouth.x, 0, 1.2);
      parts.jaw.setAttribute("transform", `translate(0 ${-9 * (1 - gape)}) rotate(${gape * 9} 36 18)`);
      const lick = Math.sin(clock * 13) * 5 * (0.35 + wind);
      show(parts.tongue, gape > 0.3 && mood !== "scared");
      parts.tongue.setAttribute("d", tube([[58, 27], [57 - wind * 12, 40 + lick * 0.4], [52 - wind * 32, 50 - wind * 6 + lick]], [8, 9, 7]));

      const blink = clock % 3.4 < 0.13;
      show(parts["eye-happy"], mood === "happy");
      show(parts["eye-blink"], blink && mood === "normal");
      show(parts["eye-open"], mood === "scared" || (mood === "normal" && !blink));
      parts.iris.setAttribute("transform", mood === "scared" ? "translate(9 -4) scale(.62)" : "");
      parts["eye-open"].setAttribute("transform", mood === "scared" ? "translate(-3 2) scale(1.12)" : "");
      parts.brow.setAttribute("transform", mood === "scared" ? "translate(0 -7) rotate(-20 20 -33)" : "");
      show(parts.sweat, mood === "scared" && !foam);
      parts.foam.setAttribute("transform", `translate(-6 -30) scale(${foam}) translate(6 30)`);
    },
  };
}

const GAIT = { front: 0, "front-far": -0.75, hind: Math.PI - 0.4, "hind-far": Math.PI + 0.45 };

export function createRunner(group) {
  group.innerHTML = `${BODY}<g data-r="head"></g>`;
  const parts = collect(group);
  const head = createHead(parts.head);
  const run = spring(70, 14);
  const nod = spring(110, 10);
  const tag = spring(80, 4);
  let clock = 0;

  /** Punto donde pisa cada pata: hacia atrás apoyada, hacia delante en el aire. */
  const footOf = (name, hipX, phase, amount, leap) => {
    const angle = phase + GAIT[name];
    const isFront = name.startsWith("front");
    const rest = isFront ? 4 : -6;
    const x = hipX + rest - Math.cos(angle) * 60 * amount + (name.endsWith("far") ? 12 * (1 - amount) : 0);
    const y = -Math.max(0, Math.sin(angle)) * 38 * amount;
    const [leapX, leapY] = isFront ? [hipX + 70, -58] : [hipX - 72, -34];
    const far = name.endsWith("far") ? 9 : 0;
    return [x + (leapX - far - x) * leap, y + (leapY + far - y) * leap];
  };

  return {
    /** `phase`: avance del paso en radianes. `speed`: 0-1. `leap`: 0-1, estirada en el salto. */
    update(dt, { x, y, scale, facing, phase, speed, leap, tilt = 0, mood, foam, open }) {
      clock += dt;
      run.t = speed;
      run.step(dt);
      const amount = clamp(run.x, 0, 1) * (1 - leap);
      const gather = Math.sin(phase) * amount;
      const lift = -((1 - Math.cos(phase)) / 2) * 15 * amount + Math.sin(clock * 2.4) * 1.2 * (1 - amount);
      const hip = [-58 + gather * 9, -88 + lift + gather * 6];
      const shoulder = [50 - gather * 4, -92 + lift - gather * 7];
      const arch = -Math.cos(phase) * 9 * amount - leap * 3;

      group.setAttribute("transform", `translate(${x} ${y}) scale(${scale * facing} ${scale}) rotate(${tilt} 0 -80)`);

      for (const name of Object.keys(GAIT)) {
        const isFront = name.startsWith("front");
        const isFar = name.endsWith("far");
        const root = isFront ? [shoulder[0] + (isFar ? 10 : 2), shoulder[1] + 16] : [hip[0] + (isFar ? 10 : 0), hip[1] + 8];
        const foot = footOf(name, root[0], phase, amount, leap);
        const ankle = isFront ? [foot[0] - 3 - leap * 12, foot[1] - 17 + leap * 6] : [foot[0] - 12 + leap * 24, foot[1] - 25 + leap * 6];
        const middle = joint(root, ankle, isFront ? 34 : 38, isFront ? 32 : 36, isFront ? 1 : -1);
        parts[name].setAttribute("d", tube([root, middle, ankle, [foot[0], foot[1] - 7]], isFront ? [17, 12, 8.5, 8] : [25, 15, 8, 8]));
        parts[`${name}-paw`].setAttribute("d", tube([[ankle[0] * 0.45 + foot[0] * 0.55, ankle[1] * 0.45 + foot[1] * 0.55 - 3], [foot[0], foot[1] - 8], [foot[0] + 9, foot[1] - 7]], [8.6, 9, 7.5]));
      }

      parts.torso.setAttribute("d", tube([hip, [-6, -88 + lift + arch], shoulder], [31, 28, 36]));
      parts.saddle.setAttribute("d", tube([[hip[0] - 8, hip[1] - 16], [-8, -102 + lift + arch], [shoulder[0] - 20, shoulder[1] - 20]], [11, 13, 9]));
      parts.belly.setAttribute("d", tube([[hip[0] + 28, hip[1] + 21], [-2, -67 + lift + arch], [shoulder[0] + 6, shoulder[1] + 22]], [5, 7, 13]));
      parts["body-foam"].setAttribute("transform", `translate(-14 -112) scale(${foam}) translate(14 ${112 + lift})`);

      const wag = Math.sin(clock * (mood === "scared" ? 0 : 11)) * 16 * (1 - amount * 0.6);
      const stream = Math.max(amount, leap);
      const down = mood === "scared" ? 1 : 0;
      const tail = [
        [hip[0] - 26, hip[1] - 14],
        [hip[0] - 50 - stream * 8, hip[1] - 32 + stream * 14 + down * 24],
        [hip[0] - 62 - stream * 30 + wag * 0.5, hip[1] - 60 + stream * 36 + down * 40 + gather * 8],
        [hip[0] - 58 - stream * 58 + wag, hip[1] - 86 + stream * 58 + down * 40 - gather * 10],
      ];
      parts.tail.setAttribute("d", tube(tail, [10, 9, 8, 5]));
      parts["tail-tip"].setAttribute("d", tube([[(tail[2][0] + tail[3][0]) / 2, (tail[2][1] + tail[3][1]) / 2], tail[3]], [7.4, 5.2]));

      nod.t = -gather * 7 + leap * -8;
      nod.step(dt);
      const skull = [100 + leap * 8 + amount * 6, -164 + lift * 0.6 + nod.x + amount * 14 + leap * 12];
      parts.neck.setAttribute("d", tube([[shoulder[0] - 2, shoulder[1] - 6], [(shoulder[0] + skull[0]) / 2 - 4, (shoulder[1] + skull[1]) / 2], [skull[0] - 12, skull[1] + 14]], [32, 27, 25]));
      parts.chest.setAttribute("d", tube([[skull[0] - 2, skull[1] + 36], [shoulder[0] + 27, shoulder[1] - 14], [shoulder[0] + 21, shoulder[1] + 14]], [8, 13, 13]));
      const throat = [(shoulder[0] + skull[0]) / 2 - 2, (shoulder[1] + skull[1]) / 2 + 2];
      parts.collar.setAttribute("d", `M${throat[0] - 23} ${throat[1] - 14}Q${throat[0] + 4} ${throat[1] + 14} ${throat[0] + 26} ${throat[1] + 15}`);
      tag.t = -gather * 34 - amount * 18;
      tag.step(dt);
      parts.tag.setAttribute("transform", `translate(${throat[0] + 21} ${throat[1] + 18}) rotate(${-tag.x})`);
      parts.head.setAttribute("transform", `translate(${skull[0]} ${skull[1]}) rotate(${nod.x * 0.5 + amount * 5})`);
      head.update(dt, { wind: clamp(amount * 0.85 + leap, 0, 1), bounce: Math.sin(phase + 0.8) * amount, mood, open: open ?? 0.35 + amount * 0.6, foam });
    },
  };
}

