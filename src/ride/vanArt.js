// La camioneta de Canela. Lienzo de 640 x 300; las llantas tocan el suelo en y = 292.
import { escapeMarkup } from "../core/format.js";
import { CLINIC } from "../data/clinic.js";

const BLUE = "var(--color-blue)", DEEP = "color-mix(in srgb, var(--color-blue) 80%, #000)", CREAM = "#FBF1E0", INK = "#13233A", BALL = "var(--color-ball)", GLASS = "#BFDDFB", STEEL = "#CFD9E6";
const OUTLINE = "M22 246V96q0-54 54-54h362q32 0 54 24l60 66q46 6 60 34 12 22 12 48v32q0 14-14 14H36q-14 0-14-14Z";
const paw = (x, y, s, color) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${color}"><ellipse cy="6" rx="8" ry="6.500"/><circle cx="-10.500" cy="-1" r="3.300"/><circle cx="-4" cy="-7" r="3.500"/><circle cx="4" cy="-7" r="3.500"/><circle cx="10.500" cy="-1" r="3.300"/></g>`;
const wheel = (x) => `<g transform="translate(${x} 250)"><circle r="42" fill="#0E1A2C"/><circle r="42" fill="none" stroke="#26374F" stroke-width="5"/><g class="wheel"><circle r="27" fill="${STEEL}"/><circle r="27" fill="none" stroke="#8FA1B8" stroke-width="3"/>${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M-4.500-9-7-23H7L4.500-9Z" fill="#8FA1B8"/>`).join("")}<circle r="9" fill="${BLUE}"/><circle r="4" fill="${BALL}"/></g></g>`;

/** Todo lo que queda detrás de Canela cuando sube: carrocería, cabina e interior a la vista. */
export const bodyArt = `
  <ellipse cx="322" cy="293" rx="312" ry="11" fill="#0B1626" opacity=".28"/>
  <linearGradient id="beam-fade"><stop stop-color="#FFF6B8"/><stop offset="1" stop-color="#FFF6B8" stop-opacity="0"/></linearGradient><path class="beam" d="M612 166 1010 98q30 110 0 222L612 196Z" fill="url(#beam-fade)"/>
  <g class="van-body">
    <g><path d="M88 26h330M112 26v16M206 26v16M300 26v16M394 26v16" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <rect x="118" y="-12" width="92" height="36" rx="5" fill="#C9763B"/><path d="M118 0h92M118 12h92M148-12v36M180-12v36" stroke="#8E4A23" stroke-width="3"/>
      <rect x="222" y="0" width="98" height="24" rx="12" fill="${CREAM}"/><path d="M246 0v24M296 0v24" stroke="#C9302C" stroke-width="6"/><circle cx="322" cy="12" r="12" fill="#EBD9BD"/><path d="M322 5a7 7 0 1 1-6 10" fill="none" stroke="#C7AF8C" stroke-width="3"/>
      <circle cx="366" cy="4" r="20" fill="${BALL}"/><path d="M352-10c9 8 9 20 0 28M380-10c-9 8-9 20 0 28" fill="none" stroke="#fff" stroke-width="3"/></g>
    <clipPath id="van-shape"><path d="${OUTLINE}"/></clipPath>
    <g clip-path="url(#van-shape)">
      <rect width="640" height="300" fill="${BLUE}"/><path d="M0 0h640v150H0Z" fill="${CREAM}"/><path d="M0 40h500v12H0Z" fill="#fff" opacity=".8"/>
      <path d="M0 148h640v11H0Z" fill="${BALL}"/><path d="M0 159h640v9H0Z" fill="#fff" opacity=".14"/><path d="M0 226h640v60H0Z" fill="${DEEP}"/>
      <path d="M560 128q40 12 52 40 12 22 12 60h-26q0-60-38-100Z" fill="#fff" opacity=".1"/>
    </g>
    <rect x="46" y="66" width="152" height="68" rx="14" fill="${INK}"/><rect x="51" y="71" width="142" height="58" rx="10" fill="${GLASS}"/><path d="M72 129 108 71h24l-36 58ZM146 129l36-58h9l-36 58Z" fill="#fff" opacity=".5"/>
    <path d="M438 66h22q14 0 24 11l50 54q4 5-3 5h-93q-10 0-10-10V76q0-10 10-10Z" fill="${INK}"/><path d="M440 71h19q12 0 21 10l46 50h-86q-7 0-7-7V78q0-7 7-7Z" fill="${GLASS}"/>
    <g clip-path="url(#cab-glass)"><path d="M446 140c0-22 12-30 28-30s28 8 28 30Z" fill="#fff"/><path d="M468 108h12v14h-12z" fill="#D99A6C"/><circle cx="475" cy="97" r="16" fill="#E8AE80"/><path d="M458 96c-3-20 32-26 35-3l9 3q3 4-3 4h-22q-10 0-19-4Z" fill="${BLUE}"/><circle cx="483" cy="99" r="1.900" fill="${INK}"/><path d="M481 105q4 3 8 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M490 122q12-2 18-8" stroke="#fff" stroke-width="9" stroke-linecap="round"/><ellipse cx="514" cy="118" rx="4" ry="15" transform="rotate(20 514 118)" fill="none" stroke="${INK}" stroke-width="4"/></g>
    <clipPath id="cab-glass"><path d="M440 71h19q12 0 21 10l46 50h-86q-7 0-7-7V78q0-7 7-7Z"/></clipPath>
    <path d="M446 131 474 74h9l-26 57Z" fill="#fff" opacity=".35"/>
    <path d="M418 52v186h112q2-46-22-62" fill="none" stroke="color-mix(in srgb, var(--color-blue) 60%, #000)" stroke-width="2.500" opacity=".55"/><rect x="432" y="172" width="26" height="7" rx="3.500" fill="${STEEL}"/>
    <path d="M536 118q14-5 20 4v14q-8 6-18 2Z" fill="${INK}"/>
    <rect x="210" y="54" width="196" height="190" rx="14" fill="#0B1626"/><path d="M210 206h196v24q0 14-14 14H224q-14 0-14-14Z" fill="#26374F"/><rect x="232" y="194" width="152" height="24" rx="12" fill="#C9302C"/><rect x="232" y="194" width="152" height="9" rx="4.500" fill="#E25A55"/>
    <path d="M24 160h11q5 0 5 5v30q0 5-5 5H24Z" fill="#C9302C"/><path d="M24 202h14v11H24Z" fill="#F0A32E"/>
    <ellipse cx="606" cy="184" rx="14" ry="19" fill="${STEEL}"/><ellipse cx="608" cy="184" rx="10" ry="15" fill="#FFF6B8"/>
    <rect x="580" y="232" width="56" height="17" rx="8.500" fill="${STEEL}"/><rect x="580" y="232" width="56" height="6" rx="3" fill="#fff" opacity=".7"/><rect x="10" y="232" width="44" height="17" rx="8.500" fill="${STEEL}"/>
    <path d="M74 262a54 54 0 0 1 108 0ZM454 262a54 54 0 0 1 108 0Z" fill="#0B1626"/><rect x="186" y="250" width="264" height="10" rx="5" fill="color-mix(in srgb, var(--color-blue) 60%, #000)"/>
  </g>
  ${wheel(128)}${wheel(508)}`;

/** Puerta corrediza: pasa por delante de Canela al cerrar. */
export const doorArt = `
  <path d="M224 50h168q14 0 14 14v166q0 14-14 14H224q-14 0-14-14V64q0-14 14-14Z" fill="${BLUE}"/><path d="M224 50h168q14 0 14 14v84H210V64q0-14 14-14Z" fill="${CREAM}"/>
  <path d="M210 148h196v11H210Z" fill="${BALL}"/><path d="M210 226h196v4q0 14-14 14H224q-14 0-14-14Z" fill="${DEEP}"/>
  <path d="M224 50h168q14 0 14 14v166q0 14-14 14H224q-14 0-14-14V64q0-14 14-14Z" fill="none" stroke="color-mix(in srgb, var(--color-blue) 60%, #000)" stroke-width="3" opacity=".7"/>
  <rect x="230" y="66" width="156" height="68" rx="14" fill="${INK}"/><rect x="235" y="71" width="146" height="58" rx="10" fill="#22395C"/><path d="M252 129 288 71h16l-36 58Z" fill="#fff" opacity=".12"/>
  <rect x="222" y="172" width="8" height="28" rx="4" fill="${STEEL}"/>${paw(262, 194, 1.35, BALL)}<text x="286" y="206" font-size="${Math.min(32, 196 / CLINIC.shortName.length)}" font-weight="800" letter-spacing="-1" fill="#fff">${escapeMarkup(CLINIC.shortName)}</text>`;
export const sillArt = `<rect x="224" y="129" width="168" height="10" rx="5" fill="${STEEL}"/><rect x="224" y="129" width="168" height="4" rx="2" fill="#fff"/>`;

export const tubBackArt = `<ellipse cy="2" rx="118" ry="8" fill="#0B1626" opacity=".2"/><path d="M96-96v-104q0-30-30-30H44" fill="none" stroke="#8FA1B8" stroke-width="8" stroke-linecap="round"/><path d="M22-228h44l-6 14H28Z" fill="#8FA1B8"/><ellipse cy="-98" rx="112" ry="14" fill="#143B7C"/>`;
export const tubFrontArt = `
  <path d="M-84-14l-12 18M84-14l12 18" stroke="#B98A2F" stroke-width="13" stroke-linecap="round"/>
  <path d="M-112-98H112c2 58-26 92-68 92H-44c-42 0-70-34-68-92Z" fill="#fff"/><path d="M-106-60c8 36 30 54 62 54H44c32 0 54-18 62-54-22 22-60 30-106 30s-84-8-106-30Z" fill="#D5E5F8"/>
  <rect x="-122" y="-106" width="244" height="15" rx="7.500" fill="#fff"/><rect x="-122" y="-97" width="244" height="6" rx="3" fill="#CFD9E6"/>
  <g data-s="foam"><g fill="#D5E5F8"><circle cx="-84" cy="-104" r="17"/><circle cx="-34" cy="-104" r="19"/><circle cx="30" cy="-104" r="18"/><circle cx="82" cy="-104" r="16"/></g><g fill="#fff"><circle cx="-98" cy="-112" r="15"/><circle cx="-68" cy="-113" r="16"/><circle cx="-44" cy="-111" r="15"/><circle cx="-8" cy="-109" r="16"/><circle cx="18" cy="-113" r="17"/><circle cx="50" cy="-113" r="16"/><circle cx="78" cy="-113" r="17"/><circle cx="100" cy="-108" r="12"/></g>
  <g transform="translate(78 -136)"><path d="M-22 4c0-14 16-8 22-20 2-12 22-10 20 3-1 6-3 7-3 11 2 10-8 16-20 16s-19-4-19-10Z" fill="var(--color-ball)"/><path d="m20-14 13 4-13 5Z" fill="#F08A2E"/><circle cx="11" cy="-15" r="2.200" fill="${INK}"/></g></g>`;

/** La vacuna, con cara amable y patitas. */
export const vaccineArt = `
  <g data-s="legs" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"><path data-s="leg-a"/><path data-s="leg-b"/></g>
  <g transform="translate(0 -62)">
    <path d="M62 0h54" stroke="#8FA1B8" stroke-width="5" stroke-linecap="round"/><rect x="54" y="-13" width="16" height="26" rx="5" fill="${STEEL}"/>
    <rect x="-66" y="-29" width="124" height="58" rx="13" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M-22-24h66q10 0 10 11v26q0 11-10 11h-66Z" fill="${BALL}"/>
    <path d="M-6-29v12M12-29v12M30-29v12" stroke="${INK}" stroke-width="3.500" stroke-linecap="round"/>
    <rect x="-78" y="-40" width="13" height="80" rx="6.500" fill="${STEEL}" stroke="${INK}" stroke-width="3"/><rect x="-108" y="-7" width="32" height="14" fill="${STEEL}"/><rect x="-120" y="-27" width="14" height="54" rx="7" fill="#F08A2E"/>
    <circle cx="10" cy="-4" r="4.600" fill="${INK}"/><circle cx="36" cy="-4" r="4.600" fill="${INK}"/><path d="M14 8q9 10 18 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><g fill="#F08A8F" opacity=".8"><circle cx="3" cy="7" r="4"/><circle cx="43" cy="7" r="4"/></g>
  </g>`;
export const HEART = "M0 8C-14-2-12-14-5-14c3 0 5 3 5 5 0-2 2-5 5-5 7 0 9 12-5 22Z";
