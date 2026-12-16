import { Trans } from "@lingui/solid/macro";
import {
  GifboxCategory,
  GifboxCategoryList,
  gifboxPosterUrl,
  gifboxPreviewMedia,
} from "@murphy/common/lib/gifbox";
import { useState } from "@murphy/state";
import { typography } from "@murphy/ui/components/design";
import { releaseVideo } from "@murphy/ui/components/utils/GifEmbed";
import { useQuery } from "@tanstack/solid-query";
import {
  For,
  Match,
  Setter,
  Show,
  Switch,
  createMemo,
  createSignal,
  onCleanup,
} from "solid-js";
import { styled } from "styled-system/jsx";
import { FEATURED_FILTER, useGifboxApi } from "./api";
import { Scroller } from "./styles";
import {
  type ScrollerObserver,
  type TilePreview,
  createScrollerObserver,
  tileInteractive,
  tileMedia,
  useTileVisibility,
} from "./tiles";

type CategoryItem =
  | {
      /**
       * Category entry
       */
      t: 0;
      category: GifboxCategory;
    }
  | {
      /**
       * Trending
       */
      t: 1;
    }
  | {
      /**
       * Favourites
       */
      t: 2;
    };

export function Categories(props: {
  setFilter: Setter<string>;
  setShowFavourites: Setter<boolean>;
}) {
  const gifbox = useGifboxApi();
  const { favourites } = useState();

  const categoryList = useQuery<GifboxCategoryList>(() => ({
    queryKey: ["gifboxCategories"],
    queryFn: () => gifbox.categories(),
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  }));

  const items = createMemo(
    () =>
      [
        ...(favourites.gifs().length > 0 ? [{ t: 2 }] : []),
        { t: 1 },
        ...(categoryList.data?.categories ?? []).map((category) => ({
          t: 0,
          category,
        })),
      ] as CategoryItem[],
  );

  const [scroller, setScroller] = createSignal<HTMLDivElement>();

  return (
    <Scroller ref={setScroller}>
      <Show when={scroller()}>
        {(root) => {
          const observer = createScrollerObserver(root());

          return (
            <CategoryGrid role="list">
              <For each={items()}>
                {(item) => {
                  // favourites show the most recent favourite, categories their top
                  // result and the featured tile the top featured GIF
                  const preview = (): TilePreview | undefined => {
                    if (item.t === 2) {
                      const gif = favourites.mostRecentGif();
                      return (
                        gif && {
                          type: gif.image ? "image" : "video",
                          url: gif.preview,
                        }
                      );
                    }

                    const media =
                      item.t === 0
                        ? item.category.preview
                        : categoryList.data?.featured?.preview;
                    const best = gifboxPreviewMedia(media);
                    return (
                      best && {
                        type: best.type,
                        url: best.media.url,
                        poster: gifboxPosterUrl(media),
                      }
                    );
                  };

                  return (
                    <Category
                      item={item}
                      setFilter={props.setFilter}
                      setShowFavourites={props.setShowFavourites}
                      preview={preview()}
                      observer={observer}
                    />
                  );
                }}
              </For>
            </CategoryGrid>
          );
        }}
      </Show>
    </Scroller>
  );
}

function Category(props: {
  item: CategoryItem;
  setFilter: Setter<string>;
  setShowFavourites: Setter<boolean>;
  preview?: TilePreview;
  observer: ScrollerObserver;
}) {
  // tiles have a fixed aspect ratio, so no need to hold the height
  // eslint-disable-next-line solid/reactivity -- observer never changes
  const tile = useTileVisibility(props.observer);

  return (
    <CategoryBox
      ref={tile.ref}
      trending={props.item.t === 1 && !props.preview}
      role="listitem"
      tabIndex={0}
      onClick={() =>
        props.item.t === 2
          ? props.setShowFavourites(true)
          : props.setFilter(
              props.item.t === 0 ? props.item.category.query : FEATURED_FILTER,
            )
      }
      onMouseDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
      }}
    >
      <Show when={props.preview}>
        {(preview) => (
          <>
            <Switch>
              <Match when={!tile.visible() && preview().poster}>
                <img
                  class={tileMedia}
                  loading="lazy"
                  alt=""
                  src={preview().poster}
                />
              </Match>
              <Match when={!tile.visible()}>{null}</Match>
              <Match when={preview().type === "video"}>
                <video
                  ref={(el) => onCleanup(() => releaseVideo(el))}
                  class={tileMedia}
                  playsinline
                  loop
                  autoplay
                  muted
                  poster={preview().poster}
                  src={preview().url}
                />
              </Match>
              <Match when={preview().type === "image"}>
                <img
                  class={tileMedia}
                  loading="lazy"
                  alt=""
                  src={preview().url}
                />
              </Match>
            </Switch>
            <Scrim />
          </>
        )}
      </Show>
      <Label>
        <Switch fallback={<Trans>Trending GIFs</Trans>}>
          <Match when={props.item.t === 0}>
            {(props.item as CategoryItem & { t: 0 }).category.name}
          </Match>
          <Match when={props.item.t === 2}>
            <Trans>Favourites</Trans>
          </Match>
        </Switch>
      </Label>
    </CategoryBox>
  );
}

const CategoryGrid = styled("div", {
  base: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "var(--gap-sm)",
    paddingBlock: "var(--gap-sm)",
  },
});

const CategoryBox = styled("div", {
  base: {
    ...tileInteractive,

    width: "100%",
    aspectRatio: "16 / 10",

    display: "flex",
    alignItems: "end",
    justifyContent: "start",
    padding: "var(--gap-md)",
  },
  variants: {
    trending: {
      true: {
        background:
          "linear-gradient(135deg, var(--md-sys-color-primary), var(--md-sys-color-tertiary))",
      },
      false: {},
    },
  },
});

/**
 * Darkens the bottom of a tile, so the label stays properly readable
 */
const Scrim = styled("div", {
  base: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    boxShadow: "inset 0 -56px 48px -16px rgba(0, 0, 0, 0.7)",
  },
});

const Label = styled("span", {
  base: {
    ...typography.raw({ class: "title", size: "small" }),
    position: "relative",
    zIndex: 1,
    color: "white",
  },
});
