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

/** An octopus that hugs the avatar, in the colours of its owner */
export const draw: Decoration = (id, radius, [main, second]) => {
  const dark = mix(main, "#1a0620", 0.5);
  const light = mix(main, "#ffffff", 0.45);

  /** Arm along the outline that ends in a curl */
  const arm = (
    from: number,
    to: number,
    size: number,
    out: number,
    curl: number,
    late: number,
  ) => {
    const spine = times(30, (i): Point => {
      const t = i / 29;
      return outline(
        radius,
        from + (to - from) * t,
        out + Math.sin(t * 9 + late) * 1.1 * t,
      );
    });
    const [x, y] = spine[29];
    const before = spine[27];
    const angle = Math.atan2(y - before[1], x - before[0]);
    for (let i = 1; i < 17; i++) {
      const a = angle + curl * i * 0.36;
      const last = spine[spine.length - 1];
      const step = 1.1 - i * 0.05;
      spine.push([last[0] + Math.cos(a) * step, last[1] + Math.sin(a) * step]);
    }
    const width = (t: number) => size * (1 - t) ** 0.75 + 0.45;
    const side = to > from === curl > 0 ? 1 : -1;
    const cups = spine
      .slice(6, -3)
      .map(([px, py], i) => {
        const j = i + 6;
        const [a, b] = [spine[j - 1], spine[j + 1]];
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const w = width(j / (spine.length - 1));
        const [cx, cy] = [
          px - ((b[1] - a[1]) / length) * w * 0.27 * side * (curl > 0 ? 1 : 1),
          py + ((b[0] - a[0]) / length) * w * 0.27 * side * (curl > 0 ? 1 : 1),
        ];
        return (
          circle(cx, cy, w * 0.19, light) +
          circle(cx, cy, w * 0.09, dark, 'fill-opacity=".6"')
        );
      })
      .join("");
    return move(
      "wave",
      `${path(taper(spine, width), `url(#${id}b)`, `stroke="${dark}" stroke-width=".25" stroke-linejoin="round"`)}${cups}`,
      4 + late * 0.4,
      late,
    );
  };

  const eye = (x: number) =>
    `${circle(x, -1.6, 2.15, "#fff", `stroke="${dark}" stroke-width=".2"`)}${circle(x, -1.35, 1.6, `url(#${id}i)`)}${circle(x, -1.3, 1.05, "#170a1c")}${circle(x - 0.55, -2, 0.55, "#fff")}${circle(x + 0.5, -0.8, 0.25, "#fff", 'fill-opacity=".8"')}`;
  const head = `${path("M-7.200 1.600C-10-3.500-8-11.200 0-11.400 8-11.200 10-3.500 7.200 1.600 5 4.400-5 4.400-7.200 1.600z", `url(#${id}h)`, `stroke="${dark}" stroke-width=".25"`)}${path("M-6.400-4.600C-6-8-3.200-10.200.4-10.400-2.600-9-4.600-7-5-4.200z", "#fff", 'fill-opacity=".4"')}${[
    [4.6, -8, 0.9],
    [6, -6, 0.55],
    [2.6, -9.5, 0.5],
    [6.6, -3.6, 0.4],
    [-7, -1.8, 0.45],
  ]
    .map(([x, y, r]) => oval(x, y, r, r * 0.8, dark, 'fill-opacity=".4"'))
    .join(
      "",
    )}${move("blink", eye(-3.1) + eye(3.1), 5)}${stroke("M-1 1.200Q0 2.200 1 1.200", dark, 0.35)}${oval(-5.5, 1, 1.1, 0.65, "#ff7aa8", 'fill-opacity=".6"')}${oval(5.5, 1, 1.1, 0.65, "#ff7aa8", 'fill-opacity=".6"')}`;

  return `<defs>${linear(`${id}b`, [light, main, dark])}${radial(`${id}h`, [light, main, mix(main, "#1a0620", 0.4)], 0.4, 0.25, 0.85)}${radial(`${id}i`, [mix(second, "#ffffff", 0.35), second])}${radial(
    `${id}u`,
    [
      ["#ffffff", 0.1],
      ["#bfeeff", 0.25],
      ["#ffffff", 0.8],
    ],
  )}</defs>
${arm(0.97, 0.56, 3.4, 1.5, -1, 1)}${arm(0.03, 0.44, 3.4, 1.5, 1, 2)}${arm(0.96, 0.73, 3, 0.2, 1, 3)}${arm(0.04, 0.27, 3, 0.2, -1, 4)}${arm(0.955, 0.86, 2.6, 1.8, -1, 0)}${arm(0.045, 0.14, 2.6, 1.8, 1, 2.5)}
${put(16, -0.4, 0, 1, move("breathe", head, 4))}${many(7, (i) => put([-3, 34.6, -1.8, 35.6, 27.6, 4.2, 30][i], [4, 2.4, -1.4, 7.4, -5, -6, -8][i], 0, [0.9, 0.7, 0.6, 1, 0.6, 0.8, 0.45][i], move("bubble", `${circle(0, 0, 1, `url(#${id}u)`, 'stroke="#fff" stroke-opacity=".7" stroke-width=".12"')}${circle(-0.35, -0.35, 0.22, "#fff")}`, 4 + n(i / 3), i)))}`;
};
