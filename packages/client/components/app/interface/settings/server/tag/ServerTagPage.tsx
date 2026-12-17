import { createSignal, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClient, useUser } from "@murphy/client";
import type { Server } from "@murphy/lib";
import {
  isTagText,
  removeServerTag,
  type ServerTag,
  setServerTag,
  TAG_ICONS,
  wearTag,
} from "@murphy/lib/serverTag";
import { useModals } from "@murphy/modal";
import {
  Avatar,
  Button,
  StyledName,
  TagChip,
  TagIcon,
  useSnackbar,
} from "@murphy/ui";

import { Section } from "../../_layout/Section";
import { Fields } from "../listing/styles";

const COLOURS = [
  "#ff6b5e",
  "#ff9f43",
  "#ffd24a",
  "#5fd068",
  "#36e0c8",
  "#4aa8ff",
  "#8f7bff",
  "#f277c6",
  "#b9c0cc",
];

/**
 * Choose the tag of a server, its members can wear it next to their name
 */
export function ServerTagPage(props: { server: Server }) {
  const { t } = useLingui();
  const client = useClient();
  const user = useUser();
  const snackbar = useSnackbar();
  const { showError } = useModals();

  /* eslint-disable solid/reactivity */
  const saved = props.server.tag;
  const [text, setText] = createSignal(saved?.text ?? "");
  const [icon, setIcon] = createSignal(saved?.icon ?? "star");
  const [colour, setColour] = createSignal(saved?.colour ?? COLOURS[0]);
  /* eslint-enable solid/reactivity */
  const [busy, setBusy] = createSignal(false);

  const tag = (): ServerTag => ({
    text: text().trim(),
    icon: icon(),
    colour: colour(),
  });
  const shown = () => ({ ...tag(), text: tag().text || t`TAG` });
  const changed = () => {
    const old = props.server.tag;
    return (
      old?.text !== tag().text ||
      old.icon !== icon() ||
      old.colour.toLowerCase() !== colour().toLowerCase()
    );
  };
  const wearing = () => user()?.tag?.server === props.server.id;

  async function run(action: () => Promise<unknown>, message: string) {
    setBusy(true);
    try {
      await action();
      snackbar.show({ message, closeable: true });
    } catch (error) {
      showError(error);
    }
    setBusy(false);
  }

  return (
    <>
      <Section
        title={<Trans>How it looks</Trans>}
        description={
          <Trans>
            Members choose in their profile whether they wear it. Others see it
            everywhere next to their name.
          </Trans>
        }
        plain
      >
        <Preview>
          <Avatar
            size={40}
            src={user()?.avatarURL}
            fallback={user()?.username}
          />
          <div>
            <strong>
              <StyledName look={user()?.look}>{user()?.displayName}</StyledName>
              <TagChip tag={shown()} />
            </strong>
            <span>
              <Trans>Hi everybody!</Trans>
            </span>
          </div>
          <TagChip tag={shown()} large />
        </Preview>
      </Section>

      <Show
        when={props.server.hasPremium}
        fallback={
          <p>
            <Trans>
              This is part of Murphy Premium. It works as soon as the owner of
              this server has it.
            </Trans>
          </p>
        }
      >
        <Section title={<Trans>Your tag</Trans>} plain>
          <Fields>
            <label>
              <Trans>2 to 4 letters or digits</Trans>
              <input
                value={text()}
                maxlength={4}
                autocomplete="off"
                placeholder={t`TAG`}
                onInput={(event) => setText(event.currentTarget.value)}
              />
            </label>
          </Fields>
          <Choices role="group" aria-label={t`Picture`}>
            <For each={TAG_ICONS}>
              {(name) => (
                <button
                  type="button"
                  aria-label={name}
                  aria-pressed={icon() === name}
                  onClick={() => setIcon(name)}
                >
                  <TagIcon name={name} colour={colour()} size={26} />
                </button>
              )}
            </For>
          </Choices>
          <Choices role="group" aria-label={t`Colour`} round>
            <For each={COLOURS}>
              {(value) => (
                <button
                  type="button"
                  aria-label={value}
                  aria-pressed={colour() === value}
                  style={{ background: value }}
                  onClick={() => setColour(value)}
                />
              )}
            </For>
            <input
              type="color"
              value={colour()}
              aria-label={t`Your own colour`}
              onInput={(event) => setColour(event.currentTarget.value)}
            />
          </Choices>
          <Buttons>
            <Button
              isDisabled={busy() || !changed() || !isTagText(tag().text)}
              onPress={() =>
                run(
                  () => setServerTag(client(), props.server, tag()),
                  t`The tag is saved.`,
                )
              }
            >
              <Trans>Save</Trans>
            </Button>
            <Show when={props.server.tag}>
              <Button
                variant="tonal"
                isDisabled={busy() || wearing()}
                onPress={() =>
                  run(
                    () => wearTag(client(), props.server),
                    t`You wear this tag now.`,
                  )
                }
              >
                <Show when={!wearing()} fallback={<Trans>You wear it</Trans>}>
                  <Trans>Wear it</Trans>
                </Show>
              </Button>
              <Button
                variant="text"
                isDisabled={busy()}
                onPress={() =>
                  run(
                    () => removeServerTag(client(), props.server),
                    t`The tag is gone.`,
                  )
                }
              >
                <Trans>Remove the tag</Trans>
              </Button>
            </Show>
          </Buttons>
        </Section>
      </Show>
    </>
  );
}

const Preview = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    maxWidth: "560px",
    padding: "16px 18px",
    borderRadius: "var(--borderRadius-lg)",
    background: "var(--md-sys-color-surface-container)",

    "& > div": { display: "grid", flexGrow: 1, minWidth: 0 },
    "& strong": { display: "flex", alignItems: "center", gap: "6px" },
  },
});

/** Pictures or colours in a row */
export const Choices = styled("div", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    maxWidth: "560px",
    marginBlockStart: "14px",

    "& button, & input": {
      display: "grid",
      placeItems: "center",
      width: "48px",
      height: "48px",
      padding: 0,
      cursor: "pointer",
      borderRadius: "var(--borderRadius-md)",
      border: "2px solid transparent",
      background: "var(--md-sys-color-surface-container-high)",
    },
    "& button[aria-pressed=true]": {
      outline: "2px solid var(--md-sys-color-on-surface)",
      outlineOffset: "2px",
    },
    "& .tag-icon": { fill: "var(--tag)" },
    "& [data-light]": { fill: "color-mix(in srgb, var(--tag) 55%, white)" },
    "& [data-dark]": { fill: "color-mix(in srgb, var(--tag) 70%, black)" },
    "& [data-hole]": { fill: "color-mix(in srgb, var(--tag) 25%, black)" },
    "& [data-stroke]": {
      fill: "none",
      stroke: "var(--tag)",
      strokeWidth: "2.2px",
      strokeLinecap: "round",
      strokeLinejoin: "round",
    },
  },
  variants: {
    round: {
      true: {
        "& button": { width: "36px", height: "36px", borderRadius: "50%" },
        "& input": { width: "48px", height: "36px", padding: "3px" },
      },
    },
  },
});

const Buttons = styled("div", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginBlockStart: "20px",
  },
});
