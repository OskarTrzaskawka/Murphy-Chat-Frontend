import { createResource, For, Show } from "solid-js";

import { themeArt } from "@murphy/common/lib/themes";
import type { UserLook } from "@murphy/lib";

/** The same spread each time, so nothing jumps when a profile is drawn again */
const PARTICLES = Array.from({ length: 22 }, (_, i) => {
  const random = (seed: number) => {
    const value = Math.sin((i + 1) * seed) * 43758.5453;
    return value - Math.floor(value);
  };
  return {
    "--x": `${(random(12.9898) * 96).toFixed(1)}%`,
    "--y": `${(random(78.233) * 92).toFixed(1)}%`,
    "--size": (0.55 + random(37.719) * 0.75).toFixed(2),
    "--sway": `${Math.round(random(93.989) * 70 - 35)}px`,
    "--time": `${(6 + random(4.581) * 7).toFixed(1)}s`,
    "--wait": `${(random(61.07) * -13).toFixed(1)}s`,
  };
});

/** Art of a set, nothing until it has been downloaded */
const createArt = (name: () => string | null | undefined) => {
  const [art] = createResource(
    () => name() || undefined,
    async (name) => ({ name, art: await themeArt(name) }),
  );
  return () => (art.latest?.name === name() ? art.latest?.art : undefined);
};

/**
 * Animation on a profile and the frame around it, part of Murphy Premium. Goes
 * last into an element with `position: relative`.
 */
export function ProfileArt(props: { look?: UserLook; small?: boolean }) {
  const effect = createArt(() => props.look?.effect);
  const border = createArt(() => props.look?.border);

  return (
    <>
      <Show when={effect()}>
        {(art) => (
          <div
            aria-hidden="true"
            class={`profile-effect profile-effect-${art().move}`}
            data-small={props.small || undefined}
          >
            <For each={props.small ? PARTICLES.slice(0, 9) : PARTICLES}>
              {(style, index) => (
                <i
                  style={{
                    ...style,
                    "background-image": art().bits[index() % art().bits.length],
                  }}
                />
              )}
            </For>
          </div>
        )}
      </Show>
      <Show when={border()}>
        {(art) => (
          <div
            aria-hidden="true"
            class="profile-border"
            data-small={props.small || undefined}
            style={{ "border-image-source": art().band }}
          >
            <For each={art().corners}>
              {(image) => <i style={{ "background-image": image }} />}
            </For>
          </div>
        )}
      </Show>
    </>
  );
}

/**
 * Nameplate behind somebody in a list, part of Murphy Premium. It moves while
 * the pointer is on it, or all the time where `live` is set.
 * @returns Properties for the element that gets the nameplate
 */
export function createNameplate(
  name: () => string | null | undefined,
  live?: boolean,
) {
  const art = createArt(name);
  return {
    get class() {
      return art() ? "name-plate" : undefined;
    },
    get style() {
      const images = art()?.plate;
      return images
        ? { "--plate": images[live ? 1 : 0], "--plate-live": images[1] }
        : undefined;
    },
  };
}
