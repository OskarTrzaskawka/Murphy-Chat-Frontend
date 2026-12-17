import {
  type Decoration,
  type Point,
  circle,
  edge,
  linear,
  many,
  mix,
  move,
  n,
  path,
  put,
  radial,
  stroke,
  taper,
  times,
} from "./kit";

/** Furry ears, paws on the lower edge and a tail, with a bow and a bell */
export const draw: Decoration = (id, radius, [main, second]) => {
  const fur = (points: Point[], colour: string) =>
    points
      .map(([x, y], i) =>
        stroke(
          `M${n(x)} ${n(y)}l${n(Math.sin(i * 2) * 0.5)} ${n(-0.9 - (i % 3) * 0.2)}`,
          colour,
          0.2,
          'stroke-opacity=".7"',
        ),
      )
      .join("");
  const ear = `${path("M-5.800 5C-7-1-6.800-6.500-4.800-10.600-.6-8.200 3.800-4 6.200 1.800 2.200 1.400-2.200 2.600-5.800 5z", `url(#${id}f)`, 'stroke="#1a0d12" stroke-width=".25" stroke-linejoin="round"')}${path("M-4 1.800C-4.700-2-4.500-5.200-3.700-7.600-1.200-5.800 1.600-3 3 .2.6.2-1.900.6-4 1.800z", `url(#${id}e)`)}${many(9, (i) => path(`M${n(-4.2 + i * 0.75)} ${n(2 - i * 0.22)}Q${n(-3.8 + i * 0.6)} ${n(-1.5 - Math.sin(i) * 0.5)} ${n(-3 + i * 0.3)} ${n(-3 + (i % 3) * 0.9)}Q${n(-3 + i * 0.65)} ${n(-0.5)} ${n(-3.5 + i * 0.75)} ${n(1.8 - i * 0.22)}z`, i % 2 ? "#fff" : "#ffe6ee", 'fill-opacity=".85"'))}${fur(
    times(10, (i): Point => [-6 + i * 0.12, 3 - i * 1.15]),
    "#a58a98",
  )}${stroke("M-4.600-9.800C-1.400-7.600 2.600-4 5-.4", "#b79dab", 0.22, 'stroke-opacity=".7"')}`;
  const bow = `${path("M0 0C-2.200-3.400-6-3.600-5.800-.4-5.800 3.200-2.400 3-.2.4zM0 0C2.200-3.400 6-3.600 5.800-.4 5.800 3.200 2.400 3 .2.4z", `url(#${id}b)`, 'stroke="#4a0f2a" stroke-width=".2"')}${stroke("M-4.800-1C-3.400-1.400-1.800-.8-.8-.1M4.800-1C3.400-1.400 1.800-.8.8-.1M-4.400 1.200Q-2.600 1-1 .3M4.400 1.200Q2.600 1 1 .3", mix(second, "#000000", 0.35), 0.2, 'stroke-opacity=".6"')}${path("M-4.600-2.200C-3.600-2.700-2.400-2.200-1.600-1.500", "none", 'stroke="#fff" stroke-opacity=".6" stroke-width=".4" stroke-linecap="round"')}<rect x="-1.250" y="-1.300" width="2.500" height="2.700" rx="1" fill="url(#${id}b)" stroke="#4a0f2a" stroke-width=".2"/>${circle(0, 2.4, 1.25, `url(#${id}g)`, 'stroke="#6b3d08" stroke-width=".18"')}${stroke("M-1.100 2.300H1.100M0 2.700V3.400", "#6b3d08", 0.2)}${circle(-0.4, 1.9, 0.26, "#fff")}`;
  const paw = `${path("M-3 2.200C-3.600-.6-3-3.200 0-3.200S3.600-.6 3 2.200C2.600 4.300-2.600 4.300-3 2.200z", `url(#${id}f)`, 'stroke="#1a0d12" stroke-width=".22"')}${path("M-3.500.4C-3.800-2.600-1.800-3.600 0-3.600S3.800-2.600 3.500.4C3 2.600-3 2.600-3.500.4z", `url(#${id}w)`)}${stroke("M-1.200-.4V1.600M1.200-.4V1.600", "#b79dab", 0.26)}${path("M-2.600.9l.35 1 .45-.9zM-.3 1.200l.3 1 .4-1zM1.900 1l.4.9.4-1z", "#fff", 'stroke="#b79dab" stroke-width=".1"')}`;
  const tail = times(26, (i): Point => {
    const t = i / 25;
    return [
      28.5 + Math.sin(t * 3.1) * 7.4 - t * 0.4,
      31.5 - t * 18 + Math.sin(t * 6) * 0.8,
    ];
  });
  return `<defs>${linear(`${id}f`, ["#7d6675", "#4a3843", "#2a1d25"])}${linear(`${id}e`, ["#ffd3de", "#ff9ab6", "#e8658c"])}${linear(`${id}w`, ["#ffffff", "#e8dbe2"])}${linear(`${id}b`, [mix(main, "#ffffff", 0.25), main, second])}${radial(`${id}g`, ["#fff6c0", "#f7c53d", "#a8640d"], 0.35, 0.3, 0.8)}</defs>
${move(
  "tail",
  `${path(
    taper(
      tail,
      (t) =>
        3.4 -
        Math.abs(t - 0.6) * 1.2 -
        (t > 0.85 ? (t - 0.85) * 12 : 0) -
        (t < 0.1 ? (0.1 - t) * 26 : 0),
    ),
    `url(#${id}f)`,
    'stroke="#1a0d12" stroke-width=".22"',
  )}${path(
    taper(tail.slice(19), (t) => 2.7 - t ** 2 * 2),
    `url(#${id}w)`,
  )}${[5, 8, 11, 14].map((i) => stroke(`M${n(tail[i][0] - 1.3)} ${n(tail[i][1])}Q${n(tail[i][0])} ${n(tail[i][1] - 0.6)} ${n(tail[i][0] + 1.3)} ${n(tail[i][1])}`, "#1f141a", 0.6, 'stroke-opacity=".5"')).join("")}`,
  4,
)}
${put(6.2, edge(radius, 6, true) + 1.4, -10, 1, move("ear", ear, 4.5))}${put(25.8, edge(radius, 26, true) + 1.4, 10, [-1, 1], move("ear", ear, 4.5, 1.7))}${put(26.8, edge(radius, 27, true) + 1.6, 22, 0.8, bow)}
${put(9.6, edge(radius, 9.6) - 0.9, 4, 0.92, paw)}${put(21.6, edge(radius, 21.6) - 0.9, -4, 0.92, paw)}`;
};
