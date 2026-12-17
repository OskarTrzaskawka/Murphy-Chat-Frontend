import type { JSX } from "solid-js";

import { styled } from "styled-system/jsx";

import { Symbol } from "@murphy/ui";

/** Something that the public list asks for */
export function Need(props: { met: boolean; children: JSX.Element }) {
  return (
    <li data-met={props.met || undefined}>
      <Symbol size={22} fill={props.met}>
        {props.met ? "check_circle" : "radio_button_unchecked"}
      </Symbol>
      <span>{props.children}</span>
    </li>
  );
}

export const Needs = styled("ul", {
  base: {
    display: "grid",
    gap: "10px",
    margin: 0,
    padding: "16px 18px",
    listStyle: "none",
    borderRadius: "var(--borderRadius-lg)",
    background: "var(--md-sys-color-surface-container)",

    "& li": {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      color: "var(--md-sys-color-on-surface-variant)",
    },
    "& li[data-met]": { color: "var(--md-sys-color-on-surface)" },
    "& li[data-met] > span:first-child": { color: "#3ccf8e" },
  },
});
