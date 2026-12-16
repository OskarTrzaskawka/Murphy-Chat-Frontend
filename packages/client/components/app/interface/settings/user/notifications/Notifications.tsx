import { Trans, useLingui } from "@lingui/solid/macro";
import { BRAND } from "@murphy/common/lib/brand";
import { Show } from "solid-js";

import { useNotifications } from "@murphy/client";
import { useState } from "@murphy/state";
import {
  CategoryButton,
  Column,
  Symbol,
  Toggle,
  useSnackbar,
} from "@murphy/ui";

import { Section } from "../../_layout/Section";
import { useSettingsNavigation } from "../../Settings";

/**
 * Notifications Page
 */
export default function Notifications(props: { isDesktop: boolean }) {
  const { settings } = useState();
  const { navigate } = useSettingsNavigation();
  const snackbar = useSnackbar();
  const { t } = useLingui();

  const { toggleNotificationPermission, togglePushPermission } =
    useNotifications();

  return (
    <Column gap="lg">
      <Column>
        <CategoryButton.Group>
          <Show when={settings.desktopNotificationsState !== "unsupported"}>
            <CategoryButton
              action={
                <Toggle
                  checked={settings.desktopNotificationsState === "allowed"}
                />
              }
              onClick={() => toggleNotificationPermission(true)}
              icon={<Symbol size={22}>notifications</Symbol>}
              description={
                props.isDesktop ? (
                  <Trans>
                    Receive notifications while the app is open and in the
                    background.
                  </Trans>
                ) : (
                  <Trans>Receive notifications while the tab is open.</Trans>
                )
              }
            >
              <Trans>Enable Desktop Notifications</Trans>
            </CategoryButton>
          </Show>
          <Show when={!props.isDesktop}>
            <CategoryButton
              action={
                <Toggle
                  checked={settings.pushNotificationsState === "allowed"}
                />
              }
              onClick={() => togglePushPermission(true)}
              icon={<Symbol size={22}>mark_unread_chat_alt</Symbol>}
              description={
                <Trans>
                  Receive push notifications while the app is closed.
                </Trans>
              }
            >
              <Trans>Enable Push Notifications</Trans>
            </CategoryButton>
          </Show>
        </CategoryButton.Group>
      </Column>
      <Section title={<Trans>Check that they work</Trans>}>
        <CategoryButton
          icon={<Symbol size={22}>notification_important</Symbol>}
          description={<Trans>Shows a notification on this device</Trans>}
          disabled={settings.desktopNotificationsState !== "allowed"}
          onClick={() => {
            try {
              new Notification(BRAND.name, {
                body: t`Notifications are working.`,
                icon: "/assets/web/android-chrome-192x192.png",
              });
            } catch {
              snackbar.show({
                message: t`This browser can only show notifications from the installed app.`,
                closeable: true,
              });
            }
          }}
          action="chevron"
        >
          <Trans>Send a test notification</Trans>
        </CategoryButton>
        <CategoryButton
          icon={<Symbol size={22}>music_note</Symbol>}
          onClick={() => navigate("sounds")}
          action="chevron"
        >
          <Trans>Choose sounds</Trans>
        </CategoryButton>
      </Section>
    </Column>
  );
}
