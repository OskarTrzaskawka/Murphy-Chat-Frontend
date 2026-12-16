import { JSX, createEffect, on, onMount } from "solid-js";
import { type BubbleMood, DOT_SPACING, spinKeyframes } from "./FlowBubble";

/**
 * Moods in which the bubble reacts to being clicked
 */
const POKEABLE: BubbleMood[] = ["idle", "typing"];

/**
 * A click within this long of the last reaction finishing counts towards the
 * bubble's annoyance; a longer pause starts over
 */
const POKE_STREAK_MS = 2000;

const POKE_SCATTER_AT = 4;

/**
 * Click in a streak at which the dots get dizzy, then give up and scatter
 */
const POKE_DIZZY_AT = 3;

/**
 * How far dots may stray from the bubble's centre while scattered, keeping
 * them inside its edges
 */
const SCATTER_BOUNDS = { x: 24, y: 17 };

/**
 * Looping motion for each mood, applied to every dot with a stagger
 */
const DOT_MOTION: Record<
  BubbleMood,
  {
    keyframes: Keyframe[] | ((index: number) => Keyframe[]);
    duration: number;
    stagger: number;
    iterations?: number;
    easing?: string;
  }
> = {
  // slow, gentle float
  idle: {
    keyframes: [
      { translate: "0 0", opacity: 1 },
      { translate: "0 -3px", opacity: 1 },
      { translate: "0 0", opacity: 1 },
    ],
    duration: 1600,
    stagger: 240,
    // then rests, a page that only waits should not keep the processor busy
    iterations: 3,
  },
  // dots stay put and pulse in sequence, like a typing indicator
  typing: {
    keyframes: [
      { translate: "0 0", opacity: 0.3 },
      { translate: "0 0", opacity: 1, offset: 0.4 },
      { translate: "0 0", opacity: 0.3 },
    ],
    duration: 1200,
    stagger: 200,
  },
  // dots gather into a ring and spin while waiting on the server
  submitting: {
    keyframes: spinKeyframes,
    duration: 900,
    stagger: 0,
    easing: "linear",
  },
  // dots gather in the middle and fade so the check can draw in their place
  success: {
    keyframes: (index) => [
      { translate: `${(1 - index) * DOT_SPACING}px 0`, opacity: 0 },
    ],
    duration: 1,
    stagger: 0,
    iterations: 1,
  },
  // dots settle while the bubble shakes
  error: {
    keyframes: [{ translate: "0 0", opacity: 1 }],
    duration: 1,
    stagger: 0,
    iterations: 1,
  },
};

/**
 * Delay before the idle float starts, so it follows the entry animation
 */
const ENTRY_MS = 500;

/**
 * How long a dot takes to ease from its current position into a new mood
 */
const MOOD_BRIDGE_MS = 220;

/**
 * Animations of the speech bubble and its reactions to clicks
 */
export function useBubbleMotion(props: {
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
  const element: { bubble?: HTMLDivElement } = {};
  const dots: HTMLSpanElement[] = [];
  const reduceMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // click reactions, layered on top of whatever the dots are doing
  let pokes = 0;
  // when the current reaction finishes; clicks until then are ignored
  let reactingUntil = 0;
  let reactions: Animation[] = [];

  function stopReactions() {
    reactions.forEach((animation) => animation.cancel());
    reactions = [];
  }

  /**
   * Play an animation on top of the current mood, cancelled on mood change
   */
  function react(
    element: Element,
    keyframes: Keyframe[],
    options: KeyframeAnimationOptions,
  ) {
    reactions.push(
      element.animate(keyframes, { composite: "add", ...options }),
    );
  }

  /**
   * React to a click, more dramatically the more it gets clicked
   */
  function poke(event: MouseEvent) {
    if (event.button !== 0 || reduceMotion()) return;
    if (!POKEABLE.includes(props.mood)) return;

    const now = performance.now();
    if (now < reactingUntil) return;

    pokes = now - reactingUntil < POKE_STREAK_MS ? pokes + 1 : 1;
    stopReactions();

    if (pokes >= POKE_SCATTER_AT) {
      pokes = 0;
      scatter();
    } else if (pokes >= POKE_DIZZY_AT) {
      dizzy();
    } else {
      hop(pokes);
    }

    const longest = Math.max(
      ...reactions.map((animation) =>
        Number(animation.effect?.getComputedTiming().endTime ?? 0),
      ),
    );
    reactingUntil = now + longest;
  }

  /**
   * Dots jump with fright and the bubble flinches, higher on a second poke
   */
  function hop(level: number) {
    const height = 6 + level * 2;

    dots.forEach((dot, index) =>
      react(
        dot,
        [
          { translate: "0 0" },
          { translate: `0 -${height}px`, offset: 0.35 },
          { translate: "0 1px", offset: 0.75 },
          { translate: "0 0" },
        ],
        { duration: 380, delay: index * 25, easing: "ease-out" },
      ),
    );

    react(
      element.bubble!,
      [
        { rotate: "0deg" },
        { rotate: "-4deg", offset: 0.3 },
        { rotate: "0deg" },
      ],
      { duration: 320, easing: "ease-out" },
    );
  }

  /**
   * Each dot spins in a small circle around its own spot, like dizzy eyes,
   * while the bubble wobbles
   */
  function dizzy() {
    const radius = 3;
    const steps = 16;

    dots.forEach((dot, index) =>
      react(
        dot,
        // a circle that passes through the dot's own position
        Array.from({ length: steps + 1 }, (_, step) => {
          const angle = (2 * Math.PI * step) / steps;
          const x = radius * Math.sin(angle);
          const y = radius * (Math.cos(angle) - 1);
          return { translate: `${x.toFixed(2)}px ${y.toFixed(2)}px` };
        }),
        {
          duration: 420,
          iterations: 2,
          delay: index * 40,
          easing: "linear",
        },
      ),
    );

    react(
      element.bubble!,
      [
        { rotate: "0deg" },
        { rotate: "6deg" },
        { rotate: "-5deg" },
        { rotate: "3deg" },
        { rotate: "0deg" },
      ],
      { duration: 700, easing: "ease-in-out" },
    );
  }

  /**
   * Dots bounce around the inside of the bubble, then gather back into their
   * row
   */
  function scatter() {
    const duration = 1400;
    const bounces = 4;
    const random = (limit: number) => (Math.random() * 2 - 1) * limit;

    dots.forEach((dot, index) => {
      // offset from the dot's resting place in the row to the bubble's centre
      const toCentre = (1 - index) * DOT_SPACING;
      const stops = Array.from({ length: bounces }, (_, bounce) => ({
        translate: `${(toCentre + random(SCATTER_BOUNDS.x)).toFixed(1)}px ${random(SCATTER_BOUNDS.y).toFixed(1)}px`,
        offset: ((bounce + 1) / (bounces + 2)) * 0.9,
        easing: "cubic-bezier(0.3, 0.7, 0.4, 1)",
      }));

      react(
        dot,
        [
          { translate: "0 0", easing: "cubic-bezier(0.3, 0.7, 0.4, 1)" },
          ...stops,
          // settle back with a little overshoot
          { translate: "0 2px", offset: 0.9, easing: "ease-out" },
          { translate: "0 0" },
        ],
        { duration, delay: index * 30 },
      );
    });

    // the bubble shakes itself off once the dots are back
    react(
      element.bubble!,
      [
        { rotate: "0deg", offset: 0 },
        { rotate: "0deg", offset: 0.82 },
        { rotate: "-3deg", offset: 0.88 },
        { rotate: "3deg", offset: 0.94 },
        { rotate: "0deg" },
      ],
      { duration: duration + 100 },
    );
  }

  /**
   * Swap every dot into the motion for a mood, easing from where it is now
   */
  function applyMood(mood: BubbleMood, initial: boolean) {
    const motion = DOT_MOTION[mood];

    // something real is happening, so stop fooling around
    if (!POKEABLE.includes(mood)) {
      stopReactions();
      pokes = 0;
      reactingUntil = 0;
    }

    dots.forEach((dot, index) => {
      const keyframes =
        typeof motion.keyframes === "function"
          ? motion.keyframes(index)
          : motion.keyframes;
      const style = getComputedStyle(dot);
      const current = { translate: style.translate, opacity: style.opacity };

      for (const animation of dot.getAnimations()) {
        // keep the CSS entry animation, replace the previous mood
        if (!(animation instanceof CSSAnimation)) animation.cancel();
      }

      const lead = initial ? ENTRY_MS : MOOD_BRIDGE_MS;

      dot.animate(keyframes, {
        duration: motion.duration,
        delay: lead + index * motion.stagger,
        iterations: motion.iterations ?? Infinity,
        easing: motion.easing ?? "ease-in-out",
        // hold the first frame during the stagger delay so nothing jumps,
        // except on first load, where it would hide the CSS fade-in
        fill: initial ? "forwards" : "both",
      });

      if (!initial) {
        // created last so it wins while blending into the new loop
        dot.animate([current, keyframes[0]], {
          duration: MOOD_BRIDGE_MS,
          easing: "cubic-bezier(0.2, 0, 0, 1)",
        });
      }
    });
  }

  onMount(() => {
    if (!reduceMotion()) applyMood(props.mood, true);
  });

  createEffect(
    on(
      () => props.mood,
      (mood) => {
        if (!reduceMotion()) applyMood(mood, false);
      },
      { defer: true },
    ),
  );

  createEffect(
    on(
      () => props.errorCount,
      () => {
        if (reduceMotion()) return;

        element.bubble?.animate(
          [
            { translate: "0 0" },
            { translate: "-5px 0" },
            { translate: "4px 0" },
            { translate: "-3px 0" },
            { translate: "2px 0" },
            { translate: "0 0" },
          ],
          { duration: 380, easing: "ease-out" },
        );
      },
      { defer: true },
    ),
  );

  return { element, dots, poke };
}
