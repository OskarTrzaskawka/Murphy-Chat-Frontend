/**
 * Badges that people earn by using the chat and that grow with them.
 *
 * The steps are the same as in `User::awards` in Murphy-Chat-Backend
 * (crates/core/database/src/models/users/model.rs), which decides who has what.
 */
export const AWARDS = {
  /** Place among everyone who signed up, the first level is the most common */
  pioneer: [10_000, 1_000, 100],
  /** Days with Premium without a break */
  premium: [0, 90, 180, 365, 730, 1_095],
  /** Days since signing up */
  age: [30, 182, 365, 730, 1_095, 1_460, 1_825, 2_555, 3_650],
  /** Messages sent */
  messages: [100, 1_000, 5_000, 10_000, 50_000, 100_000],
  /** Hours in voice channels */
  voice: [1, 10, 50, 100, 500, 1_000],
  /** Hours of screen sharing */
  stream: [1, 10, 50, 100, 500],
  /** New people who came with an invite */
  invited: [1, 5, 10, 25, 50, 100],
  /** Members of the biggest own server */
  community: [10, 50, 100, 500, 1_000, 10_000],
} as const;

export type AwardId = keyof typeof AWARDS;

export const isAward = (id: string): id is AwardId => id in AWARDS;

/** Light, middle and dark colour of each stage, the last one has every colour */
const METALS = [
  ["#f0b48a", "#b86f3f", "#5c2f17"],
  ["#f4f7fb", "#a9b4c4", "#4b5666"],
  ["#fff0a8", "#f2b52c", "#7d4a06"],
  ["#b8ffd9", "#25b877", "#07492e"],
  ["#bfe6ff", "#2f8df0", "#0b3170"],
  ["#e6ccff", "#9450ee", "#38127a"],
  ["#ffc4bd", "#f0433f", "#6d0f16"],
  ["#f2ffff", "#7fdcf0", "#1d6480"],
  ["#fff3c4", "#ff6b9a", "#4a2bd0"],
] as const;

const INK = "#170b0c";

/** Corners of a regular shape around the middle */
const points = (count: number, outer: number, inner = outer) =>
  Array.from({ length: inner === outer ? count : count * 2 }, (_, i) => {
    const angle =
      (i / (inner === outer ? count : count * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 && inner !== outer ? inner : outer;
    return `${(32 + Math.cos(angle) * r).toFixed(1)},${(32 + Math.sin(angle) * r).toFixed(1)}`;
  }).join(" ");

/** The body gets more detailed from stage to stage */
function body(stage: number, fill: string, rim: string) {
  const stroke = `stroke="${rim}" stroke-width="2.5" stroke-linejoin="round"`;
  if (stage <= 1)
    return `<circle cx="32" cy="32" r="25" fill="${fill}" ${stroke}/>`;
  if (stage <= 3)
    return `<rect x="8" y="8" width="48" height="48" rx="16" fill="${fill}" ${stroke}/>`;
  if (stage <= 5)
    return `<polygon points="${points(6, 28)}" fill="${fill}" stroke="${fill}" stroke-width="6" stroke-linejoin="round"/><polygon points="${points(6, 27)}" fill="none" ${stroke}/>`;
  if (stage <= 7)
    return `<polygon points="${points(8, 31, 25.5)}" fill="${rim}" stroke="${rim}" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="32" r="23.5" fill="${fill}"/>`;
  return `<polygon points="${points(12, 31.5, 25)}" fill="${fill}" stroke="#fff" stroke-opacity=".8" stroke-width="1" stroke-linejoin="round"/><circle cx="32" cy="32" r="22" fill="${INK}" fill-opacity=".22" stroke="#fff" stroke-opacity=".9" stroke-width="1.6"/>`;
}

const line = `fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"`;

/** Pictures, drawn in a 64 by 64 square */
const PICTURES: Record<AwardId, (level: number) => string> = {
  pioneer: () =>
    `<path d="M24 47V18" ${line}/><path d="M25 19c6-4 10 3 18-1v14c-8 4-12-3-18 1z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
  premium: () =>
    `<path d="M22 22h20l7 9-17 17-17-17z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M16 31h32M27 22l-3 9 8 16 8-16-3-9" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.8" stroke-linejoin="round"/>`,
  age: (level) =>
    level <= 3
      ? `<path d="M32 46V${level === 1 ? 34 : 27}" ${line}/><path d="M32 36c-1-8-6-10-12-10 0 7 4 11 12 10z" fill="${INK}"/>${level > 1 ? `<path d="M32 31c1-8 6-11 13-11 0 8-5 12-13 11z" fill="${INK}"/>` : ""}${level > 2 ? `<circle cx="32" cy="21" r="4" fill="${INK}"/>` : ""}`
      : level <= 6
        ? `<path d="M32 48V34" ${line}/><circle cx="32" cy="${level === 4 ? 27 : 26}" r="${8 + level - 4}" fill="${INK}"/>${level > 4 ? `<circle cx="23" cy="32" r="6.5" fill="${INK}"/><circle cx="41" cy="32" r="6.5" fill="${INK}"/>` : ""}${level > 5 ? `<path d="M24 48h16" ${line}/>` : ""}`
        : `<path d="M32 49V30M32 40l-7-6M32 37l7-6" ${line}/><path d="M32 13l12 14H20z" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M32 22l14 15H18z" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${level > 7 ? `<path d="M24 49h16" ${line}/>` : ""}${level > 8 ? `<circle cx="32" cy="27" r="3.4" fill="#ffe89a"/>` : ""}`,
  messages: () =>
    `<path d="M22 19h20a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H31l-8 7v-7h-1a6 6 0 0 1-6-6V25a6 6 0 0 1 6-6z" fill="${INK}"/><path d="M24 27h16M24 33h10" stroke="#fff" stroke-opacity=".8" stroke-width="2.6" stroke-linecap="round"/>`,
  voice: () =>
    `<rect x="26" y="15" width="12" height="21" rx="6" fill="${INK}"/><path d="M19.500 30a12.500 12.500 0 0 0 25 0M32 43v6M26 49h12" ${line}/>`,
  stream: () =>
    `<rect x="15" y="18" width="34" height="23" rx="5" fill="${INK}"/><path d="M29 24.500v10l8-5z" fill="#fff" fill-opacity=".9"/><path d="M25 48h14M32 42v5" ${line}/>`,
  invited: () =>
    `<circle cx="27" cy="25" r="6.500" fill="${INK}"/><path d="M15.500 45c0-8 5-11.500 11.500-11.500S38.500 37 38.500 45z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M44 22v12M38 28h12" ${line}/>`,
  community: () =>
    `<path d="M16 46V27l5-4 5 4v-6l6-5 6 5v6l5-4 5 4v19z" fill="${INK}" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/><path d="M28 46v-7a4 4 0 0 1 8 0v7z" fill="#fff" fill-opacity=".85"/>`,
};

/**
 * Draw a badge. It holds no text from users, so it is safe as HTML.
 */
export function awardSvg(id: AwardId, level: number): string {
  const steps = AWARDS[id].length;
  const at = Math.min(Math.max(level, 1), steps);
  // every badge ends in the last stage, however many levels it has
  const stage = Math.round(((at - 1) / (steps - 1)) * (METALS.length - 1));
  const [light, middle, dark] = METALS[stage];
  const gradient = `award-${stage}`;
  const last = stage === METALS.length - 1;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="${gradient}" x1="0" y1="0" x2="${last ? 1 : 0.35}" y2="1"><stop stop-color="${light}"/><stop offset=".5" stop-color="${middle}"/><stop offset="1" stop-color="${last ? dark : middle}"/></linearGradient></defs>${body(stage, `url(#${gradient})`, dark)}${last ? `<g transform="translate(32 32) scale(.86) translate(-32 -32)"><circle cx="32" cy="32" r="22.500" fill="#fff" fill-opacity=".88"/>${PICTURES[id](at)}</g>` : `<g transform="translate(32 32) scale(.84) translate(-32 -32)">${PICTURES[id](at)}</g>`}<path d="M18 17c4-5 9-7 14-7" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.200" stroke-linecap="round"/></svg>`;
}
