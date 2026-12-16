import { styled } from "styled-system/jsx";

export const Base = styled("div", {
  base: {
    width: "100%",
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    color: "var(--md-sys-color-on-surface)",
  },
});

export const Panel = styled("main", {
  base: {
    flexGrow: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    padding: "16px clamp(10px, 2vw, 24px) 0",
    marginBlockEnd: "var(--gap-md)",
    marginInlineEnd: "var(--gap-md)",
    borderRadius: "var(--borderRadius-lg)",
    background: "var(--md-sys-color-surface-container-lowest)",

    _phone: { marginInlineEnd: 0, marginBlockEnd: 0 },
  },
});

export const Toolbar = styled("div", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",

    "& > button": { gap: "8px" },
  },
});

export const Tabs = styled("div", {
  base: {
    display: "flex",
    gap: "4px",
    maxWidth: "100%",
    overflowX: "auto",
    scrollbarWidth: "none",

    "& button": {
      flexShrink: 0,
      display: "inline-flex",
      alignItems: "center",
      gap: "7px",
      minHeight: "42px",
      paddingInline: "14px",
      border: "none",
      font: "inherit",
      fontWeight: 650,
      cursor: "pointer",
      borderRadius: "var(--borderRadius-md)",
      background: "transparent",
      color: "var(--md-sys-color-on-surface-variant)",

      _hover: { color: "var(--md-sys-color-on-surface)" },
      _focusVisible: { outline: "2px solid var(--md-sys-color-primary)" },
      "&[aria-selected=true]": {
        color: "var(--md-sys-color-on-primary-container)",
        background: "var(--md-sys-color-primary-container)",
      },
    },
    "& i": {
      minWidth: "20px",
      paddingInline: "6px",
      fontStyle: "normal",
      fontSize: "0.78rem",
      fontWeight: 800,
      lineHeight: "20px",
      textAlign: "center",
      borderRadius: "var(--borderRadius-full)",
      color: "var(--md-sys-color-on-primary)",
      background: "var(--md-sys-color-primary)",
    },
  },
});

export const Search = styled("label", {
  base: {
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    gap: "8px",
    height: "46px",
    marginBlock: "14px 10px",
    paddingInline: "14px",
    borderRadius: "var(--borderRadius-md)",
    color: "var(--md-sys-color-on-surface-variant)",
    background: "var(--md-sys-color-surface-container)",

    "& input": {
      flexGrow: 1,
      minWidth: 0,
      height: "100%",
      border: "none",
      outline: "none",
      font: "inherit",
      color: "var(--md-sys-color-on-surface)",
      background: "transparent",
    },
    _focusWithin: { outline: "2px solid var(--md-sys-color-primary)" },
  },
});

export const Scroller = styled("div", {
  base: { flexGrow: 1, minHeight: 0 },
});

export const Empty = styled("div", {
  base: {
    display: "grid",
    justifyItems: "center",
    gap: "10px",
    padding: "12vh 20px",
    textAlign: "center",
    color: "var(--md-sys-color-on-surface-variant)",

    "& p": { margin: 0, maxWidth: "36ch" },
  },
});
