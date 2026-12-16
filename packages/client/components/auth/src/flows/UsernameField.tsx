import {
  For,
  Match,
  Show,
  Switch,
  createEffect,
  createSignal,
  on,
  onCleanup,
} from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useApi } from "@murphy/client";
import { errorType } from "@murphy/i18n/errors";
import { Symbol, TextField } from "@murphy/ui";

const FORMAT = /^(\p{L}|[\d_.-]){2,32}$/u;

type Check =
  | { state: "idle" | "checking" | "free" | "invalid" }
  | { state: "taken"; suggestions: string[] };

/**
 * Username with a live check whether it is free
 */
export function UsernameField() {
  const { t } = useLingui();
  const api = useApi();
  const [name, setName] = createSignal("");
  const [check, setCheck] = createSignal<Check>({ state: "idle" });

  createEffect(
    on(name, (value) => {
      if (!value) return setCheck({ state: "idle" });
      if (!FORMAT.test(value)) return setCheck({ state: "invalid" });
      setCheck({ state: "checking" });

      let current = true;
      const timer = setTimeout(async () => {
        try {
          const { available, suggestions } = await api.get(
            `/auth/account/username/${encodeURIComponent(value) as ""}`,
          );
          if (current)
            setCheck(
              available ? { state: "free" } : { state: "taken", suggestions },
            );
        } catch (error) {
          // without an answer, signing up itself still checks the name
          if (current)
            setCheck({
              state:
                errorType(error) === "InvalidUsername" ? "invalid" : "idle",
            });
        }
      }, 350);

      onCleanup(() => {
        current = false;
        clearTimeout(timer);
      });
    }),
  );

  const suggestions = () => {
    const result = check();
    return result.state === "taken" ? result.suggestions : [];
  };

  return (
    <Wrapper>
      <TextField
        required
        name="username"
        autocomplete="username"
        autocapitalize="none"
        spellcheck={false}
        maxlength={32}
        label={t`Username`}
        placeholder={t`This is how people will find you.`}
        value={name()}
        onInput={(e) => setName(e.currentTarget.value.trim())}
      />
      <Status role="status" state={check().state}>
        <Switch>
          <Match when={check().state === "checking"}>
            <Trans>Checking…</Trans>
          </Match>
          <Match when={check().state === "free"}>
            <Symbol size={16}>check_circle</Symbol>
            <Trans>This name is yours to take.</Trans>
          </Match>
          <Match when={check().state === "taken"}>
            <Symbol size={16}>error</Symbol>
            <Show
              when={suggestions().length}
              fallback={<Trans>Someone already has this name.</Trans>}
            >
              <Trans>Someone already has this name. These are free:</Trans>
            </Show>
          </Match>
          <Match when={check().state === "invalid"}>
            <Symbol size={16}>error</Symbol>
            <Show
              when={FORMAT.test(name())}
              fallback={
                <Trans>
                  Use 2 to 32 letters, digits, dots, dashes or underscores.
                </Trans>
              }
            >
              <Trans>This name can't be used.</Trans>
            </Show>
          </Match>
        </Switch>
      </Status>
      <Show when={suggestions().length}>
        <Suggestions>
          <For each={suggestions()}>
            {(suggestion) => (
              <button type="button" onClick={() => setName(suggestion)}>
                {suggestion}
              </button>
            )}
          </For>
        </Suggestions>
      </Show>
    </Wrapper>
  );
}

const Wrapper = styled("div", {
  base: { display: "flex", flexDirection: "column", gap: "6px" },
});

const Status = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    paddingInline: "4px",
    fontSize: "0.85rem",
    lineHeight: 1.4,
    color: "var(--md-sys-color-on-surface-variant)",

    _empty: { display: "none" },
  },
  variants: {
    state: {
      idle: {},
      checking: {},
      free: { color: "#3ac47d" },
      taken: { color: "var(--md-sys-color-error)" },
      invalid: { color: "var(--md-sys-color-error)" },
    },
  },
});

const Suggestions = styled("div", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    paddingBlock: "4px",

    "& button": {
      minHeight: "36px",
      paddingInline: "14px",
      border: "1px solid var(--md-sys-color-outline-variant)",
      borderRadius: "var(--borderRadius-full)",
      font: "inherit",
      fontSize: "0.9rem",
      fontWeight: 600,
      cursor: "pointer",
      color: "var(--md-sys-color-on-surface)",
      background: "var(--md-sys-color-surface-container)",

      _hover: { borderColor: "var(--md-sys-color-primary)" },
      _focusVisible: { outline: "2px solid var(--md-sys-color-primary)" },
    },
  },
});
