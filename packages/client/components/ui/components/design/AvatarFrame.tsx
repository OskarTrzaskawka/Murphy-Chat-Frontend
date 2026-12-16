import { createUniqueId } from "solid-js";

import { decoration } from "@murphy/common/lib/decorations";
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

  return (
    <g
      class="avatar-frame"
      data-live={props.live || undefined}
      // eslint-disable-next-line solid/no-innerhtml
      innerHTML={decoration(
        props.look.frame!,
        `decoration-${id}-`,
        props.radius,
        lookColours(props.look),
      )}
    />
  );
}
