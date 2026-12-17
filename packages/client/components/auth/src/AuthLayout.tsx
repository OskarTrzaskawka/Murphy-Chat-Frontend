import { css } from "styled-system/css";
import { styled } from "styled-system/jsx";

export const root = css({
  width: "100%",
  height: "100%",
  minHeight: 0,
  display: "flex",
  flexDirection: "column",
  color: "var(--md-sys-color-on-surface)",
  background: "var(--md-sys-color-surface)",
});

export const Page = styled("main", {
  base: {
    boxSizing: "border-box",
    display: "grid",
    gridTemplateColumns: "minmax(420px, 0.92fr) minmax(500px, 1.08fr)",
    gap: "clamp(18px, 3vw, 48px)",
    width: "100%",
    // what the title bar of the desktop app leaves over
    flex: "1 0 auto",
    height: 0,
    minHeight: "620px",
    padding: "clamp(18px, 2.5vw, 36px)",

    "@media (max-width: 980px)": {
      gridTemplateColumns: "minmax(320px, 0.78fr) minmax(440px, 1.22fr)",
      gap: "18px",
      padding: "18px",
    },

    "@media (max-width: 900px)": {
      display: "block",
      height: "auto",
      minHeight: 0,
      padding: 0,
    },
  },
});

export const Hero = styled("section", {
  base: {
    position: "relative",
    isolation: "isolate",
    display: "flex",
    flexDirection: "column",
    minHeight: 0,
    overflow: "hidden",
    padding: "clamp(32px, 4vw, 62px)",
    color: "#fff1e8",
    background: "#0b0709",
    border: "1px solid var(--md-sys-color-outline-variant)",
    borderRadius: "clamp(28px, 3vw, 48px)",

    "@media (max-width: 980px)": {
      padding: "38px",
    },

    "@media (max-width: 900px)": {
      display: "none",
    },
  },
});

export const Brand = styled("div", {
  base: {
    position: "relative",
    zIndex: 1,
    width: "132px",
    height: "auto",

    display: "flex",
    gap: "14px",

    "& svg": {
      width: "100%",
      height: "auto",
      fill: "currentColor",
    },
  },
  variants: {
    header: {
      true: {
        width: "auto",

        "& svg": {
          display: "none",

          "@media (max-width: 900px)": {
            display: "block",
            width: "104px",
            color: "var(--md-sys-color-on-surface)",
          },

          "@media (max-width: 460px)": {
            width: "92px",
          },
        },
      },
    },
  },
});

export const Content = styled("section", {
  base: {
    display: "grid",
    gridTemplateRows: "auto minmax(0, 1fr)",
    gridAutoRows: "auto",
    minWidth: 0,
    minHeight: 0,
    padding: "8px clamp(12px, 2.5vw, 42px) 4px",

    "@media (max-width: 980px)": {
      paddingInline: "20px",
    },

    "@media (max-width: 900px)": {
      minHeight: "calc(100vh - 32px)",
      padding: "20px clamp(20px, 6vw, 44px) 14px",
    },

    "@media (max-width: 460px)": {
      paddingInline: "20px",
    },
  },
});

export const Topbar = styled("header", {
  base: {
    display: "flex",
    alignItems: "center",
    minHeight: "48px",
    justifyContent: "space-between",
  },
});

export const AccountSwitch = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    fontSize: "0.875rem",
    whiteSpace: "nowrap",

    "& > span": {
      color: "var(--md-sys-color-on-surface-variant)",
      marginRight: "12px",
    },

    "& a": {
      display: "flex",
      alignItems: "center",
      padding: "0 16px",
      height: "40px",
      color: "var(--md-sys-color-primary)",
      border: "1px solid var(--md-sys-color-outline-variant)",
      borderRadius: "999px",
      fontWeight: 650,
      textDecoration: "none",
      transition: "background 150ms ease, border-color 150ms ease",
    },

    "& a:hover": {
      background: "var(--md-sys-color-surface-container)",
      borderColor: "var(--md-sys-color-primary)",
    },

    "& button": {
      marginLeft: "14px",
    },

    "@media (max-width: 900px)": {
      "& > span": { display: "none" },
      "& a": { padding: "0 12px" },
    },

    "@media (max-width: 460px)": {
      "& button": { marginLeft: "8px" },
    },
  },
});

export const flowWrap = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: 0,
  overflowY: "auto",
  padding: "32px 0",

  "@media (max-width: 900px)": {
    padding: "42px 0",
  },
});

export const FlowStack = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    width: "100%",
    maxWidth: "440px",
    margin: "auto 0",
  },
});

/** Link to the page with the apps */
export const GetApp = styled("a", {
  base: {
    display: "inline-flex",
    alignItems: "center",
    justifySelf: "center",
    alignSelf: "center",
    gap: "8px",
    minHeight: "40px",
    marginBlock: "10px",
    paddingInline: "18px",
    fontSize: "0.9rem",
    fontWeight: 600,
    textDecoration: "none",
    borderRadius: "var(--borderRadius-full)",
    border: "1px solid var(--md-sys-color-outline-variant)",
    color: "var(--md-sys-color-on-surface)",

    _hover: {
      color: "var(--md-sys-color-primary)",
      borderColor: "var(--md-sys-color-primary)",
    },
  },
});

export const Footer = styled("footer", {
  base: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: "42px",
    color: "var(--md-sys-color-on-surface-variant)",
    fontSize: "0.78rem",

    "& nav": {
      display: "flex",
      alignItems: "center",
      gap: "18px",
    },

    "& a": {
      color: "inherit",
      textDecoration: "none",
    },

    "& a:hover": {
      color: "var(--md-sys-color-primary)",
    },

    "@media (max-width: 460px)": {
      flexDirection: "column",
      gap: "14px",
      paddingTop: "12px",
    },
  },
});
