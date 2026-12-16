import { floating } from "@murphy/ui/directives";
import { JSX, createContext, useContext } from "solid-js";
import { styled } from "styled-system/jsx";
import { useBubbleMotion } from "./bubbleMotion";

const Bubble = styled("div", {
  base: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "5px",
    width: "62px",
    height: "50px",
    marginBottom: "24px",
    background: "var(--md-sys-color-secondary-container)",
    borderRadius: "16px 16px 16px 5px",
    transition: "background 240ms ease",
    // rapid clicks on the bubble shouldn't select text around it
    userSelect: "none",

    "& span": {
      width: "6px",
      height: "6px",
      background: "var(--md-sys-color-on-secondary-container)",
      borderRadius: "50%",
      transition: "background 240ms ease",
      // looping motion for each mood is driven from FlowBubble
      animation:
        "authDotIn 420ms cubic-bezier(0.2, 0.9, 0.3, 1.2) calc(80ms + var(--dot) * 120ms) both",
    },

    "& span:nth-child(1)": { "--dot": "0" },
    "& span:nth-child(2)": { "--dot": "1" },
    "& span:nth-child(3)": { "--dot": "2" },

    '&[data-mood="error"]': {
      background: "var(--md-sys-color-error-container)",
    },

    '&[data-mood="error"] span': {
      background: "var(--md-sys-color-on-error-container)",
    },

    "& svg": {
      position: "absolute",
      inset: 0,
      margin: "auto",
      width: "22px",
      height: "22px",
      fill: "none",
      stroke: "var(--md-sys-color-on-primary-container)",
      strokeWidth: 2.6,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      strokeDasharray: 1,
      strokeDashoffset: 1,
      opacity: 0,
      // fade out first, then reset the stroke once it can't be seen
      transition: "opacity 150ms ease, stroke-dashoffset 0s linear 150ms",
    },

    '&[data-mood="success"]': {
      background: "var(--md-sys-color-primary-container)",
    },

    '&[data-mood="success"] svg': {
      opacity: 1,
      strokeDashoffset: 0,
      // draw the check once the dots have gathered in the middle
      transition:
        "opacity 80ms ease 160ms, stroke-dashoffset 340ms cubic-bezier(0.2, 0, 0, 1) 160ms",
    },

    "@media (prefers-reduced-motion: reduce)": {
      "& span": {
        animation: "none",
      },

      '&[data-mood="submitting"] span': {
        opacity: 0.5,
      },

      '&[data-mood="success"] span': {
        opacity: 0,
      },

      "& svg, &[data-mood='success'] svg": {
        transition: "none",
      },
    },
  },
});

/**
 * What the bubble is currently reacting to
 */
export type BubbleMood = "idle" | "typing" | "submitting" | "success" | "error";

/**
 * Distance between neighbouring dot centres (dot size + gap)
 */
export const DOT_SPACING = 11;

/**
 * Radius of the ring the dots spin around while loading
 */
const SPIN_RADIUS = 8;

/**
 * Keyframes that carry a dot one full turn around the bubble's centre, a
 * third of a turn from its neighbours
 */
export function spinKeyframes(index: number): Keyframe[] {
  const steps = 24;
  // offset from the dot's resting place in the row to the bubble's centre
  const toCentre = (1 - index) * DOT_SPACING;

  return Array.from({ length: steps + 1 }, (_, step) => {
    const angle = 2 * Math.PI * (step / steps + (index - 1) / 3) - Math.PI / 2;
    const x = toCentre + SPIN_RADIUS * Math.cos(angle);
    const y = SPIN_RADIUS * Math.sin(angle);
    return { translate: `${x.toFixed(2)}px ${y.toFixed(2)}px`, opacity: 1 };
  });
}

interface BubbleControls {
  /**
   * Show a submission as in flight until the returned function is called
   */
  beginSubmit(): () => void;

  /**
   * Briefly show that something went wrong
   */
  flashError(): void;

  /**
   * Briefly show that something worked
   */
  flashSuccess(): void;
}

const BubbleContext = createContext<BubbleControls>();

export const BubbleProvider = BubbleContext.Provider;

/**
 * Let a flow tell the shared bubble what is happening
 */
export function useFlowBubble() {
  return useContext(BubbleContext);
}

/**
 * Chat bubble shown above every logged-out flow.
 */
export function FlowBubble(props: {
  ref?: HTMLDivElement | ((el: HTMLDivElement) => void);
  mood: BubbleMood;
  /**
   * Changes every time an error is flashed, so repeat errors shake again
   */
  errorCount: number;
  /**
   * Context menu opened by right-clicking the bubble
   */
  contextMenu?: () => JSX.Element;
}) {
  const { element, dots, poke } = useBubbleMotion(props);

  return (
    <Bubble
      ref={(el) => {
        element.bubble = el;
        if (typeof props.ref === "function") props.ref(el);
        // apply the floating directive by hand, as directives can't be put on
        // a styled component; floating reads the accessor inside its effects
        if (props.contextMenu)
          floating(el, () => ({ contextMenu: props.contextMenu }));
      }}
      data-mood={props.mood}
      aria-hidden="true"
      onClick={poke}
    >
      <span ref={(el) => (dots[0] = el)} />
      <span ref={(el) => (dots[1] = el)} />
      <span ref={(el) => (dots[2] = el)} />
      <svg viewBox="0 0 24 24">
        <path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" />
      </svg>
    </Bubble>
  );
}
