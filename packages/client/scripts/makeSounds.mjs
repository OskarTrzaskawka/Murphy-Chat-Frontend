/**
 * Synthesises the Murphy sound set from scratch, so no samples or licences are
 * involved. Each one borrows something everybody already knows, so it needs no
 * explanation and no look at the screen:
 *
 * - someone joins: a doorbell, the door opens
 * - someone leaves: steps walking away, the door shuts
 * - someone moves: a slide from left to right
 * - message: a quick, high double tap
 * - microphone: one springy slide, down when off and up when on
 * - headphones: going under water and coming back up
 * - streams: a camera shutter and a fanfare, then the power going out
 * - viewers: a tiny glass tink
 * - incoming call: a phone that rings twice, with a tune on top
 * - outgoing call: the tone you hear while waiting
 *
 * Needs `wasm-media-encoders`, which isn't a project dependency:
 *
 *   node scripts/makeSounds.mjs <path to wasm-media-encoders> <output folder> [ogg]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const RATE = 48_000;
const TAU = 2 * Math.PI;

/** Same result on every run */
let seed = 7;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed / 2147483647) * 2 - 1;
};

const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
function pitch(note) {
  const [, name, octave] = note.match(/^([A-G]#?)(\d)$/);
  return 440 * 2 ** ((NAMES.indexOf(name) - 9) / 12 + (Number(octave) - 4));
}

const mix = (from, to, x) => from * (to / from) ** Math.min(1, Math.max(0, x));
const decay = (t, length) => Math.exp((-t * 6.9) / length);
const attack = (t, length) => Math.min(1, t / length);

/** Stereo canvas that instruments draw onto */
class Track {
  constructor(seconds) {
    this.left = new Float32Array(Math.ceil(seconds * RATE));
    this.right = new Float32Array(this.left.length);
  }

  /**
   * @param at Start in seconds
   * @param length Length in seconds
   * @param voice Returns a sample, or a [left, right] pair, for a time
   * @param pan Position from -1 (left) to 1 (right), may change over time
   */
  add(at, length, voice, { gain = 1, pan = 0 } = {}) {
    const start = Math.round(at * RATE);
    const count = Math.round(length * RATE);
    for (let i = 0; i < count && start + i < this.left.length; i++) {
      const t = i / RATE;
      // always reach silence, so nothing clicks at the end
      const end = Math.min(1, (count - i) / (0.008 * RATE));
      const sample = voice(t, t / length);
      const [l, r] = Array.isArray(sample) ? sample : [sample, sample];
      const p = typeof pan === "function" ? pan(t / length) : pan;
      this.left[start + i] +=
        l * gain * end * Math.cos(((p + 1) * Math.PI) / 4) * 1.41;
      this.right[start + i] +=
        r * gain * end * Math.sin(((p + 1) * Math.PI) / 4) * 1.41;
    }
    return this;
  }

  /** Room around everything drawn so far */
  reverb(amount, size = 1, damping = 0.35) {
    const delays = [0.0297, 0.0371, 0.0411, 0.0437].map((d) =>
      Math.round(d * size * RATE),
    );
    const lines = delays.map((d) => new Float32Array(d));
    const dark = [0, 0, 0, 0];
    const feedback = 0.78;
    for (let i = 0; i < this.left.length; i++) {
      const out = lines.map((line, n) => line[i % delays[n]]);
      const sum = (out[0] + out[1] + out[2] + out[3]) / 2;
      const input = (this.left[i] + this.right[i]) * 0.35;
      lines.forEach((line, n) => {
        dark[n] += (out[n] - sum - dark[n]) * (1 - damping);
        line[i % delays[n]] = input + dark[n] * feedback;
      });
      this.left[i] += (out[0] + out[2]) * amount;
      this.right[i] += (out[1] + out[3]) * amount;
    }
    return this;
  }
}

/** Filter whose cutoff can move while it plays */
function filter(type, resonance = 0.8) {
  let low = 0;
  let band = 0;
  return (input, cutoff) => {
    const f = 2 * Math.sin(Math.PI * Math.min(0.23, cutoff / (RATE * 2)));
    let high = 0;
    for (let i = 0; i < 2; i++) {
      low += f * band;
      high = input - low - band / resonance;
      band += f * high;
    }
    return type === "low" ? low : type === "band" ? band : high;
  };
}

// ---- instruments

/** Sine whose pitch moves, for drops, pops and thumps */
function glide(from, to, length, speed = 1) {
  let phase = 0;
  return (t, x) => {
    phase += (TAU * mix(from, to, x * speed)) / RATE;
    return Math.sin(phase) * attack(t, 0.002) * decay(t, length);
  };
}

/** Glass: two detuned FM pairs with an uneven ratio */
function glass(note, length) {
  const f = pitch(note);
  return (t) => {
    const ring = decay(t, length);
    const strike = 2.2 * decay(t, length * 0.3);
    const tone = (detune) =>
      Math.sin(TAU * f * detune * t + strike * Math.sin(TAU * f * 2.76 * t)) *
      ring;
    return [tone(0.9985) * attack(t, 0.002), tone(1.0015) * attack(t, 0.002)];
  };
}

/**
 * The voice of the set. The pitch starts high and snaps into place, which makes
 * it bounce; a knock gives it an edge and a sub gives it weight.
 *
 * @param length How long it rings
 * @param bright 0 is muffled, 1 is open
 * @param bend Pitch change over the whole note, as a ratio
 */
function bloop(
  note,
  length = 0.22,
  { bright = 0.6, bend = 1, knock = 1 } = {},
) {
  const f = pitch(note);
  const tone = filter("low", 0.9);
  const wood = filter("band", 3);
  let phase = 0;
  return (t, x) => {
    const snap = 1 + 0.55 * Math.exp(-t / 0.007);
    phase += (f * snap * bend ** x) / RATE;
    const saw = Math.asin(Math.sin(TAU * phase)) / 1.57;
    const body =
      saw * 0.75 +
      Math.sin(TAU * phase) * 0.35 +
      Math.sin(2 * TAU * phase) * 0.3 * bright * decay(t, length * 0.5) +
      Math.sin(Math.PI * phase) * 0.18;
    const cutoff = f * (1.6 + 7 * bright * decay(t, length * 0.6));
    const ring = Math.tanh(1.5 * tone(body, Math.min(9000, cutoff)));
    const hit =
      wood(random(), 900 + 1600 * bright) * decay(t, 0.022) * 0.9 * knock;
    return (ring * decay(t, length) + hit) * attack(t, 0.0015);
  };
}

/** Wide synth chord behind a moving low-pass */
function pad(
  notes,
  length,
  { from, to, rise = 0.02, fall = 1, bend = () => 1 },
) {
  const voices = notes.flatMap((note, n) =>
    [-0.004, 0.004].map((detune, side) => ({
      step: (pitch(note) * (1 + detune + n * 0.0004)) / RATE,
      phase: (n * 0.37 + side * 0.5) % 1,
      side,
    })),
  );
  const tone = [filter("low", 1.1), filter("low", 1.1)];
  return (t, x) => {
    const out = [0, 0];
    for (const voice of voices) {
      voice.phase = (voice.phase + voice.step * bend(x)) % 1;
      // saw softened with its own sine
      out[voice.side] +=
        (voice.phase * 2 - 1) * 0.55 + Math.sin(TAU * voice.phase) * 0.45;
    }
    const level = attack(t, rise) * (1 - x) ** fall;
    const cutoff = mix(from, to, x);
    return out.map((v, i) => (tone[i](v, cutoff) * level) / notes.length);
  };
}

/** Moving air */
function air(from, to, shape, resonance = 1.4) {
  const tone = [filter("band", resonance), filter("band", resonance)];
  return (_, x) => tone.map((f) => f(random(), mix(from, to, x)) * shape(x));
}

/** Doorbell: a struck metal bar with a long, pure ring */
function bell(note, length = 1.1) {
  const f = pitch(note);
  return (t) => {
    const strike = Math.sin(TAU * f * 5.4 * t) * decay(t, 0.06) * 0.35;
    const body =
      Math.sin(TAU * f * t) * decay(t, length) +
      Math.sin(TAU * f * 2 * t + 0.3) * decay(t, length * 0.55) * 0.32 +
      Math.sin(TAU * f * 3.01 * t) * decay(t, length * 0.3) * 0.16;
    const shimmer = 1 + 0.05 * Math.sin(TAU * 5.5 * t);
    return [
      (body * shimmer + strike) * attack(t, 0.002),
      (body * (2 - shimmer) + strike) * attack(t, 0.002),
    ];
  };
}

/** Something solid hitting a frame: thud, rattle and a latch */
const slam = (track, at, gain) => {
  track
    .add(at, 0.28, glide(140, 52, 0.22, 3), { gain: gain * 1.2 })
    .add(
      at,
      0.12,
      air(900, 260, (x) => (1 - x) ** 3, 1),
      { gain: gain * 1.5 },
    )
    .add(at + 0.055, 0.03, click(2100), { gain: gain * 0.7, pan: 0.2 });
  return track;
};

/** Short mechanical click */
const click = (cutoff, length = 0.014) => {
  const tone = filter("band", 2.4);
  return (t) => tone(random(), cutoff) * decay(t, length) * 2.6;
};

/** One ring of a phone: two pitches alternating fast, like a real ringer */
const ring = (low, high, length) => {
  const [a, b] = [pitch(low), pitch(high)];
  let phase = 0;
  return (t, x) => {
    const which = Math.floor(t * 21) % 2 ? b : a;
    phase += which / RATE;
    const since = (t * 21) % 1;
    const tone =
      Math.sin(TAU * phase) +
      0.3 * Math.sin(2 * TAU * phase) +
      0.12 * Math.sin(3 * TAU * phase);
    return (
      tone *
      Math.exp(-since * 1.3) *
      attack(t, 0.004) *
      Math.min(1, (1 - x) * 9) *
      (length > 0 ? 0.6 : 1)
    );
  };
};

const kick = () => glide(150, 46, 0.2, 5);
const hat = () => {
  const tone = filter("high", 0.7);
  return (t) => tone(random(), 8000) * decay(t, 0.05);
};

// ---- the set: [loudness, function that draws the sound]
const hump = (peak) => (x) =>
  (x < peak ? x / peak : (1 - x) / (1 - peak)) ** 1.6;

/** Two detuned copies, slightly apart, for width */
const wide = (track, at, length, note, options, gain) =>
  track
    .add(at, length, bloop(note, length, options), { gain, pan: -0.35 })
    .add(at + 0.006, length, bloop(note, length, { ...options, knock: 0 }), {
      gain: gain * 0.7,
      pan: 0.45,
    });

const SOUNDS = {
  message_sound: [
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

  user_join_voice: [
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
  user_leave_voice: [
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
  user_moved: [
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

  stream_start: [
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
  stream_end: [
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
  stream_viewer_join: [
    0.055,
    () =>
      new Track(0.7)
        .add(0, 0.3, glass("A5", 0.2), { gain: 0.6, pan: -0.4 })
        .add(0.07, 0.5, glass("E6", 0.3), { gain: 0.6, pan: 0.4 })
        .reverb(0.12, 0.8),
  ],
  stream_viewer_leave: [
    0.045,
    () =>
      new Track(0.6)
        .add(0, 0.4, glass("C#5", 0.28), { gain: 0.7 })
        .reverb(0.08, 0.7, 0.6),
  ],

  // waiting: a heartbeat that moves between two chords
  ringtone_outgoing: [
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
  ringtone_incoming: [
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
};

/** Even loudness, gentle limiting, and no silence at the end */
function master({ left, right }, loudness) {
  const block = Math.round(0.05 * RATE);
  let loudest = 0;
  for (let i = 0; i < left.length; i += block) {
    let sum = 0;
    for (let j = i; j < Math.min(i + block, left.length); j++)
      sum += left[j] ** 2 + right[j] ** 2;
    loudest = Math.max(loudest, Math.sqrt(sum / block / 2));
  }
  const gain = (loudness * 1.9) / loudest;
  let last = 0;
  for (const channel of [left, right])
    for (let i = 0; i < channel.length; i++) {
      channel[i] = Math.tanh(channel[i] * gain * 1.1) / 1.1;
      if (Math.abs(channel[i]) > 0.0012) last = Math.max(last, i);
    }
  const size = Math.min(left.length, last + Math.round(0.03 * RATE));
  const fade = Math.round(0.02 * RATE);
  return [left, right].map((channel) => {
    const out = channel.slice(0, size);
    for (let i = 0; i < fade; i++) out[size - 1 - i] *= i / fade;
    return out;
  });
}

const [, , encoderPath, outDir, format = "mp3"] = process.argv;
const { createMp3Encoder, createOggEncoder } = createRequire(import.meta.url)(
  encoderPath,
);
const encoder = await (format === "ogg"
  ? createOggEncoder()
  : createMp3Encoder());
mkdirSync(outDir, { recursive: true });

for (const [name, [loudness, draw]] of Object.entries(SOUNDS)) {
  const channels = master(draw(), loudness);
  encoder.configure({
    sampleRate: RATE,
    channels: 2,
    ...(format === "ogg" ? { vbrQuality: 5 } : { bitrate: 128 }),
  });
  const file = Buffer.concat([
    Buffer.from(encoder.encode(channels)),
    Buffer.from(encoder.finalize()),
  ]);
  writeFileSync(join(outDir, `${name}.${format}`), file);
  console.info(
    name.padEnd(20),
    `${(channels[0].length / RATE).toFixed(2)} s`.padEnd(8),
    `${(file.length / 1024).toFixed(0)} KB`,
  );
}
