import { Show } from "solid-js";

import { Trans } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { BRAND } from "@murphy/common/lib/brand";
import { useSupportServer } from "@murphy/modal/supportServer";
import { CategoryButton, Column, Symbol } from "@murphy/ui";

/**
 * Feedback
 */
export function Feedback() {
  const openSupportServer = useSupportServer();

  return (
    <Column gap="lg">
      <CategoryButton.Group>
        <Show when={BRAND.supportInvite}>
          <CategoryButton
            action="chevron"
            icon={<Symbol size={22}>forum</Symbol>}
            onClick={openSupportServer}
            description={
              <Trans>Get help, report a bug and meet other people.</Trans>
            }
          >
            <Trans>Murphy Chat server</Trans>
          </CategoryButton>
        </Show>
        <Show when={BRAND.feedbackUrl}>
          <Link
            href={BRAND.feedbackUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <CategoryButton
              action="external"
              icon={<Symbol size={22}>star</Symbol>}
              ignoreClick
              description={<Trans>Suggest a feature or report a bug.</Trans>}
            >
              <Trans>Submit feedback</Trans>
            </CategoryButton>
          </Link>
        </Show>
        <Show when={BRAND.supportUrl}>
          <Link
            href={BRAND.supportUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <CategoryButton
              action="external"
              icon={<Symbol size={22}>support</Symbol>}
              ignoreClick
              description={
                <Trans>Ask the Murphy team for help or share an idea.</Trans>
              }
            >
              <Trans>Contact support</Trans>
            </CategoryButton>
          </Link>
        </Show>
      </CategoryButton.Group>
    </Column>
  );
}

/**
 * Link without decorations
 */
const Link = styled("a", {
  base: {
    textDecoration: "none",
  },
});
