import { createSignal, For, Show } from "solid-js";
import { createStore, unwrap } from "solid-js/store";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { type Server, Permission } from "@murphy/lib";
import {
  type ServerWelcome,
  type WelcomeItem,
  harmlessRoles,
  removeWelcome,
  saveWelcome,
} from "@murphy/lib/serverCare";
import { useModals } from "@murphy/modal";
import { Button, IconButton, Symbol, useSnackbar } from "@murphy/ui";

import { Section } from "../../_layout/Section";
import { TextArea } from "../automod/AutomodPage";

/**
 * What new members see first, and the roles that they can give themselves
 */
export function WelcomePage(props: { server: Server }) {
  const { t } = useLingui();
  const client = useClient();
  const snackbar = useSnackbar();
  const { openModal, showError } = useModals();

  const [welcome, setWelcome] = createStore<ServerWelcome>(
    structuredClone(
      // eslint-disable-next-line solid/reactivity -- the form starts with it
      unwrap(props.server.welcome) ?? { text: "", channels: [], roles: [] },
    ),
  );
  const [busy, setBusy] = createSignal(false);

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

  const channels = () =>
    props.server.channels.map(({ id, name }) => ({ id, name: `#${name}` }));
  const roles = () =>
    harmlessRoles(props.server, Permission).map(({ id, name }) => ({
      id,
      name,
    }));

  const List = (list: {
    of: "channels" | "roles";
    max: number;
    choices: { id: string; name: string }[];
    add: string;
    hint: string;
  }) => {
    const items = () => welcome[list.of];
    const free = () =>
      list.choices.filter(
        (choice) => !items().some((item) => item.id === choice.id),
      );
    const change = (index: number, changes: Partial<WelcomeItem>) =>
      setWelcome(list.of, index, changes);

    return (
      <Items>
        <For each={items()}>
          {(item, index) => (
            <li>
              <input
                data-emoji
                maxlength={64}
                placeholder="🙂"
                aria-label={t`Emoji`}
                value={item.emoji}
                onInput={(event) =>
                  change(index(), { emoji: event.currentTarget.value.trim() })
                }
              />
              <div>
                <strong>
                  {list.choices.find((choice) => choice.id === item.id)?.name ??
                    t`Deleted`}
                </strong>
                <input
                  maxlength={100}
                  placeholder={list.hint}
                  aria-label={list.hint}
                  value={item.text}
                  onInput={(event) =>
                    change(index(), { text: event.currentTarget.value })
                  }
                />
              </div>
              <IconButton
                aria-label={t`Remove`}
                onPress={() =>
                  setWelcome(list.of, (all) =>
                    all.filter((entry) => entry.id !== item.id),
                  )
                }
              >
                <Symbol>close</Symbol>
              </IconButton>
            </li>
          )}
        </For>
        <Show when={free().length && items().length < list.max}>
          <select
            aria-label={list.add}
            onChange={(event) => {
              const id = event.currentTarget.value;
              event.currentTarget.value = "";
              if (id)
                setWelcome(list.of, (all) => [
                  ...all,
                  { id, emoji: "", text: "" },
                ]);
            }}
          >
            <option value="">{list.add}</option>
            <For each={free()}>
              {(choice) => <option value={choice.id}>{choice.name}</option>}
            </For>
          </select>
        </Show>
      </Items>
    );
  };

  return (
    <>
      <Section
        title={<Trans>Greeting</Trans>}
        description={
          <Trans>
            New members see it once after joining. Everybody finds it again
            above the channels.
          </Trans>
        }
        plain
      >
        <TextArea
          rows={3}
          maxlength={500}
          value={welcome.text}
          placeholder={t`Nice to have you here!`}
          onInput={(event) => setWelcome("text", event.currentTarget.value)}
        />
      </Section>

      <Section title={<Trans>Channels worth a look</Trans>} plain>
        <List
          of="channels"
          max={8}
          choices={channels()}
          add={t`Add a channel`}
          hint={t`What is it for?`}
        />
      </Section>

      <Section
        title={<Trans>Roles to choose from</Trans>}
        description={
          <Trans>
            Members give them to themselves. Roles with power over others can't
            be chosen.
          </Trans>
        }
        plain
      >
        <List
          of="roles"
          max={50}
          choices={roles()}
          add={t`Add a role`}
          hint={t`Who is it for?`}
        />
      </Section>

      <Buttons>
        <Button
          isDisabled={busy()}
          onPress={() =>
            void run(
              () =>
                saveWelcome(
                  client(),
                  props.server,
                  structuredClone(unwrap(welcome)),
                ),
              t`Saved.`,
            )
          }
        >
          <Trans>Save</Trans>
        </Button>
        <Show when={props.server.welcome}>
          <Button
            variant="tonal"
            onPress={() =>
              openModal({ type: "server_welcome", server: props.server })
            }
          >
            <Trans>Preview</Trans>
          </Button>
          <Button
            variant="text"
            isDisabled={busy()}
            onPress={() =>
              void run(
                () => removeWelcome(client(), props.server),
                t`The welcome screen is off.`,
              )
            }
          >
            <Trans>Turn off</Trans>
          </Button>
        </Show>
      </Buttons>
    </>
  );
}

const Items = styled("ul", {
  base: {
    display: "grid",
    gap: "10px",
    maxWidth: "560px",
    margin: 0,
    padding: 0,
    listStyle: "none",

    "& li": {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      padding: "10px 12px",
      borderRadius: "var(--borderRadius-lg)",
      background: "var(--md-sys-color-surface-container)",
    },
    "& li > div": { display: "grid", flexGrow: 1, minWidth: 0, gap: "2px" },
    "& input, & select": {
      minWidth: 0,
      height: "40px",
      paddingInline: "12px",
      font: "inherit",
      // iPhones zoom into smaller fields
      fontSize: "16px",
      color: "var(--md-sys-color-on-surface)",
      background: "var(--md-sys-color-surface-container-high)",
      border: "1px solid var(--md-sys-color-outline-variant)",
      borderRadius: "var(--borderRadius-md)",
    },
    "& [data-emoji]": { width: "56px", textAlign: "center", flexShrink: 0 },
  },
});

const Buttons = styled("div", {
  base: { display: "flex", flexWrap: "wrap", gap: "8px" },
});
