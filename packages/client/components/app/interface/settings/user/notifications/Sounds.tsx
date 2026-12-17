import { createSignal, JSX, onCleanup } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";

import { useSound } from "@murphy/client";
import { canAnnounce, speak } from "@murphy/rtc/speech";
import { useState } from "@murphy/state";
import type { SoundName } from "@murphy/state/stores/Sounds";
import {
  CategoryButton,
  IconButton,
  Slider2,
  Symbol,
  Toggle,
  useSnackbar,
} from "@murphy/ui";

import { Section } from "../../_layout/Section";

/**
 * Sound settings
 */
export function SoundSettings() {
  const { t, i18n } = useLingui();
  const { sounds } = useState();
  const sound = useSound();
  const snackbar = useSnackbar();
  const [playing, setPlaying] = createSignal<SoundName>();
  let audio: HTMLAudioElement | undefined;

  onCleanup(() => audio?.pause());

  function play(name: SoundName) {
    audio?.pause();
    if (playing() === name) {
      setPlaying();
      return;
    }
    audio = sound.preview(name);
    setPlaying(name);
    const current = audio;
    current.onended = () => audio === current && setPlaying();
  }

  const row = (
    name: SoundName,
    icon: string,
    title: JSX.Element,
    description: JSX.Element,
  ) => (
    <CategoryButton
      icon={<Symbol>{icon}</Symbol>}
      description={description}
      onClick={() => sounds.toggle(name)}
      action={[
        <span onClick={(e) => e.stopPropagation()}>
          <IconButton
            aria-label={playing() === name ? t`Stop` : t`Play sound`}
            variant={playing() === name ? "filled" : "standard"}
            onPress={() => play(name)}
          >
            <Symbol>{playing() === name ? "stop" : "play_arrow"}</Symbol>
          </IconButton>
        </span>,
        <Toggle checked={sounds.enabled(name)} />,
      ]}
    >
      {title}
    </CategoryButton>
  );

  return (
    <div>
      <Section
        title={<Trans>Volume</Trans>}
        description={
          <Trans>On holidays, the sounds change on their own.</Trans>
        }
        plain
      >
        <Slider2
          min={0}
          max={1}
          step={0.05}
          value={sounds.volume}
          onInput={(event) => (sounds.volume = event.currentTarget.value)}
          labelFormatter={(value) => (value * 100).toFixed(0) + "%"}
        />
      </Section>

      <Section title={<Trans>Messages</Trans>}>
        {row(
          "message",
          "chat_bubble",
          <Trans>New message</Trans>,
          <Trans>In servers that you follow</Trans>,
        )}
        {row(
          "directMessage",
          "forum",
          <Trans>Private message</Trans>,
          <Trans>From friends and in groups</Trans>,
        )}
        {row(
          "mention",
          "alternate_email",
          <Trans>Someone mentions you</Trans>,
          <Trans>Twice, so you notice it</Trans>,
        )}
        {row(
          "reaction",
          "add_reaction",
          <Trans>Someone reacts to your message</Trans>,
          <Trans>A small pop</Trans>,
        )}
        {row(
          "messageSent",
          "send",
          <Trans>You send a message</Trans>,
          <Trans>Very quiet</Trans>,
        )}
        {row(
          "messageFailed",
          "error",
          <Trans>A message could not be sent</Trans>,
          <Trans>Two low notes</Trans>,
        )}
      </Section>

      <Section title={<Trans>Friends and servers</Trans>}>
        {row(
          "friendRequest",
          "person_add",
          <Trans>Someone invites you to be friends</Trans>,
          <Trans>A knock on the door</Trans>,
        )}
        {row(
          "friendRequestSent",
          "outgoing_mail",
          <Trans>You send an invite</Trans>,
          <Trans>A paper plane</Trans>,
        )}
        {row(
          "friendAccepted",
          "handshake",
          <Trans>You have a new friend</Trans>,
          <Trans>A small fanfare</Trans>,
        )}
        {row(
          "serverJoin",
          "dns",
          <Trans>You join a server</Trans>,
          <Trans>A run upwards</Trans>,
        )}
      </Section>

      <Section title={<Trans>People in voice</Trans>}>
        {row(
          "userJoinVoice",
          "doorbell",
          <Trans>Someone joins</Trans>,
          <Trans>A doorbell</Trans>,
        )}
        {row(
          "userLeaveVoice",
          "door_open",
          <Trans>Someone leaves</Trans>,
          <Trans>Steps and a closing door</Trans>,
        )}
        <CategoryButton
          icon={<Symbol>record_voice_over</Symbol>}
          description={
            <Trans>
              Reads out who joins or leaves, using a voice on this device
            </Trans>
          }
          disabled={!canAnnounce()}
          onClick={() => {
            sounds.announceNames = !sounds.announceNames;
            if (
              sounds.announceNames &&
              !speak(t`Names are on`, i18n().locale, sounds.volume)
            )
              snackbar.show({
                message: t`This device has no voice for your language, so names can't be read out.`,
                closeable: true,
              });
          }}
          action={<Toggle checked={sounds.announceNames} />}
        >
          <Trans>Say names out loud</Trans>
        </CategoryButton>
      </Section>

      <Section title={<Trans>Calls</Trans>}>
        {row(
          "ringtoneIncoming",
          "ring_volume",
          <Trans>Someone calls you</Trans>,
          <Trans>A ringing phone with a tune</Trans>,
        )}
        {row(
          "ringtoneOutgoing",
          "call",
          <Trans>You call someone</Trans>,
          <Trans>A calm waiting tone</Trans>,
        )}
      </Section>

      <Section title={<Trans>Your microphone and headphones</Trans>}>
        {row(
          "mute",
          "mic_off",
          <Trans>Microphone off</Trans>,
          <Trans>A slide down</Trans>,
        )}
        {row(
          "unmute",
          "mic",
          <Trans>Microphone on</Trans>,
          <Trans>A slide up</Trans>,
        )}
        {row(
          "deafen",
          "headset_off",
          <Trans>Sound off</Trans>,
          <Trans>Going under water</Trans>,
        )}
        {row(
          "undeafen",
          "headphones",
          <Trans>Sound on</Trans>,
          <Trans>Coming back up</Trans>,
        )}
      </Section>

      <Section title={<Trans>Streams</Trans>}>
        {row(
          "streamStart",
          "screen_share",
          <Trans>A stream starts</Trans>,
          <Trans>A camera shutter and a fanfare</Trans>,
        )}
        {row(
          "streamEnd",
          "stop_screen_share",
          <Trans>A stream ends</Trans>,
          <Trans>The power going out</Trans>,
        )}
      </Section>
    </div>
  );
}
