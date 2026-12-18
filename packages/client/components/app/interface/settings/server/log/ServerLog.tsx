import { createSignal, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { useInfiniteQuery } from "@tanstack/solid-query";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import type { Server } from "@murphy/lib";
import {
  type AuditAction,
  type AuditEntry,
  type AuditGroup,
  AUDIT_PAGE,
  fetchAuditLog,
} from "@murphy/lib/auditLog";
import { Avatar, Button, CircularProgress, Symbol } from "@murphy/ui";

import { Empty, timeOf, When } from "../../user/team/shared";
import { AUDIT_ICONS, isSevere, useAuditSentences } from "./sentences";

/**
 * What has happened on a server, with the text of deleted and edited messages
 */
export function ServerLog(props: { server: Server }) {
  const { t } = useLingui();
  const client = useClient();
  const { person } = useAuditSentences();
  const [group, setGroup] = createSignal<AuditGroup>();
  const [user, setUser] = createSignal<string>();

  const query = useInfiniteQuery(() => ({
    queryKey: ["server-log", props.server.id, group(), user()],
    queryFn: ({ pageParam }: { pageParam?: string }) =>
      fetchAuditLog(client(), props.server, {
        group: group(),
        user: user(),
        before: pageParam,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page: AuditEntry[]) =>
      page.length < AUDIT_PAGE ? undefined : page[page.length - 1]._id,
    staleTime: 0,
  }));
  const entries = () => query.data?.pages.flat() ?? [];

  const groups = () =>
    [
      [undefined, t`Everything`],
      ["messages", t`Messages`],
      ["people", t`Members`],
      ["channels", t`Channels`],
      ["server", t`Server`],
    ] as const;

  return (
    <Base>
      <Filters role="group" aria-label={t`Show only`}>
        <For each={groups()}>
          {([id, name]) => (
            <button
              type="button"
              aria-pressed={group() === id}
              onClick={() => setGroup(id)}
            >
              {name}
            </button>
          )}
        </For>
        <Show when={user()}>
          <button type="button" aria-pressed onClick={() => setUser()}>
            {person(user())}
            <Symbol size={18}>close</Symbol>
          </button>
        </Show>
      </Filters>

      <Show when={!query.isLoading} fallback={<CircularProgress />}>
        <Show
          when={entries().length}
          fallback={
            <Empty>
              <Show
                when={!query.isError}
                fallback={<Trans>The log could not be loaded.</Trans>}
              >
                <Trans>Nothing here. Entries disappear after 30 days.</Trans>
              </Show>
            </Empty>
          }
        >
          <List>
            <For each={entries()}>
              {(entry) => <Entry entry={entry} onPerson={setUser} />}
            </For>
          </List>
        </Show>
      </Show>

      <Show when={query.hasNextPage}>
        <Button
          variant="tonal"
          isDisabled={query.isFetchingNextPage}
          onPress={() => void query.fetchNextPage()}
        >
          <Trans>Older</Trans>
        </Button>
      </Show>
    </Base>
  );
}

function Entry(props: { entry: AuditEntry; onPerson: (id: string) => void }) {
  const { t } = useLingui();
  const client = useClient();
  const { person, sentence } = useAuditSentences();
  const action = () => props.entry.action;
  const user = () => client().users.get(props.entry.user);

  return (
    <li>
      <Avatar
        size={36}
        src={user()?.avatarURL}
        fallback={user()?.username ?? "?"}
      />
      <div>
        <p>
          <button
            type="button"
            title={t`Show only what this person did`}
            onClick={() => props.onPerson(props.entry.user)}
          >
            {person(props.entry.user)}
          </button>{" "}
          {sentence(action(), props.entry.user)}
        </p>
        <Details action={action()} />
        <Show when={props.entry.reason}>
          <small>
            <Trans>Reason: {props.entry.reason}</Trans>
          </small>
        </Show>
        <small>
          <When time={timeOf(props.entry._id)} />
        </small>
      </div>
      <Mark severe={isSevere(action().type)}>
        <Symbol size={20}>{AUDIT_ICONS[action().type] ?? "history"}</Symbol>
      </Mark>
    </li>
  );
}

/** Text of messages, or what a setting was before */
function Details(props: { action: AuditAction }) {
  const { person, field, value } = useAuditSentences();

  const files = (count?: number) => (
    <Show when={count}>
      <small>
        <Trans>Files: {count}</Trans>
      </small>
    </Show>
  );

  const changes = () => {
    const { before, after } = props.action;
    if (
      props.action.type === "MessageEdit" ||
      typeof after !== "object" ||
      Array.isArray(after) ||
      typeof before === "string" ||
      Array.isArray(before)
    )
      return [];
    const keys = new Set([
      ...Object.keys(before ?? {}),
      ...Object.keys(after ?? {}),
    ]);
    return [...keys]
      .map((key) => ({
        name: field(key),
        before: value(before?.[key]),
        after: value(after?.[key]),
      }))
      .filter(
        (change) =>
          change.before !== change.after || change.after === undefined,
      );
  };

  return (
    <>
      <Show
        when={
          props.action.type === "MessageDelete" ||
          props.action.type === "Automod"
        }
      >
        <Show when={props.action.content}>
          <blockquote>{props.action.content}</blockquote>
        </Show>
        {files(props.action.files)}
      </Show>

      <Show when={props.action.type === "MessageEdit"}>
        <Show when={props.action.before || props.action.after}>
          <blockquote data-before>{props.action.before as string}</blockquote>
          <blockquote data-after>{props.action.after as string}</blockquote>
        </Show>
      </Show>

      <Show when={props.action.messages?.length}>
        <details>
          <summary>
            <Trans>Show the messages</Trans>
          </summary>
          <For each={props.action.messages}>
            {(message) => (
              <blockquote>
                <b>{person(message.author)}</b> {message.content}
                {files(message.files)}
              </blockquote>
            )}
          </For>
        </details>
      </Show>

      <For each={changes()}>
        {(change) => (
          <span>
            {change.name}
            <Show when={change.before !== undefined && change.after}>
              : <s>{change.before}</s> → <b>{change.after}</b>
            </Show>
          </span>
        )}
      </For>
    </>
  );
}

const Base = styled("div", {
  base: { display: "grid", gap: "16px", justifyItems: "start" },
});

const Filters = styled("div", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",

    "& button": {
      display: "inline-flex",
      alignItems: "center",
      gap: "6px",
      minHeight: "38px",
      paddingInline: "16px",
      cursor: "pointer",
      borderRadius: "var(--borderRadius-full)",
      color: "var(--md-sys-color-on-surface)",
      background: "var(--md-sys-color-surface-container-high)",

      "&[aria-pressed=true]": {
        fontWeight: 700,
        color: "var(--md-sys-color-on-primary)",
        background: "var(--md-sys-color-primary)",
      },
    },
  },
});

const List = styled("ul", {
  base: {
    display: "grid",
    gap: "2px",
    width: "100%",
    margin: 0,
    padding: 0,
    listStyle: "none",
    overflow: "hidden",
    borderRadius: "var(--borderRadius-lg)",

    "& li": {
      display: "flex",
      gap: "12px",
      padding: "14px 16px",
      background: "var(--md-sys-color-surface-container)",
    },
    "& li > div:nth-child(2)": {
      display: "grid",
      flexGrow: 1,
      gap: "6px",
      minWidth: 0,
      overflowWrap: "anywhere",
    },
    "& p": { margin: 0 },
    "& p button": {
      padding: 0,
      fontWeight: 700,
      cursor: "pointer",
      _hover: { textDecoration: "underline" },
    },
    "& small": {
      fontSize: "0.82rem",
      color: "var(--md-sys-color-on-surface-variant)",
    },
    "& span": { fontSize: "0.9rem" },
    "& s": { color: "var(--md-sys-color-on-surface-variant)" },
    "& summary": {
      cursor: "pointer",
      fontSize: "0.9rem",
      color: "var(--md-sys-color-primary)",
    },
    "& details blockquote": { marginTop: "6px" },
    "& blockquote": {
      margin: 0,
      padding: "8px 12px",
      whiteSpace: "pre-wrap",
      borderRadius: "var(--borderRadius-md)",
      background: "var(--md-sys-color-surface-container-highest)",

      "&[data-before]": {
        textDecoration: "line-through",
        opacity: 0.7,
      },
    },
  },
});

const Mark = styled("div", {
  base: {
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    width: "36px",
    height: "36px",
    borderRadius: "var(--borderRadius-md)",
    color: "var(--md-sys-color-on-surface-variant)",
    background: "var(--md-sys-color-surface-container-highest)",
  },
  variants: {
    severe: {
      true: {
        color: "var(--md-sys-color-on-error-container)",
        background: "var(--md-sys-color-error-container)",
      },
    },
  },
});
