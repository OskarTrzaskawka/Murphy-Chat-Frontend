import { createResource } from "solid-js";

import { useLingui } from "@lingui/solid/macro";

import type english from "./texts/en.json";

export type DiscoverTexts = typeof english;

/**
 * The list speaks every language of the Murphy website, which are more than the
 * rest of the app has. Each one is downloaded when it's needed.
 */
const FILES = import.meta.glob<DiscoverTexts>("./texts/*.json", {
  import: "default",
});

/** Languages that a server can choose, as two letters */
export const LIST_LANGUAGES = Object.keys(FILES)
  .map((path) => path.slice("./texts/".length, -".json".length))
  .sort();

/** Language of the list: that of the app, or else the one of the browser */
export function listLanguage(locale: string) {
  const app = locale.split("-")[0];
  if (app !== "en") return LIST_LANGUAGES.includes(app) ? app : "en";
  return (
    navigator.languages
      .map((language) => language.split("-")[0])
      .find((language) => LIST_LANGUAGES.includes(language)) ?? "en"
  );
}

/** Name of a language, in another language */
export function languageName(language: string, inside: string) {
  const name = new Intl.DisplayNames([inside], { type: "language" }).of(
    language,
  );
  return name ? name[0].toLocaleUpperCase(inside) + name.slice(1) : language;
}

export function useDiscoverTexts() {
  const { i18n } = useLingui();
  const language = () => listLanguage(i18n().locale);
  const [texts] = createResource(language, (name) =>
    FILES[`./texts/${name}.json`](),
  );
  return { language, texts: () => texts.latest };
}
