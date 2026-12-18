import { createSignal, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { useQuery, useQueryClient } from "@tanstack/solid-query";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { useTime } from "@murphy/i18n";
import type { Server } from "@murphy/lib";
import {
  type ServerEvent,
  deleteEvent,
  fetchEvents,
  fromLocalInput,
  saveEvent,
  setGoing,
  toLocalInput,
} from "@murphy/lib/planned";
import { Markdown } from "@murphy/markdown";
import { useNavigate } from "@murphy/routing";
import {
  type DialogProps,
  Button,
  CircularProgress,
  Column,
  Dialog,
  Symbol,
  TextField,
} from "@murphy/ui";

import { useModals } from "..";
import type { Modals } from "../types";
import { DateTimeField, FieldLabel, SelectField } from "./plannedFields";

const HOUR = 60 * 60_000;

/**
 * What is planned in a server
 */
export function ServerEventsModal(
  props: DialogProps & Modals & { type: "server_events" },
) {
  const client = useClient();
  const queries = useQueryClient();
  const [editing, setEditing] = createSignal<ServerEvent | "new">();

  const query = useQuery(() => ({
    queryKey: ["events", props.server.id],
    queryFn: () => fetchEvents(client(), props.server),
    retry: false,
  }));
  const refresh = () =>
    queries.invalidateQueries({ queryKey: ["events", props.server.id] });

  return (
    <Dialog
      minWidth={460}
      show={props.show}
      onClose={props.onClose}
      title={<Trans>Events</Trans>}
      actions={editing() ? [] : [{ text: <Trans>Close</Trans> }]}
    >
      <Show
        when={!editing()}
        fallback={
          <EventForm
            server={props.server}
            event={editing() === "new" ? undefined : (editing() as ServerEvent)}
            onDone={(changed) => {
              if (changed) void refresh();
              setEditing();
            }}
          />
        }
      >
        <Column>
          <Show when={props.server.havePermission("ManageServer")}>
            <Button onPress={() => setEditing("new")}>
              <Symbol>add</Symbol>
              <Trans>Plan an event</Trans>
            </Button>
          </Show>
          <Show when={query.data} fallback={<CircularProgress />}>
            {(events) => (
              <For
                each={events()}
                fallback={
                  <p>
                    <Trans>Nothing is planned.</Trans>
                  </p>
                }
              >
                {(event) => (
                  <EventCard
                    event={event}
                    server={props.server}
                    onEdit={() => setEditing(event)}
                    onChange={() => void refresh()}
                    onLeave={() => props.onClose()}
                  />
                )}
              </For>
            )}
          </Show>
        </Column>
      </Show>
    </Dialog>
  );
}

function EventCard(props: {
  event: ServerEvent;
  server: Server;
  onEdit: () => void;
  onChange: () => void;
  onLeave: () => void;
}) {
  const client = useClient();
  const dayjs = useTime();
  const navigate = useNavigate();
  const { showError } = useModals();
  const [sure, setSure] = createSignal(false);

  const channel = () => client().channels.get(props.event.channel ?? "");
  const running = () => props.event.starts_at <= Date.now();

  const change = (action: Promise<unknown>) =>
    void action.then(props.onChange).catch(showError);

  return (
    <Card>
      <time dateTime={new Date(props.event.starts_at).toISOString()}>
        <Symbol size={18}>event</Symbol>
        <Show
          when={!running()}
          fallback={
            <b>
              <Trans>Happening now</Trans>
            </b>
          }
        >
          {dayjs(props.event.starts_at).format("LLLL")}
        </Show>
        <Show when={props.event.weekly}>
          <span>
            <Symbol size={16}>event_repeat</Symbol>
            <Trans>Every week</Trans>
          </span>
        </Show>
      </time>
      <h3>{props.event.name}</h3>
      <Show when={props.event.description}>
        <Markdown content={props.event.description} />
      </Show>
      <Show when={channel() ?? props.event.place}>
        <Place
          type="button"
          disabled={!channel()}
          onClick={() => {
            navigate(channel()!.path);
            props.onLeave();
          }}
        >
          <Symbol size={18}>{channel() ? "grid_3x3" : "location_on"}</Symbol>
          {channel()?.name ?? props.event.place}
        </Place>
      </Show>
      <footer>
        <Button
          size="sm"
          variant={props.event.going ? "filled" : "tonal"}
          onPress={() =>
            change(setGoing(client(), props.event, !props.event.going))
          }
        >
          <Symbol fill={props.event.going}>notifications</Symbol>
          <Show when={props.event.going} fallback={<Trans>Remind me</Trans>}>
            <Trans>I'll be there</Trans>
          </Show>
        </Button>
        <small>
          <Symbol size={16}>group</Symbol> {props.event.interested}
        </small>
        <Show when={props.server.havePermission("ManageServer")}>
          <span />
          <Button size="sm" variant="text" onPress={props.onEdit}>
            <Trans>Edit</Trans>
          </Button>
          <Button
            size="sm"
            variant="text"
            onPress={() =>
              sure()
                ? change(deleteEvent(client(), props.event))
                : setSure(true)
            }
          >
            <Show when={sure()} fallback={<Trans>Delete</Trans>}>
              <Trans>Really delete?</Trans>
            </Show>
          </Button>
        </Show>
      </footer>
    </Card>
  );
}

function EventForm(props: {
  server: Server;
  event?: ServerEvent;
  onDone: (changed: boolean) => void;
}) {
  const { t } = useLingui();
  const client = useClient();
  const { showError } = useModals();

  // the next full hour, at least an hour away
  const soon = Math.ceil((Date.now() + HOUR) / HOUR) * HOUR;
  /* eslint-disable solid/reactivity -- the form starts with what is saved */
  const before = props.event;
  /* eslint-enable solid/reactivity */
  const [name, setName] = createSignal(before?.name ?? "");
  const [text, setText] = createSignal(before?.description ?? "");
  const [start, setStart] = createSignal(
    toLocalInput(before?.starts_at ?? soon),
  );
  const [end, setEnd] = createSignal(
    before?.ends_at ? toLocalInput(before.ends_at) : "",
  );
  const [channel, setChannel] = createSignal(before?.channel ?? "");
  const [place, setPlace] = createSignal(before?.place ?? "");
  const [weekly, setWeekly] = createSignal(before?.weekly ?? false);
  const [busy, setBusy] = createSignal(false);

  const valid = () => {
    const starts = fromLocalInput(start());
    return (
      !!name().trim() &&
      !Number.isNaN(starts) &&
      (!!before || starts > Date.now()) &&
      (!end() || fromLocalInput(end()) > starts)
    );
  };

  async function save() {
    setBusy(true);
    try {
      await saveEvent(
        client(),
        props.server,
        {
          name: name().trim(),
          description: text().trim(),
          starts_at: fromLocalInput(start()),
          ends_at: end() ? fromLocalInput(end()) : undefined,
          channel: channel() || undefined,
          place: channel() ? undefined : place().trim() || undefined,
          weekly: weekly(),
        },
        before?._id,
      );
      props.onDone(true);
    } catch (error) {
      showError(error);
    }
    setBusy(false);
  }

  return (
    <Column>
      <TextField
        autofocus
        maxlength={100}
        counter
        label={t`What is happening?`}
        value={name()}
        onInput={(event) => setName(event.currentTarget.value)}
      />
      <DateTimeField label={t`Starts`} value={start()} onChange={setStart} />
      <DateTimeField
        label={t`Ends (optional)`}
        value={end()}
        onChange={setEnd}
      />
      <SelectField label={t`Where?`} value={channel()} onChange={setChannel}>
        <option value="">{t`Somewhere else`}</option>
        <For each={props.server.channels}>
          {(channel) => <option value={channel.id}>#{channel.name}</option>}
        </For>
      </SelectField>
      <Show when={!channel()}>
        <TextField
          maxlength={100}
          label={t`Place or link (optional)`}
          value={place()}
          onInput={(event) => setPlace(event.currentTarget.value)}
        />
      </Show>
      <TextField
        autosize
        min-rows={3}
        maxlength={1000}
        counter
        label={t`Description (optional)`}
        value={text()}
        onInput={(event) => setText(event.currentTarget.value)}
      />
      <FieldLabel row>
        <input
          type="checkbox"
          checked={weekly()}
          onChange={(event) => setWeekly(event.currentTarget.checked)}
        />
        <Trans>Every week</Trans>
      </FieldLabel>
      <Buttons>
        <Button variant="text" onPress={() => props.onDone(false)}>
          <Trans>Cancel</Trans>
        </Button>
        <Button isDisabled={!valid() || busy()} onPress={() => void save()}>
          <Trans>Save</Trans>
        </Button>
      </Buttons>
    </Column>
  );
}

const Card = styled("article", {
  base: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    padding: "16px",
    borderRadius: "var(--borderRadius-xl)",
    color: "var(--md-sys-color-on-surface)",
    background: "var(--md-sys-color-surface-container-high)",
    "& time": {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: "6px",
      fontSize: "0.85rem",
      color: "var(--md-sys-color-primary)",
      "& span": { display: "flex", alignItems: "center", gap: "4px" },
    },
    "& h3": { fontSize: "1.15rem", fontWeight: 700, overflowWrap: "anywhere" },
    "& footer": {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: "8px",
      marginTop: "4px",
      "& > span": { flexGrow: 1 },
      "& small": { display: "flex", alignItems: "center", gap: "4px" },
    },
  },
});

const Place = styled("button", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    width: "fit-content",
    maxWidth: "100%",
    textAlign: "start",
    overflowWrap: "anywhere",
    color: "inherit",
    cursor: "pointer",
    _disabled: { cursor: "default" },
  },
});

const Buttons = styled("div", {
  base: { display: "flex", justifyContent: "flex-end", gap: "8px" },
});
