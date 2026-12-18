/**
 * Throwaway backend for trying out the interface without Docker.
 *
 * Any email and password work, everything lives in memory and disappears when
 * the process stops. Voice calls and uploads need the real backend.
 * It only listens on this computer and must never be deployed.
 */
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { WebSocketServer } from "ws";

import { plannedRoutes } from "./demoPlanned.mjs";
import { serverToolRoutes } from "./demoServerTools.mjs";
import { teamRoutes } from "./demoTeam.mjs";

const PORT = 14702;
const BASE = `http://localhost:${PORT}`;
const APP = "http://localhost:5173";

// ---- IDs (ULIDs carry their creation time, which the client displays)
const B32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
let counter = 0;
function ulid(time = Date.now()) {
  let head = "";
  for (let i = 0; i < 10; i++) {
    head = B32[time % 32] + head;
    time = Math.floor(time / 32);
  }
  let n = ++counter;
  let tail = "";
  for (let i = 0; i < 16; i++) {
    tail = B32[n % 32] + tail;
    n = Math.floor(n / 32);
  }
  return head + tail;
}
const MINUTE = 60_000;
const DAY = 1440 * MINUTE;
const ago = (ms) => ulid(Date.now() - ms);

// ---- sample data
const users = new Map();
function addUser(name, display, relationship, extra = {}) {
  const user = {
    _id: ago(200 * DAY),
    username: name,
    discriminator: String(1000 + users.size * 137),
    display_name: display,
    relationship,
    online: true,
    status: { presence: "Online" },
    relations: [],
    badges: 0,
    flags: 0,
    ...extra,
  };
  users.set(user._id, user);
  return user;
}
const me = addUser("kuba", "Kuba", "User", {
  // every badge, so they can all be checked on one profile
  badges: 1 | 2 | 4 | 16 | 32 | 128 | 256 | 512 | 1024,
  awards: [
    { id: "pioneer", level: 3 },
    { id: "age", level: 4 },
    { id: "messages", level: 5 },
    { id: "voice", level: 2 },
  ],
  look: {
    colours: ["#ff6b5e", "#7c5cff"],
    frame: "dragon",
    name: "shine",
    font: "wide",
    effect: "maple",
    border: "dragon",
    plate: "dragon",
  },
});
const ola = addUser("ola", "Ola", "Friend", {
  look: {
    plate: "aurora",
    name: "neon",
    font: "script",
    frame: "aquarium",
    colours: ["#36e0c8", "#2f8df0"],
  },
});
const nina = addUser("nina", "Nina", "Friend", {
  look: { plate: "sunset", name: "toon", font: "comic", frame: "santa" },
});
const zuza = addUser("zuza", "Zuza", "Friend", {
  status: { presence: "Focus", text: "Projektuje mapę" },
});
const tomek = addUser("tomek", "Tomek", "Friend", { online: false });
const marek = addUser("marek", "Marek", "Incoming");
addUser("spamer", "Spamer", "Blocked", { online: false });
const murphy = addUser("murphy", "Murphy", "None", {
  bot: { owner: me._id },
});

const ALL = 4503599627370495;
const servers = new Map();
const channels = new Map();
const members = [];
const messages = new Map();
const unreads = new Map();

function addChannel(data) {
  const channel = { _id: ago(90 * DAY), ...data };
  channels.set(channel._id, channel);
  messages.set(channel._id, []);
  return channel;
}
function addServer(name, owner, people, layout) {
  const server = {
    _id: ago(100 * DAY),
    owner: owner._id,
    name,
    channels: [],
    categories: [],
    roles: {},
    default_permissions: ALL,
  };
  for (const [title, entries] of layout) {
    const ids = entries.map(([channelName, voice]) => {
      const channel = addChannel({
        channel_type: "TextChannel",
        server: server._id,
        name: channelName,
        ...(voice ? { voice: {} } : {}),
      });
      server.channels.push(channel._id);
      return channel._id;
    });
    server.categories.push({ id: ulid(), title, channels: ids });
  }
  servers.set(server._id, server);
  for (const user of people)
    members.push({
      _id: { server: server._id, user: user._id },
      joined_at: new Date(Date.now() - 60 * DAY).toISOString(),
      roles: [],
      can_publish: true,
      can_receive: true,
    });
  return server;
}
const games = addServer(
  "Wieczór gier",
  me,
  [me, ola, nina, zuza, tomek, murphy],
  [
    ["Rozmowy", [["ogólny"], ["pliki"], ["pomysły"]]],
    ["Głos", [["Salon", true]]],
  ],
);
const photo = addServer(
  "Foto Polska",
  ola,
  [me, ola, marek],
  [["Fotografia", [["konkurs"], ["sprzęt"]]]],
);
games.premium_until = new Date(Date.now() + 90 * DAY).toISOString();

// roles, so profiles have something to show
games.roles = {
  [ulid()]: {
    name: "Prowadzący",
    permissions: { a: 0, d: 0 },
    colour: "#ff6b5e",
    hoist: true,
    rank: 0,
  },
  [ulid()]: {
    name: "Twórca map",
    permissions: { a: 0, d: 0 },
    colour: "#3ccf8e",
    hoist: false,
    rank: 1,
  },
};
games.welcome = {
  text: "Cześć! Gramy w **piątki** o 20:00.",
  channels: [
    {
      id: [...channels.values()].find(({ name }) => name === "ogólny")._id,
      emoji: "👋",
      text: "Przedstaw się",
    },
  ],
  roles: Object.keys(games.roles).map((id, index) => ({
    id,
    emoji: ["🎲", "🗺️"][index],
    text: ["Prowadzę gry", "Rysuję mapy"][index],
  })),
};
for (const member of members) {
  if (member._id.server !== games._id) continue;
  const [host, maker] = Object.keys(games.roles);
  if (member._id.user === me._id)
    Object.assign(member, { roles: [host], nickname: "Kuba MG" });
  if (member._id.user === zuza._id) member.roles = [maker];
}

const named = (server, name) =>
  [...channels.values()].find(
    (c) => c.server === server._id && c.name === name,
  );

const dm = (user) =>
  [...channels.values()].find(
    (c) =>
      c.channel_type === "DirectMessage" && c.recipients.includes(user._id),
  ) ??
  addChannel({
    channel_type: "DirectMessage",
    active: true,
    recipients: [me._id, user._id],
  });
addChannel({ channel_type: "SavedMessages", user: me._id });

/** Rules of the automatic moderation, one set for all servers */
const automod = {
  spam: true,
  invites: true,
  links: false,
  allowed_links: ["youtube.com"],
  words: ["brzydkie*", "słowo"],
  mentions: 5,
  raid: true,
  timeout: 5,
  exempt_roles: [],
  exempt_channels: [],
};

/** The demo keeps no files, so every one of them is just a name */
/** Uploaded files, only until the demo is closed */
const uploads = new Map();
const demoFile = (id) =>
  uploads.get(id)?.file ?? {
    _id: id,
    tag: "attachments",
    filename: `plik-${id.slice(-4)}.txt`,
    metadata: { type: "File" },
    content_type: "text/plain",
    size: 12,
  };

function post(channel, author, content, time = Date.now(), extra = {}) {
  const message = {
    _id: ulid(time),
    channel: channel._id,
    author: author._id,
    content,
    ...extra,
  };
  messages.get(channel._id).push(message);
  channel.last_message_id = message._id;
  return message;
}
const read = (channel, lastId, mentions = []) =>
  unreads.set(channel._id, {
    _id: { channel: channel._id, user: me._id },
    last_id: lastId,
    mentions,
  });

const general = named(games, "ogólny");
post(
  general,
  ola,
  "Kto wpada dziś na **wieczór gier**? Startujemy o 20:00.",
  Date.now() - 50 * MINUTE,
);
post(general, nina, "Ja! Wezmę jeszcze Tomka. 🎮", Date.now() - 47 * MINUTE);
post(
  general,
  zuza,
  "Mapa na dziś gotowa, wrzuciłam ją do #pliki.",
  Date.now() - 40 * MINUTE,
);
read(
  general,
  post(general, me, "Super, będę punktualnie 👍", Date.now() - 35 * MINUTE)._id,
);

const filesChannel = named(games, "pliki");
read(
  filesChannel,
  post(filesChannel, zuza, "Tu będą mapy i zrzuty ekranu.", Date.now() - DAY)
    ._id,
);
post(
  filesChannel,
  zuza,
  "Nowa mapa: **Zatoka**, wersja druga.",
  Date.now() - 39 * MINUTE,
);

const contest = named(photo, "konkurs");
read(
  contest,
  post(contest, ola, "Temat miesiąca: światło o świcie.", Date.now() - 3 * DAY)
    ._id,
);
const pings = [
  post(
    contest,
    ola,
    `<@${me._id}> zgłaszasz coś w tym roku?`,
    Date.now() - 3 * 60 * MINUTE,
    { mentions: [me._id] },
  ),
  post(
    contest,
    marek,
    `<@${me._id}> Twoje zdjęcie z gór pasuje idealnie.`,
    Date.now() - 2 * 60 * MINUTE,
    { mentions: [me._id] },
  ),
];
read(
  contest,
  messages.get(contest._id)[0]._id,
  pings.map((m) => m._id),
);

const olaChat = dm(ola);
read(
  olaChat,
  post(olaChat, me, "Hej, o której zaczynamy?", Date.now() - 60 * MINUTE)._id,
);
post(olaChat, ola, "O 20:00. Ogarniesz muzykę?", Date.now() - 20 * MINUTE);
const tomekChat = dm(tomek);
read(
  tomekChat,
  post(tomekChat, tomek, "Dzięki za pomoc!", Date.now() - 2 * DAY)._id,
);

const voiceStates = [
  {
    id: named(games, "Salon")._id,
    participants: [ola, nina].map((user) => ({
      id: user._id,
      joined_at: new Date(Date.now() - 12 * MINUTE).toISOString(),
      is_publishing: true,
      is_receiving: true,
      screensharing: false,
      camera: false,
    })),
  },
];

const limits = {
  outgoing_friend_requests: 10,
  bots: 5,
  message_length: 2000,
  message_attachments: 5,
  servers: 100,
  voice_quality: 16000,
  video: true,
  video_resolution: [1920, 1080],
  video_aspect_ratio: [0.3, 10],
  file_upload_size_limits: {
    attachments: 20_000_000,
    avatars: 4_000_000,
    backgrounds: 6_000_000,
    icons: 2_500_000,
    banners: 6_000_000,
    emojis: 500_000,
  },
};
const config = {
  version: "0.16.0",
  features: {
    captcha: { enabled: false, key: "" },
    email: true,
    invite_only: false,
    translate: true,
    autumn: { enabled: true, url: `${BASE}/autumn` },
    january: { enabled: true, url: `${BASE}/january` },
    livekit: { enabled: true, nodes: [] },
    limits: {
      global: {
        group_size: 100,
        message_embeds: 5,
        message_replies: 5,
        message_reactions: 20,
        server_emoji: 100,
        server_stickers: 15,
        server_roles: 200,
        server_channels: 200,
        body_limit_size: 20_000_000,
        restrict_server_creation: [],
        new_user_hours: 72,
        max_invite_duration_days: 30,
      },
      new_user: limits,
      default: limits,
      premium: {
        ...limits,
        message_length: 4000,
        message_attachments: 10,
        servers: 200,
        file_upload_size_limits: {
          ...limits.file_upload_size_limits,
          attachments: 50_000_000,
        },
      },
      premium_server: {
        server_emoji: 250,
        server_stickers: 60,
        server_roles: 250,
        server_channels: 300,
      },
      premium_server_members: {
        message_length: 3000,
        message_attachments: 8,
        video_resolution: [1920, 1080],
      },
    },
    legal_links: { terms_of_service: "", privacy_policy: "", guidelines: "" },
    assets: "",
  },
  ws: `ws://localhost:${PORT}/ws`,
  app: APP,
  vapid: "",
};

// ---- events
const sockets = new Set();
const emit = (event) => {
  for (const socket of sockets) socket.send(JSON.stringify(event));
};
function publish(message) {
  emit({ type: "Message", ...message, user: users.get(message.author) });
  return message;
}

// ---- Murphy Premium, normally answered by premium-bridge
const PREMIUM_KEY = "01M4RAYY7V89HXNNNJNN7003CE";
let premium = { linked: null, plan: null, expiresAt: null };
const PLANS = [
  { id: "personal", label: "Personal", priceCents: 200, currency: "USD" },
  { id: "guild_basic", label: "Guild Basic", priceCents: 300, currency: "USD" },
  { id: "guild_plus", label: "Guild Plus", priceCents: 699, currency: "USD" },
];
const entitlements = () =>
  premium.plan
    ? [
        {
          key: PREMIUM_KEY,
          expires_at: new Date(premium.expiresAt).toISOString(),
          revision: 1,
          source: "murphy",
          since: new Date().toISOString(),
        },
      ]
    : [];
const DEMO_PREMIUM = () => ({
  linked: { name: "Kuba" },
  plan: "personal",
  expiresAt: Date.now() + 30 * DAY,
});
function setPremium(next) {
  premium = next;
  emit({ type: "EntitlementsUpdate", entitlements: entitlements() });
  return premium;
}
const profiles = {
  [me._id]: "Organizuję wieczory gier i robię mapy. **Zapraszam w piątki!**",
  [zuza._id]: "Rysuję mapy, piję za dużo herbaty.",
  [ola._id]: "Fotografia i planszówki.",
};

// ---- signing up: this code always works, names of the demo people are taken
const DEMO_CODE = "123456";
const unconfirmed = new Set();
const isTaken = (name) =>
  [...users.values()].some(
    (user) => user.username.toLowerCase() === name.toLowerCase(),
  );

// ---- public list of servers
const demoIcon = (id, tag) => ({
  _id: id,
  tag,
  filename: "icon.svg",
  content_type: "image/svg+xml",
  size: 1,
  metadata: { type: "Image", width: 128, height: 128 },
});
const listed = [
  [
    "Murphy Chat",
    "The official home of Murphy Chat. Get help, report bugs, suggest features and meet the community.",
    "Support",
    "en",
    ["help", "news"],
    312,
  ],
  [
    "Wieczory gier",
    "Gramy w piątki od 20:00. Minecraft, Factorio, planszówki online i dużo śmiechu.",
    "Gaming",
    "pl",
    ["minecraft", "factorio", "planszówki"],
    148,
  ],
  [
    "Fotografia",
    "Zdjęcia, sprzęt i wspólne plenery. Pokaż swoje kadry i zapytaj o wszystko.",
    "Art",
    "pl",
    ["foto", "plener"],
    96,
  ],
  [
    "Synthwave Café",
    "Share what you are listening to, find people to make music with.",
    "Music",
    "en",
    ["synth", "producing"],
    61,
  ],
  [
    "Deutsch lernen",
    "Jeden Abend Gesprächsrunden für alle Niveaus.",
    "Education",
    "de",
    ["sprachen"],
    44,
  ],
  [
    "Rustaceans",
    "Questions, reviews and side projects around the Rust language.",
    "Technology",
    "en",
    ["rust", "code"],
    38,
  ],
].map(([name, description, category, language, tags, count], i) => ({
  _id: ago((90 - i) * DAY),
  name,
  description,
  icon: demoIcon(`icon-${i}`, "icons"),
  category,
  language,
  tags,
  members: count,
  online: Math.round(count / 4),
  premium: i < 3,
  official: !i,
}));

// ---- routes
const session = { _id: ulid(), user_id: me._id, token: "demo", name: "Demo" };
const settings = {};
const fail = (status, type) => Object.assign(new Error(type), { status, type });
const channelOf = (id) => {
  const channel = channels.get(id);
  if (!channel) throw fail(404, "NotFound");
  return channel;
};
const messageOf = (channel, id) => {
  const message = messages.get(channel)?.find((m) => m._id === id);
  if (!message) throw fail(404, "NotFound");
  return message;
};

const routes = [
  ...plannedRoutes({
    me,
    users,
    servers,
    channels,
    messages,
    ulid,
    post,
    publish,
    emit: (event) => emit(event),
  }),
  ...serverToolRoutes({
    me,
    users,
    servers,
    ago,
    emit: (event) => emit(event),
  }),
  ...teamRoutes({ me, users, servers, demoIcon, ulid, ago, fail }),
  [
    "GET",
    "/discover/servers",
    (_, __, query) => {
      const text = (query.get("query") ?? "").toLowerCase();
      const found = listed.filter(
        (server) =>
          ["category", "language"].every(
            (key) => !query.has(key) || server[key] === query.get(key),
          ) && JSON.stringify(server).toLowerCase().includes(text),
      );
      return { servers: found, total: found.length };
    },
  ],
  ["GET", "/servers/:id/invites", () => []],
  [
    "GET",
    "/servers/:id/discover",
    ([id]) => ({
      listed: !!servers.get(id)?.discoverable,
      qualifies: true,
      banned: false,
      has_icon: true,
      has_description: true,
      members: 31,
      members_needed: 25,
      days: 100,
      days_needed: 7,
    }),
  ],
  [
    "PUT",
    "/servers/:id/discover",
    ([id], listing) => {
      const data = { discoverable: true, listing };
      Object.assign(servers.get(id), data);
      emit({ type: "ServerUpdate", id, data, clear: [] });
      return {};
    },
  ],
  [
    "PUT",
    "/servers/:id/address",
    ([id], data) => {
      Object.assign(servers.get(id), data);
      emit({ type: "ServerUpdate", id, data, clear: [] });
      return servers.get(id);
    },
  ],
  ["GET", "/", () => config],
  [
    "POST",
    "/auth/session/login",
    (_, body) => {
      if (unconfirmed.has(body?.email)) throw fail(403, "UnverifiedAccount");
      return { result: "Success", ...session };
    },
  ],
  ["POST", "/auth/session/logout", () => null],
  [
    "GET",
    "/auth/session/all",
    () => [{ _id: session._id, name: session.name }],
  ],
  [
    "POST",
    "/auth/account/create",
    (_, body) => void unconfirmed.add(body.email),
  ],
  ["POST", "/auth/account/reverify", () => null],
  [
    "GET",
    "/auth/account/username/:name",
    ([name]) =>
      isTaken(name)
        ? {
            available: false,
            suggestions: [
              `${name}_`,
              `its.${name}`,
              `${name}.chat`,
              `${name}27`,
              `${name}4821`,
            ],
          }
        : { available: true, suggestions: [] },
  ],
  [
    "POST",
    "/auth/account/verify_code",
    (_, body) => {
      if (body.code !== DEMO_CODE) throw fail(401, "InvalidToken");
      unconfirmed.delete(body.email);
      return { result: "WithTicket", ticket: { token: "demo" } };
    },
  ],
  ["GET", "/auth/account", () => ({ _id: me._id, email: "demo@example.com" })],
  [
    "GET",
    "/auth/mfa",
    () => ({
      email_otp: false,
      trusted_handover: false,
      email_mfa: false,
      totp_mfa: false,
      security_key_mfa: false,
      recovery_active: false,
    }),
  ],
  ["GET", "/onboard/hello", () => ({ onboarding: false })],
  [
    "POST",
    "/sync/settings/fetch",
    (_, body) =>
      Object.fromEntries(
        (body.keys ?? [])
          .filter((k) => k in settings)
          .map((k) => [k, settings[k]]),
      ),
  ],
  [
    "POST",
    "/sync/settings/set",
    (_, body, query) => {
      const time = Number(query.get("timestamp") ?? Date.now());
      for (const [key, value] of Object.entries(body))
        settings[key] = [time, value];
      return null;
    },
  ],
  ["GET", "/sync/unreads", () => [...unreads.values()]],
  ["GET", "/users/:id", ([id]) => users.get(id === "@me" ? me._id : id)],
  [
    "GET",
    "/bots/@me",
    () => ({
      bots: [
        {
          _id: murphy._id,
          owner: me._id,
          token: "demo-token",
          public: true,
          default_permissions: 0,
        },
      ],
      users: [murphy],
    }),
  ],
  [
    "GET",
    "/bots/:id/discover",
    () => ({
      listed: false,
      qualifies: true,
      banned: false,
      public: true,
      has_avatar: true,
      servers: 7,
      servers_needed: 5,
      verified: false,
      answer: "Bot nie odpowiada na komendę /pomoc.",
    }),
  ],
  [
    "PATCH",
    "/users/:id",
    (_, body) => {
      Object.assign(
        me,
        body.display_name !== undefined
          ? { display_name: body.display_name }
          : {},
        body.status ? { status: { ...me.status, ...body.status } } : {},
        body.privacy ? { privacy: body.privacy } : {},
      );
      emit({ type: "UserUpdate", id: me._id, data: me, clear: [] });
      return me;
    },
  ],
  ["GET", "/users/:id/profile", ([id]) => ({ content: profiles[id] })],
  [
    "GET",
    "/users/:id/mutual",
    ([id]) => ({
      users: [ola._id, nina._id].filter((user) => user !== id),
      servers: [games._id],
      channels: [],
    }),
  ],
  ["GET", "/users/:id/dm", ([id]) => dm(users.get(id))],
  [
    "PUT",
    "/users/:id/friend",
    ([id]) => {
      const user = users.get(id);
      user.relationship = "Friend";
      emit({ type: "UserRelationship", id: me._id, user });
      emit({
        type: "UserUpdate",
        id,
        data: { relationship: "Friend" },
        clear: [],
      });
      return user;
    },
  ],
  [
    "DELETE",
    "/users/:id/friend",
    ([id]) => {
      const user = users.get(id);
      user.relationship = "None";
      emit({
        type: "UserUpdate",
        id,
        data: { relationship: "None" },
        clear: [],
      });
      return user;
    },
  ],
  [
    "POST",
    "/servers/create",
    (_, body) => {
      const server = addServer(body.name, me, [me], [["Ogólne", [["ogólny"]]]]);
      return {
        server,
        channels: server.channels.map((id) => channels.get(id)),
      };
    },
  ],
  [
    "GET",
    "/servers/:id/members",
    ([id]) => {
      const list = members.filter((m) => m._id.server === id);
      return { members: list, users: list.map((m) => users.get(m._id.user)) };
    },
  ],
  [
    "POST",
    "/servers/:id/channels",
    ([id], body) => {
      const server = servers.get(id);
      const channel = addChannel({
        channel_type: "TextChannel",
        server: id,
        name: body.name,
        ...(body.type === "Voice" ? { voice: {} } : {}),
      });
      server.channels.push(channel._id);
      emit({ type: "ChannelCreate", ...channel });
      return channel;
    },
  ],
  ["PUT", "/servers/:id/ack", () => null],
  ["GET", "/premium/status", () => ({ ...premium, plans: PLANS })],
  ["GET", "/premium/health", () => ({ ok: true, login: true })],
  [
    "POST",
    "/premium/session",
    () => {
      setPremium(DEMO_PREMIUM());
      return { result: "Success", ...session };
    },
  ],
  ["POST", "/premium/link", () => ({ url: `${BASE}/premium/demo` })],
  ["POST", "/premium/sync", () => premium],
  [
    "DELETE",
    "/premium/link",
    () => setPremium({ linked: null, plan: null, expiresAt: null }),
  ],
  [
    "DELETE",
    "/users/:id/block",
    ([id]) => {
      const user = users.get(id);
      user.relationship = "None";
      emit({
        type: "UserUpdate",
        id,
        data: { relationship: "None" },
        clear: [],
      });
      return user;
    },
  ],
  ["GET", "/channels/:id", ([id]) => channelOf(id)],
  [
    "PUT",
    "/channels/:id/ack/:message",
    ([id, message]) => {
      read(channelOf(id), message);
      return null;
    },
  ],
  [
    "POST",
    "/channels/:id/invites",
    ([id]) => ({
      type: "Server",
      _id: "demo1234",
      server: channelOf(id).server,
      creator: me._id,
      channel: id,
    }),
  ],
  [
    "POST",
    "/channels/:id/join_call",
    () => {
      throw fail(400, "LiveKitUnavailable");
    },
  ],
  [
    "GET",
    "/channels/:id/messages",
    ([id], _, query) => {
      channelOf(id);
      let list = [...messages.get(id)].sort((a, b) => (a._id < b._id ? -1 : 1));
      const [before, after] = [query.get("before"), query.get("after")];
      if (before) list = list.filter((m) => m._id < before);
      if (after) list = list.filter((m) => m._id > after);
      if (query.get("sort") !== "Oldest") list.reverse();
      list = list.slice(0, Number(query.get("limit") ?? 50));
      return query.get("include_users") === "true"
        ? {
            messages: list,
            users: [...users.values()],
            members: members.filter(
              (m) => m._id.server === channels.get(id).server,
            ),
          }
        : list;
    },
  ],
  [
    "POST",
    "/channels/:id/search",
    ([id], body) => {
      const list = messages
        .get(id)
        .filter((m) =>
          m.content
            ?.toLowerCase()
            .includes(String(body.query ?? "").toLowerCase()),
        );
      return { messages: list, users: [...users.values()], members: [] };
    },
  ],
  [
    "POST",
    "/channels/:id/messages",
    ([id], body) => {
      const channel = channelOf(id);
      const message = publish(
        post(channel, me, body.content, Date.now(), {
          nonce: body.nonce,
          // files aren't kept here, so neither are banners
          embeds: body.embeds?.map(({ media: _, ...embed }) => ({
            type: "Text",
            ...embed,
          })),
          replies: body.replies?.map((r) => r.id),
          attachments: body.attachments?.map(demoFile),
        }),
      );
      if (channel.channel_type !== "SavedMessages") {
        const other = channel.recipients
          ? users.get(channel.recipients.find((user) => user !== me._id))
          : murphy;
        setTimeout(
          () => emit({ type: "ChannelStartTyping", id, user: other._id }),
          400,
        );
        setTimeout(() => {
          emit({ type: "ChannelStopTyping", id, user: other._id });
          publish(
            post(channel, other, "To automatyczna odpowiedź serwera demo. 👋"),
          );
        }, 1600);
      }
      return message;
    },
  ],
  [
    "GET",
    "/channels/:id/messages/:message",
    ([id, message]) => messageOf(id, message),
  ],
  ["GET", "/servers/:id/automod", () => automod],
  ["PUT", "/servers/:id/automod", (_, body) => Object.assign(automod, body)],
  [
    "PUT",
    "/servers/:id/welcome",
    ([id], body) => {
      const server = servers.get(id);
      server.welcome = body;
      emit({ type: "ServerUpdate", id, data: { welcome: body }, clear: [] });
      return server;
    },
  ],
  [
    "DELETE",
    "/servers/:id/welcome",
    ([id]) => {
      const server = servers.get(id);
      delete server.welcome;
      emit({ type: "ServerUpdate", id, data: {}, clear: ["Welcome"] });
      return server;
    },
  ],
  ...["PUT", "DELETE"].map((method) => [
    method,
    "/servers/:id/welcome/roles/:role",
    ([id, role]) => {
      const member = members.find(
        ({ _id }) => _id.server === id && _id.user === me._id,
      );
      member.roles = member.roles.filter((entry) => entry !== role);
      if (method === "PUT") member.roles.push(role);
      const data = { roles: member.roles };
      emit({ type: "ServerMemberUpdate", id: member._id, data, clear: [] });
      return member;
    },
  ]),
  [
    "PATCH",
    "/channels/:id/messages/:message",
    ([id, messageId], body) => {
      const message = messageOf(id, messageId);
      message.content = body.content ?? message.content;
      if (body.attachments)
        message.attachments = body.attachments.map(
          (id) =>
            message.attachments?.find((file) => file._id === id) ??
            demoFile(id),
        );
      message.edited = new Date().toISOString();
      emit({
        type: "MessageUpdate",
        id: messageId,
        channel: id,
        data: {
          content: message.content,
          attachments: message.attachments,
          edited: message.edited,
        },
      });
      return message;
    },
  ],
  [
    "DELETE",
    "/channels/:id/messages/:message",
    ([id, messageId]) => {
      messages.set(
        id,
        messages.get(id).filter((m) => m._id !== messageId),
      );
      emit({ type: "MessageDelete", id: messageId, channel: id });
      return null;
    },
  ],
  [
    "PUT",
    "/channels/:id/messages/:message/reactions/:emoji",
    ([id, messageId, emoji]) => {
      const message = messageOf(id, messageId);
      ((message.reactions ??= {})[emoji] ??= []).push(me._id);
      emit({
        type: "MessageReact",
        id: messageId,
        channel_id: id,
        user_id: me._id,
        emoji_id: emoji,
      });
      return null;
    },
  ],
  [
    "DELETE",
    "/channels/:id/messages/:message/reactions/:emoji",
    ([id, messageId, emoji]) => {
      const message = messageOf(id, messageId);
      if (message.reactions?.[emoji])
        message.reactions[emoji] = message.reactions[emoji].filter(
          (user) => user !== me._id,
        );
      emit({
        type: "MessageUnreact",
        id: messageId,
        channel_id: id,
        user_id: me._id,
        emoji_id: emoji,
      });
      return null;
    },
  ],
].map(([method, path, handler]) => ({
  method,
  handler,
  pattern: new RegExp(`^${path.replace(/:\w+/g, "([^/]+)")}/?$`),
}));

const COLOURS = [
  "#ff6b5e",
  "#ffd0c2",
  "#ffd34d",
  "#3ccf8e",
  "#ffb3a6",
  "#c9b3ad",
];
function avatar(id) {
  const list = [...users.keys()];
  const name = users.get(id)?.display_name ?? "M";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${COLOURS[Math.max(0, list.indexOf(id)) % COLOURS.length]}"/><text x="32" y="43" font-family="sans-serif" font-weight="800" font-size="30" text-anchor="middle" fill="#1a0c0a">${name[0]}</text></svg>`;
}

const server = createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", APP);
  res.setHeader(
    "Access-Control-Allow-Headers",
    req.headers["access-control-request-headers"] ?? "*",
  );
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE");
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Credentials", "true");
    return res.writeHead(204).end();
  }

  res.setHeader("Access-Control-Allow-Credentials", "true");

  const url = new URL(req.url, BASE);
  // Discord itself is skipped in the demo
  if (url.pathname === "/premium/login")
    return res.writeHead(303, { Location: `${APP}/login/discord#demo` }).end();
  if (url.pathname === "/premium/demo") {
    setPremium(DEMO_PREMIUM());
    return res
      .writeHead(200, { "Content-Type": "text/html; charset=utf-8" })
      .end("<h1>Demo: Discord connected</h1><p>You can close this window.</p>");
  }
  const image = url.pathname.match(/^\/users\/([^/]+)\/default_avatar/);
  const icon = url.pathname.match(/icons\/(icon-\d)/);
  if (icon)
    return res
      .writeHead(200, { "Content-Type": "image/svg+xml" })
      .end(avatar(icon[1]));
  if (image)
    return res
      .writeHead(200, { "Content-Type": "image/svg+xml" })
      .end(avatar(image[1]));

  const reply = (status, data) =>
    data === null || data === undefined
      ? res.writeHead(204).end()
      : res
          .writeHead(status, { "Content-Type": "application/json" })
          .end(JSON.stringify(data));

  try {
    if (req.method === "POST" && url.pathname.endsWith("/attachments")) {
      const form = await new globalThis.Response(Readable.toWeb(req), {
        headers: { "Content-Type": req.headers["content-type"] },
      }).formData();
      const upload = form.get("file");
      const kind = upload.type.split("/")[0];
      const file = {
        _id: ulid(),
        tag: "attachments",
        filename: upload.name,
        metadata: { type: kind === "audio" ? "Audio" : "File" },
        content_type: upload.type,
        size: upload.size,
      };
      uploads.set(file._id, {
        file,
        data: Buffer.from(await upload.arrayBuffer()),
      });
      return reply(200, { id: file._id });
    }
    const upload = uploads.get(
      url.pathname.match(/\/attachments\/([^/]+)/)?.[1],
    );
    if (upload)
      return res
        .writeHead(200, { "Content-Type": upload.file.content_type })
        .end(upload.data);

    let raw = "";
    for await (const chunk of req) raw += chunk;
    for (const route of routes) {
      const match =
        route.method === req.method && url.pathname.match(route.pattern);
      if (match)
        return reply(
          200,
          route.handler(
            match.slice(1).map(decodeURIComponent),
            raw ? JSON.parse(raw) : {},
            url.searchParams,
          ),
        );
    }
    console.info("Not part of the demo:", req.method, url.pathname);
    throw fail(404, "NotFound");
  } catch (error) {
    if (!error.status) console.error(error);
    reply(error.status ?? 500, { type: error.type ?? "InternalError" });
  }
});

new WebSocketServer({ server, path: "/ws" }).on("connection", (socket) => {
  sockets.add(socket);
  socket.on("close", () => sockets.delete(socket));
  socket.on("message", (data) => {
    const event = JSON.parse(data);
    if (event.type === "Ping")
      socket.send(JSON.stringify({ type: "Pong", data: event.data }));
  });
  socket.send(JSON.stringify({ type: "Authenticated" }));
  socket.send(
    JSON.stringify({
      type: "Ready",
      users: [...users.values()],
      servers: [...servers.values()],
      channels: [...channels.values()],
      members: members.filter((m) => m._id.user === me._id),
      emojis: [],
      voice_states: voiceStates,
      entitlements: entitlements(),
    }),
  );
});

server.listen(PORT, "127.0.0.1", () =>
  console.info(
    `Demo server ready. Open ${APP} and log in with any email and password.\nSign up with any details, the code is always ${DEMO_CODE}.`,
  ),
);
