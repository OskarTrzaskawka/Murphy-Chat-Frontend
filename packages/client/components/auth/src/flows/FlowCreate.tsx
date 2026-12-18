import { Trans, useLingui } from "@lingui/solid/macro";
import { Show, createSignal } from "solid-js";
import { styled } from "styled-system/jsx";

import { useApi, useClientLifecycle } from "@murphy/client";
import { useInstance } from "@murphy/instance";
import { useModals } from "@murphy/modal";
import { A, useNavigate, useParams } from "@murphy/routing";
import { Button } from "@murphy/ui";
import { Symbol } from "@murphy/ui/components/utils/Symbol";

import { DiscordLogin } from "../DiscordLogin";
import { CodeStep } from "./CodeStep";
import { FlowTitle } from "./Flow";
import { Fields, Form } from "./Form";
import { UsernameField } from "./UsernameField";

const BackAction = styled("div", {
  base: {
    width: "100%",

    "& a, & button": {
      width: "100%",
    },

    "& button": {
      gap: "4px",
    },
  },
});

/**
 * Reassurance shown while typing an email address to sign up with
 */
function EmailPrivacyHint(props: { url: string }) {
  return (
    <>
      <Symbol size={20}>lock</Symbol>
      <div>
        <strong>
          <Trans>Your email stays private</Trans>
        </strong>
        <p>
          <Trans>
            We only use it to verify your account and help you get back in if
            you're ever locked out. We'll never sell it or send you spam.
          </Trans>
        </p>
        <a
          href={props.url}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1} // redundant for kb nav -> another link in footer
        >
          <Trans>Privacy policy</Trans>
        </a>
      </div>
    </>
  );
}

/**
 * Flow for creating a new account
 */
export default function FlowCreate() {
  const { t } = useLingui();
  const api = useApi();
  const navigate = useNavigate();
  const { code } = useParams();
  const modals = useModals();
  const { login } = useClientLifecycle();
  const { config } = useInstance();
  /** Set once the account waits for its code */
  const [pending, setPending] = createSignal<string>();
  const privacyPolicy = () => config.features.legal_links?.privacy_policy;

  /**
   * Create an account
   * @param data Form Data
   */
  async function create(data: FormData) {
    const email = data.get("email") as string;
    const username = data.get("username") as string;
    const password = data.get("new-password") as string;
    const captcha = data.get("captcha") as string;
    const invite = data.get("invite") as string;

    await api.post("/auth/account/create", {
      email,
      username,
      password,
      captcha,
      ...(invite ? { invite } : {}),
    });

    if (!config.features.email) {
      await login({ email, password }, modals);
      navigate("/login/auth", { replace: true });
    } else {
      setPending(email);
    }
  }

  return (
    <Show
      when={!pending()}
      fallback={
        <CodeStep
          sent
          email={pending()!}
          onBack={() => setPending()}
          // the login page shows the progress and opens the app
          onDone={() => navigate("/login/auth", { replace: true })}
        />
      }
    >
      <FlowTitle
        subtitle={<Trans>Set up your account and make yourself at home.</Trans>}
      >
        <Trans>Join Murphy Chat</Trans>
      </FlowTitle>
      <Form onSubmit={create} captcha={config.features.captcha.key}>
        <Fields
          fields={[
            privacyPolicy()
              ? {
                  field: "email",
                  hint: <EmailPrivacyHint url={privacyPolicy()!} />,
                }
              : "email",
          ]}
        />
        <UsernameField />
        <Fields fields={[{ field: "new-password", label: t`Password` }]} />
        <Show when={config.features.invite_only}>
          <Fields fields={[{ field: "invite", value: code }]} />
        </Show>
        <Button type="submit" size="md">
          <Trans>Create account</Trans>
        </Button>
        <DiscordLogin />
        <BackAction>
          <A href="..">
            <Button variant="text">
              <Symbol size={18}>arrow_back</Symbol> <Trans>Back</Trans>
            </Button>
          </A>
        </BackAction>
      </Form>
    </Show>
  );
}
