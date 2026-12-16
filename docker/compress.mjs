// Makes a small .br copy of every text file, so the server never compresses anything itself.
// Usage: node compress.mjs <folder> [only these files...]
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { brotliCompress, constants } from "node:zlib";

const brotli = promisify(brotliCompress);
const TEXT = /\.(js|css|html|svg|json|webmanifest|wasm|ttf)$/;

export async function compress(folder, files) {
  files ??= await readdir(folder, { recursive: true });
  await Promise.all(
    files
      .filter((file) => TEXT.test(file))
      .map(async (file) => {
        const path = join(folder, file);
        const data = await readFile(path);
        if (data.length < 1024) return;
        const small = await brotli(data, {
          params: {
            [constants.BROTLI_PARAM_QUALITY]: 11,
            [constants.BROTLI_PARAM_SIZE_HINT]: data.length,
          },
        });
        await writeFile(path + ".br", small);
      }),
  );
}

if (import.meta.main) await compress(process.argv[2], process.argv.length > 3 ? process.argv.slice(3) : undefined);
