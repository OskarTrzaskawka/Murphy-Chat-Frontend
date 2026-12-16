import { cva } from "styled-system/css/cva";
import { HANDLE_THICKNESS, STOP_SIZE, TRACK_GAP } from "./sliderSizes";

export const root = cva({
  base: {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    boxSizing: "border-box",
    userSelect: "none",
    touchAction: "none",
    WebkitTapHighlightColor: "transparent",
    cursor: "pointer",

    "--slider-gap": `${TRACK_GAP}px`,
    "--slider-handle-thickness": `${HANDLE_THICKNESS}px`,
    "--slider-clearance": `calc(var(--slider-handle-thickness) / 2 + var(--slider-gap))`,

    "--slider-active-track-color": "var(--md-sys-color-primary)",
    "--slider-inactive-track-color": "var(--md-sys-color-secondary-container)",
    "--slider-handle-color": "var(--md-sys-color-primary)",
    "--slider-stop-active-color": "var(--md-sys-color-on-primary)",
    "--slider-stop-inactive-color":
      "var(--md-sys-color-on-secondary-container)",
    "--slider-stop-end-color": "var(--md-sys-color-primary)",
    "--slider-icon-active-color": "var(--md-sys-color-on-primary)",
    "--slider-icon-inactive-color":
      "var(--md-sys-color-on-secondary-container)",
    "--slider-indicator-container-color": "var(--md-sys-color-inverse-surface)",
    "--slider-indicator-label-color": "var(--md-sys-color-inverse-on-surface)",
  },
  variants: {
    orientation: {
      horizontal: {
        inlineSize: "100%",
        blockSize: "max(48px, var(--slider-handle-size))",
        paddingInline: "calc(var(--slider-handle-thickness) / 2)",
      },
      vertical: {
        inlineSize: "max(48px, var(--slider-handle-size))",
        blockSize: "200px",
        paddingBlock: "calc(var(--slider-handle-thickness) / 2)",
      },
    },
    disabled: {
      true: {
        cursor: "not-allowed",
        "--slider-active-track-color":
          "color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent)",
        "--slider-inactive-track-color":
          "color-mix(in srgb, var(--md-sys-color-on-surface) 12%, transparent)",
        "--slider-handle-color":
          "color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent)",
        "--slider-stop-active-color":
          "color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent)",
        "--slider-stop-inactive-color":
          "color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent)",
        "--slider-stop-end-color":
          "color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent)",
        "--slider-icon-active-color":
          "color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent)",
        "--slider-icon-inactive-color":
          "color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent)",
      },
    },
  },
});

export const trackAreaClass = cva({
  base: {
    position: "relative",
    flexShrink: 0,
  },
  variants: {
    orientation: {
      horizontal: {
        inlineSize: "100%",
        blockSize: "var(--slider-track-height)",
      },
      vertical: {
        inlineSize: "var(--slider-track-height)",
        blockSize: "100%",
      },
    },
  },
});

export const activeTrackClass = cva({
  base: {
    position: "absolute",
    zIndex: 0,
    background: "var(--slider-active-track-color)",
    pointerEvents: "none",
  },
  variants: {
    orientation: {
      horizontal: {
        left: 0,
        top: "50%",
        transform: "translateY(-50%)",
        height: "100%",
        width:
          "max(0px, calc(var(--slider-progress) - var(--slider-clearance)))",
        borderRadius:
          "var(--slider-track-corner) var(--slider-inside-corner) var(--slider-inside-corner) var(--slider-track-corner)",
      },
      vertical: {},
    },
    verticalDirection: {
      "bottom-to-top": {
        left: "50%",
        bottom: 0,
        transform: "translateX(-50%)",
        width: "100%",
        height:
          "max(0px, calc(var(--slider-progress) - var(--slider-clearance)))",
        borderRadius:
          "var(--slider-inside-corner) var(--slider-inside-corner) var(--slider-track-corner) var(--slider-track-corner)",
      },
      "top-to-bottom": {
        left: "50%",
        top: 0,
        transform: "translateX(-50%)",
        width: "100%",
        height:
          "max(0px, calc(var(--slider-progress) - var(--slider-clearance)))",
        borderRadius:
          "var(--slider-track-corner) var(--slider-track-corner) var(--slider-inside-corner) var(--slider-inside-corner)",
      },
    },
  },
});

export const inactiveTrackClass = cva({
  base: {
    position: "absolute",
    zIndex: 0,
    background: "var(--slider-inactive-track-color)",
    pointerEvents: "none",
  },
  variants: {
    orientation: {
      horizontal: {
        left: "calc(var(--slider-progress) + var(--slider-clearance))",
        top: "50%",
        transform: "translateY(-50%)",
        height: "100%",
        width:
          "max(0px, calc(100% - var(--slider-progress) - var(--slider-clearance)))",
        borderRadius:
          "var(--slider-inside-corner) var(--slider-track-corner) var(--slider-track-corner) var(--slider-inside-corner)",
      },
      vertical: {},
    },
    verticalDirection: {
      "bottom-to-top": {
        left: "50%",
        top: 0,
        transform: "translateX(-50%)",
        width: "100%",
        height:
          "max(0px, calc(100% - var(--slider-progress) - var(--slider-clearance)))",
        borderRadius:
          "var(--slider-track-corner) var(--slider-track-corner) var(--slider-inside-corner) var(--slider-inside-corner)",
      },
      "top-to-bottom": {
        left: "50%",
        bottom: 0,
        transform: "translateX(-50%)",
        width: "100%",
        height:
          "max(0px, calc(100% - var(--slider-progress) - var(--slider-clearance)))",
        borderRadius:
          "var(--slider-inside-corner) var(--slider-inside-corner) var(--slider-track-corner) var(--slider-track-corner)",
      },
    },
  },
});

export const stopClass = cva({
  base: {
    position: "absolute",
    zIndex: 1,
    inlineSize: `${STOP_SIZE}px`,
    blockSize: `${STOP_SIZE}px`,
    borderRadius: "var(--borderRadius-full)",
    transform: "translate(-50%, -50%)",
    pointerEvents: "none",
  },
});

export const iconClass = cva({
  base: {
    position: "absolute",
    zIndex: 2,
    width: "var(--slider-icon-size)",
    height: "var(--slider-icon-size)",
    fontSize: "var(--slider-icon-size)",
    color: "var(--slider-icon-color)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    lineHeight: 1,
    pointerEvents: "none",
    transition: "color var(--transitions-fast)",
  },
  variants: {
    orientation: {
      horizontal: {
        left: "var(--slider-icon-padding)",
        top: "50%",
        transform: "translateY(-50%)",
      },
      vertical: { left: "50%", transform: "translateX(-50%)" },
    },
    verticalDirection: {
      "bottom-to-top": { bottom: "var(--slider-icon-padding)" },
      "top-to-bottom": { top: "var(--slider-icon-padding)" },
    },
  },
});

export const handleClass = cva({
  base: {
    position: "absolute",
    zIndex: 3,
    background: "var(--slider-handle-color)",
    borderRadius: "var(--borderRadius-full)",
    pointerEvents: "none",
    transform: "translate(-50%, -50%)",
    outline: "var(--slider-focus-outline)",
    outlineOffset: "2px",
    transition:
      "width 100ms cubic-bezier(0.2, 0, 0, 1), height 100ms cubic-bezier(0.2, 0, 0, 1)",
  },
  variants: {
    orientation: {
      horizontal: {
        left: "var(--slider-progress)",
        top: "50%",
        width: "var(--slider-handle-thickness-current)",
        height: "var(--slider-handle-size)",
      },
      vertical: {
        left: "50%",
        top: "var(--slider-position)",
        width: "var(--slider-handle-size)",
        height: "var(--slider-handle-thickness-current)",
      },
    },
  },
});

export const valueIndicatorClass = cva({
  base: {
    position: "absolute",
    zIndex: 4,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minInlineSize: "48px",
    blockSize: "44px",
    paddingInline: "12px",
    borderRadius: "var(--borderRadius-full)",
    background: "var(--slider-indicator-container-color)",
    color: "var(--slider-indicator-label-color)",
    fontFamily: "inherit",
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    letterSpacing: "0.5px",
    whiteSpace: "nowrap",
    pointerEvents: "none",
    transition: "transform 100ms cubic-bezier(0.2, 0, 0, 1)",
  },
  variants: {
    orientation: {
      horizontal: {
        left: "var(--slider-progress)",
        bottom: "calc(50% + var(--slider-handle-size) / 2 + 12px)",
        transform: "translateX(-50%) scale(var(--slider-indicator-scale))",
        transformOrigin: "center bottom",
      },
      vertical: {
        left: "calc(50% - var(--slider-handle-size) / 2 - 12px)",
        top: "var(--slider-position)",
        transform:
          "translate(-100%, -50%) scale(var(--slider-indicator-scale))",
        transformOrigin: "right center",
      },
    },
  },
});

export const nativeInputClass = cva({
  base: {
    position: "absolute",
    inset: "0 auto auto 0",
    inlineSize: "1px",
    blockSize: "1px",
    margin: 0,
    padding: 0,
    border: "none",
    opacity: 0,
    pointerEvents: "none",
    appearance: "none",
    background: "transparent",
    "&::-webkit-slider-thumb": {
      appearance: "none",
    },
  },
});
