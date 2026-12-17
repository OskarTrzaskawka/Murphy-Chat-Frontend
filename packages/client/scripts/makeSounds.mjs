/**
 * Synthesises the Murphy sound set from scratch, so no samples or licences are
 * involved. Each one borrows something everybody already knows, so it needs no
 * explanation and no look at the screen:
 *
 * - someone joins: a doorbell, the door opens
 * - someone leaves: steps walking away, the door shuts
 * - someone moves: a slide from left to right
 * - message: a quick, high double tap
 * - microphone: one springy slide, down when off and up when on
 * - headphones: going under water and coming back up
 * - streams: a camera shutter and a fanfare, then the power going out
 * - viewers: a tiny glass tink
 * - incoming call: a phone that rings twice, with a tune on top
 * - outgoing call: the tone you hear while waiting
 *
 * Packs for holidays replace some of them, see scripts/sounds. Their tunes are
 * old enough to belong to everybody.
 *
 * Needs `wasm-media-encoders`, which isn't a project dependency:
 *
 *   node scripts/makeSounds.mjs <path to wasm-media-encoders> <output folder> [ogg]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

import { RATE } from "./sounds/kit.mjs";

/** Even loudness, gentle limiting, and no silence at the end */
function master({ left, right }, loudness) {
  const block = Math.round(0.05 * RATE);
  let loudest = 0;
  for (let i = 0; i < left.length; i += block) {
    let sum = 0;
    for (let j = i; j < Math.min(i + block, left.length); j++)
      sum += left[j] ** 2 + right[j] ** 2;
    loudest = Math.max(loudest, Math.sqrt(sum / block / 2));
  }
  const gain = (loudness * 1.9) / loudest;
  let last = 0;
  for (const channel of [left, right])
    for (let i = 0; i < channel.length; i++) {
      channel[i] = Math.tanh(channel[i] * gain * 1.1) / 1.1;
      if (Math.abs(channel[i]) > 0.0012) last = Math.max(last, i);
    }
  const size = Math.min(left.length, last + Math.round(0.03 * RATE));
  const fade = Math.round(0.02 * RATE);
  return [left, right].map((channel) => {
    const out = channel.slice(0, size);
    for (let i = 0; i < fade; i++) out[size - 1 - i] *= i / fade;
    return out;
  });
}

const [, , encoderPath, outDir, format = "mp3"] = process.argv;
const { createMp3Encoder, createOggEncoder } = createRequire(import.meta.url)(
  encoderPath,
);
const encoder = await (format === "ogg"
  ? createOggEncoder()
  : createMp3Encoder());
mkdirSync(outDir, { recursive: true });

const PACKS = ["classic", "winter", "valentines", "easter", "halloween"];

for (const pack of PACKS) {
  mkdirSync(join(outDir, pack), { recursive: true });
  const { default: sounds } = await import(`./sounds/${pack}.mjs`);
  for (const [name, [loudness, draw]] of Object.entries(sounds)) {
    const channels = master(draw(), loudness);
    encoder.configure({
      sampleRate: RATE,
      channels: 2,
      ...(format === "ogg" ? { vbrQuality: 5 } : { bitrate: 96 }),
    });
    const file = Buffer.concat([
      Buffer.from(encoder.encode(channels)),
      Buffer.from(encoder.finalize()),
    ]);
    writeFileSync(join(outDir, pack, `${name}.${format}`), file);
    console.info(
      `${pack}/${name}`.padEnd(30),
      `${(channels[0].length / RATE).toFixed(2)} s`.padEnd(8),
      `${(file.length / 1024).toFixed(0)} KB`,
    );
  }
}
