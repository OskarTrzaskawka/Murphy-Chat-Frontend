/**
 * Supported languages.
 *
 * To add one: add it here, create `locales/<code>.json` by running
 * `pnpm --filter client run i18n:extract`, and fill in the translations.
 */
export enum Language {
  ENGLISH_US = "en-US",
  ENGLISH_GB = "en-GB",
  ENGLISH_AU = "en-AU",
  ENGLISH_CA = "en-CA",
  ENGLISH_IE = "en-IE",
  ENGLISH_IN = "en-IN",
  ENGLISH_NZ = "en-NZ",
  ENGLISH_SG = "en-SG",
  ENGLISH_ZA = "en-ZA",
  POLISH = "pl-PL",
}

/**
 * Language for new users and the source of any text that isn't translated
 */
export const DEFAULT_LANGUAGE = Language.ENGLISH_US;

export interface LocaleOptions {
  /**
   * Date format
   *
   * Example values: DD/MM/YYYY, MM/DD/YYYY, YYYY/MM/DD
   */
  dateFormat?: string;

  /**
   * Time format
   *
   * Example values: h:mm A, hh:mm
   */
  timeFormat?: string;

  /**
   * Whether the UI should be right-to-left
   */
  rtl?: boolean;
}

export interface LanguageEntry {
  /**
   * What should appear in the UI as the name for the language
   */
  display: string;

  /**
   * What emoji should be displayed
   */
  emoji: string;

  /**
   * Dayjs locale that provides date and time formats
   */
  dayjs: string;

  /**
   * Locale options
   */
  localeOptions?: Pick<LocaleOptions, "rtl">;
}

export const Languages: { [key in Language]: LanguageEntry } = {
  "en-US": { display: "English (US)", emoji: "🇺🇸", dayjs: "en" },
  "en-GB": { display: "English (UK)", emoji: "🇬🇧", dayjs: "en-gb" },
  "en-AU": { display: "English (Australia)", emoji: "🇦🇺", dayjs: "en-au" },
  "en-CA": { display: "English (Canada)", emoji: "🇨🇦", dayjs: "en-ca" },
  "en-IE": { display: "English (Ireland)", emoji: "🇮🇪", dayjs: "en-ie" },
  "en-IN": { display: "English (India)", emoji: "🇮🇳", dayjs: "en-in" },
  "en-NZ": { display: "English (New Zealand)", emoji: "🇳🇿", dayjs: "en-nz" },
  "en-SG": { display: "English (Singapore)", emoji: "🇸🇬", dayjs: "en-sg" },
  // dayjs has no South African locale, the British one uses the same formats
  "en-ZA": { display: "English (South Africa)", emoji: "🇿🇦", dayjs: "en-gb" },
  "pl-PL": { display: "Polski", emoji: "🇵🇱", dayjs: "pl" },
};
