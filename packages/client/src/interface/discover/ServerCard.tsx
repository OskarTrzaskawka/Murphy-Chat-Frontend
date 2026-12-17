import { createSignal, For, Show } from "solid-js";

import { styled } from "styled-system/jsx";

import type { File as APIFile } from "@murphy/api";
import { useClient } from "@murphy/client";
import { File } from "@murphy/lib";
import type { ListedServer } from "@murphy/lib/discover";
import type { ServerTag } from "@murphy/lib/serverTag";
import { Avatar, Button, TagChip, Tooltip } from "@murphy/ui";
import { Symbol } from "@murphy/ui/components/utils/Symbol";

import { type DiscoverTexts, languageName } from "./texts";

/**
 * One server in the public list
 */
export function ServerCard(props: {
  server: ListedServer;
  texts: DiscoverTexts;
  /** Language of the page */
  language: string;
  joined: boolean;
  onJoin: () => Promise<void>;
}) {
  const number = (value: number) => value.toLocaleString(props.language);

  return (
    <ListCard
      name={props.server.name}
      description={props.server.description}
      icon={props.server.icon}
      banner={props.server.banner}
      animated={props.server.premium}
      official={props.server.official ? props.texts.official : undefined}
      premium={props.server.premium}
      tag={props.server.tag}
      labels={[
        languageName(props.server.language, props.language),
        ...props.server.tags.slice(0, 3),
      ]}
      online={number(props.server.online)}
      onlineLabel={props.texts.online}
      count={number(props.server.members)}
      countIcon="group"
      countLabel={props.texts.members}
      action={props.joined ? props.texts.open : props.texts.join}
      done={props.joined}
      onAction={props.onJoin}
    />
  );
}

/**
 * Card in one of the public lists
 */
export function ListCard(props: {
  name: string;
  description: string;
  icon: APIFile;
  banner?: APIFile | null;
  /** Whether its pictures may move */
  animated: boolean;
  /** What to say about the tick next to the name */
  official?: string;
  premium?: boolean;
  /** Tag that members can wear */
  tag?: ServerTag;
  labels: string[];
  /** How many are online, or only whether it is */
  online: string | boolean;
  onlineLabel?: string;
  count: string;
  countIcon: string;
  countLabel: string;
  action: string;
  /** Whether the action was already done */
  done?: boolean;
  onAction: () => Promise<void>;
}) {
  const client = useClient();
  const [busy, setBusy] = createSignal(false);

  const url = (file: APIFile) =>
    new File(client(), file).createFileURL(props.animated);
  const icon = () => url(props.icon);
  const banner = () => (props.banner ? url(props.banner) : undefined);

  async function act() {
    setBusy(true);
    await props.onAction();
    setBusy(false);
  }

  return (
    <Card data-premium={props.premium || undefined}>
      <Banner>
        {/* without a banner, the icon gives the card its colours */}
        <img
          src={banner() ?? icon()}
          data-blur={!banner() || undefined}
          alt=""
          loading="lazy"
        />
      </Banner>
      <Icon>
        <Avatar
          size={56}
          shape="rounded-square"
          src={icon()}
          fallback={props.name}
        />
      </Icon>
      <h3>
        <Show when={props.official}>
          <Tooltip content={props.official!} placement="top">
            <Symbol size={20} fill>
              verified
            </Symbol>
          </Tooltip>
        </Show>
        <Show when={props.premium && !props.official}>
          <Tooltip content="Murphy Premium" placement="top">
            <Symbol size={20} fill>
              workspace_premium
            </Symbol>
          </Tooltip>
        </Show>
        <span>{props.name}</span>
      </h3>
      <p>{props.description}</p>
      <Tags>
        <Show when={props.tag}>
          {(tag) => (
            <li data-tag>
              Tag <TagChip tag={tag()} />
            </li>
          )}
        </Show>
        <For each={props.labels}>{(label) => <li>{label}</li>}</For>
      </Tags>
      <Footer>
        <Show when={props.online}>
          <span title={props.onlineLabel}>
            <i data-online />
            {props.online === true ? "Online" : props.online}
          </span>
        </Show>
        <span title={props.countLabel}>
          <Symbol size={18}>{props.countIcon}</Symbol>
          {props.count}
        </span>
        <Button
          size="sm"
          variant={props.done ? "tonal" : "filled"}
          isDisabled={busy()}
          onPress={() => void act()}
        >
          {props.action}
        </Button>
      </Footer>
    </Card>
  );
}

const Card = styled("article", {
  base: {
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
    overflow: "hidden",
    borderRadius: "var(--borderRadius-xl)",
    border: "1px solid var(--md-sys-color-outline-variant)",
    background: "var(--md-sys-color-surface-container)",
    transition: "var(--transitions-fast) border-color",

    _hover: { borderColor: "var(--md-sys-color-outline)" },
    "&[data-premium]": {
      borderColor:
        "color-mix(in srgb, var(--md-sys-color-primary) 55%, transparent)",
    },

    "& h3": {
      display: "flex",
      alignItems: "center",
      gap: "6px",
      margin: "10px 16px 0",
      fontSize: "1.1rem",
      fontWeight: 800,
      color: "var(--md-sys-color-on-surface)",

      "& > :last-child": {
        overflow: "hidden",
        whiteSpace: "nowrap",
        textOverflow: "ellipsis",
      },
      "& .material-symbols": { color: "var(--md-sys-color-primary)" },
    },
    "& > p": {
      margin: "4px 16px 12px",
      fontSize: "0.92rem",
      lineHeight: 1.45,
      overflowWrap: "anywhere",
      color: "var(--md-sys-color-on-surface-variant)",
      lineClamp: 3,
    },
  },
});

const Banner = styled("div", {
  base: {
    height: "104px",
    overflow: "hidden",
    background: "var(--md-sys-color-surface-container-highest)",

    "& img": { width: "100%", height: "100%", objectFit: "cover" },
    "& img[data-blur]": {
      filter: "blur(22px) saturate(1.3)",
      transform: "scale(1.4)",
    },
  },
});

const Icon = styled("div", {
  base: {
    width: "64px",
    height: "64px",
    padding: "4px",
    margin: "-36px 0 0 12px",
    zIndex: 1,
    borderRadius: "18px",
    background: "var(--md-sys-color-surface-container)",
  },
});

const Tags = styled("ul", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    margin: "auto 16px 0",
    padding: 0,
    listStyle: "none",

    "& li": {
      padding: "3px 10px",
      fontSize: "0.8rem",
      borderRadius: "var(--borderRadius-full)",
      color: "var(--md-sys-color-on-surface-variant)",
      background: "var(--md-sys-color-surface-container-highest)",
    },
    "& li[data-tag]": {
      display: "inline-flex",
      alignItems: "center",
      gap: "4px",
      paddingInlineEnd: "4px",
    },
  },
});

const Footer = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "14px 16px 16px",
    fontSize: "0.9rem",
    color: "var(--md-sys-color-on-surface-variant)",

    "& > span": { display: "inline-flex", alignItems: "center", gap: "6px" },
    "& > :last-child": { marginInlineStart: "auto" },
    "& i": {
      width: "9px",
      height: "9px",
      borderRadius: "50%",
      background: "var(--brand-presence-online, #3ccf8e)",
    },
  },
});
