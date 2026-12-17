import type { File as APIFile } from "@murphy/api";

import type { Client } from "./Client";

/** What a bot in the public list does */
export const BOT_CATEGORIES = [
  "Moderation",
  "Music",
  "Fun",
  "Games",
  "Utility",
  "Social",
  "Other",
] as const;

export type BotCategory = (typeof BOT_CATEGORIES)[number];

/** How a bot appears in the public list */
export type BotListing = {
  category: BotCategory;
  description: string;
  /** Languages that it speaks, as two letters */
  languages: string[];
  tags: string[];
};

/** What is missing before a bot can be in the public list */
export type BotListingStatus = {
  listed: boolean;
  qualifies: boolean;
  banned: boolean;
  public: boolean;
  has_avatar: boolean;
  servers: number;
  servers_needed: number;
  /** Whether somebody on our team has checked it */
  verified: boolean;
  /** What waits for somebody to check it */
  request?: BotListing;
  /** Why the last request was turned down */
  answer?: string;
  listing?: BotListing;
};

export type ListedBot = BotListing & {
  _id: string;
  name: string;
  avatar: APIFile;
  banner?: APIFile | null;
  servers: number;
  online: boolean;
  official: boolean;
};

export type BotListQuery = {
  query?: string;
  category?: BotCategory;
  language?: string;
  newest?: boolean;
  skip?: number;
};

/** Part of the API that the generated types don't know yet */
type BotListApi = {
  get(
    path: "/discover/bots",
    query: BotListQuery,
  ): Promise<{ bots: ListedBot[]; total: number }>;
  get(path: `/bots/${string}/discover`): Promise<BotListingStatus>;
  put(
    path: `/bots/${string}/discover`,
    listing: BotListing,
  ): Promise<BotListingStatus>;
  delete(path: `/bots/${string}/discover`): Promise<null>;
};

const api = (client: Client) => client.api as unknown as BotListApi;

/**
 * Look through the public list of bots
 */
export const listBots = (client: Client, query: BotListQuery) =>
  api(client).get("/discover/bots", query);

export const fetchBotListing = (client: Client, id: string) =>
  api(client).get(`/bots/${id}/discover`);

export const addBotListing = (
  client: Client,
  id: string,
  listing: BotListing,
) => api(client).put(`/bots/${id}/discover`, listing);

export const removeBotListing = (client: Client, id: string) =>
  api(client).delete(`/bots/${id}/discover`);
