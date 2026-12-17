import { createSignal, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { useQuery } from "@tanstack/solid-query";
import { styled } from "styled-system/jsx";

import type { TeamLogEntry, TeamPerson } from "@murphy/lib/team";
import { Button, CircularProgress, Column } from "@murphy/ui";

import { Empty, timeOf, useTeamApi, When } from "./shared";

function useActionNames() {
  const { t } = useLingui();
  return (action: string) =>
    ({
      team_save: t`let somebody into the team`,
      team_remove: t`took somebody off the team`,
      bot_approve: t`let a bot into the list`,
      bot_reject: t`turned a bot down`,
      bot_revoke: t`took a bot out of the list`,
      bot_shut_down: t`deleted a bot`,
      badges: t`changed badges`,
      premium: t`changed Premium`,
      suspend: t`suspended an account`,
      unsuspend: t`gave an account back`,
      server_official: t`marked a server as official`,
      server_not_official: t`took the official mark away`,
      server_unlist: t`took a server out of the list`,
      server_allow: t`let a server back into the list`,
      server_delete: t`deleted a server`,
      report: t`worked on a report`,
    })[action] ?? action;
}

/** Things that the team has done, newest first */
export function LogList(props: {
  entries: TeamLogEntry[];
  people?: TeamPerson[];
}) {
  const nameOf = useActionNames();
  const who = (id: string) =>
    props.people?.find((person) => person._id === id)?.username;

  return (
    <List>
      <For each={props.entries}>
        {(entry) => (
          <li>
            <span>
              <Show when={who(entry.user)}>
                {(name) => <strong>@{name()}</strong>}
              </Show>{" "}
              {nameOf(entry.action)}
              <Show when={entry.name}>
                : <strong>{entry.name}</strong>
              </Show>
            </span>
            <Show when={entry.reason}>
              <small>{entry.reason}</small>
            </Show>
            <small>
              <When time={timeOf(entry._id)} />
            </small>
          </li>
        )}
      </For>
    </List>
  );
}

/**
 * Everything that the team has ever done. Nobody can change it.
 */
export function TeamLog() {
  const api = useTeamApi();
  const [before, setBefore] = createSignal<string>();
  const query = useQuery(() => ({
    queryKey: ["team-log", before()],
    queryFn: () => api().log(before()),
    placeholderData: (last) => last,
  }));

  return (
    <Show when={query.data} fallback={<CircularProgress />}>
      {(log) => (
        <Column>
          <Show
            when={log().entries.length}
            fallback={
              <Empty>
                <Trans>Nothing has happened yet.</Trans>
              </Empty>
            }
          >
            <LogList entries={log().entries} people={log().people} />
          </Show>
          <Pages>
            <Show when={before()}>
              <Button variant="text" onPress={() => setBefore(undefined)}>
                <Trans>Newest</Trans>
              </Button>
            </Show>
            <Show when={log().entries.length >= 50}>
              <Button
                variant="tonal"
                onPress={() => setBefore(log().entries.at(-1)!._id)}
              >
                <Trans>Older</Trans>
              </Button>
            </Show>
          </Pages>
        </Column>
      )}
    </Show>
  );
}

const List = styled("ul", {
  base: {
    display: "grid",
    gap: "1px",
    margin: "8px 0 0",
    padding: 0,
    listStyle: "none",
    overflow: "hidden",
    borderRadius: "var(--borderRadius-md)",

    "& li": {
      display: "grid",
      gap: "2px",
      padding: "12px 16px",
      overflowWrap: "anywhere",
      background: "var(--md-sys-color-surface-container-high)",
    },
    "& small": { color: "var(--md-sys-color-on-surface-variant)" },
  },
});

const Pages = styled("div", {
  base: { display: "flex", justifyContent: "flex-end", gap: "8px" },
});
