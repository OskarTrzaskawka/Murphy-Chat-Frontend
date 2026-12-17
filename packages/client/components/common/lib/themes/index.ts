import type { Theme } from "./kit";

/**
 * Sets of art for profiles. The backend knows the same names, see `UserLook` in
 * crates/core/database/src/models/users/model/look.rs
 */
export const THEMES = [
  "christmas",
  "winter",
  "halloween",
  "valentine",
  "easter",
  "blossom",
  "maple",
  "meadow",
  "jungle",
  "ocean",
  "storm",
  "flame",
  "space",
  "royal",
  "dragon",
  "cat",
  "candy",
  "neon",
  "music",
  "heaven",
] as const;

export type ThemeName = (typeof THEMES)[number];

/** Art that was replaced, for people who still have it */
const REPLACED: Record<string, ThemeName> = {
  snow: "winter",
  embers: "flame",
  stars: "space",
  petals: "blossom",
  rain: "storm",
  vines: "blossom",
  frost: "winter",
  gold: "royal",
  circuit: "neon",
  flames: "flame",
  aurora: "winter",
  night: "space",
  sunset: "maple",
  waves: "ocean",
  grid: "neon",
};

/** Name that a set has today */
export const themeName = (name: string) => REPLACED[name] ?? name;

/** Only downloaded once somebody on the screen has one of them */
const LOAD = {
  seasons: () => import("./seasons"),
  nature: () => import("./nature"),
  fun: () => import("./fun"),
};

async function load(name: ThemeName): Promise<Theme> {
  switch (name) {
    case "christmas":
    case "winter":
    case "halloween":
    case "valentine":
    case "easter":
    case "blossom":
      return (await LOAD.seasons())[name];
    case "maple":
      return (await LOAD.seasons()).autumn;
    case "meadow":
    case "jungle":
    case "ocean":
    case "storm":
    case "space":
      return (await LOAD.nature())[name];
    case "flame":
      return (await LOAD.nature()).fire;
    case "dragon":
      return (await LOAD.fun()).dragons;
    case "cat":
      return (await LOAD.fun()).cats;
    default:
      return (await LOAD.fun())[name];
  }
}

export type ThemeArt = {
  /** Image for the nameplate, the second one moves */
  plate: [string, string];
  /** Band around a profile, for `border-image` */
  band: string;
  /** Pictures for the corners, clockwise from the top left */
  corners: string[];
  /** Pictures that fly over a profile */
  bits: string[];
  move: Theme["move"];
};

/** Moves inside of the images, where the styles of the page don't reach */
const MOVES = `<style>@media (prefers-reduced-motion:no-preference){[class]{animation:4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%}.flap{animation-name:flap;transform-origin:100% 60%}.flap2{animation-name:flap2;transform-origin:0 70%}.wag{animation-name:wag;transform-origin:0 50%}.bob{animation-name:bob}.beat{animation-name:beat}.glow{animation-name:glow}.flash{animation-name:flash}.lick{animation-name:lick;transform-origin:50% 100%}.turn{animation-name:turn;animation-timing-function:linear}.blink{animation-name:blink}.drift{animation-name:drift}.bar{animation-name:bar;transform-origin:50% 100%}}@keyframes flap{50%{transform:scaleX(.35)}}@keyframes flap2{50%{transform:rotate(14deg) scaleY(.8)}}@keyframes wag{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}@keyframes bob{50%{transform:translateY(-2px) rotate(3deg)}}@keyframes beat{0%,40%,100%{transform:scale(1)}15%{transform:scale(1.16)}30%{transform:scale(1.05)}}@keyframes glow{50%{opacity:.45}}@keyframes flash{0%,8%,100%{opacity:1}4%{opacity:.2}14%,92%{opacity:.08}96%{opacity:.8}}@keyframes lick{25%{transform:scale(.94,1.12) skewX(3deg)}60%{transform:scale(1.06,.9) skewX(-4deg)}}@keyframes turn{to{transform:rotate(360deg)}}@keyframes blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}@keyframes drift{50%{transform:translate(-6px,-1.500px)}}@keyframes bar{50%{transform:scaleY(.35)}}</style>`;

const image = (box: string, width: number, height: number, body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${box}">${body}</svg>`)}")`;

const put = (x: number, y: number, size: number, turn: number, part: string) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${part}</g>`;

async function build(name: ThemeName): Promise<ThemeArt> {
  const [theme, { band }] = await Promise.all([load(name), import("./band")]);
  const defs = `<defs>${theme.defs}</defs>`;
  const bit = (i: number) => theme.bits[i % theme.bits.length];
  const bob = (part: string, seconds: number) =>
    `<g class="bob" style="animation-duration:${seconds}s">${part}</g>`;

  const plate = `${defs.replace("</defs>", `<linearGradient id="sky-bg"><stop stop-color="${theme.sky[0]}"/><stop offset=".55" stop-color="${theme.sky[1]}"/><stop offset="1" stop-color="${theme.sky[2]}"/></linearGradient></defs>`)}<path d="M0 0H200V44H0z" fill="url(#sky-bg)"/>${theme.scene}`;

  // two large corners face each other, the other two stay out of the way
  const large = (flip: number) =>
    `<g transform="scale(${flip})">${put(-9.5, 4.5, 0.75, -30, bit(0))}${put(4.5, -9.5, 0.75, 40, bit(1))}${put(-4, 9.5, 0.55, 15, bit(2))}${put(9.5, -4.5, 0.55, 70, bit(3))}</g>${put(flip * -3.5, flip * -3, 1.35, 0, bob(theme.hero, 4))}`;
  const small = (x: number, y: number) =>
    `${put(x * 5, y * -5.5, 0.62, 20, bit(2))}${put(x * -5.5, y * 5, 0.62, -25, bit(0))}${put(x * 2.5, y * 2.5, 1.15, 0, bob(theme.side, 5))}`;
  const corner = (body: string) =>
    image("-16 -16 32 32", 128, 128, `${MOVES}${defs}${body}`);

  return {
    plate: [
      image("0 0 200 44", 400, 88, plate),
      image("0 0 200 44", 400, 88, MOVES + plate),
    ],
    band: image("0 0 120 120", 120, 120, band(theme)),
    corners: [
      corner(large(1)),
      corner(small(1, -1)),
      corner(large(-1)),
      corner(small(-1, 1)),
    ],
    bits: theme.bits.map((part) =>
      image("-6.500 -6.500 13 13", 52, 52, `${MOVES}${defs}${part}`),
    ),
    move: theme.move,
  };
}

const art = new Map<string, Promise<ThemeArt | undefined>>();

/** Everything that a set consists of, as images for CSS */
export function themeArt(name: string): Promise<ThemeArt | undefined> {
  const known = themeName(name);
  if (!(THEMES as readonly string[]).includes(known))
    return Promise.resolve(undefined);
  if (!art.has(known))
    art.set(
      known,
      build(known as ThemeName).catch(() => {
        art.delete(known);
        return undefined;
      }),
    );
  return art.get(known)!;
}
