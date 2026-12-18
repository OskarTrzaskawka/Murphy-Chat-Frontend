import type { Client } from "@murphy/lib";

/** Change this together with the texts in the modal, then everybody sees it once */
export const WHATS_NEW = "2026-12-18";

/** Stored with the account, so it doesn't come back on another device */
const KEY = "whats_new";

/**
 * Whether to show an account what is new, once for each version
 */
export async function shouldShowWhatsNew({ account }: Client) {
  try {
    const seen = (await account.fetchSettings([KEY]))[KEY]?.[1];
    if (seen === WHATS_NEW) return false;
    await account.setSettings({ [KEY]: WHATS_NEW });
    return true;
  } catch {
    // the next start is soon enough
    return false;
  }
}
