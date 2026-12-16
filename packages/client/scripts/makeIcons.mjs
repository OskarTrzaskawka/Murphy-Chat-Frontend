/**
 * Builds an icon font that holds only the icons this app uses.
 *
 * The complete Material Symbols font weighs about 4 MB and blocks the first
 * render. Every word in the source that is also the name of an icon is kept,
 * so a new icon needs no extra step: this runs as part of `pnpm assets`.
 */
import { Blob, Buffer, Face, Font, shape } from "harfbuzzjs";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { compress, decompress } from "wawoff2";

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const target = join(root, "components/ui/icons/icons.woff2");
const fontFolder = dirname(require.resolve("material-symbols/package.json"));

/** hb-subset.h: keep only the listed glyphs, not all that they can form */
const FLAG_NO_LAYOUT_CLOSURE = 0x200;
const SET_GLYPH_INDEX = 0;
/** Axes the app never changes */
const PINNED = { wght: 400, GRAD: 0 };

async function usedIcons() {
  const names = new Set(
    (await readFile(join(fontFolder, "index.d.ts"), "utf8")).match(
      /(?<=")[a-z0-9_]+(?=")/g,
    ),
  );
  const used = new Set();
  for (const folder of ["src", "components"])
    for (const entry of await readdir(join(root, folder), {
      recursive: true,
      withFileTypes: true,
    })) {
      if (!/\.tsx?$/.test(entry.name)) continue;
      const text = await readFile(join(entry.parentPath, entry.name), "utf8");
      for (const word of text.match(/[a-z0-9_]+/g) ?? [])
        if (names.has(word)) used.add(word);
    }
  return [...used].sort();
}

function glyphsOf(names, data) {
  const font = new Font(new Face(new Blob(data), 0));
  const glyphs = new Set([0]);
  for (const name of names) {
    const buffer = new Buffer();
    buffer.addText(name);
    buffer.guessSegmentProperties();
    shape(font, buffer);
    const result = buffer.getGlyphInfos();
    if (result.length !== 1) throw new Error(`No icon for "${name}"`);
    glyphs.add(result[0].codepoint);
  }
  return glyphs;
}

async function subset(data, names, glyphs) {
  const wasm = await readFile(
    fileURLToPath(import.meta.resolve("harfbuzzjs/dist/harfbuzz-subset.wasm")),
  );
  const { instance } = await WebAssembly.instantiate(wasm, {});
  const hb = instance.exports;
  hb._initialize?.();

  const pointer = hb.malloc(data.byteLength);
  new Uint8Array(hb.memory.buffer).set(data, pointer);
  const blob = hb.hb_blob_create(pointer, data.byteLength, 2, 0, 0);
  const face = hb.hb_face_create(blob, 0);
  const input = hb.hb_subset_input_create_or_fail();

  hb.hb_subset_input_set_flags(input, FLAG_NO_LAYOUT_CLOSURE);
  const letters = hb.hb_subset_input_unicode_set(input);
  // menus turn the first letter of a label into a capital
  for (const letter of new Set(names.join("") + names.join("").toUpperCase()))
    hb.hb_set_add(letters, letter.codePointAt(0));
  const wanted = hb.hb_subset_input_set(input, SET_GLYPH_INDEX);
  for (const glyph of glyphs) hb.hb_set_add(wanted, glyph);
  for (const [axis, value] of Object.entries(PINNED)) {
    const tag = [...axis].reduce((n, c) => (n << 8) | c.charCodeAt(0), 0);
    if (!hb.hb_subset_input_pin_axis_location(input, face, tag, value))
      throw new Error(`Cannot pin ${axis}`);
  }

  const result = hb.hb_subset_or_fail(face, input);
  if (!result) throw new Error("The icon font could not be reduced");
  const output = hb.hb_face_reference_blob(result);
  const start = hb.hb_blob_get_data(output, 0);
  return new Uint8Array(hb.memory.buffer).slice(
    start,
    start + hb.hb_blob_get_length(output),
  );
}

const names = await usedIcons();
const full = new Uint8Array(
  await decompress(
    await readFile(join(fontFolder, "material-symbols-outlined.woff2")),
  ),
);
const small = await subset(full, names, glyphsOf(names, full));
// every icon has to survive, also after `text-transform`
glyphsOf(names, small);
glyphsOf(
  names.map((name) => name[0].toUpperCase() + name.slice(1)),
  small,
);
const font = await compress(small);
await writeFile(target, font);
console.info(
  `Icon font: ${names.length} icons, ${Math.round(font.byteLength / 1024)} kB.`,
);
