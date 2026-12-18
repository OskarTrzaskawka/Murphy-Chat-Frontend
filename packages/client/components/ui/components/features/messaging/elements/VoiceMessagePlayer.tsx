import { createSignal, For, onCleanup } from "solid-js";

import { useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useModals } from "@murphy/modal";
import { IconButton } from "@murphy/ui/components/design";
import { Symbol } from "@murphy/ui/components/utils/Symbol";

import { type VoiceMessage, formatLength } from "@murphy/lib/voiceMessage";

/** Only one at a time */
let playing: HTMLAudioElement | undefined;

/**
 * Player for a voice message with its waveform
 */
export function VoiceMessagePlayer(props: {
  src: string;
  voice: VoiceMessage;
}) {
  const { t } = useLingui();
  const { showError } = useModals();
  const [time, setTime] = createSignal(0);
  const [active, setActive] = createSignal(false);
  const [speed, setSpeed] = createSignal(1);
  let audio!: HTMLAudioElement;
  let frame = 0;

  // recordings from browsers don't say how long they are
  const length = () => props.voice.duration / 1_000;
  const progress = () => Math.min(time() / length(), 1);

  function follow() {
    setTime(audio.currentTime);
    if (!audio.paused) frame = requestAnimationFrame(follow);
  }

  function toggle() {
    if (!audio.paused) return audio.pause();
    playing?.pause();
    playing = audio;
    audio.playbackRate = speed();
    audio.play().catch((error) => {
      if (error?.name !== "AbortError") showError(error);
    });
  }

  function seek(share: number) {
    audio.currentTime = Math.max(0, Math.min(share, 1)) * length();
    setTime(audio.currentTime);
  }

  onCleanup(() => {
    cancelAnimationFrame(frame);
    audio.pause();
    if (playing === audio) playing = undefined;
  });

  return (
    <Base>
      <audio
        ref={audio}
        src={props.src}
        preload="none"
        onPlay={() => {
          setActive(true);
          follow();
        }}
        onPause={() => {
          setActive(false);
          cancelAnimationFrame(frame);
        }}
        onEnded={() => setTime(0)}
      />
      <IconButton
        size="sm"
        variant="filled"
        onPress={toggle}
        aria-label={active() ? t`Pause` : t`Play`}
      >
        <Symbol fill>{active() ? "pause" : "play_arrow"}</Symbol>
      </IconButton>
      <Bars
        role="slider"
        tabIndex={0}
        aria-label={t`Voice message`}
        aria-valuemin={0}
        aria-valuemax={Math.round(length())}
        aria-valuenow={Math.round(time())}
        aria-valuetext={formatLength(time() * 1_000)}
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          seek((event.clientX - box.left) / box.width);
        }}
        onKeyDown={(event) => {
          const step = { ArrowRight: 5, ArrowLeft: -5 }[event.key];
          if (!step) return;
          event.preventDefault();
          seek((time() + step) / length());
        }}
      >
        <For each={props.voice.waveform}>
          {(level, index) => (
            <Bar
              style={{ height: `${Math.max(8, (level / 255) * 100)}%` }}
              played={
                progress() > 0 &&
                (index() + 0.5) / props.voice.waveform.length <= progress()
              }
            />
          )}
        </For>
      </Bars>
      <Time>
        {formatLength(
          active() || time() > 0 ? time() * 1_000 : props.voice.duration,
        )}
      </Time>
      <Speed
        onClick={() => {
          setSpeed((value) => ({ 1: 1.5, 1.5: 2 })[value] ?? 1);
          audio.playbackRate = speed();
        }}
        aria-label={t`Speed`}
      >
        {speed()}×
      </Speed>
    </Base>
  );
}

const Base = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "var(--gap-md)",
    width: "360px",
    maxWidth: "100%",
    padding: "var(--gap-md)",
    borderRadius: "var(--borderRadius-full)",
    color: "var(--md-sys-color-on-surface)",
    background: "var(--md-sys-color-surface-container-high)",
  },
});

const Bars = styled("div", {
  base: {
    flexGrow: 1,
    minWidth: 0,
    height: "32px",
    display: "flex",
    alignItems: "center",
    gap: "1px",
    cursor: "pointer",
    borderRadius: "var(--borderRadius-sm)",
  },
});

const Bar = styled("span", {
  base: {
    flex: "1 1 0",
    minWidth: "1px",
    maxWidth: "4px",
    borderRadius: "2px",
    background: "var(--md-sys-color-outline)",
  },
  variants: {
    played: { true: { background: "var(--md-sys-color-primary)" } },
  },
});

const Time = styled("span", {
  base: {
    flexShrink: 0,
    fontSize: "0.8rem",
    fontVariantNumeric: "tabular-nums",
  },
});

const Speed = styled("button", {
  base: {
    flexShrink: 0,
    minWidth: "38px",
    padding: "4px 6px",
    fontSize: "0.75rem",
    cursor: "pointer",
    borderRadius: "var(--borderRadius-full)",
    color: "inherit",
    background: "var(--md-sys-color-surface-container-highest)",
  },
});
