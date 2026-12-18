import type { Message as APIMessage, DataMessageSearch } from "@murphy/api";

import type { Client } from "./Client";
import type { Channel } from "./classes/Channel";
import type { Server } from "./classes/Server";

/** Something that happens in a server at some point, times in milliseconds */
export type ServerEvent = {
  _id: string;
  server: string;
  creator: string;
  name: string;
  description: string;
  starts_at: number;
  ends_at?: number;
  channel?: string;
  place?: string;
  weekly: boolean;
  /** How many people want to come */
  interested: number;
  going: boolean;
};

export type DataServerEvent = Pick<
  ServerEvent,
  | "name"
  | "description"
  | "starts_at"
  | "ends_at"
  | "channel"
  | "place"
  | "weekly"
>;

/** Message that is sent later */
export type ScheduledMessage = {
  _id: string;
  channel: string;
  content: string;
  replies: { id: string; mention: boolean }[];
  at: number;
  /** Why it could not be sent */
  error?: string;
};

/** Short sound that can be played in calls */
export type ServerSound = {
  id: string;
  name: string;
  emoji: string;
  file: string;
};

export type SearchFilters = Omit<DataMessageSearch, "include_users"> & {
  author?: string;
  has?: "File" | "Image" | "Video" | "Sound" | "Link";
};

/** Part of the API that the generated types don't know yet */
type PlannedApi = {
  get(path: `/servers/${string}/events`): Promise<ServerEvent[]>;
  get(path: "/users/@me/scheduled"): Promise<ScheduledMessage[]>;
  put(path: string, data?: object): Promise<ServerEvent>;
  post(path: `/servers/${string}/events`, data: object): Promise<ServerEvent>;
  post(
    path: `/channels/${string}/schedule`,
    data: object,
  ): Promise<ScheduledMessage>;
  post(
    path: `/channels/${string}/messages/${string}/translate`,
    data: { to: string },
  ): Promise<{ text: string; from: string }>;
  post(
    path: `/servers/${string}/search`,
    data: object,
  ): Promise<{
    messages: APIMessage[];
    users: { _id: string }[];
    members?: { _id: object }[];
  }>;
  post(path: string, data?: object): Promise<unknown>;
  delete(path: string): Promise<unknown>;
};

const api = (client: Client) => client.api as unknown as PlannedApi;

export const fetchEvents = (client: Client, server: Server) =>
  api(client).get(`/servers/${server.id}/events`);

export const saveEvent = (
  client: Client,
  server: Server,
  data: DataServerEvent,
  id?: string,
) =>
  id
    ? api(client).put(`/servers/${server.id}/events/${id}`, data)
    : api(client).post(`/servers/${server.id}/events`, data);

export const deleteEvent = (client: Client, event: ServerEvent) =>
  api(client).delete(`/servers/${event.server}/events/${event._id}`);

export const setGoing = (client: Client, event: ServerEvent, going: boolean) =>
  api(client)[going ? "put" : "delete"](
    `/servers/${event.server}/events/${event._id}/interest`,
  );

export const fetchScheduled = (client: Client) =>
  api(client).get("/users/@me/scheduled");

export const scheduleMessage = (
  client: Client,
  channel: Channel,
  data: Pick<ScheduledMessage, "content" | "replies" | "at">,
) => api(client).post(`/channels/${channel.id}/schedule`, data);

export const deleteScheduled = (client: Client, id: string) =>
  api(client).delete(`/users/@me/scheduled/${id}`);

export const translateMessage = (
  client: Client,
  channel: string,
  message: string,
  to: string,
) =>
  api(client).post(`/channels/${channel}/messages/${message}/translate`, {
    to,
  });

/**
 * Search all channels of a server that can be read
 */
export async function searchServer(
  client: Client,
  server: Server,
  filters: SearchFilters,
) {
  const data = await api(client).post(`/servers/${server.id}/search`, {
    ...filters,
    include_users: true,
  });
  for (const user of data.users)
    client.users.getOrCreate(user._id, user as never);
  for (const member of data.members ?? [])
    client.serverMembers.getOrCreate(member._id as never, member as never);
  return data.messages.map((message) =>
    client.messages.getOrCreate(message._id, message),
  );
}

export const addSound = (
  client: Client,
  server: Server,
  data: Omit<ServerSound, "id">,
) => api(client).post(`/servers/${server.id}/sounds`, data);

export const removeSound = (client: Client, server: Server, id: string) =>
  api(client).delete(`/servers/${server.id}/sounds/${id}`);

export const playSound = (client: Client, channel: Channel, id: string) =>
  api(client).post(`/channels/${channel.id}/sounds/${id}`);

type SoundPlayed = { id: string; user: string; sound: ServerSound };

const listeners = new Set<(event: SoundPlayed) => void>();

/**
 * Hear about sounds that people play in calls
 * @returns Function to stop
 */
export function onSoundPlayed(listener: (event: SoundPlayed) => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Tell everybody who listens about a sound */
export const soundPlayed = (event: SoundPlayed) =>
  listeners.forEach((listener) => listener(event));

/** Value for a field with a date and time, in the time zone of the device */
export function toLocalInput(time: number) {
  const date = new Date(time);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

/** Time from a field with a date and time, in milliseconds */
export const fromLocalInput = (value: string) => +new Date(value);
