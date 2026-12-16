import { For, Show, createMemo, createSignal, useContext } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { useDevice } from "@murphy/common";
import type { Channel } from "@murphy/lib";
import { hasPremium } from "@murphy/lib/premium";
import { useState } from "@murphy/state";
import { TextField } from "@murphy/ui/components/design";

import { CompositionMediaPickerContext } from "./CompositionMediaPicker";

/**
 * Sticker picker, a click sends the sticker right away
 */
export function StickerPicker(props: { channel?: Channel }) {
  const { t } = useLingui();
  const client = useClient();
  const { ordering } = useState();
  const { isMobile } = useDevice();
  const { onMessage } = useContext(CompositionMediaPickerContext);
  const [filter, setFilter] = createSignal("");

  // Stickers from other servers are part of Premium, like emoji
  const everywhere = () =>
    hasPremium(client()) &&
    (!props.channel?.server ||
      props.channel.havePermission("UseExternalEmojis"));

  const groups = createMemo(() => {
    const here = props.channel?.server;
    const servers = [
      ...(here ? [here] : []),
      ...(everywhere()
        ? ordering
            .orderedServers(client())
            .filter((server) => server.id !== here?.id)
        : []),
    ];
    const text = filter().toLowerCase();
    return servers
      .map((server) => ({
        server,
        stickers: server.stickers.filter((sticker) =>
          sticker.name.includes(text),
        ),
      }))
      .filter((group) => group.stickers.length);
  });

  return (
    <Stack>
      <TextField
        autoFocus={!isMobile}
        variant="outlined"
        placeholder={t`Search for stickers...`}
        value={filter()}
        onInput={(e) => setFilter(e.currentTarget.value)}
      />
      <Show when={!hasPremium(client())}>
        <small>
          <Trans>
            With Murphy Premium you can use stickers from your servers
            everywhere.
          </Trans>
        </small>
      </Show>
      <div use:invisibleScrollable={{ class: "stickers" }}>
        <For
          each={groups()}
          fallback={
            <p>
              <Trans>
                No stickers here yet. They can be added in the server settings.
              </Trans>
            </p>
          }
        >
          {(group) => (
            <>
              <strong>{group.server.name}</strong>
              <Grid>
                <For each={group.stickers}>
                  {(sticker) => (
                    <button
                      type="button"
                      title={sticker.name}
                      onClick={() => onMessage(sticker.toString())}
                    >
                      <img
                        loading="lazy"
                        draggable={false}
                        alt={sticker.name}
                        src={sticker.originalUrl}
                      />
                    </button>
                  )}
                </For>
              </Grid>
            </>
          )}
        </For>
      </div>
    </Stack>
  );
}

const Stack = styled("div", {
  base: {
    minHeight: 0,
    flexGrow: 1,
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    padding: "0 12px",

    "& small": { opacity: 0.75 },
    "& .stickers": { flexGrow: 1, minHeight: 0, paddingBlockEnd: "12px" },
    "& p": { opacity: 0.8 },
  },
});

const Grid = styled("div", {
  base: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(84px, 1fr))",
    gap: "6px",
    margin: "6px 0 14px",

    "& button": {
      padding: "6px",
      border: "none",
      cursor: "pointer",
      aspectRatio: "1/1",
      background: "transparent",
      borderRadius: "var(--borderRadius-md)",
      _hover: { background: "var(--md-sys-color-surface-container-highest)" },
    },
    "& img": { width: "100%", height: "100%", objectFit: "contain" },
  },
});
