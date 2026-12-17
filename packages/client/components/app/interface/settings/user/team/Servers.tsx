import { createSignal, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { useQuery } from "@tanstack/solid-query";

import { useClient } from "@murphy/client";
import { File } from "@murphy/lib";
import type { TeamServer } from "@murphy/lib/team";
import { Avatar, Button, CircularProgress, Column, Row } from "@murphy/ui";

import {
  Buttons,
  Card,
  Empty,
  Facts,
  Search,
  timeOf,
  useTeamAccess,
  useTeamAction,
  useTeamApi,
  When,
} from "./shared";

/**
 * Look servers up, and decide which of them may be in the public list
 */
export function TeamServers() {
  const { t } = useLingui();
  const api = useTeamApi();
  const [text, setText] = createSignal<string>();
  const query = useQuery(() => ({
    queryKey: ["team-servers", text()],
    queryFn: () => api().searchServers(text()!),
    enabled: !!text(),
  }));

  return (
    <Column gap="lg">
      <Search label={t`Name or id of the server`} onSearch={setText} />
      <Show when={text()}>
        <Show when={query.data} fallback={<CircularProgress />}>
          {(servers) => (
            <Column>
              <For
                each={servers()}
                fallback={
                  <Empty>
                    <Trans>No server has this name or id.</Trans>
                  </Empty>
                }
              >
                {(server) => <ServerCard server={server} />}
              </For>
            </Column>
          )}
        </Show>
      </Show>
    </Column>
  );
}

function ServerCard(props: { server: TeamServer }) {
  const { t } = useLingui();
  const client = useClient();
  const access = useTeamAccess();
  const api = useTeamApi();
  const { run, busy } = useTeamAction();
  const [reason, setReason] = createSignal("");

  return (
    <Card>
      <Row align gap="md">
        <Avatar
          size={44}
          shape="rounded-square"
          src={
            props.server.icon &&
            new File(client(), props.server.icon).createFileURL()
          }
          fallback={props.server.name}
        />
        <strong>{props.server.name}</strong>
      </Row>
      <Show when={props.server.description}>
        <p>{props.server.description}</p>
      </Show>
      <Facts>
        <li>{props.server._id}</li>
        <li>
          <Trans>Members: {props.server.members}</Trans>
        </li>
        <li>
          <Trans>Made</Trans> <When time={timeOf(props.server._id)} />
        </li>
        <Show when={props.server.official}>
          <li data-good>
            <Trans>Official</Trans>
          </li>
        </Show>
        <Show when={props.server.listed}>
          <li data-good>
            <Trans>In the list</Trans>
          </li>
        </Show>
        <Show when={props.server.banned_from_list}>
          <li data-danger>
            <Trans>May not be in the list</Trans>
          </li>
        </Show>
      </Facts>
      <input
        maxlength={300}
        aria-label={t`Reason, only for the log`}
        placeholder={t`Reason, only for the log`}
        onInput={(event) => setReason(event.currentTarget.value)}
      />
      <Buttons>
        <Button
          variant="tonal"
          isDisabled={busy()}
          onPress={() =>
            void run(() =>
              api().editServer(props.server._id, {
                banned_from_list: !props.server.banned_from_list,
                reason: reason().trim() || undefined,
              }),
            )
          }
        >
          {props.server.banned_from_list ? (
            <Trans>Let it back into the list</Trans>
          ) : (
            <Trans>Keep it out of the list</Trans>
          )}
        </Button>
        <Show when={access.data?.owner}>
          <Button
            variant="text"
            isDisabled={busy()}
            onPress={() =>
              void run(() =>
                api().editServer(props.server._id, {
                  official: !props.server.official,
                }),
              )
            }
          >
            {props.server.official ? (
              <Trans>Not official any more</Trans>
            ) : (
              <Trans>Mark as official</Trans>
            )}
          </Button>
          <Show when={!props.server.official}>
            <Button
              variant="_error"
              isDisabled={busy() || reason().trim().length < 3}
              onPress={() =>
                void run(
                  (ticket) =>
                    api().deleteServer(
                      props.server._id,
                      reason().trim(),
                      ticket,
                    ),
                  { confirm: true },
                )
              }
            >
              <Trans>Delete the server for everybody</Trans>
            </Button>
          </Show>
        </Show>
      </Buttons>
    </Card>
  );
}
