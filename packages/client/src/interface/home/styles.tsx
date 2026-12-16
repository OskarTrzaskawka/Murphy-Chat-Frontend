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

export const Scroller = styled("div", {
  base: {
    flexGrow: 1,
    minHeight: 0,
    borderRadius: "var(--borderRadius-lg)",
    marginBlockEnd: "var(--gap-md)",
    marginInlineEnd: "var(--gap-md)",
    backgroundColor: "var(--md-sys-color-surface-container-lowest)",
    backgroundSize: "cover",
    backgroundPosition: "60% 30%",

    _phone: {
      marginInlineEnd: 0,
      marginBlockEnd: 0,
    },
  },
});

export const Content = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
    maxWidth: "1080px",
    padding: "clamp(16px, 3vw, 32px)",
  },
});

export const Hero = styled("section", {
  base: {
    "& h1": {
      margin: 0,
      fontSize: "clamp(1.7rem, 3vw, 2.4rem)",
      fontWeight: 800,
      letterSpacing: "-0.025em",
      lineHeight: 1.1,
      textWrap: "balance",
    },

    "& p": {
      margin: "6px 0 0",
      color: "var(--md-sys-color-on-surface-variant)",
    },
  },
});

export const Actions = styled("div", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginTop: "18px",

    "& button": {
      gap: "8px",
    },
  },
});

export const Cards = styled("div", {
  base: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
    alignItems: "start",
    gap: "14px",
  },
});

export const Card = styled("section", {
  base: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    minWidth: 0,
    padding: "16px 10px 10px",
    background: "var(--md-sys-color-surface-container-low)",
    border: "1px solid var(--md-sys-color-outline-variant)",
    borderRadius: "var(--borderRadius-li)",

    "& h2": {
      margin: "0 8px 8px",
      fontSize: "1.1rem",
      fontWeight: 800,
    },
  },
});

export const Empty = styled("p", {
  base: {
    margin: "0 8px 8px",
    color: "var(--md-sys-color-on-surface-variant)",
  },
});
