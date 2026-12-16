import { createMemo, For, Show } from "solid-js";

import { Trans } from "@lingui/solid/macro";

import { useClient } from "@murphy/client";
import { useInstance } from "@murphy/instance";
import { useModals } from "@murphy/modal";
import { Avatar, Button, CategoryButton, Symbol } from "@murphy/ui";

import { Section } from "../_layout/Section";

/**
 * Blocked people and documents about personal data
 */
export function Privacy() {
  const client = useClient();
  const { showError } = useModals();
  const { config } = useInstance();
  const links = () => config.features.legal_links;

  const blocked = createMemo(() =>
    client()
      .users.filter((user) => user.relationship === "Blocked")
      .sort((a, b) => a.displayName.localeCompare(b.displayName)),
  );

  return (
    <div>
      <Section
        title={<Trans>Blocked people</Trans>}
        description={
          <Trans>
            They can't message you or add you as a friend. To block someone,
            open the menu on their profile.
          </Trans>
        }
      >
        <For
          each={blocked()}
          fallback={
            <CategoryButton icon={<Symbol>sentiment_satisfied</Symbol>}>
              <Trans>You haven't blocked anyone</Trans>
            </CategoryButton>
          }
        >
          {(user) => (
            <CategoryButton
              icon={<Avatar size={38} src={user.avatarURL} />}
              iconBackground={false}
              description={`${user.username}#${user.discriminator}`}
              action={
                <Button
                  size="sm"
                  variant="tonal"
                  onPress={() => user.unblockUser().catch(showError)}
                >
                  <Trans>Unblock</Trans>
                </Button>
              }
            >
              {user.displayName}
            </CategoryButton>
          )}
        </For>
      </Section>

      <Show when={links()?.privacy_policy || links()?.terms_of_service}>
        <Section title={<Trans>Documents</Trans>}>
          <Show when={links()?.privacy_policy}>
            {(url) => (
              <CategoryButton
                icon={<Symbol>policy</Symbol>}
                action="external"
                onClick={() => window.open(url(), "_blank", "noopener")}
              >
                <Trans>Privacy policy</Trans>
              </CategoryButton>
            )}
          </Show>
          <Show when={links()?.terms_of_service}>
            {(url) => (
              <CategoryButton
                icon={<Symbol>gavel</Symbol>}
                action="external"
                onClick={() => window.open(url(), "_blank", "noopener")}
              >
                <Trans>Terms</Trans>
              </CategoryButton>
            )}
          </Show>
        </Section>
      </Show>
    </div>
  );
}
