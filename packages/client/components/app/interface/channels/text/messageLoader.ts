import { Message as MessageInterface } from "@murphy/lib";
import { ListViewUpdate } from "@murphy/ui/components/utils/ListView";
import { batch } from "solid-js";
import type { useMessageEntries } from "./messageEntries";
import { type Props } from "./Messages";
import type { useMessageWindow } from "./messageWindow";

/**
 * Initial fetch limit
 */
const INITIAL_FETCH_LIMIT = 30;

/**
 * Fetch limit
 */
const FETCH_LIMIT = 50;

/**
 * Display limit
 */
const DISPLAY_LIMIT = 150;

/**
 * Functions that load more messages or jump to a place in the channel
 */
export function useMessageLoader(
  props: Props,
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
  }: Pick<
    ReturnType<typeof useMessageWindow>,
    | "cache"
    | "messages"
    | "setMessages"
    | "atStart"
    | "setStart"
    | "setAtEndFor"
    | "isAtEnd"
    | "setFetching"
    | "setFailure"
    | "collecting"
    | "listRef"
    | "canReadHistory"
    | "canFetch"
    | "preempt"
    | "newPreempted"
    | "setMessagesSafely"
    | "findScrollContainer"
  >,
  {
    messagesWithTail,
  }: Pick<ReturnType<typeof useMessageEntries>, "messagesWithTail">,
) {
  /**
   * Initial load subroutine
   * @param nearby Message we should load around (and then scroll to)
   */
  async function caseInitialLoad(nearby?: string) {
    // Pre-empt any fetches
    preempt();

    setFetching("initial");

    // Handle incoming pre-emptions
    const preempted = newPreempted();

    // Clear the messages list
    // NB. component does not remount on channel switch
    setMessages([]);

    // Set the initial position
    setStart(false);
    // Assume that nearby = not at end as most linked messages will be in the past
    setAtEndFor(nearby ? "" : props.channel.id);

    // Start collecting messages
    const collected: MessageInterface[] = [];
    collecting.messages = collected;

    try {
      // Fetch messages for channel
      let messages;

      const existingState = cache!.unmanage(props.channel);

      if (!canReadHistory()) {
        collecting.messages = undefined;
        batch(() => {
          setStart(true);
          setAtEndFor(props.channel.id);
          setFetching();
        });
        return;
      }

      const useExistingState = existingState && !nearby;

      if (useExistingState) {
        messages = existingState.messages;
      } else {
        messages = await props.channel
          .fetchMessagesWithUsers({ limit: INITIAL_FETCH_LIMIT, nearby })
          .then(({ messages }) => messages);
      }

      // Cancel if we've been pre-empted
      if (preempted()) {
        if (collecting.messages === collected) collecting.messages = undefined;
        return;
      }

      // Assume we are not at the end if we jumped to a message
      // NB. we set this late to not display the "jump to bottom" bar
      if (typeof nearby === "string") {
        setAtEndFor(
          // If the messages fetched include the latest message,
          // then we are at the end and mark the channel as such.
          messages.findIndex(
            (msg) => msg.id === props.channel.lastMessageId,
          ) !== -1
            ? props.channel.id
            : "",
        );
      }
      // Check if we're at the start of the conversation otherwise
      else if (!useExistingState && messages.length < INITIAL_FETCH_LIMIT) {
        setStart(true);
      }
      // Apply existing state if present
      else if (existingState) {
        setStart(existingState.atStart);
        setAtEndFor(existingState.atEnd ? props.channel.id : "");
      }

      // Merge list with any new ones that have come in if we are at the end
      if (isAtEnd()) {
        const knownIds = new Set(collected.map((x) => x.id));
        setMessagesSafely(
          collected,
          messages.filter((x) => !knownIds.has(x.id)),
        );
      }
      // Otherwise just replace the whole list
      else {
        setMessages(messages);
      }

      // Stop collecting messages
      if (collecting.messages === collected) collecting.messages = undefined;

      // Mark as fetching has ended
      setFetching();

      // If we're not at the end, restore scroll position
      if (existingState && !existingState.atEnd) {
        setTimeout(() =>
          findScrollContainer(listRef())?.scrollTo({
            top: existingState.scrollTop!,
            behavior: "instant",
          }),
        );
      }
      // Or... reset scroll to the end
      else if (isAtEnd()) {
        setTimeout(() =>
          findScrollContainer(listRef())?.scrollTo({
            top: 9999999,
            behavior: "instant",
          }),
        );
      }
    } catch {
      if (preempted()) return;

      // Keep track of any failures (and allow retry / other actions)
      setFailure(true);
      setFetching();
    }
  }

  /**
   * Fetch upwards from current position
   */
  async function caseFetchUpwards(): Promise<ListViewUpdate | undefined> {
    // Pre-conditions:
    // - Must not already be at the start
    // - Must not already be fetching (or otherwise the fetch must have failed)
    if (atStart() || !canFetch()) return;

    // In-case initial load failed and left us with an empty message list
    if (messages().length === 0) {
      caseInitialLoad(props.highlightedMessageId());
      return;
    }

    // Indicate we are fetching upwards
    setFetching("upwards");

    // Handle incoming pre-emptions
    const preempted = newPreempted();

    try {
      // Fetch messages for channel
      const result = await props.channel.fetchMessagesWithUsers({
        limit: FETCH_LIMIT,
        // Take the id of the oldest message currently fetched
        before: messages().slice(-1)[0].id,
      });

      // Cancel if we've been pre-empted
      if (preempted()) return;

      // If it's less than we expected, we are at the start
      if (result.messages.length < FETCH_LIMIT) {
        setStart(true);
      }

      // Prepend messages if we received any
      if (result.messages.length) {
        // Calculate how much we need to cut off the other end
        const tooManyBy = Math.max(
          0,
          result.messages.length + messages().length - DISPLAY_LIMIT,
        );

        // If it's at least one element, we are no longer at the end
        if (tooManyBy > 0) {
          setAtEndFor("");
        }

        const msgs = messages();
        return {
          scrollAnchorId: msgs[msgs.length - 1].id,
          commitToDOM() {
            // The list may hold off committing until scrolling settles
            if (preempted()) return;

            setMessagesSafely(messages(), result.messages);

            if (tooManyBy) {
              setMessages((prev) => {
                return prev.slice(tooManyBy);
              });
            }

            setFetching();
          },
        };
      } else {
        setFetching();
      }
    } catch {
      if (preempted()) return;

      // Keep track of any failures (and allow retry / other actions)
      setFailure(true);
      setFetching();
    }
  }

  /**
   * Fetch downwards from current position
   */
  async function caseFetchDownwards(): Promise<ListViewUpdate | undefined> {
    // Pre-conditions:
    // - Must not already be at the end
    // - Must not already be fetching (or otherwise the fetch must have failed)
    if (isAtEnd() || !canFetch()) return;

    // In-case initial load failed and left us with an empty message list
    if (messages().length === 0) {
      caseInitialLoad(props.highlightedMessageId());
      return;
    }

    // Indicate we are fetching downwards
    setFetching("downwards");

    // Handle incoming pre-emptions
    const preempted = newPreempted();

    try {
      // Fetch messages after the newest message we have
      const result = await props.channel.fetchMessagesWithUsers({
        limit: FETCH_LIMIT,
        after: messages()[0].id,
        sort: "Oldest",
      });

      // Cancel if we've been pre-empted
      if (preempted()) return;

      // If it's less than we expected, we are at the end
      if (result.messages.length < FETCH_LIMIT) {
        setAtEndFor(props.channel.id);
      }

      // If we received any messages at all, append them to the bottom
      if (result.messages.length) {
        // Calculate how much we need to cut off the other end
        const tooManyBy = Math.max(
          0,
          result.messages.length + messages().length - DISPLAY_LIMIT,
        );

        // If it's at least one element, we are no longer at the start
        if (tooManyBy > 0) {
          setStart(false);
        }

        return {
          scrollAnchorId: messages()[0].id,
          commitToDOM() {
            // The list may hold off committing until scrolling settles
            if (preempted()) return;

            setMessages(() => {
              return [...result.messages.reverse(), ...messages()];
            });

            if (tooManyBy) {
              setMessages((prev) => prev.slice(0, -tooManyBy));
            }

            setFetching();
          },
        };
      } else {
        // Mark as fetching has ended
        setFetching();
      }
    } catch {
      if (preempted()) return;

      // Keep track of any failures (and allow retry / other actions)
      setFailure(true);
      setFetching();
    }
  }

  /**
   * Jump to the present messages
   */
  async function caseJumpToBottom() {
    if (!canReadHistory()) return;

    // Scroll to the bottom if we're already at the end
    // Scroll the list itself, scrollIntoView drags the page up on iOS
    if (isAtEnd()) {
      // The list is reversed, so 0 is the bottom
      const el = findScrollContainer(listRef());
      el?.scrollTo({ top: 0, behavior: "smooth" });
    }
    // Otherwise fetch present messages
    else {
      // Pre-empty any fetches
      preempt();
      setFetching("jump_end");

      // Handle incoming pre-emptions
      const preempted = newPreempted();

      // Start collecting messages
      const collected: MessageInterface[] = [];
      collecting.messages = collected;

      try {
        // Fetch messages for channel
        const { messages } = await props.channel.fetchMessagesWithUsers({
          limit: FETCH_LIMIT,
        });

        // Cancel if we've been pre-empted
        if (preempted()) {
          if (collecting.messages === collected)
            collecting.messages = undefined;
          return;
        }

        // Check if we're at the start of the conversation
        // NB. this may be counter-intuitive because we are in history but,
        //     this could be a very rare edge case for large moderation actions
        if (messages.length < FETCH_LIMIT) {
          setStart(true);
        } else {
          setStart(false);
        }

        // Indicate we are at the end now
        setAtEndFor(props.channel.id);

        // Merge list with any new ones that have come in
        const knownIds = new Set(collected.map((x) => x.id));
        setMessagesSafely(
          collected,
          messages.filter((x) => !knownIds.has(x.id)),
        );

        // Stop collecting messages
        if (collecting.messages === collected) collecting.messages = undefined;

        // Animate scroll to bottom
        setTimeout(() => {
          const el = findScrollContainer(listRef());
          // The list is reversed, so 0 is the bottom and the top is negative
          el?.scrollTo({ top: -el.scrollHeight, behavior: "instant" });

          setTimeout(() => {
            el?.scrollTo({ top: 0, behavior: "smooth" });

            // Mark as fetching has ended
            setFetching();
          });
        });
      } catch {
        if (preempted()) return;

        // Keep track of any failures (and allow retry / other actions)
        setFailure(true);
        setFetching();
      }
    }
  }

  /**
   * Jump to a given message
   * @param messageId Message Id
   */
  async function caseJumpToMessage(messageId: string) {
    if (!canReadHistory()) return;

    /**
     * Scroll to the nearest message (to the id) in history
     */
    const scrollToNearestMessage = () => {
      const entries = messagesWithTail();

      // ULIDs sort by time, so take the first message at or after the id
      let index = entries.findIndex(
        (entry) =>
          entry.t === 0 && entry.message.id.localeCompare(messageId) >= 0,
      );

      // Everything is older than the id, so fall back to the newest message
      if (index === -1) {
        index = entries.findLastIndex((entry) => entry.t === 0);
      }

      if (index === -1) return;

      const target = listRef()!.children[index + (atStart() ? 1 : 0)];
      const el = findScrollContainer(listRef());
      if (!target || !el) return;

      const offset =
        target.getBoundingClientRect().top -
        el.getBoundingClientRect().top +
        el.scrollTop;

      el.scrollTo({
        top: offset - el.clientHeight / 2 + target.clientHeight / 2,
        behavior: "smooth",
      });
    };

    if (messages().find((message) => message.id === messageId)) {
      scrollToNearestMessage();
      return;
    }

    // Pre-empty any fetches
    preempt();
    setFetching("jump_msg");

    // Handle incoming pre-emptions
    const preempted = newPreempted();

    try {
      // Fetch messages for channel
      const { messages } = await props.channel.fetchMessagesWithUsers({
        limit: FETCH_LIMIT,
        nearby: messageId,
      });

      // Cancel if we've been pre-empted
      if (preempted()) return;

      // Assume we are somewhere in history
      // NB. we could be clever here, but best not to be
      setStart(false);
      setAtEndFor("");

      // Replace the messages
      setMessagesSafely(messages);

      setTimeout(() => {
        // Scroll to the message
        scrollToNearestMessage();

        // Mark as fetching has ended
        setTimeout(() => {
          setFetching();
        }, 300 /* probably long enough for scroll to finish */);
      });
    } catch {
      if (preempted()) return;

      // Keep track of any failures (and allow retry / other actions)
      setFailure(true);
      setFetching();
    }
  }

  return {
    caseInitialLoad,
    caseFetchUpwards,
    caseFetchDownwards,
    caseJumpToBottom,
    caseJumpToMessage,
  };
}
