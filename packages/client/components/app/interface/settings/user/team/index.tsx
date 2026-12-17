import { For, Match, Show, Switch } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { useQuery } from "@tanstack/solid-query";
import { styled } from "styled-system/jsx";

import { CategoryButton, CircularProgress, Column, Symbol } from "@murphy/ui";

import { useSettingsNavigation } from "../../Settings";

import { TeamBots } from "./Bots";
import { TeamLog } from "./LogList";
import { TeamMembers } from "./Members";
import { TeamPeople } from "./People";
import { TeamReports } from "./Reports";
import { TeamServers } from "./Servers";
import { allowed, useTeamAccess, useTeamApi } from "./shared";

/**
 * Panel of the people who make Murphy Chat
 */
export default function TeamPanel(props: { page: string }) {
  const access = useTeamAccess();

  return (
    <Show when={access.data} fallback={<CircularProgress />}>
      <Show
        when={!access.data!.needs_two_step}
        fallback={<TurnOnTwoStep required />}
      >
        <Switch fallback={<Overview />}>
          <Match when={props.page === "team-bots"}>
            <TeamBots />
          </Match>
          <Match when={props.page === "team-people"}>
            <TeamPeople />
          </Match>
          <Match when={props.page === "team-servers"}>
            <TeamServers />
          </Match>
          <Match when={props.page === "team-reports"}>
            <TeamReports />
          </Match>
          <Match when={props.page === "team-members"}>
            <TeamMembers />
          </Match>
          <Match when={props.page === "team-log"}>
            <TeamLog />
          </Match>
        </Switch>
      </Show>
    </Show>
  );
}

function TurnOnTwoStep(props: { required?: boolean }) {
  const { navigate } = useSettingsNavigation();
  return (
    <CategoryButton.Group>
      <CategoryButton
        action="chevron"
        icon={<Symbol size={22}>security</Symbol>}
        onClick={() => navigate("account")}
        description={
          props.required ? (
            <Trans>
              The panel can do a lot of harm in the wrong hands, so it only
              opens for accounts that are well protected.
            </Trans>
          ) : (
            <Trans>
              Then nobody can use the panel with a stolen password, and
              dangerous things ask for a code.
            </Trans>
          )
        }
      >
        <Trans>Turn on two-step verification</Trans>
      </CategoryButton>
    </CategoryButton.Group>
  );
}

function Overview() {
  const { t, i18n } = useLingui();
  const { navigate } = useSettingsNavigation();
  const access = useTeamAccess();
  const api = useTeamApi();
  const stats = useQuery(() => ({
    queryKey: ["team-stats"],
    queryFn: () => api().stats(),
  }));

  const numbers = () =>
    stats.data
      ? ([
          [t`People`, stats.data.people],
          [t`New today`, stats.data.people_today],
          [t`New this week`, stats.data.people_this_week],
          [t`Servers`, stats.data.servers],
          [t`New servers this week`, stats.data.servers_this_week],
          [t`Bots`, stats.data.bots],
        ] as const)
      : [];

  return (
    <Column gap="lg">
      <Show when={!access.data!.two_step}>
        <TurnOnTwoStep />
      </Show>
      <Numbers>
        <For each={numbers()}>
          {([name, value]) => (
            <li>
              <strong>{value.toLocaleString(i18n().locale)}</strong>
              <span>{name}</span>
            </li>
          )}
        </For>
      </Numbers>
      <CategoryButton.Group>
        <Show when={allowed(access.data, "Bots")}>
          <CategoryButton
            action="chevron"
            icon={<Symbol size={22}>smart_toy</Symbol>}
            onClick={() => navigate("team-bots")}
            description={
              <Trans>Waiting for a check: {access.data!.waiting_bots}</Trans>
            }
          >
            <Trans>Bots</Trans>
          </CategoryButton>
        </Show>
        <Show when={allowed(access.data, "Reports")}>
          <CategoryButton
            action="chevron"
            icon={<Symbol size={22}>flag</Symbol>}
            onClick={() => navigate("team-reports")}
            description={
              <Trans>Not solved yet: {access.data!.open_reports}</Trans>
            }
          >
            <Trans>Reports</Trans>
          </CategoryButton>
        </Show>
      </CategoryButton.Group>
    </Column>
  );
}

const Numbers = styled("ul", {
  base: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "10px",
    margin: 0,
    padding: 0,
    listStyle: "none",

    "& li": {
      display: "grid",
      gap: "2px",
      padding: "18px",
      borderRadius: "var(--borderRadius-lg)",
      background: "var(--md-sys-color-surface-container)",
    },
    "& strong": {
      fontSize: "1.9rem",
      fontWeight: 800,
      lineHeight: 1.1,
      letterSpacing: "-0.02em",
      fontVariantNumeric: "tabular-nums",
    },
    "& span": { color: "var(--md-sys-color-on-surface-variant)" },
  },
});
