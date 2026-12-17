import { n } from "../decorations/kit";

/**
 * A set of art for profiles. Every set draws the same three things, a profile
 * effect, a frame and a nameplate, out of its own few small pictures.
 *
 * Small pictures are about 10 units wide, stand around 0, 0 and may use the
 * gradients from `defs`. All of it ends up in images, where ids can't clash.
 */
export type Theme = {
  defs: string;
  /** What people remember: a pumpkin, a planet, a snowman */
  hero: string;
  /** Stands next to the hero and in the other corners */
  side: string;
  /** Small pictures that fly around and fill gaps */
  bits: string[];
  /** How they fly */
  move: "fall" | "spin" | "rise" | "float" | "twinkle" | "swim" | "streak";
  /** Background of the nameplate, from left to right */
  sky: [string, string, string];
  /** Picture behind everything on the nameplate, 200 by 44 */
  scene: string;
  /** Band around the profile: edge, body and shine */
  band: [string, string, string];
  /** How the band looks */
  style:
    | "vine"
    | "rope"
    | "ice"
    | "metal"
    | "wire"
    | "cloud"
    | "flame"
    | "candy"
    | "bone";
};

/** Same gradient helper for all, from top to bottom */
export const shade = (id: string, ...stops: string[]) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map((colour, i) => `<stop offset="${n(i / (stops.length - 1))}" stop-color="${colour}"/>`).join("")}</linearGradient>`;

export const glow = (id: string, colour: string, strength = 0.8) =>
  `<radialGradient id="${id}"><stop stop-color="${colour}" stop-opacity="${strength}"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`;

export const ball = (id: string, light: string, mid: string, dark: string) =>
  `<radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop stop-color="${light}"/><stop offset=".5" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`;

/** The same part a few times around the middle */
export const around = (count: number, part: string, start = 0) =>
  Array.from(
    { length: count },
    (_, i) =>
      `<g transform="rotate(${n(start + (i * 360) / count)})">${part}</g>`,
  ).join("");

export const at = (
  x: number,
  y: number,
  size: number,
  part: string,
  turn = 0,
) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)}) scale(${n(size)})">${part}</g>`;

/** Part that moves inside of its picture */
export const live = (kind: string, part: string, seconds: number, late = 0) =>
  `<g class="${kind}" style="animation-duration:${n(seconds)}s;animation-delay:${n(-late)}s">${part}</g>`;

export const star = (size: number, fill = "#fff6cf") =>
  `<path d="M0 ${-size}Q0 0 ${size} 0 0 0 0 ${size} 0 0 ${-size} 0 0 0 0 ${-size}z" fill="${fill}"/>`;

/** Hills, waves or snow along the bottom of a scene */
export const hills = (
  fill: string,
  top: number,
  height: number,
  step: number,
  shift = 0,
) => {
  let d = `M-4 48V${top}`;
  for (let x = -4; x < 208; x += step)
    d += `q${n(step / 2)} ${n((Math.round(x / step + shift) % 2 ? 1 : -1) * height)} ${step} 0`;
  return `<path d="${d}V48z" fill="${fill}"/>`;
};
