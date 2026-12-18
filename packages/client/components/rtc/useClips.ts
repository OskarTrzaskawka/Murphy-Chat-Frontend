import { createSignal, onCleanup } from "solid-js";

import { useLingui } from "@lingui/solid/macro";

import { useModals } from "@murphy/modal";

import { canClip, ClipRecorder } from "./clips";
import type { Voice } from "./state";

const [recorder, setRecorder] = createSignal<ClipRecorder>();

/** Whether the screen is being remembered right now */
export const isClipping = () => !!recorder();

export function stopClipping() {
  recorder()?.stop();
  setRecorder();
  window.native?.clips?.setActive(false);
}

/**
 * Clips of the last seconds of a screen
 */
export function useClips(voice: Voice) {
  const { t } = useLingui();
  const { openModal, showError } = useModals();

  /** Choose a screen or window, nothing is kept before that */
  async function start() {
    try {
      // the PC app has its own window for choosing
      window.native?.onceScreenPicker?.((sources) =>
        openModal({
          type: "screen_share_picker",
          sources,
          qualities: [{ name: "low", fullName: "1080p 30FPS" }],
          onCancel: () => window.native.screenPickerCallback(-1, false),
          callback: (index, _, audio) =>
            window.native.screenPickerCallback(index, audio),
        }),
      );
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { max: 1920 },
          height: { max: 1080 },
          frameRate: { max: 30 },
        },
        audio: {
          autoGainControl: false,
          echoCancellation: false,
          noiseSuppression: false,
        },
      });
      const microphone =
        voice.getMicrophoneTrack()?.audioTrack?.mediaStreamTrack;
      setRecorder(new ClipRecorder(stream, microphone, stopClipping));
      window.native?.clips?.setActive(true);
    } catch (error) {
      // choosing nothing is fine
      if (!["NotAllowedError", "AbortError"].includes((error as Error)?.name))
        showError(error);
    }
  }

  async function save() {
    try {
      const file = await recorder()?.save();
      if (file) openModal({ type: "clip", file, channel: voice.channel() });
      else showError(new Error(t`There is nothing to save yet.`));
    } catch (error) {
      showError(error);
    }
  }

  const stopListening = window.native?.clips?.onSave(() => void save());
  onCleanup(() => stopListening?.());

  return { canClip, isClipping, start, save, stop: stopClipping };
}
