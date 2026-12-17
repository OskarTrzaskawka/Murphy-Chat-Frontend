import {
  type Decoration,
  type Point,
  circle,
  dice,
  linear,
  many,
  move,
  n,
  outline,
  path,
  put,
  radial,
  stroke,
  taper,
  times,
} from "./kit";

/** Old cherry branch in full bloom that loses its petals, and a lantern */
export const draw: Decoration = (id, radius) => {
  const roll = dice(44);
  const PETAL =
    "M0 0C-1.700-.7-1.900-2.700-.6-3.300L0-2.800.6-3.300C1.900-2.700 1.700-.7 0 0z";
  const flower = (kind: number) =>
    `${many(5, (i) => `<g transform="rotate(${i * 72})">${path(PETAL, `url(#${id}${kind})`, 'stroke="#d0688e" stroke-opacity=".5" stroke-width=".1"')}${stroke("M0-.5V-1.700", "#e0457c", 0.12, 'stroke-opacity=".55"')}</g>`)}${circle(0, 0, 0.5, "#d6336c")}${many(
      8,
      (i) => {
        const a = i * 0.785;
        return (
          stroke(
            `M0 0L${n(Math.cos(a) * 1.25)} ${n(Math.sin(a) * 1.25)}`,
            "#ffd9e6",
            0.1,
          ) + circle(Math.cos(a) * 1.3, Math.sin(a) * 1.3, 0.16, "#ffd34d")
        );
      },
    )}`;
  const bud = `${path("M0 0C-.9-.5-.9-2 0-2.500.9-2 .9-.5 0 0z", `url(#${id}2)`)}${path("M-.5-.2Q0-1 .5-.2 0 .3-.5-.2z", "#6b3a2c")}`;

  const branch = times(44, (i): Point => {
    const [x, y] = outline(radius, 0.44 - (i / 43) * 0.56, 1);
    return [x + Math.sin(i * 0.8) * 0.45, y + Math.cos(i * 0.65) * 0.5];
  });
  const twig = (i: number, dx: number, dy: number) => {
    const [x, y] = branch[i];
    return taper(
      [
        [x, y],
        [x + dx * 0.55 - dy * 0.1, y + dy * 0.45],
        [x + dx, y + dy],
      ],
      (t) => 0.75 * (1 - t) + 0.14,
    );
  };
  const wood = [
    taper(branch, (t) => 2.5 * (1 - t) ** 0.7 + 0.3),
    twig(10, 3.6, -1),
    twig(16, 3.6, -2.5),
    twig(24, 2, -4.2),
    twig(30, -1.5, -4),
    twig(37, -4, -1.5),
    twig(20, -3.5, 1.5),
    twig(34, -1, 3.5),
  ];

  const spots: Point[] = [];
  const bloom = many(58, (i) => {
    const on = branch[Math.min(43, Math.floor(6 + (i / 58) * 38))];
    const x = on[0] + roll(-1, 1) * (1.2 + (i % 3) * 0.9);
    const y = on[1] + roll(-1, 1) * (1.2 + (i % 4) * 0.7);
    if (spots.some(([a, b]) => Math.hypot(a - x, b - y) < 1.5)) return "";
    spots.push([x, y]);
    return put(
      x,
      y,
      roll(0, 72),
      i % 6 === 5 ? 0.8 : roll(0.48, 0.92),
      move("wave", i % 6 === 5 ? bud : flower(i % 3), roll(3, 5), i),
    );
  });
  const petals = many(13, (i) =>
    put(
      roll(-2, 34),
      roll(2, 32),
      0,
      1,
      move(
        "drift",
        put(
          0,
          0,
          roll(0, 360),
          roll(0.35, 0.55),
          path(PETAL, `url(#${id}${i % 3})`),
        ),
        roll(6, 11),
        i * 1.1,
      ),
    ),
  );
  const [lx, ly] = branch[39];
  const lantern = `${stroke("M0-1V1.200", "#5c2a1e", 0.2)}${circle(0, 4.4, 5, `url(#${id}g)`)}${path("M-1.200 1.200H1.200V2H-1.200zM-1.200 7H1.200V7.800H-1.200z", "#3d1c14")}${path("M-1.600 1.900C-3.400 3-3.400 6 -1.600 7.100H1.600C3.400 6 3.400 3 1.600 1.900z", `url(#${id}l)`)}${stroke("M-2.600 3.200Q0 3.700 2.600 3.200M-2.900 4.500Q0 5 2.900 4.500M-2.600 5.800Q0 6.300 2.600 5.800", "#8a1410", 0.14, 'stroke-opacity=".6"')}${stroke("M0 7.800V10.300M-.35 7.900V9.700M.35 7.900V9.700", "#f2b52c", 0.17)}`;

  return `<defs>${radial(`${id}0`, ["#ffd0e0", "#ffc0d6", "#fff3f8"], 0.5, 1, 1)}${radial(`${id}1`, ["#ff8fb6", "#ffb8d0", "#ffe6f0"], 0.5, 1, 1)}${radial(`${id}2`, ["#ee5a90", "#ff8db4", "#ffc9dc"], 0.5, 1, 1)}${linear(`${id}w`, ["#8a5a4c", "#4a2a24", "#2a1614"])}${radial(`${id}l`, ["#fff0a0", "#ff9a3d", "#d8331c"], 0.5, 0.55, 0.6)}${radial(
    `${id}g`,
    [
      ["#ffb35c", 0.5],
      ["#ff7a2e", 0],
    ],
  )}</defs>
${wood.map((d) => path(d, `url(#${id}w)`)).join("")}${stroke(
    `M${branch
      .slice(1, 30)
      .map(([x, y]) => `${n(x - 0.3)} ${n(y - 0.35)}`)
      .join("L")}`,
    "#d0a393",
    0.18,
    'stroke-opacity=".5" stroke-dasharray="1.800 .8 .7 .6"',
  )}${put(lx, ly, 0, 0.92, move("swing", lantern, 5))}${bloom}${petals}`;
};
