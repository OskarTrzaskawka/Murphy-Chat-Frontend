import { createViewportObserver } from "@solid-primitives/intersection-observer";
import { createSignal, onCleanup, onMount } from "solid-js";
import { css } from "styled-system/css";
import { styled } from "styled-system/jsx";

/**
 * Tallest a tile may be relative to its width, very tall GIFs get cropped so
 * they don't take over a masonry column
 */
export const MAX_TILE_HEIGHT_RATIO = 2;

/**
 * Preview media for a category tile
 */
export type TilePreview = {
  type: "video" | "image";
  url: string;
  poster?: string;
};

/**
 * Shared observer for everything inside one scroller
 */
export type ScrollerObserver = ReturnType<typeof createViewportObserver>;

/**
 * Observe which elements are near the visible part of a scroller
 * @param root Scroll container, must already exist as the root is fixed on creation
 */
export function createScrollerObserver(root: Element): ScrollerObserver {
  // load a bit ahead of time so scrolling doesn't show empty tiles
  return createViewportObserver({ root, rootMargin: "400px 0px" });
}

/**
 * Call a function whenever an element comes near the visible part of a scroller
 * @param observer Scroller observer
 * @param element Element to watch
 * @param listener Called with the latest intersection entry
 */
export function observeElement(
  [add, { remove }]: ScrollerObserver,
  element: Element,
  listener: (entry: IntersectionObserverEntry) => void,
) {
  add(element, (entry) => void listener(entry));
  onCleanup(() => remove(element));
}

/**
 * Whether a tile should currently have its media loaded
 * @param observer Scroller observer
 * @returns ref callback, visibility and the height to hold while unloaded
 */
export function useTileVisibility(observer: ScrollerObserver) {
  const [visible, setVisible] = createSignal(false);
  const [height, setHeight] = createSignal<number>();

  let element: HTMLElement | undefined;
  onMount(() =>
    observeElement(observer, element!, (entry) => {
      const lastHeight = entry.boundingClientRect.height;
      if (lastHeight) setHeight(lastHeight);
      setVisible(entry.isIntersecting);
    }),
  );

  return {
    ref: (el: HTMLElement) => (element = el),
    visible,
    height,
  };
}

/**
 * M3-style interactive media surface w/ state layer
 * See https://m3.material.io/foundations/interaction/states/state-layers
 */
export const tileInteractive = {
  position: "relative",
  boxSizing: "border-box",

  borderRadius: "var(--borderRadius-md)",
  overflow: "hidden",
  cursor: "pointer",

  backgroundColor: "var(--md-sys-color-surface-container-highest)",

  transition: "transform 200ms cubic-bezier(0.2, 0, 0, 1)",

  "&::after": {
    content: '""',
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    backgroundColor: "transparent",
    transition: "background-color 150ms cubic-bezier(0.2, 0, 0, 1)",
  },

  "&:hover::after": {
    backgroundColor:
      "color-mix(in srgb, 8% var(--md-sys-color-on-surface), transparent)",
  },

  "&:focus-visible": {
    outline: "2px solid var(--md-sys-color-primary)",
    outlineOffset: "2px",
  },

  "&:active": {
    transform: "scale(0.97)",
  },

  "&:active::after": {
    backgroundColor:
      "color-mix(in srgb, 12% var(--md-sys-color-on-surface), transparent)",
  },
} as const;

/**
 * Animated preview filling a category tile
 */
export const tileMedia = css({
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  objectFit: "cover",
  pointerEvents: "none",
});

export const GifTile = styled("div", {
  base: {
    ...tileInteractive,

    width: "100%",
    marginBottom: "var(--gap-sm)",
    // lets media size itself against the tile width (cqw) below
    containerType: "inline-size",

    "& video, & img": {
      width: "100%",
      height: "100%",
      // caps GIFs without a known size (favourites), keep in sync with
      // MAX_TILE_HEIGHT_RATIO
      maxHeight: "200cqw",
      objectFit: "cover",
      display: "block",
    },
  },
});
