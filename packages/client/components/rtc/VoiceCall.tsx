import { SoundController } from "@murphy/client";
import { Device } from "@murphy/common";
import { useInstance } from "@murphy/instance";
import { Channel } from "@murphy/lib";
import { ModalController } from "@murphy/modal";
import {
  NoiseSuppresionState,
  Voice as VoiceSettings,
} from "@murphy/state/stores/Voice";
import {
  LocalTrackPublication,
  Room,
  ScreenSharePresets,
  Track,
  VideoPresets,
} from "livekit-client";
import {
  Accessor,
  batch,
  createEffect,
  createSignal,
  on,
  Setter,
} from "solid-js";
import {
  TrackReferenceOrPlaceholder,
  useTracks,
} from "solid-livekit-components";
import { VoiceProcessor } from "./VoiceProcessor";
import { type VoiceLayout } from "./state";

type State =
  "READY" | "DISCONNECTED" | "CONNECTING" | "CONNECTED" | "RECONNECTING";

/**
 * Connection, microphone and sound of a call
 */
export class VoiceCall {
  protected _settings: VoiceSettings;

  channel: Accessor<Channel | undefined>;
  #setChannel: Setter<Channel | undefined>;

  room: Accessor<Room | undefined>;
  #setRoom: Setter<Room | undefined>;

  vidTracks: Accessor<TrackReferenceOrPlaceholder[]>;

  state: Accessor<State>;
  #setState: Setter<State>;

  deafen: Accessor<boolean>;
  microphone: Accessor<boolean>;

  video: Accessor<boolean>;
  protected _setVideo: Setter<boolean>;

  screenshare: Accessor<boolean>;
  protected _setScreenshare: Setter<boolean>;

  layout: Accessor<VoiceLayout>;
  protected _setLayout: Setter<VoiceLayout>;

  focusId: Accessor<string | undefined>;
  protected _setFocus: Setter<string | undefined>;

  showBar: Accessor<boolean>;
  protected _setShowBar: Setter<boolean>;

  /**
   * Push to talk is held, or was let go less than the release delay ago
   */
  pushToTalkActive: Accessor<boolean>;
  #setPushToTalkActive: Setter<boolean>;
  #pushToTalkTimer?: ReturnType<typeof setTimeout>;

  /**
   * Push to mute is held, only does anything in voice activity
   */
  pushToMuteActive: Accessor<boolean>;
  #setPushToMuteActive: Setter<boolean>;

  // queue mic changes so a quick press and release can't overlap
  #micSync: Promise<void> = Promise.resolve();

  protected sound: SoundController;
  protected device: Device;

  protected openModal;
  protected config;
  protected limits;
  protected screenShareTracks: Set<string>;
  protected voiceProcessor?: VoiceProcessor;

  constructor(
    voiceSettings: VoiceSettings,
    modals: ModalController,
    sound: SoundController,
    device: Device,
  ) {
    this._settings = voiceSettings;
    this.sound = sound;
    this.device = device;

    const [channel, setChannel] = createSignal<Channel>();
    this.channel = channel;
    this.#setChannel = setChannel;

    const [room, setRoom] = createSignal<Room>();
    this.room = room;
    this.#setRoom = setRoom;

    this.vidTracks = () => [];

    const [state, setState] = createSignal<State>("READY");
    this.state = state;
    this.#setState = setState;

    this.deafen = () => voiceSettings.deafen;
    this.microphone = () => voiceSettings.micOn && !voiceSettings.deafen;

    const [video, setVideo] = createSignal(false);
    this.video = video;
    this._setVideo = setVideo;

    const [screenshare, setScreenshare] = createSignal(false);
    this.screenshare = screenshare;
    this._setScreenshare = setScreenshare;

    const [layout, setLayout] = createSignal<VoiceLayout>();
    this.layout = layout;
    this._setLayout = setLayout;

    const [focus, setFocus] = createSignal<string>();
    this.focusId = focus;
    this._setFocus = setFocus;

    const [showBar, setShowBar] = createSignal(true);
    this.showBar = showBar;
    this._setShowBar = setShowBar;

    const [pushToTalkActive, setPushToTalkActive] = createSignal(false);
    this.pushToTalkActive = pushToTalkActive;
    this.#setPushToTalkActive = setPushToTalkActive;

    const [pushToMuteActive, setPushToMuteActive] = createSignal(false);
    this.pushToMuteActive = pushToMuteActive;
    this.#setPushToMuteActive = setPushToMuteActive;

    const inst = useInstance();
    this.config = inst.config;
    this.limits = inst.limits;
    this.openModal = modals.openModal;

    this.screenShareTracks = new Set();

    // Setup settings listeners
    this.settingsListeners();
  }

  // Dynamically set echo cancellation and gain control when the settings are changed
  // These functions are needed to maintain reactivity. Don't ask me why but if you make them not functions it breaks.
  protected settingsListeners() {
    const getSettings = () => this._settings;

    const setEchoCancellation = (echoCancellation: boolean) => {
      const track = this.getMicrophoneTrack()?.audioTrack;
      if (track) {
        track.constraints.echoCancellation = echoCancellation;
      }
    };

    const setAutoGainControl = (autoGainControl: boolean) => {
      const track = this.getMicrophoneTrack()?.audioTrack;
      if (track) {
        track.constraints.autoGainControl = autoGainControl;
      }
    };

    const setNoiseSuppression = (noiseSuppression: NoiseSuppresionState) => {
      const track = this.getMicrophoneTrack()?.audioTrack;
      if (track) {
        if (noiseSuppression === "browser") {
          track.constraints.noiseSuppression = true;
          //@ts-expect-error voiceIsolation is not yet standard, but it supported by livekit and most chromium based browsers, including electron.
          track.constraints.voiceIsolation = true;
        } else {
          track.constraints.noiseSuppression = false;
          //@ts-expect-error voiceIsolation is not yet standard, but it supported by livekit and most chromium based browsers, including electron.
          track.constraints.voiceIsolation = false;
        }
      }
    };

    const restartTrack = () => {
      const track = this.getMicrophoneTrack()?.audioTrack;
      if (track) {
        track.restartTrack();
      }
    };

    createEffect(() => {
      setEchoCancellation(getSettings().echoCancellation ?? true);
      setAutoGainControl(getSettings().autoGainControl ?? true);
      setNoiseSuppression(getSettings().noiseSupression ?? "browser");
      restartTrack();
    });

    // switching input mode mid call
    createEffect(
      on(
        () => getSettings().inputMode,
        () => this.syncMicrophone(),
        { defer: true },
      ),
    );
  }

  async connect(channel: Channel, auth?: { url: string; token: string }) {
    this.disconnect();

    this.device.setWakeLocked();

    const room = new Room({
      audioCaptureDefaults: {
        deviceId: this._settings.preferredAudioInputDevice,
        echoCancellation: this._settings.echoCancellation,
        noiseSuppression: this._settings.noiseSupression === "browser",
        autoGainControl: this._settings.autoGainControl,
        voiceIsolation: this._settings.noiseSupression === "browser",
      },
      audioOutput: {
        deviceId: this._settings.preferredAudioOutputDevice,
      },
      videoCaptureDefaults: {
        // TODO: Support higher resolutions based on limits
        resolution: VideoPresets.h720.resolution,
        deviceId: this._settings.preferredVideoDevice,
      },
      publishDefaults: {
        videoEncoding: VideoPresets.h720.encoding,
        screenShareEncoding: ScreenSharePresets.h720fps30.encoding,
      },
    });

    this.vidTracks = useTracks(
      [
        { source: Track.Source.Camera, withPlaceholder: true },
        { source: Track.Source.ScreenShare, withPlaceholder: false },
      ],
      // use the new room instead of the old room
      { room: () => room, onlySubscribed: false },
    );

    batch(() => {
      this.#setRoom(room);
      this.#setChannel(channel);
      this.#setState("CONNECTING");
      this._setVideo(false);
      this._setScreenshare(false);
    });

    room.addListener("connected", () => {
      this.#setState("CONNECTED");
      // through the mic queue, so muting while the mic is still starting sticks
      this.syncMicrophone();
      for (const p of room.remoteParticipants.values()) {
        const screenShareTrack = p.getTrackPublication(
          Track.Source.ScreenShare,
        );
        if (screenShareTrack) {
          this.screenShareTracks.add(screenShareTrack.trackSid);
        }
      }
      this.sound.playSound("userJoinVoice");
    });

    room.addListener("disconnected", () => this.#setState("DISCONNECTED"));

    room.addListener("localTrackPublished", (pub) => {
      if (pub.audioTrack && pub.audioTrack.source === Track.Source.Microphone) {
        if (!pub.audioTrack.getProcessor()) {
          pub.audioTrack?.setProcessor(
            (this.voiceProcessor = new VoiceProcessor(this._settings)),
          );
        }
      }
    });

    room.addListener("participantConnected", () => {
      this.sound.playSound("userJoinVoice");
    });

    room.addListener("participantDisconnected", () => {
      this.sound.playSound("userLeaveVoice");
    });

    room.addListener("trackPublished", (pub) => {
      if (pub.source === Track.Source.ScreenShare) {
        pub.once("subscribed", (track) => {
          // Play the sound once playback starts, which might be quite a bit after subscription
          // as it starts paused for the screen share settings modal.
          track.once("videoPlaybackStarted", () => {
            this.sound.playSound("streamStart");
            if (track.sid) {
              this.screenShareTracks.add(track.sid);
            }
          });
        });
      }
    });

    room.addListener("trackUnpublished", (unpub) => {
      if (this.screenShareTracks.has(unpub.trackSid)) {
        this.sound.playSound("streamEnd");
        this.screenShareTracks.delete(unpub.trackSid);
      }
    });

    // Another connect() or disconnect() may run while this one is waiting,
    // e.g. when quickly switching channels. Stop as soon as this room is no
    // longer the current one, so it can't stay connected in the background.
    const isCurrent = () => this.room() === room;

    // Gather latency
    const selected = await Promise.any(
      this.config.features.livekit.nodes.map(async (node) => {
        return fetch(node.public_url.replace("wss", "https")).then(() => {
          return node.name;
        });
      }),
    );
    if (!isCurrent()) return;

    if (!auth) {
      auth = await channel.joinCall(selected);
      if (!isCurrent()) return;
    }

    try {
      await room.connect(auth.url, auth.token, {
        autoSubscribe: false,
      });
    } finally {
      // disconnect() may have been called while connecting
      if (!isCurrent()) room.disconnect();
    }
  }

  disconnect() {
    this.device.releaseWakeLock();
    clearTimeout(this.#pushToTalkTimer);
    this.#setPushToTalkActive(false);
    this.#setPushToMuteActive(false);
    try {
      const room = this.room();
      if (!room) return;

      room.removeAllListeners();
      room.disconnect();

      batch(() => {
        this.#setState("READY");
        this.#setRoom();
        this.#setChannel();
        this._setLayout();
        this.vidTracks = () => [];
      });

      this.screenShareTracks = new Set();

      this.sound.playSound("userLeaveVoice");
    } catch (e) {
      this.onErr(e);
    }
  }

  async toggleDeafen(fromMute?: boolean) {
    if (!this.room()) return this.onErr("invalid state");

    this._settings.deafen = !this._settings.deafen;
    if (fromMute) this._settings.micOn = true;
    this.sound.playSound(this._settings.deafen ? "deafen" : "undeafen");
    await this.syncMicrophone();
  }

  async toggleMute() {
    if (this._settings.deafen) {
      return this.toggleDeafen(true);
    }
    if (!this.room()) return this.onErr("invalid state");

    // flip the saved state and let the mic queue catch up, so a toggle right
    // after letting go of a key can't read a mic that's still changing
    this._settings.micOn = !this._settings.micOn;
    this.sound.playSound(this._settings.micOn ? "unmute" : "mute");
    await this.syncMicrophone();
  }

  /**
   * Whether push to talk is the input mode
   */
  pushToTalk() {
    return this._settings.inputMode === "push_to_talk";
  }

  /**
   * Whether the held keys currently allow sending audio
   */
  protected keysAllowMic() {
    return this.pushToTalk()
      ? this.pushToTalkActive()
      : !this.pushToMuteActive();
  }

  /**
   * Whether we're actually sending mic audio right now
   */
  transmitting() {
    return this.microphone() && this.keysAllowMic();
  }

  /**
   * Push to talk key went down or up. Doesn't care where the key came from,
   * so a desktop global shortcut can call this the same way.
   * @param held Whether it's held
   */
  setPushToTalk(held: boolean) {
    clearTimeout(this.#pushToTalkTimer);

    if (held) {
      if (!this.pushToTalk()) return;
      this.#setPushToTalkActive(true);
      this.syncMicrophone();
    } else if (this.pushToTalkActive()) {
      // short delay so the end of what you said doesn't get cut off
      this.#pushToTalkTimer = setTimeout(() => {
        this.#setPushToTalkActive(false);
        this.syncMicrophone();
      }, this._settings.pushToTalkReleaseDelay ?? 200);
    }
  }

  /**
   * Push to mute key went down or up, only does anything in voice activity
   * @param held Whether it's held
   */
  setPushToMute(held: boolean) {
    if (held && this.pushToTalk()) return;
    if (this.pushToMuteActive() === held) return;

    this.#setPushToMuteActive(held);
    this.syncMicrophone();
  }

  /**
   * Turn the mic on or off to match mute, deafen and the held keys,
   * without touching the saved mic state
   */
  protected syncMicrophone() {
    return (this.#micSync = this.#micSync
      .then(async () => {
        const room = this.room();
        if (!room || this.state() !== "CONNECTED" || !this.speakingPermission)
          return;

        const enabled =
          this._settings.micOn && !this._settings.deafen && this.keysAllowMic();

        if (room.localParticipant.isMicrophoneEnabled !== enabled) {
          try {
            await room.localParticipant.setMicrophoneEnabled(enabled);
          } catch (e) {
            // couldn't turn it on (e.g. no permission), so show it muted and
            // let the next click try again
            if (enabled) this._settings.micOn = false;
            throw e;
          }
        }
      })
      .catch((e) => this.onErr(e)));
  }

  getConnectedUser(userId: string) {
    return this.room()?.getParticipantByIdentity(userId);
  }

  getMicrophoneTrack(): LocalTrackPublication | undefined {
    const track = this.room()?.localParticipant.getTrackPublication(
      Track.Source.Microphone,
    );
    return track;
  }

  get listenPermission() {
    return !!this.channel()?.havePermission("Listen");
  }

  get speakingPermission() {
    return !!this.channel()?.havePermission("Speak");
  }

  protected onErr(e: unknown) {
    if ((e as Error).name !== "NotAllowedError")
      this.openModal({ type: "error2", error: e });
  }
}
