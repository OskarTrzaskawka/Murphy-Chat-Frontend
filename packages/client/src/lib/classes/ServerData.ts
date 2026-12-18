import type { Server as APIServer, Category } from "@murphy/api";
import type { ReactiveMap } from "@solid-primitives/map";
import type { ReactiveSet } from "@solid-primitives/set";
import { decodeTime } from "ulid";
import type { ServerCollection } from "../collections/ServerCollection.js";
import type { ServerFlags } from "../hydration/server.js";
import { sharedLimits } from "../limits.js";
import {
  bitwiseAndEq,
  calculatePermission,
} from "../permissions/calculator.js";
import { Permission } from "../permissions/definitions.js";
import type { Channel } from "./Channel.js";
import type { Emoji } from "./Emoji.js";
import type { File } from "./File.js";
import { type Server } from "./Server.js";
import { ServerMember } from "./ServerMember.js";
import { ServerRole } from "./ServerRole.js";
import { User } from "./User.js";
import { VoiceStatus } from "./VoiceParticipant.js";

/**
 * Data of a server
 */
export class ServerData {
  protected readonly _collection: ServerCollection;
  readonly id: string;

  /**
   * Construct Server
   * @param collection Collection
   * @param id Id
   */
  constructor(collection: ServerCollection, id: string) {
    this._collection = collection;
    this.id = id;
  }
  /**
   * Convert to string
   * @returns String
   */
  toString(): string {
    return `<%${this.id}>`;
  }

  /**
   * Whether this object exists
   */
  get $exists(): boolean {
    return !!this._collection.getUnderlyingObject(this.id).id;
  }

  /**
   * Time when this server was created
   */
  get createdAt(): Date {
    return new Date(decodeTime(this.id));
  }

  /**
   * Owner's user ID
   */
  get ownerId(): string {
    return this._collection.getUnderlyingObject(this.id).ownerId;
  }

  /**
   * Owner
   */
  get owner(): User | undefined {
    return this._collection.client.users.get(
      this._collection.getUnderlyingObject(this.id).ownerId,
    );
  }

  /**
   * Absolute pathname to this server in the client
   */
  get path(): string {
    return `/server/${this.id}`;
  }

  /**
   * Name
   */
  get name(): string {
    return this._collection.getUnderlyingObject(this.id).name;
  }

  /**
   * Description
   */
  get description(): string | undefined {
    return this._collection.getUnderlyingObject(this.id).description;
  }

  /**
   * Icon
   */
  get icon(): File | undefined {
    return this._collection.getUnderlyingObject(this.id).icon;
  }

  /**
   * Banner
   */
  get banner(): File | undefined {
    return this._collection.getUnderlyingObject(this.id).banner;
  }

  /**
   * Channel IDs
   */
  get channelIds(): ReactiveSet<string> {
    return this._collection.getUnderlyingObject(this.id).channelIds;
  }

  /**
   * Channels, without threads
   */
  get channels(): Channel[] {
    return this.#visible().filter((channel) => !channel.thread);
  }

  /**
   * Threads of all channels
   */
  get threads(): Channel[] {
    return this.#visible().filter((channel) => channel.thread);
  }

  #visible(): Channel[] {
    const channelIds = this._collection.getUnderlyingObject(this.id).channelIds;
    if (!channelIds) return [];

    // While previewing a role, only channels it can see are listed
    return [...channelIds.values()]
      .map((id) => this._collection.client.channels.get(id)!)
      .filter((x) => x?.isVisible);
  }

  /**
   * Categories
   */
  get categories(): Category[] | undefined {
    return this._collection.getUnderlyingObject(this.id).categories;
  }

  /**
   * System message channels
   */
  get systemMessages(): APIServer["system_messages"] {
    return this._collection.getUnderlyingObject(this.id).systemMessages;
  }

  /**
   * Roles
   */
  get roles(): ReactiveMap<string, ServerRole> {
    return this._collection.getUnderlyingObject(this.id).roles;
  }

  /**
   * Default permissions
   */
  get defaultPermissions(): bigint {
    return this._collection.getUnderlyingObject(this.id).defaultPermissions;
  }

  /**
   * Server flags
   */
  get flags(): ServerFlags {
    return this._collection.getUnderlyingObject(this.id).flags;
  }

  /**
   * Whether analytics are enabled for this server
   */
  get analytics(): boolean {
    return this._collection.getUnderlyingObject(this.id).analytics;
  }

  /**
   * Whether this server is publicly discoverable
   */
  get discoverable(): boolean {
    return this._collection.getUnderlyingObject(this.id).discoverable;
  }

  /**
   * Approximate amount of members in this server
   */
  get approximateMemberCount(): number {
    return this._collection.getUnderlyingObject(this.id).approximateMemberCount;
  }

  /**
   * Whether this server is marked as mature
   */
  get mature(): boolean {
    return this._collection.getUnderlyingObject(this.id).nsfw;
  }

  /**
   * Get an array of ordered categories with their respective channels.
   * Uncategorised channels are returned in `id="default"` category.
   */
  get orderedChannels(): (Omit<Category, "channels"> & {
    channels: Channel[];
  })[] {
    const uncategorised = new Set(this.channels.map((channel) => channel.id));

    const elements = [];
    let defaultCategory;

    const categories = this.categories;
    if (categories) {
      for (const category of categories) {
        const channels = [];
        for (const key of category.channels) {
          if (uncategorised.delete(key)) {
            channels.push(this._collection.client.channels.get(key)!);
          }
        }

        const cat = {
          ...category,
          channels,
        };

        if (cat.id === "default") {
          if (channels.length === 0) continue;

          defaultCategory = cat;
        }

        elements.push(cat);
      }
    }

    // force Default category for client logic
    // if (uncategorised.size > 0) {
    const channels = [...uncategorised].map((key) =>
      this._collection.client.channels.get(key)!,
    );

    if (defaultCategory) {
      defaultCategory.channels = [...defaultCategory.channels, ...channels];
    } else {
      elements.unshift({
        id: "default",
        title: "Default",
        channels,
      });
    }
    // }

    return elements;
  }

  /**
   * Default channel for this server
   */
  get defaultChannel(): Channel | undefined {
    return this.orderedChannels.find((cat) => cat.channels.length)?.channels[0];
  }

  /**
   * Get an ordered array of roles with their IDs attached.
   * The highest ranking roles will be first followed by lower
   * ranking roles. This is dictated by the "rank" property
   * which is smaller for higher priority roles.
   */
  get orderedRoles(): ServerRole[] {
    const roles = this.roles;
    return roles
      ? [...roles.values()].sort((a, b) => (a.rank || 0) - (b.rank || 0))
      : [];
  }

  /**
   * Check whether the server is currently unread
   * @returns Whether the server is unread
   */
  get unread(): boolean {
    return !!this.channels.find((channel) => channel.unread);
  }

  /**
   * Find all message IDs of unread messages
   * @returns Array of message IDs which are unread
   */
  get mentions(): string[] {
    const arr = [...this.channels, ...this.threads].map((channel) =>
      Array.from(channel.mentions?.values() ?? []),
    );

    return ([] as string[]).concat(...arr);
  }

  /**
   * URL to the server's icon
   */
  get iconURL(): string | undefined {
    return this.icon?.createFileURL();
  }

  /**
   * Higher limits for everybody in this server, if it has Premium
   */
  get sharedLimits() {
    return this.hasPremium ? sharedLimits(this._collection.client) : undefined;
  }

  /**
   * Custom address that works as an invite while there is Premium
   */
  get address() {
    return this._collection.getUnderlyingObject(this.id).address;
  }

  /**
   * How this server appears in the public list
   */
  get listing() {
    return this._collection.getUnderlyingObject(this.id).listing;
  }

  /**
   * Short sounds that members can play in calls
   */
  get sounds() {
    return this._collection.getUnderlyingObject(this.id).sounds ?? [];
  }

  /**
   * What new members see first, and roles that they can choose
   */
  get welcome() {
    return this._collection.getUnderlyingObject(this.id).welcome;
  }

  /**
   * Tag that members can wear while there is Premium
   */
  get tag() {
    return this._collection.getUnderlyingObject(this.id).tag;
  }

  /**
   * Whether the owner shares their Murphy Premium with this server
   */
  get hasPremium(): boolean {
    const until = this._collection.getUnderlyingObject(this.id).premiumUntil;
    return until !== undefined && +until > Date.now();
  }

  /**
   * URL to the server's icon, animated if the server has Premium
   */
  get animatedIconURL(): string | undefined {
    return this.icon?.createFileURL(this.hasPremium);
  }

  /**
   * URL to the server's banner
   */
  get bannerURL(): string | undefined {
    return this.banner?.createFileURL();
  }

  /**
   * URL to the server's banner, animated if the server has Premium
   */
  get animatedBannerURL(): string | undefined {
    return this.banner?.createFileURL(this.hasPremium);
  }

  /**
   * Own member object for this server
   */
  get member(): ServerMember | undefined {
    if (!this._collection.client.user) return undefined;
    return this._collection.client.serverMembers.getByKey({
      server: this.id,
      user: this._collection.client.user.id,
    });
  }

  /**
   * Whether we own this server, which a role preview suspends
   */
  get hasOwnerPrivileges(): boolean {
    return (
      this.ownerId === this._collection.client.user?.id && !this.previewRoles
    );
  }

  /**
   * Whether changes to this server are blocked, such as while previewing a role
   */
  get readOnly(): boolean {
    return !!this.previewRoles;
  }

  /**
   * Whether we can preview a role, or Everyone if no role is given,
   * judged by our real roles rather than any active preview
   */
  canPreviewRole(roleId?: string): boolean {
    const member = this.member;
    if (!member?.hasPermission(this as unknown as Server, "ManageRole"))
      return false;
    if (!roleId) return true;

    const rank = this.roles.get(roleId)?.rank;
    return rank !== undefined && rank > member.realRanking;
  }

  /**
   * Roles we are previewing in this server, from lowest to highest priority
   */
  get previewRoles(): ServerRole[] | undefined {
    const viewAs = this._collection.client.viewAs();
    if (viewAs?.server !== this.id) return;

    return viewAs.roles
      .map((id) => this.roles.get(id)!)
      .filter((role) => role)
      .sort((a, b) => b.rank! - a.rank!);
  }

  /**
   * Permission the currently authenticated user has against this server
   */
  get permission(): bigint {
    if (!this.$exists) return 0n;
    return calculatePermission(
      this._collection.client,
      this as unknown as Server,
    );
  }

  /**
   * Check whether we have a given permission in a server
   * @param permission Permission Names
   * @returns Whether we have this permission
   */
  havePermission(...permission: (keyof typeof Permission)[]): boolean {
    return bitwiseAndEq(
      this.permission,
      ...permission.map((x) => Permission[x]),
    );
  }

  /**
   * Check whether we have at least one of the given permissions in a server
   * @param permission Permission Names
   * @returns Whether we have one of the permissions
   */
  orPermission(...permission: (keyof typeof Permission)[]): boolean {
    return (
      permission.findIndex((x) =>
        bitwiseAndEq(this.permission, Permission[x]),
      ) !== -1
    );
  }

  /**
   * Helper function to retrieve cached server member by their ID in this server
   * @param userId User's ID
   * @returns Server Member (if cached)
   */
  getMember(userId: string): ServerMember | undefined {
    return this._collection.client.serverMembers.getByKey({
      server: this.id,
      user: userId,
    });
  }

  /**
   * All emojis tied to this server
   */
  get emojis(): Emoji[] {
    return this._collection.client.emojis.filter(
      (emoji) =>
        !emoji.sticker &&
        emoji.parent.type === "Server" &&
        emoji.parent.id === this.id,
    );
  }

  /**
   * All stickers tied to this server
   */
  get stickers(): Emoji[] {
    return this._collection.client.emojis.filter(
      (emoji) =>
        emoji.sticker &&
        emoji.parent.type === "Server" &&
        emoji.parent.id === this.id,
    );
  }

  /**
   * The voice status of a server. Screenshare supersedes video, video
   * supersedes voice, and voice supersedes none. This getter takes the highest
   * priority status from all channels in the server.
   */
  get voiceStatus(): VoiceStatus {
    let highest: VoiceStatus = "none";

    for (const chan of this.channels) {
      const status = chan.voiceStatus;
      if (status === "screenshare") {
        return "screenshare";
      }
      if (status === "video") {
        highest = "video";
      }
      if (status === "voice" && highest === "none") {
        highest = "voice";
      }
    }

    return highest;
  }
}
