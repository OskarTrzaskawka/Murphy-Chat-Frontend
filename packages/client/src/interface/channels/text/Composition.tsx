import {
  createEffect,
  createMemo,
  createSignal,
  For,
  on,
  onCleanup,
  Show,
} from "solid-js";

import { Plural, useLingui } from "@lingui/solid/macro";
import { Channel } from "@murphy/lib";
import { useQuery } from "@tanstack/solid-query";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { debounce, useDevice } from "@murphy/common";
import { createIsTimedOut } from "@murphy/common/lib/createIsTimedOut";
import { useInstance } from "@murphy/instance";
import { createKeybind, Keybind, KeybindAction } from "@murphy/keybinds";
import { limitsIn } from "@murphy/lib/limits";
import { fetchScheduled } from "@murphy/lib/planned";
import {
  type Recording,
  canRecord,
  describeVoiceMessage,
} from "@murphy/lib/voiceMessage";
import { useModals } from "@murphy/modal";
import { useState } from "@murphy/state";
import {
  CompositionMediaPicker,
  FileCarousel,
  FileDropAnywhereCollector,
  FilePasteCollector,
  humanFileSize,
  IconButton,
  MessageBox,
  MessageReplyPreview,
} from "@murphy/ui";
import type { MediaPickerProps } from "@murphy/ui/components/features/messaging/composition/picker/CompositionMediaPicker";
import { useSearchSpace } from "@murphy/ui/components/utils/autoComplete";
import { Symbol } from "@murphy/ui/components/utils/Symbol";

import { useSlashCommands } from "./slashCommands";
import { VoiceRecorder } from "./VoiceRecorder";

interface Props {
  /**
   * Channel to compose for
   */
  channel: Channel;

  /**
   * Notify parent component when a message is sent
   */
  onMessageSend?: () => void;
}

/**
 * Message composition engine
 */
export function MessageComposition(props: Props) {
  const state = useState();
  const { t } = useLingui();
  const client = useClient();
  const instance = useInstance();
  const { limits } = useInstance();
  const { layout } = useDevice();
  const { openModal, showError } = useModals();

  const isTimedOut = createIsTimedOut(
    () => props.channel.server?.member?.timeout,
  );

  createKeybind(KeybindAction.CHAT_JUMP_END, () =>
    setNodeReplacement(["_focus"]),
  );

  createKeybind(KeybindAction.CHAT_FOCUS_COMPOSITION, () =>
    setNodeReplacement(["_focus"]),
  );

  /**
   * Get the draft for the current channel
   * @returns Draft
   */
  function draft() {
    return state.draft.getDraft(props.channel.id);
  }

  const messageLength = () => draft().content?.length ?? 0;
  const maxMessageLength = () =>
    limitsIn(limits(), props.channel).message_length;
  const isAlmostTooLong = () => messageLength() > maxMessageLength() - 200;
  const wayTooLong = () => messageLength() > maxMessageLength() + 9999;

  // Sending is blocked while previewing the server as a role
  const readOnly = () => !!props.channel.server?.readOnly;
  const forceEnableSendButton = () => layout() === "phone";

  const sendButtonEnabled = () =>
    forceEnableSendButton() ||
    (state.settings.getValue("accessibility:show_send_button") ?? false);

  const scheduled = useQuery(() => ({
    queryKey: ["scheduled"],
    queryFn: () => fetchScheduled(client()),
    retry: false,
    staleTime: 5 * 60_000,
  }));
  /** Messages of this channel that are sent later */
  const waiting = () =>
    scheduled.isSuccess
      ? scheduled.data.filter(
          ({ channel, at, error }) =>
            channel === props.channel.id && (error || at > Date.now()),
        ).length
      : 0;

  /** Only staff can write in a closed thread */
  const closed = () =>
    !!props.channel.thread?.closed_by &&
    !props.channel.havePermission("ManageChannel");

  // Can the user upload files here?
  const canUploadFiles = createMemo(() => {
    return (
      props.channel.havePermission("SendMessage") &&
      props.channel.havePermission("UploadFiles") &&
      !closed() &&
      !readOnly()
    );
  });

  // Whether the send button should be active/clickable
  const canSend = createMemo(() => {
    const draftContent = draft()?.content ?? "";
    const draftFiles = draft()?.files ?? [];

    const tooLong = messageLength() > maxMessageLength();

    const isSlowmode = props.channel.userSlowmode();

    return (
      !tooLong &&
      (draftContent.trim().length > 0 || draftFiles.length > 0) &&
      !isSlowmode &&
      !isTimedOut()
    );
  });

  // TEMP
  function currentValue() {
    return draft()?.content ?? "";
  }

  const [initialValue, setInitialValue] = createSignal([
    currentValue(),
  ] as const);

  const [nodeReplacement, setNodeReplacement] =
    createSignal<readonly [string | "_focus"]>();

  // bind this composition instance to the global node replacement signal
  state.draft._setNodeReplacement = setNodeReplacement;
  onCleanup(() => (state.draft._setNodeReplacement = undefined));

  createEffect(
    on(
      () => props.channel,
      () => setInitialValue([currentValue()]),
      { defer: true },
    ),
  );

  // The editor is recreated when a preview or timeout ends, so start it from the draft
  createEffect(
    on([readOnly, isTimedOut], () => setInitialValue([currentValue()]), {
      defer: true,
    }),
  );

  createEffect(
    on(
      () => currentValue(),
      (value) => {
        if (value === "") {
          setInitialValue([""]);
        }
      },
      { defer: true },
    ),
  );
  // END TEMP

  /**
   * Keep track of last time we sent a typing packet
   */
  let isTyping: number | undefined = undefined;

  /**
   * Send typing packet
   */
  function startTyping() {
    if (typeof isTyping === "number" && +new Date() < isTyping) return;

    const ws = client()!.events;
    if (ws.state() === 2) {
      isTyping = +new Date() + 2500;
      ws.send({
        type: "BeginTyping",
        channel: props.channel.id,
      });
    }
  }

  /**
   * Send stop typing packet
   */
  function stopTyping() {
    if (isTyping) {
      const ws = client()!.events;
      if (ws.state() === 2) {
        isTyping = undefined;
        ws.send({
          type: "EndTyping",
          channel: props.channel.id,
        });
      }
    }
  }

  /**
   * Stop typing after some time
   */
  const delayedStopTyping = debounce(stopTyping, 1000); // eslint-disable-line solid/reactivity

  /**
   * Send a message using the current draft
   * @param useContent Content to send
   */
  async function sendMessage(useContent?: unknown) {
    if (!canSend() && typeof useContent !== "string") {
      return;
    } else if (props.channel.userSlowmode()) {
      return;
    }
    stopTyping();

    const found =
      typeof useContent === "string" ? undefined : findCommand(currentValue());
    if (found?.command.run) {
      state.draft.setDraft(props.channel.id, { content: "" });
      return found.command.run(found.text);
    }
    if (found?.command.write) {
      const content = found.command.write(found.text);
      if (!content) return;
      state.draft.setDraft(props.channel.id, { content });
    }
    props.onMessageSend?.();

    if (typeof useContent === "string") {
      const currentDraft = draft();
      if (
        currentDraft?.replies?.length &&
        !currentDraft.content &&
        !currentDraft.files?.length
      ) {
        state.draft.setDraft(props.channel.id, {
          ...currentDraft,
          content: useContent,
        });
        return state.draft.sendDraft(client(), props.channel);
      }
      return props.channel.sendMessage(useContent);
    }

    state.draft.sendDraft(client(), props.channel);
  }

  const [recording, setRecording] = createSignal(false);
  createEffect(
    on(
      () => props.channel.id,
      () => setRecording(false),
    ),
  );

  /**
   * Send a recording that was just made
   */
  function sendRecording(voice?: Recording) {
    setRecording(false);
    if (!voice || !canUploadFiles() || props.channel.userSlowmode()) return;
    props.onMessageSend?.();
    void state.draft.sendFile(
      client(),
      props.channel,
      voice.file,
      describeVoiceMessage(voice),
    );
  }

  /**
   * Shorthand for updating the draft
   */
  function setContent(content: string) {
    state.draft.setDraft(props.channel.id, { content });
    startTyping();
  }

  /**
   * Handle files being added to the draft.
   * @param files List of files
   */
  function onFiles(files: File[]) {
    if (!canUploadFiles()) return;
    const rejectedFiles: File[] = [];
    const validFiles: File[] = [];
    const maxSize = limits().file_upload_size_limits.attachments;

    for (const file of files) {
      if (file.size > maxSize) {
        console.log("File too large:", file);
        rejectedFiles.push(file);
      } else {
        validFiles.push(file);
      }
    }

    if (rejectedFiles.length > 0) {
      const maxSizeFormatted = humanFileSize(maxSize);
      let error;
      if (rejectedFiles.length === 1) {
        const file = rejectedFiles[0];
        const fileSize = humanFileSize(file.size);
        error = new Error(
          t`The file "${file.name}" (${fileSize}) exceeds the maximum size limit of ${maxSizeFormatted}.`,
        );
        error.name = t`File too large`;
      } else {
        error = new Error(
          t`${rejectedFiles.length} files exceed the maximum size limit of ${maxSizeFormatted} and were not uploaded.`,
        );
        error.name = t`Files too large`;
      }
      showError(error);
    }

    for (const file of validFiles) {
      state.draft.addFile(props.channel.id, file);
    }
  }

  /**
   * Add a file to the message
   */
  function addFile() {
    if (!canUploadFiles()) return;

    const input = document.createElement("input");
    input.accept = "*";
    input.type = "file";
    input.multiple = true;
    input.style.display = "none";

    input.addEventListener("change", async (e) => {
      // Get all attached files
      const files = (e.currentTarget as HTMLInputElement)?.files;

      // Remove element from DOM
      input.remove();

      // Skip execution if no files specified
      if (!files) return;
      onFiles([...files]);
    });

    // iOS requires us to append the file input
    // to DOM to allow us to add any images
    document.body.appendChild(input);
    input.click();
  }

  /**
   * Remove a file by its ID
   * @param fileId File ID
   */
  function removeFile(fileId: string) {
    state.draft.removeFile(props.channel.id, fileId);
  }

  /**
   * Check if a file is marked as a spoiler
   * @param fileId File ID
   */
  function isSpoiler(fileId: string) {
    return state.draft.isFileSpoiler(fileId);
  }

  /**
   * Toggle spoiler state for a file
   * @param fileId File ID
   */
  function toggleSpoiler(fileId: string) {
    state.draft.toggleFileSpoiler(fileId);
  }

  const people = useSearchSpace(() => props.channel, client);

  let openPicker: MediaPickerProps["open"] | undefined;
  const { commands, find: findCommand } = useSlashCommands(
    () => props.channel,
    (text) => setNodeReplacement([text]),
    (page) => openPicker?.(page),
  );
  const searchSpace = createMemo(() => ({
    ...people(),
    commands: commands(),
  }));

  return (
    <>
      <Show when={state.draft.hasAdditionalElements(props.channel.id)}>
        <Keybind
          keybind={KeybindAction.CHAT_REMOVE_COMPOSITION_ELEMENT}
          onPressed={() => state.draft.popFromDraft(props.channel.id)}
        />
      </Show>
      <FileCarousel
        files={draft().files ?? []}
        max={limitsIn(limits(), props.channel).message_attachments}
        getFile={state.draft.getFile}
        addFile={addFile}
        removeFile={removeFile}
        isSpoiler={isSpoiler}
        toggleSpoiler={toggleSpoiler}
      />
      <Show when={waiting()}>
        {(count) => (
          <Waiting
            type="button"
            onClick={() =>
              openModal({ type: "schedule_message", channel: props.channel })
            }
          >
            <Symbol size={18}>schedule_send</Symbol>
            <Plural
              value={count()}
              one="# message will be sent later"
              other="# messages will be sent later"
            />
          </Waiting>
        )}
      </Show>
      <For each={draft().replies ?? []}>
        {(reply) => {
          const message = client()!.messages.get(reply.id);

          /**
           * Toggle mention on reply
           */
          function toggle() {
            state.draft.toggleReplyMention(props.channel.id, reply.id);
          }

          /**
           * Dismiss a reply
           */
          function dismiss() {
            state.draft.removeReply(props.channel.id, reply.id);
          }

          return (
            <MessageReplyPreview
              message={message}
              mention={reply.mention}
              toggle={toggle}
              dismiss={dismiss}
              self={message?.authorId === client()!.user!.id}
            />
          );
        }}
      </For>
      <Show when={recording()}>
        <VoiceRecorder onDone={sendRecording} />
      </Show>
      <Show when={!recording()}>
        <MessageBox
          initialValue={initialValue()}
          nodeReplacement={nodeReplacement()}
          onSendMessage={() => sendMessage()}
          onTyping={delayedStopTyping}
          onEditLastMessage={() => state.draft.setEditingMessage(true)}
          content={draft()?.content ?? ""}
          setContent={setContent}
          actionsStart={
            <Show
              when={props.channel.havePermission("UploadFiles")}
              fallback={<MessageBox.InlineIcon size="short" />}
            >
              <MessageBox.InlineIcon>
                <IconButton onPress={addFile}>
                  <Symbol>add</Symbol>
                </IconButton>
              </MessageBox.InlineIcon>
            </Show>
          }
          actionsEnd={
            <MessageBox.ActionContainer column>
              <Show when={isAlmostTooLong()}>
                <MessageBox.FloatingAction
                  size="normal"
                  error={messageLength() > maxMessageLength()}
                >
                  {wayTooLong()
                    ? t`Too long`
                    : maxMessageLength() - messageLength()}
                </MessageBox.FloatingAction>
              </Show>
              <MessageBox.ActionContainer>
                <CompositionMediaPicker
                  onMessage={sendMessage}
                  onTextReplacement={(text) => setNodeReplacement([text])}
                  channel={props.channel}
                  stickers
                >
                  {(triggerProps) => (
                    <>
                      <Show
                        when={
                          instance.gifboxApiKey &&
                          !canSend() &&
                          props.channel.havePermission("SendEmbeds")
                        }
                      >
                        <MessageBox.InlineIcon>
                          <IconButton onPress={triggerProps.onClickGif}>
                            <Symbol>gif</Symbol>
                          </IconButton>
                        </MessageBox.InlineIcon>
                      </Show>
                      <MessageBox.InlineIcon>
                        <IconButton onPress={triggerProps.onClickEmoji}>
                          <Symbol>mood</Symbol>
                        </IconButton>
                      </MessageBox.InlineIcon>
                      <Show when={draft()?.content?.trim() && canSend()}>
                        <MessageBox.InlineIcon>
                          <IconButton
                            onPress={() =>
                              openModal({
                                type: "schedule_message",
                                channel: props.channel,
                              })
                            }
                            isDisabled={!!draft().files?.length}
                            aria-label={t`Send later`}
                            use:floating={{
                              tooltip: {
                                placement: "top",
                                content: t`Send later`,
                              },
                            }}
                          >
                            <Symbol>schedule_send</Symbol>
                          </IconButton>
                        </MessageBox.InlineIcon>
                      </Show>
                      <Show
                        when={canRecord() && canUploadFiles() && !canSend()}
                      >
                        <MessageBox.InlineIcon>
                          <IconButton
                            onPress={() => setRecording(true)}
                            isDisabled={!!props.channel.userSlowmode()}
                            aria-label={t`Record a voice message`}
                          >
                            <Symbol>mic</Symbol>
                          </IconButton>
                        </MessageBox.InlineIcon>
                      </Show>
                      <div
                        ref={(element) => {
                          triggerProps.ref(element);
                          openPicker = triggerProps.open;
                        }}
                      />
                    </>
                  )}
                </CompositionMediaPicker>
              </MessageBox.ActionContainer>
            </MessageBox.ActionContainer>
          }
          placeholder={
            props.channel.type === "SavedMessages"
              ? t`Save to your notes`
              : props.channel.type === "DirectMessage"
                ? t`Message ${props.channel.recipient?.username}`
                : t`Message ${props.channel.name}`
          }
          closed={closed()}
          sendingAllowed={
            !closed() &&
            props.channel.havePermission("SendMessage") &&
            !isTimedOut() &&
            !readOnly()
          }
          timeoutActive={isTimedOut()}
          previewActive={
            readOnly() && props.channel.havePermission("SendMessage")
          }
          autoCompleteSearchSpace={searchSpace}
          updateDraftSelection={(start, end) =>
            state.draft.setSelection(props.channel.id, start, end)
          }
          hasActionsAppend={sendButtonEnabled()}
          actionsAppend={
            <Show when={sendButtonEnabled()}>
              <IconButton
                _compositionSendMessage
                size="sm"
                variant="filled"
                selected={canSend()}
                shape="square"
                isDisabled={!canSend()}
                onPress={sendMessage}
              >
                <Symbol fill={true}>send</Symbol>
              </IconButton>
            </Show>
          }
        />
      </Show>
      <Show when={canUploadFiles()}>
        <FilePasteCollector onFiles={onFiles} />
        <FileDropAnywhereCollector onFiles={onFiles} />
      </Show>
    </>
  );
}

const Waiting = styled("button", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    minHeight: "32px",
    marginBottom: "4px",
    paddingInline: "16px",
    fontSize: "0.85rem",
    cursor: "pointer",
    color: "var(--md-sys-color-on-surface-variant)",
  },
});
