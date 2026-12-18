import type { EncodedPacket } from "mediabunny";

/** How much of the past a clip holds, in seconds */
export const CLIP_LENGTH = 30;

const FRAME_RATE = 30;
/** Pictures that don't need the ones before them, so that a clip can start there */
const KEY_FRAME_EVERY = 2;
/** Keeps 30 seconds below the limit for uploads */
const VIDEO_BITRATE = 4_000_000;
const AUDIO_BITRATE = 128_000;

type Packet = { chunk: EncodedVideoChunk | EncodedAudioChunk; time: number };

/** Codecs that can be in an MP4, the ones that the graphics card knows first */
const VIDEO_CODECS = [
  { name: "avc", id: "avc1.640028" },
  { name: "avc", id: "avc1.42e028" },
  { name: "vp9", id: "vp09.00.40.08" },
] as const;
const AUDIO_CODECS = [
  { name: "aac", id: "mp4a.40.2" },
  { name: "opus", id: "opus" },
] as const;

/** Only Chromium can read the pictures of a screen one by one, so also the PC app */
export const canClip = () =>
  typeof window !== "undefined" &&
  "MediaStreamTrackProcessor" in window &&
  "VideoEncoder" in window &&
  "AudioEncoder" in window &&
  !!navigator.mediaDevices?.getDisplayMedia;

/**
 * Index of the packet that a clip starts with: the last picture that stands on
 * its own and is old enough, or the first one if the recording is shorter
 */
export function clipStart(
  packets: { time: number; key: boolean }[],
  from: number,
) {
  let start = packets.findIndex(({ key }) => key);
  packets.forEach(({ time, key }, index) => {
    if (key && time <= from) start = index;
  });
  return start;
}

/**
 * Keeps the last seconds of a screen in memory, and only writes a file when
 * somebody wants one
 */
export class ClipRecorder {
  #stream: MediaStream;
  #context = new AudioContext({ sampleRate: 48_000 });
  #running = true;

  #video: Packet[] = [];
  #videoMeta?: EncodedVideoChunkMetadata;
  #videoCodec?: (typeof VIDEO_CODECS)[number]["name"];
  #encoder?: VideoEncoder;

  #audio: Packet[] = [];
  #audioMeta?: EncodedAudioChunkMetadata;
  #audioCodec?: (typeof AUDIO_CODECS)[number]["name"];
  #audioEncoder?: AudioEncoder;
  /** Between the clock of the sound and ours */
  #audioOffset?: number;

  /**
   * @param stream Screen, with or without its sound
   * @param microphone Own voice, which the sound of the screen doesn't have
   * @param onEnd Called when the window that is recorded was closed
   */
  constructor(
    stream: MediaStream,
    microphone: MediaStreamTrack | undefined,
    onEnd: () => void,
  ) {
    this.#stream = stream;
    const [screen] = stream.getVideoTracks();
    screen.addEventListener("ended", () => {
      this.stop();
      onEnd();
    });

    const mixed = this.#context.createMediaStreamDestination();
    const sounds = [...stream.getAudioTracks(), microphone].filter(
      (track) => !!track,
    );
    for (const track of sounds)
      this.#context
        .createMediaStreamSource(new MediaStream([track]))
        .connect(mixed);

    void this.#readVideo(screen).catch(() => this.stop());
    if (sounds.length)
      void this.#readAudio(mixed.stream.getAudioTracks()[0]).catch(() => {});
  }

  get running() {
    return this.#running;
  }

  stop() {
    if (!this.#running) return;
    this.#running = false;
    this.#stream.getTracks().forEach((track) => track.stop());
    if (this.#encoder?.state === "configured") this.#encoder.close();
    if (this.#audioEncoder?.state === "configured") this.#audioEncoder.close();
    void this.#context.close();
    this.#video = [];
    this.#audio = [];
  }

  /** Forget what is too old for a clip */
  #trim(packets: Packet[]) {
    // some more, as a clip can only start at certain pictures
    const oldest = now() - (CLIP_LENGTH + KEY_FRAME_EVERY * 2) * 1e6;
    let count = 0;
    while (count < packets.length && packets[count].time < oldest) count++;
    // not for every packet, moving all of them costs something
    if (count > 200) packets.splice(0, count);
  }

  async #readVideo(track: MediaStreamTrack) {
    let size = "";
    let offset: number | undefined;
    let lastKey = 0;

    for await (const frame of framesOf<VideoFrame>(track)) {
      if (!this.#running) return frame.close();
      // most encoders only take even numbers
      const width = frame.displayWidth & ~1;
      const height = frame.displayHeight & ~1;

      // another size needs another encoder, and can't be in the same file
      if (size !== `${width}x${height}`) {
        size = `${width}x${height}`;
        if (this.#encoder?.state === "configured") this.#encoder.close();
        this.#video = [];
        this.#videoMeta = undefined;
        this.#encoder = await this.#createEncoder(width, height);
        lastKey = 0;
      }

      // a computer that is busy with a game may skip some pictures
      if (this.#encoder!.encodeQueueSize > 4) {
        frame.close();
        continue;
      }

      offset ??= now() - frame.timestamp;
      const time = frame.timestamp + offset;
      const keyFrame = time - lastKey >= KEY_FRAME_EVERY * 1e6;
      if (keyFrame) lastKey = time;
      const stamped = new VideoFrame(frame, { timestamp: time });
      frame.close();
      this.#encoder!.encode(stamped, { keyFrame });
      stamped.close();
    }
  }

  async #createEncoder(width: number, height: number) {
    for (const { name, id } of VIDEO_CODECS)
      for (const hardwareAcceleration of [
        "prefer-hardware",
        "no-preference",
      ] as const) {
        const config: VideoEncoderConfig = {
          codec: id,
          width,
          height,
          framerate: FRAME_RATE,
          bitrate: VIDEO_BITRATE,
          latencyMode: "realtime",
          hardwareAcceleration,
        };
        const { supported } = await VideoEncoder.isConfigSupported(
          config,
        ).catch(() => ({ supported: false }));
        if (!supported) continue;

        const encoder = new VideoEncoder({
          output: (chunk, meta) => {
            if (meta?.decoderConfig) this.#videoMeta = meta;
            this.#video.push({ chunk, time: chunk.timestamp });
            this.#trim(this.#video);
          },
          error: () => this.stop(),
        });
        encoder.configure(config);
        this.#videoCodec = name;
        return encoder;
      }
    throw new Error("No encoder for this screen");
  }

  async #readAudio(track: MediaStreamTrack) {
    for await (const data of framesOf<AudioData>(track)) {
      if (!this.#running) return data.close();
      this.#audioEncoder ??= await this.#createAudioEncoder(data);
      this.#audioOffset ??= now() - data.timestamp;
      this.#audioEncoder.encode(data);
      data.close();
    }
  }

  async #createAudioEncoder(data: AudioData) {
    for (const { name, id } of AUDIO_CODECS) {
      const config: AudioEncoderConfig = {
        codec: id,
        sampleRate: data.sampleRate,
        numberOfChannels: data.numberOfChannels,
        bitrate: AUDIO_BITRATE,
      };
      const { supported } = await AudioEncoder.isConfigSupported(config).catch(
        () => ({ supported: false }),
      );
      if (!supported) continue;

      const encoder = new AudioEncoder({
        output: (chunk, meta) => {
          if (meta?.decoderConfig) this.#audioMeta = meta;
          this.#audio.push({
            chunk,
            time: chunk.timestamp + this.#audioOffset!,
          });
          this.#trim(this.#audio);
        },
        error: () => {},
      });
      encoder.configure(config);
      this.#audioCodec = name;
      return encoder;
    }
    throw new Error("No encoder for sound");
  }

  /**
   * Write the last seconds into a file
   * @returns Nothing if there is no picture yet
   */
  async save(): Promise<File | undefined> {
    const {
      BufferTarget,
      EncodedAudioPacketSource,
      EncodedPacket,
      EncodedVideoPacketSource,
      Mp4OutputFormat,
      Output,
    } = await import("mediabunny");

    const pictures = this.#video.map((packet) => ({
      ...packet,
      key: packet.chunk.type === "key",
    }));
    const start = clipStart(pictures, now() - CLIP_LENGTH * 1e6);
    if (start < 0 || !this.#videoMeta || !this.#videoCodec) return;
    const video = pictures.slice(start);
    const begin = video[0].time;
    const audio = this.#audio.filter(({ time }) => time >= begin);

    const target = new BufferTarget();
    const output = new Output({
      format: new Mp4OutputFormat({ fastStart: "in-memory" }),
      target,
    });
    const videoSource = new EncodedVideoPacketSource(this.#videoCodec);
    output.addVideoTrack(videoSource, { frameRate: FRAME_RATE });
    const audioSource =
      audio.length && this.#audioCodec && this.#audioMeta
        ? new EncodedAudioPacketSource(this.#audioCodec)
        : undefined;
    if (audioSource) output.addAudioTrack(audioSource);
    await output.start();

    const shifted = ({ chunk, time }: Packet): EncodedPacket =>
      EncodedPacket.fromEncodedChunk(chunk).clone({
        timestamp: (time - begin) / 1e6,
      });
    for (const packet of video)
      await videoSource.add(shifted(packet), this.#videoMeta);
    if (audioSource)
      for (const packet of audio)
        await audioSource.add(shifted(packet), this.#audioMeta);

    await output.finalize();
    return new File([target.buffer!], `clip-${Date.now()}.mp4`, {
      type: "video/mp4",
    });
  }
}

/** Microseconds on a clock that pictures and sound share */
const now = () => performance.now() * 1_000;

async function* framesOf<T>(track: MediaStreamTrack): AsyncGenerator<T> {
  const processor = new (
    window as never as {
      MediaStreamTrackProcessor: new (options: { track: MediaStreamTrack }) => {
        readable: ReadableStream<T>;
      };
    }
  ).MediaStreamTrackProcessor({ track });
  const reader = processor.readable.getReader();
  while (true) {
    const { done, value } = await reader.read();
    if (done) return;
    yield value;
  }
}
