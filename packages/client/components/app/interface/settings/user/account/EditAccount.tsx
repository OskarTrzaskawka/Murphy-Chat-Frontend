import { Trans } from "@lingui/solid/macro";
import { useClient, useClientLifecycle } from "@murphy/client";
import { useModals } from "@murphy/modal";
import { CategoryButton, Row, Symbol } from "@murphy/ui";
import { createSignal, Show } from "solid-js";

/**
 * Edit account details
 */
export function EditAccount(props: { onClose?: () => void }) {
  const client = useClient();
  const { openModal } = useModals();
  const { stow } = useClientLifecycle();
  const [email, setEmail] = createSignal("•••••••••••@•••••••••••");

  return (
    <CategoryButton.Group>
      <CategoryButton
        action="chevron"
        onClick={() => {
          props.onClose?.();
          stow();
        }}
        icon={<Symbol size={22}>group_add</Symbol>}
        description={
          <Trans>Add an additional account login for fast-switching</Trans>
        }
      >
        <Trans>Add an account</Trans>
      </CategoryButton>
      <CategoryButton
        action="chevron"
        onClick={() =>
          openModal({
            type: "edit_username",
            client: client(),
          })
        }
        icon={<Symbol size={22}>alternate_email</Symbol>}
        description={client().user?.username}
      >
        <Trans>Username</Trans>
      </CategoryButton>
      <CategoryButton
        action="chevron"
        onClick={() =>
          openModal({
            type: "edit_email",
            client: client(),
          })
        }
        icon={<Symbol size={22}>mail</Symbol>}
        description={
          <Row>
            {email()}{" "}
            <Show when={email().startsWith("•")}>
              <a
                onClick={(event) => {
                  event.stopPropagation();
                  client().account.fetchEmail().then(setEmail);
                }}
              >
                <Trans>Reveal</Trans>
              </a>
            </Show>
          </Row>
        }
      >
        <Trans>Email</Trans>
      </CategoryButton>
      <CategoryButton
        action="chevron"
        onClick={() =>
          openModal({
            type: "edit_password",
            client: client(),
          })
        }
        icon={<Symbol size={22}>password</Symbol>}
        description={"•••••••••"}
      >
        <Trans>Password</Trans>
      </CategoryButton>
    </CategoryButton.Group>
  );
}
