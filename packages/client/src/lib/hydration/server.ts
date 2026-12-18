import type {
  Server as APIServer,
  Category,
  SystemMessageChannels,
} from "@murphy/api";
import { ReactiveMap } from "@solid-primitives/map";
import { ReactiveSet } from "@solid-primitives/set";

import { File } from "../classes/File.js";
import { ServerRole } from "../classes/ServerRole.js";
import type { Client } from "../Client.js";
import type { ServerListing } from "../discover.js";
import type { ServerSound } from "../planned";
import type { ServerWelcome } from "../serverCare.js";
import type { ServerTag } from "../serverTag.js";

import type { Hydrate } from "./index.js";

export type HydratedServer = {
  id: string;
  ownerId: string;

  name: string;
  description?: string;

  icon?: File;
  banner?: File;

  channelIds: ReactiveSet<string>;
  categories?: Category[];

  systemMessages?: SystemMessageChannels;
  roles: ReactiveMap<string, ServerRole>;
  defaultPermissions: bigint;

  flags: ServerFlags;
  analytics: boolean;
  discoverable: boolean;
  nsfw: boolean;
  premiumUntil?: Date;
  /** Custom address that works as an invite */
  address?: string;
  /** How it appears in the public list */
  listing?: ServerListing;
  /** Tag that members can wear, while there is Premium */
  tag?: ServerTag;
  /** What new members see first */
  welcome?: ServerWelcome;
  sounds: ServerSound[];
  approximateMemberCount: number;
};

export const serverHydration: Hydrate<APIServer, HydratedServer> = {
  keyMapping: {
    _id: "id",
    owner: "ownerId",
    channels: "channelIds",
    system_messages: "systemMessages",
    default_permissions: "defaultPermissions",
    premium_until: "premiumUntil",
    approximate_member_count: "approximateMemberCount",
  },
  functions: {
    id: (server) => server._id,
    ownerId: (server) => server.owner,
    name: (server) => server.name,
    description: (server) => server.description!,
    channelIds: (server) => new ReactiveSet(server.channels),
    categories: (server) => server.categories ?? [],
    systemMessages: (server) => server.system_messages ?? {},
    roles: (server, ctx) =>
      new ReactiveMap(
        Object.keys(server.roles!).map((id) => [
          id,
          new ServerRole(ctx as Client, server._id, id, server.roles![id]),
        ]),
      ),
    defaultPermissions: (server) => BigInt(server.default_permissions),
    icon: (server, ctx) => new File(ctx as Client, server.icon!),
    banner: (server, ctx) => new File(ctx as Client, server.banner!),
    flags: (server) => server.flags!,
    analytics: (server) => server.analytics || false,
    discoverable: (server) => server.discoverable || false,
    nsfw: (server) => server.nsfw || false,
    premiumUntil: (server) => new Date(server.premium_until as string),
    address: (server) => (server as { address?: string }).address,
    listing: (server) => (server as { listing?: ServerListing }).listing,
    tag: (server) => (server as { tag?: ServerTag }).tag,
    sounds: (server) => (server as { sounds?: ServerSound[] }).sounds ?? [],
    welcome: (server) => (server as { welcome?: ServerWelcome }).welcome,
    approximateMemberCount: (server) => server.approximate_member_count ?? 0,
  },
  initialHydration: () => ({
    channelIds: new ReactiveSet(),
    roles: new ReactiveMap(),
  }),
};

/**
 * Flags attributed to servers
 */
export enum ServerFlags {
  Official = 1,
  Verified = 2,
}
