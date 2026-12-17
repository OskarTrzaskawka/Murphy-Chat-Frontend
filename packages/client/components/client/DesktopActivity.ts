import { onCleanup } from "solid-js";

import { useLocation } from "@solidjs/router";

import type { Channel } from "@murphy/lib";
import { useModals } from "@murphy/modal";
import { useSmartParams } from "@murphy/routing";
import { useVoice } from "@murphy/rtc";
import { useState } from "@murphy/state";

import { useClient } from ".";

/** Discord takes five changes in twenty seconds */
const EVERY = 5000;
/** Without a key or the mouse for this long, somebody is away */
const AWAY = 5 * 60_000;
const USED = ["keydown", "pointermove", "pointerdown", "wheel"] as const;

/** What people see in our activity on Discord, always in English */
export type DesktopActivityText = {
  details: string;
  state?: string;
  /** Since when, in milliseconds */
  since?: number;
};

/**
 * Tells the desktop app what somebody is doing, for the activity on Discord.
 * Names of people and servers only leave this page if that was turned on.
 */
export default function DesktopActivity() {
  const client = useClient();
  const state = useState();
  const voice = useVoice();
  const location = useLocation();
  const params = useSmartParams();
  const { modals } = useModals();

  let used = Date.now();
  const onUse = () => (used = Date.now());
  for (const name of USED) addEventListener(name, onUse, { passive: true });

  let call: { id: string; since: number } | undefined;

  function inCall(channel: Channel, names: boolean): DesktopActivityText {
    if (call?.id !== channel.id) call = { id: channel.id, since: Date.now() };

    const people = voice.room()?.numParticipants ?? 1;
    const doing = voice.screenshare()
      ? "Sharing the screen"
      : voice.video()
        ? "On camera"
        : voice.deafen()
          ? "Deafened"
          : voice.microphone()
            ? "Talking"
            : "Listening";
    const where = !names
      ? "in a voice channel"
      : channel.server
        ? `on ${channel.server.name}`
        : channel.type === "DirectMessage"
          ? `with ${channel.recipient?.displayName}`
          : `in ${channel.name}`;

    return {
      details: `${doing} ${where}`,
      state: people > 1 ? `${people} people in the call` : "Waiting for others",
      since: call.since,
    };
  }

  function inChannel(channel: Channel, names: boolean): DesktopActivityText {
    const writing = !!state.draft.getDraft(channel.id).content;
    const doing = writing ? "Writing" : "Reading";

    switch (channel.type) {
      case "SavedMessages":
        return { details: "Writing notes" };
      case "DirectMessage":
        return {
          details: names
            ? `${writing ? "Writing" : "Chatting"} with ${channel.recipient?.displayName}`
            : `${writing ? "Writing" : "Chatting"} with a friend`,
          state: "Private messages",
        };
      case "Group":
        return {
          details: names
            ? `${doing} in ${channel.name}`
            : `${doing} in a group chat`,
          state: `Group of ${channel.recipientIds.size}`,
        };
      default:
        return names && channel.server
          ? {
              details: `${doing} on ${channel.server.name}`,
              state: `#${channel.name}`,
            }
          : { details: `${doing} on a server` };
    }
  }

  function now(): DesktopActivityText {
    const names = !!window.desktopConfig.get()?.discordRpcNames;

    const talking = voice.channel();
    if (talking) return inCall(talking, names);
    call = undefined;

    if (Date.now() - used > AWAY) return { details: "Away" };
    if (modals.some((modal) => modal.show && modal.props.type === "settings"))
      return { details: "Changing the settings" };

    const { channelId } = params();
    const channel = channelId ? client().channels.get(channelId) : undefined;
    if (channel) return inChannel(channel, names);

    if (location.pathname.startsWith("/discover"))
      return { details: "Looking for new servers and bots" };
    if (location.pathname.startsWith("/friends")) {
      const online = client().users.filter(
        (user) => user.relationship === "Friend" && user.online,
      ).length;
      return {
        details: "Looking at friends",
        state: online ? `${online} online` : undefined,
      };
    }
    return { details: "Looking around" };
  }

  let sent = "";
  const timer = setInterval(() => {
    const activity = now();
    const text = JSON.stringify(activity);
    if (text === sent) return;
    sent = text;
    window.native.setActivity?.(activity);
  }, EVERY);

  onCleanup(() => {
    clearInterval(timer);
    for (const name of USED) removeEventListener(name, onUse);
    window.native.setActivity?.(null);
  });

  return null;
}
