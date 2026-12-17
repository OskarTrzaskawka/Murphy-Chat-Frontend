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

/** Santa hat, fairy lights around the avatar, holly and presents */
export const draw: Decoration = (id, radius) => {
  const roll = dice(24);
  const fluff = (count: number, at: (i: number) => Point, size: number) =>
    [
      ["#b9c6e0", 1.12, 0.35],
      ["#ffffff", 1, 0],
    ]
      .map(([colour, grow, low]) =>
        many(count, (i) => {
          const [x, y] = at(i);
          return circle(
            x + Math.sin(i * 5) * 0.2,
            y + +low,
            size * (0.85 + ((i * 7) % 4) * 0.1) * +grow,
            String(colour),
          );
        }),
      )
      .join("") +
    many(count * 2, (i) => {
      const [x, y] = at(i / 2);
      return circle(
        x + roll(-0.7, 0.7) * size,
        y + roll(-0.9, 0.4) * size,
        size * roll(0.15, 0.32),
        "#e3ebf8",
      );
    });

  const hat = `${path("M-9.500 1C-8.600-4.500-4.500-10.500 2-11.500 8-12.300 13-8.500 14.600-3 15 -1.300 13.500-.3 12.600-1.600 11.400-4.200 9.600-5.600 7.600-5.800 9-3.400 9.800-1 10 1 4 3.400-4 3.400-9.500 1z", `url(#${id}h)`, 'stroke="#6d0f16" stroke-width=".2"')}${path("M-7.600-.6C-6.400-5-3-9.400 2-10.400-1.600-7.600-3.800-4-4.200-.2z", "#ff8f80", 'fill-opacity=".5"')}${stroke("M7.600-5.800C6-6.600 4.200-6.400 3-5.600M8.600-4C7.200-4 5.800-3.600 5-2.800", "#7a0d18", 0.28, 'stroke-opacity=".7"')}${fluff(13, (i) => [-9.6 + i * 1.64, 1.4 + Math.sin((i / 12) * Math.PI) * 0.9], 1.5)}${put(14, -1.6, 0, 1, move("swing", fluff(7, (i) => [Math.cos(i * 1.05) * 0.95, 1 + Math.sin(i * 1.05) * 0.95], 1.15) + circle(0, 1, 1.5, "#fff"), 3))}`;

  const wire = times(61, (i): Point => {
    const u = 0.15 + (i / 60) * 0.7;
    return outline(
      radius,
      u,
      0.75 + Math.abs(Math.sin((i / 60) * Math.PI * 7)) * -1.1 + 0.6,
    );
  });
  const bulbs = many(15, (i) => {
    const u = 0.16 + (i / 14) * 0.68;
    const [x, y] = outline(radius, u, 0.7);
    const colour = ["#ff3d4a", "#ffc933", "#37d67a", "#3fa9ff", "#ff7ad1"][
      i % 5
    ];
    return put(
      x,
      y,
      roll(-25, 25),
      0.92,
      `<g class="deco-lamp" style="--t:2.4s;--d:${n(-(i % 5) * 0.48)}s"><circle cy="1.500" r="2.900" fill="${colour}" fill-opacity=".16"/><circle cy="1.500" r="1.900" fill="${colour}" fill-opacity=".28"/></g>${path("M-.45-.5h.9V.5h-.9z", "#1f5a38")}${path("M-.5.4C-1.200 1.200-.9 2.700 0 3.300.9 2.700 1.200 1.200.5.4z", colour)}${path("M-.45.8C-.8 1.300-.6 2.200-.3 2.500-.2 1.900-.2 1.300-.1.7z", "#fff", 'fill-opacity=".8"')}`,
    );
  });

  const holly = (turn: number) =>
    `<g transform="rotate(${turn})">${path("M0 0C.5-1.200 1.300-1.100 1.300-1.900 1.900-1.700 2.400-2.200 2.600-2.800 3.200-2.300 3.900-2.600 4.300-3.100 4.500-2.300 5.200-2.100 5.900-2 5.300-1.500 5.200-.8 5.400-.2 4.600-.4 3.900 0 3.700.6 3-.1 2.200.2 1.900.8 1.300.2.6.6 0 0z", `url(#${id}l)`, 'stroke="#0e3a22" stroke-width=".16"')}${stroke("M.3-.2Q3-1.300 5.600-1.900", "#b8f0b0", 0.16, 'stroke-opacity=".7"')}</g>`;
  const berries = `${circle(-0.6, 0.3, 0.95, `url(#${id}b)`)}${circle(0.8, 0.5, 0.95, `url(#${id}b)`)}${circle(0.1, -0.7, 0.95, `url(#${id}b)`)}${circle(-0.9, 0, 0.22, "#fff")}${circle(0.5, 0.2, 0.22, "#fff")}${circle(-0.2, -1, 0.22, "#fff")}`;
  const gift = (w: number, h: number, fill: string, bow: string) =>
    `${path(`M${-w / 2} 0V${-h}H${w / 2}V0z`, `url(#${id}${fill})`, 'stroke="#12081f" stroke-opacity=".35" stroke-width=".18"')}${path(`M${-w / 2 - 0.3} ${n(-h + 1.1)}V${-h}H${w / 2 + 0.3}V${n(-h + 1.1)}z`, `url(#${id}${fill})`, 'stroke="#12081f" stroke-opacity=".35" stroke-width=".18"')}${path(`M-.5 0V${-h}H.5V0z`, bow)}${path(`M0 ${-h}C-1.800 ${n(-h - 2.4)}-3 ${n(-h - 0.8)} 0 ${-h}C1.800 ${n(-h - 2.4)} 3 ${n(-h - 0.8)} 0 ${-h}z`, bow, 'stroke="#12081f" stroke-opacity=".4" stroke-width=".16"')}`;
  const cane = `${stroke("M0 0V-5.500C0-8.300 3.600-8.300 3.600-5.600", "#b9c6e0", 1.35)}${stroke("M0 0V-5.500C0-8.300 3.600-8.300 3.600-5.600", "#fff", 1.1)}${stroke("M0 0V-5.500C0-8.300 3.600-8.300 3.600-5.600", "#e0283a", 1.1, 'stroke-dasharray="1 1.200"').replace('stroke-linecap="round"', "")}`;
  const floor = (x: number) => edge(radius, x) + 1.6;

  return `<defs>${linear(`${id}h`, ["#ff5a52", "#d81f2e", "#8d0f1c"], 0.7, 1)}${linear(`${id}l`, ["#5fbf6a", "#1e7a42", "#0f4a2c"])}${radial(`${id}b`, ["#ff9a8a", "#e0202e", "#8a0d18"], 0.35, 0.3, 0.8)}${linear(`${id}g0`, ["#4fd08a", "#1c8a56"])}${linear(`${id}g1`, ["#6fb4ff", "#2a5fd0"])}${linear(`${id}g2`, ["#ff6b7a", "#c01c38"])}</defs>
${stroke(curve(wire), "#123f28", 0.5)}${stroke(curve(wire), "#2f8a56", 0.2)}${bulbs}
${put(5.4, floor(5.4) - 0.6, -10, 0.82, cane)}${put(8.2, floor(8.2), -3, 0.95, gift(4.4, 3.4, "g0", "#ffdf6b"))}${put(26.4, floor(26.4) - 0.8, 4, 1, gift(4.8, 4.4, "g2", "#fff3d0"))}${put(22.4, floor(22.4), -2, 0.9, gift(3.6, 2.7, "g1", "#ffffff"))}
${put(15.4, floor(16) - 1.3, 4, 0.74, holly(0) + `<g transform="scale(-1 1)">${holly(0)}</g>` + berries)}
${put(14.4, edge(radius, 14, true) - 1, -6, 0.98, hat)}${many(12, (i) => put(roll(-3, 35), roll(-4, 30), 0, 1, move("snow", circle(0, 0, roll(0.25, 0.5), "#fff"), roll(5, 9), i, `--x:${n(roll(-2, 2))}px;`)))}${oval(8.2, floor(8.2) + 0.1, 3.4, 0.5, "#fff")}${oval(24.4, floor(24.4) + 0.1, 5, 0.6, "#fff")}`;
};
