import {
  type Decoration,
  circle,
  dice,
  edge,
  linear,
  many,
  move,
  n,
  oval,
  path,
  put,
  radial,
  stroke,
} from "./kit";

/** Grass with wild flowers at the feet of the avatar, and two butterflies */
export const draw: Decoration = (id, radius) => {
  const roll = dice(11);

  const blade = (x: number, length: number, shade: number, low: number) => {
    const y =
      edge(radius, Math.min(31.5, Math.max(0.5, x))) + low + roll(-0.5, 0.5);
    const lean = (x - 16) * 0.16 + roll(-1.5, 1.5);
    const w = roll(0.35, 0.62);
    return path(
      `M${n(x - w)} ${n(y)}Q${n(x - w * 0.4 + lean * 0.2)} ${n(y - length * 0.6)} ${n(x + lean)} ${n(y - length)}Q${n(x + w + lean * 0.35)} ${n(y - length * 0.5)} ${n(x + w)} ${n(y)}Q${n(x)} ${n(y + 1.1)} ${n(x - w)} ${n(y)}z`,
      `url(#${id}g${shade})`,
    );
  };
  const tuft = (count: number, shade: number, low: number, size: number) =>
    many(6, (patch) =>
      move(
        "sway",
        many(Math.round(count / 6), (i) => {
          const x =
            -1.2 + ((patch + (i + roll(0, 0.9)) / (count / 6)) / 6) * 34.4;
          const side = Math.abs(x - 16) / 17;
          return blade(
            x,
            size * (0.7 + side ** 2 * 1.3) * roll(0.7, 1.25),
            shade,
            low,
          );
        }),
        4 + (patch % 3),
        patch * 1.3 + shade,
      ),
    );

  const flower = (
    x: number,
    height: number,
    bend: number,
    head: string,
    size: number,
    late: number,
  ) => {
    const y = edge(radius, Math.min(31, Math.max(1, x))) + 0.8;
    return put(
      x,
      y,
      0,
      1,
      move(
        "sway",
        stroke(
          `M0 0Q${n(bend * 0.1)} ${n(-height * 0.6)} ${n(bend)} ${n(-height)}`,
          `url(#${id}s)`,
          0.4,
        ) +
          path(
            `M${n(bend * 0.12)} ${n(-height * 0.3)}q1.6-.2 2.2-1.6q-1.900-.1-2.200 1.600z`,
            "#5da845",
          ) +
          put(bend, -height, bend * 9, size, head),
        5,
        late,
      ),
    );
  };

  const daisy =
    many(
      13,
      (i) =>
        `<g transform="rotate(${n((i * 360) / 13)})">${path("M0 0C-.62-.8-.6-2.300 0-2.600C.6-2.300.62-.8 0 0z", i % 2 ? "#ffffff" : "#eaf0fb")}</g>`,
    ) +
    circle(0, 0, 0.85, `url(#${id}y)`) +
    many(7, (i) =>
      circle(Math.cos(i * 2.4) * 0.5, Math.sin(i * 2.4) * 0.5, 0.11, "#c97a12"),
    );
  const poppy =
    path(
      "M-2.500-.2C-3-2.400-1.200-3.200 0-2.500 1.200-3.200 3-2.400 2.500-.2 2 1.200-2 1.200-2.500-.2z",
      `url(#${id}r)`,
    ) +
    path(
      "M-2.300-.4C-1.800-1.700-.6-1.700 0-.7 .6-1.700 1.800-1.700 2.300-.4 1.900 1.500-1.900 1.500-2.300-.4z",
      `url(#${id}q)`,
    ) +
    oval(0, -0.15, 0.62, 0.5, "#2c1418") +
    many(8, (i) =>
      circle(
        Math.cos(i * 0.785) * 0.85,
        -0.15 + Math.sin(i * 0.785) * 0.6,
        0.1,
        "#f7d774",
      ),
    );
  const cornflower =
    many(
      9,
      (i) =>
        `<g transform="rotate(${i * 40})">${path("M0 0L-.7-2 -.25-1.800 0-2.350 .25-1.800 .7-2z", i % 2 ? "#5a7dff" : "#86a5ff")}</g>`,
    ) +
    many(
      6,
      (i) =>
        `<g transform="rotate(${i * 60 + 12})">${path("M0 0L-.25-1 0-1.200 .25-1z", "#39209a")}</g>`,
    );
  const buttercup =
    many(
      5,
      (i) =>
        `<g transform="rotate(${i * 72})">${path("M0 0C-1.300-.6-1.200-1.900 0-1.900S1.300-.6 0 0z", `url(#${id}y)`)}</g>`,
    ) + circle(0, 0, 0.42, "#e08f14");
  const lavender = many(11, (i) =>
    oval(
      (i % 2 ? 0.42 : -0.42) * (1 - i / 14),
      -i * 0.42 + 0.6,
      0.5,
      0.42,
      ["#a98bf0", "#8660dc", "#c6b0ff"][i % 3],
    ),
  );

  const butterfly = (a: string, b: string) => {
    const wing =
      path("M0 0C-.5-3-3.800-4.200-4.300-2.400-4.600-.8-2 .3 0 .2z", a) +
      path("M0 .2C-1.800.2-3.400 1-2.900 2.300-2.200 3.500-.3 1.900 0 .4z", b) +
      path(
        "M-.4-.3C-1-2-2.800-3-3.600-2.300-3.600-1.300-1.800-.3-.4-.3z",
        "#fff",
        'fill-opacity=".35"',
      ) +
      circle(-3.5, -2.2, 0.32, "#fff", 'fill-opacity=".9"') +
      stroke(
        "M0 0C-.5-3-3.800-4.200-4.300-2.400-4.600-.8-2 .3 0 .2",
        "#3a1c10",
        0.2,
      );
    return `${move("flap", wing, 0.7)}<g transform="scale(-1 1)">${move("flap", wing, 0.7)}</g>${oval(0, 0.2, 0.28, 1.5, "#2a1710")}${stroke("M-.1-1.200Q-.3-2.200-1-2.500M.1-1.200Q.3-2.200 1-2.500", "#2a1710", 0.14)}`;
  };

  const ladybird = `${oval(0, 0, 1, 0.78, `url(#${id}r)`)}${path("M.55-.65A.8.8 0 0 1 .55.65Q1.500.5 1.500 0T.55-.65z", "#221014")}${stroke("M-1 0H.6", "#221014", 0.14)}${circle(-0.4, -0.35, 0.17, "#221014")}${circle(-0.4, 0.36, 0.17, "#221014")}${circle(0.2, -0.36, 0.14, "#221014")}${circle(0.2, 0.36, 0.14, "#221014")}`;

  return `<defs>${linear(`${id}g0`, ["#3c7a3a", "#143d24"])}${linear(`${id}g1`, ["#7cc152", "#26682f"])}${linear(`${id}g2`, ["#c4e87a", "#4c9a3c", "#2b6b30"])}${linear(`${id}s`, ["#7dbb55", "#2f6d2f"])}${radial(`${id}y`, ["#fff0a0", "#ffc930", "#e69412"], 0.4, 0.35, 0.7)}${radial(`${id}r`, ["#ff8a6b", "#e8382f", "#a3131f"], 0.4, 0.2, 0.9)}${radial(`${id}q`, ["#ff6a50", "#d92a2a", "#8d0f1c"], 0.5, 0.9, 0.9)}${radial(`${id}o`, ["#ffd27a", "#ff8a2e", "#d2480f"], 0.9, 0.5, 0.9)}${radial(`${id}b`, ["#c9f2ff", "#5fb7ff", "#2f5fd0"], 0.9, 0.5, 0.9)}</defs>
${tuft(54, 0, 1.6, 6)}${flower(-0.8, 14, -1.4, lavender, 1, 0)}${flower(1.2, 11, -0.6, lavender, 0.9, 1)}${flower(32.6, 13, 1.2, lavender, 1, 2)}${flower(30.2, 16, 1.6, cornflower, 0.95, 3)}${flower(2.6, 8.2, -1.6, poppy, 1.05, 2)}${flower(0.4, 17.5, -1.2, daisy, 0.8, 4)}
${tuft(60, 1, 1.9, 4.6)}${flower(29.4, 8, 1, daisy, 1.1, 1)}${flower(6.4, 5.2, -0.6, daisy, 1, 3)}${flower(25.6, 5, 0.8, poppy, 1, 0)}${flower(10.6, 3.6, 0.3, cornflower, 0.85, 2)}${flower(32.2, 4.6, 1.2, buttercup, 1, 4)}${flower(-0.4, 4.2, -0.8, buttercup, 1.1, 1)}${flower(21, 3.4, -0.2, buttercup, 0.85, 3)}${flower(15.5, 3, 0.2, daisy, 0.62, 0)}
${tuft(54, 2, 2.3, 3.1)}${put(18.6, edge(radius, 18.6) - 0.4, -12, 0.75, ladybird)}
${put(27.6, 1.4, 18, 0.86, move("flutter", butterfly(`url(#${id}o)`, "#ffb347"), 7))}${put(3.2, 5.6, -24, 0.62, move("flutter", butterfly(`url(#${id}b)`, "#8fd0ff"), 9, 3))}`;
};
