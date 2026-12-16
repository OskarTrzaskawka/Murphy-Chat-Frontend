import { Match, Show, Switch, createSignal } from "solid-js";

import { Trans } from "@lingui/solid/macro";

import { useClientLifecycle } from "@murphy/client";
import { State, TransitionType } from "@murphy/client/Controller";
import { useError } from "@murphy/i18n";
import { errorType } from "@murphy/i18n/errors";
import { useModals } from "@murphy/modal";
import { A, Navigate } from "@murphy/routing";
import { useState } from "@murphy/state";
import { Button, Column, Row, Symbol, Text } from "@murphy/ui";

import { DiscordLogin } from "../DiscordLogin";
import { CodeStep } from "./CodeStep";
import { FlowTitle } from "./Flow";
import { Fields, Form } from "./Form";
import { UsernameField } from "./UsernameField";

/**
 * Flow for logging into an account
 */
export default function FlowLogin() {
  const state = useState();
  const modals = useModals();
  const error = useError();
  /** Set if this account still waits for its code */
  const [pending, setPending] = createSignal<string>();
  const { lifecycle, isLoggedIn, isError, login, selectUsername, logout } =
    useClientLifecycle();

  /**
   * Log into account
   * @param data Form Data
   */
  async function performLogin(data: FormData) {
    const email = data.get("email") as string;
    const password = data.get("password") as string;

    if (!email || !password) return false;
    try {
      return await login({ email, password }, modals);
    } catch (error) {
      if (errorType(error) !== "UnverifiedAccount") throw error;
      setPending(email);
      return false;
    }
  }

  /**
   * Select a new username
   * @param data Form Data
   */
  async function select(data: FormData) {
    const username = data.get("username") as string;
    await selectUsername(username);
  }

  const invalSession = () =>
    (lifecycle.permanentError as { type: string })?.type === "InvalidSession";

  return (
    <>
      <Switch
        fallback={
          <>
            <FlowTitle
              subtitle={
                <Trans>Log in to pick up right where you left off.</Trans>
              }
            >
              <Trans>Welcome back</Trans>
            </FlowTitle>
            <Form onSubmit={performLogin}>
              <Fields fields={["email", "password"]} />
              <Column gap="sm" align class="auth-help-links">
                <A href="/login/reset">
                  <Button variant="text">
                    <Trans>Forgot password?</Trans>
                  </Button>
                </A>
              </Column>
              <Button type="submit" size="md">
                <Trans>Log in</Trans>
              </Button>
              <DiscordLogin />
            </Form>
          </>
        }
      >
        <Match when={isLoggedIn()}>
          <Navigate href={state.auth.popNextPath()} />
        </Match>
        <Match when={pending() && lifecycle.state() === State.Ready}>
          <CodeStep
            sent={false}
            email={pending()!}
            onBack={() => setPending()}
          />
        </Match>
        <Match when={isError()}>
          <FlowTitle subtitle={error(lifecycle.permanentError)}>
            <Show
              when={invalSession()}
              fallback={<Trans>Something went wrong</Trans>}
            >
              <Trans>You've been logged out</Trans>
            </Show>
          </FlowTitle>

          <Show
            when={!invalSession()}
            fallback={
              <Button variant="filled" onPress={logout}>
                <Trans>Log in</Trans>
              </Button>
            }
          >
            <Button
              variant="filled"
              onPress={() =>
                lifecycle.transition({ type: TransitionType.Dismiss })
              }
            >
              <Trans>Try again</Trans>
            </Button>
            <Button variant="text" onPress={logout}>
              <Trans>Delete session</Trans>
            </Button>
          </Show>
        </Match>
        <Match when={lifecycle.state() === State.LoggingIn}>
          {/* the shared bubble shows the loading state */}
          <FlowTitle>
            <Trans>Logging you in…</Trans>
          </FlowTitle>
        </Match>
        <Match when={lifecycle.state() === State.Onboarding}>
          <FlowTitle>
            <Trans>Choose a username</Trans>
          </FlowTitle>

          <Text>
            <Trans>
              Pick a username that you want people to be able to find you by.
              This can be changed later in your user settings.
            </Trans>
          </Text>

          <Form onSubmit={select}>
            <UsernameField />
            <Row align justify>
              <Button
                variant="text"
                onPress={() =>
                  lifecycle.transition({
                    type: TransitionType.Cancel,
                  })
                }
              >
                <Symbol size={18}>arrow_back</Symbol> <Trans>Cancel</Trans>
              </Button>
              <Button type="submit" size="md">
                <Trans>Confirm</Trans>
              </Button>
            </Row>
          </Form>
        </Match>
      </Switch>
    </>
  );
}
