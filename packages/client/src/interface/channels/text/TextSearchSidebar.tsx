import { createMemo, createSignal, For, Match, Show, Switch } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { useQuery } from "@tanstack/solid-query";
import { styled } from "styled-system/jsx";

import { Message } from "@murphy/app";
import { useClient } from "@murphy/client";
import type { API, Channel } from "@murphy/lib";
import { type SearchFilters, searchServer } from "@murphy/lib/planned";
import { Button, CircularProgress, Row, Symbol } from "@murphy/ui";

/**
 * Message search sidebar
 */
export function TextSearchSidebar(props: {
  channel: Channel;
  query: Omit<API.DataMessageSearch, "include_users">;
}) {
  const client = useClient();
  const [sort, setSort] = createSignal<"Latest" | "Oldest">("Latest");
  const [everywhere, setEverywhere] = createSignal(false);
  const [author, setAuthor] = createSignal("");
  const [has, setHas] = createSignal<SearchFilters["has"] | "">("");

  /** Pins come without any filters */
  const isSearch = () => !props.query.sort;

  const filters = createMemo<SearchFilters>(() => ({
    ...props.query,
    query: props.query.query?.trim() || undefined,
    ...(isSearch() && {
      sort: sort(),
      author: author() || undefined,
      has: has() || undefined,
    }),
  }));
  const ready = () =>
    !!(filters().query || filters().author || filters().has || !isSearch());

  const query = useQuery(() => ({
    queryKey: ["search", props.channel.id, everywhere(), filters()],
    enabled: ready(),
    queryFn: () =>
      everywhere() && props.channel.server
        ? searchServer(client(), props.channel.server, filters())
        : props.channel
            .searchWithUsers(filters())
            .then((result) => result.messages),
  }));

  return (
    <>
      <Show when={isSearch()}>
        <Filters
          channel={props.channel}
          everywhere={everywhere()}
          setEverywhere={setEverywhere}
          author={author()}
          setAuthor={setAuthor}
          has={has()}
          setHas={setHas}
        />
        <Row gap="xs" justify="stretch">
          <Button
            group="connected-start"
            groupActive={sort() === "Latest"}
            onPress={() => setSort("Latest")}
          >
            <Trans>Latest</Trans>
          </Button>
          <Button
            group="connected-end"
            groupActive={sort() === "Oldest"}
            onPress={() => setSort("Oldest")}
          >
            <Trans>Oldest</Trans>
          </Button>
        </Row>
      </Show>
      <Switch
        fallback={
          <For
            each={query.data}
            fallback={
              <Hint>
                <Symbol size={36}>search_off</Symbol>
                <Trans>Nothing was found.</Trans>
              </Hint>
            }
          >
            {(message) => (
              <a href={message.path}>
                <Show when={everywhere()}>
                  <Where>#{message.channel?.name}</Where>
                </Show>
                <Message message={message} isLink />
              </a>
            )}
          </For>
        }
      >
        <Match when={!ready()}>
          <Hint>
            <Symbol size={36}>manage_search</Symbol>
            <Trans>Write what you are looking for, or choose a filter.</Trans>
          </Hint>
        </Match>
        <Match when={query.isPending}>
          <CircularProgress />
        </Match>
        <Match when={query.isError}>
          <Hint>
            <Trans>The search didn't work. Try again in a moment.</Trans>
          </Hint>
        </Match>
      </Switch>
    </>
  );
}

function Filters(props: {
  channel: Channel;
  everywhere: boolean;
  setEverywhere: (value: boolean) => void;
  author: string;
  setAuthor: (value: string) => void;
  has: SearchFilters["has"] | "";
  setHas: (value: SearchFilters["has"] | "") => void;
}) {
  const { t } = useLingui();
  const client = useClient();

  /** Everybody who could have written something */
  const people = createMemo(() => {
    const { channel } = props;
    const list = channel.serverId
      ? client()
          .serverMembers.filter(({ id }) => id.server === channel.serverId)
          .map((member) => ({
            id: member.id.user,
            name: member.displayName ?? member.user?.username ?? "",
          }))
      : [...channel.recipientIds].flatMap((id) => {
          const user = client().users.get(id);
          return user ? [{ id, name: user.displayName || user.username }] : [];
        });
    return list
      .filter(({ name }) => name)
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, 1_000);
  });

  return (
    <Chips>
      <select
        aria-label={t`From whom`}
        value={props.author}
        data-on={props.author ? "" : undefined}
        onChange={(event) => props.setAuthor(event.currentTarget.value)}
      >
        <option value="">{t`From anybody`}</option>
        <For each={people()}>
          {({ id, name }) => <option value={id}>{t`From ${name}`}</option>}
        </For>
      </select>
      <select
        aria-label={t`What it contains`}
        value={props.has}
        data-on={props.has ? "" : undefined}
        onChange={(event) =>
          props.setHas(event.currentTarget.value as SearchFilters["has"] | "")
        }
      >
        <option value="">{t`With anything`}</option>
        <option value="File">{t`With a file`}</option>
        <option value="Image">{t`With a picture`}</option>
        <option value="Video">{t`With a video`}</option>
        <option value="Sound">{t`With a sound`}</option>
        <option value="Link">{t`With a link`}</option>
      </select>
      <Show when={props.channel.server}>
        <select
          aria-label={t`Where to search`}
          value={props.everywhere ? "server" : "channel"}
          data-on={props.everywhere ? "" : undefined}
          onChange={(event) =>
            props.setEverywhere(event.currentTarget.value === "server")
          }
        >
          <option value="channel">{t`In this channel`}</option>
          <option value="server">{t`In the whole server`}</option>
        </select>
      </Show>
    </Chips>
  );
}

const Chips = styled("div", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    marginBottom: "8px",
    "& select": {
      flex: "1 1 140px",
      minWidth: 0,
      height: "40px",
      paddingInline: "12px",
      fontSize: "0.9rem",
      cursor: "pointer",
      borderRadius: "var(--borderRadius-full)",
      color: "var(--md-sys-color-on-surface)",
      background: "var(--md-sys-color-surface-container-high)",
      _phone: { fontSize: "16px", height: "44px" },
    },
    "& select[data-on]": {
      color: "var(--md-sys-color-on-primary-container)",
      background: "var(--md-sys-color-primary-container)",
    },
    "& option": {
      color: "var(--md-sys-color-on-surface)",
      background: "var(--md-sys-color-surface-container)",
    },
  },
});

const Hint = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "10px",
    padding: "32px 16px",
    textAlign: "center",
    color: "var(--md-sys-color-on-surface-variant)",
  },
});

const Where = styled("small", {
  base: {
    display: "block",
    padding: "8px 12px 0",
    fontWeight: 600,
    color: "var(--md-sys-color-on-surface-variant)",
  },
});
