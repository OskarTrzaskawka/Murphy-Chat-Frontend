import { complete } from "./complete.mjs";
import {
  RATE,
  TAU,
  Track,
  air,
  attack,
  bell,
  bloop,
  decay,
  glide,
  hump,
  pitch,
  play,
} from "./kit.mjs";

/** A small bird, its pitch jumps up and falls within a moment */
function chirp(low, high) {
  let phase = 0;
  return (t, x) => {
    phase += (low + (high - low) * Math.sin(Math.PI * x ** 0.6)) / RATE;
    return (
      Math.sin(TAU * phase) *
      Math.sin(Math.PI * x) ** 0.7 *
      (1 + 0.25 * Math.sin(TAU * 60 * t))
    );
  };
}

/** Music box */
function box(note, length = 0.7) {
  const f = pitch(note);
  return (t) =>
    (Math.sin(TAU * f * t) * decay(t, length) +
      Math.sin(TAU * f * 3 * t) * decay(t, length * 0.3) * 0.25 +
      Math.sin(TAU * f * 5.4 * t) * decay(t, length * 0.08) * 0.2) *
    attack(t, 0.001);
}

const tweet = (track, at, times = 3, gain = 0.4, pan = 0.4) => {
  for (let i = 0; i < times; i++)
    track.add(at + i * 0.11, 0.08, chirp(2700 + i * 180, 4300 + i * 260), {
      gain,
      pan,
    });
  return track;
};

/** From Palm Sunday until the day after Easter Monday */
const sounds = {
  message: [
    0.09,
    () =>
      tweet(
        new Track(0.9).add(0, 0.7, box("C6", 0.5), { gain: 0.6 }),
        0.06,
        2,
        0.35,
      ).reverb(0.12, 1),
  ],
  directMessage: [
    0.095,
    () => {
      const track = new Track(1.2);
      ["G5", "C6", "E6"].forEach((note, i) =>
        track.add(i * 0.08, 0.8, box(note, 0.6), { gain: 0.55 }),
      );
      return tweet(track, 0.26, 2, 0.28).reverb(0.14, 1);
    },
  ],
  mention: [
    0.11,
    () =>
      tweet(new Track(1.5), 0, 4, 0.45, -0.3)
        .add(0.42, 0.9, box("E6", 0.7), { gain: 0.6 })
        .add(0.54, 0.9, box("G6", 0.8), { gain: 0.6, pan: 0.3 })
        .reverb(0.14, 1.1),
  ],
  messageSent: [
    0.035,
    () =>
      new Track(0.4)
        .add(0, 0.1, glide(380, 900, 0.08), { gain: 0.7 })
        .add(0.08, 0.1, air(2000, 6000, hump(0.4), 1.5), { gain: 0.4 })
        .reverb(0.06, 0.7),
  ],
  reaction: [0.06, () => tweet(new Track(0.5), 0, 1, 0.8, 0).reverb(0.1, 0.9)],
  // a rabbit hops closer
  friendRequest: [
    0.11,
    () => {
      const track = new Track(1.8);
      ["C5", "E5", "G5"].forEach((note, i) =>
        track
          .add(i * 0.17, 0.16, glide(240, 520, 0.1), {
            gain: 0.5,
            pan: i * 0.5 - 0.6,
          })
          .add(i * 0.17 + 0.05, 0.7, box(note, 0.5), { gain: 0.55 }),
      );
      track.add(0.56, 1, box("C6", 0.9), { gain: 0.6 });
      return tweet(track, 0.8, 3, 0.25).reverb(0.14, 1.1);
    },
  ],
  friendRequestSent: [
    0.08,
    () => {
      const track = new Track(1.1);
      [0, 0.14, 0.28].forEach((at, i) =>
        track.add(at, 0.15, glide(260 + i * 80, 560 + i * 120, 0.1), {
          gain: 0.6,
          pan: i * 0.6 - 0.5,
        }),
      );
      return track
        .add(0.34, 0.7, box("G6", 0.6), { gain: 0.4, pan: 0.6 })
        .reverb(0.12, 1);
    },
  ],
  friendAccepted: [
    0.115,
    () => {
      const track = new Track(2.2);
      play(
        track,
        330,
        [
          [0, "C5"],
          [1, "E5"],
          [2, "G5"],
          [3, "C6"],
          [4, "G5"],
          [5, "C6", 2],
        ],
        box,
        { gain: 0.6, ring: 0.5 },
      );
      track.add(0.9, 1.2, bell("C6", 1), { gain: 0.25 });
      return tweet(track, 1.1, 3, 0.25).reverb(0.16, 1.2);
    },
  ],
  userJoinVoice: [
    0.115,
    () =>
      tweet(
        new Track(1.9)
          .add(0, 0.9, bell("G5", 0.8), { gain: 0.5, pan: -0.25 })
          .add(0.18, 1.5, bell("C6", 1.1), { gain: 0.55, pan: 0.25 }),
        0.4,
        3,
        0.25,
      ).reverb(0.16, 1.2),
  ],
  userLeaveVoice: [
    0.105,
    () => {
      const track = new Track(1.2);
      ["G5", "E5", "C5"].forEach((note, i) =>
        track
          .add(i * 0.15, 0.6, box(note, 0.5), { gain: 0.55, pan: i * 0.4 })
          .add(i * 0.15, 0.14, glide(420 - i * 70, 220, 0.1), {
            gain: 0.4 - i * 0.1,
            pan: i * 0.5,
          }),
      );
      return track.reverb(0.12, 1);
    },
  ],
  // Vivaldi, "Spring"; loops cleanly
  ringtoneIncoming: [
    0.12,
    () => {
      const tempo = 126;
      const beat = 60 / tempo;
      const track = new Track(16 * beat);
      const start = [
        [0, "E5"],
        [1, "G#5"],
        [2, "G#5"],
        [3, "G#5", 0.5],
        [3.5, "F#5", 0.25],
        [3.75, "E5", 0.25],
      ];
      [
        [...start, [4, "B5", 2.5], [6.5, "B5", 0.25], [6.75, "A5", 0.25]],
        [
          ...start,
          [4, "B5", 1.5],
          [5.5, "A5", 0.5],
          [6, "G#5", 0.5],
          [6.5, "F#5", 0.5],
          [7, "E5"],
        ],
      ].forEach((part, i) => {
        const at = i * 8 * beat;
        play(track, tempo, part, box, { start: at, gain: 0.5, ring: 0.3 });
        play(
          track,
          tempo,
          part,
          (note, length) => bloop(note, length, { bright: 0.7, knock: 0.4 }),
          { start: at, gain: 0.35, ring: 0 },
        );
      });
      "E3 E3 B2 E3 E3 E3 B2 E3".split(" ").forEach((note, i) => {
        track.add(i * 2 * beat, 0.4, bloop(note, 0.35, { bright: 0.25 }), {
          gain: 0.55,
        });
        for (const high of ["G#4", "B4"])
          track.add(
            (i * 2 + 1) * beat,
            0.25,
            bloop(high, 0.2, { bright: 0.4, knock: 0.3 }),
            { gain: 0.26 },
          );
      });
      tweet(track, 5 * beat, 4, 0.14);
      tweet(track, 14.4 * beat, 4, 0.14, -0.5);
      return track.reverb(0.12, 1);
    },
  ],
};

export default complete(sounds, {
  voice: box,
  accent: (track, at) => tweet(track, at + 0.05, 3, 0.22),
  scale: ["C5", "D5", "E5", "G5", "A5", "C6", "E6"],
  chord: ["C5", "E5", "G5"],
  wrong: ["C5", "F#4"],
  room: 1,
});
