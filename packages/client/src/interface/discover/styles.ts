import { styled } from "styled-system/jsx";

export const Page = styled("main", {
  base: {
    flexGrow: 1,
    minHeight: 0,
    overflowY: "auto",
    paddingInline: "2px 14px",

    _phone: { paddingInline: "12px" },
  },
});

export const Hero = styled("div", {
  base: {
    padding: "clamp(22px, 4vw, 44px) clamp(16px, 4vw, 40px)",
    color: "#fff1e8",
    backgroundColor: "#0b0709",
    backgroundSize: "cover",
    backgroundPosition: "70% 40%",
    border: "1px solid var(--md-sys-color-outline-variant)",
    borderRadius: "var(--borderRadius-xl)",

    "& h1": {
      margin: 0,
      fontSize: "clamp(1.8rem, 4vw, 2.8rem)",
      fontWeight: 800,
      letterSpacing: "-0.03em",
      lineHeight: 1.08,
      textWrap: "balance",
    },
    "& p": { margin: "8px 0 20px", color: "#ffd0c2" },
  },
});

export const SearchBox = styled("label", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    maxWidth: "560px",
    height: "50px",
    paddingInline: "16px",
    color: "#2a1712",
    background: "#fff6f0",
    borderRadius: "var(--borderRadius-full)",

    "&:focus-within": { outline: "3px solid var(--md-sys-color-primary)" },
    "& input": {
      flexGrow: 1,
      minWidth: 0,
      height: "100%",
      font: "inherit",
      // iPhones zoom into smaller fields
      fontSize: "16px",
      color: "inherit",
      border: "none",
      outline: "none",
      background: "transparent",

      _placeholder: { color: "#7a5a50" },
    },
  },
});

export const Categories = styled("div", {
  base: {
    display: "flex",
    flexShrink: 0,
    gap: "8px",
    margin: "16px 0 4px",
    overflowX: "auto",
    scrollbarWidth: "none",

    md: { flexWrap: "wrap" },

    "& button": {
      flexShrink: 0,
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      minHeight: "42px",
      paddingInline: "14px 16px",
      font: "inherit",
      fontWeight: 650,
      cursor: "pointer",
      border: "none",
      borderRadius: "var(--borderRadius-full)",
      color: "var(--md-sys-color-on-surface-variant)",
      background: "var(--md-sys-color-surface-container)",

      _hover: { color: "var(--md-sys-color-on-surface)" },
      _focusVisible: { outline: "2px solid var(--md-sys-color-primary)" },
      "&[aria-pressed=true]": {
        color: "var(--md-sys-color-on-primary)",
        background: "var(--md-sys-color-primary)",
      },
    },
  },
});

export const Filters = styled("div", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "8px 18px",
    margin: "10px 2px 14px",
    fontSize: "0.92rem",
    color: "var(--md-sys-color-on-surface-variant)",

    "& > span": { flexGrow: 1 },
    "& label": { display: "inline-flex", alignItems: "center", gap: "8px" },
    "& select": {
      minHeight: "40px",
      paddingInline: "10px",
      font: "inherit",
      cursor: "pointer",
      color: "var(--md-sys-color-on-surface)",
      background: "var(--md-sys-color-surface-container)",
      border: "1px solid var(--md-sys-color-outline-variant)",
      borderRadius: "var(--borderRadius-md)",
    },
  },
});

export const Grid = styled("div", {
  base: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))",
    gap: "14px",
  },
});

export const Message = styled("div", {
  base: {
    display: "grid",
    justifyItems: "center",
    gap: "8px",
    padding: "34px 16px",
    textAlign: "center",
    color: "var(--md-sys-color-on-surface-variant)",

    "& h2": {
      margin: 0,
      fontSize: "1.15rem",
      fontWeight: 700,
      color: "var(--md-sys-color-on-surface)",
    },
    "& p": { margin: 0 },
  },
});

export const Note = styled("aside", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    margin: "18px 0",
    padding: "16px 20px",
    borderRadius: "var(--borderRadius-xl)",
    color: "var(--md-sys-color-on-surface-variant)",
    background: "var(--md-sys-color-surface-container-low)",

    "& strong": {
      display: "block",
      color: "var(--md-sys-color-on-surface)",
    },
  },
});
