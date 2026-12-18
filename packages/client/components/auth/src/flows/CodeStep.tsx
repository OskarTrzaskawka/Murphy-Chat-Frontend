import { Match, Show, Switch, createSignal, onCleanup } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useApi, useClientLifecycle } from "@murphy/client";
import { errorType } from "@murphy/i18n/errors";
import { useInstance } from "@murphy/instance";
import { useModals } from "@murphy/modal";
import { Button, Symbol } from "@murphy/ui";

import { FlowTitle } from "./Flow";
import { Form } from "./Form";
import { MailProvider } from "./MailProvider";

const CODE_LENGTH = 6;
/** How long a code works, in seconds. The server decides, this only shows it */
const CODE_LIFETIME = 5 * 60;
/** Seconds to wait before another code can be sent */
const RESEND_DELAY = 30;

interface Props {
  email: string;

  /**
   * Whether a code is already on its way
   */
  sent: boolean;

  onBack: () => void;

  /**
   * Called after logging in, for pages that don't go on by themselves
   */
  onDone?: () => void;
}

/**
 * Last step of signing up: the code from the email
 */
export function CodeStep(props: Props) {
  const { t } = useLingui();
  const api = useApi();
  const modals = useModals();
  const { config } = useInstance();
  const { login } = useClientLifecycle();

  let form!: HTMLDivElement;
  const [code, setCode] = createSignal("");
  const [now, setNow] = createSignal(Date.now());
  // eslint-disable-next-line solid/reactivity
  const [sentAt, setSentAt] = createSignal(props.sent ? Date.now() : 0);

  const timer = setInterval(() => setNow(Date.now()), 1000);
  onCleanup(() => clearInterval(timer));

  const age = () => Math.max(0, Math.floor((now() - sentAt()) / 1000));
  const left = () => Math.max(0, CODE_LIFETIME - age());
  const clock = () =>
    `${Math.floor(left() / 60)}:${(left() % 60).toString().padStart(2, "0")}`;

  async function confirm() {
    const { ticket } = (await api
      .post("/auth/account/verify_code", { email: props.email, code: code() })
      .catch((error) => {
        setCode("");
        throw errorType(error) === "InvalidToken"
          ? new Error(
              t`This code is wrong or has expired. If you got several emails, use the newest one. If you have already confirmed your email, go back and log in.`,
            )
          : error;
      })) as { ticket: { token: string } };

    // the code is used up now, so trying it again could never work
    await login({ mfa_ticket: ticket.token }, modals).catch((error) => {
      console.error("Confirmed, but could not log in:", error);
      setCode("");
      throw new Error(
        t`Your email is confirmed. Go back and log in with your password.`,
      );
    });
    props.onDone?.();
  }

  async function send(data: FormData) {
    await api.post("/auth/account/reverify", {
      email: props.email,
      captcha: data.get("captcha") as string,
    });
    setCode("");
    setSentAt(Date.now());
    setNow(Date.now());
  }

  function onInput(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, CODE_LENGTH);
    setCode(digits);
    if (digits.length === CODE_LENGTH)
      form.querySelector("form")?.requestSubmit();
  }

  return (
    <>
      <FlowTitle
        subtitle={
          <Show
            when={sentAt()}
            fallback={
              <Trans>
                Confirm {props.email} to start using your account. We'll send
                you a code.
              </Trans>
            }
          >
            <Trans>We sent a 6-digit code to {props.email}.</Trans>
          </Show>
        }
      >
        <Trans>Confirm your email</Trans>
      </FlowTitle>
      <Show when={sentAt()}>
        <div ref={form}>
          <Form onSubmit={confirm}>
            <CodeInput
              autofocus
              required
              aria-label={t`Code from the email`}
              inputmode="numeric"
              autocomplete="one-time-code"
              placeholder="000000"
              maxLength={CODE_LENGTH + 4}
              value={code()}
              onInput={(e) => {
                onInput(e.currentTarget.value);
                e.currentTarget.value = code();
              }}
            />
            <Timer role="timer">
              <Show
                when={left()}
                fallback={<Trans>This code has expired. Get a new one.</Trans>}
              >
                <Trans>The code works for another {clock()}.</Trans>
              </Show>
            </Timer>
            <Button
              type="submit"
              size="md"
              isDisabled={code().length !== CODE_LENGTH}
            >
              <Trans>Confirm</Trans>
            </Button>
          </Form>
        </div>
      </Show>
      <Form onSubmit={send} captcha={config.features.captcha.key}>
        <Button
          type="submit"
          size="md"
          variant={sentAt() && left() ? "tonal" : "filled"}
          isDisabled={!!sentAt() && age() < RESEND_DELAY}
        >
          <Switch fallback={<Trans>Send a new code</Trans>}>
            <Match when={!sentAt()}>
              <Trans>Send the code</Trans>
            </Match>
            <Match when={age() < RESEND_DELAY}>
              <Trans>Send a new code in {RESEND_DELAY - age()} s</Trans>
            </Match>
          </Switch>
        </Button>
      </Form>
      <Footer>
        <Button variant="text" onPress={() => props.onBack()}>
          <Symbol size={18}>arrow_back</Symbol> <Trans>Back</Trans>
        </Button>
        <Show when={sentAt()}>
          <MailProvider email={props.email} />
        </Show>
      </Footer>
      <Note>
        <Trans>
          Accounts that aren't confirmed within 14 days are deleted.
        </Trans>
      </Note>
    </>
  );
}

const CodeInput = styled("input", {
  base: {
    width: "100%",
    height: "76px",
    paddingInline: "16px",
    // the spacing after the last digit would push the code off centre
    paddingInlineStart: "calc(16px + 0.4em)",
    border: "2px solid transparent",
    borderRadius: "var(--borderRadius-lg)",
    outline: "none",
    font: "inherit",
    fontSize: "2.1rem",
    fontWeight: 800,
    fontVariantNumeric: "tabular-nums",
    letterSpacing: "0.4em",
    textAlign: "center",
    color: "var(--md-sys-color-on-surface)",
    background: "var(--md-sys-color-surface-container-high)",

    _focus: { borderColor: "var(--md-sys-color-primary)" },
    _placeholder: { color: "var(--md-sys-color-outline-variant)" },
  },
});

const Timer = styled("p", {
  base: {
    margin: 0,
    textAlign: "center",
    fontSize: "0.9rem",
    fontVariantNumeric: "tabular-nums",
    color: "var(--md-sys-color-on-surface-variant)",
  },
});

const Footer = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "8px",

    "& button": { gap: "4px" },
  },
});

const Note = styled("p", {
  base: {
    margin: 0,
    textAlign: "center",
    fontSize: "0.82rem",
    color: "var(--md-sys-color-on-surface-variant)",
  },
});
