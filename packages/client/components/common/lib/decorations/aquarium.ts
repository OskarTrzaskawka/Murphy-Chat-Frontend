import {
  type Decoration,
  type Point,
  circle,
  dice,
  edge,
  inside,
  linear,
  many,
  move,
  n,
  path,
  put,
  radial,
  stroke,
  taper,
  times,
} from "./kit";

/** Half of the avatar is under water, with corals, weeds and fish around it */
export const draw: Decoration = (id, radius) => {
  const roll = dice(33);

  const weed = (x: number, height: number, width: number, kind: number) => {
    const y = edge(radius, Math.min(31, Math.max(1, x))) + 1;
    const spine = times(9, (i): Point => [
      Math.sin(i * 0.95 + x) * 0.9 * (i / 8 + 0.2),
      (-height * i) / 8,
    ]);
    return put(
      x,
      y,
      0,
      1,
      move(
        "sway",
        path(
          taper(spine, (t) => width * (1 - t ** 2) + 0.05),
          `url(#${id}w${kind})`,
        ) +
          stroke(
            `M${spine
              .slice(0, 8)
              .map((p) => p.map(n).join(" "))
              .join("L")}`,
            "#d8ff9a",
            0.13,
            'stroke-opacity=".5"',
          ),
        4 + (kind % 2),
        Math.abs(x),
      ),
    );
  };

  /** Coral that forks again and again */
  const branch = (
    x: number,
    y: number,
    angle: number,
    length: number,
    depth: number,
    colour: string,
    light: string,
  ): string => {
    const [x2, y2] = [
      x + Math.sin(angle) * length,
      y - Math.cos(angle) * length,
    ];
    return (
      stroke(
        `M${n(x)} ${n(y)}L${n(x2)} ${n(y2)}`,
        colour,
        0.34 + depth * 0.27,
      ) +
      (depth
        ? branch(
            x2,
            y2,
            angle - roll(0.25, 0.6),
            length * 0.78,
            depth - 1,
            colour,
            light,
          ) +
          branch(
            x2,
            y2,
            angle + roll(0.25, 0.6),
            length * 0.78,
            depth - 1,
            colour,
            light,
          )
        : circle(x2, y2, 0.34, light))
    );
  };

  const tang = `${path("M3.200 0C4.800-1.600 5.600-1.700 6-1.600 5.500-.6 5.500.6 6 1.600 5.600 1.700 4.800 1.600 3.200 0z", "#ffd62e")}${path("M-3.800.2C-2.600-2.500 1.200-3.400 3.600-.4V.4C1.200 3.200-2.600 2.600-3.800.2z", `url(#${id}b)`)}${path("M-2-1.700C-.5-3.300 2-2.800 3.200-.8 1.200-1.800-.5-2-2-1.700z", "#122a8a")}${path("M-1.600-1.100C.6-1.800 2.600-1.200 3.500 0 2 .4 1.500-.5.4-.1-.4.2-.8.900 0 1.300-1.600.9-2-.4-1.600-1.100z", "#101f5c")}${circle(-2.5, -0.35, 0.42, "#fff")}${circle(-2.6, -0.33, 0.25, "#0b0f22")}${circle(-2.7, -0.45, 0.08, "#fff")}`;
  const clown = `${move("wag", path("M2.700 0C4-1.700 5.200-1.700 5.400-1 5.100-.3 5.100.4 5.400 1 5.200 1.700 4 1.700 2.700 0z", "#ff7a1c") + stroke("M5.350-1Q5 0 5.350 1", "#2a0e08", 0.2), 0.8)}${path("M-1-1.900C.2-3.200 1.500-2.800 2-1.300z", "#ff7a1c")}${path("M-3.600.1C-2.600-2.600 1.400-2.800 3.200-.4V.5C1.400 2.800-2.600 2.400-3.600.1z", `url(#${id}o)`)}${path("M-1.500-1.900Q-.6 0-1.500 1.900L-.6 2.080Q.3 0-.6-2.080z", "#fff")}${path("M1.200-1.750Q1.900 0 1.200 1.850L1.900 1.450Q2.500 0 1.900-1.400z", "#fff")}${stroke("M-1.500-1.900Q-.6 0-1.500 1.900M-.6-2.080Q.3 0-.6 2.080M1.200-1.750Q1.900 0 1.200 1.850M1.900-1.400Q2.500 0 1.900 1.450", "#2a0e08", 0.15)}${move("wag", path("M-.1.4C.9-.1 1.500.6 1.300 1.500.6 1.600 0 1.200-.1.4z", "#ffa04a", 'stroke="#2a0e08" stroke-width=".1"'), 0.7)}${circle(-2.4, -0.35, 0.45, "#fff")}${circle(-2.5, -0.33, 0.27, "#16080a")}${circle(-2.6, -0.45, 0.09, "#fff")}${stroke("M-3.500.35Q-3.100.75-2.700.5", "#7a2c08", 0.14)}`;
  const tiny = `${path("M1.500 0L2.700-.8V.8z", "#36e0c8")}${path("M-1.700 0C-.8-1 .9-1 1.700 0 .9 1-.8 1-1.700 0z", `url(#${id}n)`)}${circle(-1, -0.1, 0.17, "#08202a")}`;

  const wave = (y: number) =>
    `M-14 ${y}${many(8, (i) => `q2.200 ${i % 2 ? 1.1 : -1.1} 4.400 0t4.400 0`)}V36H-14z`;

  const sand = many(30, (i) => {
    const x = roll(4, 28);
    return circle(
      x,
      edge(radius, x) - roll(-0.7, 1),
      roll(0.15, 0.4),
      ["#fff0c4", "#c99a56", "#e8c987", "#a87a44"][i % 4],
    );
  });

  return `<defs>${inside(`${id}in`, radius)}${linear(`${id}a`, [
    ["#8fe9ff", 0.42],
    ["#2f9fe8", 0.5],
    ["#0f4fa8", 0.66],
  ])}${linear(`${id}a2`, [
    ["#c9f7ff", 0.5],
    ["#39b5ee", 0.25],
    ["#1c6fc4", 0.2],
  ])}${linear(`${id}w0`, ["#b6e85a", "#3c9a48", "#125238"])}${linear(`${id}w1`, ["#7fe0a0", "#1f8a6a", "#0d4a48"])}${linear(`${id}s`, ["#ffe9b0", "#d9ae6a", "#9a6f3c"])}${linear(`${id}b`, ["#4aa0ff", "#1c50e0", "#1a34a8"])}${linear(`${id}o`, ["#ffb04a", "#ff7416", "#d84a08"])}${linear(`${id}n`, ["#b8fff2", "#1cb0c8"])}${radial(
    `${id}u`,
    [
      ["#ffffff", 0.15],
      ["#bfeeff", 0.25],
      ["#ffffff", 0.85],
    ],
    0.5,
    0.5,
    0.5,
  )}</defs>
<g clip-path="url(#${id}in)">${move("tide", path(wave(17.2), `url(#${id}a2)`), 7)}${move("tide", path(wave(18.2), `url(#${id}a)`) + stroke(wave(18.2).split("V")[0], "#eafcff", 0.45, 'stroke-opacity=".85"'), 5, 2)}${path("M8 18L3 32H8L11 18zM20 18L18 32H25L23 18z", "#dffaff", 'fill-opacity=".12"')}</g>
${weed(-0.6, 15, 1.5, 0)}${weed(1.6, 11, 1.3, 1)}${weed(3.6, 7, 1.1, 0)}${weed(32.4, 16, 1.5, 1)}${weed(30.4, 10, 1.3, 0)}${weed(28.2, 6.4, 1.1, 1)}
${put(5, edge(radius, 5) + 0.6, -12, 1, branch(0, 0, 0, 2.2, 3, "#e8437a", "#ffc0d6"))}${put(26.6, edge(radius, 26.6) + 0.6, 10, 1, branch(0, 0, 0, 2, 3, "#ff8a3d", "#ffe0b0"))}${put(1, edge(radius, 1.5) + 0.8, -30, 1, branch(0, 0, 0, 1.5, 2, "#9a62f0", "#e2ccff"))}
${path(`M${many(17, (i) => `${i ? "L" : ""}${n(3 + i * 1.625)} ${n(edge(radius, 3 + i * 1.625) - 0.8 - Math.sin(i * 1.3) * 0.35)}`)}${many(17, (i) => `L${n(29 - i * 1.625)} ${n(edge(radius, 29 - i * 1.625) + 1.6)}`)}z`, `url(#${id}s)`, `stroke="url(#${id}s)" stroke-width=".8" stroke-linejoin="round"`)}${sand}
${put(12.4, edge(radius, 12.4) - 0.5, 12, 0.5, path("M0-3L.9-1 3-.9 1.400.6 2 2.700 0 1.500-2 2.700-1.400.6-3-.9-.9-1z", "#ff8f5a", 'stroke="#ff8f5a" stroke-width="1" stroke-linejoin="round"') + many(5, (i) => `<g transform="rotate(${i * 72})">${circle(0, -0.9, 0.22, "#ffe0b8")}${circle(0, -1.9, 0.18, "#ffe0b8")}</g>`))}${put(19.6, edge(radius, 19.6) - 0.4, -8, 0.8, path("M0 .6C-1.900.6-1.900-1.600 0-1.800 1.900-1.600 1.900.6 0 .6z", "#ffd9e6") + stroke("M0 .5V-1.700M-.1.5L-.9-1.300M.1.5L.9-1.300", "#d97a9e", 0.14))}
${put(28, 22.4, 0, 0.92, move("swim", clown, 6, 1))}${put(2, 21.2, 4, [-0.86, 0.86], move("swim", tang, 7, 3))}${put(8.5, 25.6, 0, 0.75, move("swim", tiny, 5, 1))}${put(11.2, 26.8, 0, 0.6, move("swim", tiny, 5, 1.2))}${put(9.2, 27.6, 0, 0.55, move("swim", tiny, 5, 1.4))}
${many(11, (i) => put([4, 4.8, 3.4, 23, 24, 22.4, 29.6, 30.2, 16, 15.4, 17][i], [12, 15, 9.8, 18, 15.6, 21, 13, 9.5, 23.5, 20.5, 26][i], 0, 1, move("bubble", `${circle(0, 0, roll(0.35, 0.8), `url(#${id}u)`, 'stroke="#fff" stroke-opacity=".8" stroke-width=".1"')}${circle(-0.18, -0.2, 0.13, "#fff")}`, roll(3, 6), i)))}`;
};
