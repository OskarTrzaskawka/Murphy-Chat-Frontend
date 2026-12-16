import { createContext, JSXElement, useContext } from "solid-js";

import { Sounds, useState } from "@murphy/state";
import type { SoundName } from "@murphy/state/stores/Sounds";

import deafen from "../../public/assets/sounds/deafen.mp3";
import message from "../../public/assets/sounds/message_sound.mp3";
import mute from "../../public/assets/sounds/mute.mp3";
import ringtoneIncoming from "../../public/assets/sounds/ringtone_incoming.mp3";
import ringtoneOutgoing from "../../public/assets/sounds/ringtone_outgoing.mp3";
import streamEnd from "../../public/assets/sounds/stream_end.mp3";
import streamStart from "../../public/assets/sounds/stream_start.mp3";
import streamViewerJoin from "../../public/assets/sounds/stream_viewer_join.mp3";
import streamViewerLeave from "../../public/assets/sounds/stream_viewer_leave.mp3";
import undeafen from "../../public/assets/sounds/undeafen.mp3";
import unmute from "../../public/assets/sounds/unmute.mp3";
import userJoinVoice from "../../public/assets/sounds/user_join_voice.mp3";
import userLeaveVoice from "../../public/assets/sounds/user_leave_voice.mp3";
import userMoved from "../../public/assets/sounds/user_moved.mp3";

const FILES: Record<SoundName, string> = {
  deafen,
  message,
  mute,
  ringtoneIncoming,
  ringtoneOutgoing,
  streamEnd,
  streamStart,
  streamViewerJoin,
  streamViewerLeave,
  undeafen,
  unmute,
  userJoinVoice,
  userLeaveVoice,
  userMoved,
};

/**
 * Plays sounds according to the user's preferences
 */
export class SoundController {
  readonly soundState: Sounds;

  /** Last one-off sound, so previews don't pile up */
  #preview?: HTMLAudioElement;

  constructor(soundState: Sounds) {
    this.soundState = soundState;
    this.playSound = this.playSound.bind(this);
    this.preview = this.preview.bind(this);
    this.loop = this.loop.bind(this);
  }

  #start(name: SoundName) {
    const audio = new Audio(FILES[name]);
    audio.volume = this.soundState.volume;
    // browsers refuse to play before the first click on the page
    audio.play().catch(() => {});
    return audio;
  }

  /**
   * Play a sound if it's turned on
   * @returns Whether the sound played
   */
  playSound(name: SoundName): boolean {
    if (!this.soundState.enabled(name)) return false;
    this.#start(name);
    return true;
  }

  /**
   * Play a sound in settings, even if it's turned off
   */
  preview(name: SoundName) {
    this.#preview?.pause();
    this.#preview = this.#start(name);
    return this.#preview;
  }

  /**
   * Repeat a sound until the returned function is called
   */
  loop(name: SoundName): () => void {
    if (!this.soundState.enabled(name)) return () => {};
    const audio = this.#start(name);
    audio.loop = true;
    return () => audio.pause();
  }
}

const soundContext = createContext(null! as SoundController);

export function SoundContext(props: { children: JSXElement }) {
  const { sounds } = useState();

  return (
    <soundContext.Provider value={new SoundController(sounds)}>
      {props.children}
    </soundContext.Provider>
  );
}

export function useSound(): SoundController {
  return useContext(soundContext);
}
