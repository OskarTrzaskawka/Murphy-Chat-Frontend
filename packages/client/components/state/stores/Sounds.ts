import { State } from "..";

import { AbstractStore } from ".";

/**
 * Every sound in the set
 */
export const SOUND_NAMES = [
  /** You turn off all sound */
  "deafen",
  /** A message from a friend, or in a group */
  "directMessage",
  /** Someone accepts your invite, or you accept theirs */
  "friendAccepted",
  /** Someone wants to be your friend */
  "friendRequest",
  /** You invite someone to be your friend */
  "friendRequestSent",
  /** A message that mentions you */
  "mention",
  /** A message you should know about */
  "message",
  /** Your message could not be sent */
  "messageFailed",
  /** You send a message */
  "messageSent",
  /** You turn off your microphone */
  "mute",
  /** You get Murphy Premium */
  "premium",
  /** Someone reacts to your message */
  "reaction",
  /** Someone is calling you */
  "ringtoneIncoming",
  /** You are calling someone */
  "ringtoneOutgoing",
  /** You join a server */
  "serverJoin",
  /** A stream ends */
  "streamEnd",
  /** A stream starts */
  "streamStart",
  /** Someone starts watching your stream */
  "streamViewerJoin",
  /** Someone stops watching your stream */
  "streamViewerLeave",
  /** You turn sound back on */
  "undeafen",
  /** You turn your microphone back on */
  "unmute",
  /** Someone joins your voice channel */
  "userJoinVoice",
  /** Someone leaves your voice channel */
  "userLeaveVoice",
  /** Someone moves to another channel */
  "userMoved",
] as const;

export type SoundName = (typeof SOUND_NAMES)[number];

export type TypeSounds = Record<SoundName, boolean> & {
  /**
   * Volume of all sounds, from 0 to 1
   */
  volume: number;

  /**
   * Say the name of people who join or leave your voice channel
   */
  announceNames: boolean;
};

export class Sounds extends AbstractStore<"sounds", TypeSounds> {
  constructor(state: State) {
    super(state, "sounds");
  }

  hydrate(): void {}

  default(): TypeSounds {
    return {
      ...(Object.fromEntries(SOUND_NAMES.map((name) => [name, true])) as Record<
        SoundName,
        boolean
      >),
      volume: 0.7,
      announceNames: false,
    };
  }

  clean(input: Partial<TypeSounds>): TypeSounds {
    const data = this.default();

    for (const name of [...SOUND_NAMES, "announceNames"] as const) {
      if (typeof input[name] === "boolean") data[name] = input[name];
    }

    if (typeof input.volume === "number" && input.volume >= 0)
      data.volume = Math.min(1, input.volume);

    return data;
  }

  enabled(name: SoundName): boolean {
    return this.get()[name];
  }

  toggle(name: SoundName) {
    this.set(name, !this.enabled(name));
  }

  get volume() {
    return this.get().volume;
  }

  set volume(volume: number) {
    this.set("volume", volume);
  }

  get announceNames() {
    return this.get().announceNames;
  }

  set announceNames(value: boolean) {
    this.set("announceNames", value);
  }
}
