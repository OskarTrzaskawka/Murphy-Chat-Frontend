import { createSignal, For, Show } from "solid-js";

import { Trans } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import type { Server } from "@murphy/lib";
import { wearTag } from "@murphy/lib/serverTag";
import { useModals } from "@murphy/modal";
import { TagChip } from "@murphy/ui";

import { Section } from "../../_layout/Section";

/**
 * Choose which server's tag to wear
 */
export function WearTag() {
  const client = useClient();
  const { showError } = useModals();
  const [busy, setBusy] = createSignal(false);

  const servers = () =>
    client()
      .servers.toList()
      .filter((server) => server.tag && server.hasPremium);
  const worn = () => client().user?.tag?.server;

  async function wear(server?: Server) {
    setBusy(true);
    try {
      await wearTag(client(), server);
    } catch (error) {
      showError(error);
    }
    setBusy(false);
  }

  return (
    <Section
      title={<Trans>Server tag</Trans>}
      description={
        <Trans>
          Show next to your name which server you belong to. Everybody sees it.
        </Trans>
      }
      plain
    >
      <Show
        when={servers().length}
        fallback={
          <Trans>
            None of your servers has a tag. Servers with Murphy Premium can make
            one in their settings.
          </Trans>
        }
      >
        <List>
          <button
            type="button"
            disabled={busy()}
            aria-pressed={!worn()}
            onClick={() => wear()}
          >
            <Trans>No tag</Trans>
          </button>
          <For each={servers()}>
            {(server) => (
              <button
                type="button"
                disabled={busy()}
                aria-pressed={worn() === server.id}
                onClick={() => wear(server)}
              >
                <TagChip tag={server.tag!} />
                <span>{server.name}</span>
              </button>
            )}
          </For>
        </List>
      </Show>
    </Section>
  );
}

const List = styled("div", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",

    "& button": {
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      maxWidth: "100%",
      minHeight: "44px",
      paddingInline: "14px",
      cursor: "pointer",
      borderRadius: "var(--borderRadius-lg)",
      color: "var(--md-sys-color-on-surface)",
      background: "var(--md-sys-color-surface-container)",
      border: "2px solid transparent",

      "&[aria-pressed=true]": {
        borderColor: "var(--md-sys-color-primary)",
      },
    },
    "& button > span:last-child": {
      overflow: "hidden",
      whiteSpace: "nowrap",
      textOverflow: "ellipsis",
    },
  },
});
