/**
 * Threads, events, messages that are sent later, search, translation and sounds
 */
export function plannedRoutes(demo) {
  const { me, users, servers, channels, messages, ulid, emit, post, publish } =
    demo;
  const games = [...servers.values()][0];
  const HOUR = 60 * 60_000;
  const everyone = [...users.values()];
  const id = (name) => everyone.find((user) => user.username === name)._id;

  const addThread = (parent, author, name, message, age = 0) => {
    const thread = {
      _id: ulid(Date.now() - age),
      channel_type: "TextChannel",
      server: parent.server,
      name,
      thread: { channel: parent._id, author, ...(message && { message }) },
    };
    channels.set(thread._id, thread);
    messages.set(thread._id, []);
    servers.get(parent.server).channels.push(thread._id);
    return thread;
  };

  // a forum with two posts, and a thread about a message
  const forum = {
    _id: ulid(Date.now() - 100 * HOUR),
    channel_type: "TextChannel",
    server: games._id,
    name: "pomoc",
    description: "Pytania i pomysły. Jeden temat to jeden post.",
    forum: true,
  };
  channels.set(forum._id, forum);
  messages.set(forum._id, []);
  games.channels.push(forum._id);
  const posts = [
    ["nina", "Jak dołączyć do wieczoru gier?", "Wystarczy wejść na głosowy?"],
    ["zuza", "Pomysł na nową mapę", "Zamek na wyspie, co Wy na to?"],
  ];
  for (const [author, name, text] of posts) {
    const thread = addThread(forum, id(author), name, undefined, 5 * HOUR);
    post(thread, users.get(id(author)), text, Date.now() - 4 * HOUR);
  }
  const general = channels.get(games.channels[0]);
  const about = messages.get(general._id).at(-1);
  const talk = addThread(
    general,
    me._id,
    "Kto przyniesie przekąski?",
    about._id,
  );
  post(talk, users.get(id("ola")), "Mogę wziąć chipsy!");

  games.sounds = [
    { id: "s1", name: "Brawa", emoji: "👏", file: "sound" },
    { id: "s2", name: "Werble", emoji: "🥁", file: "sound" },
  ];

  let events = [
    {
      _id: ulid(),
      server: games._id,
      creator: id("ola"),
      name: "Turniej Minecraft",
      description: "Drużyny po **3 osoby**. Nagrodą jest rola Mistrza.",
      starts_at: Date.now() + 26 * HOUR,
      channel: general._id,
      weekly: true,
      interested: 7,
      going: false,
    },
  ];
  let scheduled = [];
  const sorted = (list, key) => list.sort((a, b) => a[key] - b[key]);

  const found = (list, query) =>
    list
      .filter(
        (message) =>
          (!query.query ||
            message.content
              ?.toLowerCase()
              .includes(query.query.toLowerCase())) &&
          (!query.author || message.author === query.author) &&
          (!query.pinned || message.pinned) &&
          (!query.has ||
            (query.has === "Link"
              ? message.content?.includes("http")
              : message.attachments?.length)),
      )
      .reverse();
  const result = (list) => ({ messages: list, users: everyone, members: [] });

  return [
    [
      "POST",
      "/channels/:id/threads",
      ([channel], { name, message }) => {
        const thread = addThread(channels.get(channel), me._id, name, message);
        emit({
          type: "ServerUpdate",
          id: thread.server,
          data: { channels: servers.get(thread.server).channels },
          clear: [],
        });
        emit({ type: "ChannelCreate", ...thread });
        return thread;
      },
    ],
    [
      "PATCH",
      "/channels/:id",
      ([channelId], { archived, name }) => {
        const channel = channels.get(channelId);
        if (name) channel.name = name;
        if (archived !== undefined)
          channel.thread = {
            ...channel.thread,
            closed_by: archived ? me._id : undefined,
          };
        emit({
          type: "ChannelUpdate",
          id: channelId,
          data: { name: channel.name, thread: channel.thread },
          clear: [],
        });
        return channel;
      },
    ],
    [
      "POST",
      "/channels/:id/search",
      ([channel], query) => result(found([...messages.get(channel)], query)),
    ],
    [
      "POST",
      "/servers/:id/search",
      ([server], query) =>
        result(
          found(
            servers
              .get(server)
              .channels.flatMap((channel) => messages.get(channel) ?? []),
            query,
          ),
        ),
    ],
    [
      "POST",
      "/channels/:id/messages/:message/translate",
      ([channel, message], { to }) => {
        const { content } = messages
          .get(channel)
          .find(({ _id }) => _id === message);
        return { text: `[${to}] ${content}`, from: "en" };
      },
    ],
    [
      "GET",
      "/servers/:id/events",
      ([server]) => events.filter((event) => event.server === server),
    ],
    [
      "POST",
      "/servers/:id/events",
      ([server], body) => {
        const event = {
          ...body,
          _id: ulid(),
          server,
          creator: me._id,
          interested: 1,
          going: true,
        };
        events = sorted([...events, event], "starts_at");
        return event;
      },
    ],
    [
      "PUT",
      "/servers/:id/events/:event",
      ([, event], body) =>
        Object.assign(
          events.find(({ _id }) => _id === event),
          body,
        ),
    ],
    [
      "DELETE",
      "/servers/:id/events/:event",
      ([, event]) => {
        events = events.filter(({ _id }) => _id !== event);
      },
    ],
    ...[
      ["PUT", true],
      ["DELETE", false],
    ].map(([method, going]) => [
      method,
      "/servers/:id/events/:event/interest",
      ([, eventId]) => {
        const event = events.find(({ _id }) => _id === eventId);
        if (event.going !== going) event.interested += going ? 1 : -1;
        event.going = going;
        return event;
      },
    ]),
    ["GET", "/users/@me/scheduled", () => scheduled],
    [
      "POST",
      "/channels/:id/schedule",
      ([channel], body) => {
        const message = { ...body, _id: ulid(), channel };
        scheduled = sorted([...scheduled, message], "at");
        setTimeout(
          () => {
            if (!scheduled.includes(message)) return;
            scheduled = scheduled.filter((other) => other !== message);
            publish(post(channels.get(channel), me, body.content));
          },
          Math.min(body.at - Date.now(), 2 ** 31 - 1),
        );
        return message;
      },
    ],
    [
      "DELETE",
      "/users/@me/scheduled/:message",
      ([message]) => {
        scheduled = scheduled.filter(({ _id }) => _id !== message);
      },
    ],
    [
      "POST",
      "/servers/:id/sounds",
      ([server], body) => {
        const sound = { ...body, id: ulid() };
        const { sounds = [] } = servers.get(server);
        servers.get(server).sounds = [...sounds, sound];
        emit({
          type: "ServerUpdate",
          id: server,
          data: { sounds: servers.get(server).sounds },
          clear: [],
        });
        return sound;
      },
    ],
    [
      "DELETE",
      "/servers/:id/sounds/:sound",
      ([server, sound]) => {
        const changed = servers.get(server);
        changed.sounds = changed.sounds.filter((other) => other.id !== sound);
        emit({
          type: "ServerUpdate",
          id: server,
          data: { sounds: changed.sounds },
          clear: [],
        });
        return changed;
      },
    ],
    [
      "POST",
      "/channels/:id/sounds/:sound",
      ([channel, sound]) => {
        const { server } = channels.get(channel);
        emit({
          type: "SoundPlayed",
          id: channel,
          user: me._id,
          sound: servers.get(server).sounds.find(({ id }) => id === sound),
        });
      },
    ],
  ];
}
