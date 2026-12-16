import type { UserLook } from "@murphy/lib";

/**
 * Everything a look can be made of. The backend knows the same names, see
 * `UserLook` in crates/core/database/src/models/users/model.rs
 */
export const LOOK = {
  frame: ["blossom", "wings", "crown", "cat", "halo", "flame", "frost", "neon"],
  name: ["solid", "gradient", "shine", "glow", "neon", "toon"],
  font: ["wide", "tech", "script", "comic", "classic", "pixel"],
  effect: ["snow", "embers", "stars", "petals", "rain"],
  border: ["vines", "frost", "gold", "circuit", "flames"],
  plate: ["aurora", "night", "sunset", "waves", "grid"],
} as const;

export type LookPart = keyof typeof LOOK;

/** Pairs of colours that go well together */
export const COLOUR_PAIRS = [
  ["#ff6b5e", "#ffd34d"],
  ["#ff6b9a", "#7c5cff"],
  ["#36e0c8", "#2f8df0"],
  ["#b8ff5e", "#17b26a"],
  ["#e6ccff", "#9450ee"],
  ["#fff3c4", "#f2b52c"],
] as const;

/** Both colours of a look, the second falls back to the first */
export function lookColours(look?: UserLook): [string, string] {
  const [first, second] = look?.colours ?? [];
  return first ? [first, second ?? first] : [...COLOUR_PAIRS[0]];
}

/** Fonts for names are only downloaded once somebody has one */
const FONTS: Record<string, () => Promise<unknown>> = {
  wide: () => import("@fontsource/unbounded/700.css"),
  tech: () => import("@fontsource/audiowide/400.css"),
  script: () => import("@fontsource/pacifico/400.css"),
  comic: () => import("@fontsource/bangers/400.css"),
  classic: () => import("@fontsource/cinzel/700.css"),
  pixel: () => import("@fontsource/pixelify-sans/600.css"),
};
const loaded = new Set<string>();

export function loadNameFont(font: string) {
  if (loaded.has(font)) return;
  loaded.add(font);
  void FONTS[font]?.().catch(() => loaded.delete(font));
}

// ---- frames around a profile: pictures of 120 by 120 that CSS cuts into nine
// parts, so that they fit a profile of any height

const MARGIN = 15;
const RADIUS = 40 - MARGIN;

/** Point on the rounded square, `u` goes once around in eight steps */
function at(u: number, out = 0): [number, number] {
  const step = Math.floor(u) % 8;
  const t = u - Math.floor(u);
  let x: number, y: number;
  if (step % 2 === 0) [x, y] = [40 + 40 * t, MARGIN - out];
  else {
    const angle = (t * Math.PI) / 2;
    x = 80 + Math.sin(angle) * (RADIUS + out);
    y = 40 - Math.cos(angle) * (RADIUS + out);
  }
  for (let turn = 0; turn < Math.floor(step / 2); turn++) [x, y] = [120 - y, x];
  return [x, y];
}

const round = ([x, y]: [number, number]) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** Line all the way around that waves in and out */
function strand(size: number, phase: number, waves = 1) {
  const points: string[] = [];
  for (let i = 0; i <= 160; i++) {
    const u = (i / 160) * 8;
    points.push(
      round(at(u % 8, Math.sin((u * waves + phase) * Math.PI * 2) * size)),
    );
  }
  return `M${points.join("L")}Z`;
}

/** Spikes, leaves or flames around the outside */
function spikes(
  count: number,
  length: (index: number) => number,
  width: number,
  shift = 0,
) {
  return Array.from({ length: count * 8 }, (_, i) => {
    const u = ((i + shift) / count) % 8;
    const half = width / 40 / 2;
    const tip = length(i % count);
    return `M${round(at((u - half + 8) % 8))}Q${round(at(u, tip * 0.4))} ${round(at((u + half * 0.3) % 8, tip))}Q${round(at((u + half * 0.7) % 8, tip * 0.4))} ${round(at((u + half) % 8))}Z`;
  }).join("");
}

const dots = (count: number, size: number, out: number, shift = 0) =>
  Array.from({ length: count * 8 }, (_, i) => {
    const [x, y] = at(((i + shift) / count) % 8, out);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${size}"/>`;
  }).join("");

const line = (d: string, colour: string, width: number, rest = "") =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linejoin="round" ${rest}/>`;

/** The same ornament in all four corners, drawn for the one at the top left */
const corners = (body: string) =>
  [0, 90, 180, 270]
    .map((turn) => `<g transform="rotate(${turn} 60 60)">${body}</g>`)
    .join("");

const gradient = (id: string, stops: string[], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((colour, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${colour}"/>`).join("")}</linearGradient>`;

const flower = (x: number, y: number, size: number, fill: string) =>
  `<g transform="translate(${x} ${y}) scale(${size})">${[0, 72, 144, 216, 288].map((turn) => `<path transform="rotate(${turn})" d="M0 0C-1.9-1-1.7-3.5 0-3.2 1.7-3.5 1.9-1 0 0z" fill="${fill}" stroke="#6b2342" stroke-width=".15"/>`).join("")}<circle r=".9" fill="#ffd34d" stroke="#b8741a" stroke-width=".2"/></g>`;

const leaf = (x: number, y: number, turn: number, size: number) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})"><path d="M0 0C-1.8-1.3-1.5-3.7 0-5 1.5-3.7 1.8-1.3 0 0z" fill="url(#l)" stroke="#14301d" stroke-width=".2"/><path d="M0-.4V-4.2" stroke="#d8ffd0" stroke-opacity=".5" stroke-width=".2"/></g>`;

const crystal = (x: number, y: number, turn: number, h: number, w: number) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="M${-w} 0L${-w * 0.8} ${-h * 0.7} 0 ${-h} ${w * 0.8} ${-h * 0.65} ${w} 0z" fill="url(#i)" stroke="#eafaff" stroke-width=".35" stroke-linejoin="round"/><path d="M${-w * 0.8} ${-h * 0.7}L0 ${-h * 0.5}V0M0 ${-h * 0.5}V${-h}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".3"/></g>`;

const glint = (x: number, y: number, size: number) =>
  `<path d="M${x} ${y - size}Q${x} ${y} ${x + size} ${y}Q${x} ${y} ${x} ${y + size}Q${x} ${y} ${x - size} ${y}Q${x} ${y} ${x} ${y - size}z" fill="#fff"/>`;

/** Two pictures each, the second one fades in and out on top of the first */
const BORDERS: Record<string, () => [string, string]> = {
  vines: () => [
    `<defs>${gradient("l", ["#a6e39a", "#2f8a4e"])}${gradient("p", ["#ffe3ee", "#ff86b0"])}${gradient("w", ["#fff", "#ffc3d8"])}</defs><path d="${spikes(4, (i) => [8, 5, 9, 6][i], 5, 0.4)}" fill="#3f8a59" stroke="#14301d" stroke-width=".4"/>${line(strand(3.4, 0), "#14241b", 6)}${line(strand(3.4, 0), "#4a7d5c", 3.6)}${line(strand(3.1, 0.02), "#8fc79c", 0.8)}${line(strand(3.4, 0.5), "#14241b", 5)}${line(strand(3.4, 0.5), "#6b9c78", 2.6)}${line(strand(3.1, 0.52), "#b9e3bd", 0.6)}${corners(`${leaf(20, 24, -110, 2.1)}${leaf(24, 20, 20, 2.1)}${leaf(19, 19, -45, 2.6)}${leaf(16, 33, -150, 1.7)}${leaf(33, 16, 60, 1.7)}${flower(30, 15, 1.5, "url(#w)")}${flower(15, 30, 1.5, "url(#w)")}${flower(21, 21, 2.7, "url(#p)")}`)}`,
    `<g fill="#e6ffb0">${dots(2, 1.5, 5, 0.5)}</g>${corners(`${glint(13, 13, 5)}${glint(34, 9, 3)}`)}`,
  ],
  frost: () => [
    `<defs>${gradient("i", ["#ffffff", "#a9e4ff", "#3f9fe0"])}</defs><path d="${spikes(5, (i) => [10, 5, 13, 6, 8][i], 6)}" fill="#a9e0fb" stroke="#fff" stroke-width=".6"/><path d="${spikes(4, (i) => [-6, -4, -8, -4][i], 6, 0.5)}" fill="#7cc6f0" stroke="#dff6ff" stroke-width=".4"/>${line(strand(0.6, 0, 2), "#3f9fe0", 5.5)}${line(strand(0.6, 0, 2), "#eafaff", 3.4)}${corners(`${crystal(30, 18, 12, 15, 3)}${crystal(18, 30, -102, 15, 3)}${crystal(25, 20, -16, 18, 3.4)}${crystal(20, 25, -74, 18, 3.4)}${crystal(22, 22, -45, 23, 4.2)}`)}`,
    `<g fill="#fff">${dots(3, 1.2, 8, 0.3)}</g>${corners(`${glint(12, 12, 6)}${glint(28, 8, 3.5)}${glint(8, 28, 3.5)}`)}`,
  ],
  gold: () => [
    `<defs>${gradient("g", ["#fff3b0", "#f2b52c", "#a8640d"], 1, 1)}${gradient("r", ["#ff9a8f", "#d9443a", "#7a1d15"])}</defs>${line(strand(0, 0), "#5c3607", 9)}${line(strand(0, 0), "#d99a22", 6.6)}${line(strand(0, 0), "#fff0a8", 1.2)}${line(strand(2.3, 0, 2), "#7a4c0c", 1.2)}${line(strand(2.3, 0.5, 2), "#ffe27a", 0.7)}${corners(`<g fill="none" stroke="#5c3607" stroke-width="5" stroke-linecap="round"><path d="M38 12C28 4 18 8 20 15S30 22 30 16M12 38C4 28 8 18 15 20S22 30 16 30"/></g><g fill="none" stroke="url(#g)" stroke-width="3" stroke-linecap="round"><path d="M38 12C28 4 18 8 20 15S30 22 30 16M12 38C4 28 8 18 15 20S22 30 16 30"/></g><path d="M19 7L31 19 19 31 7 19z" fill="url(#g)" stroke="#5c3607" stroke-width="1.2" stroke-linejoin="round"/><path d="M19 11.5L26.5 19 19 26.5 11.5 19z" fill="url(#r)" stroke="#5c1410" stroke-width=".8"/><path d="M19 11.5L14.500 19H19z" fill="#fff" fill-opacity=".45"/>`)}`,
    `<g fill="#fff">${dots(1, 1.7, 0, 0.5)}</g>${corners(glint(15, 14, 7))}`,
  ],
  circuit: () => [
    `<defs>${gradient("c", ["#1c5a68", "#0c2a33"])}</defs>${line(strand(0, 0), "#07191f", 10)}${line(strand(0, 0), "#0f4350", 8)}${line(strand(2.6, 0.25, 1), "#1c7f8f", 1)}${line(strand(0, 0), "#36e0c8", 1.1)}<g fill="#07191f" stroke="#36e0c8" stroke-width="1.2">${dots(2, 2.2, 3.6, 0.5)}</g>${corners(`<path d="M22 4V36M16 4V36M28 4V36M4 16H36M4 22H36M4 28H36" stroke="#36e0c8" stroke-width="1.3"/><rect x="9" y="9" width="26" height="26" rx="4" fill="url(#c)" stroke="#7dfff0" stroke-width="1"/><rect x="14.5" y="14.5" width="15" height="15" rx="2" fill="#07191f" stroke="#1c7f8f" stroke-width=".8"/>`)}`,
    `${line(strand(0, 0), "#b8fff6", 1.6, 'stroke-dasharray="6 14"')}<g fill="#b8fff6">${dots(2, 1.3, 3.6, 0.5)}</g>${corners(`<path d="M22 17L27 22 22 27 17 22z" fill="#b8fff6"/><path d="M22 19.5V24.5M19.5 22H24.5" stroke="#07191f" stroke-width="1.2"/>`)}`,
  ],
  flames: () => [
    `<defs>${gradient("f", ["#ffd34d", "#ff7a2e", "#c81e1e"])}</defs><path d="${spikes(4, (i) => [13, 8, 15, 9][i], 14)}" fill="#b3191c"/><path d="${spikes(5, (i) => [9, 12, 7, 11, 8][i], 10, 0.3)}" fill="#f0562c"/><path d="${spikes(4, (i) => [7, 4, 8, 5][i], 8)}" fill="#ffb52e"/>${line(strand(0, 0), "#4a0d0c", 5)}${line(strand(0, 0), "#ff7a2e", 1.4)}${corners(`<g transform="translate(23 23) rotate(-45)"><path d="M-11 3C-15-6-6-10-8-19-1-16 1-11 1-7 4-9 5-13 4-16 12-10 14-1 10 4z" fill="url(#f)" stroke="#6d0f16" stroke-width=".8"/><path d="M-6 3C-8-3-3-5-4-10 0-8 1-5 1-3 3-4 3-6 3-8 7-4 8 0 5 4z" fill="#ffe27a"/></g>`)}`,
    `<path d="${spikes(4, (i) => [9, 15, 8, 13][i], 12, 0.5)}" fill="#ff8a36"/><path d="${spikes(4, (i) => [5, 9, 5, 8][i], 8, 0.5)}" fill="#ffe27a"/>`,
  ],
};

const cache = new Map<string, [string, string]>();

/** CSS images of a frame around a profile */
export function borderImages(
  border?: string | null,
): [string, string] | undefined {
  if (!border || !BORDERS[border]) return;
  if (!cache.has(border))
    cache.set(
      border,
      BORDERS[border]().map(
        (body) =>
          `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">${body}</svg>`)}")`,
      ) as [string, string],
    );
  return cache.get(border);
}
