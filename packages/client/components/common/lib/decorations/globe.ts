import {
  type Decoration,
  circle,
  dice,
  edge,
  inside,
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

/** The avatar stands in a snow globe with a small village */
export const draw: Decoration = (id, radius) => {
  const roll = dice(21);

  const fir = (x: number, y: number, size: number) =>
    put(
      x,
      y,
      0,
      size,
      `${path("M-.35 0h.7v-1.200h-.7z", "#4b2d1c")}${[
        [0, 2.9, 2.6],
        [-1.6, 2.35, 2.3],
        [-3, 1.7, 2.1],
      ]
        .map(
          ([low, w, h]) =>
            path(
              `M0 ${n(low - 0.9 - h)}Q${n(w * 0.35)} ${n(low - 1.9)} ${w} ${n(low - 0.9)}Q0 ${n(low - 0.2)} ${-w} ${n(low - 0.9)}Q${n(-w * 0.35)} ${n(low - 1.9)} 0 ${n(low - 0.9 - h)}z`,
              `url(#${id}t)`,
            ) +
            path(
              `M0 ${n(low - 0.9 - h)}Q${n(w * 0.3)} ${n(low - 2)} ${n(w * 0.75)} ${n(low - 1.25)}Q${n(w * 0.4)} ${n(low - 1.6)} ${n(w * 0.2)} ${n(low - 1.4)}Q0 ${n(low - 2)} ${n(-w * 0.3)} ${n(low - 1.5)}Q${n(-w * 0.35)} ${n(low - 1.8)} ${n(-w * 0.6)} ${n(low - 1.4)}Q${n(-w * 0.25)} ${n(low - 2)} 0 ${n(low - 0.9 - h)}z`,
              "#f4faff",
            ),
        )
        .join("")}`,
    );

  const house = `${path("M-2.600 0V-2.900H2.600V0z", `url(#${id}h)`)}${path("M1.200-4.300V-5.900H2V-3.600z", "#8a4a35")}${path("M.95-5.800H2.250V-6.300Q1.600-6.600.95-6.300z", "#fff")}${path("M-3.400-2.500L0-5.400 3.400-2.500Q3-2 2.700-2.400 0-4.500-2.700-2.400-3-2-3.400-2.500z", "#f7fbff")}${path("M-2.500-2.600L0-4.500 2.500-2.600z", "#b5593c")}${move("glow", `${path("M-1.900-.9V-2.100H-.7V-.9z", "#ffe28a")}${path("M.8 0V-1.700Q1.300-2.200 1.800-1.700V0z", "#5c2e1c")}${path("M-.35-2.900h.7v.7h-.7z", "#ffe28a")}`, 5)}${stroke("M-1.300-.9V-2.100M-1.900-1.500H-.7", "#7c4326", 0.14)}`;

  const smoke = many(3, (i) =>
    move(
      "rise",
      circle(0, 0, 0.45 + i * 0.12, "#eaf2ff", 'fill-opacity=".5"'),
      5,
      i * 1.7,
    ),
  );
  const ground = `M-2 34V${n(edge(radius, 4) - 1.5)}Q4 24.800 9 27.200T19 27.800 26 25.800 34 27V34z`;

  const snow = many(26, (i) =>
    put(
      roll(1, 31),
      roll(2, 27),
      0,
      1,
      move(
        "snow",
        circle(
          0,
          0,
          roll(0.18, 0.5),
          "#fff",
          `fill-opacity="${n(roll(0.65, 1))}"`,
        ),
        roll(5, 10),
        i * 0.8,
        `--x:${n(roll(-2, 2))}px;`,
      ),
    ),
  );

  return `<defs>${inside(`${id}in`, radius)}${linear(`${id}t`, ["#4f9d74", "#1c5a48", "#0e3a35"])}${linear(`${id}h`, ["#e8946a", "#a8523c"])}${linear(`${id}s`, ["#ffffff", "#d6e6ff", "#9dbbe8"])}${linear(`${id}w`, ["#4a2416", "#b06a3a", "#7c4022", "#3d1c10"], 1, 0)}${linear(`${id}g`, ["#7a4c0c", "#ffe9a0", "#d99a22", "#fff0b8", "#7a4c0c"], 1, 0)}${radial(
    `${id}d`,
    [
      ["#bfe4ff", 0],
      ["#bfe4ff", 0.05],
      ["#d8f0ff", 0.5],
    ],
    0.5,
    0.5,
    0.72,
  )}${linear(
    `${id}r`,
    [
      ["#ffffff", 0.95],
      ["#bfe4ff", 0.35],
      ["#ffffff", 0.75],
    ],
    1,
    1,
  )}</defs>
<g clip-path="url(#${id}in)"><rect width="32" height="32" fill="url(#${id}d)"/>${fir(3.2, 27.6, 1.15)}${fir(7.4, 28.2, 0.8)}${fir(29, 27.2, 1.25)}${put(23, 27.6, 0, 1, house + put(1.6, -6.6, 0, 1, smoke))}${path(ground, `url(#${id}s)`)}${fir(26.9, 29.8, 0.62)}${fir(11.6, 30.2, 0.6)}${snow}</g>
${inside(`${id}i2`, radius, 0.9).replace("<clipPath", "<g").replace("</clipPath", "</g").replace(`id="${id}i2"`, `fill="none" stroke="url(#${id}r)" stroke-width="1.100"`)}
${path("M3.200 12.500C3.400 7.500 6.500 4 11 3.200 7.800 5.200 5.600 8 5 12.600 4.700 14 3.200 14 3.200 12.500z", "#fff", 'fill-opacity=".72"')}${circle(4.4, 16.6, 0.75, "#fff", 'fill-opacity=".65"')}${stroke("M28.800 18Q28 23.500 24.500 26.500", "#fff", 0.6, 'stroke-opacity=".45"')}
${path("M5.200 31.500Q16 34.200 26.800 31.500L28 33.600Q16 36.600 4 33.600z", `url(#${id}g)`)}${path("M3.600 33.500Q16 36.700 28.400 33.500L30 38.500Q16 41.700 2 38.500z", `url(#${id}w)`)}${path("M1.700 38.300Q16 41.600 30.300 38.300L30.600 39.600Q16 43 1.400 39.600z", `url(#${id}g)`)}${path("M11 36.200Q16 36.900 21 36.200L21.300 39Q16 39.800 10.700 39z", `url(#${id}g)`, 'stroke="#6b3d08" stroke-width=".18"')}${put(
    16,
    37.9,
    0,
    0.42,
    many(
      6,
      (i) =>
        `<g transform="rotate(${i * 60})">${stroke("M0 0V-2.600M0-1.500L-.8-2.200M0-1.500L.8-2.200", "#6b3d08", 0.45)}</g>`,
    ),
  )}${stroke("M5 35.200Q16 37.600 27 35.200", "#ffd9a8", 0.22, 'stroke-opacity=".5"')}
${oval(6.4, 32.2, 2.6, 0.9, "#fff")}${oval(9.6, 32.7, 1.8, 0.65, "#e6f0ff")}${oval(25.8, 32.3, 2.2, 0.8, "#fff")}`;
};
