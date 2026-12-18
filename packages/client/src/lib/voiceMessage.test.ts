import { describe, expect, it } from "vitest";

import {
  describeVoiceMessage,
  formatLength,
  parseVoiceMessage,
  toWaveform,
  voiceMessageIn,
} from "./voiceMessage";

const voice = { duration: 4_200, waveform: [0, 128, 255] };
const content = describeVoiceMessage(voice);

describe("voice messages", () => {
  it("reads what it wrote", () => {
    expect(parseVoiceMessage(content)).toEqual(voice);
  });

  it("leaves other text alone", () => {
    expect(parseVoiceMessage("hello")).toBeUndefined();
    expect(parseVoiceMessage('{"x":1}')).toBeUndefined();
    expect(parseVoiceMessage(content + " ")).toEqual(voice);
    expect(parseVoiceMessage(content.replace("255", "256"))).toBeUndefined();
    expect(parseVoiceMessage(content.replace("4200", "900"))).toBeUndefined();
  });

  it("needs one recording", () => {
    const file = { filename: "voice.webm", contentType: "video/webm" };
    expect(voiceMessageIn({ content, attachments: [file] })).toEqual(voice);
    expect(voiceMessageIn({ content, attachments: [] })).toBeUndefined();
    expect(voiceMessageIn({ content, attachments: [file, file] })).toBe(
      undefined,
    );
    expect(
      voiceMessageIn({
        content,
        attachments: [{ filename: "a.png", contentType: "image/png" }],
      }),
    ).toBeUndefined();
  });

  it("makes 64 bars out of any number of readings", () => {
    expect(toWaveform([])).toHaveLength(64);
    expect(toWaveform([0.1, 0.4])).toHaveLength(64);
    const bars = toWaveform(Array.from({ length: 1_000 }, (_, i) => i / 1_000));
    expect(bars).toHaveLength(64);
    expect(bars[63]).toBe(255);
    expect(bars[0]).toBeLessThan(bars[63]);
  });

  it("formats the length", () => {
    expect(formatLength(65_900)).toBe("1:05");
  });
});
