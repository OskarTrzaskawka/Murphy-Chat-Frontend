import { useClient, useClientLifecycle } from "@murphy/client";
import { useTime } from "@murphy/i18n";
import { Message as MessageInterface } from "@murphy/lib";
import { useState } from "@murphy/state";
import { batch, createMemo, createSignal } from "solid-js";
import { useMessageCache } from "./MessageCache";
import { type Props } from "./Messages";

/**
 * State of the messages that are loaded at the moment
 */
export function useMessageWindow(props: Props) {
  const cache = useMessageCache();
  const lifecycle = useClientLifecycle();
  const client = useClient();
  const state = useState();
  const dayjs = useTime();

  /**
   * Loaded messages
   */
  const [messages, setMessages] = createSignal<MessageInterface[]>([]);

  /**
   * Whether we've reached the start of the conversation
   */
  const [atStart, setStart] = createSignal(false);

  /**
   * Whether we've reached the end of the conversation
   */
  // eslint-disable-next-line solid/reactivity
  const [atEndFor, setAtEndFor] = props.atEndFor ?? createSignal("");

  const isAtEnd = () => atEndFor() === props.channel.id;

  /**
   * The current direction of fetching
   */
  const [fetching, setFetching] = createSignal<
    "initial" | "upwards" | "downwards" | "jump_end" | "jump_msg"
  >();

  /**
   * Whether the current fetch has failed
   */
  const [failure, setFailure] = createSignal(false);

  /**
   * Whether the first render pass has settled
   *
   * The skeletons in ListView are watching for intersections. This flag
   * prevents them from listening for the first render.
   */
  const [renderSettled, setRenderSettled] = createSignal(false);

  // Immediately set render settled to true after first render
  setTimeout(() => {
    setRenderSettled(true);
  });

  /**
   * Collect messages during fetches
   *
   * The new message handler should write into this if it
   * is defined as opposed to appending to messages[] list
   */
  const collecting: { messages?: MessageInterface[] } = {};

  /**
   * Pre-empt the current fetch
   */
  let preemptFetch: (() => void) | undefined;

  /**
   * Reference for the list container so we can scroll to elements
   */
  const [listRef, setListRef] = createSignal<HTMLDivElement>();

  /**
   * Whether we're allowed to read messages in this channel
   */
  const canReadHistory = createMemo(() =>
    props.channel.havePermission("ReadMessageHistory"),
  );

  /**
   * Whether we can fetch
   * @returns Boolean
   */
  function canFetch() {
    return canReadHistory() && (!fetching() || failure());
  }

  /**
   * Pre-empt the current fetch
   */
  function preempt() {
    batch(() => {
      setFetching();
      setFailure(false);
      preemptFetch?.();
    });
  }

  /**
   * Helper for checking if we've been pre-empted
   * @returns Function to check if we have been pre-empted
   */
  function newPreempted() {
    const channel = props.channel;
    let preempted = false;
    preemptFetch = () => {
      preempted = true;
    };

    return () => preempted || channel !== props.channel;
  }

  /**
   * Safely update messages by applying consistency checks
   * @param messagesArr Array of message arrays
   */
  function setMessagesSafely(...messagesArr: MessageInterface[][]) {
    setMessages(
      messagesArr.flat().toSorted((a, b) => b.id.localeCompare(a.id)),
    );
  }

  /**
   * Helper function to find the closest parent scroll container
   * @param el Element
   * @returns Element
   */
  function findScrollContainer(el: Element | null | undefined) {
    if (!el) {
      return null;
    } else if (["scroll", "auto"].includes(getComputedStyle(el).overflowY)) {
      return el;
    } else {
      return findScrollContainer(el.parentElement);
    }
  }

  return {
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
  };
}
