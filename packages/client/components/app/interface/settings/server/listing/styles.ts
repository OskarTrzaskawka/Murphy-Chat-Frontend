import { styled } from "styled-system/jsx";

/** Labels above plain fields, one under another */
export const Fields = styled("div", {
  base: {
    display: "grid",
    gap: "14px",
    maxWidth: "560px",

    "& > label": {
      display: "grid",
      gap: "6px",
      fontSize: "0.92rem",
      color: "var(--md-sys-color-on-surface-variant)",
    },
    "& input, & select": {
      minWidth: 0,
      height: "46px",
      paddingInline: "14px",
      font: "inherit",
      // iPhones zoom into smaller fields
      fontSize: "16px",
      color: "var(--md-sys-color-on-surface)",
      background: "var(--md-sys-color-surface-container)",
      border: "1px solid var(--md-sys-color-outline-variant)",
      borderRadius: "var(--borderRadius-md)",

      _focusVisible: {
        outline: "2px solid var(--md-sys-color-primary)",
        outlineOffset: "1px",
      },
    },
    "& > div": { display: "flex", flexWrap: "wrap", gap: "8px" },
  },
});
