import type { Client } from "./Client";
import type { Server } from "./classes/Server";

/** Channel or role on the welcome screen */
export type WelcomeItem = {
  id: string;
  /** The character, or `:id:` of a custom emoji */
  emoji: string;
  text: string;
};

/** What new members see first */
export type ServerWelcome = {
  text: string;
  channels: WelcomeItem[];
  /** Roles that members give themselves */
  roles: WelcomeItem[];
};

/** What is kept out of a server automatically */
export type ServerAutomod = {
  spam: boolean;
  invites: boolean;
  links: boolean;
  allowed_links: string[];
  words: string[];
  /** Mentions in one message, 0 for any number */
  mentions: number;
  raid: boolean;
  /** Minutes, 0 to only refuse the message */
  timeout: number;
  exempt_roles: string[];
  exempt_channels: string[];
};

/** Part of the API that the generated types don't know yet */
type CareApi = {
  get(path: `/servers/${string}/automod`): Promise<ServerAutomod>;
  put(
    path: `/servers/${string}/automod`,
    rules: ServerAutomod,
  ): Promise<ServerAutomod>;
  put(
    path: `/servers/${string}/welcome`,
    welcome: ServerWelcome,
  ): Promise<unknown>;
  put(path: `/servers/${string}/welcome/roles/${string}`): Promise<unknown>;
  delete(path: `/servers/${string}/welcome`): Promise<unknown>;
  delete(path: `/servers/${string}/welcome/roles/${string}`): Promise<unknown>;
};

const api = (client: Client) => client.api as unknown as CareApi;

export const fetchAutomod = (client: Client, server: Server) =>
  api(client).get(`/servers/${server.id}/automod`);

export const saveAutomod = (
  client: Client,
  server: Server,
  rules: ServerAutomod,
) => api(client).put(`/servers/${server.id}/automod`, rules);

export const saveWelcome = (
  client: Client,
  server: Server,
  welcome: ServerWelcome,
) => api(client).put(`/servers/${server.id}/welcome`, welcome);

export const removeWelcome = (client: Client, server: Server) =>
  api(client).delete(`/servers/${server.id}/welcome`);

/** Take one of the offered roles, or give it back */
export const toggleOwnRole = (
  client: Client,
  server: Server,
  role: string,
  wanted: boolean,
) =>
  api(client)[wanted ? "put" : "delete"](
    `/servers/${server.id}/welcome/roles/${role}`,
  );

/** Roles with any of these can't be offered, the server refuses them */
const POWERS = [
  "ManageServer",
  "ManageChannel",
  "ManagePermissions",
  "ManageRole",
  "ManageCustomisation",
  "KickMembers",
  "BanMembers",
  "TimeoutMembers",
  "AssignRoles",
  "ManageNicknames",
  "RemoveAvatars",
  "ManageMessages",
  "ManageWebhooks",
  "ViewAuditLogs",
  "MentionEveryone",
] as const;

/** Roles that nobody gets power over others with */
export const harmlessRoles = (
  server: Server,
  bits: Record<string, bigint | number>,
) =>
  server.orderedRoles.filter(
    (role) =>
      !role.owner &&
      POWERS.every((power) => !(role.permissions.a & BigInt(bits[power]))),
  );
