import { createSignal } from "solid-js";

import { t } from "@lingui/core/macro";
import dayjs from "dayjs";
import locale_en_GB from "dayjs/esm/locale/en-gb.js";
import advancedFormat from "dayjs/plugin/advancedFormat";
import calendar from "dayjs/plugin/calendar";
import localizedFormat from "dayjs/plugin/localizedFormat";
import relativeTime from "dayjs/plugin/relativeTime";
import updateLocale from "dayjs/plugin/updateLocale";

import {
  type LanguageEntry,
  type LocaleOptions,
  DEFAULT_LANGUAGE,
  Languages,
} from "./Languages";

dayjs.extend(calendar);
dayjs.extend(localizedFormat);
dayjs.extend(relativeTime);
dayjs.extend(advancedFormat);
dayjs.extend(updateLocale);

/**
 * Internal signal, don't try to use this unless you know what you're doing!
 */
const [timeLocale, setTimeLocale] = createSignal<[string, ILocale]>([
  null!,
  null!,
]);

export { dayjs, timeLocale };

export async function loadTimeLocale(
  language: LanguageEntry,
  localeOptions: LocaleOptions,
  useLocale?: ILocale,
) {
  const target = language.dayjs;
  const locale =
    useLocale ??
    LOCALE_OVERRIDES[target] ??
    ((await LOCALES[target]()).default as ILocale);

  // merge options for calendar
  (locale as unknown as { calendar: Record<string, string> }).calendar = {
    lastDay: t`[Yesterday at] LT`,
    sameDay: t`[Today at] LT`,
    nextDay: t`[Tomorrow at] LT`,
    lastWeek: t`[Last] dddd [at] LT`,
    nextWeek: t`dddd [at] LT`,
    sameElse: "L",
  };

  // merge locale options
  const options = {
    ...language.localeOptions,
    ...localeOptions,
  };

  updateTimeLocaleOptions(options, target, locale);
}

/**
 * Update dayjs locale given locale options
 * @param options Options
 * @param target Target locale (uses current if none specified)
 * @param useLocale Override locale data
 */
export function updateTimeLocaleOptions(
  options: LocaleOptions,
  target?: string,
  useLocale?: ILocale,
) {
  const [currentTarget, currentLocale] = timeLocale();
  target = target ?? currentTarget;
  useLocale = useLocale ?? currentLocale;

  const locale = {
    ...useLocale,
    formats: {
      ...useLocale.formats,
      L: options.dateFormat ?? useLocale.formats.L,
      LT: options.timeFormat ?? useLocale.formats.LT,
    },
  };

  setTimeLocale([target, locale]);
}

/**
 * Initialisation function
 */
export function initTime() {
  loadTimeLocale(Languages[DEFAULT_LANGUAGE], {}, locale_en_US);
}

/**
 * Create dayjs time objects with locale and extensions
 * @returns Dayjs creator
 */
export function useTime() {
  return (date?: dayjs.ConfigType) => dayjs(date).locale(...timeLocale());
}

/**
 * Define a custom en_US locale because dayjs doesn't include an exhaustive definition
 */
const locale_en_US: ILocale & { yearStart: number } = {
  name: "en",
  weekdays: locale_en_GB["weekdays"],
  weekdaysShort: locale_en_GB["weekdaysShort"],
  weekdaysMin: locale_en_GB["weekdaysMin"],
  months: locale_en_GB["months"],
  monthsShort: locale_en_GB["monthsShort"],
  weekStart: locale_en_GB["weekStart"],
  yearStart: (locale_en_GB as never as { yearStart: number })["yearStart"],
  relativeTime: locale_en_GB["relativeTime"],
  formats: {
    LT: "h:mm A",
    LTS: "h:mm:ss A",
    L: "MM/DD/YYYY",
    LL: "MMMM D, YYYY",
    LLL: "MMMM D, YYYY h:mm A",
    LLLL: "dddd, MMMM D, YYYY h:mm A",
  },
  ordinal: locale_en_GB["ordinal"],
};

const LOCALE_OVERRIDES: Record<string, ILocale> = {
  "en-gb": locale_en_GB,
  en: locale_en_US,
};

/**
 * Locales that are downloaded when their language is selected
 */
const LOCALES: Record<string, () => Promise<{ default: unknown }>> = {
  "en-au": () => import("dayjs/esm/locale/en-au.js"),
  "en-ca": () => import("dayjs/esm/locale/en-ca.js"),
  "en-ie": () => import("dayjs/esm/locale/en-ie.js"),
  "en-in": () => import("dayjs/esm/locale/en-in.js"),
  "en-nz": () => import("dayjs/esm/locale/en-nz.js"),
  "en-sg": () => import("dayjs/esm/locale/en-sg.js"),
  pl: () => import("dayjs/esm/locale/pl.js"),
};
