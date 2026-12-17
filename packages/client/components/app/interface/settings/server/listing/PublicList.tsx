import { type JSX, createSignal, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { useQuery, useQueryClient } from "@tanstack/solid-query";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import type { Server } from "@murphy/lib";
import {
  type ServerCategory,
  addListing,
  fetchListing,
  removeListing,
  SERVER_CATEGORIES,
} from "@murphy/lib/discover";
import { useModals } from "@murphy/modal";
import { Button, CircularProgress, Symbol, useSnackbar } from "@murphy/ui";

import {
  languageName,
  LIST_LANGUAGES,
  useListLanguage,
} from "../../../../../../src/interface/discover/texts";

import { Section } from "../../_layout/Section";
import { Fields } from "./styles";

/**
 * Put a server into the public list, or see what it still needs
 */
export function PublicList(props: { server: Server }) {
  const { t, i18n } = useLingui();
  const listLanguage = useListLanguage();
  const client = useClient();
  const queryClient = useQueryClient();
  const snackbar = useSnackbar();
  const { showError } = useModals();

  const key = () => ["listing", props.server.id];
  const query = useQuery(() => ({
    queryKey: key(),
    queryFn: () => fetchListing(client(), props.server.id),
    staleTime: 0,
  }));

  /* eslint-disable solid/reactivity */
  const saved = props.server.listing;
  const [category, setCategory] = createSignal<ServerCategory>(
    saved?.category ?? "Community",
  );
  const [language, setLanguage] = createSignal(
    saved?.language ?? listLanguage(),
  );
  const [tags, setTags] = createSignal(saved?.tags.join(", ") ?? "");
  /* eslint-enable solid/reactivity */
  const [busy, setBusy] = createSignal(false);

  const categoryName = (name: ServerCategory) =>
    ({
      Community: t`Community`,
      Gaming: t`Gaming`,
      Music: t`Music`,
      Entertainment: t`Entertainment`,
      Art: t`Art`,
      Technology: t`Technology`,
      Education: t`Education`,
      Support: t`Support`,
      Other: t`Other`,
    })[name];

  async function run(action: () => Promise<unknown>, message: string) {
    setBusy(true);
    try {
      await action();
      snackbar.show({ message, closeable: true });
    } catch (error) {
      showError(error);
    }
    await queryClient.invalidateQueries({ queryKey: key() });
    setBusy(false);
  }

  const save = () =>
    run(
      () =>
        addListing(client(), props.server.id, {
          category: category(),
          language: language(),
          tags: tags()
            .split(/[,#]/)
            .map((tag) => tag.trim().slice(0, 20))
            .filter(Boolean)
            .slice(0, 5),
        }),
      t`Your server is in the public list.`,
    );

  const remove = () =>
    run(
      () => removeListing(client(), props.server.id),
      t`Your server is no longer in the public list.`,
    );

  return (
    <Show when={query.data} fallback={<CircularProgress />}>
      {(status) => (
        <>
          <Section
            title={
              status().listed ? (
                <Trans>Everyone can find this server</Trans>
              ) : (
                <Trans>What this server needs</Trans>
              )
            }
            description={
              <Trans>
                People find public servers under Discover and join without an
                invite.
              </Trans>
            }
            plain
          >
            <Show
              when={!status().banned}
              fallback={
                <p>
                  <Trans>
                    The Murphy team removed this server from the list.
                  </Trans>
                </p>
              }
            >
              <Needs>
                <Need met={status().members >= status().members_needed}>
                  <Trans>
                    At least {status().members_needed} members, now{" "}
                    {status().members}
                  </Trans>
                </Need>
                <Need met={status().days >= status().days_needed}>
                  <Trans>
                    Created at least {status().days_needed} days ago, now{" "}
                    {status().days}
                  </Trans>
                </Need>
                <Need met={status().has_icon}>
                  <Trans>An icon</Trans>
                </Need>
                <Need met={status().has_description}>
                  <Trans>A description of 30 letters or more</Trans>
                </Need>
              </Needs>
            </Show>
          </Section>

          <Section title={<Trans>How it appears</Trans>} plain>
            <Fields>
              <label>
                <Trans>What it is about</Trans>
                <select
                  onChange={(event) =>
                    setCategory(event.currentTarget.value as ServerCategory)
                  }
                >
                  <For each={SERVER_CATEGORIES}>
                    {(name) => (
                      <option value={name} selected={name === category()}>
                        {categoryName(name)}
                      </option>
                    )}
                  </For>
                </select>
              </label>
              <label>
                <Trans>Language people write in</Trans>
                <select
                  onChange={(event) => setLanguage(event.currentTarget.value)}
                >
                  <For each={LIST_LANGUAGES}>
                    {(code) => (
                      <option value={code} selected={code === language()}>
                        {languageName(code, i18n().locale)}
                      </option>
                    )}
                  </For>
                </select>
              </label>
              <label>
                <Trans>Up to 5 tags, with commas between them</Trans>
                <input
                  maxlength={110}
                  value={tags()}
                  placeholder={t`minecraft, survival`}
                  onInput={(event) => setTags(event.currentTarget.value)}
                />
              </label>
              <div>
                <Button
                  isDisabled={busy() || !status().qualifies}
                  onPress={save}
                >
                  {status().listed ? (
                    <Trans>Save</Trans>
                  ) : (
                    <Trans>Add to the public list</Trans>
                  )}
                </Button>
                <Show when={props.server.discoverable}>
                  <Button variant="text" isDisabled={busy()} onPress={remove}>
                    <Trans>Remove from the list</Trans>
                  </Button>
                </Show>
              </div>
            </Fields>
          </Section>
        </>
      )}
    </Show>
  );
}

function Need(props: { met: boolean; children: JSX.Element }) {
  return (
    <li data-met={props.met || undefined}>
      <Symbol size={22} fill={props.met}>
        {props.met ? "check_circle" : "radio_button_unchecked"}
      </Symbol>
      <span>{props.children}</span>
    </li>
  );
}

const Needs = styled("ul", {
  base: {
    display: "grid",
    gap: "10px",
    margin: 0,
    padding: "16px 18px",
    listStyle: "none",
    borderRadius: "var(--borderRadius-lg)",
    background: "var(--md-sys-color-surface-container)",

    "& li": {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      color: "var(--md-sys-color-on-surface-variant)",
    },
    "& li[data-met]": { color: "var(--md-sys-color-on-surface)" },
    "& li[data-met] > span:first-child": { color: "#3ccf8e" },
  },
});
