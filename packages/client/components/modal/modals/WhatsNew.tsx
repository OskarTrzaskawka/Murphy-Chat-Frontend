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
      icon: "forum",
      title: t`Threads and forums`,
      text: t`Every topic gets its own place. Start one from a message, or create a forum channel.`,
    },
    {
      icon: "mic",
      title: t`Voice messages`,
      text: t`Press the microphone next to the message box and talk.`,
    },
    {
      icon: "event",
      title: t`Events and messages for later`,
      text: t`Plan something and get a reminder, or write now and send tomorrow.`,
    },
    {
      icon: "manage_search",
      title: t`Better search`,
      text: t`By person, with files or links, in the whole server.`,
    },
    {
      icon: "music_note",
      title: t`Sounds and clips in calls`,
      text: t`Play sounds of your server. On a computer you can save the last 30 seconds of a game.`,
    },
    {
      icon: "shield",
      title: t`AutoMod and a welcome screen`,
      text: t`Keeps out spam, links and raids. New members choose their roles themselves.`,
    },
    {
      icon: "shield_person",
      title: t`Your privacy`,
      text: t`Choose under Privacy in the settings who may write to you.`,
    },
    {
      icon: "mobile_arrow_down",
      title: t`New apps`,
      text: t`Everything here is also in the apps for Android and Windows, which find new versions themselves.`,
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
    maxHeight: "min(720px, 100dvh - 64px)",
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
    "& li > :first-child": { color: "var(--md-sys-color-primary)" },
    "& strong": { fontWeight: 700 },
    "& p": {
      margin: "2px 0 0",
      lineHeight: 1.45,
      color: "var(--md-sys-color-on-surface-variant)",
    },
    "& footer": { display: "grid", padding: "18px 28px 22px" },
  },
});
