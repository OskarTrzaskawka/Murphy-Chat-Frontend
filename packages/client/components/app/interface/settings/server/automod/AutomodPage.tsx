import { type JSX, createResource, createSignal, For, Show } from "solid-js";
import { createStore, unwrap } from "solid-js/store";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import type { Server } from "@murphy/lib";
import {
  type ServerAutomod,
  fetchAutomod,
  saveAutomod,
} from "@murphy/lib/serverCare";
import { useModals } from "@murphy/modal";
import {
  Button,
  CategoryButton,
  CircularProgress,
  Symbol,
  Toggle,
  useSnackbar,
} from "@murphy/ui";

import { Section } from "../../_layout/Section";
import { Fields } from "../listing/styles";

/** One entry per line or comma */
const toList = (text: string) =>
  text
    .split(/[\n,]/)
    .map((entry) => entry.trim())
    .filter(Boolean);

/**
 * Rules that keep spam, links, words and raids out of a server
 */
export function AutomodPage(props: { server: Server }) {
  const client = useClient();
  const [rules] = createResource(() => fetchAutomod(client(), props.server));

  return (
    <Show
      when={!rules.error}
      fallback={<Trans>The rules could not be loaded.</Trans>}
    >
      <Show when={rules()} fallback={<CircularProgress />}>
        {(rules) => <Editor server={props.server} saved={rules()} />}
      </Show>
    </Show>
  );
}

function Editor(props: { server: Server; saved: ServerAutomod }) {
  const { t } = useLingui();
  const client = useClient();
  const snackbar = useSnackbar();
  const { showError } = useModals();

  /* eslint-disable solid/reactivity -- the form starts with what is saved */
  const [rules, setRules] = createStore<ServerAutomod>(
    structuredClone(props.saved),
  );
  const [words, setWords] = createSignal(props.saved.words.join("\n"));
  const [links, setLinks] = createSignal(props.saved.allowed_links.join("\n"));
  /* eslint-enable solid/reactivity */
  const [busy, setBusy] = createSignal(false);

  async function save() {
    setBusy(true);
    try {
      await saveAutomod(client(), props.server, {
        ...unwrap(rules),
        words: toList(words()),
        allowed_links: toList(links()),
      });
      snackbar.show({ message: t`Saved.`, closeable: true });
    } catch (error) {
      showError(error);
    }
    setBusy(false);
  }

  type Flag = "spam" | "invites" | "links" | "raid";
  const Rule = (rule: {
    name: Flag;
    icon: string;
    title: JSX.Element;
    text: JSX.Element;
  }) => (
    <CategoryButton
      icon={<Symbol size={22}>{rule.icon}</Symbol>}
      action={<Toggle checked={rules[rule.name]} />}
      onClick={() => setRules(rule.name, (on) => !on)}
      description={rule.text}
    >
      {rule.title}
    </CategoryButton>
  );

  const toggle = (list: "exempt_roles" | "exempt_channels", id: string) =>
    setRules(list, (ids) =>
      ids.includes(id) ? ids.filter((entry) => entry !== id) : [...ids, id],
    );

  return (
    <>
      <Section
        title={<Trans>What to stop</Trans>}
        description={
          <Trans>
            The message isn't sent and the server log shows who wrote it. People
            who may delete messages are never stopped.
          </Trans>
        }
      >
        <Rule
          name="spam"
          icon="speed"
          title={<Trans>Spam</Trans>}
          text={
            <Trans>Many messages at once, or the same one over and over</Trans>
          }
        />
        <Rule
          name="invites"
          icon="person_add"
          title={<Trans>Invites to other servers</Trans>}
          text={<Trans>From here and from Discord</Trans>}
        />
        <Rule
          name="links"
          icon="link_off"
          title={<Trans>Links</Trans>}
          text={<Trans>All of them, apart from websites you allow</Trans>}
        />
        <Rule
          name="raid"
          icon="groups"
          title={<Trans>Raids</Trans>}
          text={
            <Trans>
              After 15 people joined within a minute nobody can for 10 minutes
            </Trans>
          }
        />
      </Section>

      <Show when={rules.links}>
        <Section title={<Trans>Allowed websites</Trans>} plain>
          <TextArea
            rows={3}
            value={links()}
            placeholder={"youtube.com\nwikipedia.org"}
            onInput={(event) => setLinks(event.currentTarget.value)}
          />
        </Section>
      </Show>

      <Section
        title={<Trans>Forbidden words</Trans>}
        description={
          <Trans>
            One in each line. A star stands for anything: bad* also finds badly.
          </Trans>
        }
        plain
      >
        <TextArea
          rows={5}
          value={words()}
          aria-label={t`Forbidden words`}
          onInput={(event) => setWords(event.currentTarget.value)}
        />
      </Section>

      <Section title={<Trans>More</Trans>} plain>
        <Fields>
          <label>
            <Trans>Mentions allowed in one message</Trans>
            <select
              value={rules.mentions}
              onChange={(event) =>
                setRules("mentions", +event.currentTarget.value)
              }
            >
              <option value="0">{t`Any number`}</option>
              <For each={[3, 5, 10, 20]}>
                {(count) => <option value={count}>{count}</option>}
              </For>
            </select>
          </label>
          <label>
            <Trans>What happens to the person</Trans>
            <select
              value={rules.timeout}
              onChange={(event) =>
                setRules("timeout", +event.currentTarget.value)
              }
            >
              <option value="0">{t`Only the message is stopped`}</option>
              <option value="5">{t`Timeout for 5 minutes`}</option>
              <option value="60">{t`Timeout for 1 hour`}</option>
              <option value="1440">{t`Timeout for 1 day`}</option>
              <option value="10080">{t`Timeout for 1 week`}</option>
            </select>
          </label>
        </Fields>
      </Section>

      <Section title={<Trans>Where none of this applies</Trans>} plain>
        <Chips role="group" aria-label={t`Roles and channels`}>
          <For each={props.server.orderedRoles}>
            {(role) => (
              <button
                type="button"
                aria-pressed={rules.exempt_roles.includes(role.id)}
                onClick={() => toggle("exempt_roles", role.id)}
              >
                @{role.name}
              </button>
            )}
          </For>
          <For each={props.server.channels}>
            {(channel) => (
              <button
                type="button"
                aria-pressed={rules.exempt_channels.includes(channel.id)}
                onClick={() => toggle("exempt_channels", channel.id)}
              >
                #{channel.name}
              </button>
            )}
          </For>
        </Chips>
      </Section>

      <Button isDisabled={busy()} onPress={() => void save()}>
        <Trans>Save</Trans>
      </Button>
    </>
  );
}

export const TextArea = styled("textarea", {
  base: {
    width: "100%",
    maxWidth: "560px",
    padding: "12px 14px",
    font: "inherit",
    // iPhones zoom into smaller fields
    fontSize: "16px",
    resize: "vertical",
    color: "var(--md-sys-color-on-surface)",
    background: "var(--md-sys-color-surface-container)",
    border: "1px solid var(--md-sys-color-outline-variant)",
    borderRadius: "var(--borderRadius-md)",

    _focusVisible: {
      outline: "2px solid var(--md-sys-color-primary)",
      outlineOffset: "1px",
    },
  },
});

/** Things of which any number can be chosen */
export const Chips = styled("div", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",

    "& button": {
      minHeight: "36px",
      paddingInline: "14px",
      cursor: "pointer",
      borderRadius: "var(--borderRadius-full)",
      color: "var(--md-sys-color-on-surface)",
      background: "var(--md-sys-color-surface-container-high)",
    },
    "& button[aria-pressed=true]": {
      fontWeight: 700,
      color: "var(--md-sys-color-on-primary)",
      background: "var(--md-sys-color-primary)",
    },
  },
});
