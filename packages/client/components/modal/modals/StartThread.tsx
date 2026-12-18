import { createSignal, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";

import { useClient } from "@murphy/client";
import { startThread } from "@murphy/lib/threads";
import { useNavigate } from "@murphy/routing";
import { type DialogProps, Column, Dialog, TextField } from "@murphy/ui";

import { useModals } from "..";
import type { Modals } from "../types";

/** Beginning of a message, which makes a good title */
const titleFrom = (text = "") =>
  text
    .replace(/<[^>]+>|[*_`~#>|]/g, "")
    .split("\n")[0]
    .trim()
    .slice(0, 60);

/**
 * Start a thread, or a post if the channel is a forum
 */
export function StartThreadModal(
  props: DialogProps & Modals & { type: "start_thread" },
) {
  const { t } = useLingui();
  const client = useClient();
  const navigate = useNavigate();
  const { showError } = useModals();

  // eslint-disable-next-line solid/reactivity -- only to begin with
  const [title, setTitle] = createSignal(titleFrom(props.message?.content));
  const [text, setText] = createSignal("");
  const [busy, setBusy] = createSignal(false);

  async function create() {
    setBusy(true);
    try {
      const thread = await startThread(
        client(),
        props.channel,
        title().trim(),
        props.message?.id,
      );
      if (text().trim()) await thread.sendMessage(text().trim());
      navigate(thread.path);
      props.onClose();
    } catch (error) {
      showError(error);
    }
    setBusy(false);
  }

  const ready = () =>
    !!title().trim() && (!props.channel.isForum || !!text().trim());

  return (
    <Dialog
      minWidth={420}
      show={props.show}
      onClose={props.onClose}
      title={
        <Show
          when={props.channel.isForum}
          fallback={<Trans>Start a thread</Trans>}
        >
          <Trans>New post</Trans>
        </Show>
      }
      actions={[
        { text: <Trans>Cancel</Trans> },
        {
          text: <Trans>Create</Trans>,
          onClick: () => {
            void create();
            return false;
          },
          isDisabled: !ready() || busy(),
        },
      ]}
      isDisabled={busy()}
    >
      <Column>
        <TextField
          autofocus
          maxlength={100}
          counter
          label={t`Title`}
          value={title()}
          onInput={(event) => setTitle(event.currentTarget.value)}
        />
        <TextField
          autosize
          min-rows={props.channel.isForum ? 5 : 2}
          maxlength={2000}
          label={
            props.channel.isForum ? t`Message` : t`First message (optional)`
          }
          value={text()}
          onInput={(event) => setText(event.currentTarget.value)}
        />
      </Column>
    </Dialog>
  );
}
