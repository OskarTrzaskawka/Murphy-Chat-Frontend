import { JSX, Show } from "solid-js";

import { styled } from "styled-system/jsx";

import { CategoryButton } from "@murphy/ui";

/**
 * Titled block of rows on a settings page
 */
export function Section(props: {
  title?: JSX.Element;
  description?: JSX.Element;
  /** Show the children as they are instead of joining them into a list */
  plain?: boolean;
  children: JSX.Element;
}) {
  return (
    <Base>
      <Show when={props.title}>
        <h2>{props.title}</h2>
      </Show>
      <Show when={props.description}>
        <p>{props.description}</p>
      </Show>
      <Show
        when={props.plain}
        fallback={<CategoryButton.Group>{props.children}</CategoryButton.Group>}
      >
        {props.children}
      </Show>
    </Base>
  );
}

const Base = styled("section", {
  base: {
    marginBlockEnd: "18px",

    "& > h2": {
      margin: "0 4px 8px",
      fontSize: "1.1rem",
      fontWeight: 800,
    },

    "& > p": {
      margin: "-4px 4px 10px",
      maxWidth: "62ch",
      fontSize: "0.9rem",
      color: "var(--md-sys-color-on-surface-variant)",
    },
  },
});
