import releases from "../../../whatsNew.json";

export interface Release {
  version: string;
  /** YYYY-MM-DD */
  date: string;
  title: string;
  changes: string[];
}

/**
 * Release notes, newest first. They are only written in English.
 */
export const RELEASES: readonly Release[] = releases;
