import { lingui as linguiSolidPlugin } from "@lingui/vite-plugin";
import legacy from "@vitejs/plugin-legacy";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import babelMacrosPlugin from "vite-plugin-babel-macros";
import { VitePWA } from "vite-plugin-pwa";
import solidPlugin from "vite-plugin-solid";
import solidSvg from "vite-plugin-solid-svg";

import { bootScript } from "./boot.plugin";
import codegenPlugin from "./codegen.plugin";
import { BRAND } from "./components/common/lib/brand";
import { addFontPreload } from "./fontpreload.plugin";

const base = process.env.BASE_PATH ?? "/";
const pwaScope = process.env.PWA_SCOPE || base;

export default defineConfig({
  base,
  plugins: [
    codegenPlugin(),
    babelMacrosPlugin(),
    solidPlugin({
      babel: {
        plugins: ["@lingui/babel-plugin-lingui-macro"],
      },
    }),
    linguiSolidPlugin(),
    solidSvg({
      defaultAsComponent: false,
      svgo: {
        enabled: true,
        // without it pictures are cut off instead of getting smaller
        svgoConfig: {
          plugins: [
            {
              name: "preset-default",
              params: { overrides: { removeViewBox: false } },
            },
          ],
        },
      },
    }),
    addFontPreload(),
    bootScript(),
    legacy({
      // Chrome, Edge and Firefox are set by Uint8Array.prototype.toBase64.
      // Safari stays at 17 on purpose: iPad 6 and similar devices can't update past iPadOS 17
      modernTargets: [
        "chrome >= 140",
        "edge >= 140",
        "firefox >= 133",
        "safari >= 17",
        "ios_saf >= 17",
      ],
      modernPolyfills: true,
      renderLegacyChunks: false,
    }),
    VitePWA({
      srcDir: "src",
      registerType: "prompt",
      filename: "serviceWorker.ts",
      strategies: "injectManifest",
      injectManifest: {
        maximumFileSizeToCacheInBytes: 8000000,
        globPatterns: ["**/*.{js,css,html}", "assets/icons-*.woff2"],
      },
      devOptions: {
        enabled: true,
        type: "module",
      },
      manifest: {
        name: BRAND.name,
        short_name: BRAND.shortName,
        description: "Chat, voice and music in one place.",
        categories: ["communication", "chat", "messaging"],
        start_url: base,
        scope: pwaScope,
        display_override: ["window-controls-overlay"],
        display: "standalone",
        background_color: "#0b0709",
        theme_color: "#0b0709",
        icons: [
          {
            src: `${base}assets/web/android-chrome-192x192.png`,
            type: "image/png",
            sizes: "192x192",
          },
          {
            src: `${base}assets/web/android-chrome-512x512.png`,
            type: "image/png",
            sizes: "512x512",
          },
          {
            src: `${base}assets/web/monochrome.svg`,
            type: "image/svg+xml",
            sizes: "48x48 72x72 96x96 128x128 256x256",
            purpose: "monochrome",
          },
          {
            src: `${base}assets/web/masking-512x512.png`,
            type: "image/png",
            sizes: "512x512",
            purpose: "maskable",
          },
        ],
        // TODO: take advantage of shortcuts
      },
    }),
  ],
  build: {
    target: "esnext",
    cssTarget: "esnext",
    // SOURCEMAP=1 makes crash reports readable, at four times the size
    sourcemap: !!process.env.SOURCEMAP,
    rolldownOptions: {
      external: ["hast"],
      output: {
        // Libraries change less often than the app, so browsers can keep them
        codeSplitting: {
          groups: [
            { name: "voice", test: /node_modules[\\/](livekit|@livekit|rxjs)/ },
            { name: "editor", test: /node_modules[\\/](@codemirror|@lezer)/ },
            {
              name: "controls",
              test: /node_modules[\\/](mdui|@mdui|lit|@lit|lit-|@material)/,
            },
          ],
        },
      },
    },
  },
  optimizeDeps: {
    exclude: ["hast"],
  },
  resolve: {
    alias: {
      "styled-system": resolve(__dirname, "styled-system"),
      ...readdirSync(resolve(__dirname, "components")).reduce(
        (p, f) => ({
          ...p,
          [`@murphy/${f}`]: resolve(__dirname, "components", f),
        }),
        {},
      ),
      "@murphy/lib": resolve(__dirname, "src/lib"),
    },
  },
});
