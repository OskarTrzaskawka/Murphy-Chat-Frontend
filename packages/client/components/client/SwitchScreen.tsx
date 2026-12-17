import { createEffect, createSignal, on, onCleanup, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import type { Session } from "@murphy/state/stores/Auth";
import { Avatar, useSnackbar } from "@murphy/ui";

import type ClientController from "./Controller";
import { State } from "./Controller";
import { setSwitchingTo, switchingTo } from "./switching";

/** Shorter than this it would only flicker */
const SHOWN_FOR = 900;
const FADE = 260;

/** Name without the part in brackets */
const nameOf = (session: Session) =>
  session.cachedName?.replace(/ \(@[^()]+\)$/, "") ?? session.userId;

/**
 * Covers everything while another account is being logged in
 */
export function SwitchScreen(props: { controller: ClientController }) {
  const { t } = useLingui();
  const snackbar = useSnackbar();
  const [shownFor, setShownFor] = createSignal(false);
  const [leaving, setLeaving] = createSignal(false);

  createEffect(
    on(switchingTo, (session) => {
      setShownFor(false);
      setLeaving(false);
      if (!session) return;
      const timer = setTimeout(() => setShownFor(true), SHOWN_FOR);
      onCleanup(() => clearTimeout(timer));
    }),
  );

  createEffect(() => {
    const session = switchingTo();
    if (!session || !shownFor()) return;
    const { lifecycle } = props.controller;

    // the login page explains what went wrong
    if ([State.Error, State.Ready].includes(lifecycle.state()))
      return setSwitchingTo();
    if (!lifecycle.loadedOnce()) return;

    setLeaving(true);
    const timer = setTimeout(() => {
      setSwitchingTo();
      snackbar.show({
        message: t`Switched to ${nameOf(session)}`,
        closeable: true,
      });
    }, FADE);
    onCleanup(() => clearTimeout(timer));
  });

  return (
    <Show when={switchingTo()}>
      {(session) => (
        <Cover role="status" leaving={leaving()}>
          <div>
            <Ring />
            <Avatar
              size={96}
              src={session().cachedAvatar}
              fallback={nameOf(session())}
            />
          </div>
          <p>
            <Trans>Switching to</Trans>
            <strong>{nameOf(session())}</strong>
          </p>
        </Cover>
      )}
    </Show>
  );
}

const Cover = styled("div", {
  base: {
    position: "fixed",
    inset: 0,
    // above the loading screen of the page, see index.html
    zIndex: 1002,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "28px",
    color: "var(--md-sys-color-on-surface)",
    background: "var(--md-sys-color-surface)",
    animation: "switchIn 0.2s ease-out both",
    transition: "opacity 0.26s ease-in",

    "& > div": {
      position: "relative",
      animation: "switchAvatar 0.5s cubic-bezier(0.2, 1.3, 0.4, 1) both",
    },
    "& p": {
      display: "grid",
      gap: "2px",
      margin: 0,
      paddingInline: "24px",
      textAlign: "center",
      color: "var(--md-sys-color-on-surface-variant)",
    },
    "& strong": {
      fontSize: "1.5rem",
      fontWeight: 800,
      letterSpacing: "-0.02em",
      overflowWrap: "anywhere",
      color: "var(--md-sys-color-on-surface)",
    },
    "@media (prefers-reduced-motion: reduce)": {
      animation: "none",
      "& > div": { animation: "none" },
    },
  },
  variants: {
    leaving: { true: { opacity: 0, pointerEvents: "none" } },
  },
});

const Ring = styled("span", {
  base: {
    position: "absolute",
    inset: "-12px",
    borderRadius: "50%",
    border: "3px solid transparent",
    borderTopColor: "var(--md-sys-color-primary)",
    borderRightColor: "var(--md-sys-color-primary)",
    animation: "switchRing 0.9s linear infinite",
  },
});
