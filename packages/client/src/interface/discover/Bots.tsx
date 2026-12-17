import { createSignal, For, onCleanup, Show } from "solid-js";

import { useInfiniteQuery } from "@tanstack/solid-query";

import { useClient } from "@murphy/client";
import {
  type BotCategory,
  type BotListQuery,
  BOT_CATEGORIES,
  listBots,
} from "@murphy/lib/discoverBots";
import { useModals } from "@murphy/modal";
import { Button, CircularProgress, Header } from "@murphy/ui";
import { Symbol } from "@murphy/ui/components/utils/Symbol";

import contours from "../../../public/assets/brand/contours.svg";

import { HeaderIcon } from "../common/CommonHeader";
import { Base } from "../friends/styles";
import { ListCard } from "./ServerCard";
import {
  Categories,
  Filters,
  Grid,
  Hero,
  Message,
  Note,
  Page,
  SearchBox,
} from "./styles";
import { DiscoverTabs } from "./Tabs";
import { languageName, LIST_LANGUAGES, useDiscoverTexts } from "./texts";

const ICONS: Record<BotCategory, string> = {
  Moderation: "shield",
  Music: "music_note",
  Fun: "celebration",
  Games: "sports_esports",
  Utility: "build",
  Social: "groups",
  Other: "interests",
};

/**
 * Public list of bots that anyone can invite
 */
export function DiscoverBots() {
  const client = useClient();
  const { openModal, showError } = useModals();
  const { texts, language } = useDiscoverTexts();

  const [filter, setFilter] = createSignal<BotListQuery>({});
  const change = (part: BotListQuery) =>
    setFilter((now) => ({ ...now, ...part }));

  // wait until people stop typing
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));
  function search(text: string) {
    clearTimeout(timer);
    timer = setTimeout(() => change({ query: text.trim() || undefined }), 300);
  }

  const query = useInfiniteQuery(() => ({
    queryKey: ["discover-bots", filter()],
    queryFn: ({ pageParam }) =>
      listBots(client(), { ...filter(), skip: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => {
      const seen = pages.reduce((sum, page) => sum + page.bots.length, 0);
      return last.bots.length && seen < last.total ? seen : undefined;
    },
    // what was there stays until the new list has arrived
    placeholderData: (before) => before,
    staleTime: 60_000,
  }));

  const bots = () => query.data?.pages.flatMap((page) => page.bots) ?? [];

  async function invite(id: string) {
    try {
      openModal({
        type: "add_bot",
        invite: await client().bots.fetchPublic(id),
      });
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
              {text().botsTitle}
            </Header>
            <Page use:scrollable>
              <Hero style={{ "background-image": `url("${contours}")` }}>
                <DiscoverTabs texts={text()} />
                <h1>{text().botsTitle}</h1>
                <p>{text().botsIntro}</p>
                <SearchBox>
                  <Symbol size={22}>search</Symbol>
                  <input
                    type="search"
                    maxlength={60}
                    aria-label={text().botsSearch}
                    placeholder={text().botsSearch}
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
                <For each={BOT_CATEGORIES}>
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
                    {text().botsFound.replace(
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
                        newest:
                          event.currentTarget.value === "New" || undefined,
                      })
                    }
                  >
                    <option value="Popular">{text().Popular}</option>
                    <option value="New">{text().New}</option>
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
                    when={bots().length}
                    fallback={
                      <Message>
                        <Symbol size={44}>smart_toy</Symbol>
                        <h2>{text().botsEmpty}</h2>
                        <p>{text().emptyHint}</p>
                      </Message>
                    }
                  >
                    <Grid>
                      <For each={bots()}>
                        {(bot) => (
                          <ListCard
                            name={bot.name}
                            description={bot.description}
                            icon={bot.avatar}
                            banner={bot.banner}
                            animated={bot.official}
                            official={
                              bot.official ? text().officialBot : undefined
                            }
                            labels={[
                              ...bot.languages
                                .slice(0, 3)
                                .map((code) => languageName(code, language())),
                              ...bot.tags.slice(0, 3),
                            ]}
                            online={bot.online}
                            count={bot.servers.toLocaleString(language())}
                            countIcon="dns"
                            countLabel={text().usedBy}
                            action={text().invite}
                            onAction={() => invite(bot._id)}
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
                <Symbol size={28}>smart_toy</Symbol>
                <span>
                  <strong>{text().botsAdd}</strong>
                  {text().botsAddHint}{" "}
                  <a href="/developers#list" target="_blank" rel="noopener">
                    {text().guide}
                  </a>
                </span>
              </Note>
            </Page>
          </>
        )}
      </Show>
    </Base>
  );
}
