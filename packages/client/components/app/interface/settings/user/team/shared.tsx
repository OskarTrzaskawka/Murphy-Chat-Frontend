import { type JSX, createMemo, createSignal, onCleanup, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { useQuery, useQueryClient } from "@tanstack/solid-query";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { File } from "@murphy/lib";
import { type TeamPerson, allowed, TeamApi } from "@murphy/lib/team";
import { useModals } from "@murphy/modal";
import { Avatar, Symbol, useSnackbar } from "@murphy/ui";

export { allowed };

/** Talk to the panel of the team */
export function useTeamApi() {
  const client = useClient();
  return createMemo(() => new TeamApi(client()));
}

/** What whoever is logged in may do in the panel, nothing for most people */
export function useTeamAccess() {
  const client = useClient();
  const api = useTeamApi();
  return useQuery(() => ({
    queryKey: ["team-access", client().user?.id],
    queryFn: () => api().access(),
    enabled: !!client().user && !client().user?.bot,
    // somebody who isn't on the team doesn't ask again and again
    staleTime: 60_000,
    retry: false,
  }));
}

/**
 * Do something in the panel, and confirm it with two-step verification first
 * if it can do harm
 */
export function useTeamAction() {
  const { t } = useLingui();
  const client = useClient();
  const access = useTeamAccess();
  const queries = useQueryClient();
  const snackbar = useSnackbar();
  const { mfaFlow, showError } = useModals();
  const [busy, setBusy] = createSignal(false);

  async function run(
    action: (ticket?: string) => Promise<unknown>,
    options: { confirm?: boolean; message?: string } = {},
  ) {
    let ticket: string | undefined;
    if (options.confirm && access.data?.two_step) {
      const confirmed = await mfaFlow(await client().account.mfa());
      if (!confirmed) return false;
      ticket = confirmed.token;
    }

    setBusy(true);
    try {
      await action(ticket);
      snackbar.show({ message: options.message ?? t`Done`, closeable: true });
      await queries.invalidateQueries({
        predicate: ({ queryKey }) => String(queryKey[0]).startsWith("team"),
      });
      return true;
    } catch (error) {
      showError(error);
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { run, busy };
}

/** Name, picture and number of somebody, the id can be selected */
export function Person(props: {
  person: TeamPerson;
  children?: JSX.Element;
  end?: JSX.Element;
}) {
  const client = useClient();
  return (
    <PersonRow>
      <Avatar
        size={40}
        src={
          props.person.avatar
            ? new File(client(), props.person.avatar).createFileURL()
            : `${client().options.baseURL}/users/${props.person._id}/default_avatar`
        }
        fallback={props.person.display_name ?? props.person.username}
      />
      <div>
        <strong>
          {props.person.display_name ?? props.person.username}
          <Show when={props.person.owner}>
            <Symbol size={18} fill>
              crown
            </Symbol>
          </Show>
          <Show when={props.person.team && !props.person.owner}>
            <Symbol size={18} fill>
              shield_person
            </Symbol>
          </Show>
          <Show when={props.person.bot}>
            <Symbol size={18}>smart_toy</Symbol>
          </Show>
        </strong>
        <small>
          @{props.person.username}#{props.person.discriminator}
        </small>
        {props.children}
      </div>
      {props.end}
    </PersonRow>
  );
}

/** Field that finds something while typing */
export function Search(props: {
  label: string;
  onSearch: (text: string) => void;
}) {
  const [text, setText] = createSignal("");
  let timer: ReturnType<typeof setTimeout> | undefined;
  const search = () => {
    clearTimeout(timer);
    props.onSearch(text().trim());
  };
  onCleanup(() => clearTimeout(timer));

  return (
    <SearchForm
      onSubmit={(event) => {
        event.preventDefault();
        search();
      }}
    >
      <input
        type="search"
        maxlength={64}
        aria-label={props.label}
        placeholder={props.label}
        onInput={(event) => {
          setText(event.currentTarget.value);
          clearTimeout(timer);
          timer = setTimeout(search, 350);
        }}
      />
      <button type="submit">
        <Trans>Search</Trans>
      </button>
    </SearchForm>
  );
}

/** Time at which something with this id was made */
export const timeOf = (id: string) => {
  const digits = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  return [...id.slice(0, 10)].reduce(
    (time, digit) => time * 32 + digits.indexOf(digit),
    0,
  );
};

export function When(props: { time: number | string }) {
  const { i18n } = useLingui();
  return (
    <time>
      {new Date(props.time).toLocaleString(i18n().locale, {
        dateStyle: "medium",
        timeStyle: "short",
      })}
    </time>
  );
}

const PersonRow = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    minWidth: 0,

    "& > div:nth-child(2)": {
      display: "grid",
      flexGrow: 1,
      minWidth: 0,
      lineHeight: 1.35,
    },
    "& strong": { display: "flex", alignItems: "center", gap: "6px" },
    "& strong .material-symbols": { color: "var(--md-sys-color-primary)" },
    "& small": {
      fontSize: "0.85rem",
      userSelect: "all",
      color: "var(--md-sys-color-on-surface-variant)",
    },
  },
});

const SearchForm = styled("form", {
  base: {
    display: "flex",
    gap: "8px",

    "& input": {
      flexGrow: 1,
      minWidth: 0,
      height: "46px",
      paddingInline: "16px",
      font: "inherit",
      // iPhones zoom into smaller fields
      fontSize: "16px",
      color: "var(--md-sys-color-on-surface)",
      background: "var(--md-sys-color-surface-container)",
      border: "1px solid var(--md-sys-color-outline-variant)",
      borderRadius: "var(--borderRadius-full)",
    },
    "& button": {
      paddingInline: "20px",
      font: "inherit",
      fontWeight: 700,
      cursor: "pointer",
      color: "var(--md-sys-color-on-primary)",
      background: "var(--md-sys-color-primary)",
      borderRadius: "var(--borderRadius-full)",
    },
    "& :focus-visible": { outline: "2px solid var(--md-sys-color-primary)" },
  },
});

/** One bot, person or report */
export const Card = styled("article", {
  base: {
    display: "grid",
    gap: "14px",
    padding: "18px",
    borderRadius: "var(--borderRadius-lg)",
    background: "var(--md-sys-color-surface-container)",

    "& p": { margin: 0, overflowWrap: "anywhere" },
    "& blockquote": {
      margin: 0,
      padding: "10px 14px",
      overflowWrap: "anywhere",
      whiteSpace: "pre-wrap",
      borderRadius: "var(--borderRadius-md)",
      background: "var(--md-sys-color-surface-container-highest)",
    },
    "& textarea, & input:not([type=checkbox]), & select": {
      minWidth: 0,
      width: "100%",
      minHeight: "46px",
      padding: "10px 14px",
      font: "inherit",
      fontSize: "16px",
      color: "var(--md-sys-color-on-surface)",
      background: "var(--md-sys-color-surface-container-lowest)",
      border: "1px solid var(--md-sys-color-outline-variant)",
      borderRadius: "var(--borderRadius-md)",
    },
    "& :focus-visible": { outline: "2px solid var(--md-sys-color-primary)" },
  },
});

/** Small facts next to each other */
export const Facts = styled("ul", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    margin: 0,
    padding: 0,
    listStyle: "none",

    "& li": {
      display: "inline-flex",
      alignItems: "center",
      gap: "6px",
      minHeight: "32px",
      paddingInline: "12px",
      fontSize: "0.88rem",
      borderRadius: "var(--borderRadius-full)",
      background: "var(--md-sys-color-surface-container-highest)",
    },
    "& li[data-danger]": {
      color: "var(--md-sys-color-on-error-container)",
      background: "var(--md-sys-color-error-container)",
    },
    "& li[data-good]": {
      color: "#0b0709",
      background: "#3ccf8e",
    },
  },
});

export const Buttons = styled("div", {
  base: { display: "flex", flexWrap: "wrap", gap: "8px" },
});

export const Empty = styled("p", {
  base: {
    margin: 0,
    padding: "28px 16px",
    textAlign: "center",
    color: "var(--md-sys-color-on-surface-variant)",
  },
});
