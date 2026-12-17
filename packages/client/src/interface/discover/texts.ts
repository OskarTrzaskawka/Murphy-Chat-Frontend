import { createResource } from "solid-js";

import { useLingui } from "@lingui/solid/macro";

import { useState } from "@murphy/state";

import type english from "./texts/en.json";

export type DiscoverTexts = typeof english;

/**
 * Texts of the list, in every language of the Murphy website. Each one is
 * downloaded when it's needed.
 */
const FILES = import.meta.glob<DiscoverTexts>("./texts/*.json", {
  import: "default",
});

/** Languages that a server can choose, as two letters */
export const LIST_LANGUAGES = Object.keys(FILES)
  .map((path) => path.slice("./texts/".length, -".json".length))
  .sort();

/**
 * Language of the list: the one that was picked in the app, or else that of the
 * browser, which the rest of the app may not have
 */
export function useListLanguage() {
  const { i18n } = useLingui();
  const { locale } = useState();
  return () =>
    [...(locale.chosen ? [] : navigator.languages), i18n().locale]
      .map((language) => language.split("-")[0])
      .find((language) => LIST_LANGUAGES.includes(language)) ?? "en";
}

/** Name of a language, in another language */
export function languageName(language: string, inside: string) {
  const name = new Intl.DisplayNames([inside], { type: "language" }).of(
    language,
  );
  return name ? name[0].toLocaleUpperCase(inside) + name.slice(1) : language;
}

export function useDiscoverTexts() {
  const language = useListLanguage();
  const [texts] = createResource(language, (name) =>
    FILES[`./texts/${name}.json`](),
  );
  return { language, texts: () => texts.latest };
}
