import { styled } from "styled-system/jsx";

export const PaddedTop = styled("div", {
  base: {
    padding: "12px",
    paddingBottom: "8px",
  },
});

export const SectionLabel = styled("div", {
  base: {
    padding: "4px 12px",
    fontSize: "0.75rem",
    fontWeight: 600,
    letterSpacing: "0.04em",
    color: "var(--md-sys-color-on-surface-variant)",
  },
});

export const ResultList = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    maxHeight: "360px",
    overflowY: "auto",
    paddingBottom: "8px",
    scrollbarWidth: "thin",
  },
});

export const Row = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "var(--gap-md)",
    padding: "6px 12px",
    margin: "1px 8px",
    borderRadius: "var(--borderRadius-md)",
    cursor: "pointer",
    minWidth: 0,
    transition: "background 0.1s ease-in-out",
    "&:hover, &[data-selected='true']": {
      background: "var(--md-sys-color-surface-container-highest)",
    },
  },
});

export const RowText = styled("div", {
  base: {
    flex: 1,
    minWidth: 0,
    display: "flex",
    alignItems: "baseline",
    gap: "8px",
  },
});

export const RowLabel = styled("div", {
  base: {
    flex: "0 1 auto",
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    fontWeight: 500,
  },
});

export const RowUsername = styled("div", {
  base: {
    flex: "0 1 auto",
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    color: "var(--md-sys-color-on-surface-variant)",
    fontSize: "0.8rem",
  },
});

export const RowServer = styled("div", {
  base: {
    flexShrink: 0,
    maxWidth: "120px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    color: "var(--md-sys-color-on-surface-variant)",
    fontSize: "0.8rem",
  },
});

export const RowCategory = styled("div", {
  base: {
    flex: "0 1 auto",
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    color:
      "color-mix(in srgb, var(--md-sys-color-on-surface-variant) 70%, transparent)",
    fontSize: "0.7rem",
    fontWeight: 400,
  },
});

export const EmptyState = styled("div", {
  base: {
    padding: "16px 12px 20px",
    textAlign: "center",
    fontSize: "0.9rem",
    color: "var(--md-sys-color-on-surface-variant)",
  },
});

export const Protip = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "6px",
    padding: "10px 12px 4px",
    fontSize: "0.8rem",
    color: "var(--md-sys-color-on-surface-variant)",
  },
});

export const ProtipLabel = styled("span", {
  base: {
    fontWeight: 700,
    color: "var(--md-sys-color-primary)",
  },
});

export const Kbd = styled("kbd", {
  base: {
    fontFamily: "monospace",
    padding: "1px 6px",
    borderRadius: "var(--borderRadius-sm)",
    background: "var(--md-sys-color-surface-container-highest)",
    color: "var(--md-sys-color-on-surface)",
  },
});
