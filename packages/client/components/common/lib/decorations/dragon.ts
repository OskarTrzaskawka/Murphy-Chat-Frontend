import {
  type Decoration,
  type Point,
  circle,
  linear,
  many,
  mix,
  move,
  n,
  outline,
  oval,
  path,
  put,
  radial,
  stroke,
  taper,
  times,
} from "./kit";

/** A dragon that coils around the avatar, in the colours of its owner */
export const draw: Decoration = (id, radius, [main, second]) => {
  const dark = mix(main, "#1a0612", 0.62);
  const deep = mix(main, "#1a0612", 0.35);
  const light = mix(main, "#ffffff", 0.4);
  const horn = ["#fff6dc", "#d9b98a", "#7a5636"];

  // from the tail at the left, under the avatar, up to the neck at the right
  const COUNT = 90;
  const from = 0.86;
  const to = 0.185;
  const spine = times(COUNT, (i): Point => {
    const t = i / (COUNT - 1);
    return outline(
      radius,
      from + (to - from) * t,
      0.9 + Math.sin(t * Math.PI * 5) * 0.75 + (t < 0.12 ? (0.12 - t) * 22 : 0),
    );
  });
  const width = (t: number) =>
    0.35 + 4.5 * Math.min(1, t * 1.9) ** 0.8 - Math.max(0, t - 0.72) * 5;
  const body = taper(spine, width);

  const frame = (i: number) => {
    const [a, b] = [
      spine[Math.max(0, i - 1)],
      spine[Math.min(COUNT - 1, i + 1)],
    ];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return {
      at: spine[i],
      along: [(b[0] - a[0]) / length, (b[1] - a[1]) / length] as Point,
      half: width(i / (COUNT - 1)) / 2,
    };
  };
  /** `side` is 1 away from the avatar and -1 next to it */
  const spot = (i: number, side: number): Point => {
    const { at, along, half } = frame(i);
    return [
      at[0] - along[1] * half * -side * -1,
      at[1] + along[0] * half * side,
    ];
  };
  const turn = (i: number) =>
    (Math.atan2(frame(i).along[1], frame(i).along[0]) * 180) / Math.PI;

  const spikes = many(27, (k) => {
    const i = 5 + k * 3;
    if (i > COUNT - 4) return "";
    const [x, y] = spot(i, 0.75);
    const size = 0.35 + frame(i).half * 0.52;
    return put(
      x,
      y,
      turn(i),
      size,
      path(
        "M-1.200-.3C-1 1-1.200 2-2 2.900 0 2.500 1.100 1.200 1.300-.3z",
        `url(#${id}p)`,
      ),
    );
  });
  const scales = many(COUNT - 12, (k) => {
    const i = k + 8;
    const r = frame(i).half * 0.36;
    return [0.5, 0.02]
      .map((row) => {
        const [x, y] = spot(i, row + (k % 2) * 0.24);
        return put(
          x,
          y,
          turn(i),
          r,
          stroke(
            "M.6-1C-1-.8-1 .8.6 1",
            k % 3 ? dark : light,
            0.26,
            `stroke-opacity="${k % 3 ? 0.5 : 0.55}"`,
          ),
        );
      })
      .join("");
  });
  const belly = many(Math.floor((COUNT - 10) / 2), (k) => {
    const i = 8 + k * 2;
    const [a, b] = [spot(i, -0.95), spot(i, -0.42)];
    return stroke(
      `M${a.map(n).join(" ")}L${b.map(n).join(" ")}`,
      k % 2 ? "#ffe9b8" : "#f5cd85",
      0.95,
    );
  });

  const wing = `${path("M0 0C-1-4-3-7.500-7-10.500-6-7.500-7-5.500-9.500-5-7.500-4-7-2.600-7.800-.8-5.600-1.200-4.200-.4-3.600 1.400-2.600.2-1.200-.1 0 1z", `url(#${id}v)`)}${stroke("M0 0C-1-4-3-7.500-7-10.500M-.6-1.500C-3.600-3.600-6.500-4.700-9.500-5M-.4-.8C-2.800-1.700-5.500-1.600-7.800-.8M-.2 0C-1.400 0-2.600.5-3.600 1.400", deep, 0.5)}${stroke("M0 0C-1-4-3-7.500-7-10.500", light, 0.18, 'stroke-opacity=".7"')}${path("M-7-10.500L-7.900-11.900-6.200-10.900z", horn[0])}`;

  const [hx, hy] = spine[COUNT - 1];
  // looks to the left, the neck joins at 0, 0
  const head = `${move(
    "breath",
    `${path("M-8.500 1.800C-10.500.5-12 1.200-14 .2-13 1.800-14.500 2.400-15.500 2.600-13.500 3.600-11.500 3.800-8.500 2.800z", `url(#${id}f)`)}${path("M-8.600 2C-10 1.400-11 2-12.500 1.800-11.500 2.800-10 3-8.600 2.600z", "#fff3b0")}`,
    3,
  )}${path("M.8-2.800C2.600-5.600 5.200-6.600 7.600-6.400 5.800-5.200 5-3.800 4-1.600z", `url(#${id}h)`, `stroke="${dark}" stroke-width=".2"`)}${path("M-.6-3C.4-5.600 2.200-7.600 4.600-8.200 3.400-6.400 2.900-4.600 2.400-2.200z", `url(#${id}h)`, `stroke="${dark}" stroke-width=".2"`)}${stroke("M1-4.600l1 .5M1.900-5.900l.9.5M2.900-7l.7.5", horn[2], 0.18)}
${path("M3.400.8C5 .6 6 1.800 7.600 1.600 6.400 2.800 6.200 3.700 4.200 3.600 3.800 4.600 2.800 4.700 1.800 3.900z", `url(#${id}p)`)}
${path("M-7.600 2.500C-6 4.300-2.600 4.800.8 4.200 2.600 3.600 3 1.600 2 .6L-3 1.500z", `url(#${id}k)`, `stroke="${dark}" stroke-width=".2"`)}${path("M-7.200 2.500C-5.600 3.400-3.200 3.200-1.600 2.300L-2.600 1.400z", "#5c0f1c")}
${path("M3.600-1.800C2-4-.6-4.200-2.600-3.200-3.600-2.200-5.200-1.800-6.800-1.500-8.800-1.300-9.200.6-8.400 1.700-7 2.500-4.600 1.600-2.600 2 0 2.500 2.800 3.200 4.200 1.600z", `url(#${id}k)`, `stroke="${dark}" stroke-width=".22"`)}
${path("M-8 1.900l.35 1 .5-.8zM-6.300 1.900l.4.9.5-1zM-4.600 1.750l.35.85.5-.8zM-6.200 3.300l.3-.9.45 1.200zM-4.400 3.800l.3-.9.45 1zz".replace("zz", "z"), "#fffbe8")}
${path("M-2.900-3.200C-1.200-4.300 1-3.700 2-2.400.2-2.900-1.600-2.700-3.200-1.900z", deep)}${oval(-1.1, -1.2, 1.25, 0.95, "#1b0a08")}${move("blink", `${oval(-1.1, -1.2, 1.1, 0.82, `url(#${id}e)`)}${oval(-1.2, -1.2, 0.22, 0.75, "#120505")}${circle(-1.5, -1.55, 0.2, "#fff")}`, 5)}${oval(-7.6, -0.5, 0.42, 0.28, dark)}${stroke("M-6.600-.9Q-4.800-.6-3.200-1.200M-5.500.4Q-3.600.3-2.400 1", light, 0.2, 'stroke-opacity=".75"')}${many(6, (i) => stroke(`M${n(0.6 + (i % 3) * 1)} ${n(-0.6 + Math.floor(i / 3) * 1.1)}q-.6.4 0 .9`, dark, 0.16, 'stroke-opacity=".6"'))}${move("puff", circle(-9, -1.2, 0.5, "#fff", 'fill-opacity=".45"') + circle(-9.6, -2, 0.35, "#fff", 'fill-opacity=".35"'), 4)}`;

  const tail = spine[0];
  return `<defs>${linear(`${id}b`, [light, main, deep], 1, 1)}${linear(`${id}k`, [light, main, deep])}${linear(`${id}p`, [second, mix(second, "#12040f", 0.55)])}${linear(`${id}v`, [mix(second, "#ffffff", 0.25), second, mix(second, "#12040f", 0.5)], 1, 1)}${linear(`${id}h`, horn, 0, 1)}${radial(`${id}e`, ["#fffbb0", "#ffc21c", "#d95a08"])}${linear(
    `${id}f`,
    [
      ["#ff3d1c", 0],
      ["#ff8a2e", 1],
      ["#ffe27a", 1],
    ],
    1,
    0,
  )}</defs>
${put(tail[0], tail[1], turn(0), 1, path("M1.500 0C-.5-.6-1-2.600-3.400-2.800-2.800-1.600-3.400-.8-4.600 0-3.400.8-2.800 1.600-3.400 2.800-1 2.600-.5.6 1.500 0z", `url(#${id}p)`, `stroke="${dark}" stroke-width=".18"`))}
${put(32.6, 17, 4, [-0.72, 0.72], move("wing", wing, 3))}${spikes}${path(body, `url(#${id}b)`, `stroke="${dark}" stroke-width=".28"`)}${belly}${scales}
${put(0.5, 24, -14, 0.9, stroke("M0 0C1.500-.8 2.800 0 2.800 1.400M2.800 1.400l1.200.3M2.800 1.400l.6 1.100M2.800 1.400l-.4 1.200", deep, 1) + path("M3.800 1.400l1.300.5-1.300.4zM3.100 2.300l.8 1.300-1.300-.7zM2 2.400l.2 1.500-.9-1.200z", "#fff6dc"))}
${put(hx - 0.9, hy - 0.3, 12, 0.78, head)}`;
};
