import type { DataLogin, MurphyConfig } from "@murphy/api";
import { API } from "@murphy/api";
import type { Accessor, Setter } from "solid-js";
import { batch, createSignal } from "solid-js";
import { BRAND } from "../../components/common/lib/brand";
import type { User } from "./classes/User.js";
import { type Client } from "./Client.js";
import { type ClientOptions, type Events, type Session } from "./clientTypes";
import { AccountCollection } from "./collections/AccountCollection.js";
import { BotCollection } from "./collections/BotCollection.js";
import { ChannelCollection } from "./collections/ChannelCollection.js";
import { ChannelUnreadCollection } from "./collections/ChannelUnreadCollection.js";
import { ChannelWebhookCollection } from "./collections/ChannelWebhookCollection.js";
import { EmojiCollection } from "./collections/EmojiCollection.js";
import { MessageCollection } from "./collections/MessageCollection.js";
import { ServerCollection } from "./collections/ServerCollection.js";
import { ServerMemberCollection } from "./collections/ServerMemberCollection.js";
import { SessionCollection } from "./collections/SessionCollection.js";
import { UserCollection } from "./collections/UserCollection.js";
import { Emitter } from "./events/Emitter";
import { ConnectionState, EventClient } from "./events/EventClient.js";
import { ProtocolV1, handleEvent } from "./events/v1.js";

/**
 * Session and connection of the API client
 */
export class ClientBase extends Emitter<Events> {
  readonly account;
  readonly bots;
  readonly channels;
  readonly channelUnreads;
  readonly channelWebhooks;
  readonly emojis;
  readonly messages;
  readonly servers;
  readonly serverMembers;
  readonly sessions;
  readonly users;

  readonly api: API;
  readonly options: ClientOptions;
  readonly events: EventClient<1>;

  readonly configuration: MurphyConfig | undefined;
  #configLock?: Promise<void>;
  #session: Session | undefined;
  user: User | undefined;

  readonly ready: Accessor<boolean>;
  #ready: Accessor<boolean>;
  #setReady: Setter<boolean>;

  readonly configured: Accessor<boolean>;
  #setConfigured: Setter<boolean>;

  readonly connectionFailureCount: Accessor<number>;
  #setConnectionFailureCount: Setter<number>;

  /**
   * Entitlements the current user holds, as last sent by the server.
   * Note that passing an expiration date will NOT remove its data,
   * so you may need to keep track of expiration yourself.
   */
  readonly entitlements: Accessor<ProtocolV1["types"]["entitlement"][]>;
  #setEntitlements: Setter<ProtocolV1["types"]["entitlement"][]>;
  #reconnectTimeout: number | undefined;
  #disposed = false;

  /**
   * Server and roles to calculate permissions as, for previewing a role
   */
  readonly viewAs: Accessor<{ server: string; roles: string[] } | undefined>;
  #setViewAs: Setter<{ server: string; roles: string[] } | undefined>;

  /**
   * Create API client
   * @param configuration Deprecated - Please use `Client.initConfig` if you need to override config.
   */
  constructor(options?: Partial<ClientOptions>, configuration?: MurphyConfig) {
    super();

    this.options = {
      baseURL: `https://${BRAND.host}/api`,
      partials: false,
      eagerFetching: true,
      syncUnreads: false,
      autoReconnect: true,
      messageRewrites: true,
      /**
       * Retry delay function
       * @param retryCount Count
       * @returns Delay in seconds
       */
      retryDelayFunction(retryCount) {
        return (Math.pow(2, retryCount) - 1) * (0.8 + Math.random() * 0.4);
      },
      /**
       * Check whether a channel is muted
       * @param channel Channel
       * @return Whether it is muted
       */
      channelIsMuted() {
        return false;
      },
      /**
       * Check whether a channel is exclusively muted (irrespective of server)
       * @param channel Channel
       * @return Whether it is exclusively muted
       * @default false
       */
      channelExclusiveMuted() {
        return false;
      },
      ...options,
    };

    this.configuration = configuration;

    this.api = new API({
      baseURL: this.options.baseURL,
    });

    this.#guardAPI();

    const [configured, setConfigured] = createSignal(
      configuration !== undefined,
    );
    this.configured = configured;
    this.#setConfigured = setConfigured;

    const [ready, setReady] = createSignal(false);
    this.#ready = ready;
    this.#setReady = setReady;
    this.ready = () => !this.#disposed && this.#ready();

    const [connectionFailureCount, setConnectionFailureCount] = createSignal(0);
    this.connectionFailureCount = connectionFailureCount;
    this.#setConnectionFailureCount = setConnectionFailureCount;

    const [viewAs, setViewAs] = createSignal<
      { server: string; roles: string[] } | undefined
    >();
    this.viewAs = viewAs;
    this.#setViewAs = setViewAs;

    const [entitlements, setEntitlements] = createSignal<
      ProtocolV1["types"]["entitlement"][]
    >([]);
    this.entitlements = entitlements;
    this.#setEntitlements = setEntitlements;

    this.account = new AccountCollection(this as unknown as Client);
    this.bots = new BotCollection(this as unknown as Client);
    this.channels = new ChannelCollection(this as unknown as Client);
    this.channelUnreads = new ChannelUnreadCollection(
      this as unknown as Client,
    );
    this.channelWebhooks = new ChannelWebhookCollection(
      this as unknown as Client,
    );
    this.emojis = new EmojiCollection(this as unknown as Client);
    this.messages = new MessageCollection(this as unknown as Client);
    this.servers = new ServerCollection(this as unknown as Client);
    this.serverMembers = new ServerMemberCollection(this as unknown as Client);
    this.sessions = new SessionCollection(this as unknown as Client);
    this.users = new UserCollection(this as unknown as Client);

    this.events = new EventClient(1, "json", this.options);
    this.events.on("error", (error) =>
      this.listenerCount("error") > 0 ? this.emit("error", error) : undefined,
    );
    this.events.on("state", (state) => {
      switch (state) {
        case ConnectionState.Connected:
          batch(() => {
            this.servers.forEach((server) => server.resetSyncStatus());
            this.#setConnectionFailureCount(0);
            this.emit("connected");
          });
          break;
        case ConnectionState.Connecting:
          this.emit("connecting");
          break;
        case ConnectionState.Disconnected:
          this.emit("disconnected");
          if (this.options.autoReconnect) {
            this.#reconnectTimeout = setTimeout(
              () => this.connect(),
              this.options.retryDelayFunction(this.connectionFailureCount()) *
                1e3,
            ) as never;

            this.#setConnectionFailureCount((count) => count + 1);
          }
          break;
      }
    });

    this.events.on("event", (event) =>
      handleEvent(this as unknown as Client, event, this.#setReady),
    );
  }

  /**
   * Current session id
   */
  get sessionId(): string | undefined {
    return typeof this.#session === "string" ? undefined : this.#session?._id;
  }

  /**
   * Get authentication header
   */
  get authenticationHeader(): [string, string] {
    return typeof this.#session === "string"
      ? ["X-Bot-Token", this.#session]
      : ["X-Session-Token", this.#session?.token as string];
  }

  /**
   * Calculate permissions in a server as if we only had the given roles
   */
  setViewAs(server?: string, roles: string[] = []): void {
    this.#setViewAs(server ? { server, roles } : undefined);
  }

  /**
   * Whether a request would make changes in the server we are previewing
   */
  #blockedWhilePreviewing(
    method: string,
    path: string,
    data?: unknown,
  ): boolean {
    const server = this.viewAs()?.server;
    if (!server || /\/(ack|search)(\/|$)/.test(path)) return false;

    const [, type, id, sub] = path.split("/");
    if (type === "servers") return id === server;
    if (type === "channels") {
      if (id === "create") return false;
      const channel = this.channels.get(id);
      return channel ? channel.serverId === server : true;
    }
    if (type === "custom" && id === "emoji") {
      if (method === "put") {
        return (data as { parent?: { id?: string } })?.parent?.id === server;
      }
      const emoji = this.emojis.get(sub);
      return emoji
        ? emoji.parent.type === "Server" && emoji.parent.id === server
        : true;
    }
    if (type === "webhooks") {
      const webhook = this.channelWebhooks.get(id);
      return webhook
        ? webhook.channel
          ? webhook.channel.serverId === server
          : true
        : true;
    }
    if (type === "bots" && sub === "invite") {
      return (data as { server?: string })?.server === server;
    }
    if (type === "invites") return method === "delete";

    return false;
  }

  /**
   * Connect to Murphy
   */
  connect(): void {
    if (this.#disposed) return;
    clearTimeout(this.#reconnectTimeout);
    this.#setReady(false);
    this.events.connect(
      this.configuration!.ws,
      typeof this.#session === "string" ? this.#session : this.#session!.token,
    );
  }

  /**
   * Fetches the server config. This is called automatically by `login()` or `loginBot()`,
   * but you can call it first manually if you need to override any config options.
   *
   * Override example:
   * ```ts
   * await client.initConfig((config) => {
   *   config.ws = "wss://example.com";
   * });
   * ```
   */
  async initConfig(preConfig?: (config: MurphyConfig) => void): Promise<void> {
    if (!this.#configLock && !this.configuration) {
      //Create promise lock to avoid race condition
      this.#configLock = (async () => {
        //@ts-expect-error readonly override
        this.configuration = await this.api.get("/");
        preConfig?.(this.configuration);
        this.#setConfigured(true);
        this.#configLock = undefined;
      })();
    }
    return this.#configLock;
  }

  /**
   * Update API object to use authentication.
   */
  #updateHeaders(): void {
    (this.api as API) = new API({
      baseURL: this.options.baseURL,
      authentication: {
        session: this.#session,
      },
    });

    this.#guardAPI();
  }

  /**
   * Block changes to a server while previewing it as a role
   */
  #guardAPI(): void {
    const req = this.api.req.bind(this.api);
    this.api.req = ((method: string, path: string, ...args: unknown[]) =>
      method !== "get" && this.#blockedWhilePreviewing(method, path, args[0])
        ? Promise.reject({ type: "ViewingAsRole" })
        : (req as (...args: unknown[]) => Promise<unknown>)(
            method,
            path,
            ...args,
          )) as typeof this.api.req;
  }

  /**
   * Log in with auth data, creating a new session in the process.
   * @param details Login data object
   * @returns An on-boarding function if on-boarding is required, undefined otherwise
   */
  async login(details: DataLogin): Promise<void> {
    await this.initConfig();
    const data = await this.api.post("/auth/session/login", details);
    if (data.result === "Success") {
      this.#session = data;
      // TODO: return await this.connect();
    } else {
      throw "MFA not implemented!";
    }
  }

  /**
   * Use an existing session
   */
  useExistingSession(session: Session): void {
    this.#session = session;
    this.#updateHeaders();
  }

  /**
   * Log in as a bot
   * @param token Bot token
   */
  async loginBot(token: string): Promise<void> {
    await this.initConfig();
    this.#session = token;
    this.#updateHeaders();
    this.connect();
  }

  /**
   * Log out of current session
   *
   * This function fully disposes the client by removing all event listeners
   * and killing the events socket. It is disposed regardless of whether the
   * logout request is successful or not.
   */
  async logout(): Promise<void> {
    if (this.#disposed) return;
    try {
      await this.api.post("/auth/session/logout");
    } catch {
      // Ignore errors, low risk/priority.
    } finally {
      this.dispose();
    }
  }

  /**
   * Whether this client has been disposed
   */
  get disposed(): boolean {
    return this.#disposed;
  }

  /**
   * Dispose of this client
   *
   * Stops any pending reconnects and timers, removes all event listeners and kills the events socket,
   * so that the client can be garbage collected. The client must not be used after calling this.
   * Calling this more than once is a no-op.
   */
  dispose(): void {
    if (this.#disposed) return;
    this.#disposed = true;

    clearTimeout(this.#reconnectTimeout);
    this.#reconnectTimeout = undefined;

    // Remove listeners before closing the socket so nobody observes the disconnect
    this.events.removeAllListeners();
    this.removeAllListeners();
    this.events.disconnect();

    batch(() => {
      this.#setReady(false);
      this.#setEntitlements([]);
      this.#setViewAs(undefined);
    });

    this.user = undefined;
    this.#session = undefined;
    this.#updateHeaders();

    const collections = [
      this.bots,
      this.channels,
      this.channelUnreads,
      this.channelWebhooks,
      this.emojis,
      this.messages,
      this.servers,
      this.serverMembers,
      this.sessions,
      this.users,
    ];

    for (const collection of collections) collection._close();

    // Release cached data. If something outside our control (e.g. a detached
    // DOM node held by the browser) still references this client, it then
    // pins an empty shell rather than the whole account's state.
    // Deferred so UI still being torn down doesn't observe empty collections.
    setTimeout(() =>
      batch(() => {
        for (const collection of collections) collection._clear();
      }),
    );
  }

  /**
   * Replace the current user's entitlements, from the events socket
   * @internal
   */
  setEntitlements(entitlements: ProtocolV1["types"]["entitlement"][]): void {
    this.#setEntitlements(entitlements);
  }
}
