import { useLingui } from "@lingui/solid/macro";

import type { BotCategory } from "@murphy/lib/discoverBots";

/** What the categories of the bot list are called */
export function useBotCategoryNames() {
  const { t } = useLingui();
  return (name: BotCategory) =>
    ({
      Moderation: t`Moderation`,
      Music: t`Music`,
      Fun: t`Fun`,
      Games: t`Games`,
      Utility: t`Useful`,
      Social: t`Community`,
      Other: t`Other`,
    })[name];
}
