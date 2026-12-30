// Escenografía del recorrido. x = 0 es la puerta de la primera casa; y = 0, la banqueta.
import { escapeMarkup } from "../core/format.js";
import { CLINIC } from "../data/clinic.js";

const range = (count, make) => Array.from({ length: count }, (_, i) => make(i)).join("");
export const PLACES = { home: -10, clinic: 2450, back: 4900 };

const windowArt = (x, y, w, h, extra = "") => `<g transform="translate(${x} ${y})"><rect x="-4" y="-4" width="${w + 8}" height="${h + 8}" rx="4" fill="#fff"/><rect class="pane" width="${w}" height="${h}"/><path d="M0 ${h}V${h * 0.55}L${w * 0.7} 0H${w}v${h * 0.1}L${w * 0.25} ${h}Z" fill="#fff" opacity=".22"/><path d="M${w / 2} 0v${h}M0 ${h * 0.45}h${w}" stroke="#fff" stroke-width="3"/><rect x="-7" y="${h + 3}" width="${w + 14}" height="6" rx="2" fill="#E4D3B8"/>${extra}</g>`;
const flowers = (w, h) => `<path d="M-6 ${h + 6}h${w + 12}l-4 15H-2Z" fill="#8E4A23"/>${range(5, (i) => `<circle cx="${4 + (i * (w - 8)) / 4}" cy="${h + 2 - (i % 2) * 5}" r="6" fill="${["#C9302C", "var(--color-ball)", "#F08A8F"][i % 3]}"/>`)}<path d="M-4 ${h + 8}q${w / 2 + 4}-10 ${w + 8} 0" stroke="#2F7D5B" stroke-width="6" fill="none"/>`;
const bush = (x, s = 1) => `<g transform="translate(${x} 2) scale(${s})"><path d="M-62 0c-10-30 12-46 30-38 6-26 48-28 56-2 22-8 46 12 36 40Z" fill="#256A4B"/><path d="M-48 0c-6-22 10-32 24-26 8-18 36-16 40 2 16-6 32 8 28 24Z" fill="#358A64"/></g>`;

const house = (x) => `<g transform="translate(${x} 0)">
  <path d="M84-296h32v74H84z" fill="#A9542B"/><path d="M78-302h44v12H78z" fill="#8E4A23"/>
  <rect x="-138" y="-190" width="276" height="190" fill="#FBE9CC"/>${range(8, (i) => `<path d="M-138 ${-170 + i * 22}h276" stroke="#EAD2AC" stroke-width="2"/>`)}<path d="M96-190h42V0H96z" fill="#D9BC92" opacity=".45"/>
  <path d="M-138-190h276v16h-276z" fill="#8E4A23" opacity=".25"/>
  <path d="M-168-184 0-312l168 128-13 15L0-287l-155 118Z" fill="#8E4A23"/><path d="M-150-186 0-300l150 114Z" fill="#C9763B"/>${range(4, (i) => `<path d="M${-122 + i * 30} ${-196 - i * 23}H${122 - i * 30}" stroke="#A9602E" stroke-width="4" stroke-dasharray="22 7"/>`)}
  <circle cy="-226" r="22" fill="#fff"/><circle class="pane" cy="-226" r="17"/><path d="M0-243v34M-17-226h34" stroke="#fff" stroke-width="3"/>
  <path d="M-46 0v-112q0-10 10-10h72q10 0 10 10V0Z" fill="#fff"/><path d="M-37 0v-106q0-6 6-6h62q6 0 6 6V0Z" fill="#8E4A23"/><path d="M-27-100h54v36h-54zM-27-54h24v44h-24zM3-54h24v44H3z" fill="#733A1A"/><circle cx="28" cy="-56" r="4.500" fill="var(--color-ball)"/>
  <path d="M-62-126h124l12 16H-74Z" fill="var(--color-blue)"/><path d="M-60 0h120v9H-60z" fill="#C7AF8C"/><path d="M-70 7H70v9H-70z" fill="#E4D3B8"/>
  ${windowArt(-118, -144, 54, 58, flowers(54, 58))}${windowArt(64, -144, 54, 58, flowers(54, 58))}
  ${bush(-128, 0.72)}${bush(126, 0.66)}</g>`;

const building = (x, floors, wall, trim, awning) => {
  const top = -floors * 78 - 92;
  return `<g transform="translate(${x} 0)"><rect x="-98" y="${top}" width="196" height="${-top}" fill="${wall}"/><path d="M62 ${top}h36V0H62z" fill="#13233A" opacity=".08"/><rect x="-106" y="${top - 12}" width="212" height="16" rx="3" fill="${trim}"/>
  ${range(floors, (f) => range(3, (i) => windowArt(-78 + i * 57, top + 24 + f * 78, 40, 46)))}
  <rect x="-86" y="-78" width="104" height="66" rx="4" fill="#fff"/><rect class="pane" x="-81" y="-73" width="94" height="56"/><path d="M-81-17v-24l40-32h22l-52 56Z" fill="#fff" opacity=".25"/><rect x="34" y="-80" width="46" height="80" rx="4" fill="${trim}"/><rect class="pane" x="41" y="-72" width="32" height="38" rx="2"/>
  ${range(8, (i) => `<path d="M${-94 + i * 23.5}-104h23.500v20a11.750 11.750 0 0 1-23.500 0Z" fill="${i % 2 ? "#fff" : awning}"/>`)}<rect x="-96" y="-108" width="192" height="8" rx="3" fill="${trim}"/></g>`;
};

const tree = (x, s = 1) => `<g transform="translate(${x} 0) scale(${s})"><path d="M-10 4c5-50 4-120 2-184h16c-2 64-3 134 2 184ZM2-92l30-62 8 4-32 80Z" fill="#7A4120"/><path d="M0-286c34-6 60 16 58 44 26 12 30 50 4 66-10 28-46 34-64 18-22 14-58 4-62-22-26-14-22-52 2-62-2-28 28-50 62-44Z" fill="#256A4B"/><path d="M-6-276c28-4 48 14 46 36 20 10 20 36 0 46-12 18-38 18-50 6-20 6-42-6-40-26-16-14-10-38 8-42 0-14 16-22 36-20Z" fill="#358A64"/><path d="M-14-264c16-4 30 6 28 20-14 14-34 14-46 4-2-12 6-22 18-24Z" fill="#52A67E"/></g>`;
const lamp = (x) => `<g transform="translate(${x} 0)"><path class="glow" d="M22-220h48l66 224H-44Z" fill="url(#lamp-fade)"/><path d="M-9 4h18l-4-16H-5Z" fill="#26374F"/><path d="M0 0v-222q0-22 24-22h14" fill="none" stroke="#26374F" stroke-width="7" stroke-linecap="round"/><path d="M26-250h38l9 16H17Z" fill="#26374F"/><path class="pane" d="M22-234h46q-6 16-23 16t-23-16Z"/></g>`;
const bench = (x) => `<g transform="translate(${x} 4)"><path d="M-44 0v-26M44 0v-26M-40-26v-32M40-26v-32" stroke="#26374F" stroke-width="6" stroke-linecap="round"/><path d="M-56-28H56M-54-44H54M-54-58H54" stroke="#A9602E" stroke-width="9" stroke-linecap="round"/></g>`;
const hydrant = (x) => `<g transform="translate(${x} 6)" fill="#C9302C"><path d="M-13 0v-38a13 13 0 0 1 26 0V0Z"/><rect x="-18" y="-5" width="36" height="8" rx="3"/><rect x="-20" y="-32" width="40" height="11" rx="4"/><circle cy="-54" r="5"/><path d="M-13-38h26" stroke="#fff" stroke-width="3"/></g>`;

const clinic = (x) => `<g transform="translate(${x} 0)">
  <rect x="-300" y="-256" width="600" height="256" fill="#FFFDF8"/><path d="M-300-250h600v14h-600z" fill="#13233A" opacity=".1"/><path d="M-316-312h632v64h-632z" fill="var(--color-blue)"/><path d="M-316-312h632v8h-632z" fill="color-mix(in srgb, var(--color-blue) 80%, #fff)"/><path d="M-300-26h600V0h-600z" fill="#CFE0F6"/>
  <rect x="-250" y="-156" width="104" height="156" rx="6" fill="var(--color-blue)"/><rect class="pane" x="-240" y="-146" width="84" height="98" rx="4"/><path d="M-240-48v-46l52-52h26l-74 98Z" fill="#fff" opacity=".25"/><path d="M-160-44v22" stroke="var(--color-ball)" stroke-width="6" stroke-linecap="round"/><path d="M-262 0h128v9h-128z" fill="#B9C7DA"/>
  <rect x="-116" y="-160" width="392" height="126" rx="6" fill="var(--color-blue)"/><rect class="pane" x="-107" y="-151" width="374" height="108" rx="3"/>
  <g opacity=".85"><path d="M150-43v-40h92v40Z" fill="#fff"/><path d="M142-90h108v9H142z" fill="#8FA1B8"/><circle cx="196" cy="-112" r="13" fill="#E8AE80"/><path d="M176-90c0-14 9-16 20-16s20 2 20 16Z" fill="#fff"/><path d="M182-114c0-18 28-18 28 0Z" fill="var(--color-blue)"/><path d="M-80-43v-58h54v58ZM-14-43v-30h48v30Z" fill="#C9763B"/><path d="M-72-92h38v18h-38zM-72-68h38v18h-38z" fill="#F8E4C6"/></g>
  <path d="M18-151v108M142-151v108" stroke="var(--color-blue)" stroke-width="7"/><path d="M-107-43v-34l68-74h40l-98 108Z" fill="#fff" opacity=".2"/>
  ${range(17, (i) => `<path d="M${-128 + i * 24.4}-178h24.400v20a12.200 12.200 0 0 1-24.400 0Z" fill="${i % 2 ? "#fff" : "var(--color-ball)"}"/>`)}
  <text x="56" y="-265" text-anchor="middle" font-size="${Math.min(42, 800 / CLINIC.name.length)}" font-weight="800" letter-spacing="-1" fill="#fff">${escapeMarkup(CLINIC.name)}</text>
  <g transform="translate(-216 -290)"><circle r="54" fill="color-mix(in srgb, var(--color-ball) 86%, #000)"/><circle cy="-4" r="54" fill="var(--color-ball)"/><g fill="#13233A"><ellipse cy="12" rx="20" ry="16"/><circle cx="-26" cy="-5" r="8"/><circle cx="-10" cy="-21" r="8.500"/><circle cx="10" cy="-21" r="8.500"/><circle cx="26" cy="-5" r="8"/></g></g></g>`;

const A = ["#8FAAD6", "#5E7FB8", "var(--color-blue)"], B = ["#EBCBA5", "#B98355", "#C9302C"], C = ["#A9CDB9", "#5C9379", "#2F7D5B"], D = ["#F3E3C8", "#C9A878", "#F08A2E"];
const block = (x, floors, [wall, trim, awning]) => building(x, floors, wall, trim, awning);

export const streetArt = `<linearGradient id="lamp-fade" x2="0" y2="1"><stop stop-color="#FFF6B8"/><stop offset="1" stop-color="#FFF6B8" stop-opacity="0"/></linearGradient>
  <rect x="-3000" y="4" width="11500" height="30" fill="#D5DEEA"/><path d="M-3000 4h11500" stroke="#fff" stroke-width="3" opacity=".7"/>${range(96, (i) => `<path d="M${-3000 + i * 120} 6l-14 26" stroke="#B4C2D4" stroke-width="2"/>`)}<rect x="-3000" y="34" width="11500" height="12" fill="#9FAFC4"/>
  <path class="dashes" d="M-3000 118H8500" stroke="#F8E4C6" stroke-width="9" stroke-dasharray="86 64" opacity=".8"/>
  ${block(-1080, 3, C)}${block(-860, 2, D)}${tree(-690)}${block(-480, 3, A)}${tree(-280, 0.9)}${house(PLACES.home)}${tree(250)}${lamp(330)}
  ${block(520, 3, D)}${block(740, 2, A)}${tree(910, 1.05)}${bench(1010)}${block(1190, 3, C)}${lamp(1320)}${block(1480, 2, B)}${hydrant(1610)}${tree(1680)}${block(1850, 3, A)}${lamp(2000)}${bush(2110)}
  ${clinic(PLACES.clinic)}${bush(2784, 0.8)}${lamp(2850)}
  ${block(3020, 3, B)}${tree(3180)}${bench(3290)}${block(3450, 2, C)}${block(3670, 3, A)}${lamp(3810)}${hydrant(3890)}${tree(3960, 0.95)}${block(4130, 2, D)}${block(4350, 3, B)}${lamp(4490)}${tree(4650)}
  ${house(PLACES.back)}${tree(5150)}${block(5340, 3, A)}${lamp(5480)}${tree(5590, 0.9)}${block(5770, 2, C)}${block(5990, 3, D)}`;

const skyline = (x, h, w) => `<rect x="${x}" y="${-h}" width="${w}" height="${h}"/>`;
export const skylineArt = `<path d="M-1500 0v-150q300-120 700-40t800-50 900 40 900-60v260Z" opacity=".55"/>${range(32, (i) => skyline(-1300 + i * 118, 190 + ((i * 97) % 170), 70 + ((i * 53) % 46)))}`;
const CLOUD = "M30 60a26 26 0 0 1 2-52 40 40 0 0 1 72-4 30 30 0 0 1 44 26 17 17 0 0 1-2 30Z";
export const cloudsArt = `<g fill="#fff">${[[-600, -470, 1.3], [-190, -400, 0.8], [180, -500, 1.1], [620, -420, 1.4], [980, -500, 0.8]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="${CLOUD}"/>`).join("")}</g>`;
