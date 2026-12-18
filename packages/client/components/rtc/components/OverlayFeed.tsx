import { createSignal, onCleanup, onMount } from "solid-js";

import type { Participant, Room } from "livekit-client";

import { useClient } from "@murphy/client";

import { useVoice } from "..";

/** Things that change who is shown, or how */
const EVENTS = [
  "activeSpeakersChanged",
  "participantConnected",
  "participantDisconnected",
  "trackMuted",
  "trackUnmuted",
  "trackPublished",
  "trackUnpublished",
  "localTrackPublished",
] as const;

/**
 * Tells the PC app who is in the call, for the window over games
 */
export function OverlayFeed() {
  const overlay = window.native?.overlay;
  if (!overlay) return null;

  const client = useClient();
  const voice = useVoice();
  const [room] = createSignal<Room | undefined>(voice.room());

  const person = (participant: Participant) => {
    const member = voice.channel()?.server?.getMember(participant.identity);
    const user = client().users.get(participant.identity);
    return {
      id: participant.identity,
      name: member?.displayName ?? user?.displayName ?? user?.username ?? "",
      avatar: member?.avatarURL ?? user?.avatarURL,
      speaking: participant.isSpeaking,
      muted: !participant.isMicrophoneEnabled,
    };
  };

  function update() {
    const current = room();
    if (!current) return;
    overlay!.setPeople(
      [current.localParticipant, ...current.remoteParticipants.values()].map(
        person,
      ),
    );
  }

  onMount(() => {
    const current = room();
    for (const event of EVENTS) current?.on(event, update);
    update();
    onCleanup(() => {
      for (const event of EVENTS) current?.off(event, update);
      overlay.setPeople([]);
    });
  });

  return null;
}
