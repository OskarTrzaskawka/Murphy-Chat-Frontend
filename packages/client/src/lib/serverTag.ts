import type { User as APIUser, InviteResponse } from "@murphy/api";

import type { Client } from "./Client";
import { PublicChannelInvite } from "./classes/PublicInvite";
import type { Server } from "./classes/Server";

/** Pictures that a tag can have, `TagIcon` draws them */
export const TAG_ICONS = [
  "sword",
  "shield",
  "crown",
  "heart",
  "star",
  "flame",
  "drop",
  "leaf",
  "bolt",
  "moon",
  "sun",
  "skull",
  "ghost",
  "paw",
  "gem",
  "rocket",
  "mushroom",
  "note",
  "gamepad",
  "snowflake",
] as const;

export type TagIconName = (typeof TAG_ICONS)[number];

/** Short tag that members of a server can wear next to their name */
export type ServerTag = {
  /** Two to four letters or digits */
  text: string;
  icon: TagIconName;
  /** As `#rrggbb` */
  colour: string;
  /** Whether whoever sees the tag can join the server with it */
  open: boolean;
};

/** Tag that somebody wears, with the id of the server it comes from */
export type UserTag = ServerTag & { server: string };

/** Part of the API that the generated types don't know yet */
type TagApi = {
  put(path: `/servers/${string}/tag`, tag: ServerTag): Promise<unknown>;
  delete(path: `/servers/${string}/tag`): Promise<null>;
  get(
    path: `/servers/${string}/tag/${string}`,
  ): Promise<{ valid: boolean; available: boolean }>;
  get(path: `/invites/${string}`): Promise<InviteResponse>;
  put(path: "/users/@me/tag", data: { server: string }): Promise<APIUser>;
  patch(path: "/users/@me", data: { remove: string[] }): Promise<APIUser>;
};

const api = (client: Client) => client.api as unknown as TagApi;

export const isTagText = (text: string) => /^[\p{L}\p{N}]{2,4}$/u.test(text);

export const setServerTag = (client: Client, server: Server, tag: ServerTag) =>
  api(client).put(`/servers/${server.id}/tag`, tag);

export const removeServerTag = (client: Client, server: Server) =>
  api(client).delete(`/servers/${server.id}/tag`);

/** Each tag belongs to one server, so find out whether it is still free */
export const checkTag = (client: Client, server: Server, text: string) =>
  api(client).get(`/servers/${server.id}/tag/${encodeURIComponent(text)}`);

/** Find the server behind a tag, the way an invite does it */
export const fetchTagInvite = async (client: Client, tag: UserTag) =>
  PublicChannelInvite.from(
    client,
    await api(client).get(`/invites/~${encodeURIComponent(tag.text)}`),
  );

/**
 * Wear the tag of a server, or none
 */
export const wearTag = (client: Client, server?: Server) =>
  server
    ? api(client).put("/users/@me/tag", { server: server.id })
    : api(client).patch("/users/@me", { remove: ["Tag"] });

/**
 * The tag of a server has changed. Everybody who wears it has the new one, but
 * only the server itself sends an event.
 */
export function refreshWornTags(
  client: Client,
  serverId: string,
  tag?: ServerTag,
) {
  for (const user of client.users.toList()) {
    if (user.tag?.server === serverId)
      client.users.updateUnderlyingObject(
        user.id,
        "tag",
        tag && { ...tag, server: serverId },
      );
  }
}
