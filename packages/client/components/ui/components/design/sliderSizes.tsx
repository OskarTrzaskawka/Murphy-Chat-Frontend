export type Orientation = "horizontal" | "vertical";
export type Size = "xs" | "s" | "m" | "l" | "xl";
export type VerticalDirection = "bottom-to-top" | "top-to-bottom";

export const HANDLE_THICKNESS = 4;
export const HANDLE_PRESSED_THICKNESS = 2;
export const TRACK_GAP = 6;
export const INSIDE_CORNER = 2;
export const STOP_SIZE = 4;
export const MAX_STOPS = 50;

export const SIZES: Record<
  Size,
  {
    track: number;
    corner: number;
    handle: number;
    icon: number;
    iconPadding: number;
  }
> = {
  xs: { track: 16, corner: 8, handle: 44, icon: 12, iconPadding: 4 },
  s: { track: 24, corner: 8, handle: 44, icon: 20, iconPadding: 5 },
  m: { track: 40, corner: 12, handle: 52, icon: 24, iconPadding: 6 },
  l: { track: 56, corner: 16, handle: 68, icon: 24, iconPadding: 6 },
  xl: { track: 96, corner: 28, handle: 108, icon: 32, iconPadding: 8 },
};
