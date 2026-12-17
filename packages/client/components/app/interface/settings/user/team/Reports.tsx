import { createSignal, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { useQuery } from "@tanstack/solid-query";

import type { TeamReport } from "@murphy/lib/team";
import { useReportReasons } from "@murphy/modal/modals/reportReasons";
import { Button, CircularProgress, Column } from "@murphy/ui";

import { Choices } from "./People";
import {
  Buttons,
  Card,
  Empty,
  Facts,
  Person,
  timeOf,
  useTeamAction,
  useTeamApi,
  When,
} from "./shared";

/**
 * Read what people complain about
 */
export function TeamReports() {
  const { t } = useLingui();
  const api = useTeamApi();
  const [status, setStatus] = createSignal<TeamReport["status"]>("Created");
  const query = useQuery(() => ({
    queryKey: ["team-reports", status()],
    queryFn: () => api().reports(status()),
  }));

  const names = () =>
    ({
      Created: t`New`,
      Resolved: t`Solved`,
      Rejected: t`Turned down`,
    }) as const;

  return (
    <Column gap="lg">
      <Choices>
        <For each={Object.entries(names())}>
          {([key, name]) => (
            <button
              type="button"
              aria-pressed={status() === key}
              onClick={() => setStatus(key as TeamReport["status"])}
            >
              {name}
            </button>
          )}
        </For>
      </Choices>
      <Show when={query.data} fallback={<CircularProgress />}>
        {(reports) => (
          <Column>
            <For
              each={reports()}
              fallback={
                <Empty>
                  <Trans>There are no reports here.</Trans>
                </Empty>
              }
            >
              {(report) => <ReportCard report={report} />}
            </For>
          </Column>
        )}
      </Show>
    </Column>
  );
}

function ReportCard(props: { report: TeamReport }) {
  const reasons = useReportReasons();
  const { t } = useLingui();
  const api = useTeamApi();
  const { run, busy } = useTeamAction();
  // eslint-disable-next-line solid/reactivity
  const [notes, setNotes] = createSignal(props.report.notes);

  const kind = () =>
    ({ Message: t`Message`, Server: t`Server`, User: t`Person` })[
      props.report.kind
    ];
  const close = (status: TeamReport["status"]) =>
    void run(() => api().editReport(props.report._id, status, notes().trim()));

  return (
    <Card>
      <Facts>
        <li>{kind()}</li>
        <li data-danger>
          {reasons()[props.report.why as keyof ReturnType<typeof reasons>] ??
            props.report.why}
        </li>
        <li>
          <When time={timeOf(props.report._id)} />
        </li>
        <li>{props.report.target}</li>
      </Facts>
      <Show when={props.report.about}>
        {(person) => (
          <div>
            <p>
              <strong>
                <Trans>It is about</Trans>
              </strong>
            </p>
            <Person person={person()} />
          </div>
        )}
      </Show>
      <Show when={props.report.content}>
        <blockquote>{props.report.content}</blockquote>
      </Show>
      <Show when={props.report.author}>
        {(person) => (
          <div>
            <p>
              <strong>
                <Trans>Reported by</Trans>
              </strong>
            </p>
            <Person person={person()} />
          </div>
        )}
      </Show>
      <Show when={props.report.context}>
        <blockquote>{props.report.context}</blockquote>
      </Show>
      <textarea
        rows={2}
        maxlength={1000}
        aria-label={t`Notes, only for the team`}
        placeholder={t`Notes, only for the team`}
        value={notes()}
        onInput={(event) => setNotes(event.currentTarget.value)}
      />
      <Buttons>
        <Show
          when={props.report.status === "Created"}
          fallback={
            <Button
              variant="tonal"
              isDisabled={busy()}
              onPress={() => close("Created")}
            >
              <Trans>Open it again</Trans>
            </Button>
          }
        >
          <Button isDisabled={busy()} onPress={() => close("Resolved")}>
            <Trans>It is solved</Trans>
          </Button>
          <Button
            variant="tonal"
            isDisabled={busy()}
            onPress={() => close("Rejected")}
          >
            <Trans>Nothing wrong here</Trans>
          </Button>
        </Show>
      </Buttons>
    </Card>
  );
}
