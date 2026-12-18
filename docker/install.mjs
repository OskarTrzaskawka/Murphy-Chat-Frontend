// Puts the website in the folder that the web server reads (/site/current) and stops.
// The addresses of this server are filled in on the way.
import { cpSync, existsSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { compress } from "./compress.mjs";

const SITE = process.env.SITE_DIR || "/site";
const BUILD = process.env.BUILD_DIR || "dist";
const next = join(SITE, "next");
const current = join(SITE, "current");
const previous = join(SITE, "previous");

// Vite leaves these words in the files in place of the settings
const env = process.env;
const REPLACEMENTS = {
  __VITE_HOST__: env.VITE_HOST,
  __VITE_API_URL__: env.VITE_API_URL,
  __VITE_WS_URL__: env.VITE_DEV_WS_URL,
  __VITE_MEDIA_URL__: env.VITE_DEV_MEDIA_URL,
  __VITE_PROXY_URL__: env.VITE_DEV_PROXY_URL,
  __VITE_GIFBOX_URL__: env.VITE_DEV_GIFBOX_URL,
  __VITE_GIFBOX_API_KEY__: env.VITE_GIFBOX_API_KEY,
  __VITE_RNNOISE_WORKLET_CDN_URL__: env.VITE_RNNOISE_WORKLET_CDN_URL,
};

rmSync(next, { recursive: true, force: true });
cpSync(BUILD, next, { recursive: true });

const changed = [];
for (const file of readdirSync(next, { recursive: true })) {
  if (!/\.(js|html)$/.test(file)) continue;
  const before = readFileSync(join(next, file), "utf8");
  let after = before;
  for (const [word, value] of Object.entries(REPLACEMENTS)) {
    if (value) after = after.replaceAll(word, () => value);
    // the minifier may use any kind of quotes
    else for (const quote of `"'\``) after = after.replaceAll(quote + word + quote, "void 0");
  }
  if (after === before) continue;
  writeFileSync(join(next, file), after);
  rmSync(join(next, file + ".br"), { force: true });
  changed.push(file);
}
// The phone app asks for these, the key is in the website as well
const key = env.VITE_GIFBOX_API_KEY;
writeFileSync(
  join(next, "app.json"),
  JSON.stringify({ gifbox: key ? { url: env.VITE_DEV_GIFBOX_URL || "https://rpc.gifbox.me", key } : null }),
);
await compress(next, changed);

// The swap takes no time, visitors never see half of a version
rmSync(previous, { recursive: true, force: true });
if (existsSync(current)) renameSync(current, previous);
renameSync(next, current);
rmSync(previous, { recursive: true, force: true });
console.log(`Website installed, settings filled in ${changed.length} files.`);
