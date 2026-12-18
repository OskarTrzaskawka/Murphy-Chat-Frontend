import { createSignal, For, Show } from "solid-js";

import { Trans } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { toggleOwnRole } from "@murphy/lib/serverCare";
import { Markdown, TextWithEmoji } from "@murphy/markdown";
import { useNavigate } from "@murphy/routing";
import { type DialogProps, Avatar, Dialog, Ripple, Symbol } from "@murphy/ui";

import { useModals } from "..";
import type { Modals } from "../types";

/**
 * Greeting of a server, with roles that members give themselves
 */
export function ServerWelcomeModal(
  props: DialogProps & Modals & { type: "server_welcome" },
) {
  const client = useClient();
  const navigate = useNavigate();
  const { showError } = useModals();
  const [busy, setBusy] = createSignal<string>();

  const welcome = () => props.server.welcome;
  const channels = () =>
    (welcome()?.channels ?? []).flatMap((item) => {
      const channel = client().channels.get(item.id);
      // not everybody can see every channel
      return channel ? [{ ...item, channel }] : [];
    });
  const roles = () =>
    (welcome()?.roles ?? []).flatMap((item) => {
      const role = props.server.roles.get(item.id);
      return role ? [{ ...item, role }] : [];
    });
  const own = (role: string) => !!props.server.member?.roles.includes(role);

  async function toggle(role: string) {
    if (busy()) return;
    setBusy(role);
    await toggleOwnRole(client(), props.server, role, !own(role)).catch(
      showError,
    );
    setBusy();
  }

  return (
    <Dialog
      minWidth={420}
      show={props.show}
      onClose={props.onClose}
      title={<TextWithEmoji content={props.server.name} />}
      actions={[{ text: <Trans>Let's go</Trans> }]}
    >
      <Body>
        <header>
          <Avatar
            size={64}
            shape="rounded-square"
            src={props.server.animatedIconURL}
            fallback={props.server.name}
          />
          <Show when={welcome()?.text}>
            {(text) => <Markdown content={text()} />}
          </Show>
        </header>

        <Show when={roles().length}>
          <h3>
            <Trans>Choose your roles</Trans>
          </h3>
          <For each={roles()}>
            {(item) => (
              <button
                type="button"
                aria-pressed={own(item.id)}
                disabled={busy() === item.id}
                onClick={() => void toggle(item.id)}
              >
                <Ripple />
                <Sign emoji={item.emoji} fallback="flag" />
                <span>
                  <strong style={{ color: item.role.colour }}>
                    {item.role.name}
                  </strong>
                  <small>{item.text}</small>
                </span>
                <Symbol size={24} fill={own(item.id)}>
                  {own(item.id) ? "check_circle" : "add_circle"}
                </Symbol>
              </button>
            )}
          </For>
        </Show>

        <Show when={channels().length}>
          <h3>
            <Trans>Start here</Trans>
          </h3>
          <For each={channels()}>
            {(item) => (
              <button
                type="button"
                onClick={() => {
                  navigate(item.channel.path);
                  props.onClose();
                }}
              >
                <Ripple />
                <Sign emoji={item.emoji} fallback="tag" />
                <span>
                  <strong>
                    <TextWithEmoji content={item.channel.name ?? ""} />
                  </strong>
                  <small>{item.text}</small>
                </span>
                <Symbol size={24}>chevron_right</Symbol>
              </button>
            )}
          </For>
        </Show>
      </Body>
    </Dialog>
  );
}

function Sign(props: { emoji: string; fallback: string }) {
  return (
    <i>
      <Show
        when={props.emoji}
        fallback={<Symbol size={22}>{props.fallback}</Symbol>}
      >
        <TextWithEmoji content={props.emoji} />
      </Show>
    </i>
  );
}

const Body = styled("div", {
  base: {
    display: "grid",
    gap: "8px",

    "& header": { display: "flex", alignItems: "center", gap: "16px" },
    "& h3": { margin: "12px 0 0", fontSize: "1rem", fontWeight: 700 },
    "& button": {
      position: "relative",
      overflow: "hidden",
      display: "flex",
      alignItems: "center",
      gap: "12px",
      width: "100%",
      minHeight: "56px",
      padding: "8px 14px",
      cursor: "pointer",
      textAlign: "start",
      borderRadius: "var(--borderRadius-lg)",
      color: "var(--md-sys-color-on-surface)",
      background: "var(--md-sys-color-surface-container-highest)",
    },
    "& button[aria-pressed=true]": {
      outline: "2px solid var(--md-sys-color-primary)",
      outlineOffset: "-2px",
    },
    "& button > span:not([class*=symbol])": {
      display: "grid",
      flexGrow: 1,
      minWidth: 0,
    },
    "& i": {
      display: "grid",
      placeItems: "center",
      width: "28px",
      flexShrink: 0,
      fontSize: "1.3rem",
      fontStyle: "normal",
    },
    "& small": { color: "var(--md-sys-color-on-surface-variant)" },
  },
});
