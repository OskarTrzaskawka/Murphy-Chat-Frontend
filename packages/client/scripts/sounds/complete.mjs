import { Track, air, bloop, glide, hump, pad, pitch } from "./kit.mjs";

/**
 * Draws the sounds that every set needs but that don't have a story of their
 * own, on the instrument of the set. What a set already has stays as it is.
 *
 * @param sounds What the set brings along
 * @param voice Instrument: gets a note and how long it rings
 * @param accent Extra on top of a moment, like sleigh bells or bird song
 * @param scale Seven notes from low to high
 * @param chord Three notes to rest on
 * @param wrong Two notes that don't belong together
 */
export function complete(
  sounds,
  { voice, accent = () => {}, scale, chord, wrong, room = 1.2 },
) {
  /** Notes after one another, each a little further to one side */
  const run = (
    track,
    notes,
    { at = 0, step = 0.07, gain = 0.6, ring = 0.6 } = {},
  ) => {
    notes.forEach((note, i) =>
      track.add(at + i * step, ring, voice(note, ring), {
        gain,
        pan: notes.length > 1 ? (i / (notes.length - 1)) * 1.2 - 0.6 : 0,
      }),
    );
    return track;
  };
  const rest = (track, at, length, gain = 0.4) => {
    chord.forEach((note, i) =>
      track.add(at, length, voice(note, length), { gain, pan: i * 0.6 - 0.6 }),
    );
    return track;
  };
  const down = [...scale].reverse();
  const deep = chord.map((note) =>
    note.replace(/\d/, (octave) => Number(octave) - 1),
  );

  const extra = {
    mute: [
      0.1,
      () =>
        run(
          new Track(0.6).add(
            0,
            0.2,
            glide(pitch(scale[3]) / 2, pitch(scale[0]) / 2, 0.16),
            { gain: 0.5 },
          ),
          [scale[3], scale[0]],
          { step: 0.08, ring: 0.35 },
        ).reverb(0.06, room * 0.7, 0.6),
    ],
    unmute: [
      0.1,
      () =>
        run(
          new Track(0.7).add(
            0,
            0.2,
            glide(pitch(scale[0]) / 2, pitch(scale[4]) / 2, 0.16),
            { gain: 0.4 },
          ),
          [scale[1], scale[5]],
          { step: 0.08, ring: 0.45 },
        ).reverb(0.08, room * 0.8),
    ],
    deafen: [
      0.11,
      () =>
        run(new Track(1.4), [down[0], down[2], down[4], down[6]], {
          step: 0.09,
        })
          .add(0.04, 1, pad(deep, 1, { from: 5000, to: 90, fall: 1.2 }), {
            gain: 0.8,
          })
          .add(
            0.08,
            0.7,
            air(2400, 160, (x) => (1 - x) ** 1.6),
            { gain: 0.4 },
          )
          .reverb(0.1, room, 0.7),
    ],
    undeafen: [
      0.11,
      () => {
        const track = run(
          new Track(1.7)
            .add(0, 0.6, air(160, 5200, hump(0.85)), { gain: 0.35 })
            .add(
              0,
              1,
              pad(deep, 1, { from: 110, to: 7000, rise: 0.35, fall: 0.6 }),
              { gain: 0.7 },
            ),
          [scale[0], scale[2], scale[4], scale[6]],
          { at: 0.1, step: 0.09 },
        );
        accent(track, 0.37);
        return track.reverb(0.16, room);
      },
    ],
    userMoved: [
      0.1,
      () => {
        const track = run(
          new Track(1.2).add(0, 0.4, air(700, 3800, hump(0.6), 2.4), {
            gain: 0.5,
            pan: (x) => x * 1.8 - 0.9,
          }),
          [scale[2], scale[3], scale[5]],
          { step: 0.11 },
        );
        accent(track, 0.22);
        return track.reverb(0.12, room);
      },
    ],
    streamStart: [
      0.12,
      () => {
        const track = run(new Track(2.2), scale.slice(0, 5), { step: 0.08 });
        rest(track, 0.42, 1.4);
        accent(track, 0.42);
        return track
          .add(0.42, 0.3, bloop(deep[0], 0.3, { bright: 0.2 }), { gain: 0.5 })
          .reverb(0.18, room);
      },
    ],
    streamEnd: [
      0.11,
      () =>
        run(new Track(1.5), [down[1], down[3], down[5], down[6]], {
          step: 0.12,
          ring: 0.7,
        })
          .add(0.36, 0.6, bloop(deep[0], 0.55, { bright: 0.2, bend: 0.6 }), {
            gain: 0.6,
          })
          .reverb(0.14, room, 0.5),
    ],
    streamViewerJoin: [
      0.055,
      () =>
        run(new Track(0.9), [scale[5], scale[6]], { ring: 0.4 }).reverb(
          0.14,
          room,
        ),
    ],
    streamViewerLeave: [
      0.045,
      () =>
        run(new Track(0.8), [scale[3]], { ring: 0.4 }).reverb(0.12, room, 0.6),
    ],
    messageFailed: [
      0.09,
      () =>
        run(new Track(0.9), wrong, { step: 0.14, ring: 0.4, gain: 0.8 })
          .add(0.14, 0.3, bloop(deep[0], 0.25, { bright: 0.2, bend: 0.85 }), {
            gain: 0.5,
          })
          .reverb(0.1, room, 0.6),
    ],
    serverJoin: [
      0.11,
      () => {
        const track = run(new Track(2.2), scale, { step: 0.065 });
        rest(track, 0.46, 1.3, 0.3);
        accent(track, 0.46);
        return track.reverb(0.18, room);
      },
    ],
    // ta-ta-ta-taa, ta-taaa
    premium: [
      0.13,
      () => {
        const track = new Track(3.2);
        [
          [0, 0],
          [0.15, 2],
          [0.3, 4],
          [0.45, 6],
          [0.78, 4],
          [0.93, 6],
        ].forEach(([at, note]) => {
          run(track, [scale[note]], { at, gain: 0.75 });
          track.add(at, 0.2, bloop(scale[note], 0.18, { bright: 0.7 }), {
            gain: 0.35,
          });
        });
        rest(track, 0.93, 1.9, 0.5);
        for (let i = 0; i < 10; i++)
          run(track, [scale[3 + ((i * 2) % 4)]], {
            at: 1.05 + i * 0.07,
            gain: 0.16,
          });
        accent(track, 0.45);
        accent(track, 0.93);
        return track.reverb(0.2, room);
      },
    ],
    ringtoneOutgoing: [
      0.06,
      () => {
        const track = new Track(5);
        [0, 2.5].forEach((at, bar) => {
          track.add(
            at,
            2.2,
            pad(deep, 2.2, { from: 450, to: 1300, rise: 0.3, fall: 0.7 }),
            { gain: 0.45 },
          );
          const notes = [scale[0], scale[2], scale[4]];
          run(track, bar ? notes.reverse() : notes, {
            at: at + 0.1,
            step: 0.3,
            gain: 0.35,
            ring: 1,
          });
        });
        return track.reverb(0.18, room);
      },
    ],
  };

  return { ...extra, ...sounds };
}
