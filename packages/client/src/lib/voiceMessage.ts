import type { File, Message } from "@murphy/lib";

/** Same shape as in the phone app: the sound is a file, this describes it */
const FORMAT = "chat.stoat.VoiceMessage";

const BARS = 64;

export const SHORTEST = 1_000;
export const LONGEST = 15 * 60_000;

/** Browsers may call a recording without a picture a video as well */
const TYPES: Record<string, string[]> = {
  m4a: ["audio/mp4", "audio/x-m4a", "audio/m4a", "video/mp4"],
  ogg: ["audio/ogg", "audio/opus", "application/ogg"],
  webm: ["audio/webm", "video/webm"],
};

/** Kinds of recordings, the ones that every device plays first */
const RECORDED = [
  ["audio/mp4", "m4a"],
  ["audio/ogg;codecs=opus", "ogg"],
  ["audio/webm;codecs=opus", "webm"],
  ["audio/webm", "webm"],
];

export interface VoiceMessage {
  /** Length in milliseconds */
  duration: number;
  /** Loudness over time, from 0 to 255 */
  waveform: number[];
}

/**
 * Read the description of a voice message
 */
export function parseVoiceMessage(content?: string): VoiceMessage | undefined {
  if (!content?.startsWith("{") || !content.includes(FORMAT)) return;
  try {
    const { x, y, z, w, ...other } = JSON.parse(content);
    if (
      x === FORMAT &&
      y === 1 &&
      Number.isInteger(z) &&
      z >= SHORTEST &&
      z <= LONGEST &&
      Array.isArray(w) &&
      w.length > 0 &&
      w.length <= BARS &&
      w.every((v) => Number.isInteger(v) && v >= 0 && v <= 255) &&
      !Object.keys(other).length
    )
      return { duration: z, waveform: w };
  } catch {
    // ordinary text
  }
}

/**
 * Voice message inside of a message, if it is one
 */
export function voiceMessageIn(
  message: Pick<Message, "content"> & {
    attachments?: Pick<File, "filename" | "contentType">[];
  },
) {
  if (message.attachments?.length !== 1) return;
  const [{ filename, contentType }] = message.attachments;
  const extension = filename?.split(".").pop()?.toLowerCase() ?? "";
  const type = contentType?.split(";")[0].trim().toLowerCase() ?? "";
  if (TYPES[extension]?.includes(type))
    return parseVoiceMessage(message.content);
}

/**
 * Text that makes a message with a recording a voice message
 */
export function describeVoiceMessage({ duration, waveform }: VoiceMessage) {
  return JSON.stringify({ x: FORMAT, y: 1, z: duration, w: waveform });
}

/**
 * Turn loudness measured while recording into bars
 */
export function toWaveform(levels: number[]): number[] {
  if (!levels.length) return Array(BARS).fill(0);
  const peaks = Array.from({ length: BARS }, (_, index) => {
    const start = Math.floor((index * levels.length) / BARS);
    const end = Math.ceil(((index + 1) * levels.length) / BARS);
    return Math.max(...levels.slice(start, Math.max(end, start + 1)));
  });
  const loudest = Math.max(...peaks);
  return peaks.map((peak) =>
    // the root keeps one loud moment from flattening everything else
    loudest > 0 ? Math.round(Math.sqrt(peak / loudest) * 255) : 0,
  );
}

/**
 * Minutes and seconds
 */
export function formatLength(milliseconds: number) {
  const seconds = Math.floor(milliseconds / 1_000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export const canRecord = () =>
  typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices;

export interface Recording extends VoiceMessage {
  file: globalThis.File;
}

/**
 * Record the microphone
 * @param deviceId Microphone chosen for calls
 * @param onLevel Called with the loudness from 0 to 1 several times a second
 */
export async function startRecording(
  deviceId: string | undefined,
  onLevel: (level: number) => void,
) {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      deviceId: deviceId && deviceId !== "default" ? deviceId : undefined,
      noiseSuppression: true,
      echoCancellation: true,
      autoGainControl: true,
    },
  });

  const [mimeType, extension] = RECORDED.find(([type]) =>
    MediaRecorder.isTypeSupported(type),
  ) ?? [undefined, "webm"];
  const recorder = new MediaRecorder(stream, {
    mimeType,
    audioBitsPerSecond: 48_000,
  });

  const chunks: Blob[] = [];
  recorder.ondataavailable = (event) => chunks.push(event.data);

  const context = new AudioContext();
  const analyser = context.createAnalyser();
  context.createMediaStreamSource(stream).connect(analyser);
  const samples = new Float32Array(analyser.fftSize);
  const levels: number[] = [];
  const timer = setInterval(() => {
    analyser.getFloatTimeDomainData(samples);
    const level = samples.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
    levels.push(level);
    onLevel(level);
  }, 50);

  // keeps what was recorded until then, it can still be sent
  const limit = setTimeout(() => {
    clearInterval(timer);
    recorder.stop();
  }, LONGEST);

  const release = () => {
    clearInterval(timer);
    clearTimeout(limit);
    stream.getTracks().forEach((track) => track.stop());
    void context.close();
  };

  const started = performance.now();
  recorder.start();

  return {
    /** Throw the recording away */
    cancel() {
      recorder.ondataavailable = null;
      if (recorder.state !== "inactive") recorder.stop();
      release();
    },
    /** Finish, gives nothing if it was too short */
    async finish(): Promise<Recording | undefined> {
      const duration = Math.round(performance.now() - started);
      if (recorder.state !== "inactive")
        await new Promise((resolve) => {
          recorder.onstop = resolve;
          recorder.stop();
        });
      release();
      if (duration < SHORTEST) return;
      return {
        duration: Math.min(duration, LONGEST),
        waveform: toWaveform(levels),
        file: new globalThis.File(
          chunks,
          `voice-message-${Date.now()}.${extension}`,
          { type: recorder.mimeType.split(";")[0] },
        ),
      };
    },
  };
}
