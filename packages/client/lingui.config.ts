import type { CatalogFormatter, LinguiConfig } from "@lingui/conf";
import { generateMessageId } from "@lingui/message-utils/generateMessageId";
import { defineConfig } from "@lingui/solid/config";

import { DEFAULT_LANGUAGE, Languages } from "./components/i18n/Languages";

/**
 * Stores translations as plain `"text in the code": "translation"` pairs.
 *
 * - en-US is the source, so it always lists every text
 * - other English variants only list what they spell differently
 * - other languages list every text, empty when it still needs translating
 */
const json: CatalogFormatter = {
  catalogExtension: ".json",

  parse: (content) =>
    Object.fromEntries(
      Object.entries(JSON.parse(content) as Record<string, string>).map(
        ([message, translation]) => [
          generateMessageId(message),
          { message, translation },
        ],
      ),
    ),

  serialize(catalog, { locale }) {
    const isVariant = locale?.startsWith("en-") && locale !== DEFAULT_LANGUAGE;

    const entries = Object.values(catalog)
      .filter((entry) => !entry.obsolete)
      .filter((entry) => !isVariant || entry.translation)
      .map((entry) => {
        if (!entry.message || entry.context)
          throw new Error(
            "Explicit IDs and contexts can't be stored in locales/*.json",
          );

        return [entry.message, entry.translation ?? ""] as const;
      })
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));

    return JSON.stringify(Object.fromEntries(entries), null, 2) + "\n";
  },
};

export default defineConfig({
  sourceLocale: DEFAULT_LANGUAGE,
  locales: Object.keys(Languages),
  // Commonwealth variants share British spelling
  fallbackLocales: {
    "en-GB": DEFAULT_LANGUAGE,
    "en-CA": DEFAULT_LANGUAGE,
    "en-AU": ["en-GB", DEFAULT_LANGUAGE],
    "en-IE": ["en-GB", DEFAULT_LANGUAGE],
    "en-IN": ["en-GB", DEFAULT_LANGUAGE],
    "en-NZ": ["en-GB", DEFAULT_LANGUAGE],
    "en-SG": ["en-GB", DEFAULT_LANGUAGE],
    "en-ZA": ["en-GB", DEFAULT_LANGUAGE],
    default: DEFAULT_LANGUAGE,
  },
  catalogs: [
    {
      path: "<rootDir>/locales/{locale}",
      include: ["src", "components"],
      exclude: ["**/node_modules/**"],
    },
  ],
  runtimeConfigModule: {
    Trans: ["@lingui/solid", "Trans"],
    useLingui: ["@lingui/solid", "useLingui"],
  },
  format: json,
} as LinguiConfig);
