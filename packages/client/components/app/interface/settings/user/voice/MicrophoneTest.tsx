import { createSignal, onCleanup, Show } from "solid-js";

import { Trans } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useState } from "@murphy/state";
import { Button, Symbol } from "@murphy/ui";

/**
 * Shows how loud the chosen microphone is. Sound never leaves the device.
 */
export function MicrophoneTest() {
  const { voice } = useState();
  const [level, setLevel] = createSignal(0);
  const [heard, setHeard] = createSignal(false);
  const [status, setStatus] = createSignal<"off" | "on" | "denied">("off");
  let stop: (() => void) | undefined;

  onCleanup(() => stop?.());

  async function start() {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          deviceId: voice.preferredAudioInputDevice,
          echoCancellation: voice.echoCancellation,
          autoGainControl: voice.autoGainControl,
        },
      });
    } catch {
      setStatus("denied");
      return;
    }

    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);

    const timer = setInterval(() => {
      analyser.getFloatTimeDomainData(samples);
      const rms = Math.sqrt(
        samples.reduce((sum, x) => sum + x * x, 0) / samples.length,
      );
      // speech sits around -50 to -10 dB
      const loudness =
        (20 * Math.log10(rms * voice.inputVolume + 1e-6) + 60) / 50;
      setLevel(Math.max(0, Math.min(1, loudness)));
      if (loudness > 0.45) setHeard(true);
    }, 60);

    stop = () => {
      clearInterval(timer);
      stream.getTracks().forEach((track) => track.stop());
      void context.close();
      setLevel(0);
      setHeard(false);
      setStatus("off");
      stop = undefined;
    };
    setStatus("on");
  }

  return (
    <Box>
      <Button
        variant={status() === "on" ? "tonal" : "filled"}
        onPress={() => (stop ? stop() : void start())}
      >
        <Symbol size={20}>{status() === "on" ? "stop" : "mic"}</Symbol>
        <Show
          when={status() === "on"}
          fallback={<Trans>Test microphone</Trans>}
        >
          <Trans>Stop the test</Trans>
        </Show>
      </Button>
      <Meter aria-hidden="true">
        <i style={{ transform: `scaleX(${level()})` }} />
      </Meter>
      <p role="status">
        <Show
          when={status() !== "denied"}
          fallback={
            <Trans>
              The browser has no access to a microphone. Allow it in the address
              bar and try again.
            </Trans>
          }
        >
          <Show
            when={status() === "on"}
            fallback={
              <Trans>
                Say something and watch the bar. Nothing is sent or recorded.
              </Trans>
            }
          >
            <Show when={heard()} fallback={<Trans>Say something…</Trans>}>
              <Trans>We can hear you.</Trans>
            </Show>
          </Show>
        </Show>
      </p>
    </Box>
  );
}

const Box = styled("div", {
  base: {
    display: "grid",
    gridTemplateColumns: "auto minmax(0, 1fr)",
    alignItems: "center",
    gap: "10px 16px",
    padding: "16px",
    border: "1px solid var(--md-sys-color-outline-variant)",
    borderRadius: "var(--borderRadius-li)",
    background: "var(--md-sys-color-surface-container)",

    "& button": { gap: "8px" },
    "& p": {
      gridColumn: "1 / -1",
      margin: 0,
      fontSize: "0.9rem",
      color: "var(--md-sys-color-on-surface-variant)",
    },
  },
});

const Meter = styled("div", {
  base: {
    height: "14px",
    overflow: "hidden",
    borderRadius: "var(--borderRadius-full)",
    background: "var(--md-sys-color-surface-container-highest)",

    "& i": {
      display: "block",
      height: "100%",
      transformOrigin: "left",
      transition: "transform 60ms linear",
      background: "var(--md-sys-color-primary)",
    },
  },
});
