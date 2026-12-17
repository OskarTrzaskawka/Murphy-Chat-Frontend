import { type JSX, createSignal, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { keepPreviousData, useQuery } from "@tanstack/solid-query";
import { styled } from "styled-system/jsx";

import { type TeamPage, TEAM_PAGE } from "@murphy/lib/team";
import { CircularProgress, Column, Symbol } from "@murphy/ui";

import { Empty, Search } from "./shared";

/** Pages around the current one, the first and the last. Zero is a gap. */
export function pageNumbers(current: number, last: number) {
  const shown = new Set([1, last, current - 1, current, current + 1]);
  const pages = [...shown]
    .filter((page) => page >= 1 && page <= last)
    .sort((a, b) => a - b);
  return pages.flatMap((page, i) =>
    i && page - pages[i - 1] > 1 ? [0, page] : [page],
  );
}

/**
 * List of everything there is, with a search field and numbered pages
 */
export function PagedList<T>(props: {
  name: string;
  label: string;
  load: (text: string, page: number) => Promise<TeamPage<T>>;
  empty: JSX.Element;
  children: (item: T) => JSX.Element;
}) {
  const { t } = useLingui();
  const [text, setText] = createSignal("");
  const [page, setPage] = createSignal(1);
  let top!: HTMLDivElement;

  const query = useQuery(() => ({
    queryKey: [`team-${props.name}`, "list", text(), page()],
    queryFn: () => props.load(text(), page()),
    placeholderData: keepPreviousData,
  }));
  const last = () => Math.max(1, Math.ceil(query.data!.total / TEAM_PAGE));

  function go(to: number) {
    setPage(to);
    top.scrollIntoView({ block: "nearest" });
  }

  return (
    <Column>
      <div ref={top}>
        <Search
          label={props.label}
          onSearch={(wanted) => {
            if (wanted === text()) return;
            setPage(1);
            setText(wanted);
          }}
        />
      </div>
      <Show
        when={query.data}
        fallback={
          <Show when={query.isError} fallback={<CircularProgress />}>
            <Empty>
              <Trans>The list could not be loaded.</Trans>
            </Empty>
          </Show>
        }
      >
        {(data) => (
          <>
            <Total>
              <Trans>In total: {data().total}</Trans>
            </Total>
            <For each={data().items} fallback={<Empty>{props.empty}</Empty>}>
              {(item) => props.children(item)}
            </For>
            <Show when={last() > 1}>
              <Numbers aria-label={t`Pages`}>
                <button
                  type="button"
                  aria-label={t`Previous page`}
                  disabled={page() === 1}
                  onClick={() => go(page() - 1)}
                >
                  <Symbol size={20}>chevron_left</Symbol>
                </button>
                <For each={pageNumbers(page(), last())}>
                  {(number) => (
                    <Show when={number} fallback={<span>…</span>}>
                      <button
                        type="button"
                        aria-current={number === page() ? "page" : undefined}
                        onClick={() => go(number)}
                      >
                        {number}
                      </button>
                    </Show>
                  )}
                </For>
                <button
                  type="button"
                  aria-label={t`Next page`}
                  disabled={page() >= last()}
                  onClick={() => go(page() + 1)}
                >
                  <Symbol size={20}>chevron_right</Symbol>
                </button>
              </Numbers>
            </Show>
          </>
        )}
      </Show>
    </Column>
  );
}

const Total = styled("small", {
  base: {
    paddingInline: "4px",
    color: "var(--md-sys-color-on-surface-variant)",
  },
});

const Numbers = styled("nav", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    marginBlockStart: "8px",

    "& button": {
      display: "grid",
      placeItems: "center",
      minWidth: "40px",
      height: "40px",
      paddingInline: "8px",
      fontWeight: 600,
      cursor: "pointer",
      borderRadius: "var(--borderRadius-full)",
      color: "var(--md-sys-color-on-surface)",
      background: "var(--md-sys-color-surface-container-high)",

      "&:disabled": { opacity: 0.4, cursor: "default" },
      "&[aria-current]": {
        color: "var(--md-sys-color-on-primary)",
        background: "var(--md-sys-color-primary)",
      },
    },
  },
});
