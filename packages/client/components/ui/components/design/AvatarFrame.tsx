import { createResource, createUniqueId, Show } from "solid-js";

import { decoration, MARGIN, stillImage } from "@murphy/common/lib/decorations";
import { lookColours } from "@murphy/common/lib/look";
import type { UserLook } from "@murphy/lib";

/**
 * Decoration around an avatar, part of Murphy Premium. Goes into the avatar's
 * SVG, which is 32 units wide. It only moves where `live` is set, since a chat
 * with a hundred moving ones would keep the graphics card busy.
 */
export function AvatarFrame(props: {
  look: UserLook;
  radius: number;
  live?: boolean;
}) {
  const id = createUniqueId();
  const [draw] = createResource(
    () => props.look.frame,
    async (name) => ({
      draw: await decoration(name),
    }),
  );
  const colours = () => lookColours(props.look);

  return (
    // `latest` doesn't suspend, the avatar is shown without its frame first
    <Show when={draw.latest?.draw}>
      {(draw) => (
        <Show
          when={props.live}
          fallback={
            <image
              class="avatar-frame"
              x={-MARGIN}
              y={-MARGIN}
              width={32 + MARGIN * 2}
              height={32 + MARGIN * 2}
              href={stillImage(
                draw(),
                props.look.frame!,
                props.radius,
                colours(),
              )}
            />
          }
        >
          <g
            class="avatar-frame"
            // eslint-disable-next-line solid/no-innerhtml
            innerHTML={draw()(`decoration-${id}-`, props.radius, colours())}
          />
        </Show>
      )}
    </Show>
  );
}
