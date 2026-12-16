import { Show, createSignal } from "solid-js";

import { Trans } from "@lingui/solid/macro";

import { useApi } from "@murphy/client";
import { useInstance } from "@murphy/instance";
import { A } from "@murphy/routing";
import { Button } from "@murphy/ui";

import { FlowTitle } from "./Flow";
import { Fields, Form } from "./Form";
import { MailProvider } from "./MailProvider";

/**
 * Flow for sending password reset
 */
export default function FlowReset() {
  const api = useApi();
  const [sentTo, setSentTo] = createSignal<string>();
  const { config } = useInstance();

  /**
   * Send password reset
   * @param data Form Data
   */
  async function reset(data: FormData) {
    const email = data.get("email") as string;
    const captcha = data.get("captcha") as string;

    await api.post("/auth/account/reset_password", {
      email,
      captcha,
    });

    setSentTo(email);
  }

  return (
    <Show
      when={!sentTo()}
      fallback={
        <>
          <FlowTitle
            subtitle={
              <Trans>
                If {sentTo()} has an account, the link is already on its way.
              </Trans>
            }
          >
            <Trans>Check your email</Trans>
          </FlowTitle>
          <MailProvider email={sentTo()!} />
          <A href="/login/auth">
            <Button variant="text">
              <Trans>Go back to login</Trans>
            </Button>
          </A>
        </>
      }
    >
      <FlowTitle
        subtitle={
          <Trans>We'll email you a secure link to choose a new password.</Trans>
        }
      >
        <Trans>Reset password</Trans>
      </FlowTitle>
      <Form onSubmit={reset} captcha={config.features.captcha.key}>
        <Fields fields={["email"]} />
        <Button type="submit" size="md">
          <Trans>Reset</Trans>
        </Button>
      </Form>
      <A href="/login/auth">
        <Button variant="text">
          <Trans>Go back to login</Trans>
        </Button>
      </A>
    </Show>
  );
}
