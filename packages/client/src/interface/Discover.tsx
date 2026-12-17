import { createSignal, For, onCleanup, Show } from "solid-js";

import { useNavigate } from "@solidjs/router";
import { useInfiniteQuery } from "@tanstack/solid-query";

import { useClient } from "@murphy/client";
import {
  type ListedServer,
  type ServerCategory,
  type ServerListQuery,
  joinListedServer,
  listServers,
  SERVER_CATEGORIES,
} from "@murphy/lib/discover";
import { useModals } from "@murphy/modal";
import { Button, CircularProgress, Header } from "@murphy/ui";
import { Symbol } from "@murphy/ui/components/utils/Symbol";

import contours from "../../public/assets/brand/contours.svg";

import { HeaderIcon } from "./common/CommonHeader";
import { ServerCard } from "./discover/ServerCard";
import {
  Categories,
  Filters,
  Grid,
  Hero,
  Message,
  Note,
  Page,
  SearchBox,
} from "./discover/styles";
import { DiscoverTabs } from "./discover/Tabs";
import {
  languageName,
  LIST_LANGUAGES,
  useDiscoverTexts,
} from "./discover/texts";
import { Base } from "./friends/styles";

const ICONS: Record<ServerCategory, string> = {
  Community: "groups",
  Gaming: "sports_esports",
  Music: "music_note",
  Entertainment: "theaters",
  Art: "palette",
  Technology: "memory",
  Education: "school",
  Support: "support",
  Other: "interests",
};

const ORDERS = ["Popular", "Active", "New"] as const;

/**
 * Public list of servers that anyone can join
 */
export function Discover() {
  const client = useClient();
  const navigate = useNavigate();
  const { showError } = useModals();
  const { texts, language } = useDiscoverTexts();

  const [filter, setFilter] = createSignal<ServerListQuery>({
    order: "Popular",
  });
  const change = (part: Partial<ServerListQuery>) =>
    setFilter((now) => ({ ...now, ...part }));

  // wait until people stop typing
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));
  function search(text: string) {
    clearTimeout(timer);
    timer = setTimeout(() => change({ query: text.trim() || undefined }), 300);
  }

  const query = useInfiniteQuery(() => ({
    queryKey: ["discover", filter()],
    queryFn: ({ pageParam }) =>
      listServers(client(), { ...filter(), skip: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => {
      const seen = pages.reduce((sum, page) => sum + page.servers.length, 0);
      return last.servers.length && seen < last.total ? seen : undefined;
    },
    // what was there stays until the new list has arrived
    placeholderData: (before) => before,
    staleTime: 60_000,
  }));

  const servers = () => query.data?.pages.flatMap((page) => page.servers) ?? [];

  async function join(server: ListedServer) {
    try {
      navigate(await joinListedServer(client(), server._id));
    } catch (error) {
      showError(error);
    }
  }

  return (
    <Base>
      <Show when={texts()}>
        {(text) => (
          <>
            <Header placement="primary">
              <HeaderIcon>
                <Symbol>travel_explore</Symbol>
              </HeaderIcon>
              {text().title}
            </Header>
            <Page use:scrollable>
              <Hero style={{ "background-image": `url("${contours}")` }}>
                <DiscoverTabs texts={text()} />
                <h1>{text().title}</h1>
                <p>{text().intro}</p>
                <SearchBox>
                  <Symbol size={22}>search</Symbol>
                  <input
                    type="search"
                    maxlength={60}
                    aria-label={text().search}
                    placeholder={text().search}
                    onInput={(event) => search(event.currentTarget.value)}
                  />
                </SearchBox>
              </Hero>

              <Categories role="group" aria-label={text().all}>
                <button
                  type="button"
                  aria-pressed={!filter().category}
                  onClick={() => change({ category: undefined })}
                >
                  <Symbol size={20}>apps</Symbol>
                  {text().all}
                </button>
                <For each={SERVER_CATEGORIES}>
                  {(category) => (
                    <button
                      type="button"
                      aria-pressed={filter().category === category}
                      onClick={() => change({ category })}
                    >
                      <Symbol size={20}>{ICONS[category]}</Symbol>
                      {text()[category]}
                    </button>
                  )}
                </For>
              </Categories>

              <Filters>
                <span aria-live="polite">
                  <Show when={query.data}>
                    {text().found.replace(
                      "{n}",
                      query.data!.pages[0].total.toLocaleString(language()),
                    )}
                  </Show>
                </span>
                <label>
                  {text().language}
                  <select
                    onChange={(event) =>
                      change({
                        language: event.currentTarget.value || undefined,
                      })
                    }
                  >
                    <option value="">{text().anyLanguage}</option>
                    <For each={LIST_LANGUAGES}>
                      {(code) => (
                        <option value={code}>
                          {languageName(code, language())}
                        </option>
                      )}
                    </For>
                  </select>
                </label>
                <label>
                  {text().order}
                  <select
                    onChange={(event) =>
                      change({
                        order: event.currentTarget
                          .value as (typeof ORDERS)[number],
                      })
                    }
                  >
                    <For each={ORDERS}>
                      {(order) => (
                        <option value={order}>{text()[order]}</option>
                      )}
                    </For>
                  </select>
                </label>
              </Filters>

              <Show
                when={!query.isError}
                fallback={
                  <Message>
                    <Symbol size={44}>cloud_off</Symbol>
                    <h2>{text().error}</h2>
                    <Button onPress={() => void query.refetch()}>
                      {text().retry}
                    </Button>
                  </Message>
                }
              >
                <Show
                  when={!query.isLoading}
                  fallback={
                    <Message>
                      <CircularProgress />
                    </Message>
                  }
                >
                  <Show
                    when={servers().length}
                    fallback={
                      <Message>
                        <Symbol size={44}>travel_explore</Symbol>
                        <h2>{text().empty}</h2>
                        <p>{text().emptyHint}</p>
                      </Message>
                    }
                  >
                    <Grid>
                      <For each={servers()}>
                        {(server) => (
                          <ServerCard
                            server={server}
                            texts={text()}
                            language={language()}
                            joined={client().servers.has(server._id)}
                            onJoin={() => join(server)}
                          />
                        )}
                      </For>
                    </Grid>
                    <Show when={query.hasNextPage}>
                      <Message>
                        <Button
                          variant="tonal"
                          isDisabled={query.isFetchingNextPage}
                          onPress={() => void query.fetchNextPage()}
                        >
                          {text().more}
                        </Button>
                      </Message>
                    </Show>
                  </Show>
                </Show>
              </Show>

              <Note>
                <Symbol size={28}>add_business</Symbol>
                <span>
                  <strong>{text().add}</strong>
                  {text().addHint}
                </span>
              </Note>
            </Page>
          </>
        )}
      </Show>
    </Base>
  );
}
