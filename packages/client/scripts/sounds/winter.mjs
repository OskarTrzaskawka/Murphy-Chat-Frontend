import { complete } from "./complete.mjs";
import {
  TAU,
  Track,
  air,
  attack,
  bell,
  bloop,
  click,
  decay,
  filter,
  glide,
  hump,
  pad,
  pitch,
  play,
  random,
} from "./kit.mjs";

/** A handful of small sleigh bells, shaken once */
function sleigh(length = 0.35) {
  const parts = [4180, 5230, 6120, 7350, 8460, 9700].map((f, i) => ({
    f: f * (1 + random() * 0.02),
    late: i * 0.006,
    phase: random() * 6,
  }));
  const rattle = filter("high", 0.7);
  return (t) => {
    const out = [0, 0];
    parts.forEach(({ f, late, phase }, i) => {
      if (t >= late)
        out[i % 2] +=
          Math.sin(TAU * f * t + phase) *
          decay(t - late, length * (0.6 + i * 0.08));
    });
    const noise = rattle(random(), 7000) * decay(t, length * 0.35) * 0.7;
    return out.map((side) => (side * 0.3 + noise) * attack(t, 0.003));
  };
}

/** Celesta: soft hammer on a small steel bar */
function celesta(note, length = 0.9) {
  const f = pitch(note);
  return (t) =>
    (Math.sin(TAU * f * t) * decay(t, length) +
      Math.sin(TAU * f * 4 * t) * decay(t, length * 0.18) * 0.32 +
      Math.sin(TAU * f * 2 * t) * decay(t, length * 0.5) * 0.15) *
    attack(t, 0.0015);
}

/** A foot that sinks into fresh snow */
function crunch() {
  const tone = filter("band", 1.2);
  const shape = hump(0.25);
  return (t, x) =>
    tone(random() > 0.1 ? random() : 0, 1500 + 1800 * x) * shape(x) * 3;
}

const shake = (track, beats, tempo, gain = 0.3) => {
  for (const at of beats) track.add((at * 60) / tempo, 0.4, sleigh(), { gain });
  return track;
};

/** Christmas and the first days of the new year */
const sounds = {
  message: [
    0.09,
    () => {
      const track = new Track(1.3)
        .add(0, 0.8, celesta("E6", 0.5), { gain: 0.6, pan: -0.2 })
        .add(0.12, 1.1, celesta("B6", 0.8), { gain: 0.65, pan: 0.2 });
      return shake(track, [0, 0.12], 60, 0.16).reverb(0.2, 1.2);
    },
  ],
  directMessage: [
    0.1,
    () => {
      const track = new Track(1.6);
      play(
        track,
        300,
        [
          [0, "B5", 0.8],
          [0.8, "E6", 0.8],
          [1.6, "G#6", 2],
        ],
        celesta,
        { gain: 0.6, ring: 0.5 },
      );
      return shake(track, [0, 1.6], 300, 0.18).reverb(0.2, 1.2);
    },
  ],
  // the first three notes of "Jingle Bells"
  mention: [
    0.115,
    () => {
      const track = new Track(1.9);
      play(
        track,
        250,
        [
          [0, "E6"],
          [1, "E6"],
          [2, "E6", 2],
        ],
        celesta,
        { gain: 0.7, ring: 0.6 },
      );
      for (const at of [0, 0.24, 0.48])
        track.add(at, 0.6, bell("E5", 0.5), { gain: 0.25 });
      return shake(track, [0, 1, 2], 250, 0.3).reverb(0.2, 1.2);
    },
  ],
  messageSent: [
    0.035,
    () =>
      new Track(0.7)
        .add(0, 0.2, air(1400, 7000, hump(0.4), 1.4), { gain: 0.7 })
        .add(0.06, 0.5, celesta("G#7", 0.3), { gain: 0.25, pan: 0.3 })
        .reverb(0.14, 1),
  ],
  reaction: [
    0.055,
    () =>
      new Track(0.8)
        .add(0, 0.6, celesta("B6", 0.35), { gain: 0.6 })
        .add(0, 0.3, sleigh(0.2), { gain: 0.25 })
        .reverb(0.14, 1),
  ],
  // "Deck the Halls"
  friendRequest: [
    0.11,
    () => {
      const tempo = 230;
      const track = new Track(2.6);
      play(
        track,
        tempo,
        [
          [0, "C6", 1.5],
          [1.5, "A#5", 0.5],
          [2, "A5"],
          [3, "G5"],
          [4, "F5"],
          [5, "G5"],
          [6, "A5"],
          [7, "F5", 1.5],
        ],
        celesta,
        { gain: 0.6, ring: 0.5 },
      );
      play(
        track,
        tempo,
        [
          [0, "F4", 2],
          [2, "C4", 2],
          [4, "D4", 2],
          [6, "C4"],
          [7, "F4", 2],
        ],
        (note, length) => bloop(note, length, { bright: 0.3, knock: 0.4 }),
        { gain: 0.4, ring: 0 },
      );
      return shake(track, [0, 2, 4, 6, 7], tempo, 0.24).reverb(0.2, 1.2);
    },
  ],
  friendRequestSent: [
    0.075,
    () => {
      const track = new Track(1.3)
        .add(0, 0.6, air(700, 7500, hump(0.4), 1.6), {
          gain: 0.5,
          pan: (x) => x * 1.6 - 0.8,
        })
        .add(0.1, 0.7, celesta("E6", 0.5), { gain: 0.5 })
        .add(0.22, 0.9, celesta("A6", 0.7), { gain: 0.5, pan: 0.4 });
      return shake(track, [0, 0.11, 0.22], 60, 0.14).reverb(0.2, 1.2);
    },
  ],
  // "We Wish You a Merry Christmas"
  friendAccepted: [
    0.115,
    () => {
      const tempo = 210;
      const track = new Track(3);
      play(
        track,
        tempo,
        [
          [0, "D5"],
          [1, "G5"],
          [2, "G5", 0.5],
          [2.5, "A5", 0.5],
          [3, "G5", 0.5],
          [3.5, "F#5", 0.5],
          [4, "E5"],
          [5, "E5"],
          [6, "G5", 2],
        ],
        celesta,
        { gain: 0.65, ring: 0.5 },
      );
      for (const note of ["G4", "B4", "D5"])
        track.add((6 * 60) / tempo, 1.2, bell(note, 1), { gain: 0.25 });
      return shake(track, [0, 1, 2, 3, 4, 5, 6], tempo, 0.24).reverb(0.2, 1.2);
    },
  ],
  serverJoin: [
    0.11,
    () => {
      const track = new Track(2.4);
      ["C5", "E5", "G5", "C6", "E6", "G6"].forEach((note, i) =>
        track.add(i * 0.07, 1, celesta(note, 0.8), {
          gain: 0.5,
          pan: i * 0.3 - 0.75,
        }),
      );
      track.add(0.45, 1.6, bell("C6", 1.3), { gain: 0.35 });
      return shake(track, [0, 0.14, 0.28, 0.45], 60, 0.26).reverb(0.22, 1.3);
    },
  ],
  // church bells and a sleigh that pulls up
  userJoinVoice: [
    0.115,
    () => {
      const track = new Track(2.2)
        .add(0, 1, bell("E5", 0.9), { gain: 0.5, pan: -0.25 })
        .add(0.2, 1.8, bell("A5", 1.4), { gain: 0.6, pan: 0.25 })
        .add(0.2, 1.4, bell("C#5", 1.1), { gain: 0.3 });
      return shake(track, [0, 0.1, 0.2, 0.3, 0.4], 60, 0.22).reverb(0.2, 1.3);
    },
  ],
  // steps in the snow, then the last bell of the sleigh
  userLeaveVoice: [
    0.11,
    () => {
      const track = new Track(1.8);
      [0, 0.2, 0.4].forEach((at, i) =>
        track
          .add(at, 0.15, crunch(), { gain: 1.4 - i * 0.3, pan: i * 0.4 - 0.3 })
          .add(at, 0.12, glide(120, 62, 0.1, 3), { gain: 0.45 - i * 0.1 }),
      );
      return track
        .add(0.6, 0.9, celesta("E5", 0.7), { gain: 0.45, pan: 0.5 })
        .add(0.74, 1, celesta("A4", 0.9), { gain: 0.45, pan: 0.6 })
        .add(0.6, 0.4, sleigh(), { gain: 0.14, pan: 0.6 })
        .reverb(0.14, 1.1);
    },
  ],
  userMoved: [
    0.095,
    () =>
      new Track(1.1)
        .add(0, 0.5, air(900, 5200, hump(0.5), 2), {
          gain: 0.6,
          pan: (x) => x * 1.8 - 0.9,
        })
        .add(0.05, 0.35, sleigh(), { gain: 0.3, pan: -0.5 })
        .add(0.25, 0.35, sleigh(), { gain: 0.3, pan: 0.6 })
        .add(0.25, 0.8, celesta("C6", 0.6), { gain: 0.5, pan: 0.6 })
        .reverb(0.16, 1.1),
  ],
  streamStart: [
    0.12,
    () => {
      const track = new Track(2.4).add(0, 0.03, click(3200), { gain: 0.8 });
      play(
        track,
        260,
        [
          [0, "G5"],
          [1, "C6"],
          [2, "E6"],
          [3, "G6", 2.5],
        ],
        celesta,
        { gain: 0.6, ring: 0.6 },
      );
      for (const note of ["C4", "G4", "E5"])
        track.add(0.69, 1.4, bell(note, 1.2), { gain: 0.3 });
      return shake(track, [0, 1, 2, 3, 3.5, 4], 260, 0.26).reverb(0.2, 1.3);
    },
  ],
  // the chorus of "Jingle Bells" over a trotting bass; loops cleanly
  ringtoneIncoming: [
    0.125,
    () => {
      const tempo = 200;
      const beat = 60 / tempo;
      const track = new Track(32 * beat);
      const tune =
        "0E 1E 2E2 4E 5E 6E2 8E 9G 10C1.5 11.5D.5 12E3 16F 17F 18F1.5 19.5F.5 20F 21E 22E 23E.5 23.5E.5 24G 25G 26F 27D 28C3"
          .split(" ")
          .map((part) => {
            const [, at, note, length] = part.match(/^([\d.]+)([A-G])(.*)$/);
            return [Number(at), note, Number(length) || 1];
          });
      play(track, tempo, tune, (note) => celesta(`${note}6`), {
        gain: 0.45,
        ring: 0.35,
      });
      play(track, tempo, tune, (note) => bell(`${note}5`, 0.6), {
        gain: 0.3,
        ring: 0.3,
      });
      const chords = { C: ["E4", "G4"], F: ["F4", "A4"], G: ["D4", "F4"] };
      [..."CCCCFCGC"].forEach((root, bar) => {
        for (const at of [0, 2])
          track.add(
            (bar * 4 + at) * beat,
            0.3,
            bloop(`${root}3`, 0.28, { bright: 0.25 }),
            { gain: 0.5 },
          );
        for (const at of [1, 3])
          chords[root].forEach((high, i) =>
            track.add(
              (bar * 4 + at) * beat,
              0.2,
              bloop(high, 0.16, { bright: 0.4, knock: 0.3 }),
              { gain: 0.24, pan: i ? 0.6 : -0.6 },
            ),
          );
      });
      for (let i = 0; i < 64; i++)
        track.add(i * 0.5 * beat, 0.3, sleigh(0.22), {
          gain: i % 2 ? 0.1 : 0.2,
        });
      return track.reverb(0.12, 1);
    },
  ],
  // snow outside while you wait
  ringtoneOutgoing: [
    0.06,
    () => {
      const track = new Track(5);
      [
        ["A3", "C#4", "E4"],
        ["F#3", "A3", "C#4"],
      ].forEach((chord, i) => {
        const at = i * 2.5;
        track.add(
          at,
          2.2,
          pad(chord, 2.2, { from: 500, to: 1500, rise: 0.3, fall: 0.7 }),
          { gain: 0.5 },
        );
        ["E6", "C#6", "A5"].forEach((note, n) =>
          track.add(at + 0.1 + n * 0.28, 1.1, celesta(note, 0.9), {
            gain: 0.3,
            pan: n * 0.5 - 0.5,
          }),
        );
        track.add(at, 0.35, sleigh(), { gain: 0.1 });
      });
      return track.reverb(0.2, 1.3);
    },
  ],
};

export default complete(sounds, {
  voice: celesta,
  accent: (track, at) => track.add(at, 0.4, sleigh(), { gain: 0.3 }),
  scale: ["E5", "G#5", "B5", "C#6", "E6", "G#6", "B6"],
  chord: ["E5", "G#5", "B5"],
  wrong: ["E5", "A#4"],
});
