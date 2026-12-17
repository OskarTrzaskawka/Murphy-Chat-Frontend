import type { Plugin } from "vite";

const ENTRY = "src/boot.ts";

/**
 * Loads src/boot.ts as a small script of its own in front of the app, so the
 * loading screen comes to life while the rest is still on its way
 */
export function bootScript(): Plugin {
  let base = "/";

  return {
    name: "murphy-boot-script",
    configResolved(config) {
      base = config.base;
    },
    buildStart() {
      if (this.environment.mode === "build")
        this.emitFile({ type: "chunk", id: ENTRY, name: "boot" });
    },
    transformIndexHtml: {
      order: "post",
      handler(_, { bundle }) {
        const built = Object.values(bundle ?? {}).find(
          (file) =>
            file.type === "chunk" && file.facadeModuleId?.endsWith(ENTRY),
        );
        return [
          {
            tag: "script",
            attrs: {
              type: "module",
              src: base + (built?.fileName ?? ENTRY),
              async: true,
            },
            injectTo: "head-prepend",
          },
        ];
      },
    },
  };
}
