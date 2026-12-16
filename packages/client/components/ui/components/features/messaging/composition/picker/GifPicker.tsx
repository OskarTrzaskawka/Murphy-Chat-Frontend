import { Trans, useLingui } from "@lingui/solid/macro";
import { debounce, useDevice } from "@murphy/common";
import { gifboxIdFromUrl } from "@murphy/common/lib/gifbox";
import { useState } from "@murphy/state";
import { IconButton, Text, TextField } from "@murphy/ui/components/design";
import { Symbol } from "@murphy/ui/components/utils/Symbol";
import { useQueryClient } from "@tanstack/solid-query";
import {
  Match,
  Show,
  Suspense,
  Switch,
  createEffect,
  createSignal,
  onCleanup,
} from "solid-js";
import { styled } from "styled-system/jsx";
import { Categories } from "./gifPicker/Categories";
import { GifLayout, GifSearch } from "./gifPicker/GifSearch";
import { type PickerGif } from "./gifPicker/api";
import { Loader } from "./gifPicker/styles";

export function GifPicker() {
  const { isMobile } = useDevice();
  const { favourites } = useState();
  const { t } = useLingui();
  const [filter, setFilter] = createSignal("");
  const [debouncedFilter, setDebouncedFilter] = createSignal("");
  const [showFavourites, setShowFavourites] = createSignal(false);
  const queryClient = useQueryClient();

  const clearFilter = () => {
    setFilter("");
    setDebouncedFilter("");
    setShowFavourites(false);
  };
  const delayedSetFilter = debounce(setDebouncedFilter, 250);
  createEffect(() => {
    delayedSetFilter(filter());
  });

  const debouncedFilterLowercase = () => debouncedFilter().toLowerCase();

  // Clear the search queries on unmount
  onCleanup(() => {
    queryClient.removeQueries({ queryKey: ["gifboxGifs"] });
  });

  return (
    <Stack>
      <SearchArea>
        <Show when={filter() || showFavourites()}>
          <span
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              e.stopImmediatePropagation();
            }}
          >
            <IconButton
              variant="standard"
              aria-label={t`Back to categories`}
              onPress={clearFilter}
            >
              <Symbol>arrow_back</Symbol>
            </IconButton>
          </span>
        </Show>
        <Show
          when={!showFavourites()}
          fallback={
            <Text class="title" size="medium">
              <Trans>Favourites</Trans>
            </Text>
          }
        >
          <TextField
            autoFocus={!isMobile}
            variant="outlined"
            placeholder={t`Search for GIFs...`}
            value={filter()}
            onInput={(e) => setFilter(e.currentTarget.value)}
          />
        </Show>
      </SearchArea>
      <Suspense fallback={<Loader />}>
        <Switch
          fallback={
            <Categories
              setFilter={setFilter}
              setShowFavourites={setShowFavourites}
            />
          }
        >
          <Match when={debouncedFilterLowercase()}>
            <GifSearch query={debouncedFilterLowercase()} />
          </Match>
          <Match when={showFavourites()}>
            <GifLayout
              data={favourites.gifs().map((gif): PickerGif => ({
                url: gif.url,
                id: gifboxIdFromUrl(gif.url),
                preview: {
                  type: gif.image ? "image" : "video",
                  url: gif.preview,
                  width: 0,
                  height: 0,
                },
              }))}
              showingFavourites={showFavourites()}
            />
          </Match>
        </Switch>
      </Suspense>
    </Stack>
  );
}

const Stack = styled("div", {
  base: {
    minHeight: 0,
    flexGrow: 1,
    display: "flex",
    flexDirection: "column",
    gap: "var(--gap-md)",
  },
});

const SearchArea = styled("div", {
  base: {
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    gap: "var(--gap-sm)",
    paddingInline: "var(--gap-md)",
    // Size of text field, put here to make favourites title take same height
    minHeight: "54px",

    "& > *:last-child": {
      flexGrow: 1,
    },
  },
});
