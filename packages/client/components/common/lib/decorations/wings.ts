import {
  type Decoration,
  circle,
  glint,
  linear,
  many,
  mix,
  move,
  n,
  outline,
  path,
  put,
  radial,
  stroke,
} from "./kit";

/** Large feathered wings, the tips take the colours of their owner */
export const draw: Decoration = (id, radius, [main, second]) => {
  const feather = (
    length: number,
    width: number,
    turn: number,
    shade: number,
    x = 0,
    y = 0,
  ) =>
    `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)})">${path(`M0 0C${n(-width)} ${n(-length * 0.25)} ${n(-width * 0.95)} ${n(-length * 0.8)} ${n(-width * 0.1)} ${-length}C${n(width * 0.75)} ${n(-length * 0.8)} ${n(width * 0.7)} ${n(-length * 0.3)} 0 0z`, `url(#${id}${shade})`, 'stroke="#51607f" stroke-opacity=".5" stroke-width=".1"')}${stroke(`M0-.4L${n(-width * 0.08)} ${n(-length * 0.92)}`, "#7c8cae", 0.1, 'stroke-opacity=".7"')}${many(4, (i) => stroke(`M${n(-width * 0.03)} ${n(-length * (0.4 + i * 0.13))}l${n(-width * 0.5)} ${n(-length * 0.05)}`, "#7c8cae", 0.07, 'stroke-opacity=".5"'))}</g>`;
  // the arm of the wing goes up and out, feathers hang from it like a fan
  const row = (
    count: number,
    long: (t: number) => number,
    width: number,
    from: number,
    to: number,
    shade: number,
    low: number,
  ) =>
    many(count, (i) => {
      const t = i / (count - 1);
      const x = -7.5 * t ** 0.9;
      const y = -8 * t ** 0.7 + low * (1 - t * 0.5);
      return feather(long(t), width, from + (to - from) * t, shade, x, y);
    });
  const wing = `${row(11, (t) => 7 + Math.sin(t * 2.4) * 6, 1.2, -150, -38, 0, 0.6)}${row(10, (t) => 5 + Math.sin(t * 2.4) * 3.2, 1.05, -146, -34, 1, 0.2)}${row(9, (t) => 3.2 + Math.sin(t * 2.4) * 1.5, 0.9, -140, -28, 2, -0.2)}${many(16, (i) => circle(-7.6 * (i / 15) ** 0.9, -8.2 * (i / 15) ** 0.7, 1.25 - i * 0.04, `url(#${id}2)`))}${stroke("M.4-.6C-2-5.500-5-7.800-7.800-8.900", "#fff", 0.45, 'stroke-opacity=".9"')}`;
  return `<defs>${linear(`${id}0`, [main, mix(main, "#ffffff", 0.55), "#ffffff"])}${linear(`${id}1`, [second, mix(second, "#ffffff", 0.65), "#ffffff"])}${linear(`${id}2`, ["#ffffff", "#dde6f7"])}${radial(
    `${id}g`,
    [
      ["#ffffff", 0.4],
      ["#ffffff", 0],
    ],
  )}</defs>
${put(2.2, 20, 0, 0.8, move("wing", wing, 2.6))}${put(29.8, 20, 0, [-0.8, 0.8], move("wing", wing, 2.6))}${[
    0.06, 0.2, 0.42, 0.55, 0.79, 0.93,
  ]
    .map((u, i) => {
      const [x, y] = outline(radius, u, 1.8);
      return (
        circle(x, y, 1.8, `url(#${id}g)`) +
        move("twinkle", glint(x, y, 0.8 + (i % 3) * 0.35), 3, i)
      );
    })
    .join("")}${[
    [7, 34, 130],
    [24, 35.5, 60],
  ]
    .map(([x, y, turn], i) =>
      put(x, y, 0, 0.5, move("drift", feather(6, 1.2, turn, i), 8, i * 3)),
    )
    .join("")}`;
};
