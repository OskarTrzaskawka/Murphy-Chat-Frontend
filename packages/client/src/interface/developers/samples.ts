/** Code in the documentation, the same in every language */
export const SAMPLES = {
  node: `// bot.mjs, needs Node.js 22 or newer and nothing else
const API = "https://chat.themurphybot.com/api";
const EVENTS = "wss://chat.themurphybot.com/ws";
const TOKEN = process.env.BOT_TOKEN;

async function api(method, path, body) {
  const response = await fetch(API + path, {
    method,
    headers: { "X-Bot-Token": TOKEN, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  // too fast: wait for as long as the server says
  if (response.status === 429) {
    const { retry_after } = await response.json();
    await new Promise((done) => setTimeout(done, retry_after));
    return api(method, path, body);
  }
  if (!response.ok) throw new Error(\`\${response.status} \${await response.text()}\`);
  return response.status === 204 ? null : response.json();
}

const COMMANDS = {
  ping: () => ({ content: "Pong! 🏓" }),
  hello: (message) => ({
    embeds: [
      {
        title: "Hello!",
        description: \`Nice to meet you, <@\${message.author}>\`,
        footer: "My first bot",
        colour: "#ff6b5e",
      },
    ],
  }),
};

async function onMessage(message, me) {
  if (message.author === me || !message.content?.startsWith("!")) return;
  const name = message.content.slice(1).split(" ")[0].toLowerCase();
  if (!Object.hasOwn(COMMANDS, name)) return;
  await api("POST", \`/channels/\${message.channel}/messages\`, {
    ...COMMANDS[name](message),
    replies: [{ id: message._id, mention: false }],
  });
}

async function start() {
  const me = (await api("GET", "/users/@me"))._id;
  const socket = new WebSocket(EVENTS);
  let ping;

  socket.onopen = () => {
    socket.send(JSON.stringify({ type: "Authenticate", token: TOKEN }));
    ping = setInterval(
      () => socket.send(JSON.stringify({ type: "Ping", data: Date.now() })),
      20_000,
    );
  };
  socket.onmessage = ({ data }) => {
    const event = JSON.parse(data);
    // several events may come at once
    for (const one of event.type === "Bulk" ? event.v : [event]) {
      if (one.type === "Ready") console.log("The bot is online");
      if (one.type === "Message") onMessage(one, me).catch(console.error);
    }
  };
  socket.onclose = () => {
    clearInterval(ping);
    connect();
  };
}

// also tries again if the server can't be reached
function connect(wait = 5000) {
  setTimeout(() => {
    start().catch((error) => {
      console.error(error);
      connect();
    });
  }, wait);
}
connect(0);`,

  python: `# bot.py, needs Python 3.11 or newer and: pip install aiohttp
import asyncio, json, os, time
import aiohttp

API = "https://chat.themurphybot.com/api"
EVENTS = "wss://chat.themurphybot.com/ws"
TOKEN = os.environ["BOT_TOKEN"]

async def keep_alive(socket):
    while True:
        await asyncio.sleep(20)
        await socket.send_json({"type": "Ping", "data": int(time.time())})

async def main():
    async with aiohttp.ClientSession(headers={"X-Bot-Token": TOKEN}) as http:
        async with http.ws_connect(EVENTS) as socket:
            await socket.send_json({"type": "Authenticate", "token": TOKEN})
            ping = asyncio.create_task(keep_alive(socket))
            async for packet in socket:
                event = json.loads(packet.data)
                events = event["v"] if event["type"] == "Bulk" else [event]
                for one in events:
                    if one["type"] == "Message" and one.get("content") == "!ping":
                        await http.post(
                            f"{API}/channels/{one['channel']}/messages",
                            json={"content": "Pong! 🏓"},
                        )
            ping.cancel()

while True:
    try:
        asyncio.run(main())
    except aiohttp.ClientError as error:
        print(error)
    time.sleep(5)`,

  run: `# Windows (PowerShell)
$env:BOT_TOKEN = "your token"; node bot.mjs

# Linux and macOS
BOT_TOKEN="your token" node bot.mjs`,

  embed: `POST /channels/{channel}/messages
{
  "embeds": [
    {
      "title": "Tournament",
      "url": "https://example.com",
      "description": "Starts at **8 pm**",
      "footer": "Season 1",
      "colour": "#3b82f6",
      "image_url": "https://example.com/banner.png",
      "thumbnail_url": "https://example.com/logo.png"
    }
  ]
}`,

  buttons: `POST /channels/{channel}/messages
{
  "content": "Are you coming?",
  "interactions": { "reactions": ["👍", "👎"], "restrict_reactions": true }
}`,

  moderation: `# Mute someone until a certain time
PATCH /servers/{server}/members/{user}
{ "timeout": "2030-01-01T12:00:00Z" }

# Remove someone from the server
DELETE /servers/{server}/members/{user}

# Ban someone, and delete what they wrote in the last day
PUT /servers/{server}/bans/{user}
{ "reason": "Spam", "delete_message_seconds": 86400 }`,

  ratelimit: `HTTP 429
{ "retry_after": 3120 }

X-RateLimit-Limit: 7
X-RateLimit-Remaining: 0
X-RateLimit-Reset-After: 3120`,
} as const;

/** Position of the bit, and its name */
export const PERMISSIONS: [number, string][] = [
  [20, "ViewChannel"],
  [21, "ReadMessageHistory"],
  [22, "SendMessage"],
  [23, "ManageMessages"],
  [26, "SendEmbeds"],
  [27, "UploadFiles"],
  [28, "Masquerade"],
  [29, "React"],
  [6, "KickMembers"],
  [7, "BanMembers"],
  [8, "TimeoutMembers"],
  [9, "AssignRoles"],
  [0, "ManageChannel"],
  [3, "ManageRole"],
  [30, "Connect"],
  [31, "Speak"],
];
