import type { Colours, Decoration } from "./kit";

/** Each picture is only downloaded once somebody on the screen has it */
const PICTURES = import.meta.glob<{ draw: Decoration }>([
  "./*.ts",
  "!./index.ts",
  "!./kit.ts",
]);

/** Pictures that were replaced, for people who still have them */
const REPLACED: Record<string, string> = { halo: "crown", neon: "headphones" };

/** Name that a picture has today */
export const frameName = (name: string) => REPLACED[name] ?? name;

const ready = new Map<string, Decoration>();
const loading = new Map<string, Promise<Decoration | undefined>>();

/** Get the function that draws a decoration, at once if it's already here */
export function decoration(
  name: string,
): Decoration | undefined | Promise<Decoration | undefined> {
  name = frameName(name);
  if (ready.has(name)) return ready.get(name);
  if (!loading.has(name))
    loading.set(
      name,
      Promise.resolve(PICTURES[`./${name}.ts`]?.())
        .then((file) => {
          if (file) ready.set(name, file.draw);
          return file?.draw;
        })
        .catch(() => {
          loading.delete(name);
          return undefined;
        }),
    );
  return loading.get(name)!;
}

/** How far a picture may reach over the edge of the avatar */
export const MARGIN = 16;

const still = new Map<string, string>();

/**
 * The same picture as an image that doesn't move. A hundred messages from one
 * person share it, so the browser only has to draw it once.
 */
export function stillImage(
  draw: Decoration,
  name: string,
  radius: number,
  colours: Colours,
) {
  const key = `${name} ${radius} ${colours}`;
  let image = still.get(key);
  if (!image) {
    const size = 32 + MARGIN * 2;
    image = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${size * 4}" height="${size * 4}" viewBox="${-MARGIN} ${-MARGIN} ${size} ${size}">${draw("d", radius, colours)}</svg>`)}`;
    if (still.size > 60) still.delete(still.keys().next().value!);
    still.set(key, image);
  }
  return image;
}
