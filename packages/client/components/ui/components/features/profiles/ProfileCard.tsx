import { styled } from "styled-system/jsx";

/**
 * Block of information on a profile
 */
export const ProfileCard = styled("div", {
  base: {
    // for <Ripple />:
    position: "relative",

    minWidth: 0,
    padding: "12px 14px",
    userSelect: "none",
    borderRadius: "var(--borderRadius-lg)",
    color: "var(--md-sys-color-on-surface)",
    background: "var(--md-sys-color-surface-container-high)",

    display: "flex",
    gap: "var(--gap-sm)",
    flexDirection: "column",

    "& > h3": {
      margin: 0,
      fontSize: "0.85rem",
      fontWeight: 700,
      color: "var(--md-sys-color-on-surface-variant)",
    },
  },
  variants: {
    isLink: { true: { cursor: "pointer", overflow: "hidden" } },
    /** Cut long text */
    short: {
      true: {
        maxHeight: "150px",
        overflow: "hidden",
      },
    },
  },
});
