import { Trans } from "@lingui/solid/macro";
import { useClient } from "@murphy/client";
import {
  GifboxPage,
  gifboxPosterUrl,
  gifboxPreviewMedia,
} from "@murphy/common/lib/gifbox";
import { ImageEmbed, VideoEmbed, WebsiteEmbed } from "@murphy/lib";
import { Button, Text } from "@murphy/ui/components/design";
import { Gif } from "@murphy/ui/components/utils/GifEmbed";
import { useInfiniteQuery } from "@tanstack/solid-query";
import {
  For,
  Index,
  Show,
  createMemo,
  createSignal,
  onMount,
  useContext,
} from "solid-js";
import { styled } from "styled-system/jsx";
import { CompositionMediaPickerContext } from "../CompositionMediaPicker";
import {
  type PickerGif,
  FEATURED_FILTER,
  GIFBOX_UPLOAD_URL,
  PAGE_SIZE,
  useGifboxApi,
} from "./api";
import { ExplainerBody } from "./ExplainerBody";
import { Centered, Loader, Scroller } from "./styles";
import {
  GifTile,
  MAX_TILE_HEIGHT_RATIO,
  createScrollerObserver,
  observeElement,
  useTileVisibility,
} from "./tiles";

/**
 * Number of columns in the GIF masonry
 */
const MASONRY_COLUMNS = 2;

/**
 * Space under each tile (4px --gap-sm) as a fraction of a column's width
 * (~190px in the 400px picker), so columns of many short GIFs aren't
 * underestimated
 */
const TILE_GAP_RATIO = 0.02;

export function GifSearch(props: { query: string }) {
  const gifbox = useGifboxApi();

  const search = useInfiniteQuery(() => ({
    queryKey: ["gifboxGifs", props.query],
    queryFn: ({ pageParam }: { pageParam?: string }): Promise<GifboxPage> =>
      props.query === FEATURED_FILTER
        ? gifbox.featured(pageParam, PAGE_SIZE)
        : gifbox.search(props.query, pageParam, PAGE_SIZE),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage: GifboxPage) =>
      lastPage.nextCursor ?? undefined,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  }));

  const built = createMemo(() => {
    void props.query; // start over for every new search
    return new Map<string, PickerGif>();
  });

  const gifs = createMemo(() => {
    const cache = built();

    return (
      search.data?.pages
        .flatMap((page) => page.results)
        .flatMap((gif): PickerGif[] => {
          const cached = cache.get(gif.id);
          if (cached) return [cached];

          const preview = gifboxPreviewMedia(gif.media);
          if (!preview) return [];

          const entry: PickerGif = {
            url: gif.url,
            id: gif.id,
            title: gif.title,
            poster: gifboxPosterUrl(gif.media),
            preview: {
              type: preview.type,
              url: preview.media.url,
              width: preview.media.width,
              height: preview.media.height,
            },
          };

          cache.set(gif.id, entry);
          return [entry];
        }) ?? []
    );
  });

  return (
    <Show
      when={gifs().length}
      fallback={
        <Centered
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
          }}
        >
          <Text class="title" size="small">
            <Trans>No GIFs found</Trans>
          </Text>
          <ExplainerBody>
            <Trans>
              Can't find the perfect GIF? Head to Gifbox and upload your own for
              everyone to use.
            </Trans>
          </ExplainerBody>
          <ButtonSpacing>
            <Button
              variant="filled"
              onPress={() =>
                window.open(GIFBOX_UPLOAD_URL, "_blank", "noopener,noreferrer")
              }
            >
              <Trans>Upload to Gifbox</Trans>
            </Button>
          </ButtonSpacing>
        </Centered>
      }
    >
      <GifLayout
        data={gifs()}
        onEndReached={() => {
          if (search.hasNextPage && !search.isFetchingNextPage) {
            search.fetchNextPage();
          }
        }}
        loadingMore={search.isFetchingNextPage}
      />
    </Show>
  );
}

export function GifLayout(props: {
  data: PickerGif[];
  showingFavourites?: boolean;
  /**
   * Called when the end of the list scrolls into view
   */
  onEndReached?: () => void;
  loadingMore?: boolean;
}) {
  const { onMessage } = useContext(CompositionMediaPickerContext);
  const client = useClient();
  const gifbox = useGifboxApi();

  /**
   * Send a GIF and report the share to Gifbox for popularity ranking
   */
  function sendGif(gif: PickerGif) {
    onMessage(gif.url);
    if (gif.id) gifbox.share(gif.id).catch(() => {});
  }

  const [scroller, setScroller] = createSignal<HTMLDivElement>();

  const columns = createMemo(() => {
    const columns: PickerGif[][] = Array.from(
      { length: MASONRY_COLUMNS },
      () => [],
    );

    // heights relative to column width, unknown sizes are assumed square
    const heights: number[] = new Array(MASONRY_COLUMNS).fill(0);

    for (const gif of props.data) {
      const ratio =
        gif.preview.width && gif.preview.height
          ? gif.preview.height / gif.preview.width
          : 1;

      const shortest = heights.indexOf(Math.min(...heights));
      columns[shortest].push(gif);
      heights[shortest] +=
        Math.min(ratio, MAX_TILE_HEIGHT_RATIO) + TILE_GAP_RATIO;
    }

    return columns;
  });

  return (
    <Scroller ref={setScroller}>
      <Show when={scroller()}>
        {(root) => {
          const observer = createScrollerObserver(root());

          return (
            <>
              <Masonry role="list">
                <Index each={columns()}>
                  {(column) => (
                    <MasonryColumn>
                      <For each={column()}>
                        {(gif) => {
                          const tile = useTileVisibility(observer);
                          const hasSize = !!(
                            gif.preview.width && gif.preview.height
                          );

                          const embed = new WebsiteEmbed(client(), {
                            original_url: gif.url,
                            ...(gif.preview.type === "image"
                              ? {
                                  image: new ImageEmbed(client(), {
                                    url: gif.preview.url,
                                    width: gif.preview.width,
                                    height: gif.preview.height,
                                    size: "Preview",
                                  }),
                                }
                              : {
                                  video: new VideoEmbed(client(), {
                                    url: gif.preview.url,
                                    width: gif.preview.width,
                                    height: gif.preview.height,
                                  }),
                                }),
                          });

                          return (
                            <GifTile
                              ref={tile.ref}
                              role="listitem"
                              tabIndex={0}
                              title={gif.title}
                              style={
                                hasSize
                                  ? {
                                      "aspect-ratio": `${gif.preview.width} / ${Math.min(
                                        gif.preview.height,
                                        gif.preview.width *
                                          MAX_TILE_HEIGHT_RATIO,
                                      )}`,
                                    }
                                  : {
                                      // only while unloaded, loaded GIFs size themselves
                                      "min-height": tile.visible()
                                        ? undefined
                                        : `${tile.height() ?? 120}px`,
                                    }
                              }
                              onClick={() => sendGif(gif)}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                e.stopImmediatePropagation();
                              }}
                            >
                              <Show
                                when={tile.visible()}
                                fallback={
                                  <Show when={gif.poster}>
                                    <img
                                      loading="lazy"
                                      alt=""
                                      src={gif.poster}
                                    />
                                  </Show>
                                }
                              >
                                <Gif gif={embed} picker poster={gif.poster} />
                              </Show>
                            </GifTile>
                          );
                        }}
                      </For>
                    </MasonryColumn>
                  )}
                </Index>
              </Masonry>
              <Show when={props.onEndReached}>
                <div
                  ref={(el) =>
                    onMount(() =>
                      observeElement(observer, el, (entry) => {
                        if (entry.isIntersecting) props.onEndReached?.();
                      }),
                    )
                  }
                />
              </Show>
            </>
          );
        }}
      </Show>
      <Show when={props.loadingMore}>
        <Loader />
      </Show>
      <EndOfResults
        onMouseDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
        }}
      >
        <Show
          when={!props.showingFavourites}
          fallback={
            <ExplainerBody>
              <Trans>Click the star on GIFs to stash them here.</Trans>
            </ExplainerBody>
          }
        >
          <ExplainerBody>
            <Trans>Got a better GIF? Share it with everyone on Gifbox.</Trans>
          </ExplainerBody>
          <ButtonSpacing>
            <Button
              variant="text"
              onPress={() =>
                window.open(GIFBOX_UPLOAD_URL, "_blank", "noopener,noreferrer")
              }
            >
              <Trans>Upload to Gifbox</Trans>
            </Button>
          </ButtonSpacing>
        </Show>
      </EndOfResults>
    </Scroller>
  );
}

const ButtonSpacing = styled("div", {
  base: {
    marginTop: "var(--gap-s)",
  },
});

const EndOfResults = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "var(--gap-sm)",
    paddingBlock: "var(--gap-l)",
    textAlign: "center",
  },
});

/**
 * Masonry of GIF columns — keeps each GIF's natural aspect ratio
 */
const Masonry = styled("div", {
  base: {
    display: "flex",
    alignItems: "start",
    gap: "var(--gap-sm)",
    paddingBlock: "var(--gap-sm)",
  },
});

const MasonryColumn = styled("div", {
  base: {
    flex: 1,
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
  },
});
