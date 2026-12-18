import { createSignal, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { useQuery, useQueryClient } from "@tanstack/solid-query";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { useError, useTime } from "@murphy/i18n";
import {
  type ScheduledMessage,
  deleteScheduled,
  fetchScheduled,
  fromLocalInput,
  scheduleMessage,
  toLocalInput,
} from "@murphy/lib/planned";
import { useState } from "@murphy/state";
import {
  type DialogProps,
  Button,
  Column,
  Dialog,
  IconButton,
  Symbol,
  useSnackbar,
} from "@murphy/ui";

import { useModals } from "..";
import type { Modals } from "../types";
import { DateTimeField } from "./plannedFields";

const HOUR = 60 * 60_000;

/** At some hour of today, or of another day */
function at(hour: number, days = 0) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.setHours(hour, 0, 0, 0);
}

/**
 * Choose when to send a message, and see what is already waiting
 */
export function ScheduleMessageModal(
  props: DialogProps & Modals & { type: "schedule_message" },
) {
  const { t } = useLingui();
  const client = useClient();
  const dayjs = useTime();
  const state = useState();
  const snackbar = useSnackbar();
  const queries = useQueryClient();
  const { showError } = useModals();

  const text = () => state.draft.getDraft(props.channel.id).content?.trim();
  const [time, setTime] = createSignal(toLocalInput(Date.now() + HOUR));
  const [busy, setBusy] = createSignal(false);

  const query = useQuery(() => ({
    queryKey: ["scheduled"],
    queryFn: () => fetchScheduled(client()),
    retry: false,
  }));
  const refresh = () => queries.invalidateQueries({ queryKey: ["scheduled"] });

  const quick = () =>
    [
      { label: t`In an hour`, time: Date.now() + HOUR },
      { label: t`Today at 18:00`, time: at(18) },
      { label: t`Tomorrow at 8:00`, time: at(8, 1) },
    ].filter(({ time }) => time > Date.now());

  async function plan(when: number) {
    const draft = state.draft.getDraft(props.channel.id);
    setBusy(true);
    try {
      await scheduleMessage(client(), props.channel, {
        content: text()!,
        replies: (draft.replies ?? []).map(({ id, mention }) => ({
          id,
          mention,
        })),
        at: when,
      });
      state.draft.setDraft(props.channel.id, {
        content: "",
        replies: undefined,
      });
      void refresh();
      snackbar.show({
        message: t`It will be sent ${dayjs(when).calendar()}`,
        closeable: true,
      });
      props.onClose();
    } catch (error) {
      showError(error);
    }
    setBusy(false);
  }

  return (
    <Dialog
      minWidth={420}
      show={props.show}
      onClose={props.onClose}
      title={<Trans>Send later</Trans>}
      actions={[{ text: <Trans>Close</Trans> }]}
      isDisabled={busy()}
    >
      <Column>
        <Show when={text()}>
          <Quick>
            <For each={quick()}>
              {(option) => (
                <Button
                  variant="tonal"
                  size="sm"
                  isDisabled={busy()}
                  onPress={() => void plan(option.time)}
                >
                  {option.label}
                </Button>
              )}
            </For>
          </Quick>
          <DateTimeField
            label={t`Another time`}
            value={time()}
            onChange={setTime}
          />
          <Button
            isDisabled={busy() || !(fromLocalInput(time()) > Date.now())}
            onPress={() => void plan(fromLocalInput(time()))}
          >
            <Symbol>schedule_send</Symbol>
            <Trans>Send at this time</Trans>
          </Button>
        </Show>

        <Show
          when={query.data?.length}
          fallback={
            <Show when={!text()}>
              <p>
                <Trans>No messages are waiting.</Trans>
              </p>
            </Show>
          }
        >
          <h3>
            <Trans>Waiting</Trans>
          </h3>
          <For each={query.data}>
            {(message) => (
              <Waiting
                message={message}
                onDelete={() =>
                  void deleteScheduled(client(), message._id)
                    .then(refresh)
                    .catch(showError)
                }
              />
            )}
          </For>
        </Show>
      </Column>
    </Dialog>
  );
}

function Waiting(props: { message: ScheduledMessage; onDelete: () => void }) {
  const { t } = useLingui();
  const client = useClient();
  const dayjs = useTime();
  const translateError = useError();

  const channel = () => client().channels.get(props.message.channel);

  return (
    <Item>
      <div>
        <small>
          <Show when={channel()?.serverId}>#</Show>
          {channel()?.recipient?.displayName ?? channel()?.displayName} ·{" "}
          {dayjs(props.message.at).calendar()}
        </small>
        <p>{props.message.content}</p>
        <Show when={props.message.error}>
          {(type) => (
            <p role="alert">
              <Trans>Not sent:</Trans> {translateError({ type: type() })}
            </p>
          )}
        </Show>
      </div>
      <IconButton onPress={props.onDelete} aria-label={t`Delete`}>
        <Symbol>delete</Symbol>
      </IconButton>
    </Item>
  );
}

const Quick = styled("div", {
  base: { display: "flex", flexWrap: "wrap", gap: "8px" },
});

const Item = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 8px 10px 16px",
    borderRadius: "var(--borderRadius-lg)",
    background: "var(--md-sys-color-surface-container-high)",
    "& > div": { flexGrow: 1, minWidth: 0 },
    "& small": { color: "var(--md-sys-color-on-surface-variant)" },
    "& p": {
      overflowWrap: "anywhere",
      lineClamp: 3,
    },
    "& [role=alert]": {
      fontSize: "0.85rem",
      color: "var(--md-sys-color-error)",
    },
  },
});
