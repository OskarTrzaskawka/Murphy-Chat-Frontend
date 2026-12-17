import { complete } from "./complete.mjs";
import {
  RATE,
  TAU,
  Track,
  air,
  attack,
  click,
  decay,
  filter,
  glass,
  glide,
  hump,
  pitch,
  play,
  random,
  slam,
} from "./kit.mjs";

/** Xylophone made of bones */
function bone(note, length = 0.22) {
  const f = pitch(note);
  const knock = filter("band", 2);
  return (t) =>
    (Math.sin(TAU * f * t) * decay(t, length) +
      Math.sin(TAU * f * 2.76 * t) * decay(t, length * 0.35) * 0.5 +
      Math.sin(TAU * f * 5.4 * t) * decay(t, length * 0.15) * 0.3 +
      knock(random(), 1700) * decay(t, 0.02) * 1.4) *
    attack(t, 0.001);
}

/** Theremin, the ghost of the set. Slides through a list of notes. */
function ghost(notes) {
  const steps = notes.map(pitch);
  const wind = filter("band", 4);
  let phase = 0;
  return (t, x) => {
    const at = x * (steps.length - 1);
    const i = Math.min(steps.length - 2, Math.floor(at));
    const ease = (1 - Math.cos((at - i) * Math.PI)) / 2;
    const f =
      steps[i] *
      (steps[i + 1] / steps[i]) ** ease *
      (1 + 0.018 * Math.sin(TAU * 6 * t) * Math.min(1, t * 4));
    phase += f / RATE;
    const tone =
      Math.sin(TAU * phase) +
      0.22 * Math.sin(2 * TAU * phase) +
      0.08 * Math.sin(3 * TAU * phase);
    return (tone + wind(random(), f) * 0.5) * Math.sin(Math.PI * x) ** 0.6;
  };
}

/** Old hinge: short pulses that speed up and slow down */
function creak(from, to) {
  const body = [filter("band", 7), filter("band", 5)];
  const shape = hump(0.4);
  let phase = 0;
  return (t, x) => {
    const rate = from + (to - from) * Math.sin(x * 2.6) + 9 * Math.sin(t * 19);
    phase += rate / RATE;
    const pulse = (1 - (phase % 1)) ** 9 + random() * 0.04;
    const f = 620 + 500 * Math.sin(x * 3) + rate * 2;
    return (body[0](pulse, f) + 0.7 * body[1](pulse, f * 2.3)) * shape(x) * 1.2;
  };
}

/** Pipe organ in a cellar */
function organ(note, length) {
  const f = pitch(note);
  const pipes = [
    [0.5, 0.5],
    [1, 1],
    [2, 0.6],
    [3, 0.25],
    [4, 0.35],
    [8, 0.12],
  ];
  return (t) =>
    pipes.reduce(
      (sum, [ratio, gain]) => sum + Math.sin(TAU * f * ratio * t) * gain,
      0,
    ) *
    0.4 *
    (1 + 0.06 * Math.sin(TAU * 5.6 * t)) *
    attack(t, 0.012) *
    Math.max(0, Math.min(1, (length - t) * 12));
}

/** Owl */
function hoot(f) {
  const wind = filter("band", 3);
  let phase = 0;
  return (t, x) => {
    phase += (f * (1 + 0.06 * Math.sin(Math.PI * x))) / RATE;
    return (
      (Math.sin(TAU * phase) +
        0.18 * Math.sin(2 * TAU * phase) +
        wind(random(), f * 1.5) * 0.5) *
      Math.min(1, x * 8) *
      Math.min(1, (1 - x) * 5) *
      0.8
    );
  };
}

const bats = (track, gain) => {
  for (let i = 0; i < 6; i++)
    track.add(i * 0.045, 0.04, air(700, 2400, hump(0.4), 1.2), {
      gain: gain * (1 - i * 0.1),
      pan: i * 0.3 - 0.7,
    });
  return track;
};

/** Last days of October */
const sounds = {
  message: [
    0.1,
    () =>
      new Track(0.8)
        .add(0, 0.3, bone("E5"), { gain: 0.8, pan: -0.2 })
        .add(0.1, 0.4, bone("A#5", 0.28), { gain: 0.85, pan: 0.2 })
        .reverb(0.14, 1.2),
  ],
  directMessage: [
    0.1,
    () =>
      new Track(1)
        .add(0, 0.3, bone("A4"), { gain: 0.8 })
        .add(0.09, 0.3, bone("C5"), { gain: 0.8, pan: -0.2 })
        .add(0.18, 0.5, bone("D#5", 0.3), { gain: 0.85, pan: 0.2 })
        .reverb(0.15, 1.2),
  ],
  mention: [
    0.11,
    () =>
      new Track(1.6)
        .add(0, 0.9, ghost(["E5", "A5", "D#5"]), { gain: 0.6 })
        .add(0, 0.3, bone("E5"), { gain: 0.6, pan: -0.3 })
        .add(0.12, 0.4, bone("A#5"), { gain: 0.6, pan: 0.3 })
        .reverb(0.2, 1.4),
  ],
  messageSent: [0.035, () => bats(new Track(0.5), 0.8).reverb(0.08, 0.9)],
  messageFailed: [
    0.09,
    () =>
      new Track(0.9)
        .add(0, 0.4, organ("C3", 0.4), { gain: 0.5 })
        .add(0, 0.4, organ("F#3", 0.4), { gain: 0.5 })
        .reverb(0.15, 1.2),
  ],
  reaction: [
    0.06,
    () =>
      new Track(0.6)
        .add(0, 0.3, bone("C#6", 0.16), { gain: 0.8 })
        .reverb(0.12, 1),
  ],
  // hoo, hoo-hoooo
  friendRequest: [
    0.11,
    () =>
      new Track(2)
        .add(0, 0.2, hoot(392), { gain: 0.7, pan: -0.2 })
        .add(0.34, 0.16, hoot(392), { gain: 0.65, pan: -0.2 })
        .add(0.54, 0.62, hoot(370), { gain: 0.8, pan: -0.2 })
        .add(1.02, 0.4, bone("D#6"), { gain: 0.35, pan: 0.5 })
        .reverb(0.24, 1.6),
  ],
  friendRequestSent: [
    0.075,
    () =>
      bats(new Track(1.2), 0.6)
        .add(0.1, 0.7, ghost(["A4", "E5", "A5"]), {
          gain: 0.5,
          pan: (x) => x * 1.4 - 0.5,
        })
        .reverb(0.18, 1.4),
  ],
  friendAccepted: [
    0.115,
    () => {
      const track = new Track(2.4);
      play(
        track,
        260,
        [
          [0, "A4"],
          [1, "C5"],
          [2, "E5"],
          [3, "D#5"],
          [4, "E5", 2],
        ],
        (note) => bone(note, 0.3),
        { gain: 0.7, ring: 0.2 },
      );
      return track
        .add(0.92, 1.1, organ("A3", 1.1), { gain: 0.25 })
        .add(0.92, 1.1, organ("E4", 1.1), { gain: 0.2 })
        .add(0.92, 1.1, glass("A6", 0.8), { gain: 0.12 })
        .reverb(0.2, 1.4);
    },
  ],
  serverJoin: [
    0.11,
    () =>
      new Track(2)
        .add(0, 0.7, creak(34, 95), { gain: 1 })
        .add(0.6, 0.9, ghost(["E4", "B4", "E5"]), { gain: 0.45 })
        .reverb(0.2, 1.4),
  ],
  // a door that should have been oiled
  userJoinVoice: [
    0.115,
    () =>
      new Track(2)
        .add(0, 0.9, creak(26, 88), { gain: 1.2, pan: -0.2 })
        .add(0.82, 0.5, bone("A4", 0.3), { gain: 0.5 })
        .add(0.94, 0.6, bone("D#5", 0.35), { gain: 0.5, pan: 0.3 })
        .reverb(0.2, 1.4),
  ],
  userLeaveVoice: [
    0.115,
    () =>
      slam(new Track(1.8).add(0, 0.5, creak(80, 30), { gain: 1 }), 0.5, 1.3)
        .add(0.52, 1, organ("D2", 1), { gain: 0.16 })
        .reverb(0.22, 1.6),
  ],
  userMoved: [
    0.1,
    () =>
      new Track(1.2)
        .add(0, 0.7, ghost(["C5", "G5", "F#5"]), {
          gain: 0.6,
          pan: (x) => x * 1.8 - 0.9,
        })
        .reverb(0.2, 1.4),
  ],
  streamStart: [
    0.12,
    () => {
      const track = new Track(2.6).add(0, 0.03, click(2400), { gain: 0.9 });
      for (const [at, length, notes] of [
        [0.1, 0.28, ["A3", "C4", "E4"]],
        [0.42, 0.28, ["G#3", "B3", "F4"]],
        [0.74, 1.2, ["A3", "E4", "A4"]],
      ])
        for (const note of notes)
          track.add(at, length, organ(note, length), { gain: 0.34 });
      return track.reverb(0.22, 1.5);
    },
  ],
  // Grieg, "In the Hall of the Mountain King"; loops cleanly
  ringtoneIncoming: [
    0.12,
    () => {
      const tempo = 290;
      const beat = 60 / tempo;
      const track = new Track(32 * beat);
      const tune =
        "A4 B4 C5 D5 E5 C5 E5 - D#5 B4 D#5 - D5 A#4 D5 - A4 B4 C5 D5 E5 C5 E5 A5 G5 E5 C5 E5 G5 - - -".split(
          " ",
        );
      tune.forEach((note, i) => {
        if (note === "-") return;
        track.add(i * beat, 0.35, bone(note, 0.26), { gain: 0.65 });
        if (tune[i + 1] === "-")
          track.add(i * beat, 2 * beat, organ(note, 2 * beat), { gain: 0.16 });
      });
      for (let i = 0; i < 16; i++)
        track
          .add(i * 2 * beat, 0.3, organ(["A2", "E3"][i % 2], 0.26), {
            gain: 0.26,
          })
          .add(i * 2 * beat, 0.16, glide(120, 50, 0.12, 4), { gain: 0.5 })
          .add((i * 2 + 1) * beat, 0.04, click(3200), {
            gain: 0.3,
            pan: i % 2 ? 0.5 : -0.5,
          });
      return track.reverb(0.14, 1.2);
    },
  ],
};

export default complete(sounds, {
  voice: (note) => bone(note, 0.3),
  accent: (track, at) =>
    track.add(at, 0.7, ghost(["A4", "D#5", "E5"]), { gain: 0.3 }),
  scale: ["A4", "C5", "D5", "D#5", "E5", "G5", "A5"],
  chord: ["A4", "C5", "E5"],
  wrong: ["A#4", "E4"],
  room: 1.5,
});
