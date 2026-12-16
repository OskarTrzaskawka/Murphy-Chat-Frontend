import { Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";

import { BRAND } from "@murphy/common/lib/brand";
import { useInstance } from "@murphy/instance";
import { useState } from "@murphy/state";
import { CategoryButton, Symbol, Toggle, useSnackbar } from "@murphy/ui";

import { version } from "../../../../../../../package.json";

import { Section } from "../_layout/Section";

/**
 * Tools for bot makers and for finding problems
 */
export default function AdvancedSettings() {
  const state = useState();
  const instance = useInstance();
  const snackbar = useSnackbar();
  const { t, i18n } = useLingui();

  /** Nothing here identifies the user */
  const diagnostics = () =>
    [
      `${BRAND.name} ${version}`,
      `Server ${instance.config.version}`,
      navigator.userAgent,
      `${innerWidth}x${innerHeight} @${devicePixelRatio}`,
      i18n().locale,
    ].join("\n");

  return (
    <div>
      <Section title={<Trans>For developers</Trans>}>
        <CategoryButton
          icon={<Symbol>badge</Symbol>}
          description={<Trans>Adds "Copy ID" to menus.</Trans>}
          action={
            <Toggle checked={state.settings.getValue("advanced:copy_id")} />
          }
          onClick={() =>
            state.settings.setValue(
              "advanced:copy_id",
              !state.settings.getValue("advanced:copy_id"),
            )
          }
        >
          <Trans>Developer mode</Trans>
        </CategoryButton>
        <Show when={BRAND.adminPanelUrl}>
          <CategoryButton
            icon={<Symbol>admin_panel_settings</Symbol>}
            action={
              <Toggle
                checked={state.settings.getValue("advanced:admin_panel")}
              />
            }
            onClick={() =>
              state.settings.setValue(
                "advanced:admin_panel",
                !state.settings.getValue("advanced:admin_panel"),
              )
            }
          >
            <Trans>Show admin panel shortcuts in context menus</Trans>
          </CategoryButton>
        </Show>
      </Section>
      <Section title={<Trans>Something isn't working?</Trans>}>
        <CategoryButton
          icon={<Symbol>content_copy</Symbol>}
          description={
            <Trans>
              App version, browser and screen size. No messages or personal
              data.
            </Trans>
          }
          action="copy"
          onClick={() =>
            navigator.clipboard
              .writeText(diagnostics())
              .then(() =>
                snackbar.show({ message: t`Copied!`, closeable: true }),
              )
          }
        >
          <Trans>Copy details for support</Trans>
        </CategoryButton>
        <CategoryButton
          icon={<Symbol>refresh</Symbol>}
          description={
            <Trans>Downloads a fresh copy. You stay logged in.</Trans>
          }
          action="chevron"
          onClick={async () => {
            for (const key of (await window.caches?.keys()) ?? [])
              await caches.delete(key);
            location.reload();
          }}
        >
          <Trans>Reload the app</Trans>
        </CategoryButton>
      </Section>
    </div>
  );
}
