import { createContext, JSXElement, useContext } from "solid-js";

import { currentSeason } from "@murphy/common/lib/season";
import { Sounds, useState } from "@murphy/state";
import type { SoundName } from "@murphy/state/stores/Sounds";

/** Addresses only, a sound is downloaded the first time it plays */
const FILES = import.meta.glob<string>("../../public/assets/sounds/*/*.mp3", {
  query: "?url&no-inline",
  import: "default",
  eager: true,
});

const fileOf = (pack: string, name: SoundName): string | undefined =>
  FILES[`../../public/assets/sounds/${pack}/${name}.mp3`];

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
    // holidays bring their own sounds, on their own
    const audio = new Audio(
      fileOf(currentSeason() ?? "classic", name) ?? fileOf("classic", name),
    );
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
