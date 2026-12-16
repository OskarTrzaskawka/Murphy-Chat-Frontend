import { Show } from "solid-js";

import { useDevice } from "@murphy/common";
import { useInstance } from "@murphy/instance";
import { isDoubleClickJoinAvailable } from "@murphy/rtc";
import { Column } from "@murphy/ui";

import { InputModeOptions } from "./InputModeOptions";
import { MicrophoneTest } from "./MicrophoneTest";
import { ScreenShareOptions } from "./ScreenShareOptions";
import { VoiceChannelOptions } from "./VoiceChannelOptions";
import { VoiceInputOptions } from "./VoiceInputOptions";
import { VoiceProcessingOptions } from "./VoiceProcessingOptions";

/**
 * Configure voice options
 */
export function VoiceSettings() {
  const { limits } = useInstance();
  const device = useDevice();

  return (
    <Column gap="lg">
      <MicrophoneTest />
      <VoiceInputOptions />
      <InputModeOptions />
      <VoiceProcessingOptions />
      <Show when={isDoubleClickJoinAvailable(device)}>
        <VoiceChannelOptions />
      </Show>
      <Show when={limits().video}>
        <ScreenShareOptions />
      </Show>
    </Column>
  );
}
