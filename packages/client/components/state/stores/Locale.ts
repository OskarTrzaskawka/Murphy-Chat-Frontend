import {
  DEFAULT_LANGUAGE,
  Language,
  Languages,
  browserPreferredLanguage,
  loadAndSwitchLocale,
} from "@murphy/i18n";
import type { LocaleOptions } from "@murphy/i18n/Languages";
import { updateTimeLocaleOptions } from "@murphy/i18n/dayjs";

import { State } from "..";

import { AbstractStore } from ".";

export type TypeLocale = {
  /**
   * Current language in use
   */
  lang: Language;

  /**
   * Whether someone picked the language, instead of it being the browser's
   */
  chosen?: boolean;

  /**
   * Options
   */
  options: LocaleOptions;
};

/**
 * Manage localisation of the application
 */
export class Locale extends AbstractStore<"locale", TypeLocale> {
  /**
   * Construct store
   * @param state State
   */
  constructor(state: State) {
    // shared by every account on this device, as it is picked before logging in
    super(state, "locale", true);
  }

  /**
   * Hydrate external context
   */
  hydrate(): void {
    const { lang, options } = this.get();
    loadAndSwitchLocale(lang, options);
  }

  /**
   * Generate default values
   */
  default(): TypeLocale {
    return {
      lang: browserPreferredLanguage() ?? DEFAULT_LANGUAGE,
      options: {},
    };
  }

  /**
   * Validate the given data to see if it is compliant and return a compliant object
   */
  clean(input: Partial<TypeLocale>): TypeLocale {
    // the browser decides every time, until someone picks a language
    const chosen = input.chosen === true && input.lang! in Languages;
    const lang = chosen ? input.lang! : this.default().lang;

    const options: LocaleOptions = {};
    if (typeof input.options?.dateFormat === "string") {
      options.dateFormat = input.options.dateFormat;
    }

    if (typeof input.options?.timeFormat === "string") {
      options.timeFormat = input.options.timeFormat;
    }

    if (typeof input.options?.rtl === "boolean") {
      options.rtl = input.options.rtl;
    }

    return {
      lang,
      ...(chosen && { chosen }),
      options,
    };
  }

  /**
   * Whether someone picked the language, instead of it being the browser's
   */
  get chosen() {
    return this.get().chosen === true;
  }

  /**
   * Switch to another language
   * @param language Language
   */
  switch(language: Language): void {
    this.set({ lang: language, chosen: true });
    this.hydrate();
  }

  /**
   * Change date format
   * @param dateFormat Date format
   */
  setDateFormat(dateFormat: string): void {
    this.set("options", "dateFormat", dateFormat);
    updateTimeLocaleOptions({
      dateFormat,
    });
  }

  /**
   * Change time format
   * @param timeFormat Time format
   */
  setTimeFormat(timeFormat: string): void {
    this.set("options", "timeFormat", timeFormat);
    updateTimeLocaleOptions({
      timeFormat,
    });
  }
}
