import {
  type Decoration,
  circle,
  dice,
  edge,
  glint,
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

/** Witch hat, a lit pumpkin, bats, a web and candles */
export const draw: Decoration = (id, radius) => {
  const roll = dice(31);
  const top = edge(radius, 13, true);

  const hat = `${oval(0, 0.9, 12.5, 2.9, "#0d0716", 'fill-opacity=".45"')}${path("M-12.800.4C-9-2.600 9-2.800 13 .2 14 1.700 7 3.300.4 3.300S-14 1.900-12.800.4z", `url(#${id}h)`, 'stroke="#12081f" stroke-width=".25"')}${path("M-7.200-.4C-5.400-4-4.600-7.500-2-10.500-.4-12.400 2.600-13 5.800-11.600 8.400-10.400 9.600-8.600 9.800-7.200 7.800-8.600 5.600-9 4.600-8.200 4.800-5.200 6.200-2.600 7.400-.6 4 1.700-3.600 1.800-7.200-.4z", `url(#${id}h)`, 'stroke="#12081f" stroke-width=".25" stroke-linejoin="round"')}${path("M-5.200-1.400C-3.800-4.600-3-7.600-.8-9.800-2-7-2.600-4-3.200-.2z", "#a88be0", 'fill-opacity=".35"')}${stroke("M4.600-8.200C3.400-8.600 1.800-8.200.8-7.400M4.900-6C3.800-5.600 2.600-5.800 1.600-5.200M-12 .6C-6-1 6-1.200 12 .4", "#1d0f33", 0.22)}${path("M-7.500-.2C-7-1.300-6.600-2.200-6.300-3 -3-1.500 3-1.500 6.100-3.200 6.600-2.200 7-1.400 7.500-.6 4 1.900-3.800 2-7.500-.2z", `url(#${id}o)`)}${path("M-2.200-2.700H2.200V1.200H-2.200z", "none", 'stroke="#5c3607" stroke-width="1.200" stroke-linejoin="round"')}${path("M-2.200-2.700H2.200V1.200H-2.200z", "none", `stroke="url(#${id}g)" stroke-width=".85" stroke-linejoin="round"`)}${glint(-2, -2.6, 0.9)}${[
    [-1.2, -6.5, 0.8],
    [2.6, -4.4, 0.6],
    [1.2, -10, 0.55],
  ]
    .map(([x, y, size], i) =>
      move("twinkle", glint(x, y, size, "#ffd86b"), 3, i),
    )
    .join(
      "",
    )}${put(9.8, -7, 8, 1, move("swing", `${stroke("M0 0V1.600", "#c98f2a", 0.2)}${path("M0 1.200L.5 2.300 1.700 2.400.8 3.200 1.100 4.400 0 3.700-1.100 4.400-.8 3.200-1.700 2.400-.5 2.300z", `url(#${id}g)`)}`, 3))}`;

  const pumpkin = `${oval(0, 3.6, 5.4, 0.9, "#0b0510", 'fill-opacity=".4"')}${[
    [-3, 2.3],
    [3, 2.3],
    [-1.6, 2.5],
    [1.6, 2.5],
    [0, 2.3],
  ]
    .map(([x, w]) =>
      oval(x, 0, w, 3.7, `url(#${id}p)`, 'stroke="#a03c08" stroke-width=".18"'),
    )
    .join(
      "",
    )}${path("M-.8-3.200C-.9-4.600-1.600-5-2.300-5.200-1.200-6.200.4-5.600.7-3.300z", "#4d7a34", 'stroke="#26431c" stroke-width=".18"')}${stroke("M.6-3.600C2-5 3-3.600 2.400-3 1.800-2.600 1.700-3.600 2.600-3.800", "#5f9440", 0.28)}${move("glow", `${path("M-3.200-.2L-1.300-1.800-.9-.1zM3.200-.2L1.300-1.800.9-.1zM-.5.8L0-.1.5.8zM-3.400 1.100L-2.400 1.500-1.900 1-1 1.800-.2 1.300.7 1.800 1.500 1 2.300 1.500 3.400 1.100C2.600 3.200 1.400 3.100.9 2.500L.3 3 -.5 2.500-1.100 3C-2.200 2.900-3 2.200-3.400 1.100z", "#fff0a0", 'stroke="#ff9a1c" stroke-width=".3" stroke-linejoin="round"')}`, 1.7)}`;

  const bat = `<g>${move("flap", path("M0-.4C-1-1.400-2.400-2.200-4.600-2-3.800-1.300-3.600-.5-3.700.3-2.800-.2-2.100.1-1.800.8-1.200.3-.5.4 0 .8z", "#3a2160"), 0.5)}<g transform="scale(-1 1)">${move("flap", path("M0-.4C-1-1.400-2.400-2.200-4.600-2-3.800-1.300-3.600-.5-3.700.3-2.800-.2-2.100.1-1.800.8-1.200.3-.5.4 0 .8z", "#3a2160"), 0.5)}</g>${oval(0, 0.1, 0.6, 1, "#2a1548")}${path("M-.6-.6L-.5-1.600-.1-.9H.1L.5-1.600.6-.6z", "#2a1548")}${circle(-0.22, -0.4, 0.13, "#ffd23d")}${circle(0.22, -0.4, 0.13, "#ffd23d")}</g>`;
  const candle = (height: number) =>
    `${path(`M-.8 0V${-height}Q0 ${n(-height - 0.4)} .8 ${-height}V0z`, `url(#${id}w)`)}${path(`M-.8 ${-height}Q0 ${n(-height - 0.4)} .8 ${-height}Q.8 ${n(-height + 1)} .5 ${n(-height + 1.2)}T.1 ${n(-height + 0.5)}Q-.2 ${n(-height + 1.6)} -.5 ${n(-height + 0.6)}T-.8 ${-height}z`, "#fffaf0")}${circle(0, -height - 1.1, 2.1, `url(#${id}l)`)}${put(0, -height - 0.2, 0, 1, move("flicker", path("M0 0C-.7-.5-.5-1.300 0-2.200.5-1.300.7-.5 0 0z", "#ffd23d") + path("M0-.1C-.3-.4-.2-.8 0-1.200.2-.8.3-.4 0-.1z", "#fff"), 0.9, height))}`;

  const [wx, wy] = outline(radius, 0.17, 0);
  const web = `${[200, 225, 250, 275, 300]
    .map((a) => {
      const t = (a * Math.PI) / 180;
      return stroke(
        `M0 0L${n(Math.sin(t) * 8)} ${n(-Math.cos(t) * 8)}`,
        "#e6e0f5",
        0.13,
        'stroke-opacity=".75"',
      );
    })
    .join("")}${[2.2, 4, 5.8, 7.4]
    .map((r) =>
      stroke(
        `M${[200, 225, 250, 275, 300]
          .map((a, i) => {
            const t = (a * Math.PI) / 180;
            const m = ((a - 12.5) * Math.PI) / 180;
            const p = `${n(Math.sin(t) * r)} ${n(-Math.cos(t) * r)}`;
            return i
              ? `Q${n(Math.sin(m) * r * 0.82)} ${n(-Math.cos(m) * r * 0.82)} ${p}`
              : p;
          })
          .join("")}`,
        "#e6e0f5",
        0.12,
        'stroke-opacity=".7"',
      ),
    )
    .join("")}`;
  const mist = many(12, (i) => {
    const [x, y] = outline(radius, 0.33 + i * 0.031, 0.6);
    return move("float", circle(x, y, roll(2.4, 3.8), `url(#${id}m)`), 5, i);
  });

  return `<defs>${linear(`${id}h`, ["#6b46a8", "#3b2168", "#1c0f38"])}${linear(`${id}o`, ["#ffb13d", "#f26a1c", "#b5400c"])}${linear(`${id}g`, ["#fff3b0", "#f2b52c", "#a8640d"], 1, 1)}${radial(`${id}p`, ["#ffc46b", "#f5801c", "#b84208"], 0.4, 0.25, 0.85)}${linear(`${id}w`, ["#fff6e0", "#d9b88a"])}${radial(
    `${id}l`,
    [
      ["#ffd86b", 0.6],
      ["#ff9a1c", 0],
    ],
  )}${radial(`${id}m`, [
    ["#9a62f0", 0.45],
    ["#6b3bd0", 0],
  ])}</defs>
${mist}${put(wx, wy, 0, 0.8, web)}${put(4.8, edge(radius, 4.8) + 0.9, 0, 1, candle(4.4))}${put(2.6, edge(radius, 3.2) + 0.3, 0, 0.8, candle(3))}${put(7.2, edge(radius, 7.2) + 1.3, 0, 0.8, candle(2.4))}
${put(25.4, edge(radius, 25.4) - 1.8, 4, 0.98, pumpkin)}${put(13.6, top + 0.2, -9, 1.02, hat)}
${put(33.6, 9.5, 14, 0.85, move("flutter", bat, 6))}${put(-2.2, 13.2, -12, 0.7, move("flutter", bat, 8, 3))}${put(34.2, 18.4, -8, 0.5, move("flutter", bat, 7, 5))}`;
};
