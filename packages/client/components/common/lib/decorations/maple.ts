import {
  type Decoration,
  type Point,
  circle,
  dice,
  linear,
  many,
  move,
  outline,
  path,
  put,
  radial,
  stroke,
  taper,
  times,
} from "./kit";

const LEAF =
  "M0-5.200L.75-3.800 1.500-4.200 1.150-2.350 2.200-3.350 2.500-2.700 3.700-2.950 3.300-2 4-1.550 2.100-.25 2.350.45.22.12-.22.12-2.350.45-2.100-.25-4-1.550-3.300-2-3.700-2.950-2.500-2.700-2.200-3.350-1.150-2.350-1.500-4.200-.75-3.800z";
const VEINS =
  "M0 1.800V-4.300M0-.1L2.900-2.200M0-.1L-2.900-2.200M0-.1L1.700 0M0-.1L-1.700 0M0-2L.9-3M0-2L-.9-3M1.500-1.200L2.500-1.300M-1.500-1.200L-2.500-1.300";

/** Branch of a maple in autumn that loses its leaves */
export const draw: Decoration = (id, radius) => {
  const roll = dice(5);
  const leaf = (kind: number) =>
    `<path d="${LEAF}" fill="url(#${id}${kind % 5})" stroke="#6b1d0c" stroke-opacity=".45" stroke-width=".14" stroke-linejoin="round"/><path d="M0-5.200L-.75-3.800-1.500-4.200-1.150-2.350-2.200-3.350-2.500-2.700-3.700-2.950-3.300-2-4-1.550-2.100-.25-2.350.45 0 .12z" fill="#fff" fill-opacity=".13"/>${stroke(VEINS, "#5c1a0a", 0.15, 'stroke-opacity=".55"')}`;

  const branch = times(40, (i): Point => {
    const [x, y] = outline(radius, 0.66 + (i / 39) * 0.52, 0.7);
    return [x + Math.sin(i * 0.7) * 0.35, y + Math.cos(i * 0.9) * 0.35];
  });
  const twig = (from: number, dx: number, dy: number) => {
    const [x, y] = branch[from];
    return taper(
      [
        [x, y],
        [x + dx * 0.5 + dy * 0.12, y + dy * 0.5],
        [x + dx, y + dy],
      ],
      (t) => 0.8 * (1 - t) + 0.16,
    );
  };
  const wood = [
    taper(branch, (t) => 2.1 * (1 - t) ** 0.8 + 0.35),
    twig(9, -4, -2.5),
    twig(15, -3, -4.5),
    twig(21, 0.5, -4.5),
    twig(27, 3.5, -3.5),
    twig(33, 4, 1.5),
    twig(12, 3, -1),
  ];

  const leaves = [
    [0.69, 0.7, 0.75, 200],
    [0.72, 2.4, 0.95, 250],
    [0.74, -0.8, 0.8, 60],
    [0.775, 3, 1.15, 290],
    [0.8, 0.2, 0.9, 20],
    [0.82, 3.8, 0.95, 310],
    [0.845, 1.1, 1.35, 330],
    [0.87, 4.2, 0.85, 350],
    [0.885, -0.9, 0.85, 120],
    [0.91, 2.4, 1.25, 10],
    [0.94, 0.1, 0.9, 160],
    [0.955, 3.6, 1, 25],
    [0.99, 1.5, 1.15, 40],
    [1.02, 3.3, 0.75, 60],
    [1.04, 0, 0.8, 190],
    [1.07, 2, 1.05, 70],
    [1.11, 1, 0.85, 110],
    [1.15, 1.8, 0.95, 120],
    [1.18, 0.6, 0.7, 170],
  ]
    .map(([u, out, size, turn], i) => {
      const [x, y] = outline(radius, u, out);
      return put(
        x,
        y,
        turn,
        size,
        move("wave", leaf(i * 3 + (i % 2)), 3 + (i % 4) * 0.7, i * 0.9),
      );
    })
    .join("");

  const falling = many(5, (i) =>
    put(
      [4, 27, 33, -2, 20][i],
      [13, 10, 20, 24, 2][i],
      0,
      1,
      move(
        "drift",
        put(0, 0, roll(0, 360), roll(0.5, 0.72), leaf(i * 2)),
        7 + i,
        i * 2.3,
      ),
    ),
  );
  const pile = many(9, (i) => {
    const [x, y] = outline(radius, 0.4 + i * 0.025, 0.3 + (i % 2) * 0.7);
    return put(x, y, roll(0, 360), roll(0.55, 0.85), leaf(i + 1));
  });

  return `<defs>${linear(`${id}0`, ["#ffb13d", "#e8541c", "#a82312"])}${linear(`${id}1`, ["#ffe066", "#f7a823", "#d9661a"])}${linear(`${id}2`, ["#ff7a4a", "#cf2c1d", "#7d1016"])}${linear(`${id}3`, ["#f7d24e", "#c9a02c", "#7c8a2c"])}${linear(`${id}4`, ["#ff9a3d", "#d8431c", "#7a1a12"], 1, 1)}${linear(`${id}w`, ["#8b5f43", "#4a2c1e", "#2c1811"])}${radial(`${id}b`, ["#ff9a8a", "#d11f2a", "#7a0d18"], 0.35, 0.3, 0.8)}</defs>
${pile}${wood.map((d) => path(d, `url(#${id}w)`)).join("")}${stroke(
    `M${branch
      .slice(2, 30)
      .map(([x, y]) => `${(x - 0.25).toFixed(2)} ${(y - 0.3).toFixed(2)}`)
      .join("L")}`,
    "#c39a78",
    0.18,
    'stroke-opacity=".6" stroke-dasharray="2 .7 .9 .5"',
  )}
${leaves}${[0.79, 0.93, 1.09]
    .map((u) => {
      const [x, y] = outline(radius, u, -0.6);
      return `${stroke(`M${x} ${y - 1.5}L${x - 0.5} ${y + 0.5}M${x} ${y - 1.5}L${x + 0.7} ${y + 0.8}`, "#4a2c1e", 0.2)}${circle(x - 0.5, y + 0.9, 0.62, `url(#${id}b)`)}${circle(x + 0.7, y + 1.2, 0.62, `url(#${id}b)`)}`;
    })
    .join("")}${falling}`;
};
