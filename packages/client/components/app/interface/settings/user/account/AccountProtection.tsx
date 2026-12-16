import { Trans } from "@lingui/solid/macro";
import { createMfaResource } from "@murphy/client/resources";
import { Symbol } from "@murphy/ui";
import { For, Match, Show, Switch } from "solid-js";
import { styled } from "styled-system/jsx";

/**
 * What is already protecting the account, and the next step
 */
export function AccountProtection() {
  const mfa = createMfaResource();
  const done = () =>
    1 +
    Number(!!mfa.data?.authenticatorEnabled) +
    Number(!!mfa.data?.recoveryEnabled);

  return (
    <Show when={mfa.data}>
      <Protection>
        <Symbol size={30} fill>
          {done() === 3 ? "verified_user" : "shield"}
        </Symbol>
        <div>
          <strong>
            <Trans>Protection: {done()} of 3</Trans>
          </strong>
          <span>
            <Switch fallback={<Trans>Your account is well protected.</Trans>}>
              <Match when={!mfa.data?.authenticatorEnabled}>
                <Trans>
                  Next step: turn on the authenticator app below, so a stolen
                  password isn't enough to log in.
                </Trans>
              </Match>
              <Match when={!mfa.data?.recoveryEnabled}>
                <Trans>
                  Next step: save recovery codes in case you lose your phone.
                </Trans>
              </Match>
            </Switch>
          </span>
        </div>
        <Bars aria-hidden="true">
          <For each={[1, 2, 3]}>
            {(step) => <i data-done={step <= done() ? "" : undefined} />}
          </For>
        </Bars>
      </Protection>
    </Show>
  );
}

const Protection = styled("div", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "14px",
    padding: "16px 18px",
    marginBlockEnd: "20px",
    borderRadius: "var(--borderRadius-li)",
    color: "var(--md-sys-color-on-primary-container)",
    background: "var(--md-sys-color-primary-container)",

    "& > div:nth-child(2)": {
      flex: "1 1 260px",
      display: "flex",
      flexDirection: "column",
    },
    "& strong": { fontSize: "1.05rem", fontWeight: 800 },
  },
});

const Bars = styled("div", {
  base: {
    display: "flex",
    gap: "5px",

    "& i": {
      width: "34px",
      height: "8px",
      borderRadius: "var(--borderRadius-full)",
      background:
        "color-mix(in srgb, var(--md-sys-color-on-primary-container) 22%, transparent)",
    },
    "& i[data-done]": { background: "var(--md-sys-color-primary)" },
  },
});
