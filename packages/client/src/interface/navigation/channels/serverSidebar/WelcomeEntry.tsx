import { createEffect, Show } from "solid-js";

import { Trans } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import type { Server } from "@murphy/lib";
import { useModals } from "@murphy/modal";
import { Ripple, Symbol } from "@murphy/ui";

/** Somebody who joined this long ago has had a look around */
const NEW_MEMBER = 10 * 60_000;

const key = (server: Server) => `welcome:${server.id}`;

/**
 * Opens the welcome screen, which also comes up by itself after joining
 */
export function WelcomeEntry(props: { server: Server }) {
  const { openModal } = useModals();
  const open = () =>
    openModal({ type: "server_welcome", server: props.server });

  createEffect(() => {
    const { server } = props;
    const joined = server.member?.joinedAt;
    if (!server.welcome || !joined || Date.now() - +joined > NEW_MEMBER) return;
    if (server.owner?.self || sessionStorage.getItem(key(server))) return;
    sessionStorage.setItem(key(server), "1");
    open();
  });

  return (
    <Show when={props.server.welcome}>
      <Entry type="button" onClick={open}>
        <Ripple />
        <Symbol size={20}>waving_hand</Symbol>
        <Show
          when={props.server.welcome!.roles.length}
          fallback={<Trans>Welcome</Trans>}
        >
          <Trans>Welcome and roles</Trans>
        </Show>
      </Entry>
    </Show>
  );
}

const Entry = styled("button", {
  base: {
    position: "relative",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    width: "calc(100% - 16px)",
    minHeight: "42px",
    margin: "8px 8px 0",
    paddingInline: "12px",
    cursor: "pointer",
    fontWeight: 500,
    textAlign: "start",
    borderRadius: "var(--borderRadius-full)",
    color: "var(--md-sys-color-on-surface-variant)",
    background: "transparent",
  },
});
