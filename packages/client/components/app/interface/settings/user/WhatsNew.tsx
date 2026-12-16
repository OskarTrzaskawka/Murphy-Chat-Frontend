import { For, Match, Switch, createSignal } from "solid-js";

import { Trans } from "@lingui/solid/macro";

import { RELEASES } from "@murphy/common/lib/changelog";
import { pendingUpdate, updateCheck } from "@murphy/common/lib/updates";
import { Button, CategoryButton, ReleaseNotes, Symbol } from "@murphy/ui";

import { version } from "../../../../../../../package.json";

import { Section } from "../_layout/Section";

/**
 * Installed version, updates and release notes
 */
export function WhatsNew() {
  const [state, setState] = createSignal<"idle" | "checking" | "latest">(
    "idle",
  );

  async function check() {
    setState("checking");
    await updateCheck()?.();
    setState("latest");
  }

  return (
    <div>
      <Section title={<Trans>Your version</Trans>}>
        <CategoryButton
          icon={
            <Symbol>{pendingUpdate() ? "download_done" : "verified"}</Symbol>
          }
          description={
            <Switch
              fallback={
                <Trans>The app looks for a new version on its own.</Trans>
              }
            >
              <Match when={pendingUpdate()}>
                <Trans>
                  A new version is ready. Installing takes a second.
                </Trans>
              </Match>
              <Match when={state() === "checking"}>
                <Trans>Checking…</Trans>
              </Match>
              <Match when={state() === "latest"}>
                <Trans>You have the newest version.</Trans>
              </Match>
            </Switch>
          }
          action={
            <Button
              size="sm"
              variant={pendingUpdate() ? "filled" : "tonal"}
              isDisabled={state() === "checking"}
              onPress={() => {
                const install = pendingUpdate();
                if (install) install();
                else void check();
              }}
            >
              {pendingUpdate() ? (
                <Trans>Update now</Trans>
              ) : (
                <Trans>Check</Trans>
              )}
            </Button>
          }
        >
          Murphy Chat {version}
        </CategoryButton>
      </Section>
      <For each={RELEASES}>
        {(release) => <ReleaseNotes release={release} />}
      </For>
    </div>
  );
}
