import {
  type Decoration,
  type Point,
  circle,
  curve,
  dice,
  edge,
  linear,
  many,
  move,
  n,
  outline,
  oval,
  path,
  put,
  radial,
  stroke,
  times,
} from "./kit";

/** A cap of snow with a robin on it, icicles and crystals */
export const draw: Decoration = (id, radius) => {
  const roll = dice(12);
  const line = (
    from: number,
    to: number,
    step: number,
    up: (x: number) => number,
  ) =>
    times(Math.round((to - from) / step) + 1, (i): Point => {
      const x = from + i * step;
      return [x, edge(radius, Math.min(31.9, Math.max(0.1, x)), true) - up(x)];
    });
  const thick = (x: number) =>
    Math.max(
      0.2,
      2.6 * Math.sin((Math.PI * (x + 0.5)) / 33) ** 0.5 +
        Math.sin(x * 0.9) * 0.5,
    );
  const upper = line(-0.3, 32.3, 1.63, thick);
  const lower = line(
    -0.3,
    32.3,
    1.63,
    (x) => -1.1 - Math.abs(Math.sin(x * 1.15)) * 1.3,
  ).reverse();
  const cap = `${curve(upper)}L${curve(lower).slice(1)}Z`;

  const icicle = (x: number, y: number, length: number, width: number) =>
    path(
      `M${n(x - width)} ${n(y)}C${n(x - width * 0.6)} ${n(y + length * 0.35)} ${n(x - width * 0.3)} ${n(y + length * 0.7)} ${n(x)} ${n(y + length)}C${n(x + width * 0.3)} ${n(y + length * 0.6)} ${n(x + width * 0.7)} ${n(y + length * 0.3)} ${n(x + width)} ${n(y)}z`,
      `url(#${id}i)`,
      'stroke="#eafaff" stroke-opacity=".7" stroke-width=".12"',
    ) +
    stroke(
      `M${n(x - width * 0.35)} ${n(y + 0.3)}L${n(x - width * 0.08)} ${n(y + length * 0.65)}`,
      "#fff",
      0.16,
      'stroke-opacity=".9"',
    );
  const hanging = many(13, (i) => {
    const x = 2 + i * 2.33;
    return icicle(
      x,
      edge(radius, x, true) + 1.2,
      roll(1.6, 4.6) * (Math.abs(x - 16) > 8 ? 1.2 : 0.65),
      roll(0.45, 0.8),
    );
  });
  const below = many(12, (i) => {
    const x = 4 + i * 2.18;
    return icicle(x, edge(radius, x) - 0.5, roll(2.2, 5.8), roll(0.5, 0.9));
  });

  const crystal = (turn: number, h: number, w: number) =>
    `<g transform="rotate(${turn})">${path(`M${-w} 0L${n(-w * 0.85)} ${n(-h * 0.72)} 0 ${-h} ${n(w * 0.85)} ${n(-h * 0.66)} ${w} 0z`, `url(#${id}c)`)}${path(`M${-w} 0L${n(-w * 0.85)} ${n(-h * 0.72)} 0 ${-h} ${n(-w * 0.15)} ${n(-h * 0.6)} ${n(-w * 0.2)} 0z`, "#fff", 'fill-opacity=".55"')}${path(`M${n(w * 0.25)} 0L${n(w * 0.2)} ${n(-h * 0.6)} ${n(w * 0.85)} ${n(-h * 0.66)} ${w} 0z`, "#1c5fc0", 'fill-opacity=".35"')}</g>`;
  const cluster = [
    [-58, 4, 0.9],
    [52, 4.4, 0.9],
    [-34, 6, 1.1],
    [30, 6.4, 1.1],
    [-13, 7.4, 1.2],
    [10, 9.2, 1.45],
  ]
    .map(([turn, h, w]) => crystal(turn, h, w))
    .join("");
  const [ax, ay] = outline(radius, 0.37, -0.6);
  const [bx, by] = outline(radius, 0.63, -0.6);

  const robin = `${move("wag", path("M3 0C4.600.2 6 1 7 2 5.800 2.200 4 2 2.400 1.200z", "#5c4334"), 2)}${path("M-2.800-2C-2.600-4.200.2-4.600 1.400-3 2.600-1.800 3.800-.6 3.800.8 3.200 2.800-.4 3.400-2 2.200-3.400 1-3.400-.8-2.800-2z", "#8a6a50")}${path("M-3-1.600C-2.200-2.600-.8-2.200-.5-1 .1.8-.4 2.400-1.600 2.400-3.200 1.400-3.500-.2-3-1.600z", "#f2662e")}${path("M-1.700 2.400C0 3 2 2.600 3 1.800 1.600 1.600 0 1.400-.6.8-.7 1.500-1.100 2.200-1.700 2.400z", "#fff5ea")}${path("M.4-1.200C2-1.400 3.600-.2 4.400 1.200 2.800 1.600 1 1.200.4-1.200z", "#6b4f3c")}${path("M-3-2.600L-4.400-2 -2.900-1.800z", "#f2b52c")}${circle(-1.7, -2.7, 0.42, "#1c100c")}${circle(-1.85, -2.85, 0.14, "#fff")}${stroke("M-.6 2.700V4M.4 2.700V4", "#a8640d", 0.25)}`;
  const flakes = many(16, (i) =>
    put(
      roll(-4, 36),
      roll(-2, 34),
      roll(0, 60),
      1,
      move(
        "snow",
        i % 4
          ? circle(0, 0, roll(0.22, 0.45), "#fff")
          : `<g transform="scale(.42)">${many(6, (k) => `<g transform="rotate(${k * 60})">${stroke("M0 0V-3M0-1.700L-.9-2.500M0-1.700L.9-2.500", "#f2fbff", 0.42)}</g>`)}</g>`,
        roll(5, 10),
        i,
        `--x:${n(roll(-2, 2))}px;`,
      ),
    ),
  );
  return `<defs>${linear(`${id}s`, ["#ffffff", "#e3efff", "#a9c6ee"])}${linear(
    `${id}i`,
    [
      ["#f4fcff", 0.95],
      ["#a3ddfb", 0.85],
      ["#e6f8ff", 0.75],
    ],
  )}${linear(`${id}c`, ["#f0fbff", "#86d2ff", "#2f7fe0"])}${radial(`${id}g`, [
    ["#8fd8ff", 0.45],
    ["#8fd8ff", 0],
  ])}</defs>
${circle(ax, ay, 7, `url(#${id}g)`)}${circle(bx, by, 7, `url(#${id}g)`)}${below}${put(ax, ay, 138, 0.95, cluster)}${put(bx, by, 222, 1.05, cluster)}${hanging}${path(cap, `url(#${id}s)`)}${stroke(curve(upper.slice(2, 19).map(([x, y]): Point => [x, y + 0.45])), "#fff", 0.5)}${many(24, (i) => circle(roll(3, 29), edge(radius, 3 + i, true) - roll(-0.6, 1.2), roll(0.08, 0.2), i % 2 ? "#8fb8ea" : "#fff"))}
${put(22.6, edge(radius, 22.6, true) - thick(22.6) - 3.1, 4, 0.98, move("hop", robin, 5))}${oval(6, edge(radius, 6, true) - 1.6, 1.8, 0.8, "#fff")}${flakes}`;
};
