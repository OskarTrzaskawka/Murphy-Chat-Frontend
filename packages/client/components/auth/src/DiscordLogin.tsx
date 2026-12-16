import { Show } from "solid-js";

import { Trans } from "@lingui/solid/macro";
import { useQuery } from "@tanstack/solid-query";
import { css } from "styled-system/css";

import { deviceName } from "@murphy/client/deviceName";
import CONFIGURATION from "@murphy/common/lib/env";
import { Button } from "@murphy/ui";

const divider = css({
  display: "flex",
  alignItems: "center",
  gap: "12px",
  width: "100%",
  fontSize: "0.85rem",
  color: "var(--md-sys-color-on-surface-variant)",

  "&::before, &::after": {
    content: '""',
    flex: 1,
    height: "1px",
    background: "var(--md-sys-color-outline-variant)",
  },
});

const label = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "10px",
});

/**
 * Button to log in or sign up with Discord. Only there if this server offers it.
 */
export function DiscordLogin() {
  const available = useQuery(() => ({
    queryKey: ["discord-login"],
    queryFn: async () => {
      const response = await fetch(CONFIGURATION.PREMIUM_URL + "/health");
      return response.ok && Boolean((await response.json()).login);
    },
    retry: false,
    staleTime: Infinity,
  }));

  const open = () =>
    location.assign(
      `${CONFIGURATION.PREMIUM_URL}/login?device=${encodeURIComponent(deviceName())}`,
    );

  return (
    <Show when={available.isSuccess && available.data}>
      <span class={divider}>
        <Trans>or</Trans>
      </span>
      <Button variant="tonal" size="md" onPress={open}>
        <span class={label}>
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M19.6 5.3A17 17 0 0 0 15.4 4l-.5 1.1a15.7 15.7 0 0 0-5.8 0L8.6 4a17 17 0 0 0-4.2 1.3C1.7 9.3 1 13.2 1.3 17a17 17 0 0 0 5.2 2.6l1.1-1.8a11 11 0 0 1-1.8-.9l.4-.3a12.2 12.2 0 0 0 10.4 0l.4.3-1.8.9 1.1 1.8a17 17 0 0 0 5.2-2.6c.4-4.4-.7-8.3-2.9-11.7ZM8.5 14.7c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm7 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z" />
          </svg>
          <Trans>Continue with Discord</Trans>
        </span>
      </Button>
    </Show>
  );
}
