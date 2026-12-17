import type { Documentation } from "../types";

export default {
  title: "Build a bot for Murphy Chat",
  intro:
    "A bot is an account that your program controls. It can answer commands, play music, keep order on a server and do everything else that an account can do.",
  contents: "Contents",
  copy: "Copy",
  copied: "Copied",
  create: "Create a bot",
  sections: [
    {
      id: "start",
      title: "Your first bot in five minutes",
      blocks: [
        {
          steps: [
            "Open Settings, then My Bots, and press Create Bot.",
            "Press Copy Token. The token is the password of your bot.",
            "Save the code below as `bot.mjs` and start it as shown.",
            "Open your bot in the settings, press Invite Bot and choose your server. You need the permission to manage it.",
            "Write `!ping` on that server.",
          ],
        },
        { code: "node", label: "JavaScript" },
        { code: "run", label: "Start" },
        { text: "The same in Python, with one command:" },
        { code: "python", label: "Python" },
      ],
    },
    {
      id: "list",
      title: "Get your bot on our list",
      blocks: [
        {
          text: "People look for bots under Discover, in the tab Bots. Your bot gets there in six steps:",
        },
        {
          steps: [
            "Open Settings, My Bots, and choose your bot.",
            "Give it an avatar. A banner is not required, but it makes the card stand out.",
            "Tick Allow others to invite your bot and save.",
            "Press Copy Invite URL and share the link until at least 5 servers use your bot.",
            "Scroll down to Public list. Choose what the bot does, tick the languages that it speaks, write a description of 30 to 200 characters and add up to 5 tags.",
            "Press Send it for a check and keep the bot online. Somebody on our team tries it out.",
          ],
        },
        {
          text: "You get a message when we are done. If something has to change, it says what, and you can send the bot again. Later changes of the description are checked too, and until then the list shows the old one. The same part of the settings always shows what is still missing, with a tick next to everything that is done.",
        },
        {
          table: [
            [
              "Description",
              "What the bot is good for, in one or two sentences",
            ],
            [
              "Category",
              "Moderation, music, fun, games, useful things, community or other",
            ],
            ["Languages", "Only those in which the bot really answers"],
            [
              "Tags",
              "Words that people search for, for example `welcome` or `radio`",
            ],
          ],
        },
        { text: "Your bot leaves the list by itself when:" },
        {
          list: [
            "others may no longer invite it,",
            "it has no avatar,",
            "you press Remove from the list.",
          ],
        },
        {
          text: "The order is simple: more servers come first, then bots that are online. So keep your program running.",
        },
        {
          text: "We check every bot so that nobody invites one that raids servers. Ask only for permissions that the bot needs: one that wants to ban, kick and delete channels without a reason is turned down. Until we have checked it, a bot can be on 20 servers at most. We remove bots that spam, steal data, pretend to be somebody else or don't do what they promise. Those can't come back.",
        },
      ],
    },
    {
      id: "requirements",
      title: "Requirements",
      blocks: [
        {
          list: [
            "A Murphy Chat account with a verified email. You can have 5 bots, and 15 with Murphy Premium.",
            "A name of 2 to 32 characters: letters, digits, dots, hyphens and underscores. Names that look like ours are reserved.",
            "Any programming language that can send HTTPS requests and open a WebSocket.",
            "A computer that is always on, for example a small server. The bot is only online while your program runs.",
            "Respect for privacy: keep only the data that your bot needs, and delete it when someone asks.",
            "No spam, no mass messages and no programs that control normal accounts.",
          ],
        },
      ],
    },
    {
      id: "token",
      title: "Keep the token secret",
      blocks: [
        {
          text: "Whoever has the token can do everything that your bot can. Never put it into your code, a screenshot or a public repository. Use an environment variable like in the example.",
        },
        {
          text: "If it ever gets out, open your bot in the settings and press Reset Token. The old one stops working at once.",
        },
      ],
    },
    {
      id: "basics",
      title: "How it works",
      blocks: [
        {
          table: [
            [
              "HTTPS",
              "`https://chat.themurphybot.com/api`",
              "Do something: send, edit, ban",
            ],
            [
              "WebSocket",
              "`wss://chat.themurphybot.com/ws`",
              "Hear what is happening",
            ],
          ],
        },
        {
          list: [
            "Every HTTPS request needs the header `X-Bot-Token`.",
            "After connecting to the WebSocket, send `Authenticate` with your token right away. The server answers with `Authenticated` and then `Ready`, which lists the servers, channels and people that your bot knows.",
            "Send `Ping` every 20 seconds. Connect again if the connection closes.",
            "Ids have 26 characters and begin with the time at which something was created.",
          ],
        },
        {
          text: "Every address that you can use is described in the OpenAPI format. Many tools turn this file into ready-made code:",
          link: ["/api/openapi.json", "openapi.json"],
        },
      ],
    },
    {
      id: "events",
      title: "Events",
      blocks: [
        {
          table: [
            ["`Message`", "Somebody wrote a message"],
            [
              "`MessageUpdate`, `MessageDelete`",
              "A message was changed or deleted",
            ],
            [
              "`MessageReact`, `MessageUnreact`",
              "A reaction was added or removed",
            ],
            [
              "`ServerMemberJoin`, `ServerMemberLeave`",
              "Somebody joined or left a server",
            ],
            ["`ServerMemberUpdate`", "A nickname, roles or a timeout changed"],
            [
              "`ServerCreate`, `ServerDelete`",
              "Your bot was added to a server or removed",
            ],
            [
              "`ChannelCreate`, `ChannelUpdate`, `ChannelDelete`",
              "Channels changed",
            ],
            [
              "`VoiceChannelJoin`, `VoiceChannelLeave`",
              "Somebody joined or left a voice channel",
            ],
            ["`Bulk`", "Several events at once, in the list `v`"],
          ],
        },
      ],
    },
    {
      id: "messages",
      title: "Messages and embeds",
      blocks: [
        {
          text: "Mention somebody with `<@id>`. An embed is a frame with a colour, a title, pictures and a footer. It needs the permission `SendEmbeds`.",
        },
        { code: "embed", label: "Embed" },
        {
          text: "Reactions work like buttons if you allow nothing else. Your bot hears about each press with `MessageReact`.",
        },
        { code: "buttons", label: "Reactions" },
      ],
    },
    {
      id: "moderation",
      title: "Moderation",
      blocks: [
        {
          text: "The bot needs the right permission and a role above the person that it is about.",
        },
        { code: "moderation", label: "Moderation" },
      ],
    },
    {
      id: "permissions",
      title: "Permissions",
      blocks: [
        {
          text: "Ask only for what your bot really uses. Every permission has its number. Add up the numbers of those that you need.",
        },
        { permissions: true },
      ],
    },
    {
      id: "limits",
      title: "Speed limits",
      blocks: [
        {
          table: [
            ["Sending messages", "7 in 7 seconds for each channel"],
            ["Other things in a channel", "15 in 10 seconds"],
            ["Changing a server", "5 in 10 seconds"],
            ["Kicking, banning and muting", "30 in 10 seconds for each server"],
            ["Everything else", "10 in 10 seconds"],
          ],
        },
        {
          text: "If you are too fast, the server answers 429 and says in `retry_after` how many milliseconds to wait. The headers tell you before that how much is left.",
        },
        { code: "ratelimit", label: "429" },
      ],
    },
    {
      id: "help",
      title: "When something doesn't work",
      blocks: [
        {
          list: [
            "401: the token is wrong, or the header `X-Bot-Token` is missing.",
            "403: the bot lacks a permission, or its role is too low.",
            "404: the bot isn't on that server, or can't see the channel.",
            "The bot is offline: your program has stopped. Look at what it printed last.",
            "The bot isn't on the list: open its settings, the part Public list shows what is missing.",
          ],
        },
        {
          text: "Ask anything else on our server:",
          link: ["/invite/support", "Murphy Chat"],
        },
      ],
    },
  ],
} satisfies Documentation;
