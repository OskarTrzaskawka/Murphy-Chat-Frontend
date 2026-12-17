import type { JSX } from "solid-js";

import { type Messages, i18n } from "@lingui/core";
import { I18nProvider as LinguiProvider } from "@lingui/solid";
import localforage from "localforage";

import { messages as defaultMessages } from "../../locales/en-US.json?lingui";

import {
  type Language,
  type LocaleOptions,
  DEFAULT_LANGUAGE,
  Languages,
} from "./Languages";
import { initTime, loadTimeLocale } from "./dayjs";
import { updateDurationLocale } from "./durations";

/**
 * Every other file in `locales/`, downloaded only when it's selected
 */
const CATALOGS = import.meta.glob<{ messages: Messages }>(
  ["../../locales/*.json", "!../../locales/en-US.json"],
  { query: "?lingui" },
);

export function I18nProvider(props: { children: JSX.Element }) {
  i18n.load(DEFAULT_LANGUAGE, defaultMessages);
  i18n.activate(DEFAULT_LANGUAGE);

  initTime();

  updateDurationLocale(DEFAULT_LANGUAGE);

  return <LinguiProvider i18n={i18n}>{props.children}</LinguiProvider>;
}

export { DEFAULT_LANGUAGE, Language, Languages } from "./Languages";
export { timeLocale, useTime } from "./dayjs";
export { useError } from "./errors";

/** Whether a language has been chosen since the page was opened */
let switched = false;

/**
 * For pages that also work without the rest of the app, which would otherwise
 * choose the language
 */
export async function ensureLocale() {
  if (switched) return;
  // where the state of the app keeps it
  const stored = await localforage
    .createInstance({ storeName: "global" })
    .getItem<{ lang?: Language; chosen?: boolean }>("locale")
    .catch(() => null);
  const chosen =
    stored?.chosen && stored.lang! in Languages ? stored.lang : undefined;
  await loadAndSwitchLocale(
    chosen ?? browserPreferredLanguage() ?? DEFAULT_LANGUAGE,
    {},
  );
}

export async function loadAndSwitchLocale(
  key: Language,
  localeOptions: LocaleOptions,
) {
  switched = true;
  if (key !== i18n.locale) {
    const data =
      key === DEFAULT_LANGUAGE
        ? defaultMessages
        : (await CATALOGS[`../../locales/${key}.json`]()).messages;

    i18n.load(key, data);
    i18n.activate(key);
    updateDurationLocale(key);
  }

  document.documentElement.lang = key;
  await loadTimeLocale(Languages[key], localeOptions);
}

/**
 * Preferred language as reported by the browser, if we have it
 * @returns Preferred language
 */
export function browserPreferredLanguage(): Language | undefined {
  const supported = Object.keys(Languages) as Language[];

  // Check for exact matches first, otherwise compare just the language
  return (
    navigator.languages
      .map((lang) => supported.find((key) => key === lang))
      .find(Boolean) ??
    navigator.languages
      .map((lang) => lang.split("-")[0])
      .map((lang) => supported.find((key) => key.split("-")[0] === lang))
      .find(Boolean)
  );
}
