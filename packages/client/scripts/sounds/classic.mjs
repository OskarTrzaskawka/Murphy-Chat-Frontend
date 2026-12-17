import {
  TAU,
  Track,
  air,
  attack,
  bell,
  bloop,
  click,
  glass,
  glide,
  hat,
  hump,
  kick,
  pad,
  play,
  ring,
  slam,
  wide,
} from "./kit.mjs";

/** The sounds that play all year: [loudness, function that draws the sound] */
export default {
  message: [
    0.1,
    () => {
      const track = new Track(0.9);
      wide(track, 0, 0.13, "E5", { bright: 0.5 }, 0.7);
      wide(track, 0.08, 0.3, "B5", { bright: 0.9 }, 0.85);
      track.add(0.08, 0.6, glass("E7", 0.4), { gain: 0.12, pan: 0.4 });
      return track.reverb(0.1, 0.8);
    },
  ],

  mute: [
    0.12,
    () =>
      new Track(0.4)
        .add(
          0,
          0.26,
          bloop("B3", 0.24, { bright: 0.14, bend: 0.42, knock: 1.2 }),
          { gain: 1 },
        )
        .reverb(0.02, 0.5, 0.7),
  ],
  unmute: [
    0.11,
    () =>
      new Track(0.45)
        .add(
          0,
          0.2,
          bloop("F4", 0.24, { bright: 0.9, bend: 2.3, knock: 1.2 }),
          { gain: 0.9 },
        )
        .reverb(0.04, 0.5),
  ],

  deafen: [
    0.12,
    () =>
      new Track(1.1)
        .add(0, 0.14, bloop("A4", 0.14, { bright: 0.6 }), { gain: 0.6 })
        .add(
          0.02,
          0.9,
          pad(["D3", "A3", "D4", "F4"], 0.9, {
            from: 6000,
            to: 90,
            rise: 0.015,
            fall: 1.2,
            bend: (x) => 1 - 0.12 * x,
          }),
          { gain: 1 },
        )
        .add(
          0.06,
          0.6,
          air(2600, 160, (x) => (1 - x) ** 1.6),
          { gain: 0.5 },
        )
        .add(0.34, 0.16, glide(190, 420, 0.14), { gain: 0.16, pan: -0.5 })
        .add(0.5, 0.14, glide(150, 330, 0.12), { gain: 0.12, pan: 0.5 })
        .reverb(0.09, 1, 0.7),
  ],
  undeafen: [
    0.12,
    () =>
      new Track(1.3)
        .add(0, 0.62, air(160, 5200, hump(0.85)), { gain: 0.45 })
        .add(
          0,
          0.95,
          pad(["D3", "A3", "D4", "F#4", "A4"], 0.95, {
            from: 110,
            to: 7800,
            rise: 0.35,
            fall: 0.6,
          }),
          { gain: 0.9 },
        )
        .add(0.42, 0.5, bloop("A5", 0.36, { bright: 1 }), {
          gain: 0.55,
          pan: 0.3,
        })
        .add(0.42, 0.7, glass("D7", 0.4), { gain: 0.08, pan: -0.4 })
        .reverb(0.15, 1.1),
  ],

  userJoinVoice: [
    0.12,
    () => {
      const track = new Track(2)
        // ding-dong, turned upwards so it sounds like an arrival
        .add(0, 0.9, bell("C5", 0.8), { gain: 0.62, pan: -0.25 })
        .add(0.19, 1.6, bell("F5", 1.25), { gain: 0.72, pan: 0.25 })
        .add(0.19, 1.2, bell("A4", 1), { gain: 0.3, pan: -0.1 })
        // the floor under it
        .add(0.19, 0.5, bloop("F3", 0.4, { bright: 0.1, knock: 0 }), {
          gain: 0.4,
        });
      return track.add(0, 0.03, click(1700), { gain: 0.5 }).reverb(0.14, 1.15);
    },
  ],
  userLeaveVoice: [
    0.115,
    () => {
      const track = new Track(1.2)
        .add(0, 0.16, bloop("E4", 0.15, { bright: 0.3 }), {
          gain: 0.75,
          pan: -0.1,
        })
        .add(0.13, 0.16, bloop("C#4", 0.15, { bright: 0.2 }), {
          gain: 0.6,
          pan: 0.15,
        })
        .add(0.26, 0.18, bloop("A3", 0.17, { bright: 0.12 }), {
          gain: 0.5,
          pan: 0.35,
        });
      return slam(track, 0.43, 0.95).reverb(0.1, 0.9, 0.6);
    },
  ],
  userMoved: [
    0.1,
    () =>
      new Track(0.8)
        .add(0, 0.28, bloop("C4", 0.5, { bright: 0.6, bend: 2 }), {
          gain: 0.9,
          pan: (x) => x * 1.8 - 0.9,
        })
        .add(0, 0.3, air(700, 3600, hump(0.6), 2.5), {
          gain: 0.55,
          pan: (x) => x * 1.8 - 0.9,
        })
        .add(0.27, 0.3, bloop("C5", 0.2, { bright: 0.9 }), {
          gain: 0.8,
          pan: 0.7,
        })
        .reverb(0.08, 0.8),
  ],

  streamStart: [
    0.125,
    () => {
      const track = new Track(2)
        // shutter: open, then shut
        .add(0, 0.03, click(3600), { gain: 1.1, pan: -0.2 })
        .add(0.07, 0.04, click(1900, 0.02), { gain: 1.1, pan: 0.2 })
        .add(
          0.12,
          0.3,
          air(500, 8000, (x) => x ** 2),
          { gain: 0.35 },
        );
      ["A3", "E4", "A4"].forEach((note, i) =>
        track.add(
          0.16 + i * 0.09,
          0.16,
          bloop(note, 0.16, { bright: 0.4 + i * 0.2 }),
          { gain: 0.85, pan: i * 0.5 - 0.5 },
        ),
      );
      track
        .add(0.44, 0.3, kick(), { gain: 0.9 })
        .add(0.44, 0.7, bloop("A2", 0.65, { bright: 0.3 }), { gain: 0.8 });
      for (const [note, gain] of [
        ["C#5", 0.6],
        ["E5", 0.55],
        ["A5", 0.5],
      ])
        wide(track, 0.44, 0.9, note, { bright: 1 }, gain);
      track
        .add(0.54, 0.9, glass("E7", 0.5), { gain: 0.1, pan: 0.6 })
        .add(0.63, 0.9, glass("A7", 0.5), { gain: 0.07, pan: -0.6 });
      return track.reverb(0.15, 1.2);
    },
  ],
  streamEnd: [
    0.11,
    () => {
      const track = new Track(1.2);
      ["A4", "E4", "C#4"].forEach((note, i) =>
        track.add(
          i * 0.12,
          0.22,
          bloop(note, 0.2, { bright: 0.6 - i * 0.2, bend: 0.94 }),
          { gain: 0.85, pan: 0.4 - i * 0.4 },
        ),
      );
      return track
        .add(0.36, 0.65, bloop("A3", 0.7, { bright: 0.3, bend: 0.3 }), {
          gain: 1.1,
        })
        .reverb(0.07, 0.9, 0.6);
    },
  ],
  streamViewerJoin: [
    0.055,
    () =>
      new Track(0.7)
        .add(0, 0.3, glass("A5", 0.2), { gain: 0.6, pan: -0.4 })
        .add(0.07, 0.5, glass("E6", 0.3), { gain: 0.6, pan: 0.4 })
        .reverb(0.12, 0.8),
  ],
  streamViewerLeave: [
    0.045,
    () =>
      new Track(0.6)
        .add(0, 0.4, glass("C#5", 0.28), { gain: 0.7 })
        .reverb(0.08, 0.7, 0.6),
  ],

  // waiting: a heartbeat that moves between two chords
  ringtoneOutgoing: [
    0.07,
    () => {
      const track = new Track(5);
      for (const at of [0, 2.5]) {
        // the familiar "tuuu" while the other side rings, softened
        track
          .add(
            at,
            1,
            (t, x) =>
              (Math.sin(TAU * 440 * t) + Math.sin(TAU * 554.4 * t) * 0.7) *
              attack(t, 0.05) *
              Math.min(1, (1 - x) * 8),
            { gain: 0.3 },
          )
          .add(
            at,
            1.2,
            pad(["A3", "C#4", "E4"], 1.2, {
              from: 500,
              to: 1300,
              rise: 0.12,
              fall: 0.5,
            }),
            { gain: 0.4 },
          )
          .add(at + 1.15, 0.3, bloop("A3", 0.2, { bright: 0.15, knock: 0.3 }), {
            gain: 0.25,
          });
      }
      return track.reverb(0.14, 1.2);
    },
  ],

  // someone calls: ring-ring, pause, with a tune and a beat; loops cleanly
  ringtoneIncoming: [
    0.135,
    () => {
      const beat = 60 / 120;
      const track = new Track(16 * beat);
      const bars = [
        [
          "A2",
          ["E4", "C#5"],
          ["A5", "C#6"],
          [
            [2, "E5"],
            [2.5, "A5"],
            [3, "C#6"],
            [3.5, "B5"],
          ],
        ],
        [
          "F#2",
          ["C#4", "A4"],
          ["F#5", "A5"],
          [
            [2, "A5"],
            [2.5, "F#5"],
            [3, "E5"],
            [3.5, "F#5"],
          ],
        ],
        [
          "D3",
          ["F#4", "A4"],
          ["A5", "D6"],
          [
            [2, "F#5"],
            [2.5, "A5"],
            [3, "D6"],
            [3.5, "C#6"],
          ],
        ],
        [
          "E3",
          ["G#4", "B4"],
          ["G#5", "B5"],
          [
            [2, "B5"],
            [2.5, "G#5"],
            [3, "E5"],
            [3.5, "G#5"],
          ],
        ],
      ];
      bars.forEach(([bass, chord, bells, tune], bar) => {
        const start = bar * 4 * beat;
        for (const at of [0, 1])
          track.add(start + at * beat, 0.4, ring(...bells, 0.4), {
            gain: 0.5,
            pan: at ? 0.25 : -0.25,
          });
        for (const [at, note] of tune)
          wide(track, start + at * beat, 0.3, note, { bright: 0.85 }, 0.62);
        for (const at of [0, 1.5, 2, 3.5])
          track.add(
            start + at * beat,
            0.3,
            bloop(bass, 0.28, { bright: 0.25 }),
            { gain: 0.72 },
          );
        for (const at of [1, 3])
          chord.forEach((note, i) =>
            track.add(
              start + at * beat,
              0.2,
              bloop(note, 0.17, { bright: 0.4, knock: 0.3 }),
              { gain: 0.36, pan: i ? 0.7 : -0.7 },
            ),
          );
        for (let i = 0; i < 4; i++)
          track.add(start + i * beat, 0.25, kick(), {
            gain: i % 2 ? 0.2 : 0.6,
          });
        for (let i = 0; i < 8; i++)
          track.add(start + (i / 2 + 0.25) * beat, 0.05, hat(), {
            gain: i % 2 ? 0.17 : 0.08,
            pan: i % 2 ? 0.4 : -0.4,
          });
      });
      return track.reverb(0.09, 0.9);
    },
  ],

  // ---- people and messages
  directMessage: [
    0.1,
    () => {
      const track = new Track(1);
      wide(track, 0, 0.14, "A4", { bright: 0.5 }, 0.7);
      wide(track, 0.09, 0.16, "E5", { bright: 0.7 }, 0.75);
      wide(track, 0.18, 0.32, "C#6", { bright: 0.95 }, 0.8);
      track.add(0.18, 0.6, glass("C#7", 0.4), { gain: 0.12, pan: -0.4 });
      return track.reverb(0.12, 0.9);
    },
  ],
  mention: [
    0.12,
    () => {
      const track = new Track(1.3);
      for (const at of [0, 0.22]) {
        wide(track, at, 0.14, "B5", { bright: 0.8 }, 0.75);
        wide(track, at + 0.08, 0.24, "E6", { bright: 1 }, 0.8);
      }
      track.add(0.3, 0.9, bell("E6", 0.7), { gain: 0.22, pan: 0.3 });
      return track.reverb(0.12, 0.9);
    },
  ],
  messageSent: [
    0.035,
    () =>
      new Track(0.4)
        .add(0, 0.16, air(900, 5200, hump(0.7), 2), { gain: 0.8 })
        .add(0.06, 0.14, glide(520, 980, 0.1), { gain: 0.35, pan: 0.2 })
        .reverb(0.04, 0.5),
  ],
  messageFailed: [
    0.09,
    () =>
      new Track(0.6)
        .add(0, 0.14, bloop("D4", 0.13, { bright: 0.35 }), { gain: 0.8 })
        .add(0.13, 0.26, bloop("G#3", 0.24, { bright: 0.25, bend: 0.88 }), {
          gain: 0.9,
        })
        .reverb(0.04, 0.6, 0.6),
  ],
  reaction: [
    0.06,
    () =>
      new Track(0.5)
        .add(0, 0.09, glide(420, 1250, 0.07), { gain: 0.8 })
        .add(0.05, 0.3, glass("G6", 0.2), { gain: 0.35, pan: 0.3 })
        .reverb(0.08, 0.7),
  ],
  // two knocks and a question
  friendRequest: [
    0.115,
    () => {
      const track = new Track(1.7);
      for (const at of [0, 0.13])
        track
          .add(at, 0.12, glide(330, 170, 0.09, 3), { gain: 1 })
          .add(at, 0.03, click(1300), { gain: 0.9 });
      wide(track, 0.34, 0.2, "C5", { bright: 0.6 }, 0.7);
      wide(track, 0.46, 0.2, "E5", { bright: 0.75 }, 0.7);
      wide(track, 0.58, 0.45, "A5", { bright: 0.95, bend: 1.06 }, 0.8);
      track.add(0.58, 1, bell("A5", 0.8), { gain: 0.2, pan: 0.3 });
      return track.reverb(0.13, 1);
    },
  ],
  // a paper plane leaves
  friendRequestSent: [
    0.08,
    () =>
      new Track(1)
        .add(0, 0.5, air(500, 6000, hump(0.35), 2), {
          gain: 0.7,
          pan: (x) => x * 1.6 - 0.6,
        })
        .add(0.04, 0.2, bloop("E5", 0.16, { bright: 0.7 }), { gain: 0.6 })
        .add(0.16, 0.3, bloop("A5", 0.22, { bright: 0.9 }), {
          gain: 0.6,
          pan: 0.4,
        })
        .reverb(0.12, 1),
  ],
  friendAccepted: [
    0.12,
    () => {
      const track = new Track(2);
      ["C5", "E5", "G5"].forEach((note, i) =>
        wide(track, i * 0.085, 0.18, note, { bright: 0.6 + i * 0.1 }, 0.7),
      );
      for (const note of ["C5", "G5", "E6"])
        wide(track, 0.28, 0.8, note, { bright: 1 }, 0.5);
      track
        .add(0.28, 1.4, bell("C6", 1.1), { gain: 0.35 })
        .add(0.38, 1, glass("G7", 0.5), { gain: 0.1, pan: 0.6 })
        .add(0.46, 1, glass("C7", 0.5), { gain: 0.1, pan: -0.6 });
      return track.reverb(0.16, 1.2);
    },
  ],
  serverJoin: [
    0.11,
    () => {
      const track = new Track(1.8).add(
        0,
        0.4,
        air(300, 7000, (x) => x ** 2, 1.2),
        { gain: 0.45 },
      );
      ["A4", "C#5", "E5", "A5", "C#6"].forEach((note, i) =>
        wide(
          track,
          0.1 + i * 0.07,
          0.22,
          note,
          { bright: 0.5 + i * 0.12 },
          0.6,
        ),
      );
      return track
        .add(0.4, 1.2, bell("A5", 1), { gain: 0.35 })
        .reverb(0.15, 1.1);
    },
  ],
  premium: [
    0.13,
    () => {
      const track = new Track(3);
      play(
        track,
        190,
        [
          [0, "G4", 0.5],
          [0.5, "C5", 0.5],
          [1, "E5", 0.5],
          [1.5, "G5", 1],
          [2.5, "E5", 0.5],
          [3, "G5", 2.5],
        ],
        (note, length) => bloop(note, length, { bright: 1 }),
        { gain: 0.8, ring: 0.1 },
      );
      for (const note of ["C4", "E5", "G5", "C6"])
        wide(track, 0.95, 1.1, note, { bright: 0.9 }, 0.4);
      for (let i = 0; i < 12; i++)
        track.add(
          0.95 + i * 0.06,
          0.7,
          glass(["C7", "E7", "G7", "A6"][i % 4], 0.4),
          { gain: 0.09, pan: Math.sin(i * 2) * 0.8 },
        );
      return track.reverb(0.18, 1.3);
    },
  ],
};
