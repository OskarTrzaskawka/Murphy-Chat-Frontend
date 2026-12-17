/**
 * Public list of bots and the panel of our team, with made-up people
 */
export function teamRoutes({ me, users, servers, demoIcon, ulid, ago, fail }) {
  const DAY = 86_400_000;
  const listing = {
    category: "Moderation",
    description:
      "Pilnuje porządku, wita nowe osoby i prowadzi dziennik zmian na serwerze.",
    languages: ["pl", "en"],
    tags: ["moderacja", "powitania"],
  };

  const bots = [
    ["Murphy", listing, 41, true],
    [
      "Grajek",
      {
        category: "Music",
        description:
          "Puszcza muzykę na kanałach głosowych, z kolejką i tekstem.",
        languages: ["pl"],
        tags: ["muzyka"],
      },
      23,
    ],
    [
      "Quizzy",
      {
        category: "Games",
        description: "Daily quizzes with points and a ranking for your server.",
        languages: ["en", "de"],
        tags: ["quiz", "ranking"],
      },
      12,
    ],
  ].map(([name, about, count, official], i) => ({
    _id: ago((60 - i) * DAY),
    name,
    avatar: demoIcon(`icon-${i}`, "icons"),
    ...about,
    servers: count,
    online: i !== 1,
    official: !!official,
  }));

  const person = (user, extra) => ({
    _id: user._id,
    username: user.username,
    discriminator: user.discriminator,
    display_name: user.display_name,
    bot: !!user.bot,
    badges: user.badges ?? 0,
    given_badges: 0,
    flags: user.flags ?? 0,
    team: user === me,
    owner: user === me,
    ...extra,
  });
  const everyone = [...users.values()];
  const named = (name) => everyone.find((user) => user.username === name);
  const find = (id) => {
    const user = users.get(id);
    if (!user) throw fail(404, "NotFound");
    return user;
  };

  const requests = [
    {
      person: person(named("murphy")),
      owner: person(named("ola")),
      public: true,
      verified: false,
      listed: false,
      servers: 7,
      // may ban, kick and manage the server
      permissions: 2 + 64 + 128 + 1048576,
      request: listing,
      owner_bots: 2,
    },
  ];
  const log = [
    ["server_official", "Wieczór gier"],
    ["badges", "nina", "Tłumaczyła czat"],
    ["bot_approve", "Grajek"],
  ].map(([action, name, reason], i) => ({
    _id: ago((i + 1) * 5_000_000),
    user: me._id,
    action,
    name,
    reason,
  }));
  const serverOf = (server) => ({
    _id: server._id,
    name: server.name,
    description: server.description,
    owner: server.owner,
    members: 31,
    listed: !!server.discoverable,
    official: false,
    banned_from_list: false,
  });
  const members = [
    {
      _id: named("ola")._id,
      permissions: 1 | 32,
      note: "Sprawdza boty",
      added_by: me._id,
      added_at: new Date(Date.now() - 4 * DAY).toISOString(),
      person: person(named("ola"), { team: true }),
      needs_two_step: true,
    },
  ];
  const write = (action, name, reason) =>
    log.unshift({ _id: ulid(), user: me._id, action, name, reason });

  const paged = (items, query) => {
    const start = ((Number(query.get("page")) || 1) - 1) * 25;
    return { items: items.slice(start, start + 25), total: items.length };
  };

  return [
    [
      "GET",
      "/discover/bots",
      (_, __, query) => {
        const text = (query.get("query") ?? "").toLowerCase();
        const found = bots.filter(
          (bot) =>
            (!query.has("category") ||
              bot.category === query.get("category")) &&
            (!query.has("language") ||
              bot.languages.includes(query.get("language"))) &&
            JSON.stringify(bot).toLowerCase().includes(text),
        );
        return { bots: found, total: found.length };
      },
    ],
    [
      "GET",
      "/team/me",
      () => ({
        member: true,
        owner: true,
        permissions: 127,
        needs_two_step: false,
        two_step: false,
        waiting_bots: requests.length,
        open_reports: 1,
      }),
    ],
    [
      "GET",
      "/team/stats",
      () => ({
        people: 1284,
        people_today: 17,
        people_this_week: 96,
        servers: 143,
        servers_this_week: 8,
        bots: 25,
        team: 2,
      }),
    ],
    ["GET", "/team/log", () => ({ entries: log, people: [person(me)] })],
    ["GET", "/team/members", () => members],
    [
      "PUT",
      "/team/members/:id",
      ([id], { permissions, note }) => {
        const old = members.find((member) => member._id === id);
        const member = Object.assign(old ?? { _id: id }, {
          permissions,
          note,
          added_by: me._id,
          added_at: new Date().toISOString(),
          person: users.has(id) ? person(users.get(id)) : undefined,
          needs_two_step: users.has(id),
        });
        if (!old) members.push(member);
        return member;
      },
    ],
    [
      "DELETE",
      "/team/members/:id",
      ([id]) => {
        members.splice(
          members.findIndex((member) => member._id === id),
          1,
        );
      },
    ],
    ["GET", "/team/bots", () => requests],
    ["GET", "/team/bots/all", (_, __, query) => paged(requests, query)],
    [
      "GET",
      "/team/bots/:id",
      ([id]) => {
        const bot = requests.find((entry) => entry.person._id === id);
        if (!bot) throw fail(404, "NotFound");
        return bot;
      },
    ],
    [
      "POST",
      "/team/bots/:id",
      ([id], { decision, reason }) => {
        const index = requests.findIndex((entry) => entry.person._id === id);
        const [bot] = requests.splice(index, 1);
        write(`bot_${decision.toLowerCase()}`, bot.person.username, reason);
      },
    ],
    [
      "GET",
      "/team/people",
      (_, __, query) => {
        const text = (query.get("query") ?? "").toLowerCase();
        // repeated, so that there is more than one page
        const found = Array.from({ length: 12 }, () => everyone)
          .flat()
          .filter(
            (user) =>
              !user.bot &&
              (user._id === query.get("query") || user.username.includes(text)),
          );
        return paged(
          found.map((user) => person(user)),
          query,
        );
      },
    ],
    [
      "GET",
      "/team/people/:id",
      ([id]) => ({
        person: person(find(id)),
        discord: true,
        two_step: false,
        online: true,
        memberships: 5,
        servers: [...servers.values()]
          .filter((server) => server.owner === id)
          .map(serverOf),
        bots: everyone
          .filter((user) => user.bot?.owner === id)
          .map((user) => person(user)),
        log: log.filter((entry) => entry.name === find(id).username),
      }),
    ],
    [
      "PUT",
      "/team/people/:id/badges",
      ([id], { badges }) => {
        find(id).badges = badges;
        write("badges", find(id).username);
        return person(find(id), { given_badges: badges });
      },
    ],
    [
      "PUT",
      "/team/people/:id/premium",
      ([id], { days }) => {
        write("premium", find(id).username);
        return person(find(id), {
          premium_until: new Date(Date.now() + days * DAY).toISOString(),
        });
      },
    ],
    [
      "PUT",
      "/team/people/:id/suspension",
      ([id], { reason }) => {
        find(id).flags = 1;
        write("suspend", find(id).username, reason);
        return person(find(id));
      },
    ],
    [
      "DELETE",
      "/team/people/:id/suspension",
      ([id]) => {
        find(id).flags = 0;
        write("unsuspend", find(id).username);
      },
    ],
    [
      "GET",
      "/team/servers",
      (_, __, query) =>
        paged(
          [...servers.values()]
            .filter((server) =>
              server.name
                .toLowerCase()
                .includes((query.get("query") ?? "").toLowerCase()),
            )
            .map(serverOf),
          query,
        ),
    ],
    [
      "PATCH",
      "/team/servers/:id",
      ([id], data) => ({ ...serverOf(servers.get(id)), ...data }),
    ],
    [
      "GET",
      "/team/reports",
      (_, __, query) =>
        query.get("status") === "Created"
          ? [
              {
                _id: ago(3_000_000),
                author: person(named("nina")),
                kind: "Message",
                target: ulid(),
                about: person(named("spamer")),
                why: "SpamAbuse",
                context: "Wysyła to samo na każdym kanale.",
                content: "Darmowe nagrody!!! Kliknij tutaj",
                status: "Created",
                notes: "",
              },
            ]
          : [],
    ],
  ];
}
