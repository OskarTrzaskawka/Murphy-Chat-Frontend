import {
  type Decoration,
  type Point,
  curve,
  edge,
  linear,
  many,
  mix,
  move,
  n,
  oval,
  path,
  put,
  radial,
  stroke,
  taper,
  times,
} from "./kit";

/** Studio headphones over the avatar, an equaliser and notes */
export const draw: Decoration = (id, radius, [main, second]) => {
  const arc = (lift: number, side: number) =>
    times(21, (i): Point => {
      const x = -side + ((32 + side * 2) * i) / 20;
      const t = Math.abs(i - 10) / 10;
      const y = edge(radius, Math.min(31.8, Math.max(0.2, x)), true);
      return [x, Math.min(13, y - lift + t ** 9 * 9)];
    });
  const cup = `${path("M-.4-5.400C2.600-5.800 3.400-3.600 3.400 0S2.600 5.800-.4 5.400z", `url(#${id}p)`)}${stroke("M2.200-4.200C2.900-2.600 2.900 2.600 2.200 4.200", "#5a6076", 0.22)}${path("M-.2-5.800C-3.800-5.600-4.700-3 -4.700 0S-3.800 5.600-.2 5.800C.5 3.800.5-3.800-.2-5.800z", `url(#${id}c)`, 'stroke="#0c0e18" stroke-width=".2"')}${oval(-2.5, 0, 1.75, 3.9, `url(#${id}m)`)}<g class="deco-glow" style="--t:2s">${`<ellipse cx="-2.500" cy="0" rx="1.750" ry="3.900" fill="none" stroke="${main}" stroke-opacity=".35" stroke-width="1.300"/><ellipse cx="-2.500" cy="0" rx="1.750" ry="3.900" fill="none" stroke="${main}" stroke-width=".5"/>`}${path("M-2.200-1.800L-3.500.3H-2.600L-2.900 1.900-1.500-.4H-2.400z", mix(main, "#ffffff", 0.45))}</g>${stroke("M-1-5Q-3.300-4.900-4-2.200", "#fff", 0.28, 'stroke-opacity=".7"')}`;
  const x0 = 4.2;
  const bars = many(24, (i) => {
    const x = x0 + (i * (32 - 2 * x0)) / 23;
    const height =
      1.4 + Math.abs(Math.sin(i * 1.7) * 2.3) + Math.abs(Math.cos(i * 0.6)) * 2;
    const y = edge(radius, x) + 1.3;
    return `<rect class="deco-bar" style="--t:${n(0.7 + ((i * 7) % 5) * 0.13)}s;--d:${n(-i * 0.21)}s" x="${n(x - 0.36)}" y="${n(y - height)}" width=".72" height="${n(height)}" rx=".36" fill="url(#${id}e)"/>`;
  });
  const note = (kind: number, colour: string) =>
    kind
      ? `${oval(-1.2, 1.5, 0.75, 0.55, colour, 'transform="rotate(-20 -1.200 1.500)"')}${oval(1.4, 1, 0.75, 0.55, colour, 'transform="rotate(-20 1.400 1)"')}${path("M-.75 1.400V-1.900L2.100-2.500V.9H1.700V-1.300L-.35-.85V1.400z", colour)}`
      : `${oval(-0.4, 1.4, 0.8, 0.6, colour, 'transform="rotate(-20 -.4 1.400)"')}${path("M.05 1.300V-2.300C.6-1.200 2-1.200 1.500.5 1.300-.5.7-.6.45-.6V1.300z", colour)}`;
  const notes = (
    [
      [-3.4, 2.4, 0, -14, 1.05],
      [35, 1.2, 1, 12, 0.95],
      [33, -3.6, 0, 8, 0.75],
      [-0.6, -3.2, 1, -8, 0.7],
    ] as const
  )
    .map(([x, y, kind, turn, size], i) =>
      put(
        x,
        y,
        turn,
        size,
        move(
          "note",
          note(
            kind,
            i % 2 ? mix(second, "#ffffff", 0.25) : mix(main, "#ffffff", 0.25),
          ),
          4,
          i * 1.2,
        ),
      ),
    )
    .join("");

  const band = arc(2.3, 1);
  return `<defs>${linear(`${id}b`, ["#5b627c", "#2b2f42", "#141724"])}${linear(`${id}c`, ["#4b5169", "#262a3b", "#10121c"], 1, 1)}${linear(`${id}p`, ["#3b3f52", "#1c1e2a"], 1, 0)}${radial(`${id}m`, ["#343a50", "#151824"])}${linear(`${id}e`, [mix(second, "#ffffff", 0.3), second, main])}${linear(`${id}i`, [main, second], 1, 0)}</defs>
${stroke(curve(band).replace(/e-\d+/g, ""), second, 5.4, 'stroke-opacity=".1"')}${path(
    taper(band, (t) => 2.1 + Math.sin(t * Math.PI) * 1.2),
    `url(#${id}b)`,
    'stroke="#0c0e18" stroke-width=".2"',
  )}${stroke(curve(arc(1.45, 0.6).slice(3, 18)), "#11131d", 1)}${stroke(curve(arc(3.1, 1.1).slice(3, 18)), "#a9b2d0", 0.25, 'stroke-opacity=".7"')}${move("glow", stroke(curve(band.slice(6, 15)), `url(#${id}i)`, 0.5), 2)}
${bars}${put(-0.4, 16.4, 0, 1, cup)}${put(32.4, 16.4, 0, [-1, 1], cup)}${notes}`;
};
