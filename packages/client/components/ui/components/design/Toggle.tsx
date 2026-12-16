import { styled } from "styled-system/jsx";

/**
 * On/off indicator for rows that are clickable as a whole, such as
 * {@link CategoryButton}. The row handles clicks and the keyboard.
 */
export function Toggle(props: { checked?: boolean; disabled?: boolean }) {
  return (
    <Track
      role="switch"
      aria-checked={!!props.checked}
      aria-disabled={props.disabled}
      on={!!props.checked}
    >
      <Thumb on={!!props.checked} />
    </Track>
  );
}

const Track = styled("span", {
  base: {
    flexShrink: 0,
    display: "block",
    width: "46px",
    height: "28px",
    padding: "4px",
    borderRadius: "var(--borderRadius-full)",
    transition: "background 0.15s ease",

    "&[aria-disabled=true]": { opacity: 0.4 },
  },
  variants: {
    on: {
      true: { background: "var(--md-sys-color-primary)" },
      false: { background: "var(--md-sys-color-outline-variant)" },
    },
  },
});

const Thumb = styled("span", {
  base: {
    display: "block",
    width: "20px",
    height: "20px",
    borderRadius: "var(--borderRadius-full)",
    transition: "transform 0.15s ease",

    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
  },
  variants: {
    on: {
      true: {
        transform: "translateX(18px)",
        background: "var(--md-sys-color-on-primary)",
      },
      false: { background: "var(--md-sys-color-on-surface)" },
    },
  },
});
