import type { Client } from "./Client";
import type { Channel } from "./classes/Channel";
import type { Server } from "./classes/Server";

/** What makes a channel a thread */
export type Thread = {
  /** Channel that it is in */
  channel: string;
  /** Message that it is about */
  message?: string;
  /** Who started it */
  author: string;
  /** Who closed it */
  closed_by?: string;
};

/** Threads that nobody wrote in for this long leave the list of channels */
const QUIET = 3 * 24 * 60 * 60_000;

/** Most threads below one channel */
const SHOWN = 5;

/** Part of the API that the generated types don't know yet */
type ThreadApi = {
  post(
    path: `/channels/${string}/threads`,
    data: { name: string; message?: string },
  ): Promise<Parameters<Client["channels"]["getOrCreate"]>[1]>;
  patch(path: `/channels/${string}`, data: object): Promise<unknown>;
};

const api = (client: Client) => client.api as unknown as ThreadApi;

/**
 * Start a thread, or a post in a forum
 */
export async function startThread(
  client: Client,
  channel: Channel,
  name: string,
  message?: string,
) {
  const data = await api(client).post(`/channels/${channel.id}/threads`, {
    name,
    message,
  });
  const thread = client.channels.getOrCreate(data._id, data);
  channel.server?.channelIds.add(thread.id);
  return thread;
}

/**
 * Close a thread or open it again
 */
export async function setThreadClosed(
  client: Client,
  thread: Channel,
  closed: boolean,
) {
  await api(client).patch(`/channels/${thread.id}`, { archived: closed });
  client.channels.updateUnderlyingObject(thread.id, "thread", {
    ...thread.thread!,
    closed_by: closed ? client.user!.id : undefined,
  });
}

/** Time of the last message in milliseconds, or of when it was started */
export function lastActivity(thread: Channel) {
  return +timeOf(thread.lastMessageId ?? thread.id);
}

const ENCODING = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function timeOf(id: string) {
  return [...id.slice(0, 10)].reduce(
    (time, letter) => time * 32 + ENCODING.indexOf(letter),
    0,
  );
}

/**
 * Threads of a channel, the one with the newest message first
 */
export function threadsOf(server: Server | undefined, channelId: string) {
  return (server?.threads ?? [])
    .filter((thread) => thread.thread!.channel === channelId)
    .sort((a, b) => lastActivity(b) - lastActivity(a));
}

/**
 * Threads that are worth showing below their channel
 */
export function threadsInList(
  channel: Channel,
  current: string | undefined,
  now = Date.now(),
) {
  const self = channel.server?.member?.id.user;
  let shown = 0;
  return threadsOf(channel.server, channel.id).filter((thread) => {
    if (thread.id === current || thread.mentions?.size) return true;
    if (thread.thread!.closed_by || now - lastActivity(thread) > QUIET)
      return false;
    // a forum would fill the list, so only the own posts are there
    if (channel.isForum && thread.thread!.author !== self) return false;
    return ++shown <= SHOWN;
  });
}

/**
 * Whether somebody may rename and close a thread
 */
export function canTend(client: Client, thread: Channel) {
  const self = client.user?.id;
  const closer = thread.thread?.closed_by;
  return (
    thread.havePermission("ManageChannel") ||
    (thread.thread?.author === self && (!closer || closer === self))
  );
}
