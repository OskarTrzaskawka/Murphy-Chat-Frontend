import { For } from "solid-js";

import { useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { Language, Languages } from "@murphy/i18n";
import { useState } from "@murphy/state";
import { Symbol } from "@murphy/ui";

/**
 * Compact language picker, usable before logging in
 */
export function LanguageSwitch() {
  const { t, i18n } = useLingui();
  const state = useState();

  return (
    <Wrapper>
      <Symbol size={18}>language</Symbol>
      <Select
        aria-label={t`Language`}
        onChange={(e) => state.locale.switch(e.currentTarget.value as Language)}
      >
        <For each={Object.keys(Languages) as Language[]}>
          {(id) => (
            <option value={id} selected={i18n().locale === id}>
              {Languages[id].display}
            </option>
          )}
        </For>
      </Select>
    </Wrapper>
  );
}

const Wrapper = styled("label", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
});

const Select = styled("select", {
  base: {
    height: "40px",
    paddingInline: "4px",
    cursor: "pointer",
    font: "inherit",
    fontWeight: 600,
    color: "inherit",
    background: "transparent",
    border: "none",
    borderRadius: "var(--borderRadius-sm)",

    "& option": {
      color: "var(--md-sys-color-on-surface)",
      background: "var(--md-sys-color-surface-container)",
    },

    _focusVisible: {
      outline: "2px solid var(--md-sys-color-primary)",
    },
  },
});
