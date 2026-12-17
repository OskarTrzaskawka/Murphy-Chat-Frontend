import {
  type Decoration,
  circle,
  dice,
  edge,
  linear,
  many,
  move,
  n,
  outline,
  path,
  put,
  radial,
} from "./kit";

/** Fire that burns upwards from below the avatar, with sparks */
export const draw: Decoration = (id, radius) => {
  const roll = dice(77);
  // a tongue 10 units high that bends towards its tip
  const TONGUES = [
    "M-2.500.4C-4-2.400-1.800-4-1.900-6.600-.9-5.800-.5-5-.5-4.200.5-5.800.6-8 -.3-10 2.200-8.200 3.300-5.600 2.700-3.600 3.200-3.900 3.500-4.500 3.500-5.200 4.500-3 4-.6 2.500.6 1 1.500-1.300 1.500-2.500.4z",
    "M-2.500.4C-3.800-1.800-3-3.600-1.700-5.200-1.500-4.500-1.300-4-.8-3.700-.9-6 .2-8.200 2-9.800 1.700-7.800 2.600-6.600 3-5 3.500-3 3.600-.8 2.500.5 1 1.500-1.300 1.500-2.500.4z",
    "M-2.400.4C-3.200-1.400-2.600-2.800-1.800-4-1.200-5.200-1.200-7-.8-9.200.6-7.600 1-6 .9-4.600 1.500-5.100 1.700-5.800 1.700-6.600 3-4.600 3.500-1.600 2.400.5 1 1.500-1.200 1.500-2.400.4z",
  ];
  const layer = (
    shade: string,
    count: number,
    size: number,
    low: number,
    shift: number,
  ) =>
    many(count, (i) => {
      const u = 0.235 + ((i + shift) / count) * 0.53;
      const [x, y] = outline(radius, u, low);
      const side = Math.abs(x - 16) / 16;
      const tall = size * (0.55 + side ** 1.5 * 0.75) * roll(0.78, 1.2);
      return put(
        x,
        y,
        (x - 16) * 0.9,
        [(i % 2 ? -1 : 1) * tall * roll(0.85, 1.1), tall],
        move(
          "lick",
          path(TONGUES[i % 3], `url(#${id}${shade})`),
          roll(0.8, 1.6),
          i * 0.31,
        ),
      );
    });
  const sparks = many(26, (i) => {
    const left = i % 2;
    const x = left ? roll(-3.5, 4) : roll(28, 35.5);
    return put(
      x,
      roll(-4, 20),
      0,
      1,
      move(
        "spark",
        circle(0, 0, 0.9, `url(#${id}g)`) +
          circle(0, 0, roll(0.14, 0.34), "#fff0b0"),
        roll(1.8, 3.6),
        i * 0.4,
        `--x:${n(roll(-2, 2))}px;`,
      ),
    );
  });
  const glow = many(13, (i) => {
    const [x, y] = outline(radius, 0.26 + i * 0.04, 0.6);
    return circle(x, y, 6, `url(#${id}h)`);
  });
  const coals = many(15, (i) => {
    const x = 4.5 + i * 1.65;
    return put(
      x,
      edge(radius, x) + 1 + (i % 2) * 0.3,
      roll(0, 180),
      roll(0.8, 1.15),
      path("M-1.300-.3L-.5-1 .8-.9 1.300.1.6.9-.7.8z", `url(#${id}c)`) +
        move(
          "glow",
          path("M-.7-.2L.1-.5.700.1 0 .4z", "#ffb03d", 'fill-opacity=".75"'),
          2,
          i,
        ),
    );
  });
  return `<defs>${linear(`${id}0`, [
    ["#ff4a1c", 0],
    ["#e8321c", 0.75],
    ["#b5160f", 0.95],
  ])}${linear(`${id}1`, [
    ["#ff7a1c", 0.15],
    ["#ff6a1c", 0.95],
    ["#f0420f", 1],
  ])}${linear(`${id}2`, [
    ["#ffb52e", 0.3],
    ["#ffa51c", 1],
    ["#ff7a14", 1],
  ])}${linear(`${id}3`, [
    ["#ffe27a", 0.5],
    ["#fff3b0", 1],
    ["#ffcf4a", 1],
  ])}${radial(`${id}g`, [
    ["#ffb03d", 0.8],
    ["#ff6a1c", 0],
  ])}${radial(`${id}h`, [
    ["#ff5a1c", 0.3],
    ["#ff3d0f", 0],
  ])}${radial(`${id}c`, ["#5a2a20", "#2a1210", "#140808"])}</defs>
${glow}${layer("0", 17, 1.3, 0.8, 0)}${layer("1", 17, 1.02, 0.9, 0.5)}${layer("2", 16, 0.72, 1, 0.2)}${layer("3", 15, 0.42, 1, 0.6)}${coals}${sparks}`;
};
