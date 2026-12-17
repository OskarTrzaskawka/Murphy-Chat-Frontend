import { type JSX, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import type { Channel, Message } from "@murphy/lib";
import { useModals } from "@murphy/modal";
import { Button, Symbol } from "@murphy/ui";

import {
  isDeletable,
  isSelected,
  isSelecting,
  selection,
  stopSelecting,
  toggleSelected,
} from "./selection";

/** Message that can be chosen while several are being selected */
export function Selectable(props: { message: Message; children: JSX.Element }) {
  const { t } = useLingui();
  const selecting = () => isSelecting(props.message.channelId);

  return (
    <Row
      selecting={selecting()}
      selected={selecting() && isSelected(props.message)}
      blocked={selecting() && !isDeletable(props.message)}
    >
      {props.children}
      <Show when={selecting()}>
        <button
          type="button"
          role="checkbox"
          aria-checked={isSelected(props.message)}
          aria-label={t`Select this message`}
          disabled={!isDeletable(props.message)}
          onClick={() => toggleSelected(props.message)}
        >
          <Symbol size={24} fill={isSelected(props.message)}>
            {isSelected(props.message)
              ? "check_circle"
              : "radio_button_unchecked"}
          </Symbol>
        </button>
      </Show>
    </Row>
  );
}

/** How many are chosen, and what to do with them */
export function SelectionBar(props: { channel: Channel }) {
  const { openModal } = useModals();
  const ids = () => [...(selection()?.ids ?? [])];

  return (
    <Show when={isSelecting(props.channel.id)}>
      <Bar role="toolbar">
        <span>
          <Trans>Selected: {ids().length}</Trans>
        </span>
        <Button variant="text" onPress={stopSelecting}>
          <Trans>Cancel</Trans>
        </Button>
        <Button
          variant="_error"
          isDisabled={!ids().length}
          onPress={() =>
            openModal({
              type: "delete_messages",
              channel: props.channel,
              ids: ids(),
              onDelete: stopSelecting,
            })
          }
        >
          <Trans>Delete</Trans>
        </Button>
      </Bar>
    </Show>
  );
}

const Row = styled("div", {
  base: { position: "relative" },
  variants: {
    selecting: {
      true: {
        paddingInlineEnd: "48px",

        // covers the whole message, so nothing in it opens by accident
        "& > button": {
          position: "absolute",
          inset: 0,
          zIndex: 5,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          paddingInlineEnd: "16px",
          cursor: "pointer",
          background: "transparent",
          color: "var(--md-sys-color-primary)",

          "&:disabled": { cursor: "not-allowed", opacity: 0.3 },
        },
      },
    },
    selected: {
      true: {
        background:
          "color-mix(in srgb, var(--md-sys-color-primary) 14%, transparent)",
      },
    },
    blocked: { true: { opacity: 0.5 } },
  },
});

const Bar = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginInline: "12px",
    marginBlockEnd: "8px",
    padding: "8px 8px 8px 18px",
    borderRadius: "var(--borderRadius-xl)",
    color: "var(--md-sys-color-on-surface)",
    background: "var(--md-sys-color-surface-container-highest)",
    boxShadow: "var(--md-sys-elevation-2)",

    "& > span": { flexGrow: 1, fontWeight: 600 },
  },
});
