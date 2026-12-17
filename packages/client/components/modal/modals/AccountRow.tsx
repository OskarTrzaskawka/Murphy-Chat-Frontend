import { type JSX, Show } from "solid-js";

import { styled } from "styled-system/jsx";

import { useUser } from "@murphy/client";
import type { Session } from "@murphy/state/stores/Auth";
import { Avatar } from "@murphy/ui";

/** Picture and name of an account that is logged in on this device */
export function AccountRow(props: { session: Session; children?: JSX.Element }) {
  const user = useUser();
  /** Somebody who is logged in right now may have changed since it was stored */
  const self = () =>
    user()?.id === props.session.userId ? user() : undefined;

  // stored as "Name (@username#1234)"
  const names = () =>
    self()
      ? [
          self()!.displayName,
          `@${self()!.username}#${self()!.discriminator}`,
        ]
      : props.session.cachedName?.match(/^(.*) \((@[^()]+)\)$/)?.slice(1) ?? [
      props.session.cachedName ?? props.session.userId,
    ];

  return (
    <Row>
      <Avatar
        size={32}
        src={self()?.avatarURL ?? props.session.cachedAvatar}
        fallback={names()[0]}
      />
      <Names>
        <b>{names()[0]}</b>
        <Show when={names()[1]}>
          <small>{names()[1]}</small>
        </Show>
      </Names>
      {props.children}
    </Row>
  );
}

const Row = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "var(--gap-md)",
    flexGrow: 1,
    minWidth: 0,
  },
});

const Names = styled("div", {
  base: {
    display: "grid",
    flexGrow: 1,
    minWidth: 0,
    lineHeight: 1.3,

    "& b, & small": {
      overflow: "hidden",
      whiteSpace: "nowrap",
      textOverflow: "ellipsis",
    },
    "& b": { fontWeight: 600 },
    "& small": { color: "var(--md-sys-color-on-surface-variant)" },
  },
});
