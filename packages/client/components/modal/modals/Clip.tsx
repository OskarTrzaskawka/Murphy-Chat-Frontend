import { createSignal, For, onCleanup, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { useInstance } from "@murphy/instance";
import { stopClipping } from "@murphy/rtc/useClips";
import { useState } from "@murphy/state";
import { type DialogProps, Button, Column, Dialog, Symbol } from "@murphy/ui";

import { useModals } from "..";
import type { Modals } from "../types";
import { SelectField } from "./plannedFields";

/**
 * Watch a clip, then send or save it
 */
export function ClipModal(props: DialogProps & Modals & { type: "clip" }) {
  const { t } = useLingui();
  const client = useClient();
  const state = useState();
  const { limits } = useInstance();
  const { showError } = useModals();

  // eslint-disable-next-line solid/reactivity -- a clip doesn't change
  const url = URL.createObjectURL(props.file);
  onCleanup(() => URL.revokeObjectURL(url));

  /** Chats where it can go, the one of the call first */
  const channels = () => {
    const { channel } = props;
    const list = [
      ...(channel ? [channel] : []),
      ...(channel?.server?.channels ?? []),
      ...state.ordering.orderedConversations(client()),
    ].filter(
      (entry) =>
        !entry.isForum &&
        entry.havePermission("SendMessage") &&
        entry.havePermission("UploadFiles"),
    );
    return [...new Set(list)];
  };
  const [target, setTarget] = createSignal(channels()[0]?.id ?? "");

  async function send() {
    const channel = client().channels.get(target());
    if (!channel) return;
    if (props.file.size > limits().file_upload_size_limits.attachments)
      return showError(new Error(t`This clip is too big to send.`));
    void state.draft.sendFile(client(), channel, props.file, "");
    props.onClose();
  }

  return (
    <Dialog
      minWidth={560}
      show={props.show}
      onClose={props.onClose}
      title={<Trans>Your clip</Trans>}
      actions={[
        {
          text: <Trans>Stop recording</Trans>,
          onClick: () => {
            stopClipping();
          },
        },
        { text: <Trans>Close</Trans> },
      ]}
    >
      <Column>
        <Player src={url} controls autoplay />
        <Show when={channels().length}>
          <SelectField label={t`Send to`} value={target()} onChange={setTarget}>
            <For each={channels()}>
              {(channel) => (
                <option value={channel.id}>
                  {channel.serverId ? "#" : ""}
                  {channel.recipient?.displayName ?? channel.displayName}
                </option>
              )}
            </For>
          </SelectField>
        </Show>
        <Buttons>
          <Button isDisabled={!target()} onPress={() => void send()}>
            <Symbol>send</Symbol>
            <Trans>Send</Trans>
          </Button>
          <a href={url} download={props.file.name}>
            <Button variant="tonal">
              <Symbol>download</Symbol>
              <Trans>Save file</Trans>
            </Button>
          </a>
        </Buttons>
      </Column>
    </Dialog>
  );
}

const Player = styled("video", {
  base: {
    width: "100%",
    maxHeight: "50vh",
    borderRadius: "var(--borderRadius-lg)",
    background: "#000",
  },
});

const Buttons = styled("div", {
  base: { display: "flex", flexWrap: "wrap", gap: "8px" },
});
