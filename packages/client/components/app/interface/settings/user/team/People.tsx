import { createSignal, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { useQuery } from "@tanstack/solid-query";
import { styled } from "styled-system/jsx";

import type { TeamPerson } from "@murphy/lib/team";
import { Button, CircularProgress, Column, Symbol } from "@murphy/ui";

import { LogList } from "./LogList";
import {
  allowed,
  Buttons,
  Card,
  Empty,
  Facts,
  Person,
  Search,
  timeOf,
  useTeamAccess,
  useTeamAction,
  useTeamApi,
  When,
} from "./shared";

const SUSPENDED = 1;
/** Badges that say that somebody is on the team, only owners give them */
const TEAM_BADGES = 1 | 16 | 32;

function useBadgeNames() {
  const { t } = useLingui();
  return (): [bit: number, name: string][] => [
    [16, t`Founder`],
    [1, t`Developer`],
    [32, t`Moderation`],
    [2, t`Translator`],
    [4, t`Supporter`],
    [8, t`Found a security problem`],
    [128, t`Paw`],
    [512, t`Joke 1`],
    [1024, t`Joke 2`],
  ];
}

/**
 * Look people up, give badges and Premium, and keep troublemakers out
 */
export function TeamPeople() {
  const { t } = useLingui();
  const api = useTeamApi();
  const [text, setText] = createSignal<string>();
  const [open, setOpen] = createSignal<string>();

  const query = useQuery(() => ({
    queryKey: ["team-people", text()],
    queryFn: () => api().searchPeople(text()!),
    enabled: !!text(),
  }));

  return (
    <Column gap="lg">
      <Search
        label={t`Name, name#1234, id here or id on Discord`}
        onSearch={(text) => {
          setOpen(undefined);
          setText(text);
        }}
      />
      <Show when={text()}>
        <Show when={query.data} fallback={<CircularProgress />}>
          {(people) => (
            <Column>
              <For
                each={people()}
                fallback={
                  <Empty>
                    <Trans>Nobody has this name or id.</Trans>
                  </Empty>
                }
              >
                {(person) => (
                  <Card>
                    <Person
                      person={person}
                      end={
                        <Button
                          size="sm"
                          variant="tonal"
                          onPress={() =>
                            setOpen((id) =>
                              id === person._id ? undefined : person._id,
                            )
                          }
                        >
                          {open() === person._id ? (
                            <Trans>Close</Trans>
                          ) : (
                            <Trans>Manage</Trans>
                          )}
                        </Button>
                      }
                    />
                    <Show when={open() === person._id}>
                      <Manage person={person} />
                    </Show>
                  </Card>
                )}
              </For>
            </Column>
          )}
        </Show>
      </Show>
    </Column>
  );
}

function Manage(props: { person: TeamPerson }) {
  const access = useTeamAccess();
  return (
    <>
      <Show when={allowed(access.data, "People")}>
        <Details person={props.person} />
      </Show>
      <Show when={allowed(access.data, "Badges")}>
        <Badges person={props.person} />
      </Show>
      <Show when={allowed(access.data, "Premium") && !props.person.bot}>
        <Premium person={props.person} />
      </Show>
      <Show when={allowed(access.data, "People") && !props.person.bot}>
        <Suspension person={props.person} />
      </Show>
    </>
  );
}

function Details(props: { person: TeamPerson }) {
  const api = useTeamApi();
  const query = useQuery(() => ({
    queryKey: ["team-person", props.person._id],
    queryFn: () => api().person(props.person._id),
  }));

  return (
    <Show when={query.data} fallback={<CircularProgress />}>
      {(details) => (
        <>
          <Facts>
            <li>{props.person._id}</li>
            <li>
              <Trans>Here since</Trans> <When time={timeOf(props.person._id)} />
            </li>
            <li>
              <Trans>Servers: {details().memberships}</Trans>
            </li>
            <Show when={details().online}>
              <li data-good>
                <Trans>Online</Trans>
              </li>
            </Show>
            <Show when={details().discord}>
              <li>
                <Trans>Discord connected</Trans>
              </li>
            </Show>
            <Show when={details().two_step}>
              <li>
                <Trans>Two-step verification</Trans>
              </li>
            </Show>
          </Facts>
          <Show when={details().servers.length}>
            <div>
              <strong>
                <Trans>Their servers</Trans>
              </strong>
              <Facts style={{ "margin-top": "8px" }}>
                <For each={details().servers}>
                  {(server) => (
                    <li>
                      {server.name} · {server.members}
                    </li>
                  )}
                </For>
              </Facts>
            </div>
          </Show>
          <Show when={details().bots.length}>
            <div>
              <strong>
                <Trans>Their bots</Trans>
              </strong>
              <Facts style={{ "margin-top": "8px" }}>
                <For each={details().bots}>
                  {(bot) => (
                    <li>
                      {bot.username} · {bot._id}
                    </li>
                  )}
                </For>
              </Facts>
            </div>
          </Show>
          <Show when={details().log.length}>
            <div>
              <strong>
                <Trans>What the team has done</Trans>
              </strong>
              <LogList entries={details().log} />
            </div>
          </Show>
        </>
      )}
    </Show>
  );
}

function Badges(props: { person: TeamPerson }) {
  const access = useTeamAccess();
  const api = useTeamApi();
  const names = useBadgeNames();
  const { run, busy } = useTeamAction();
  // eslint-disable-next-line solid/reactivity
  const [badges, setBadges] = createSignal(props.person.given_badges);
  // eslint-disable-next-line solid/reactivity
  const [saved, setSaved] = createSignal(props.person.given_badges);

  async function save() {
    const next = badges();
    const ok = await run(
      (ticket) => api().setBadges(props.person._id, next, ticket),
      { confirm: !!((saved() ^ next) & TEAM_BADGES) },
    );
    if (ok) setSaved(next);
  }

  return (
    <div>
      <strong>
        <Trans>Badges</Trans>
      </strong>
      <Choices>
        <For each={names()}>
          {([bit, name]) => (
            <button
              type="button"
              aria-pressed={!!(badges() & bit)}
              disabled={!!(bit & TEAM_BADGES) && !access.data?.owner}
              onClick={() => setBadges((now) => now ^ bit)}
            >
              <Show when={badges() & bit}>
                <Symbol size={18}>check</Symbol>
              </Show>
              {name}
            </button>
          )}
        </For>
      </Choices>
      <Button
        isDisabled={busy() || badges() === saved()}
        onPress={() => void save()}
      >
        <Trans>Save badges</Trans>
      </Button>
    </div>
  );
}

function Premium(props: { person: TeamPerson }) {
  const api = useTeamApi();
  const { run, busy } = useTeamAction();
  // eslint-disable-next-line solid/reactivity
  const [until, setUntil] = createSignal(props.person.premium_until);

  const give = (days: number) =>
    void run(async () => {
      const person = await api().setPremium(props.person._id, days);
      setUntil(person.premium_until);
    });

  return (
    <div>
      <p>
        <strong>Murphy Premium</strong>{" "}
        <Show when={until()} fallback={<Trans>They don't have it.</Trans>}>
          {(until) => (
            <>
              <Trans>They have it until</Trans> <When time={until()} />
            </>
          )}
        </Show>
      </p>
      <Buttons style={{ "margin-top": "8px" }}>
        <For each={[30, 90, 365]}>
          {(days) => (
            <Button
              size="sm"
              variant="tonal"
              isDisabled={busy()}
              onPress={() => give(days)}
            >
              <Trans>{days} days</Trans>
            </Button>
          )}
        </For>
        <Show when={until()}>
          <Button
            size="sm"
            variant="text"
            isDisabled={busy()}
            onPress={() => give(0)}
          >
            <Trans>Take it away</Trans>
          </Button>
        </Show>
      </Buttons>
    </div>
  );
}

function Suspension(props: { person: TeamPerson }) {
  const { t } = useLingui();
  const api = useTeamApi();
  const { run, busy } = useTeamAction();
  const [days, setDays] = createSignal("7");
  const [reason, setReason] = createSignal("");
  // eslint-disable-next-line solid/reactivity
  const [out, setOut] = createSignal(!!(props.person.flags & SUSPENDED));

  async function suspend() {
    const ok = await run(
      (ticket) =>
        api().suspend(
          props.person._id,
          +days() || undefined,
          reason().trim(),
          ticket,
        ),
      { confirm: true },
    );
    if (ok) setOut(true);
  }

  async function unsuspend() {
    if (await run(() => api().unsuspend(props.person._id))) setOut(false);
  }

  return (
    <Show
      when={!out()}
      fallback={
        <div>
          <p>
            <strong>
              <Trans>This account is suspended.</Trans>
            </strong>
          </p>
          <Button isDisabled={busy()} onPress={() => void unsuspend()}>
            <Trans>Give the account back</Trans>
          </Button>
        </div>
      }
    >
      <Show when={!props.person.owner}>
        <Column>
          <strong>
            <Trans>Suspend the account</Trans>
          </strong>
          <select
            aria-label={t`For how long`}
            value={days()}
            onChange={(event) => setDays(event.currentTarget.value)}
          >
            <option value="1">{t`1 day`}</option>
            <option value="3">{t`3 days`}</option>
            <option value="7">{t`7 days`}</option>
            <option value="30">{t`30 days`}</option>
            <option value="365">{t`1 year`}</option>
            <option value="0">{t`For good`}</option>
          </select>
          <input
            maxlength={300}
            placeholder={t`Reason, it is sent by email`}
            aria-label={t`Reason, it is sent by email`}
            onInput={(event) => setReason(event.currentTarget.value)}
          />
          <div>
            <Button
              variant="_error"
              isDisabled={busy() || reason().trim().length < 3}
              onPress={() => void suspend()}
            >
              <Trans>Suspend</Trans>
            </Button>
          </div>
        </Column>
      </Show>
    </Show>
  );
}

/** Things that can be turned on and off */
export const Choices = styled("div", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    margin: "8px 0 12px",

    "& button": {
      display: "inline-flex",
      alignItems: "center",
      gap: "6px",
      minHeight: "38px",
      paddingInline: "14px",
      font: "inherit",
      fontSize: "0.92rem",
      cursor: "pointer",
      borderRadius: "var(--borderRadius-full)",
      color: "var(--md-sys-color-on-surface)",
      background: "var(--md-sys-color-surface-container-highest)",

      _disabled: { opacity: 0.45, cursor: "not-allowed" },
      "&[aria-pressed=true]": {
        color: "var(--md-sys-color-on-primary)",
        background: "var(--md-sys-color-primary)",
      },
    },
  },
});
