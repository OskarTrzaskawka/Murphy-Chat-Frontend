import { type JSX, createEffect, onMount } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { ensureLocale } from "@murphy/i18n";
import { Symbol } from "@murphy/ui/components/utils/Symbol";

import contours from "../../public/assets/brand/contours.svg";
import Wordmark from "../../public/assets/web/wordmark.svg?component-solid";

const WINDOWS = "/download/files/MurphyChat-Setup.exe";
const ANDROID = "/download/files/MurphyChat.apk";

/**
 * Where people get the apps. Works without an account.
 */
export function Download() {
  const { t } = useLingui();
  onMount(() => void ensureLocale());
  createEffect(() => {
    document.title = `${t`Download`} | Murphy Chat`;
  });
  const isWindows = navigator.userAgent.includes("Windows");
  const isAndroid = navigator.userAgent.includes("Android");

  return (
    <Page style={{ "background-image": `url("${contours}")` }}>
      <header>
        <a href="/" aria-label="Murphy Chat">
          <Wordmark />
        </a>
      </header>
      <section>
        <h1>
          <Trans>Murphy Chat on your device</Trans>
        </h1>
        <p>
          <Trans>Light, fast and free.</Trans>
        </p>
        <Cards>
          <Card
            icon="desktop_windows"
            title="Windows"
            main={isWindows}
            action={
              <a href={WINDOWS} download="MurphyChat-Setup.exe">
                <Symbol size={20}>download</Symbol>
                <Trans>Download</Trans>
              </a>
            }
          >
            <Trans>
              Windows 10 or newer. Global keys for your microphone,
              notifications and sharing your screen with sound.
            </Trans>
          </Card>
          <Card
            icon="smartphone"
            title="Android"
            main={isAndroid}
            action={
              <a href={ANDROID} download="MurphyChat.apk">
                <Symbol size={20}>download</Symbol>
                <Trans>Download</Trans>
              </a>
            }
          >
            <Trans>
              Open the file after downloading. If your phone asks, allow your
              browser to install apps.
            </Trans>
          </Card>
          <Card icon="ios_share" title="iPhone">
            <Trans>
              Open chat.themurphybot.com in Safari, tap Share and choose Add to
              Home Screen. It then runs full screen like any other app.
            </Trans>
          </Card>
          <Card
            icon="language"
            title={t`Browser`}
            action={
              <a href="/">
                <Trans>Open Murphy Chat</Trans>
              </a>
            }
          >
            <Trans>Nothing to install, everything works here too.</Trans>
          </Card>
        </Cards>
      </section>
    </Page>
  );
}

function Card(props: {
  icon: string;
  title: string;
  main?: boolean;
  action?: JSX.Element;
  children: JSX.Element;
}) {
  return (
    <article data-main={props.main || undefined}>
      <Symbol size={34}>{props.icon}</Symbol>
      <h2>{props.title}</h2>
      <p>{props.children}</p>
      {props.action}
    </article>
  );
}

const Page = styled("main", {
  base: {
    height: "100%",
    overflowY: "auto",
    padding: "clamp(20px, 4vw, 56px)",
    color: "#fff1e8",
    backgroundColor: "#0b0709",
    backgroundSize: "cover",
    backgroundPosition: "70% 40%",

    // the theme isn't loaded on this page
    fontFamily: '"Figtree Variable", system-ui, sans-serif',

    "& header svg": { width: "150px", height: "auto", fill: "#fff1e8" },
    "& section": {
      maxWidth: "1080px",
      marginInline: "auto",
      paddingBlock: "clamp(40px, 9vh, 110px)",
    },
    "& h1": {
      margin: 0,
      fontSize: "clamp(2.2rem, 6vw, 4.2rem)",
      fontWeight: 800,
      letterSpacing: "-0.04em",
      lineHeight: 1.03,
      textWrap: "balance",
    },
    "& section > p": {
      margin: "14px 0 34px",
      fontSize: "1.15rem",
      color: "#ffd0c2",
    },
  },
});

const Cards = styled("div", {
  base: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
    gap: "16px",

    "& article": {
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
      padding: "24px",
      borderRadius: "26px",
      border: "1px solid #ffffff1f",
      background: "#191114d9",
    },
    "& article[data-main]": { borderColor: "#ff6b5e" },
    "& article > span": { color: "#ff6b5e" },
    "& h2": { margin: "12px 0 6px", fontSize: "1.4rem", fontWeight: 800 },
    "& article p": {
      margin: "0 0 20px",
      lineHeight: 1.5,
      color: "#e0c4ba",
    },
    "& article a": {
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      minHeight: "46px",
      marginTop: "auto",
      paddingInline: "22px",
      fontWeight: 700,
      color: "#1a0c0a",
      textDecoration: "none",
      borderRadius: "999px",
      background: "#ff6b5e",

      _hover: { background: "#ff8a7a" },
      _focusVisible: { outline: "3px solid #ffd0c2", outlineOffset: "2px" },
    },
  },
});
