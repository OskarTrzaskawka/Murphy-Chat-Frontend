import { styled } from "styled-system/jsx";

// The theme isn't loaded on this page, so these are the colours of the brand
export const Page = styled("main", {
  base: {
    height: "100%",
    overflowY: "auto",
    scrollBehavior: "smooth",
    padding: "clamp(18px, 4vw, 48px)",
    color: "#fff1e8",
    backgroundColor: "#0b0709",
    fontFamily: '"Figtree Variable", system-ui, sans-serif',
    lineHeight: 1.6,
    _motionReduce: { scrollBehavior: "auto" },

    "& > *": { maxWidth: "1120px", marginInline: "auto" },
    "& header": {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "16px",
    },
    "& header svg": { width: "140px", height: "auto", fill: "#fff1e8" },
    "& [data-button]": {
      padding: "11px 20px",
      fontWeight: 700,
      color: "#1a0c0a",
      textDecoration: "none",
      borderRadius: "999px",
      background: "#ff6b5e",
      _hover: { background: "#ff8a7a" },
    },
    "& h1": {
      marginTop: "clamp(36px, 7vh, 80px)",
      marginBottom: "14px",
      fontSize: "clamp(2.1rem, 5.4vw, 3.6rem)",
      fontWeight: 800,
      letterSpacing: "-0.035em",
      lineHeight: 1.06,
      textWrap: "balance",
    },
    "& [data-intro]": {
      marginBottom: "44px",
      fontSize: "1.15rem",
      color: "#ffd0c2",
      textWrap: "pretty",
    },
    "& [data-columns]": {
      display: "grid",
      gridTemplateColumns: "220px minmax(0, 1fr)",
      gap: "48px",
      "@media (max-width: 860px)": {
        gridTemplateColumns: "minmax(0, 1fr)",
        gap: "32px",
      },
    },
    "& a:focus-visible, & button:focus-visible, & pre:focus-visible": {
      outline: "3px solid #ffd0c2",
      outlineOffset: "2px",
    },
  },
});

export const Contents = styled("nav", {
  base: {
    position: "sticky",
    top: "0px",
    alignSelf: "start",
    display: "flex",
    flexDirection: "column",
    gap: "2px",

    "& strong": { marginBottom: "6px", fontSize: "0.85rem", color: "#c9b3ad" },
    "& a": {
      padding: "7px 0",
      color: "#e0c4ba",
      textDecoration: "none",
      _hover: { color: "#ff8a7a" },
    },
    "@media (max-width: 860px)": { position: "static" },
  },
});

export const Article = styled("div", {
  base: {
    minWidth: 0,

    "& section": { scrollMarginTop: "20px", marginBottom: "56px" },
    "& h2": {
      margin: "0 0 14px",
      fontSize: "1.65rem",
      fontWeight: 800,
      letterSpacing: "-0.02em",
    },
    "& p, & ul, & ol, & [data-table]": { margin: "0 0 18px" },
    "& p, & li": { maxWidth: "70ch" },
    "& ul, & ol": { paddingInlineStart: "22px" },
    "& ul": { listStyle: "disc" },
    "& ol": { listStyle: "decimal" },
    "& li": { marginBottom: "8px" },
    "& li::marker": { color: "#ff6b5e", fontWeight: 700 },
    "& p a": { color: "#ff8a7a", fontWeight: 600 },
    "& :is(p, li, td) code": {
      padding: "2px 6px",
      fontSize: "0.88em",
      overflowWrap: "anywhere",
      color: "#ffd0c2",
      borderRadius: "6px",
      background: "#2c2025",
    },
    "& [data-table]": { overflowX: "auto" },
    "& table": { width: "100%", borderCollapse: "collapse" },
    "& td": {
      padding: "10px 16px 10px 0",
      verticalAlign: "top",
      borderBottom: "1px solid #3a2b30",
    },
  },
});

export const Sample = styled("figure", {
  base: {
    margin: "0 0 22px",
    overflow: "hidden",
    borderRadius: "18px",
    border: "1px solid #3a2b30",
    background: "#151013",

    "& > div": {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "8px 8px 8px 18px",
      fontSize: "0.9rem",
      fontWeight: 600,
      color: "#c9b3ad",
      borderBottom: "1px solid #3a2b30",
    },
    "& button": {
      minHeight: "36px",
      padding: "0 14px",
      cursor: "pointer",
      font: "inherit",
      color: "#fff1e8",
      borderRadius: "999px",
      background: "#2c2025",
      _hover: { background: "#3a2b30" },
    },
    "& pre": {
      maxHeight: "560px",
      margin: 0,
      padding: "18px",
      overflow: "auto",
      fontSize: "0.86rem",
      lineHeight: 1.55,
      tabSize: 2,
    },
  },
});
