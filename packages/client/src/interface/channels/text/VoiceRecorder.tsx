import { createSignal, For, onCleanup, onMount, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import {
  type Recording,
  formatLength,
  LONGEST,
  SHORTEST,
  startRecording,
} from "@murphy/lib/voiceMessage";
import { useModals } from "@murphy/modal";
import { useState } from "@murphy/state";
import { IconButton } from "@murphy/ui";
import { Symbol } from "@murphy/ui/components/utils/Symbol";

/** How many of the last moments are drawn */
const SHOWN = 60;

/**
 * Takes the place of the message box while recording
 */
export function VoiceRecorder(props: {
  onDone: (recording?: Recording) => void;
}) {
  const { t } = useLingui();
  const state = useState();
  const { showError } = useModals();
  const [levels, setLevels] = createSignal<number[]>([]);
  const [time, setTime] = createSignal(0);
  let recorder: Awaited<ReturnType<typeof startRecording>> | undefined;
  let gone = false;
  let started = 0;

  onMount(async () => {
    try {
      const result = await startRecording(
        state.voice.preferredAudioInputDevice,
        (level) => {
          setLevels((before) => [...before, level].slice(-SHOWN));
          setTime(Math.min(performance.now() - started, LONGEST));
        },
      );
      // closed before the microphone was allowed
      if (gone) return result.cancel();
      started = performance.now();
      recorder = result;
    } catch (error) {
      const refused = (error as DOMException)?.name === "NotAllowedError";
      showError(
        refused
          ? new Error(t`Allow the microphone to record a voice message.`)
          : error,
      );
      props.onDone();
    }
  });

  onCleanup(() => {
    gone = true;
    recorder?.cancel();
  });

  async function send() {
    const current = recorder;
    if (!current || time() < SHORTEST) return;
    recorder = undefined;
    props.onDone(await current.finish());
  }

  return (
    <Base
      role="group"
      aria-label={t`Voice message`}
      onKeyDown={(event) => event.key === "Escape" && props.onDone()}
    >
      <IconButton onPress={() => props.onDone()} aria-label={t`Cancel`}>
        <Symbol>delete</Symbol>
      </IconButton>
      <Dot />
      <Time>{formatLength(time())}</Time>
      <Levels>
        <Show when={levels().length} fallback={<Trans>Starting…</Trans>}>
          <For each={levels().map((level) => ({ level }))}>
            {({ level }) => (
              <span
                style={{
                  height: `${Math.max(8, Math.min(1, Math.sqrt(level)) * 100)}%`,
                }}
              />
            )}
          </For>
        </Show>
      </Levels>
      <IconButton
        variant="filled"
        size="sm"
        onPress={send}
        isDisabled={time() < SHORTEST}
        aria-label={t`Send`}
      >
        <Symbol fill>send</Symbol>
      </IconButton>
    </Base>
  );
}

const Base = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "var(--gap-md)",
    minHeight: "56px",
    margin: "0 0 var(--gap-md) 0",
    padding: "var(--gap-sm) var(--gap-md)",
    borderRadius: "var(--borderRadius-xl)",
    color: "var(--md-sys-color-on-surface)",
    background: "var(--md-sys-color-surface-container-high)",
  },
});

const Dot = styled("span", {
  base: {
    width: "10px",
    height: "10px",
    flexShrink: 0,
    borderRadius: "50%",
    background: "var(--md-sys-color-error)",
  },
});

const Time = styled("span", {
  base: { flexShrink: 0, fontVariantNumeric: "tabular-nums" },
});

const Levels = styled("div", {
  base: {
    flexGrow: 1,
    minWidth: 0,
    height: "32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: "2px",
    overflow: "hidden",
    "& > span": {
      width: "3px",
      flexShrink: 0,
      borderRadius: "2px",
      background: "var(--md-sys-color-primary)",
    },
  },
});
