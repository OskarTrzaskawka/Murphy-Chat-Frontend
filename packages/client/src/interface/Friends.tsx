import { Trans, useLingui } from "@lingui/solid/macro";
import { useClient } from "@murphy/client";
import type { User } from "@murphy/lib";
import { useModals } from "@murphy/modal";
import { Button, Deferred, Header } from "@murphy/ui";
import { Symbol } from "@murphy/ui/components/utils/Symbol";
import { createMemo, createSignal, For, Show } from "solid-js";
import { HeaderIcon } from "./common/CommonHeader";
import { Person } from "./friends/FriendEntry";
import {
  Base,
  Empty,
  Panel,
  Scroller,
  Search,
  Tabs,
  Toolbar,
} from "./friends/styles";

type Page = "online" | "all" | "pending" | "blocked";

/**
 * Friends, requests and blocked people
 */
export function Friends() {
  const { t } = useLingui();
  const client = useClient();
  const { openModal } = useModals();
  const [page, setPage] = createSignal<Page>("online");
  const [query, setQuery] = createSignal("");

  const lists = createMemo(() => {
    const sorted = (match: (user: User) => boolean) =>
      client()
        .users.filter(match)
        .sort((a, b) => a.displayName.localeCompare(b.displayName));

    const friends = sorted((user) => user.relationship === "Friend");
    return {
      all: friends,
      online: friends.filter((user) => user.online),
      pending: [
        ...sorted((user) => user.relationship === "Incoming"),
        ...sorted((user) => user.relationship === "Outgoing"),
      ],
      blocked: sorted((user) => user.relationship === "Blocked"),
    };
  });

  const incoming = () =>
    lists().pending.filter((user) => user.relationship === "Incoming").length;

  const people = createMemo(() => {
    const text = query().trim().toLocaleLowerCase();
    const list = lists()[page()];
    if (!text) return list;
    return list.filter((user) =>
      `${user.displayName} ${user.username}`.toLocaleLowerCase().includes(text),
    );
  });

  const tabs = (): [Page, string][] => [
    ["online", t`Available now`],
    ["all", t`All friends`],
    ["pending", t`Requests`],
    ["blocked", t`Blocked people`],
  ];

  const empty = () => {
    if (query().trim()) return t`Nobody matches your search.`;
    switch (page()) {
      case "online":
        return t`None of your friends are online.`;
      case "all":
        return t`Your friends will show up here. Add the first one by username.`;
      case "pending":
        return t`No requests are waiting.`;
      case "blocked":
        return t`You haven't blocked anyone`;
    }
  };

  return (
    <Base>
      <Header placement="primary">
        <HeaderIcon>
          <Symbol>group</Symbol>
        </HeaderIcon>
        <Trans>Friends</Trans>
      </Header>
      <Panel>
        <Toolbar>
          <Tabs role="tablist">
            <For each={tabs()}>
              {([id, name]) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={page() === id}
                  onClick={() => setPage(id)}
                >
                  {name}
                  <Show when={id === "pending" && incoming()}>
                    <i>{incoming() > 99 ? "99+" : incoming()}</i>
                  </Show>
                </button>
              )}
            </For>
          </Tabs>
          <Button
            onPress={() => openModal({ type: "add_friend", client: client() })}
          >
            <Symbol size={20}>person_add</Symbol>
            <Trans>Add friend</Trans>
          </Button>
        </Toolbar>
        <Search>
          <Symbol size={20}>search</Symbol>
          <input
            type="search"
            aria-label={t`Search people`}
            placeholder={t`Search people`}
            value={query()}
            onInput={(e) => setQuery(e.currentTarget.value)}
          />
        </Search>
        <Deferred>
          <Scroller use:scrollable>
            <Show
              when={people().length}
              fallback={
                <Empty>
                  <Symbol size={44}>
                    {page() === "blocked" ? "sentiment_satisfied" : "groups"}
                  </Symbol>
                  <p>{empty()}</p>
                </Empty>
              }
            >
              <For each={people()}>{(user) => <Person user={user} />}</For>
            </Show>
          </Scroller>
        </Deferred>
      </Panel>
    </Base>
  );
}
