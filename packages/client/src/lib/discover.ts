import type { File as APIFile } from "@murphy/api";

import type { Client } from "./Client";
import type { ServerTag } from "./serverTag";

/** What a server in the public list is about */
export const SERVER_CATEGORIES = [
  "Community",
  "Gaming",
  "Music",
  "Entertainment",
  "Art",
  "Technology",
  "Education",
  "Support",
  "Other",
] as const;

export type ServerCategory = (typeof SERVER_CATEGORIES)[number];

/** How a server appears in the public list */
export type ServerListing = {
  category: ServerCategory;
  /** Language that people write in, as two letters */
  language: string;
  tags: string[];
};

/** What is missing before a server can be in the public list */
export type ServerListingStatus = {
  listed: boolean;
  qualifies: boolean;
  banned: boolean;
  has_icon: boolean;
  has_description: boolean;
  members: number;
  members_needed: number;
  days: number;
  days_needed: number;
};

export type ListedServer = ServerListing & {
  _id: string;
  name: string;
  description: string;
  icon: APIFile;
  banner?: APIFile | null;
  members: number;
  online: number;
  premium: boolean;
  official: boolean;
  tag?: ServerTag;
};

export type ServerListQuery = {
  query?: string;
  category?: ServerCategory;
  language?: string;
  order?: "Popular" | "Active" | "New";
  skip?: number;
};

/** Part of the API that the generated types don't know yet */
type DiscoverApi = {
  get(
    path: "/discover/servers",
    query: ServerListQuery,
  ): Promise<{ servers: ListedServer[]; total: number }>;
  get(path: `/servers/${string}/discover`): Promise<ServerListingStatus>;
  put(
    path: `/servers/${string}/discover`,
    listing: ServerListing,
  ): Promise<ServerListingStatus>;
  put(
    path: `/servers/${string}/address`,
    data: { address: string },
  ): Promise<unknown>;
  delete(path: `/servers/${string}/${"discover" | "address"}`): Promise<null>;
};

const api = (client: Client) => client.api as unknown as DiscoverApi;

/**
 * Look through the public list of servers
 */
export const listServers = (client: Client, query: ServerListQuery) =>
  api(client).get("/discover/servers", query);

/**
 * Join a server from the public list
 * @returns Where to go next
 */
export async function joinListedServer(client: Client, id: string) {
  const known = client.servers.get(id);
  if (known) return known.path;

  const joined = await client.api.post(`/invites/${id as ""}`);
  if (joined.type !== "Server") throw new Error("not a server");
  for (const channel of joined.channels)
    client.channels.getOrCreate(channel._id, channel);
  return client.servers.getOrCreate(joined.server._id, joined.server, true)
    .path;
}

export const fetchListing = (client: Client, id: string) =>
  api(client).get(`/servers/${id}/discover`);

export const addListing = (
  client: Client,
  id: string,
  listing: ServerListing,
) => api(client).put(`/servers/${id}/discover`, listing);

export const removeListing = (client: Client, id: string) =>
  api(client).delete(`/servers/${id}/discover`);

export const setAddress = (client: Client, id: string, address: string) =>
  api(client).put(`/servers/${id}/address`, { address });

export const removeAddress = (client: Client, id: string) =>
  api(client).delete(`/servers/${id}/address`);
