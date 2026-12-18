import { Trans } from "@lingui/solid/macro";

import { useState } from "@murphy/state";
import { CategoryButton, Column, Symbol, Text, Toggle } from "@murphy/ui";

/**
 * Voice processing options
 */
export function VoiceProcessingOptions() {
  const { voice } = useState();

  return (
    <Column>
      <Text class="title">
        <Trans>Clear voice</Trans>
      </Text>
      <CategoryButton.Group>
        <CategoryButton.Select
          icon={<Symbol>noise_control_off</Symbol>}
          title={<Trans>Remove background noise</Trans>}
          options={{
            disabled: { title: <Trans>Disabled</Trans> },
            browser: { title: <Trans>Browser</Trans> },
            enhanced: {
              title: <Trans>Enhanced</Trans>,
              description: <Trans>Powered by RNNoise</Trans>,
              shortDesc: <Trans>Enhanced (RNNoise)</Trans>,
            },
            strong: {
              title: <Trans>Strongest</Trans>,
              description: (
                <Trans>
                  Removes keyboards, fans and music too. Downloads 11 MB once
                  and needs a faster computer.
                </Trans>
              ),
              shortDesc: <Trans>Strongest (DeepFilterNet)</Trans>,
            },
          }}
          value={voice.noiseSupression}
          onUpdate={(ns) => (voice.noiseSupression = ns)}
        />
        <CategoryButton
          icon={<Symbol>surround_sound</Symbol>}
          action={<Toggle checked={voice.echoCancellation} />}
          onClick={() => (voice.echoCancellation = !voice.echoCancellation)}
        >
          <Trans>Remove echo</Trans>
        </CategoryButton>
        <CategoryButton
          icon={<Symbol>tune</Symbol>}
          action={<Toggle checked={voice.autoGainControl} />}
          onClick={() => (voice.autoGainControl = !voice.autoGainControl)}
        >
          <Trans>Even out your volume</Trans>
        </CategoryButton>
      </CategoryButton.Group>
    </Column>
  );
}
