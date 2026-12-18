import { useLingui } from "@lingui/solid/macro";

import { useClient } from "@murphy/client";
import type { AuditAction } from "@murphy/lib/auditLog";

/** Symbol for each thing in the log */
export const AUDIT_ICONS: Record<string, string> = {
  Automod: "shield",
  MessageDelete: "delete",
  MessageEdit: "edit",
  MessageBulkDelete: "delete_sweep",
  MessagePin: "keep",
  MessageUnpin: "keep_off",
  BanCreate: "gavel",
  BanDelete: "lock_open",
  MemberKick: "person_remove",
  MemberEdit: "manage_accounts",
  ChannelCreate: "add_comment",
  ChannelEdit: "tune",
  ChannelDelete: "delete",
  ChannelRolePermissionsEdit: "key",
  InviteCreate: "person_add",
  InviteDelete: "link_off",
  WebhookCreate: "webhook",
  WebhookDelete: "webhook",
  ServerEdit: "dns",
  RoleCreate: "flag",
  RoleEdit: "flag",
  RoleDelete: "flag",
  RolesReorder: "swap_vert",
  EmojiCreate: "mood",
  EmojiUpdate: "mood",
  EmojiDelete: "mood",
};

/** Things that somebody took away from others stand out */
export const isSevere = (type: string) =>
  ["BanCreate", "MemberKick", "ChannelDelete", "RoleDelete"].includes(type);

/**
 * Sentences for the log of a server, whoever did it stands in front of them
 */
export function useAuditSentences() {
  const { t } = useLingui();
  const client = useClient();

  const person = (id?: string) => {
    const user = id ? client().users.get(id) : undefined;
    return user ? `@${user.username}` : t`somebody`;
  };
  const channel = (id?: string) => {
    const found = id ? client().channels.get(id) : undefined;
    return found ? `#${found.name}` : t`a deleted channel`;
  };

  function sentence(action: AuditAction, by: string): string {
    const name = action.name ?? "";
    switch (action.type) {
      case "MessageDelete":
        return action.author === by
          ? t`deleted their own message in ${channel(action.channel)}`
          : t`deleted a message by ${person(action.author)} in ${channel(action.channel)}`;
      case "Automod":
        switch (action.rule) {
          case "Spam":
            return t`was stopped for spam in ${channel(action.channel)}`;
          case "Invites":
            return t`tried to send an invite in ${channel(action.channel)}`;
          case "Links":
            return t`tried to send a link in ${channel(action.channel)}`;
          case "Words":
            return t`used a forbidden word in ${channel(action.channel)}`;
          case "Mentions":
            return t`mentioned too many people in ${channel(action.channel)}`;
          default:
            return t`joined together with many others, so joining was paused for 10 minutes`;
        }
      case "MessageEdit":
        return t`edited their message in ${channel(action.channel)}`;
      case "MessageBulkDelete":
        return t`deleted many messages in ${channel(action.channel)}, ${action.count} in total`;
      case "MessagePin":
        return t`pinned a message by ${person(action.author)} in ${channel(action.channel)}`;
      case "MessageUnpin":
        return t`unpinned a message by ${person(action.author)} in ${channel(action.channel)}`;
      case "BanCreate":
        return t`banned ${person(action.user)}`;
      case "BanDelete":
        return t`lifted the ban of ${person(action.user)}`;
      case "MemberKick":
        return t`removed ${person(action.user)} from the server`;
      case "MemberEdit":
        return t`changed ${person(action.user)}`;
      case "ChannelCreate":
        return t`created the channel #${name}`;
      case "ChannelEdit":
        return t`changed the channel ${channel(action.channel)}`;
      case "ChannelDelete":
        return t`deleted the channel #${name}`;
      case "ChannelRolePermissionsEdit":
        return t`changed permissions in ${channel(action.channel)}`;
      case "InviteCreate":
        return t`created the invite ${action.invite}`;
      case "InviteDelete":
        return t`deleted the invite ${action.invite}`;
      case "WebhookCreate":
        return t`created the webhook ${name}`;
      case "WebhookDelete":
        return t`deleted the webhook ${name}`;
      case "ServerEdit":
        return t`changed the server`;
      case "RoleCreate":
        return t`created the role ${name}`;
      case "RoleEdit":
        return t`changed a role`;
      case "RoleDelete":
        return t`deleted the role ${name}`;
      case "RolesReorder":
        return t`changed the order of the roles`;
      case "EmojiCreate":
        return t`added the emoji ${name}`;
      case "EmojiUpdate":
        return t`changed an emoji`;
      case "EmojiDelete":
        return t`deleted the emoji ${name}`;
      default:
        return action.type;
    }
  }

  /** What a field of a channel, a role, a member or the server is called */
  function field(key: string): string {
    const names: Record<string, string> = {
      name: t`Name`,
      nickname: t`Nickname`,
      description: t`Description`,
      icon: t`Icon`,
      avatar: t`Avatar`,
      banner: t`Banner`,
      colour: t`Colour`,
      roles: t`Roles`,
      timeout: t`Timeout`,
      hoist: t`Shown separately`,
      rank: t`Order`,
      nsfw: t`Only for adults`,
      slowmode: t`Slowmode`,
      permissions: t`Permissions`,
      default_permissions: t`Permissions`,
      role_permissions: t`Permissions`,
      categories: t`Categories`,
      system_messages: t`System messages`,
      tag: t`Server tag`,
      welcome: t`Welcome screen`,
      owner: t`Owner`,
      discoverable: t`Public list`,
    };
    return names[key] ?? key;
  }

  /** Short text for a value, or nothing if it would not tell anything */
  function value(of: unknown): string | undefined {
    if (of === undefined || of === null || of === "") return "—";
    if (typeof of === "boolean") return of ? t`Yes` : t`No`;
    if (typeof of === "string") {
      const role = client()
        .servers.toList()
        .flatMap((server) => server.roles.get(of) ?? [])[0];
      return role?.name ?? of;
    }
    if (typeof of === "number") return String(of);
    if (Array.isArray(of) && of.every((item) => typeof item === "string"))
      return of.map(value).join(", ") || "—";
    if (typeof of === "object" && "text" in of) return String(of.text);
    return undefined;
  }

  return { person, sentence, field, value };
}
