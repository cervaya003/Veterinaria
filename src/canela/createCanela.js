// Canela: un muñeco SVG con «huesos» movidos por resortes. No usa librerías ni video.
// Cada cuadro calcula hacia dónde mira y mueve por capas cabeza, cara, hocico y orejas a distinta
// velocidad; esa diferencia es la que da la sensación de volumen.
import dogMarkup from "./canela.svg?raw";
import pawsMarkup from "./paws.svg?raw";
import { clamp, spring } from "../core/motion.js";

export const VIEW = { width: 440, height: 400, mouthX: 220, mouthY: 238 };

/** Gestos de Canela. `prop`: accesorio visible. `lean`: se hace a un lado. `fear`: 0-1, tiembla y abre mucho los ojos. `lids`: 0 abiertos, 1 cerrados. `eyes`: forma al cerrarlos. */
const MOODS = {
  idle: {},
  consulta: { prop: "mask", roll: 7, brow: -5, wag: 1.2 },
  // Se hace para atrás, tiembla y no le quita los ojos de encima a la jeringa.
  vacunas: { prop: "syringe", fear: 1, lean: 34, roll: 9, yaw: -0.62, pitch: 0.3, brow: -9, ears: 16, sink: 16, wag: 0 },
  bano: { prop: "foam", lids: 1, eyes: "happy", mouth: 0.6, wag: 1.5, sink: 14 },
  hospedaje: { prop: "nightcap", lids: 1, eyes: "sleep", roll: 9, sink: 40, breath: 2.4, wag: 0, ears: 6 },
  traslado: { prop: "goggles", mouth: 1, wind: 1, wag: 1.4, yaw: -0.55, sink: -6 },
  otro: { roll: 17, ears: -20, brow: -9, wag: 0.8 },
  shy: { lids: 1, eyes: "happy", roll: -10, brow: 4, ears: 8, wag: 0.8, yaw: -0.5, pitch: 0.2 },
  alert: { ears: -26, brow: -8, sink: -14, wag: 0 },
  happy: { mouth: 0.9, lids: 1, eyes: "happy", ears: -10, wag: 2.2, sink: -8 },
};

export const MOOD_NAMES = Object.keys(MOODS);

export function createCanela({ dogHost, pawsHost, risen = false }) {
  dogHost.innerHTML = dogMarkup;
  if (pawsHost) pawsHost.innerHTML = pawsMarkup;

  // Puede haber dos Canelas a la vez durante una transición: los clipPath necesitan id únicos.
  const uid = Math.random().toString(36).slice(2, 7);
  for (const clip of dogHost.querySelectorAll("clipPath")) {
    const next = `${clip.id}-${uid}`;
    for (const user of dogHost.querySelectorAll(`[clip-path="url(#${clip.id})"]`)) user.setAttribute("clip-path", `url(#${next})`);
    clip.id = next;
  }

  const parts = {};
  for (const root of [dogHost, pawsHost]) root?.querySelectorAll("[data-part]").forEach((node) => (parts[node.dataset.part] = node));
  const props = {};
  dogHost.querySelectorAll("[data-prop]").forEach((node) => (props[node.dataset.prop] = { node, scale: spring(260, 17, 0) }));
  const PROP_ORIGIN = { mask: [220, 215], syringe: [-60, 290], "syringe-sweat": [318, 90], foam: [220, 80], nightcap: [220, 90], goggles: [220, 150] };

  const s = {
    rise: spring(150, 15, risen ? 0 : 460),
    paws: spring(240, 17, risen ? 0 : 90),
    yaw: spring(90, 15),
    pitch: spring(90, 15),
    roll: spring(110, 11),
    sink: spring(120, 14),
    lean: spring(170, 12),
    fear: spring(260, 20),
    mouth: spring(230, 18),
    lids: spring(340, 30),
    wink: spring(300, 26),
    brow: spring(200, 16),
    earL: spring(95, 6.5),
    earR: spring(95, 6.5),
    tag: spring(70, 3.6),
  };
  const all = Object.values(s);

  let mood = MOODS.idle;
  let excited = 0;
  let holding = false;
  let blinkAt = 1.6;
  let clock = 0;
  let wag = 0;
  let lastYaw = 0;
  let lastSink = 0;

  const set = (name, value) => parts[name]?.setAttribute("transform", value);
  const show = (name, visible) => parts[name] && (parts[name].style.opacity = visible ? 1 : 0);

  function render() {
    const { yaw, pitch, roll } = { yaw: s.yaw.x, pitch: s.pitch.x, roll: s.roll.x };
    const breath = Math.sin(clock * 2.1) * 2.2 * (mood.breath ?? 1);
    const drop = s.rise.x + s.sink.x;
    const fear = clamp(s.fear.x, 0, 1);
    const side = s.lean.x + Math.sin(clock * 58) * 1.7 * fear;

    set("body", `translate(${yaw * 4 + side * 0.55} ${drop * 0.92 + breath * 0.6})`);
    set("tail", `rotate(${Math.sin(wag) * 17} 316 380)`);
    set("tag", `rotate(${s.tag.x} 220 314)`);
    set("shadow", `translate(${yaw * 12} ${pitch * 8})`);

    set("head", `translate(${yaw * 15 + side} ${drop + breath + pitch * 11}) rotate(${roll + yaw * 3} 220 262)`);
    set("face", `translate(${yaw * 13} ${pitch * 9})`);
    set("muzzle", `translate(${yaw * 25} ${pitch * 17})`);
    const pupil = 1 - fear * 0.36;
    set("iris-l", `translate(${yaw * 7 + 170} ${pitch * 7 + 153}) scale(${pupil}) translate(-170 -153)`);
    set("iris-r", `translate(${yaw * 7 + 270} ${pitch * 7 + 153}) scale(${pupil}) translate(-270 -153)`);
    set("brow-l", `translate(0 ${s.brow.x}) rotate(${-10 - fear * 16} 166 112)`);
    set("brow-r", `translate(0 ${s.brow.x}) rotate(${10 + fear * 16} 274 112)`);

    // La oreja del lado al que gira se esconde un poco; la otra se abre.
    const near = 1 + yaw * 0.13;
    const far = 1 - yaw * 0.13;
    set("ear-l", `translate(${yaw * 5} ${-pitch * 6}) rotate(${s.earL.x} 146 70) translate(146 0) scale(${near} 1) translate(-146 0)`);
    set("ear-r", `translate(${yaw * 5} ${-pitch * 6}) rotate(${s.earR.x} 294 70) translate(294 0) scale(${far} 1) translate(-294 0)`);

    const open = clamp(s.mouth.x, 0, 1.15);
    set("mouth", `translate(0 214) scale(1 ${Math.max(open, 0.001)}) translate(0 -214)`);
    show("mouth", open > 0.04);
    show("held", holding);
    show("smile", fear < 0.5 || holding);
    show("wobble", fear >= 0.5 && !holding);

    const left = clamp(s.lids.x, 0, 1);
    const right = clamp(Math.max(s.lids.x, s.wink.x), 0, 1);
    const eyes = mood.eyes ?? "sleep";
    for (const [side, amount] of [["l", left], ["r", right]]) {
      const closed = amount > 0.86;
      set(`lid-${side}`, `translate(0 ${amount * 46})`);
      show(`open-${side}`, !closed);
      show(`sleep-${side}`, closed && eyes === "sleep");
      show(`happy-${side}`, closed && eyes === "happy");
    }

    for (const [name, { node, scale }] of Object.entries(props)) {
      const size = Math.max(scale.x, 0);
      const kind = name.split("-")[0];
      const [ox, oy] = PROP_ORIGIN[name] ?? PROP_ORIGIN[kind];
      const offset = kind === "goggles" ? `translate(${yaw * 13} ${pitch * 9})` : name === "syringe" ? `translate(${Math.sin(clock * 2.6) * 13 - 6} ${Math.sin(clock * 2.6) * 3})` : "";
      node.style.display = size < 0.02 ? "none" : "";
      node.setAttribute("transform", `${offset} translate(${ox} ${oy}) scale(${size}) translate(${-ox} ${-oy})`);
    }

    set("paw-l", `translate(0 ${s.paws.x + Math.sin(clock * 2.1) * 0.6})`);
    set("paw-r", `translate(0 ${s.paws.x * 1.25 + Math.sin(clock * 2.1 + 0.6) * 0.6})`);
  }

  const canela = {
    setMood(name) {
      mood = MOODS[name] ?? MOODS.idle;
    },
    /** Se asoma desde abajo: primero las patas, luego la cabeza. */
    rise() {
      s.paws.t = 0;
      s.rise.t = 0;
    },
    /** Un empujón de alegría que baja solo. */
    excite(amount = 1) {
      excited = Math.max(excited, amount);
    },
    hold(value) {
      holding = value;
    },
    nudge(velocity) {
      s.roll.v += velocity;
      s.tag.v += velocity * 5;
    },
    get mouth() {
      return { x: VIEW.mouthX + s.yaw.x * 40 + s.lean.x, y: VIEW.mouthY + s.rise.x + s.sink.x + s.pitch.x * 26 };
    },
    get look() {
      return { x: s.yaw.x, y: s.pitch.x };
    },
    /** `gaze`: hacia dónde mira, de -1 a 1 en cada eje. `reach`: 0-1, abre la boca para atrapar la pelota. */
    update(dt, gaze, reach = 0) {
      clock += dt;
      excited = Math.max(0, excited - dt * 0.55);

      const asleep = mood.eyes === "sleep" && mood.lids;
      s.yaw.t = asleep ? 0.12 : clamp(mood.yaw ?? gaze.x, -1, 1);
      s.pitch.t = asleep ? 0.55 : clamp(mood.pitch ?? gaze.y, -1, 1);
      s.roll.t = (mood.roll ?? 0) + (mood === MOODS.idle ? gaze.x * 4 : 0);
      s.sink.t = (mood.sink ?? 0) - excited * 12 - reach * 26;
      s.mouth.t = holding ? 0.75 : Math.max(mood.mouth ?? 0, reach, excited * 0.7);
      s.brow.t = (mood.brow ?? 0) - excited * 6 - reach * 6;
      s.wink.t = mood.wink ?? 0;
      s.lean.t = mood.lean ?? 0;
      s.fear.t = mood.fear ?? 0;

      if (clock > blinkAt) blinkAt = clock + 2.2 + Math.random() * 3;
      const blinking = blinkAt - clock < 0.13 ? 1 : 0;
      s.lids.t = Math.max(mood.lids ?? 0, blinking);

      // Orejas y placa reaccionan a cómo se mueve la cabeza (inercia) y al viento.
      const yawSpeed = (s.yaw.x - lastYaw) / dt;
      const sinkSpeed = (s.sink.x + s.rise.x - lastSink) / dt;
      lastYaw = s.yaw.x;
      lastSink = s.sink.x + s.rise.x;
      const lift = clamp(-sinkSpeed * 0.03, -26, 26);
      const flap = (mood.wind ?? 0) * (46 + Math.sin(clock * 23) * 9 + Math.sin(clock * 37) * 5);
      const perk = -(mood.ears ?? 0) + excited * 14 + reach * 16;
      s.earL.t = perk * 0.9 - lift + (mood.wind ? flap * 0.3 : 0) + yawSpeed * 2;
      s.earR.t = -perk * 0.9 + lift - (mood.wind ? flap * 0.72 : 0) + yawSpeed * 2;
      s.tag.t = -s.yaw.x * 6 + (mood.wind ?? 0) * -20 - yawSpeed * 3;

      wag += dt * (6 + (mood.wag ?? 0.7) * 6 + excited * 14) * (mood.wag === 0 ? 0 : 1);

      for (const [name, prop] of Object.entries(props)) {
        prop.scale.t = mood.prop === name.split("-")[0] ? 1 : 0;
        prop.scale.step(dt);
      }
      for (const item of all) item.step(dt);
      render();
    },
    /** Pose fija, para quien prefiere menos movimiento. */
    pose() {
      Object.assign(s.rise, { x: 0, t: 0 });
      Object.assign(s.paws, { x: 0, t: 0 });
      s.yaw.x = mood.yaw ?? 0;
      s.pitch.x = mood.pitch ?? 0;
      s.lean.x = mood.lean ?? 0;
      s.fear.x = mood.fear ?? 0;
      s.roll.x = mood.roll ?? 0;
      s.sink.x = mood.sink ?? 0;
      s.mouth.x = mood.mouth ?? 0;
      s.lids.x = mood.lids ?? 0;
      s.wink.x = mood.wink ?? 0;
      s.earL.x = s.earR.x = 0;
      for (const [name, prop] of Object.entries(props)) prop.scale.x = mood.prop === name.split("-")[0] ? 1 : 0;
      render();
    },
  };
  render();
  return canela;
}
