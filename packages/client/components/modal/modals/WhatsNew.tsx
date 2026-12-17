import { For } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { WHATS_NEW } from "@murphy/common/lib/whatsNew";
import { Button, Dialog, DialogProps, Symbol } from "@murphy/ui";

import { Modals } from "../types";

import { WhatsNewArt } from "./WhatsNewArt";

/**
 * What has changed since the last version
 */
export function WhatsNewModal(
  props: DialogProps & Modals & { type: "whats_new" },
) {
  const { t, i18n } = useLingui();

  const news = () => [
    {
      icon: "sell",
      title: t`Server tags`,
      text: t`Servers with Premium have a tag that you can wear next to your name. Click somebody's tag to see their server.`,
    },
    {
      icon: "switch_account",
      title: t`Switch accounts quickly`,
      text: t`Click your name at the bottom and choose another account, or add one.`,
    },
    {
      icon: "smart_toy",
      title: t`Public list of bots`,
      text: t`Find bots under Discover. Our team checks each of them first.`,
    },
    {
      icon: "history",
      title: t`Server log`,
      text: t`See who did what on your server, with deleted and edited messages.`,
    },
    {
      icon: "delete_sweep",
      title: t`Delete many messages`,
      text: t`Select them from the menu of a message, or write /clear 50.`,
    },
    {
      icon: "install_desktop",
      title: t`Apps for Windows and Android`,
      text: t`Light and fast, and your friends can see what you are doing on Discord.`,
    },
  ];

  return (
    <Dialog show={props.show} onClose={props.onClose} padding={0}>
      <Card>
        <WhatsNewArt />
        <h2>
          <Trans>What's new</Trans>
        </h2>
        <small>
          {new Date(WHATS_NEW).toLocaleDateString(i18n().locale, {
            dateStyle: "long",
          })}
        </small>
        <ul>
          <For each={news()}>
            {(item) => (
              <li>
                <Symbol size={24}>{item.icon}</Symbol>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.text}</p>
                </div>
              </li>
            )}
          </For>
        </ul>
        <footer>
          <Button onPress={props.onClose}>
            <Trans>Let's go</Trans>
          </Button>
        </footer>
      </Card>
    </Dialog>
  );
}

const Card = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    width: "min(480px, 100vw - 32px)",
    maxHeight: "min(760px, 100dvh - 48px)",
    overflow: "hidden",
    borderRadius: "inherit",
    textAlign: "center",
    color: "var(--md-sys-color-on-surface)",

    "& > svg": { flexShrink: 1, width: "100%", minHeight: "130px" },
    "& h2": {
      margin: "18px 24px 0",
      fontSize: "1.7rem",
      fontWeight: 800,
      letterSpacing: "-0.02em",
    },
    "& > small": { color: "var(--md-sys-color-on-surface-variant)" },
    "& ul": {
      flexGrow: 1,
      display: "grid",
      gap: "18px",
      minHeight: "120px",
      margin: "16px 0 0",
      padding: "18px 28px",
      overflowY: "auto",
      listStyle: "none",
      textAlign: "start",
      borderBlock: "1px solid var(--md-sys-color-outline-variant)",
    },
    "& li": { display: "flex", gap: "16px" },
    "& li > .material-symbols": { color: "var(--md-sys-color-primary)" },
    "& strong": { fontWeight: 700 },
    "& p": {
      margin: "2px 0 0",
      lineHeight: 1.45,
      color: "var(--md-sys-color-on-surface-variant)",
    },
    "& footer": { display: "grid", padding: "18px 28px 22px" },
  },
});
