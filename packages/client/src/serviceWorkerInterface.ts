import { registerSW } from "virtual:pwa-register";

import { setPendingUpdate } from "@murphy/common/lib/updates";

const CHECK_EVERY = 15 * 60_000;

/**
 * A new version that is ready this soon after opening is used at once, nobody
 * has started anything yet. The app for computers is open for days and only
 * shows a small button, so it would stay on an old version for long.
 */
const FRESH = window.native ? 60_000 : 15_000;

const updateSW = registerSW({
  onNeedRefresh() {
    if (performance.now() < FRESH) return void updateSW(true);
    setPendingUpdate(() => () => void updateSW(true));
  },
  onRegisteredSW(_, registration) {
    if (!registration) return;

    let last = Date.now();
    const check = async () => {
      last = Date.now();
      // fails without a connection, the next check is soon enough
      await registration.update().catch(() => {});
    };

    setInterval(check, CHECK_EVERY);
    // computers pause timers while they sleep
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && Date.now() - last > CHECK_EVERY) void check();
    });
  },
});
