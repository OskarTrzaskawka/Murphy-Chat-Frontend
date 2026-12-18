import { batch } from "solid-js";

import type {
  APIRoutes,
  Server as APIServer,
  AllMemberResponse,
  AuditLogEntry,
  BannedUser,
  DataBanCreate,
  DataCreateEmoji,
  DataCreateServerChannel,
  DataEditRole,
  DataEditServer,
  DiscoverRequest,
  Override,
  Role,
} from "@murphy/api";

import { hydrate } from "../hydration/index.js";
import { HydratedServerMember } from "../hydration/serverMember.js";
import { HydratedUser } from "../hydration/user.js";

import type { Channel } from "./Channel.js";
import type { Emoji } from "./Emoji.js";
import { ChannelInvite } from "./Invite.js";
import { ServerBan } from "./ServerBan.js";
import { ServerData } from "./ServerData";
import { ServerMember } from "./ServerMember.js";
import { ServerRole } from "./ServerRole.js";
import { User } from "./User.js";

/**
 * Server Class
 */
export class Server extends ServerData {
  /**
   * @param params
   * @returns This server's tracked actions, members and users
   */
  async getAuditLogs(
    params?: (APIRoutes & {
      method: "get";
      path: "/servers/{target}/audit_logs";
      parts: 3;
    })["params"],
  ): Promise<{
    audit_logs: AuditLogEntry[];
    users: User[];
    members: ServerMember[];
  }> {
    const logs = await this._collection.client.api.get(
      `/servers/${this.id as ""}/audit_logs`,
      { ...params },
    );

    return batch(() => ({
      audit_logs: logs.audit_logs,
      users: logs.users.map((user) =>
        this._collection.client.users.getOrCreate(user._id, user),
      ),
      members: logs.members.map((member) =>
        this._collection.client.serverMembers.getOrCreate(member._id, member),
      ),
    }));
  }

  /**
   * Create a channel
   * @param data Channel create route data
   * @returns The newly-created channel
   */
  async createChannel(data: DataCreateServerChannel): Promise<Channel> {
    const channel = await this._collection.client.api.post(
      `/servers/${this.id as ""}/channels`,
      data,
    );

    return this._collection.client.channels.getOrCreate(channel._id, channel);
  }

  /**
   * Edit a server
   * @param data Changes
   */
  async edit(data: DataEditServer): Promise<void> {
    this._collection.updateUnderlyingObject(
      this.id,
      hydrate(
        "server",
        await this._collection.client.api.patch(
          `/servers/${this.id as ""}`,
          data,
        ),
        this._collection.client,
        false,
      ),
    );
  }

  /**
   * Set ordering of roles
   * @param roleIds Role IDs
   */
  async setRoleOrdering(roleIds: string[]): Promise<void> {
    this._collection.updateUnderlyingObject(
      this.id,
      hydrate(
        "server",
        // Cast as APIServer because TypeScript matches both /roles/ranks and /roles/${role_id} in @murphy/api routes
        (await this._collection.client.api.patch(
          `/servers/${this.id as ""}/roles/ranks`,
          {
            ranks: roleIds,
          },
        )) as APIServer,
        this._collection.client,
        false,
      ),
    );
  }

  /**
   * Delete the underlying server
   * @param leaveEvent Whether we are leaving
   */
  $delete(leaveEvent?: boolean): void {
    batch(() => {
      const server = this._collection.client.servers.getUnderlyingObject(
        this.id,
      );

      // Avoid race conditions
      if (server.id) {
        this._collection.client.emit(
          leaveEvent ? "serverLeave" : "serverDelete",
          server,
        );

        for (const channel of this.channelIds) {
          this._collection.client.channels.delete(channel);
        }

        this._collection.delete(this.id);

        if (this._collection.client.viewAs()?.server === this.id) {
          this._collection.client.setViewAs();
        }
      }
      // TODO: delete members, emoji, etc
    });
  }

  /**
   * Delete or leave a server
   * @param leaveSilently Whether to not send a message on leave
   */
  async delete(leaveSilently?: boolean): Promise<void> {
    await this._collection.client.api.delete(`/servers/${this.id as ""}`, {
      leave_silently: leaveSilently,
    });

    this.$delete();
  }

  /**
   * Mark a server as read
   */
  async ack(): Promise<void> {
    batch(() => {
      for (const channel of [...this.channels, ...this.threads]) {
        channel.ack(undefined, false, true);
      }
    });

    await this._collection.client.api.put(`/servers/${this.id}/ack`);
  }

  /**
   * Ban user from this server
   * @param user User
   * @param options Ban options
   */
  async banUser(
    user: string | User | ServerMember,
    options: DataBanCreate = {},
  ): Promise<ServerBan> {
    const userId =
      user instanceof User
        ? user.id
        : user instanceof ServerMember
          ? user.id.user
          : user;

    const ban = await this._collection.client.api.put(
      `/servers/${this.id as ""}/bans/${userId as ""}`,
      options,
    );

    return new ServerBan(this._collection.client, ban);
  }

  /**
   * Kick user from this server
   * @param user User
   */
  async kickUser(user: string | User | ServerMember): Promise<void> {
    return await this._collection.client.api.delete(
      `/servers/${this.id as ""}/members/${
        typeof user === "string"
          ? user
          : user instanceof User
            ? user.id
            : user.id.user
      }`,
    );
  }

  /**
   * Pardon user's ban
   * @param user User
   */
  async unbanUser(user: string | User): Promise<void> {
    const userId = user instanceof User ? user.id : user;
    return await this._collection.client.api.delete(
      `/servers/${this.id as ""}/bans/${userId}`,
    );
  }

  /**
   * Fetch a server's invites
   * @returns An array of the server's invites
   */
  async fetchInvites(): Promise<ChannelInvite[]> {
    const invites = await this._collection.client.api.get(
      `/servers/${this.id as ""}/invites`,
    );

    return invites.map((invite) =>
      ChannelInvite.from(this._collection.client, invite),
    );
  }

  /**
   * Fetch a server's bans
   * @returns An array of the server's bans.
   */
  async fetchBans(): Promise<ServerBan[]> {
    const { users, bans } = await this._collection.client.api.get(
      `/servers/${this.id as ""}/bans`,
    );

    const userDict = users.reduce(
      (d, c) => ({ ...d, [c._id]: c }),
      {} as Record<string, BannedUser>,
    );

    return bans.map(
      (ban) =>
        new ServerBan(this._collection.client, ban, userDict[ban._id.user]),
    );
  }

  /**
   * Set role permissions
   * @param roleId Role Id, set to 'default' to affect all users
   * @param permissions Permission value
   */
  async setPermissions(
    roleId = "default",
    permissions: Override | number,
  ): Promise<APIServer> {
    return await this._collection.client.api.put(
      `/servers/${this.id as ""}/permissions/${roleId as ""}`,
      { permissions: permissions as Override },
    );
  }

  /**
   * Create role
   * @param name Role name
   */
  async createRole(name: string): Promise<{ id: string; role: Role }> {
    return await this._collection.client.api.post(
      `/servers/${this.id as ""}/roles`,
      {
        name,
      },
    );
  }

  /**
   * Edit a role
   * @param roleId Role ID
   * @param data Role editing route data
   */
  async editRole(roleId: string, data: DataEditRole): Promise<ServerRole> {
    const updated = await this._collection.client.api.patch(
      `/servers/${this.id as ""}/roles/${roleId as ""}`,
      data,
    );

    const role = new ServerRole(
      this._collection.client,
      this.id,
      roleId,
      updated,
    );

    this.roles.set(roleId, role);

    return role;
  }

  /**
   * Delete role
   * @param roleId Role ID
   */
  async deleteRole(roleId: string): Promise<void> {
    return await this._collection.client.api.delete(
      `/servers/${this.id as ""}/roles/${roleId as ""}`,
    );
  }

  /**
   * Fetch a server member
   * @param user User
   * @returns Server member object
   */
  async fetchMember(user: User | string): Promise<ServerMember> {
    const userId = typeof user === "string" ? user : user.id;
    const existing = this._collection.client.serverMembers.getByKey({
      server: this.id,
      user: userId,
    });

    if (existing) return existing;
    return this._collection.client.serverMembers.fetch(this.id, userId);
  }

  #synced: undefined | "partial" | "full";

  async syncMembers(excludeOffline?: boolean): Promise<void> {
    if (this.#synced && (this.#synced === "full" || excludeOffline)) return;

    const data = await this._collection.client.api.get(
      `/servers/${this.id as ""}/members`,
      { exclude_offline: excludeOffline },
    );

    const newUsers: HydratedUser[] = [];
    const newServerMembers: HydratedServerMember[] = [];

    for (let i = 0; i < data.users.length; i++) {
      const user = data.users[i];
      if (!excludeOffline || user.online) {
        const newUser = this._collection.client.users.hydrateIfNotHas(
          user._id,
          user,
        );
        if (newUser) {
          newUsers.push(newUser);
        }
        const newMember = this._collection.client.serverMembers.hydrateIfNotHas(
          data.members[i]._id,
          data.members[i],
        );
        if (newMember) {
          newServerMembers.push(newMember);
        }
      }
    }

    batch(() => {
      for (const newUser of newUsers) {
        this._collection.client.users.addHydratedUser(newUser);
      }
      for (const newServerMember of newServerMembers) {
        this._collection.client.serverMembers.addHydratedServerMember(
          newServerMember,
        );
      }
    });
  }

  /**
   * Reset member sync status
   */
  resetSyncStatus(): void {
    this.#synced = undefined;
  }

  /**
   * Fetch a server's members
   * @returns List of the server's members and their user objects
   */
  async fetchMembers(): Promise<{ members: ServerMember[]; users: User[] }> {
    const data = (await this._collection.client.api.get(
      // @ts-expect-error TODO weird typing issue
      `/servers/${this.id as ""}/members`,
    )) as AllMemberResponse;

    return batch(() => ({
      members: data.members.map((member) =>
        this._collection.client.serverMembers.getOrCreate(member._id, member),
      ),
      users: data.users.map((user) =>
        this._collection.client.users.getOrCreate(user._id, user),
      ),
    }));
  }

  /**
   * Query members from a server by name
   * @param query Name
   * @returns List of the server's members and their user objects
   */
  async queryMembersExperimental(
    query: string,
  ): Promise<{ members: ServerMember[]; users: User[] }> {
    const data = (await this._collection.client.api.get(
      `/servers/${
        this.id as ""
      }/members_experimental_query?experimental_api=true&query=${encodeURIComponent(
        query,
      )}` as never,
    )) as AllMemberResponse;

    return batch(() => ({
      members: data.members.map((member) =>
        this._collection.client.serverMembers.getOrCreate(member._id, member),
      ),
      users: data.users.map((user) =>
        this._collection.client.users.getOrCreate(user._id, user),
      ),
    }));
  }

  /**
   * Create an emoji on the server
   * @param autumnId Autumn Id
   * @param options Options
   */
  async createEmoji(
    autumnId: string,
    options: Omit<DataCreateEmoji, "parent">,
  ): Promise<Emoji> {
    const emoji = await this._collection.client.api.put(
      `/custom/emoji/${autumnId as ""}`,
      {
        parent: {
          type: "Server",
          id: this.id,
        },
        ...options,
      },
    );

    return this._collection.client.emojis.getOrCreate(emoji._id, emoji, true);
  }

  /**
   * Fetch a server's emoji
   * @returns List of server emoji
   */
  async fetchEmojis(): Promise<Emoji[]> {
    const emojis = await this._collection.client.api.get(
      `/servers/${this.id as ""}/emojis`,
    );

    return batch(() =>
      emojis.map((emoji) =>
        this._collection.client.emojis.getOrCreate(emoji._id, emoji),
      ),
    );
  }

  /**
   * Delete emoji
   * @param emojiId Emoji ID
   */
  async deleteEmoji(emojiId: string): Promise<void> {
    await this._collection.client.api.delete(`/custom/emoji/${emojiId}`);
  }

  /**
   * Add server to the discover request queue
   */
  async requestDiscover(): Promise<void> {
    await this._collection.client.api.put(`/servers/${this.id as ""}/discover`);
  }

  /**
   * Get the status of the discover request for this server
   * @returns The discovery request for this server if one exists
   */
  async discoverRequestStatus(): Promise<DiscoverRequest> {
    return await this._collection.client.api.get(
      `/servers/${this.id as ""}/discover`,
    );
  }

  /**
   * Cancel the discover request for this server
   *
   * This cannot be used to remove servers from discover that have already been accepted
   * and should only be called on servers that have an outstanding discover request.
   */
  async cancelDiscoverRequest() {
    await this._collection.client.api.delete(
      `/servers/${this.id as ""}/discover`,
    );
  }
}
