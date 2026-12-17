import { createSignal, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { useQuery, useQueryClient } from "@tanstack/solid-query";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import type { Bot } from "@murphy/lib";
import {
  type BotCategory,
  type BotListingStatus,
  addBotListing,
  BOT_CATEGORIES,
  fetchBotListing,
  removeBotListing,
} from "@murphy/lib/discoverBots";
import { useModals } from "@murphy/modal";
import { Button, CircularProgress, useSnackbar } from "@murphy/ui";

import {
  languageName,
  LIST_LANGUAGES,
  useListLanguage,
} from "../../../../../../src/interface/discover/texts";

import { Section } from "../../_layout/Section";
import { Need, Needs } from "../../server/listing/Needs";
import { Fields } from "../../server/listing/styles";

import { useBotCategoryNames } from "./categoryNames";

/**
 * Put a bot into the public list, or see what it still needs
 */
export function BotPublicList(props: { bot: Bot }) {
  const client = useClient();
  const query = useQuery(() => ({
    queryKey: ["bot-listing", props.bot.id],
    queryFn: () => fetchBotListing(client(), props.bot.id),
    staleTime: 0,
  }));

  return (
    <Show when={query.data} fallback={<CircularProgress />}>
      {(status) => <Form bot={props.bot} status={status()} />}
    </Show>
  );
}

function Form(props: { bot: Bot; status: BotListingStatus }) {
  const { t, i18n } = useLingui();
  const client = useClient();
  const queryClient = useQueryClient();
  const snackbar = useSnackbar();
  const { showError } = useModals();
  const ownLanguage = useListLanguage();

  /* eslint-disable solid/reactivity */
  const saved = props.status.request ?? props.status.listing;
  const [category, setCategory] = createSignal<BotCategory>(
    saved?.category ?? "Utility",
  );
  const [description, setDescription] = createSignal(saved?.description ?? "");
  const [languages, setLanguages] = createSignal(
    saved?.languages ?? [ownLanguage()],
  );
  const [tags, setTags] = createSignal(saved?.tags.join(", ") ?? "");
  /* eslint-enable solid/reactivity */
  const [busy, setBusy] = createSignal(false);

  const length = () => [...description().trim()].length;

  const categoryName = useBotCategoryNames();

  function toggleLanguage(code: string) {
    setLanguages((now) =>
      now.includes(code) ? now.filter((one) => one !== code) : [...now, code],
    );
  }

  async function run(action: () => Promise<unknown>, message: string) {
    setBusy(true);
    try {
      await action();
      snackbar.show({ message, closeable: true });
    } catch (error) {
      showError(error);
    }
    await queryClient.invalidateQueries({
      queryKey: ["bot-listing", props.bot.id],
    });
    setBusy(false);
  }

  const save = () =>
    run(
      () =>
        addBotListing(client(), props.bot.id, {
          category: category(),
          description: description().trim(),
          languages: languages(),
          tags: tags()
            .split(/[,#]/)
            .map((tag) => tag.trim().slice(0, 20))
            .filter(Boolean)
            .slice(0, 5),
        }),
      t`Thank you. Our team checks your bot now.`,
    );

  const remove = () =>
    run(
      () => removeBotListing(client(), props.bot.id),
      t`Your bot is no longer in the public list.`,
    );

  return (
    <>
      <Section
        title={<Trans>Public list</Trans>}
        description={
          <Trans>
            People find public bots under Discover and invite them to their
            servers.{" "}
            <a href="/developers#list" target="_blank" rel="noopener">
              How it works, step by step
            </a>
          </Trans>
        }
        plain
      >
        <Show
          when={!props.status.banned}
          fallback={
            <p>
              <Trans>The Murphy team removed this bot from the list.</Trans>
            </p>
          }
        >
          <Needs>
            <Need met={props.status.public}>
              <Trans>Others may invite it</Trans>
            </Need>
            <Need met={props.status.has_avatar}>
              <Trans>An avatar</Trans>
            </Need>
            <Need
              met={
                props.status.qualifies ||
                props.status.servers >= props.status.servers_needed
              }
            >
              <Trans>
                At least {props.status.servers_needed} servers use it, now{" "}
                {props.status.servers}
              </Trans>
            </Need>
            <Need met={length() >= 30}>
              <Trans>A description of 30 letters or more</Trans>
            </Need>
            <Need met={languages().length > 0}>
              <Trans>At least one language</Trans>
            </Need>
            <Need met={props.status.verified}>
              <Trans>Our team has checked it</Trans>
            </Need>
            <Need met={props.status.listed}>
              <Trans>It is in the list</Trans>
            </Need>
          </Needs>
          <Show when={props.status.request}>
            <p>
              <Trans>
                Our team is checking your bot. Keep it online, and you will get
                a message when we are done.
              </Trans>
            </p>
          </Show>
          <Show when={props.status.answer && !props.status.request}>
            <p>
              <Trans>This has to change first:</Trans> {props.status.answer}
            </p>
          </Show>
        </Show>
      </Section>

      <Section title={<Trans>How it appears</Trans>} plain>
        <Fields>
          <label>
            <Trans>What it does</Trans>
            <select
              onChange={(event) =>
                setCategory(event.currentTarget.value as BotCategory)
              }
            >
              <For each={BOT_CATEGORIES}>
                {(name) => (
                  <option value={name} selected={name === category()}>
                    {categoryName(name)}
                  </option>
                )}
              </For>
            </select>
          </label>
          <label>
            <Trans>Description, now {length()} of 200 letters</Trans>
            <Area
              rows={3}
              maxlength={200}
              value={description()}
              placeholder={t`Plays music on your server and takes requests from everyone`}
              onInput={(event) => setDescription(event.currentTarget.value)}
            />
          </label>
          <Languages>
            <legend>
              <Trans>Languages that it speaks</Trans>
            </legend>
            <For each={LIST_LANGUAGES}>
              {(code) => (
                <button
                  type="button"
                  aria-pressed={languages().includes(code)}
                  onClick={() => toggleLanguage(code)}
                >
                  {languageName(code, i18n().locale)}
                </button>
              )}
            </For>
          </Languages>
          <label>
            <Trans>Up to 5 tags, with commas between them</Trans>
            <input
              maxlength={110}
              value={tags()}
              placeholder={t`welcome, radio`}
              onInput={(event) => setTags(event.currentTarget.value)}
            />
          </label>
          <div>
            <Button
              isDisabled={
                busy() ||
                !props.status.qualifies ||
                length() < 30 ||
                !languages().length
              }
              onPress={save}
            >
              {props.status.listed ? (
                <Trans>Save</Trans>
              ) : (
                <Trans>Send it for a check</Trans>
              )}
            </Button>
            <Show when={props.status.listed || props.status.request}>
              <Button variant="text" isDisabled={busy()} onPress={remove}>
                <Trans>Remove from the list</Trans>
              </Button>
            </Show>
          </div>
        </Fields>
      </Section>
    </>
  );
}

const Area = styled("textarea", {
  base: {
    minWidth: 0,
    padding: "12px 14px",
    font: "inherit",
    // iPhones zoom into smaller fields
    fontSize: "16px",
    resize: "vertical",
    color: "var(--md-sys-color-on-surface)",
    background: "var(--md-sys-color-surface-container)",
    border: "1px solid var(--md-sys-color-outline-variant)",
    borderRadius: "var(--borderRadius-md)",

    _focusVisible: { outline: "2px solid var(--md-sys-color-primary)" },
  },
});

const Languages = styled("fieldset", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    margin: 0,
    padding: 0,
    border: "none",

    "& legend": {
      marginBottom: "6px",
      fontSize: "0.92rem",
      color: "var(--md-sys-color-on-surface-variant)",
    },
    "& button": {
      minHeight: "38px",
      paddingInline: "14px",
      font: "inherit",
      fontSize: "0.92rem",
      cursor: "pointer",
      border: "none",
      borderRadius: "var(--borderRadius-full)",
      color: "var(--md-sys-color-on-surface-variant)",
      background: "var(--md-sys-color-surface-container)",

      _focusVisible: { outline: "2px solid var(--md-sys-color-primary)" },
      "&[aria-pressed=true]": {
        color: "var(--md-sys-color-on-primary)",
        background: "var(--md-sys-color-primary)",
      },
    },
  },
});
