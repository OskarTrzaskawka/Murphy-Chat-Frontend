import { createSignal, For, Show } from "solid-js";

import { Trans } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { playSound } from "@murphy/lib/planned";
import { TextWithEmoji } from "@murphy/markdown";
import { SOUNDS_MUTED } from "@murphy/rtc/components/CallSounds";
import { type DialogProps, Dialog, Ripple, Symbol } from "@murphy/ui";

import { useModals } from "..";
import type { Modals } from "../types";
import { FieldLabel } from "./plannedFields";

/**
 * Sounds of the server that everybody in the call hears
 */
export function SoundboardModal(
  props: DialogProps & Modals & { type: "soundboard" },
) {
  const client = useClient();
  const { openModal, showError } = useModals();
  const [muted, setMuted] = createSignal(
    localStorage.getItem(SOUNDS_MUTED) !== null,
  );

  const server = () => props.channel.server!;
  const canManage = () => server().havePermission("ManageCustomisation");

  function mute(value: boolean) {
    setMuted(value);
    if (value) localStorage.setItem(SOUNDS_MUTED, "1");
    else localStorage.removeItem(SOUNDS_MUTED);
  }

  return (
    <Dialog
      minWidth={420}
      show={props.show}
      onClose={props.onClose}
      title={<Trans>Sounds</Trans>}
      actions={[
        ...(canManage()
          ? [
              {
                text: <Trans>Add sounds</Trans>,
                onClick: () =>
                  openModal({
                    type: "settings",
                    config: "server",
                    context: server(),
                  }),
              },
            ]
          : []),
        { text: <Trans>Close</Trans> },
      ]}
    >
      <Show
        when={server().sounds.length}
        fallback={
          <p>
            <Trans>This server has no sounds yet.</Trans>
          </p>
        }
      >
        <Grid>
          <For each={server().sounds}>
            {(sound) => (
              <button
                type="button"
                onClick={() =>
                  void playSound(client(), props.channel, sound.id).catch(
                    showError,
                  )
                }
              >
                <Ripple />
                <Show
                  when={sound.emoji}
                  fallback={<Symbol size={22}>music_note</Symbol>}
                >
                  <TextWithEmoji content={sound.emoji} />
                </Show>
                <span>{sound.name}</span>
              </button>
            )}
          </For>
        </Grid>
        <FieldLabel row>
          <input
            type="checkbox"
            checked={muted()}
            onChange={(event) => mute(event.currentTarget.checked)}
          />
          <Trans>Don't play sounds to me</Trans>
        </FieldLabel>
      </Show>
    </Dialog>
  );
}

const Grid = styled("div", {
  base: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
    gap: "8px",
    marginBottom: "12px",
    "& button": {
      position: "relative",
      overflow: "hidden",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      minHeight: "52px",
      paddingInline: "14px",
      textAlign: "start",
      cursor: "pointer",
      borderRadius: "var(--borderRadius-lg)",
      color: "var(--md-sys-color-on-secondary-container)",
      background: "var(--md-sys-color-secondary-container)",
    },
    "& button > span:last-child": {
      minWidth: 0,
      overflow: "hidden",
      textOverflow: "ellipsis",
    },
  },
});
