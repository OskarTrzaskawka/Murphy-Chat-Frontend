import { decodeTime } from "ulid";

/** Change this together with the texts in the modal, then everybody sees it once */
export const WHATS_NEW = "2026-12-17";

const KEY = "whats-new";
const DAY = 24 * 3600 * 1000;

const remember = () => {
  try {
    localStorage.setItem(KEY, WHATS_NEW);
  } catch {
    // without storage it would come back every time, so `shouldShow` is false
  }
};

/**
 * Whether to show what is new, at most once for each version. To people who
 * have just signed up everything is new.
 */
export function shouldShowWhatsNew(userId: string) {
  try {
    if (localStorage.getItem(KEY) === WHATS_NEW) return false;
    remember();
    return (
      localStorage.getItem(KEY) === WHATS_NEW &&
      Date.now() - decodeTime(userId) > DAY
    );
  } catch {
    return false;
  }
}
