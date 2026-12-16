import {
  Accessor,
  createMemo,
  createSignal,
  For,
  onMount,
  Setter,
  Show,
} from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";

import { styled } from "styled-system/jsx";

import { Column, OverflowingText, Symbol } from "@murphy/ui";

import { SettingsList } from "..";
import { useSettingsNavigation } from "../Settings";

import {
  SidebarButton,
  SidebarButtonContent,
  SidebarButtonTitle,
} from "./SidebarButton";

/**
 * Settings Sidebar Layout
 */
export function SettingsSidebar(props: {
  list: Accessor<SettingsList<unknown>>;
  setPage: Setter<string | undefined>;
  page: Accessor<string | undefined>;
}) {
  const { navigate } = useSettingsNavigation();
  const { t } = useLingui();
  const [query, setQuery] = createSignal("");

  /** Ignore case and accents, so "dzwiek" finds "Dźwięki" */
  const normalise = (text: string) =>
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ł/g, "l");

  const canSearch = () =>
    props
      .list()
      .entries.some((category) => category.entries.some((e) => e.search));

  const categories = createMemo(() => {
    const words = normalise(query()).split(/\s+/).filter(Boolean);
    const list = props.list().entries.filter((category) => !category.hidden);
    if (!words.length) return list;

    return list
      .map((category) => ({
        ...category,
        entries: category.entries.filter((entry) => {
          const text = normalise(entry.search ?? "");
          return !entry.hidden && words.every((word) => text.includes(word));
        }),
      }))
      .filter((category) => category.entries.length);
  });

  /**
   * Select first page on load
   */
  onMount(() => {
    if (!props.page()) {
      props.setPage(props.list().entries[0].entries[0].id);
    }
  });

  return (
    <Base class="settings_sidebar">
      <div use:invisibleScrollable>
        <Content class="content">
          <Column gap="lg">
            {props.list().prepend}
            <Show when={canSearch()}>
              <SearchField>
                <Symbol size={20}>search</Symbol>
                <input
                  type="search"
                  aria-label={t`Search settings`}
                  placeholder={t`Search settings`}
                  value={query()}
                  onInput={(e) => setQuery(e.currentTarget.value)}
                  onKeyDown={(e) => {
                    const first = categories()[0]?.entries[0];
                    if (e.key === "Enter" && query() && first) navigate(first);
                  }}
                />
              </SearchField>
            </Show>
            <Show when={!categories().length}>
              <NoResults>
                <Trans>No settings match your search.</Trans>
              </NoResults>
            </Show>
            <For each={categories()}>
              {(category) => (
                <Show when={!category.hidden}>
                  <Column>
                    <Show when={category.title}>
                      <CategoryTitle>{category.title}</CategoryTitle>
                    </Show>
                    <Column gap="s">
                      <For each={category.entries}>
                        {(entry) => (
                          <Show when={!entry.hidden}>
                            <SidebarButton
                              onClick={() => navigate(entry)}
                              aria-selected={
                                props.page()?.split("/")[0] ===
                                entry.id?.split("/")[0]
                              }
                            >
                              <SidebarButtonTitle>
                                {entry.icon}
                                <SidebarButtonContent>
                                  <OverflowingText>
                                    {entry.title}
                                  </OverflowingText>
                                </SidebarButtonContent>
                              </SidebarButtonTitle>
                              {/*<SidebarButtonIcon>
                                <Symbol size={20}>open_in_new</Symbol>
                                <Symbol size={20}>error</Symbol>
                              </SidebarButtonIcon>*/}
                            </SidebarButton>
                          </Show>
                        )}
                      </For>
                    </Column>
                  </Column>
                </Show>
              )}
            </For>
            {props.list().append}
          </Column>
        </Content>
      </div>
    </Base>
  );
}

/**
 * Base layout of the sidebar
 */
const Base = styled("div", {
  base: {
    display: "flex",
    flex: "1 0 260px",
    paddingLeft: "8px",
    justifyContent: "flex-end",
    height: "100%",

    _phone: {
      position: "absolute",
      top: "var(--inset-top)",
      bottom: "var(--inset-bottom)",
      height: "auto",
      width: "100vw",
      paddingLeft: "12px",

      "& > *": {
        width: "100%",
      },
    },
  },
});

/**
 * Aligned content within the sidebar
 */
const Content = styled("div", {
  base: {
    minWidth: "250px",
    maxWidth: "300px",
    padding: "74px 0 8px",
    display: "flex",
    gap: "2px",

    flexDirection: "column",

    "& a > div": {
      margin: 0,
    },

    _tablet: {
      padding: "8px 0",
    },
    _phone: {
      padding: "8px 0",
      maxWidth: "unset",
    },
  },
});

const SearchField = styled("label", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    height: "44px",
    paddingInline: "12px",
    marginInlineEnd: "12px",
    borderRadius: "var(--borderRadius-md)",
    background: "var(--md-sys-color-surface-container-highest)",

    "& input": {
      flexGrow: 1,
      minWidth: 0,
      height: "100%",
      border: "none",
      outline: "none",
      font: "inherit",
      color: "inherit",
      background: "transparent",
    },

    _focusWithin: {
      outline: "2px solid var(--md-sys-color-primary)",
    },
  },
});

const NoResults = styled("p", {
  base: {
    margin: "0 8px",
    color: "var(--md-sys-color-on-surface-variant)",
  },
});

/**
 * Titles for each category
 */
const CategoryTitle = styled("span", {
  base: {
    overflow: "hidden",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",

    fontSize: "0.85rem",
    fontWeight: 700,
    margin: "0 10px 4px",
    marginInlineEnd: "20px",

    color: "var(--md-sys-color-on-surface-variant)",
  },
});
