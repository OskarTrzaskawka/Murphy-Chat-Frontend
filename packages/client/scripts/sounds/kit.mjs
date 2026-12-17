/** Synthesiser that the sounds are built with, so no samples are involved */

export const RATE = 48_000;
export const TAU = 2 * Math.PI;

/** Same result on every run */
let seed = 7;
export const random = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed / 2147483647) * 2 - 1;
};

const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
export function pitch(note) {
  const [, name, octave] = note.match(/^([A-G]#?)(\d)$/);
  return 440 * 2 ** ((NAMES.indexOf(name) - 9) / 12 + (Number(octave) - 4));
}

export const mix = (from, to, x) =>
  from * (to / from) ** Math.min(1, Math.max(0, x));
export const decay = (t, length) => Math.exp((-t * 6.9) / length);
export const attack = (t, length) => Math.min(1, t / length);

/** Stereo canvas that instruments draw onto */
export class Track {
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
export function filter(type, resonance = 0.8) {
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
export function glide(from, to, length, speed = 1) {
  let phase = 0;
  return (t, x) => {
    phase += (TAU * mix(from, to, x * speed)) / RATE;
    return Math.sin(phase) * attack(t, 0.002) * decay(t, length);
  };
}

/** Glass: two detuned FM pairs with an uneven ratio */
export function glass(note, length) {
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
export function bloop(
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
export function pad(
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
export function air(from, to, shape, resonance = 1.4) {
  const tone = [filter("band", resonance), filter("band", resonance)];
  return (_, x) => tone.map((f) => f(random(), mix(from, to, x)) * shape(x));
}

/** Doorbell: a struck metal bar with a long, pure ring */
export function bell(note, length = 1.1) {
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
export const slam = (track, at, gain) => {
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
export const click = (cutoff, length = 0.014) => {
  const tone = filter("band", 2.4);
  return (t) => tone(random(), cutoff) * decay(t, length) * 2.6;
};

/** One ring of a phone: two pitches alternating fast, like a real ringer */
export const ring = (low, high, length) => {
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

export const kick = () => glide(150, 46, 0.2, 5);
export const hat = () => {
  const tone = filter("high", 0.7);
  return (t) => tone(random(), 8000) * decay(t, 0.05);
};

export const hump = (peak) => (x) =>
  (x < peak ? x / peak : (1 - x) / (1 - peak)) ** 1.6;

/** Two detuned copies, slightly apart, for width */
export const wide = (track, at, length, note, options, gain) =>
  track
    .add(at, length, bloop(note, length, options), { gain, pan: -0.35 })
    .add(at + 0.006, length, bloop(note, length, { ...options, knock: 0 }), {
      gain: gain * 0.7,
      pan: 0.45,
    });

/** Melody as [beat, note, length in beats] */
export const play = (track, tempo, notes, voice, options = {}) => {
  const beat = 60 / tempo;
  const ring = options.ring ?? 0.4;
  for (const [at, note, length = 1] of notes)
    track.add(
      (options.start ?? 0) + at * beat,
      length * beat + ring,
      voice(note, length * beat + ring),
      options,
    );
  return track;
};
