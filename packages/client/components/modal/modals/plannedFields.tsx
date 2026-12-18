import type { JSX } from "solid-js";

import { styled } from "styled-system/jsx";

/** Label with a field below or next to it */
export const FieldLabel = styled("label", {
  base: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    fontSize: "0.85rem",
    color: "var(--md-sys-color-on-surface-variant)",
    "& input:not([type=checkbox]), & select": {
      minHeight: "48px",
      width: "100%",
      paddingInline: "16px",
      fontSize: "16px",
      colorScheme: "light dark",
      borderRadius: "var(--borderRadius-md)",
      color: "var(--md-sys-color-on-surface)",
      background: "var(--md-sys-color-surface-container-highest)",
    },
    "& option": {
      color: "var(--md-sys-color-on-surface)",
      background: "var(--md-sys-color-surface-container)",
    },
  },
  variants: {
    row: {
      true: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: "44px",
        gap: "12px",
        fontSize: "1rem",
        cursor: "pointer",
        "& input": {
          width: "20px",
          height: "20px",
          accentColor: "var(--md-sys-color-primary)",
        },
      },
    },
  },
});

/** Date and time, as the device shows them */
export function DateTimeField(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <FieldLabel>
      {props.label}
      <input
        type="datetime-local"
        value={props.value}
        onInput={(event) => props.onChange(event.currentTarget.value)}
      />
    </FieldLabel>
  );
}

export function SelectField(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: JSX.Element;
}) {
  return (
    <FieldLabel>
      {props.label}
      <select
        value={props.value}
        onChange={(event) => props.onChange(event.currentTarget.value)}
      >
        {props.children}
      </select>
    </FieldLabel>
  );
}
