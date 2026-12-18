import { createMemo, createSignal, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { useTime } from "@murphy/i18n";
import type { Channel } from "@murphy/lib";
import { lastActivity, threadsOf } from "@murphy/lib/threads";
import { TextWithEmoji } from "@murphy/markdown";
import { useNavigate } from "@murphy/routing";
import { Avatar, Ripple, Symbol } from "@murphy/ui";

/**
 * All threads of a channel with a search field
 */
export function ThreadList(props: { channel: Channel }) {
  const { t } = useLingui();
  const [filter, setFilter] = createSignal("");

  const threads = createMemo(() => {
    const wanted = filter().trim().toLowerCase();
    return threadsOf(props.channel.server, props.channel.id).filter((thread) =>
      thread.name.toLowerCase().includes(wanted),
    );
  });
  const open = () => threads().filter((thread) => !thread.thread!.closed_by);
  const closed = () => threads().filter((thread) => thread.thread!.closed_by);

  return (
    <List>
      <Search
        type="search"
        aria-label={t`Search in titles`}
        placeholder={t`Search in titles`}
        value={filter()}
        onInput={(event) => setFilter(event.currentTarget.value)}
      />
      <Show
        when={threads().length}
        fallback={
          <Empty>
            <Symbol size={40}>chat_bubble</Symbol>
            <Trans>There is nothing here yet.</Trans>
          </Empty>
        }
      >
        <For each={open()}>{(thread) => <Row thread={thread} />}</For>
        <Show when={closed().length}>
          <h3>
            <Trans>Closed</Trans>
          </h3>
          <For each={closed()}>{(thread) => <Row thread={thread} />}</For>
        </Show>
      </Show>
    </List>
  );
}

function Row(props: { thread: Channel }) {
  const client = useClient();
  const dayjs = useTime();
  const navigate = useNavigate();

  const author = () => client().users.get(props.thread.thread!.author);
  const name = () =>
    props.thread.server?.getMember(props.thread.thread!.author)?.nickname ??
    author()?.displayName ??
    author()?.username;

  return (
    <Item
      type="button"
      unread={props.thread.unread}
      onClick={() => navigate(props.thread.path)}
    >
      <Ripple />
      <Avatar size={36} src={author()?.avatarURL} fallback={name()} />
      <span>
        <b>
          <TextWithEmoji content={props.thread.name} />
        </b>
        <small>
          <Show when={name()}>{(name) => <>{name()} · </>}</Show>
          <Trans>active {dayjs(lastActivity(props.thread)).fromNow()}</Trans>
        </small>
      </span>
      <Show when={props.thread.thread!.closed_by}>
        <Symbol size={18}>lock</Symbol>
      </Show>
    </Item>
  );
}

const List = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    "& h3": {
      marginTop: "12px",
      fontSize: "0.9rem",
      color: "var(--md-sys-color-on-surface-variant)",
    },
  },
});

const Search = styled("input", {
  base: {
    height: "44px",
    paddingInline: "18px",
    fontSize: "16px",
    borderRadius: "var(--borderRadius-full)",
    color: "var(--md-sys-color-on-surface)",
    background: "var(--md-sys-color-surface-container-high)",
  },
});

const Item = styled("button", {
  base: {
    position: "relative",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    minHeight: "60px",
    padding: "10px 14px",
    textAlign: "start",
    cursor: "pointer",
    flexShrink: 0,
    borderRadius: "var(--borderRadius-lg)",
    color: "var(--md-sys-color-on-surface)",
    background: "var(--md-sys-color-surface-container)",
    "& > span": {
      flexGrow: 1,
      minWidth: 0,
      display: "flex",
      flexDirection: "column",
      gap: "2px",
    },
    "& b": { fontWeight: 500, overflowWrap: "anywhere" },
    "& small": { color: "var(--md-sys-color-on-surface-variant)" },
  },
  variants: { unread: { true: { "& b": { fontWeight: 800 } } } },
});

const Empty = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
    padding: "48px 16px",
    color: "var(--md-sys-color-on-surface-variant)",
  },
});
