import { JSX, Show } from "solid-js";
import { styled } from "styled-system/jsx";
export {
  type BubbleMood,
  BubbleProvider,
  FlowBubble,
  useFlowBubble,
} from "./FlowBubble";

/**
 * Container and shared styling for authentication page flows.
 */
export const FlowBase = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    maxWidth: "440px",
    gap: "var(--gap-lg)",

    "& form, & form mdui-text-field": {
      width: "100%",
    },

    "& form > div": {
      gap: "18px",
    },

    '& form button[type="submit"]': {
      width: "100%",
      height: "54px",
      marginTop: "6px",
      borderRadius: "999px",
      fontSize: "0.95rem",
      fontWeight: 700,
    },

    "& .auth-help-links": {
      width: "100%",
      marginBlock: "-4px 2px",
    },

    "& .auth-help-links a, & .auth-help-links button": {
      width: "100%",
    },

    "& > a, & form a": {
      color: "var(--md-sys-color-primary)",
      textDecoration: "none",
    },

    "& > a > button": {
      width: "100%",
    },
  },
});

const Heading = styled("div", {
  base: {
    marginBottom: "8px",

    "& h1": {
      margin: 0,
      color: "var(--md-sys-color-on-surface)",
      fontSize: "clamp(2rem, 3vw, 2.7rem)",
      fontWeight: 720,
      letterSpacing: "-0.045em",
      lineHeight: 1.08,
    },

    "& p": {
      maxWidth: "390px",
      margin: "12px 0 0",
      color: "var(--md-sys-color-on-surface-variant)",
      fontSize: "1rem",
      lineHeight: 1.55,
    },

    "@media (max-width: 460px)": {
      "& h1": {
        fontSize: "2rem",
      },
    },
  },
});

/**
 * Common heading for all logged-out flows.
 */
export function FlowTitle(props: {
  children: JSX.Element;
  subtitle?: JSX.Element;
}) {
  return (
    <Heading>
      <h1>{props.children}</h1>
      <Show when={props.subtitle}>
        <p>{props.subtitle}</p>
      </Show>
    </Heading>
  );
}
