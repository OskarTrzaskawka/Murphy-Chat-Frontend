import {
  Accessor,
  For,
  JSX,
  Match,
  Show,
  Signal,
  Switch,
  splitProps,
} from "solid-js";

import { Channel, Message as MessageInterface } from "@murphy/lib";
import { styled } from "styled-system/jsx";

import {
  BlockedMessage,
  ConversationStart,
  Deferred,
  JumpToBottom,
  MessageDivider,
} from "@murphy/ui";
import { ListView } from "@murphy/ui/components/utils/ListView";

import { CompositionInfo } from "./CompositionInfo";
import { Message } from "./Message";
import { useMessageEntries } from "./messageEntries";
import { useMessageEvents } from "./messageEvents";
import { useMessageLoader } from "./messageLoader";
import { useMessageWindow } from "./messageWindow";
import { Selectable, SelectionBar } from "./Selectable";
import { isSelecting } from "./selection";

export interface Props {
  /**
   * Channel to fetch messages from
   */
  channel: Channel;

  /**
   * Pending messages to render at the end of the list
   */
  pendingMessages?: (props: { tail: boolean; ids: string[] }) => JSX.Element;

  /**
   * Highlighted message id
   */
  highlightedMessageId: Accessor<string | undefined>;

  /**
   * Last read message id
   */
  lastReadId: Accessor<string | undefined>;

  /**
   * Clear the highlighted message
   */
  clearHighlightedMessage: () => void;

  /**
   * Bind the initial messages function to the parent component
   * @param fn Function
   */
  jumpToBottomRef?: (fn: (nearby?: string) => void) => void;

  atEndFor?: Signal<string>;
}

/**
 * Render messages in a Channel
 */
export function Messages(props: Props) {
  const {
    cache,
    lifecycle,
    client,
    state,
    dayjs,
    messages,
    setMessages,
    atStart,
    setStart,
    atEndFor,
    setAtEndFor,
    isAtEnd,
    fetching,
    setFetching,
    setFailure,
    renderSettled,
    collecting,
    listRef,
    setListRef,
    canReadHistory,
    canFetch,
    preempt,
    newPreempted,
    setMessagesSafely,
    findScrollContainer,
  } = useMessageWindow(props);

  const { messagesWithTail } = useMessageEntries(props, { dayjs, messages });

  const {
    caseInitialLoad,
    caseFetchUpwards,
    caseFetchDownwards,
    caseJumpToBottom,
    caseJumpToMessage,
  } = useMessageLoader(
    props,
    {
      cache,
      messages,
      setMessages,
      atStart,
      setStart,
      setAtEndFor,
      isAtEnd,
      setFetching,
      setFailure,
      collecting,
      listRef,
      canReadHistory,
      canFetch,
      preempt,
      newPreempted,
      setMessagesSafely,
      findScrollContainer,
    },
    { messagesWithTail },
  );

  const { jumpToBottom, pendingMessageIsTrailing, sentMessageIdempotency } =
    useMessageEvents(
      props,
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
      },
      { messagesWithTail },
      { caseInitialLoad, caseJumpToBottom, caseJumpToMessage },
    );

  return (
    <>
      <ListView
        fetchTop={caseFetchUpwards}
        fetchBottom={caseFetchDownwards}
        atStart={atStart}
        atEnd={isAtEnd}
        permitFetching={() =>
          canReadHistory() && typeof fetching() !== "string" && renderSettled()
        }
      >
        <Deferred>
          <div ref={setListRef}>
            <Show when={atStart()}>
              <ConversationStart channel={props.channel} />
            </Show>
            {/* TODO: else show (loading icon) OR (load more) */}
            <For each={messagesWithTail()}>
              {(entry) => (
                <Entry
                  {...entry}
                  highlightedMessageId={props.highlightedMessageId}
                  editingMessageId={
                    typeof state.draft.editingMessageId === "string"
                      ? state.draft.editingMessageId
                      : undefined
                  }
                />
              )}
            </For>
            {/* TODO: show (loading icon) OR (load more) */}
            <Show when={isAtEnd()}>
              {props.pendingMessages?.({
                tail: pendingMessageIsTrailing(),
                ids: sentMessageIdempotency(),
              })}
              <Padding
                style={{
                  // the bar with the buttons must not cover the last message
                  height: isSelecting(props.channel.id) ? "90px" : undefined,
                }}
              />
            </Show>
          </div>
        </Deferred>
      </ListView>
      <AnchorToEnd>
        <div>
          <Show when={!isAtEnd()}>
            <JumpToBottom onClick={jumpToBottom} />
          </Show>
          <SelectionBar channel={props.channel} />
          <CompositionInfo
            channel={props.channel}
            scrollRef={
              listRef()?.parentElement?.parentElement?.parentElement
                ?.parentElement
            }
          />
        </div>
      </AnchorToEnd>
    </>
  );
}

/**
 * Anchor to the end of the messages list
 */
const AnchorToEnd = styled("div", {
  base: {
    zIndex: 30,
    position: "relative",

    "& > div": {
      width: "100%",
      position: "absolute",
      bottom: 0,
    },
  },
});

/**
 * Container padding
 */
const Padding = styled("div", {
  base: {
    height: "26px",
  },
});

/**
 * List entries
 */
export type ListEntry =
  | {
      // Message
      t: 0;
      message: MessageInterface;
      tail: boolean;
      highlight: boolean;
    }
  | {
      // Message Divider
      t: 1;
      date?: string;
      unread?: boolean;
    }
  | {
      // Blocked messages
      t: 2;
      count: number;
    };

/**
 * Render individual list entry
 */
function Entry(
  props: ListEntry &
    Pick<Props, "highlightedMessageId"> & { editingMessageId?: string },
) {
  const [local, other] = splitProps(props, [
    "t",
    "highlightedMessageId",
    "editingMessageId",
  ]);

  return (
    <Switch>
      <Match when={local.t === 0}>
        <Selectable message={(other as ListEntry & { t: 0 }).message}>
          <Message
            {...(other as ListEntry & { t: 0 })}
            highlight={
              (other as ListEntry & { t: 0 }).message.id ===
              local.highlightedMessageId()
            }
            editing={
              (other as ListEntry & { t: 0 }).message.id ===
              local.editingMessageId
            }
          />
        </Selectable>
      </Match>
      <Match when={local.t === 1}>
        <MessageDivider {...(other as ListEntry & { t: 1 })} />
      </Match>
      <Match when={local.t === 2}>
        <BlockedMessage count={(other as ListEntry & { t: 2 }).count} />
      </Match>
    </Switch>
  );
}
