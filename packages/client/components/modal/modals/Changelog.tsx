import { Trans } from "@lingui/solid/macro";

import { RELEASES } from "@murphy/common/lib/changelog";
import { Dialog, DialogProps, ReleaseNotes } from "@murphy/ui";

import { Modals } from "../types";

/**
 * Shown once after an update
 */
export function ChangelogModal(
  props: DialogProps & Modals & { type: "changelog" },
) {
  return (
    <Dialog
      show={props.show}
      onClose={props.onClose}
      title={<Trans>What's new</Trans>}
      actions={[{ text: <Trans>Close</Trans> }]}
      fullscreen="phone"
    >
      <ReleaseNotes release={RELEASES[0]} />
    </Dialog>
  );
}
