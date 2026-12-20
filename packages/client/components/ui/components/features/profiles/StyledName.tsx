import { JSX, Show, createEffect } from "solid-js";

import { loadNameFont, lookColours } from "@murphy/common/lib/look";
import type { UserLook } from "@murphy/lib";

/**
 * Name with the font and effect somebody chose, part of Murphy Premium
 */
export function StyledName(props: {
  look?: UserLook;
  /** Let the effect move */
  live?: boolean;
  children: JSX.Element;
}) {
  createEffect(() => {
    if (props.look?.font) loadNameFont(props.look.font);
  });

  return (
    <Show when={props.look?.name || props.look?.font} fallback={props.children}>
      <span
        class={[
          props.look!.name && `name-${props.look!.name}`,
          props.look!.font && `font-${props.look!.font}`,
        ]
          .filter(Boolean)
          .join(" ")}
        data-live={props.live || undefined}
        style={{
          "--name-1": lookColours(props.look)[0],
          "--name-2": lookColours(props.look)[1],
          // slanted letters and outlines go over the end of the text
          "padding-inline-end": "0.15em",
        }}
      >
        {props.children}
      </span>
    </Show>
  );
}
