import type { Member as APIMember, User as APIUser } from "@murphy/api";

import type { Client } from "./Client";
import type { Server } from "./classes/Server";

type Change = Record<string, unknown>;

export type LoggedMessage = {
  author: string;
  content?: string;
  files: number;
};

/** What happened, with everything that any of the types may have */
export type AuditAction = {
  type: string;
  /** Rule of the automatic moderation */
  rule?: string;
  author?: string;
  channel?: string;
  user?: string;
  role?: string;
  name?: string;
  invite?: string;
  emoji?: string;
  webhook?: string;
  message?: string;
  content?: string;
  files?: number;
  count?: number;
  messages?: LoggedMessage[];
  before?: Change | string | string[];
  after?: Change | string | string[];
};

export type AuditEntry = {
  _id: string;
  user: string;
  target?: string;
  reason?: string;
  action: AuditAction;
};

/** What somebody may want to look for in the log */
export const AUDIT_GROUPS = {
  messages: [
    "Automod",
    "MessageDelete",
    "MessageEdit",
    "MessageBulkDelete",
    "MessagePin",
    "MessageUnpin",
  ],
  people: ["BanCreate", "BanDelete", "MemberKick", "MemberEdit"],
  channels: [
    "ChannelCreate",
    "ChannelEdit",
    "ChannelDelete",
    "ChannelRolePermissionsEdit",
    "InviteCreate",
    "InviteDelete",
    "WebhookCreate",
    "WebhookDelete",
  ],
  server: [
    "ServerEdit",
    "RoleCreate",
    "RoleEdit",
    "RoleDelete",
    "RolesReorder",
    "EmojiCreate",
    "EmojiUpdate",
    "EmojiDelete",
  ],
} as const;

export type AuditGroup = keyof typeof AUDIT_GROUPS;

/** Entries that are loaded at once */
export const AUDIT_PAGE = 50;

/**
 * Read the log of a server, newest first
 */
export async function fetchAuditLog(
  client: Client,
  server: Server,
  options: { group?: AuditGroup; user?: string; before?: string },
): Promise<AuditEntry[]> {
  const query = new URLSearchParams({ limit: String(AUDIT_PAGE) });
  if (options.user) query.set("user", options.user);
  if (options.before) query.set("before", options.before);
  if (options.group)
    for (const type of AUDIT_GROUPS[options.group]) query.append("type", type);

  const { baseURL, headers } = client.api.config;
  const response = await fetch(
    `${baseURL}/servers/${server.id}/audit_logs?${query}`,
    { headers: headers as Record<string, string> },
  );
  if (!response.ok) throw await response.text();

  const { audit_logs, users, members } = (await response.json()) as {
    audit_logs: AuditEntry[];
    users: APIUser[];
    members: APIMember[];
  };
  for (const user of users) client.users.getOrCreate(user._id, user);
  for (const member of members)
    client.serverMembers.getOrCreate(member._id, member);
  return audit_logs;
}
