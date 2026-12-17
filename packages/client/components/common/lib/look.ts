import type { UserLook } from "@murphy/lib";

import { THEMES } from "./themes";

/**
 * Everything a look can be made of. The backend knows the same names, see
 * `UserLook` in crates/core/database/src/models/users/model/look.rs
 */
export const LOOK = {
  frame: [
    "santa",
    "globe",
    "frost",
    "dragon",
    "aquarium",
    "octopus",
    "meadow",
    "maple",
    "blossom",
    "storm",
    "flame",
    "planets",
    "headphones",
    "wings",
    "crown",
    "cat",
    "witch",
    "candy",
    "jungle",
    "hearts",
  ],
  name: ["solid", "gradient", "shine", "glow", "neon", "toon"],
  font: ["wide", "tech", "script", "comic", "classic", "pixel"],
  effect: THEMES,
  border: THEMES,
  plate: THEMES,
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
