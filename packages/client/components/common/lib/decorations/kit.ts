/**
 * Drawing tools for the pictures around avatars. The avatar takes the square
 * from 0 to 32 and may have corners of any size, so most pictures follow its
 * outline. They hold nothing that users wrote, so they are safe as HTML.
 */

export type Point = [number, number];
export type Colours = readonly [string, string];

/**
 * Draws one decoration
 * @param id Prefix for names inside the picture, unique on the page
 * @param radius Size of the avatar's corners in percent
 */
export type Decoration = (
  id: string,
  radius: number,
  colours: Colours,
) => string;

const TURN = 180 / Math.PI;

export const n = (value: number) => +value.toFixed(2);

/** Same numbers on every call, so a picture never jumps */
export function dice(seed: number) {
  return (from = 0, to = 1) => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return from + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (to - from);
  };
}

export const times = <T>(count: number, draw: (index: number) => T) =>
  Array.from({ length: count }, (_, i) => draw(i));

export const many = (count: number, draw: (index: number) => string) =>
  times(count, draw).join("");

/** Point on the outline, `u` goes clockwise from 0 to 1 and starts at the top */
export function outline(radius: number, u: number, out = 0): Point {
  const r = Math.min((32 * radius) / 100, 15.99);
  const side = 32 - 2 * r;
  const arc = (Math.PI / 2) * r;
  const total = 4 * (side + arc);
  let at = (((u % 1) + 1) % 1) * total + side / 2;
  let turn = 0;
  while (at >= side + arc) {
    at -= side + arc;
    turn++;
  }
  let x: number, y: number;
  if (at <= side) [x, y] = [r + at, -out];
  else {
    const angle = (at - side) / Math.max(r, 0.01);
    x = 32 - r + Math.sin(angle) * (r + out);
    y = r - Math.cos(angle) * (r + out);
  }
  for (let i = 0; i < turn % 4; i++) [x, y] = [32 - y, x];
  return [x, y];
}

/** Direction away from the avatar in degrees, 0 is up */
export function outward(radius: number, u: number) {
  const [a, b] = [outline(radius, u), outline(radius, u, 2)];
  return Math.atan2(b[1] - a[1], b[0] - a[0]) * TURN + 90;
}

/** Lowest (or highest) point of the avatar's edge at a given x */
export function edge(radius: number, x: number, top = false) {
  const r = Math.min((32 * radius) / 100, 16);
  const past = Math.max(r - x, x - (32 - r), 0);
  const y = r - Math.sqrt(Math.max(r * r - past * past, 0));
  return top ? y : 32 - y;
}

/** Straight lines through points, or a soft curve through them */
export const lines = (points: Point[]) =>
  `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}`;

export function curve(points: Point[]) {
  let d = `M${n(points[0][0])} ${n(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, e] = [
      points[Math.max(0, i - 1)],
      points[i],
      points[i + 1],
      points[Math.min(points.length - 1, i + 2)],
    ];
    d += `C${[
      b[0] + (c[0] - a[0]) / 6,
      b[1] + (c[1] - a[1]) / 6,
      c[0] - (e[0] - b[0]) / 6,
      c[1] - (e[1] - b[1]) / 6,
      ...c,
    ]
      .map(n)
      .join(" ")}`;
  }
  return d;
}

/** Closed shape around a line whose width changes along the way */
export function taper(points: Point[], width: (t: number) => number) {
  const left: Point[] = [];
  const right: Point[] = [];
  points.forEach(([x, y], i) => {
    const [a, b] = [
      points[Math.max(0, i - 1)],
      points[Math.min(points.length - 1, i + 1)],
    ];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const half = width(i / (points.length - 1)) / 2;
    const [nx, ny] = [(a[1] - b[1]) / length, (b[0] - a[0]) / length];
    left.push([x + nx * half, y + ny * half]);
    right.unshift([x - nx * half, y - ny * half]);
  });
  return `${curve(left)}L${curve(right).slice(1)}Z`;
}

export const path = (d: string, fill: string, rest = "") =>
  `<path d="${d}" fill="${fill}" ${rest}/>`;

export const stroke = (d: string, colour: string, width: number, rest = "") =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${n(width)}" stroke-linecap="round" stroke-linejoin="round" ${rest}/>`;

export const circle = (
  x: number,
  y: number,
  r: number,
  fill: string,
  rest = "",
) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${rest}/>`;

export const oval = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  rest = "",
) =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${rest}/>`;

/** Move, turn and scale a part */
export const put = (
  x: number,
  y: number,
  turn: number,
  size: number | [number, number],
  body: string,
) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)}) scale(${[size].flat().map(n).join(" ")})">${body}</g>`;

/** Part that moves, see decorations.css for the moves */
export const move = (
  kind: string,
  body: string,
  seconds = 4,
  late = 0,
  rest = "",
) =>
  `<g class="deco-${kind}" style="--t:${n(seconds)}s;--d:${n(-Math.abs(late))}s;${rest}">${body}</g>`;

export const linear = (
  id: string,
  stops: (string | [string, number])[],
  x2 = 0,
  y2 = 1,
) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stopsOf(stops)}</linearGradient>`;

export const radial = (
  id: string,
  stops: (string | [string, number])[],
  x = 0.5,
  y = 0.5,
  r = 0.5,
) =>
  `<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}">${stopsOf(stops)}</radialGradient>`;

const stopsOf = (stops: (string | [string, number])[]) =>
  stops
    .map((stop, i) => {
      const [colour, opacity] = Array.isArray(stop) ? stop : [stop, 1];
      return `<stop offset="${n(i / (stops.length - 1))}" stop-color="${colour}"${opacity < 1 ? ` stop-opacity="${opacity}"` : ""}/>`;
    })
    .join("");

const roundRect = (radius: number, grow: number) => {
  const size = 32 + grow * 2;
  const r = n(Math.min((32 * radius) / 100, 16) + grow);
  const side = n(size - 2 * r);
  return `M${n(-grow + r)} ${-grow}h${side}a${r} ${r} 0 0 1 ${r} ${r}v${side}a${r} ${r} 0 0 1 ${-r} ${r}h${-side}a${r} ${r} 0 0 1 ${-r} ${-r}v${-side}a${r} ${r} 0 0 1 ${r} ${-r}z`;
};

/** Only what is on the picture, for water, glass and the like */
export const inside = (id: string, radius: number, grow = 0) =>
  `<clipPath id="${id}"><path d="${roundRect(radius, grow)}"/></clipPath>`;

/** Only what is next to the picture, so things can pass behind it */
export const outside = (id: string, radius: number, grow = 0) =>
  `<clipPath id="${id}"><path clip-rule="evenodd" d="M-20-20H52V52H-20z${roundRect(radius, grow)}"/></clipPath>`;

/** Blend two colours like "#ff8800" */
export function mix(a: string, b: string, amount: number) {
  const part = (colour: string, i: number) =>
    parseInt(colour.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2]
    .map((i) =>
      Math.round(part(a, i) * (1 - amount) + part(b, i) * amount)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

export const glint = (x: number, y: number, size: number, fill = "#fffbe6") =>
  path(
    `M${n(x)} ${n(y - size)}Q${n(x)} ${n(y)} ${n(x + size)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y + size)}Q${n(x)} ${n(y)} ${n(x - size)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y - size)}z`,
    fill,
  );
