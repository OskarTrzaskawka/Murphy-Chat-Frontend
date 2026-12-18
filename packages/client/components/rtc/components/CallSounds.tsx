import { createEffect, createMemo, on, onCleanup } from "solid-js";

import { useLingui } from "@lingui/solid/macro";
import { Channel } from "@murphy/lib";

import { useClient, useSound } from "@murphy/client";
import { useInstance } from "@murphy/instance";
import { onSoundPlayed } from "@murphy/lib/planned";
import { useState } from "@murphy/state";
import { useSnackbar } from "@murphy/ui";

import { useVoice } from "..";
import { canAnnounce, speak } from "../speech";

/** How long an unanswered call rings */
const RING_FOR = 30_000;

/** How much of a sound of the server is played */
const LONGEST_SOUND = 10_000;

/** Set if somebody doesn't want to hear the sounds of servers */
export const SOUNDS_MUTED = "soundboard:muted";

/**
 * Rings for direct and group calls, and says who joins or leaves
 */
export function CallSounds() {
  const client = useClient();
  const state = useState();
  const sound = useSound();
  const voice = useVoice();
  const instance = useInstance();
  const snackbar = useSnackbar();
  const { t, i18n } = useLingui();

  const isDirect = (channel: Channel) =>
    channel.type === "DirectMessage" || channel.type === "Group";

  /** Call that someone else started and we haven't joined */
  const incoming = createMemo(() => {
    const user = client().user;
    if (!user || user.status?.presence === "Busy") return;

    return client()
      .channels.filter(isDirect)
      .find(
        (channel) =>
          channel.voiceParticipants.size > 0 &&
          !channel.voiceParticipants.has(user.id) &&
          voice.channel()?.id !== channel.id &&
          !state.notifications.isMuted(channel),
      );
  });

  createEffect(
    on(
      () => incoming()?.id,
      (id) => {
        const channel = incoming();
        if (!id || !channel) return;

        const stop = sound.loop("ringtoneIncoming");
        const timer = setTimeout(stop, RING_FOR);
        const name =
          channel.recipient?.displayName ?? channel.name ?? t`Someone`;

        snackbar.show({
          message: t`${name} is calling you`,
          action: t`Answer`,
          closeable: true,
          autoCloseDelay: RING_FOR,
          closeOnAction: true,
          onAction: () => voice.connect(channel),
          onClose: stop,
        });

        onCleanup(() => {
          clearTimeout(timer);
          stop();
        });
      },
      // a call that was already going on when the app opened doesn't ring
      { defer: true },
    ),
  );

  /** We're in a direct call and nobody has answered yet */
  const waiting = createMemo(() => {
    const channel = voice.channel();
    return (
      !!channel &&
      isDirect(channel) &&
      voice.state() === "CONNECTED" &&
      [...channel.voiceParticipants.keys()].every(
        (id) => id === client().user?.id,
      )
    );
  });

  createEffect(() => {
    if (!waiting()) return;
    const stop = sound.loop("ringtoneOutgoing");
    const timer = setTimeout(stop, RING_FOR);
    onCleanup(() => {
      clearTimeout(timer);
      stop();
    });
  });

  // sounds of the server
  onCleanup(
    onSoundPlayed(({ id, sound }) => {
      if (
        id !== voice.channel()?.id ||
        voice.deafen() ||
        localStorage.getItem(SOUNDS_MUTED) !== null
      )
        return;
      const audio = new Audio(
        `${instance.mediaUrl}/attachments/${sound.file}/original`,
      );
      audio.volume = Math.min(1, state.voice.outputVolume * 0.6);
      const device = state.voice.preferredAudioOutputDevice;
      if (device && "setSinkId" in audio)
        void audio.setSinkId(device).catch(() => {});
      audio.play().catch(() => {});
      // nobody can fill the call with a whole song
      setTimeout(() => audio.pause(), LONGEST_SOUND);
    }),
  );

  // say names
  createEffect(() => {
    const room = voice.room();
    if (!room || !state.sounds.announceNames || !canAnnounce()) return;

    const nameOf = (id: string) =>
      voice.channel()?.server?.getMember(id)?.displayName ??
      client().users.get(id)?.displayName;

    const joined = ({ identity }: { identity: string }) => {
      const name = nameOf(identity);
      if (name) speak(t`${name} joined`, i18n().locale, state.sounds.volume);
    };
    const left = ({ identity }: { identity: string }) => {
      const name = nameOf(identity);
      if (name) speak(t`${name} left`, i18n().locale, state.sounds.volume);
    };

    room.on("participantConnected", joined);
    room.on("participantDisconnected", left);
    onCleanup(() => {
      room.off("participantConnected", joined);
      room.off("participantDisconnected", left);
    });
  });

  return null;
}
