import { registerSW } from "virtual:pwa-register";

import { setPendingUpdate, setUpdateCheck } from "@murphy/common/lib/updates";

const CHECK_EVERY = 15 * 60_000;

const updateSW = registerSW({
  onNeedRefresh() {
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

    setUpdateCheck(() => check);
    setInterval(check, CHECK_EVERY);
    // computers pause timers while they sleep
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && Date.now() - last > CHECK_EVERY) void check();
    });
  },
});
