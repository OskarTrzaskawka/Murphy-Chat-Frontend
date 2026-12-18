import { createMemo, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";

import { useClient } from "@murphy/client";
import { useInstance } from "@murphy/instance";
import type { UserPrivacy } from "@murphy/lib";
import { useModals } from "@murphy/modal";
import { Avatar, Button, CategoryButton, Symbol } from "@murphy/ui";

import { Section } from "../_layout/Section";

/**
 * Who may get in touch, blocked people and documents about personal data
 */
export function Privacy() {
  const { t } = useLingui();
  const client = useClient();
  const { showError } = useModals();
  const { config } = useInstance();
  const links = () => config.features.legal_links;

  const blocked = createMemo(() =>
    client()
      .users.filter((user) => user.relationship === "Blocked")
      .sort((a, b) => a.displayName.localeCompare(b.displayName)),
  );

  const privacy = (): Required<UserPrivacy> => ({
    messages: "Friends",
    requests: "Everyone",
    ...client().user?.privacy,
  });

  function change(changes: Partial<UserPrivacy>) {
    const next = { ...privacy(), ...changes };
    if (
      next.messages === privacy().messages &&
      next.requests === privacy().requests
    )
      return;
    client().user!.edit({ privacy: next }).catch(showError);
  }

  return (
    <div>
      <Section
        title={<Trans>Private messages</Trans>}
        description={
          <Trans>
            Who may write to you? Whoever you write to first may always answer.
          </Trans>
        }
      >
        <Choice
          value={privacy().messages}
          onChoose={(messages) => change({ messages })}
          options={[
            ["Friends", t`Only friends`],
            ["Mutual", t`Friends and people from your servers`],
            ["Everyone", t`Everyone`],
          ]}
        />
      </Section>

      <Section
        title={<Trans>Friend requests</Trans>}
        description={<Trans>Who may ask to be your friend?</Trans>}
      >
        <Choice
          value={privacy().requests}
          onChoose={(requests) => change({ requests })}
          options={[
            ["Everyone", t`Everyone`],
            ["Mutual", t`Friends of friends and people from your servers`],
            ["Nobody", t`Nobody`],
          ]}
        />
      </Section>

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

/** Rows of which one is chosen */
function Choice<T extends string>(props: {
  value: T;
  options: [T, string][];
  onChoose: (value: T) => void;
}) {
  return (
    <For each={props.options}>
      {([value, label]) => (
        <CategoryButton
          checked={value === props.value}
          icon={
            <Symbol fill={value === props.value}>
              {value === props.value
                ? "radio_button_checked"
                : "radio_button_unchecked"}
            </Symbol>
          }
          onClick={() => props.onChoose(value)}
        >
          {label}
        </CategoryButton>
      )}
    </For>
  );
}
