import {
  type Decoration,
  type Point,
  circle,
  edge,
  glint,
  linear,
  many,
  mix,
  move,
  outline,
  outward,
  path,
  put,
  radial,
  stroke,
} from "./kit";

/** Royal crown, a laurel wreath and a jewel */
export const draw: Decoration = (id, radius, colours) => {
  const gem = (x: number, y: number, size: number, colour: string) =>
    put(
      x,
      y,
      0,
      size,
      `${path("M-1 0L-.5-1H.5L1 0 0 1.300z", colour, 'stroke="#5c2f05" stroke-width=".22" stroke-linejoin="round"')}${path("M-1 0L-.5-1-.1 0z", "#fff", 'fill-opacity=".6"')}${path("M-.1 0H1L0 1.300z", "#000", 'fill-opacity=".22"')}`,
    );
  const points: Point[] = [
    [-10.8, -6],
    [-5.2, -8],
    [0, -10.4],
    [5.2, -8],
    [10.8, -6],
  ];
  const crown = `${path("M-8.800.6C-8-4.500 8-4.500 8.800.6z", `url(#${id}v)`)}${path("M-9.400 1.200L-10.800-6C-9.400-4.200-7.600-3-6.600-2.800L-5.200-8C-4.200-5.600-2.800-4-1.800-3.800L0-10.400 1.800-3.800C2.800-4 4.200-5.600 5.200-8L6.600-2.800C7.600-3 9.400-4.200 10.800-6L9.400 1.200C4-.6-4-.6-9.400 1.200z", `url(#${id}g)`, 'stroke="#6b3d08" stroke-width=".28" stroke-linejoin="round"')}${stroke("M-10-4.600L-8.800.2M-5-6.400L-5.800-1.200M-.2-8.400L-1-1.400M5-6.400L4.600-1.300", "#fffbe0", 0.28, 'stroke-opacity=".85"')}${path("M-9.600.6C-4-1.200 4-1.200 9.600.6L9.200 3.500C4 1.700-4 1.700-9.200 3.500z", `url(#${id}b)`, 'stroke="#6b3d08" stroke-width=".28" stroke-linejoin="round"')}${many(13, (i) => circle(-8.7 + i * 1.45, 0.62 - Math.cos(((i - 6) / 6) * 1.2) * 0.75 + 0.25, 0.24, "#fff6cf"))}${gem(0, 0.95, 1.05, colours[0])}${gem(-4.7, 1.35, 0.8, colours[1])}${gem(4.7, 1.35, 0.8, colours[1])}${gem(0, -4.2, 0.7, colours[1])}${points.map(([x, y]) => `${circle(x, y, 1, `url(#${id}o)`, 'stroke="#6b3d08" stroke-width=".2"')}${circle(x - 0.3, y - 0.35, 0.27, "#fff")}`).join("")}`;

  const LEAF =
    "M0 0C-1.700-1.200-1.500-3.600.2-5.200 1.700-3.600 1.600-1.200 0 0z";
  const wreath = [1, -1]
    .map((side) =>
      many(11, (i) => {
        const u = 0.5 + side * (0.028 + i * 0.026);
        const [x, y] = outline(radius, u, 0.5);
        const size = 0.95 - i * 0.032;
        // leaves point up along the edge, one on each side of the stem
        const along = outward(radius, u) - side * 90 + (side > 0 ? 0 : 0);
        return (
          put(
            x,
            y,
            along + 32,
            size,
            path(
              LEAF,
              `url(#${id}l${i % 2})`,
              'stroke="#6b3d08" stroke-width=".16"',
            ) + stroke("M0-.4L.1-4.300", "#fff3b0", 0.14),
          ) +
          put(
            x,
            y,
            along - 32,
            size,
            path(
              LEAF,
              `url(#${id}l${(i + 1) % 2})`,
              'stroke="#6b3d08" stroke-width=".16"',
            ) + stroke("M0-.4L.1-4.300", "#fff3b0", 0.14),
          )
        );
      }),
    )
    .join("");
  const bottom = 32.4;
  return `<defs>${linear(`${id}g`, ["#fff3b0", "#f7c53d", "#b8740f"])}${linear(`${id}b`, ["#a8640d", "#ffe27a", "#fff6cf", "#e0a02c", "#a8640d"], 1, 0)}${linear(`${id}v`, [mix(colours[0], "#000000", 0.2), mix(colours[0], "#000000", 0.65)])}${radial(`${id}o`, ["#fffbe0", "#f7c53d", "#a8640d"], 0.35, 0.3, 0.8)}${linear(`${id}l0`, ["#ffe68a", "#c98a1c"])}${linear(`${id}l1`, ["#fff0b0", "#e0a52c"])}</defs>
${wreath}${put(16, bottom, 0, 1.25, gem(0, 0, 1.5, colours[0]))}${put(16, edge(radius, 16, true) + 0.2, 0, 1.06, move("float", crown, 5))}${[
    [4, -4.5, 1.6],
    [27.5, -7, 1.2],
    [24, 1, 0.9],
    [-1, 22, 1],
    [33, 25, 1.2],
    [17.5, 31, 0.9],
  ]
    .map(([x, y, size], i) => move("twinkle", glint(x, y, size), 2.4, i * 0.7))
    .join("")}`;
};
