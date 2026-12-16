import { Trans } from "@lingui/solid/macro";

import { useState } from "@murphy/state";
import { CategoryButton, Column, Text, Toggle } from "@murphy/ui";

/**
 * Voice channel behaviour options
 */
export function VoiceChannelOptions() {
  const { voice } = useState();

  return (
    <Column>
      <Text class="title">
        <Trans>Voice Channels</Trans>
      </Text>
      <CategoryButton.Group>
        <CategoryButton
          icon="blank"
          action={<Toggle checked={voice.joinOnDoubleClick} />}
          onClick={() => (voice.joinOnDoubleClick = !voice.joinOnDoubleClick)}
          description={
            <Trans>
              Double-click a voice channel in the channel list to join it
              straight away.
            </Trans>
          }
        >
          <Trans>Join voice channels with a double click</Trans>
        </CategoryButton>
      </CategoryButton.Group>
    </Column>
  );
}
