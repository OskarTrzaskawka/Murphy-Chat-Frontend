import { createSignal, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { useQuery } from "@tanstack/solid-query";

import {
  type TeamMember,
  type TeamPermission,
  TEAM_PERMISSIONS,
} from "@murphy/lib/team";
import { Button, CircularProgress, Column, Symbol } from "@murphy/ui";

import { Section } from "../../_layout/Section";

import { Choices } from "./People";
import {
  Buttons,
  Card,
  Empty,
  Facts,
  Person,
  useTeamAction,
  useTeamApi,
} from "./shared";

const ID = /^([0-9A-HJKMNP-TV-Z]{26}|\d{17,20})$/i;

export function usePermissionNames() {
  const { t } = useLingui();
  return (): Record<TeamPermission, string> => ({
    Bots: t`Check bots`,
    People: t`Look up and suspend people`,
    Badges: t`Give badges`,
    Premium: t`Give Premium`,
    Servers: t`Servers in the public list`,
    Reports: t`Reports`,
    Log: t`Read the log`,
  });
}

/**
 * Decide who is on the team, and what each of them may do
 */
export function TeamMembers() {
  const { t } = useLingui();
  const api = useTeamApi();
  const { run, busy } = useTeamAction();
  const [id, setId] = createSignal("");
  const [note, setNote] = createSignal("");
  const [permissions, setPermissions] = createSignal(0);

  const query = useQuery(() => ({
    queryKey: ["team-members"],
    queryFn: () => api().members(),
  }));

  async function add() {
    const ok = await run(
      (ticket) =>
        api().saveMember(id().trim(), permissions(), note().trim(), ticket),
      { confirm: true, message: t`They are on the team now.` },
    );
    if (ok) {
      setId("");
      setNote("");
      setPermissions(0);
    }
  }

  return (
    <Column gap="lg">
      <Section
        title={<Trans>Let somebody in</Trans>}
        description={
          <Trans>
            Write their id from Murphy Chat or from Discord. With a Discord id
            it starts working as soon as they log in with Discord or connect it
            in the settings. They also have to turn on two-step verification.
          </Trans>
        }
        plain
      >
        <Card>
          <input
            maxlength={26}
            value={id()}
            aria-label={t`Id of the account, here or on Discord`}
            placeholder={t`Id of the account, here or on Discord`}
            onInput={(event) => setId(event.currentTarget.value)}
          />
          <input
            maxlength={200}
            value={note()}
            aria-label={t`Note, only for you`}
            placeholder={t`Note, only for you`}
            onInput={(event) => setNote(event.currentTarget.value)}
          />
          <Permissions value={permissions()} onChange={setPermissions} />
          <div>
            <Button
              isDisabled={busy() || !ID.test(id().trim()) || !permissions()}
              onPress={() => void add()}
            >
              <Trans>Let them in</Trans>
            </Button>
          </div>
        </Card>
      </Section>

      <Section title={<Trans>The team</Trans>} plain>
        <Show when={query.data} fallback={<CircularProgress />}>
          {(members) => (
            <Column>
              <For
                each={members()}
                fallback={
                  <Empty>
                    <Trans>
                      So far only founders have access, and they may do
                      everything.
                    </Trans>
                  </Empty>
                }
              >
                {(member) => <Member member={member} />}
              </For>
            </Column>
          )}
        </Show>
      </Section>
    </Column>
  );
}

function Member(props: { member: TeamMember }) {
  const api = useTeamApi();
  const { run, busy } = useTeamAction();
  // eslint-disable-next-line solid/reactivity
  const [permissions, setPermissions] = createSignal(props.member.permissions);

  return (
    <Card>
      <Show
        when={props.member.person}
        fallback={
          <strong>{props.member._id.replace("discord:", "Discord ")}</strong>
        }
      >
        {(person) => <Person person={person()} />}
      </Show>
      <Show when={props.member.note}>
        <p>{props.member.note}</p>
      </Show>
      <Show when={!props.member.person || props.member.needs_two_step}>
        <Facts>
          <li data-danger>
            {props.member.person ? (
              <Trans>Has to turn on two-step verification first</Trans>
            ) : (
              <Trans>Hasn't logged in with Discord yet</Trans>
            )}
          </li>
        </Facts>
      </Show>
      <Permissions value={permissions()} onChange={setPermissions} />
      <Buttons>
        <Button
          isDisabled={busy() || permissions() === props.member.permissions}
          onPress={() =>
            void run(
              (ticket) =>
                api().saveMember(
                  props.member._id,
                  permissions(),
                  props.member.note ?? "",
                  ticket,
                ),
              { confirm: true },
            )
          }
        >
          <Trans>Save</Trans>
        </Button>
        <Button
          variant="text"
          isDisabled={busy()}
          onPress={() =>
            void run((ticket) => api().removeMember(props.member._id, ticket), {
              confirm: true,
            })
          }
        >
          <Trans>Take them off the team</Trans>
        </Button>
      </Buttons>
    </Card>
  );
}

function Permissions(props: {
  value: number;
  onChange: (value: number) => void;
}) {
  const names = usePermissionNames();
  return (
    <Choices>
      <For each={Object.entries(TEAM_PERMISSIONS)}>
        {([name, bit]) => (
          <button
            type="button"
            aria-pressed={!!(props.value & bit)}
            onClick={() => props.onChange(props.value ^ bit)}
          >
            <Show when={props.value & bit}>
              <Symbol size={18}>check</Symbol>
            </Show>
            {names()[name as TeamPermission]}
          </button>
        )}
      </For>
    </Choices>
  );
}
