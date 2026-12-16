import { createSignal, Match, onMount, Switch } from "solid-js";

import { Trans } from "@lingui/solid/macro";

import { useClientLifecycle } from "@murphy/client";
import CONFIGURATION from "@murphy/common/lib/env";
import { useModals } from "@murphy/modal";
import { A, useNavigate } from "@murphy/routing";
import { Button } from "@murphy/ui";

import { DiscordLogin } from "../DiscordLogin";
import { FlowTitle } from "./Flow";

/**
 * Where Discord sends people back to: trades the code in the address for a session
 */
export default function FlowDiscord() {
  const { loginWith } = useClientLifecycle();
  const modals = useModals();
  const navigate = useNavigate();
  const [error, setError] = createSignal<string>();

  onMount(async () => {
    const result = location.hash.slice(1);
    // the code works once, so it shouldn't stay in the address or the history
    history.replaceState(history.state, "", location.pathname);

    const failure = result.match(/^error=(\w+)$/);
    if (failure || !result) return setError(failure?.[1] ?? "expired");

    try {
      const response = await fetch(CONFIGURATION.PREMIUM_URL + "/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: result }),
        // shows that this is the browser that started
        credentials: "include",
      });
      if (!response.ok)
        return setError(response.status === 401 ? "expired" : "failed");

      await loginWith(await response.json(), modals);
      navigate("/login/auth", { replace: true });
    } catch (error) {
      console.error(error);
      setError(error === "Cancelled" ? "cancelled" : "failed");
    }
  });

  return (
    <Switch
      fallback={
        <FlowTitle>
          <Trans>Logging you in…</Trans>
        </FlowTitle>
      }
    >
      <Match when={error()}>
        <FlowTitle
          subtitle={
            <Switch
              fallback={
                <Trans>Discord didn't answer. Try again in a moment.</Trans>
              }
            >
              <Match when={error() === "exists"}>
                <Trans>
                  There is already an account with the email you use on Discord.
                  Log in with your password, then connect Discord in Settings,
                  under Murphy Premium.
                </Trans>
              </Match>
              <Match when={error() === "email"}>
                <Trans>
                  Confirm your email address on Discord first, then try again.
                </Trans>
              </Match>
              <Match when={error() === "invite"}>
                <Trans>
                  You need an invite to join. Sign up with your invite code,
                  then connect Discord in Settings.
                </Trans>
              </Match>
              <Match when={error() === "cancelled"}>
                <Trans>Nothing has changed. You can try again any time.</Trans>
              </Match>
              <Match when={error() === "expired"}>
                <Trans>This attempt has expired. Start again.</Trans>
              </Match>
            </Switch>
          }
        >
          <Trans>Logging in with Discord didn't work</Trans>
        </FlowTitle>
        <A href="/login/auth">
          <Button size="md">
            <Trans>Log in with email</Trans>
          </Button>
        </A>
        <DiscordLogin />
      </Match>
    </Switch>
  );
}
