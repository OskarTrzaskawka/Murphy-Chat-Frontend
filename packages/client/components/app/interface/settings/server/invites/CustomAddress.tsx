import { createSignal, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { errorType } from "@murphy/i18n/errors";
import { useInstance } from "@murphy/instance";
import type { Server } from "@murphy/lib";
import { removeAddress, setAddress } from "@murphy/lib/discover";
import { useModals } from "@murphy/modal";
import { getInviteLink } from "@murphy/modal/modals/CreateInvite";
import { Button, Symbol, useSnackbar } from "@murphy/ui";

import { Section } from "../../_layout/Section";
import { Fields } from "../listing/styles";

/**
 * Address that people choose themselves and that never expires, part of Premium
 * for servers
 */
export function CustomAddress(props: { server: Server }) {
  const { t } = useLingui();
  const client = useClient();
  const instance = useInstance();
  const snackbar = useSnackbar();
  const { showError } = useModals();

  // eslint-disable-next-line solid/reactivity
  const [text, setText] = createSignal(props.server.address ?? "");
  const [busy, setBusy] = createSignal(false);
  const [problem, setProblem] = createSignal<string>();

  const prefix = () => getInviteLink("", instance).replace(/^https?:\/\//, "");
  const link = () => getInviteLink(props.server.address!, instance);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setProblem();
    try {
      await action();
    } catch (error) {
      switch (errorType(error)) {
        case "AddressTaken":
          setProblem(t`Another server already has this address.`);
          break;
        case "InvalidProperty":
          setProblem(
            t`Use 3 to 32 small letters, digits or hyphens. Some names are reserved.`,
          );
          break;
        default:
          showError(error);
      }
    }
    setBusy(false);
  }

  return (
    <Section
      title={<Trans>Your own address</Trans>}
      description={
        <Trans>
          Works like an invite that never expires, for as long as the server has
          Premium. Without it, the address rests but stays yours.
        </Trans>
      }
      plain
    >
      <Fields>
        <Address>
          <span>{prefix()}</span>
          <input
            aria-label={t`Your own address`}
            maxlength={32}
            spellcheck={false}
            autocapitalize="none"
            disabled={!props.server.hasPremium}
            value={text()}
            onInput={(event) => {
              setProblem();
              const value = event.currentTarget.value
                .toLowerCase()
                .replace(/\s/g, "-");
              setText((event.currentTarget.value = value));
            }}
          />
        </Address>
        <Show when={problem()}>
          <Problem role="alert">{problem()}</Problem>
        </Show>
        <div>
          <Show
            when={props.server.hasPremium}
            fallback={
              <Locked>
                <Symbol size={20}>lock</Symbol>
                <Trans>The owner needs Murphy Premium</Trans>
              </Locked>
            }
          >
            <Button
              isDisabled={
                busy() ||
                text().length < 3 ||
                text() === (props.server.address ?? "")
              }
              onPress={() =>
                run(() => setAddress(client(), props.server.id, text()))
              }
            >
              <Trans>Save</Trans>
            </Button>
          </Show>
          <Show when={props.server.address}>
            <Show when={props.server.hasPremium}>
              <Button
                variant="tonal"
                onPress={() => {
                  void navigator.clipboard.writeText(link());
                  snackbar.show({ message: t`Copied`, closeable: true });
                }}
              >
                <Symbol size={20}>content_copy</Symbol>
                <Trans>Copy link</Trans>
              </Button>
            </Show>
            <Button
              variant="text"
              isDisabled={busy()}
              onPress={() =>
                run(async () => {
                  await removeAddress(client(), props.server.id);
                  setText("");
                })
              }
            >
              <Trans>Remove</Trans>
            </Button>
          </Show>
        </div>
      </Fields>
    </Section>
  );
}

const Address = styled("label", {
  base: {
    "&&": {
      display: "flex",
      alignItems: "center",
      gap: 0,
      overflow: "hidden",
      background: "var(--md-sys-color-surface-container)",
      border: "1px solid var(--md-sys-color-outline-variant)",
      borderRadius: "var(--borderRadius-md)",
    },
    "&:focus-within": { borderColor: "var(--md-sys-color-primary)" },
    "& span": { paddingInlineStart: "14px", whiteSpace: "nowrap" },
    "&& input": {
      flexGrow: 1,
      width: "100%",
      paddingInline: "1px 14px",
      fontWeight: 700,
      border: "none",
      outline: "none !important",
      background: "transparent",
    },
  },
});

const Problem = styled("p", {
  base: { margin: 0, color: "var(--md-sys-color-error)" },
});

const Locked = styled("span", {
  base: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    color: "var(--md-sys-color-on-surface-variant)",
  },
});
