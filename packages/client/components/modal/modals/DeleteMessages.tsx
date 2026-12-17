import { Trans, useLingui } from "@lingui/solid/macro";
import { useMutation } from "@tanstack/solid-query";

import { Dialog, DialogProps, useSnackbar } from "@murphy/ui";

import { useModals } from "..";
import { Modals } from "../types";

/**
 * Modal to delete many messages at once
 */
export function DeleteMessagesModal(
  props: DialogProps & Modals & { type: "delete_messages" },
) {
  const { t } = useLingui();
  const { showError } = useModals();
  const snackbar = useSnackbar();

  const remove = useMutation(() => ({
    mutationFn: async () => {
      await props.channel.deleteMessages(props.ids);
      props.onDelete?.();
      snackbar.show({
        message: t`Deleted messages: ${props.ids.length}`,
        closeable: true,
      });
    },
    onError: showError,
  }));

  return (
    <Dialog
      show={props.show}
      onClose={props.onClose}
      title={<Trans>Delete these messages?</Trans>}
      actions={[
        { text: <Trans>Cancel</Trans> },
        {
          text: <Trans>Delete</Trans>,
          onClick: () => remove.mutateAsync(),
        },
      ]}
      isDisabled={remove.isPending}
    >
      <Trans>
        Messages that will disappear for everybody: {props.ids.length}. You
        can't undo this.
      </Trans>
    </Dialog>
  );
}
