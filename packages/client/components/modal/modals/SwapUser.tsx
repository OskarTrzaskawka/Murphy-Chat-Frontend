import { For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClientLifecycle } from "@murphy/client";
import { useState } from "@murphy/state";
import type { Session } from "@murphy/state/stores/Auth";
import {
  Button,
  Dialog,
  DialogProps,
  IconButton,
  Symbol,
  useSnackbar,
} from "@murphy/ui";

import { Modals } from "../types";

import { AccountRow } from "./AccountRow";

/**
 * Switch between the accounts on this device, add one or log one out
 */
export function SwapUserModal(
  props: DialogProps & Modals & { type: "swap_user" },
) {
  const { t } = useLingui();
  const { auth } = useState();
  const { swapAccount, stow, forgetAccount } = useClientLifecycle();
  const snackbar = useSnackbar();

  async function forget(session: Session) {
    const ended = await forgetAccount(session.userId);
    snackbar.show({
      message: ended
        ? t`Logged out`
        : t`Logged out here. Without a connection the session itself stays until you end it in the settings.`,
      closeable: true,
    });
  }

  return (
    <Dialog
      show={props.show}
      onClose={props.onClose}
      title={<Trans>Your accounts</Trans>}
      actions={[{ text: <Trans>Close</Trans> }]}
    >
      <List>
        <Show when={auth.getSession()}>
          {(session) => (
            <li data-current>
              <AccountRow session={session()}>
                <Symbol size={22} fill>
                  check_circle
                </Symbol>
              </AccountRow>
            </li>
          )}
        </Show>
        <For each={auth.getSaved()}>
          {(session) => (
            <li>
              <AccountRow session={session}>
                <Button
                  size="sm"
                  variant="tonal"
                  onPress={() => {
                    props.onClose();
                    swapAccount(session.userId);
                  }}
                >
                  <Trans>Switch</Trans>
                </Button>
                <IconButton
                  size="sm"
                  aria-label={t`Log out of this account`}
                  onPress={() => forget(session)}
                >
                  <Symbol size={20}>logout</Symbol>
                </IconButton>
              </AccountRow>
            </li>
          )}
        </For>
      </List>
      <Show when={auth.getSession()}>
        <Button
          variant="text"
          onPress={() => {
            props.onClose();
            stow();
          }}
        >
          <Symbol size={20}>person_add</Symbol>{" "}
          <Trans>Add an account</Trans>
        </Button>
      </Show>
    </Dialog>
  );
}

const List = styled("ul", {
  base: {
    display: "grid",
    gap: "4px",
    listStyle: "none",
    marginBottom: "8px",

    "& li": {
      display: "flex",
      padding: "10px 12px",
      borderRadius: "var(--borderRadius-lg)",
      background: "var(--md-sys-color-surface-container-high)",
    },
    "& [data-current] .material-symbols": {
      color: "var(--md-sys-color-primary)",
    },
  },
});
