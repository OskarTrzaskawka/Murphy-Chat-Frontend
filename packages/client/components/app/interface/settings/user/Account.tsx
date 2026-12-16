import { Trans } from "@lingui/solid/macro";
import { Section } from "../_layout/Section";
import { AccountProtection } from "./account/AccountProtection";
import { EditAccount } from "./account/EditAccount";
import { ManageAccount } from "./account/ManageAccount";
import { MultiFactorAuth } from "./account/MultiFactorAuth";
import { Sessions } from "./Sessions";

/**
 * Account Page
 */
export function MyAccount(props: { onClose?: () => void }) {
  return (
    <div>
      <AccountProtection />
      <Section title={<Trans>Login details</Trans>} plain>
        <EditAccount onClose={props.onClose} />
      </Section>
      <Section title={<Trans>Two-step login</Trans>} plain>
        <MultiFactorAuth />
      </Section>
      <Section title={<Trans>Where you're logged in</Trans>} plain>
        <Sessions />
      </Section>
      <Section
        title={<Trans>Leaving</Trans>}
        description={
          <Trans>Both options log you out right after you confirm.</Trans>
        }
        plain
      >
        <ManageAccount />
      </Section>
    </div>
  );
}
