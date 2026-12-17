import { createSignal } from "solid-js";

import type { Channel, Message } from "@murphy/lib";

/** The server deletes this many at once */
export const MAX_SELECTED = 100;

/** Older messages can't be deleted together, the server refuses them */
const MAX_AGE = 7 * 24 * 3600 * 1000;

type Selection = { channelId: string; ids: ReadonlySet<string> };

const [selection, setSelection] = createSignal<Selection>();

export { selection };

export const isSelecting = (channelId?: string) =>
  !!channelId && selection()?.channelId === channelId;

export const isSelected = (message: Message) =>
  !!selection()?.ids.has(message.id);

/** A minute less, so it doesn't turn too old while somebody is choosing */
export const isDeletable = (message: Message) =>
  Date.now() - +message.createdAt < MAX_AGE - 60_000;

export const stopSelecting = () => setSelection();

/** Start choosing messages with this one */
export const startSelecting = (message: Message) =>
  setSelection({
    channelId: message.channelId,
    ids: new Set(isDeletable(message) ? [message.id] : []),
  });

/** Add or take out a message */
export function toggleSelected(message: Message) {
  const current = selection();
  if (!current) return;
  const ids = new Set(current.ids);
  if (!ids.delete(message.id)) {
    if (ids.size >= MAX_SELECTED || !isDeletable(message)) return;
    ids.add(message.id);
  }
  setSelection({ ...current, ids });
}

/**
 * Find the newest messages of a channel, or only those of one person
 * @returns Ids of messages that can be deleted
 */
export async function newestMessages(
  channel: Channel,
  count: number,
  author?: string,
): Promise<string[]> {
  const found: string[] = [];
  let before: string | undefined;
  // with an author only some of the messages count, so look a bit further
  for (let page = 0; page < 10 && found.length < count; page++) {
    const messages = await channel.fetchMessages({
      limit: 100,
      before,
      sort: "Latest",
    });
    for (const message of messages) {
      if (!isDeletable(message)) return found;
      if (found.length < count && (!author || message.authorId === author))
        found.push(message.id);
    }
    if (messages.length < 100) break;
    before = messages[messages.length - 1].id;
  }
  return found;
}
