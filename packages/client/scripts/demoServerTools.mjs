/**
 * Log and tag of a server, with made-up entries
 */
export function serverToolRoutes({ me, users, servers, ago, emit }) {
  const everyone = [...users.values()];
  const id = (name) => everyone.find((user) => user.username === name)._id;
  const games = [...servers.values()][0];
  const channel = games.channels[0];

  Object.assign(games, {
    tag: { text: "GRY", icon: "gamepad", colour: "#8f7bff", open: true },
  });
  const ownTag = () => ({ ...games.tag, server: games._id });
  for (const name of ["ola", "nina"]) users.get(id(name)).tag = ownTag();
  // somebody from a server that this account is not in
  users.get(id("zuza")).tag = {
    text: "FOTO",
    icon: "star",
    colour: "#ffd24a",
    open: true,
    server: ago(1000),
  };

  const log = [
    [
      "ola",
      {
        type: "MessageEdit",
        author: id("ola"),
        channel,
        message: ago(1),
        before: "Gramy o 20?",
        after: "Gramy o 21, pasuje wszystkim?",
      },
    ],
    [
      me.username,
      {
        type: "MessageDelete",
        author: id("tomek"),
        channel,
        content: "Darmowe skiny, klikajcie!!!",
        files: 1,
      },
      "Reklama",
    ],
    [
      me.username,
      {
        type: "MessageBulkDelete",
        channel,
        count: 2,
        messages: [
          { author: id("tomek"), content: "Pierwsza wiadomość", files: 0 },
          { author: id("nina"), content: "Druga wiadomość", files: 0 },
        ],
      },
    ],
    [
      "nina",
      {
        type: "MessageDelete",
        author: id("nina"),
        channel,
        content: "Pomyłka, nie ten kanał",
        files: 0,
      },
    ],
    [
      me.username,
      { type: "BanCreate", user: id("spamer") },
      "Spam na każdym kanale",
    ],
    [
      me.username,
      {
        type: "ServerEdit",
        before: { name: "Gry" },
        after: { name: "Wieczór gier" },
      },
    ],
    [me.username, { type: "ChannelCreate", channel, name: "pomysły" }],
  ].map(([name, action, reason], i) => ({
    _id: ago((i + 1) * 2_700_000),
    server: games._id,
    user: id(name),
    action,
    reason,
  }));

  return [
    [
      "GET",
      "/servers/:id/audit_logs",
      (_, __, query) => {
        const types = query.getAll("type");
        return {
          audit_logs: log.filter(
            (entry) =>
              (!types.length || types.includes(entry.action.type)) &&
              (!query.has("user") || entry.user === query.get("user")),
          ),
          users: everyone,
          members: [],
        };
      },
    ],
    [
      "GET",
      "/servers/:id/tag/:text",
      ([, text]) => ({
        valid: true,
        available: text.toLowerCase() !== "join",
      }),
    ],
    [
      "PUT",
      "/servers/:id/tag",
      ([server], tag) => {
        Object.assign(servers.get(server), { tag });
        emit({ type: "ServerUpdate", id: server, data: { tag }, clear: [] });
        return servers.get(server);
      },
    ],
    [
      "PUT",
      "/users/@me/tag",
      (_, { server }) => {
        const tag = { ...servers.get(server).tag, server };
        me.tag = tag;
        emit({ type: "UserUpdate", id: me._id, data: { tag }, clear: [] });
        return me;
      },
    ],
    [
      "DELETE",
      "/channels/:id/messages/bulk",
      ([target], { ids }) =>
        emit({ type: "BulkMessageDelete", channel: target, ids }),
    ],
    [
      "GET",
      "/invites/~:tag",
      ([tag]) => ({
        type: "Server",
        code: `~${tag}`,
        server_id: ago(1000),
        server_name: "Foto Zuzy",
        channel_id: ago(900),
        channel_name: "ogólny",
        user_name: "zuza",
        member_count: 12,
      }),
    ],
  ];
}
