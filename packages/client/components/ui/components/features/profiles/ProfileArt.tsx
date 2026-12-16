import { For, Show } from "solid-js";

import { borderImages } from "@murphy/common/lib/look";
import type { UserLook } from "@murphy/lib";

/** The same spread each time, so nothing jumps when a profile is drawn again */
const PARTICLES = Array.from({ length: 24 }, (_, i) => {
  const random = (seed: number) => {
    const value = Math.sin((i + 1) * seed) * 43758.5453;
    return value - Math.floor(value);
  };
  return {
    "--x": `${(random(12.9898) * 100).toFixed(1)}%`,
    "--y": `${(random(78.233) * 100).toFixed(1)}%`,
    "--size": (0.5 + random(37.719)).toFixed(2),
    "--sway": `${Math.round(random(93.989) * 60 - 30)}px`,
    "--time": `${(5 + random(4.581) * 6).toFixed(1)}s`,
    "--wait": `${(random(61.07) * -11).toFixed(1)}s`,
  };
});

/**
 * Animation on a profile and the frame around it, part of Murphy Premium. Goes
 * last into an element with `position: relative`.
 */
export function ProfileArt(props: { look?: UserLook; small?: boolean }) {
  return (
    <>
      <Show when={props.look?.effect}>
        <div
          aria-hidden="true"
          class={`profile-effect profile-effect-${props.look!.effect}`}
        >
          <For each={props.small ? PARTICLES.slice(0, 10) : PARTICLES}>
            {(style) => <i style={style} />}
          </For>
        </div>
      </Show>
      <Show when={borderImages(props.look?.border)}>
        {(images) => (
          <For each={images()}>
            {(image, index) => (
              <div
                aria-hidden="true"
                class="profile-border"
                data-small={props.small || undefined}
                data-glow={index() || undefined}
                style={{ "border-image-source": image }}
              />
            )}
          </For>
        )}
      </Show>
    </>
  );
}
