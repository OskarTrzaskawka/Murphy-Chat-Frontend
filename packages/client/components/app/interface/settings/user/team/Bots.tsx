import { createSignal, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { useQuery } from "@tanstack/solid-query";

import type { BotDecision, TeamBot } from "@murphy/lib/team";
import { Button, CircularProgress, Column } from "@murphy/ui";

import { Section } from "../../_layout/Section";
import { usePermissionList } from "../../channel/permissions/permissionList";
import { useBotCategoryNames } from "../bots/categoryNames";

import {
  Buttons,
  Card,
  Empty,
  Facts,
  Person,
  Search,
  timeOf,
  useTeamAction,
  useTeamApi,
  When,
} from "./shared";

/** What a bot that destroys servers needs */
const DANGEROUS = new Set([
  "ManageChannel",
  "ManageServer",
  "ManagePermissions",
  "ManageRole",
  "KickMembers",
  "BanMembers",
  "TimeoutMembers",
  "AssignRoles",
  "ManageMessages",
  "ManageWebhooks",
  "MentionEveryone",
]);

/**
 * Check bots before they get into the public list
 */
export function TeamBots() {
  const { t } = useLingui();
  const api = useTeamApi();
  const [id, setId] = createSignal<string>();

  const waiting = useQuery(() => ({
    queryKey: ["team-bots"],
    queryFn: () => api().bots(),
  }));
  const found = useQuery(() => ({
    queryKey: ["team-bot", id()],
    queryFn: () => api().bot(id()!),
    enabled: !!id(),
    retry: false,
  }));

  return (
    <Column gap="lg">
      <Section title={<Trans>Waiting for a check</Trans>} plain>
        <Show when={waiting.data} fallback={<CircularProgress />}>
          {(bots) => (
            <Column>
              <For
                each={bots()}
                fallback={
                  <Empty>
                    <Trans>Nothing to do, every bot has been checked.</Trans>
                  </Empty>
                }
              >
                {(bot) => <BotCard bot={bot} />}
              </For>
            </Column>
          )}
        </Show>
      </Section>

      <Section
        title={<Trans>Look up any bot</Trans>}
        description={
          <Trans>
            For example when somebody reports a bot that raids servers.
          </Trans>
        }
        plain
      >
        <Column>
          <Search label={t`Id of the bot`} onSearch={setId} />
          <Show when={found.isError}>
            <Empty>
              <Trans>There is no bot with this id.</Trans>
            </Empty>
          </Show>
          <Show when={id() ? found.data : undefined}>
            {(bot) => <BotCard bot={bot()} />}
          </Show>
        </Column>
      </Section>
    </Column>
  );
}

function BotCard(props: { bot: TeamBot }) {
  const { t } = useLingui();
  const api = useTeamApi();
  const { run, busy } = useTeamAction();
  const [reason, setReason] = createSignal("");
  const { Permissions } = usePermissionList({ context: "Server" });
  const categoryName = useBotCategoryNames();

  const listing = () => props.bot.request ?? props.bot.listing;
  const dangers = () =>
    Permissions.filter(
      ({ key, value }) =>
        DANGEROUS.has(key) && BigInt(props.bot.permissions) & value,
    );

  const decide = (decision: BotDecision) =>
    void run(
      (ticket) =>
        api().decide(props.bot.person._id, decision, reason().trim(), ticket),
      { confirm: decision === "ShutDown" },
    );
  const silent = () => busy() || !reason().trim();

  return (
    <Card>
      <Person person={props.bot.person}>
        <small>{props.bot.person._id}</small>
      </Person>

      <Show when={listing()}>
        {(listing) => (
          <>
            <blockquote>{listing().description}</blockquote>
            <Facts>
              <li>{categoryName(listing().category)}</li>
              <For each={listing().languages}>{(code) => <li>{code}</li>}</For>
              <For each={listing().tags}>{(tag) => <li>#{tag}</li>}</For>
            </Facts>
          </>
        )}
      </Show>

      <Facts>
        <li>
          <Trans>Servers: {props.bot.servers}</Trans>
        </li>
        <li>
          <Trans>Made</Trans> <When time={timeOf(props.bot.person._id)} />
        </li>
        <Show when={props.bot.verified}>
          <li data-good>
            <Trans>Checked</Trans>
          </li>
        </Show>
        <Show when={props.bot.listed}>
          <li data-good>
            <Trans>In the list</Trans>
          </li>
        </Show>
      </Facts>

      <div>
        <p>
          <strong>
            {dangers().length ? (
              <Trans>It asks for permissions that can destroy a server:</Trans>
            ) : (
              <Trans>It doesn't ask for dangerous permissions.</Trans>
            )}
          </strong>
        </p>
        <Facts style={{ "margin-top": "8px" }}>
          <For each={dangers()}>
            {({ title }) => <li data-danger>{title}</li>}
          </For>
        </Facts>
      </div>

      <div>
        <p>
          <strong>
            <Trans>Owner</Trans>
          </strong>
        </p>
        <Person person={props.bot.owner}>
          <small>
            <Trans>Bots: {props.bot.owner_bots}</Trans> ·{" "}
            <Trans>here since</Trans>{" "}
            <When time={timeOf(props.bot.owner._id)} />
          </small>
        </Person>
      </div>

      <textarea
        rows={2}
        maxlength={500}
        aria-label={t`Reason, the owner will read it`}
        placeholder={t`Reason, the owner will read it`}
        value={reason()}
        onInput={(event) => setReason(event.currentTarget.value)}
      />
      <Buttons>
        <Show when={props.bot.request}>
          <Button isDisabled={busy()} onPress={() => decide("Approve")}>
            <Trans>Let it in</Trans>
          </Button>
          <Button
            variant="tonal"
            isDisabled={silent()}
            onPress={() => decide("Reject")}
          >
            <Trans>Turn it down</Trans>
          </Button>
        </Show>
        <Show when={props.bot.verified || props.bot.listed}>
          <Button
            variant="tonal"
            isDisabled={silent()}
            onPress={() => decide("Revoke")}
          >
            <Trans>Take it out of the list</Trans>
          </Button>
        </Show>
        <Button
          variant="_error"
          isDisabled={silent()}
          onPress={() => decide("ShutDown")}
        >
          <Trans>Delete the bot from every server</Trans>
        </Button>
      </Buttons>
    </Card>
  );
}
