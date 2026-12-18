import { State } from "@murphy/client/Controller";
import { Message as MessageInterface } from "@murphy/lib";
import { voiceMessageIn } from "@murphy/lib/voiceMessage";
import { createEffect, on, onCleanup, onMount } from "solid-js";
import type { useMessageEntries } from "./messageEntries";
import type { useMessageLoader } from "./messageLoader";
import { type Props } from "./Messages";
import type { useMessageWindow } from "./messageWindow";

/**
 * Keeps the list in step with new, changed and deleted messages
 */
export function useMessageEvents(
  props: Props,
  {
    cache,
    lifecycle,
    client,
    state,
    messages,
    setMessages,
    atStart,
    atEndFor,
    isAtEnd,
    fetching,
    collecting,
    listRef,
    canReadHistory,
    preempt,
    findScrollContainer,
  }: Pick<
    ReturnType<typeof useMessageWindow>,
    | "cache"
    | "lifecycle"
    | "client"
    | "state"
    | "messages"
    | "setMessages"
    | "atStart"
    | "atEndFor"
    | "isAtEnd"
    | "fetching"
    | "collecting"
    | "listRef"
    | "canReadHistory"
    | "preempt"
    | "findScrollContainer"
  >,
  {
    messagesWithTail,
  }: Pick<ReturnType<typeof useMessageEntries>, "messagesWithTail">,
  {
    caseInitialLoad,
    caseJumpToBottom,
    caseJumpToMessage,
  }: Pick<
    ReturnType<typeof useMessageLoader>,
    "caseInitialLoad" | "caseJumpToBottom" | "caseJumpToMessage"
  >,
) {
  // Setup references if they exists
  onMount(() => {
    props.jumpToBottomRef?.(jumpToBottom);
  });

  /**
   * Fetch messages on channel mount
   */
  createEffect(
    on(
      () => props.channel,
      (channel) => {
        caseInitialLoad(props.highlightedMessageId());

        // move state into cache when navigating away
        onCleanup(() => {
          const wasInitial = fetching() === "initial";
          preempt();

          if (!wasInitial && channel.havePermission("ReadMessageHistory")) {
            cache!.manage(channel, {
              messages: messages(),
              atStart: atStart(),
              atEnd: atEndFor() === channel.id, // Deliberately not isAtEnd as we want the cleanup channel, not the props channel
              scrollTop: findScrollContainer(listRef())?.scrollTop,
            });
          }
        });
      },
    ),
  );

  /**
   * Jump to highlighted message
   */
  createEffect(
    on(
      () => props.highlightedMessageId(),
      (messageId) => {
        // Jump only if messages are loaded
        if (messageId && messages()) {
          caseJumpToMessage(messageId);
        }
      },
    ),
  );

  /*
   * Recover when permissions change
   */
  createEffect(
    on(
      canReadHistory,
      (allowed) => {
        if (allowed) caseInitialLoad(props.highlightedMessageId());
        else preempt();
      },
      { defer: true },
    ),
  );

  /**
   * Handle incoming messages
   * @param message Message object
   */
  function onMessage(message: MessageInterface) {
    if (message.channelId === props.channel.id) {
      if (collecting.messages) {
        collecting.messages.push(message);
        return;
      }
      if (isAtEnd()) {
        setMessages([message, ...messages()]);
      }
    }
  }

  /**
   * Handle deleted messages
   */
  function onMessageDelete(message: { id: string; channelId: string }) {
    if (
      message.channelId === props.channel.id &&
      messages().find((msg) => msg.id === message.id)
    ) {
      setMessages((messages) =>
        messages.filter((msg) => msg.id !== message.id),
      );
    }
  }
  /**
   * Handle bulk-deleted messages
   */
  function onMessageDeleteBulk(
    deleted_messages: { id: string; channelId: string }[],
    channel?: { id: string },
  ) {
    if (channel?.id === props.channel.id) {
      setMessages((messages) =>
        messages.filter(
          (msg) => !deleted_messages.find((m) => m.id === msg.id),
        ),
      );
    }
  }

  // Add listener for messages
  let c: ReturnType<typeof client> | undefined;
  onMount(() => {
    c = client();
    c.addListener("messageCreate", onMessage);
    c.addListener("messageDelete", onMessageDelete);
    c.addListener("messageDeleteBulk", onMessageDeleteBulk);
  });

  onCleanup(() => {
    if (!c) return;
    c.removeListener("messageCreate", onMessage);
    c.removeListener("messageDeleteBulk", onMessageDeleteBulk);
    c.removeListener("messageDelete", onMessageDelete);
  });

  // Ensure that we reload when lifecycle state changes
  createEffect(
    on(
      () => lifecycle.lifecycle.state(),
      (state) => {
        if (
          state === State.Connected &&
          isAtEnd() &&
          canReadHistory() &&
          !props.highlightedMessageId()
        ) {
          caseInitialLoad();
        }
      },
      { defer: true },
    ),
  );

  /**
   * Jump to the bottom of the chat
   */
  function jumpToBottom() {
    caseJumpToBottom();

    if (props.highlightedMessageId()) {
      props.clearHighlightedMessage();
    }
  }

  /**
   * Select last message for editing if signal is true
   */
  createEffect(
    on(
      () => state.draft.editingMessageId,
      (shouldSetEditingMessageId) => {
        if (shouldSetEditingMessageId === true) {
          const chosenMessage = messages().find(
            (message) => message.author?.self && !voiceMessageIn(message),
          );
          state.draft.setEditingMessage(chosenMessage);
          if (chosenMessage) {
            // Wait until the next render pass to allow the edit message ui to
            // fill the messages screen. This prevents the message box from
            // jumping up the height of the edit message ui.
            setTimeout(() => caseJumpToMessage(chosenMessage?.id), 1);
          }
        }
      },
    ),
  );

  /**
   * Check whether to trail the currently pending messages
   * @returns Whether to trail pending message
   */
  function pendingMessageIsTrailing() {
    const messages = messagesWithTail();
    const lastMessage = messages[messages.length - 1];

    return lastMessage &&
      lastMessage.t === 0 &&
      // check if last message is authored by us
      lastMessage.message.author?.self &&
      // split up chains that are too far apart
      Math.abs(+new Date() - +lastMessage.message.createdAt) < 420000
      ? true
      : false;
  }

  /**
   * Message ids
   * @returns List of message ids
   */
  function sentMessageIdempotency() {
    return messages().map((msg) => msg.nonce!);
  }

  return { jumpToBottom, pendingMessageIsTrailing, sentMessageIdempotency };
}
