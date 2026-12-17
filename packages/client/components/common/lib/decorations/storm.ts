import {
  type Decoration,
  circle,
  dice,
  inside,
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
} from "./kit";

/** Thunderclouds over the avatar, lightning on the sides and rain */
export const draw: Decoration = (id, radius) => {
  const roll = dice(8);
  const cloud = (size: number, seed: number, shade: string) => {
    const puffs = [
      [-6.2, 0.4, 2.5],
      [-3.8, -1.7, 3.1],
      [-0.4, -3, 3.6],
      [3.2, -1.9, 3.2],
      [6.2, 0.3, 2.5],
      [1.6, 0.4, 3],
      [-2.2, 0.5, 2.9],
    ];
    return `<g transform="scale(${size})">${puffs
      .map(([x, y, r], i) =>
        circle(x + Math.sin(seed + i) * 0.4, y, r, `url(#${id}${shade})`),
      )
      .join("")}${oval(0, 1.7, 7.6, 1.5, `url(#${id}${shade}u)`)}${puffs
      .slice(0, 5)
      .map(([x, y, r]) =>
        stroke(
          `M${n(x - r * 0.65)} ${n(y - r * 0.35)}A${n(r * 0.75)} ${n(r * 0.75)} 0 0 1 ${n(x + r * 0.25)} ${n(y - r * 0.7)}`,
          "#fff",
          0.35,
          'stroke-opacity=".28"',
        ),
      )
      .join("")}</g>`;
  };
  const bolt = (late: number) =>
    move(
      "flash",
      `${path("M1.400-.5L-2.600 6.500H-.3L-2 12.800 3.800 4.800H1.200L4 .2z", "#8fd0ff", 'fill-opacity=".35" stroke="#8fd0ff" stroke-opacity=".3" stroke-width="1.800" stroke-linejoin="round"')}${path("M1.400-.5L-2.600 6.500H-.3L-2 12.800 3.800 4.800H1.200L4 .2z", `url(#${id}y)`)}${path("M1.700.4L-1.200 5.700H.6L-.5 10 2.500 5.500H.4L2.800.6z", "#fffdf0")}`,
      3.6,
      late,
    );
  const spark = (u: number, size: number, late: number) => {
    const [x, y] = outline(radius, u, 1);
    return put(
      x,
      y,
      late * 70,
      size,
      move(
        "flash",
        stroke(
          "M-3 0L-1.400-.9-.3.6 1.200-.6 3 .3M-.3.6L.4 2.200M1.200-.6L1.600-2",
          "#bfe6ff",
          0.34,
        ),
        2.6,
        late,
      ),
    );
  };
  const rain = many(34, (i) =>
    put(
      roll(0, 32),
      roll(6, 30),
      12,
      1,
      move(
        "rain",
        stroke(
          `M0 0V${n(roll(1.2, 2.6))}`,
          "#cfeaff",
          roll(0.14, 0.26),
          `stroke-opacity="${n(roll(0.45, 0.9))}"`,
        ),
        roll(0.6, 1.1),
        i * 0.13,
      ),
    ),
  );
  const splash = many(7, (i) => {
    const [x, y] = outline(radius, 0.39 + i * 0.036, 0.1);
    return put(
      x,
      y,
      0,
      [0.7, 0.9, 0.55][i % 3],
      move(
        "twinkle",
        stroke(
          "M-1 0Q-1.200-.8-1.600-1.100M0-.2V-1.500M1 0Q1.200-.8 1.600-1.100",
          "#dff2ff",
          0.22,
        ),
        1,
        i * 0.37,
      ),
    );
  });

  return `<defs>${inside(`${id}in`, radius, 0.5)}${radial(`${id}a`, ["#c3cbe0", "#7f8bab", "#4b5676"], 0.4, 0.2, 0.85)}${radial(`${id}c`, ["#8b96b6", "#515d80", "#2b3350"], 0.4, 0.2, 0.85)}${linear(
    `${id}au`,
    [
      ["#4b5676", 0],
      ["#333c58", 0.9],
    ],
  )}${linear(`${id}cu`, [
    ["#2b3350", 0],
    ["#191e33", 0.95],
  ])}${linear(`${id}y`, ["#fff6b0", "#ffd23d", "#ff9a1c"])}${linear(`${id}d`, [
    ["#1d2440", 0.65],
    ["#1d2440", 0],
  ])}</defs>
<g clip-path="url(#${id}in)"><path d="M-1-1H33V15H-1z" fill="url(#${id}d)"/>${rain}</g>${splash}
${put(16, -2.6, 0, 1, move("float", cloud(1.32, 2, "c"), 6))}${put(3, 4.6, 8, 0.92, bolt(0.2))}${put(27.6, 5.2, -14, 1.02, bolt(1.7))}${put(13.4, 2.6, 4, 0.44, bolt(2.7))}
${put(6.2, 0.6, -6, 1, move("float", cloud(0.86, 5, "a"), 5, 2))}${put(26, 0.9, 5, 1, move("float", cloud(0.82, 9, "a"), 7, 3))}${put(16.6, 1.2, 0, 1, move("float", cloud(0.66, 12, "c"), 5.5, 1))}
${spark(0.31, 0.8, 1)}${spark(0.69, 0.75, 2.1)}${spark(0.45, 0.6, 0.4)}`;
};
