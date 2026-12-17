import { complete } from "./complete.mjs";
import {
  TAU,
  Track,
  air,
  attack,
  bell,
  decay,
  glass,
  glide,
  hump,
  pad,
  pitch,
} from "./kit.mjs";

/** Harp string */
function harp(note, length = 0.9) {
  const f = pitch(note);
  return (t) => {
    let out = 0;
    for (let i = 1; i < 8; i++)
      out +=
        (Math.sin(TAU * f * i * (1 + i * i * 0.0001) * t) *
          decay(t, length / i ** 0.75) *
          Math.sin(i * 1.1)) /
        i;
    return out * attack(t, 0.002);
  };
}

const heartbeat = (track, gain = 1, at = 0) =>
  track
    .add(at, 0.2, glide(95, 48, 0.16, 3), { gain })
    .add(at + 0.15, 0.24, glide(80, 42, 0.2, 3), { gain: gain * 0.75 });

/** Strings one after another, from left to right */
const sweep = (track, notes, at, step, gain = 0.5) => {
  notes.forEach((note, i) =>
    track.add(at + i * step, 1.2, harp(note, 1), {
      gain,
      pan: (i / notes.length) * 1.4 - 0.7,
    }),
  );
  return track;
};

/** Around the 14th of February */
const sounds = {
  message: [
    0.095,
    () => sweep(new Track(1.2), ["E5", "B5"], 0, 0.1, 0.7).reverb(0.18, 1.1),
  ],
  directMessage: [
    0.1,
    () =>
      sweep(new Track(1.4), ["A4", "C#5", "E5", "A5"], 0, 0.06).reverb(
        0.2,
        1.2,
      ),
  ],
  mention: [
    0.12,
    () =>
      sweep(
        heartbeat(new Track(1.8), 1.1),
        ["E5", "G#5", "B5", "E6"],
        0.32,
        0.07,
      ).reverb(0.18, 1.2),
  ],
  messageSent: [
    0.035,
    () =>
      new Track(0.5)
        .add(0, 0.05, air(800, 3000, hump(0.5), 1.5), { gain: 0.8 })
        .add(0.03, 0.14, glide(700, 1500, 0.1), { gain: 0.5 })
        .reverb(0.08, 0.8),
  ],
  reaction: [0.07, () => heartbeat(new Track(0.6)).reverb(0.05, 0.8)],
  friendRequest: [
    0.11,
    () =>
      sweep(heartbeat(new Track(2.2)), ["D5", "F#5", "A5", "D6"], 0.36, 0.08)
        .add(0.68, 1.3, bell("D6", 1.1), { gain: 0.2 })
        .reverb(0.2, 1.3),
  ],
  friendRequestSent: [
    0.08,
    () =>
      sweep(
        new Track(1.3).add(0, 0.5, air(600, 6500, hump(0.4), 1.8), {
          gain: 0.45,
          pan: (x) => x * 1.6 - 0.8,
        }),
        ["A5", "C#6", "E6"],
        0.08,
        0.07,
      ).reverb(0.2, 1.2),
  ],
  friendAccepted: [
    0.115,
    () =>
      sweep(
        new Track(2.8),
        ["D4", "A4", "D5", "F#5", "A5", "D6", "F#6"],
        0,
        0.06,
      )
        .add(
          0.4,
          1.8,
          pad(["D4", "F#4", "A4"], 1.8, { from: 800, to: 2400, rise: 0.2 }),
          { gain: 0.35 },
        )
        .add(0.45, 1.6, glass("A6", 1), { gain: 0.1 })
        .reverb(0.22, 1.4),
  ],
  userJoinVoice: [
    0.115,
    () =>
      sweep(new Track(2), ["G4", "B4", "D5"], 0, 0.05, 0.4)
        .add(0.15, 1.6, bell("G5", 1.2), { gain: 0.5 })
        .reverb(0.18, 1.2),
  ],
  userLeaveVoice: [
    0.11,
    () =>
      sweep(new Track(1.7), ["D5", "B4", "G4", "D4"], 0, 0.1).reverb(0.18, 1.2),
  ],
  // Pachelbel, Canon in D; loops cleanly
  ringtoneIncoming: [
    0.115,
    () => {
      const beat = 60 / 104;
      const track = new Track(16 * beat);
      const bass = "D3 A2 B2 F#2 G2 D2 G2 A2".split(" ");
      const high = "F#6 E6 D6 C#6 B5 A5 B5 C#6".split(" ");
      const low = "D6 C#6 B5 A5 G5 F#5 G5 E5".split(" ");
      const chords = [
        "D4 F#4 A4",
        "C#4 E4 A4",
        "D4 F#4 B4",
        "C#4 F#4 A4",
        "B3 D4 G4",
        "A3 D4 F#4",
        "B3 D4 G4",
        "C#4 E4 A4",
      ].map((chord) => chord.split(" "));
      bass.forEach((note, i) => {
        const at = i * 2 * beat;
        track
          .add(at, 1.6, harp(note, 1.5), { gain: 0.6 })
          .add(at, 1.4, bell(high[i], 1), { gain: 0.36 })
          .add(at + beat, 1, harp(low[i], 0.9), { gain: 0.4, pan: 0.4 });
        [...chords[i], chords[i][1]].forEach((inner, n) =>
          track.add(at + n * 0.5 * beat, 0.9, harp(inner, 0.8), {
            gain: 0.36,
            pan: n * 0.35 - 0.5,
          }),
        );
      });
      return track.reverb(0.16, 1.3);
    },
  ],
};

export default complete(sounds, {
  voice: harp,
  accent: (track, at) => heartbeat(track, 0.7, at),
  scale: ["D5", "E5", "F#5", "A5", "B5", "D6", "F#6"],
  chord: ["D5", "F#5", "A5"],
  wrong: ["D5", "G#4"],
  room: 1.3,
});
