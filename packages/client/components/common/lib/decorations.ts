/**
 * Pictures around avatars, part of Murphy Premium. The avatar takes the square
 * from 0 to 32 and may have corners of any size, so most of them follow its
 * outline. They hold nothing that users wrote, so they are safe as HTML.
 */

type Point = [number, number];

/** Point on the outline, `u` goes clockwise from 0 to 1 and starts at the top */
function outline(radius: number, u: number, out = 0): Point {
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

const n = (value: number) => value.toFixed(2);
const at = ([x, y]: Point) => `${n(x)} ${n(y)}`;
const ring = (
  radius: number,
  stroke: string,
  width: number,
  out = 0.4,
  rest = "",
) =>
  `<rect x="${-out}" y="${-out}" width="${32 + out * 2}" height="${32 + out * 2}" rx="${n(((32 + out * 2) * radius) / 100)}" fill="none" stroke="${stroke}" stroke-width="${width}" ${rest}/>`;

const gradient = (id: string, stops: string[], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((colour, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${colour}"/>`).join("")}</linearGradient>`;

/** Direction away from the avatar, in degrees */
function outward(radius: number, u: number) {
  const [a, b] = [outline(radius, u), outline(radius, u, 2)];
  return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI + 90;
}

const place = (
  radius: number,
  u: number,
  out: number,
  size: number,
  turn = 0,
) =>
  `transform="translate(${at(outline(radius, u, out))}) rotate(${n(outward(radius, u) + turn)}) scale(${size})"`;

function blossom(id: string, radius: number) {
  const flower = (u: number, size: number, kind: number, out = 0.6) =>
    `<g ${place(radius, u, out, size, kind * 23)}>${[0, 72, 144, 216, 288].map((turn) => `<path d="M0 0C-1.9-1-1.7-3.5 0-3.2 1.7-3.5 1.9-1 0 0z" transform="rotate(${turn})" fill="url(#${id}${kind % 3})" stroke="#8e2f55" stroke-width=".14"/>`).join("")}<circle r=".85" fill="#ffd34d" stroke="#b8741a" stroke-width=".18"/><circle cx="-.2" cy="-.25" r=".28" fill="#fff6cf"/></g>`;
  const leaf = (u: number, turn: number, size: number) =>
    `<g ${place(radius, u, 0.2, size, turn)}><path d="M0 0C-1.8-1.3-1.5-3.7 0-5 1.5-3.7 1.8-1.3 0 0z" fill="url(#${id}l)" stroke="#1d4a2c" stroke-width=".18"/><path d="M0-.4V-4.2" stroke="#cdf5c2" stroke-opacity=".6" stroke-width=".2"/></g>`;
  const stem = Array.from({ length: 49 }, (_, i) =>
    at(outline(radius, 0.18 + (i / 48) * 0.64, 0.5 + Math.sin(i * 0.9) * 0.45)),
  ).join("L");

  return `<defs>${gradient(`${id}0`, ["#ffe3ee", "#ff86b0"])}${gradient(`${id}1`, ["#ffffff", "#ffc3d8"])}${gradient(`${id}2`, ["#ffb3c9", "#e8467f"])}${gradient(`${id}l`, ["#a6e39a", "#2f8a4e"])}</defs><path d="M${stem}" fill="none" stroke="#20492c" stroke-width="1.3" stroke-linecap="round"/><path d="M${stem}" fill="none" stroke="#4f9a5e" stroke-width=".6" stroke-linecap="round"/>${[
    0.19, 0.25, 0.3, 0.37, 0.44, 0.5, 0.56, 0.63, 0.7, 0.76, 0.81,
  ]
    .map((u, i) => leaf(u, i % 2 ? 62 : -58, 0.62 + (i % 3) * 0.1))
    .join("")}<g class="decoration-sway">${[
    [0.22, 0.72, 1],
    [0.29, 0.95, 0],
    [0.345, 1.25, 2],
    [0.4, 0.82, 1],
    [0.46, 0.66, 0],
    [0.535, 0.7, 2],
    [0.6, 0.9, 1],
    [0.655, 1.32, 0],
    [0.715, 0.92, 2],
    [0.78, 0.72, 1],
  ]
    .map(([u, size, kind]) => flower(u, size, kind))
    .join("")}</g>`;
}

function wings(id: string, radius: number, colours: Colours) {
  const feather = (
    length: number,
    width: number,
    turn: number,
    shade: number,
  ) =>
    `<path transform="rotate(${turn})" d="M0 0C${-length * 0.35} ${-width} ${-length * 0.85} ${-width * 0.9} ${-length} ${-width * 0.1}C${-length * 0.8} ${width * 0.55} ${-length * 0.35} ${width * 0.7} 0 ${width * 0.4}z" fill="url(#${id}${shade})" stroke="#5d6a86" stroke-width=".16"/>`;
  const wing = `${[
    [12.5, 2.3, 52, 0],
    [12.2, 2.3, 38, 0],
    [11, 2.2, 23, 0],
    [9.4, 2, 7, 0],
    [7.6, 1.8, -10, 0],
    [8.4, 1.9, 46, 1],
    [7.6, 1.9, 29, 1],
    [6.4, 1.7, 11, 1],
    [4.8, 1.5, 34, 2],
  ]
    .map(([a, b, c, d]) => feather(a, b, c, d))
    .join(
      "",
    )}<circle r="1.5" fill="url(#${id}2)" stroke="#5d6a86" stroke-width=".16"/>`;

  return `<defs>${gradient(`${id}0`, [colours[1], "#dfe7f7", "#ffffff"], 1, 0)}${gradient(`${id}1`, ["#b9c8e6", "#ffffff"], 1, 0)}${gradient(`${id}2`, ["#ffffff", "#d7e0f2"])}</defs>${ring(radius, "#ffffff", 0.7)}<g transform="translate(1.2 18) scale(1.3)"><g class="decoration-wing">${wing}</g></g><g transform="translate(30.8 18) scale(-1.3 1.3)"><g class="decoration-wing">${wing}</g></g>`;
}

function crown(id: string, radius: number, colours: Colours) {
  const gem = (x: number, y: number, size: number, colour: string) =>
    `<path transform="translate(${x} ${y}) scale(${size})" d="M0-1.2L1 0 0 1.2-1 0z" fill="${colour}" stroke="#5c2f05" stroke-width=".2"/><path transform="translate(${x} ${y}) scale(${size})" d="M0-.8L-.55 0 0 .1z" fill="#fff" fill-opacity=".75"/>`;
  return `<defs>${gradient(`${id}0`, ["#fff3b0", "#f2b52c", "#a8640d"])}${gradient(`${id}1`, ["#b5701a", "#ffe27a", "#b5701a"], 1, 0)}${gradient(`${id}2`, ["#d9443a", "#7a1d15"])}</defs>${ring(radius, `url(#${id}0)`, 1.5)}${ring(radius, "#fff6cf", 0.25, 0.75)}<g transform="translate(16 1.3)"><path d="M-8 .2C-7-3.5 7-3.5 8 .2z" fill="url(#${id}2)"/><path d="M-9.2 1L-10.6-6.2-5.8-2.6-4.6-7.8-1.6-3.2 0-9.6 1.6-3.2 4.6-7.8 5.8-2.6 10.6-6.2 9.2 1C4-.5-4-.5-9.2 1z" fill="url(#${id}0)" stroke="#6b3d08" stroke-width=".3" stroke-linejoin="round"/><path d="M0-8.2V-1.2M-4.5-6.2L-3.7-1.3M4.5-6.2L3.7-1.3" stroke="#fff6cf" stroke-opacity=".7" stroke-width=".25"/><path d="M-9.3.6C-4-1.1 4-1.1 9.3.6L9 3C4 1.3-4 1.3-9 3z" fill="url(#${id}1)" stroke="#6b3d08" stroke-width=".3" stroke-linejoin="round"/>${gem(0, 0.75, 1, colours[0])}${gem(-4.6, 1.05, 0.75, colours[1])}${gem(4.6, 1.05, 0.75, colours[1])}${[
    [-10.6, -6.4],
    [-4.6, -8],
    [0, -9.9],
    [4.6, -8],
    [10.6, -6.4],
  ]
    .map(
      ([x, y]) =>
        `<circle cx="${x}" cy="${y}" r=".95" fill="url(#${id}0)" stroke="#6b3d08" stroke-width=".22"/><circle cx="${x - 0.25}" cy="${y - 0.3}" r=".28" fill="#fff"/>`,
    )
    .join("")}</g>${spark(6, -4, 1.5)}${spark(25.5, -6.5, 1.1, 1)}`;
}

const spark = (x: number, y: number, size: number, order = 0) =>
  `<path class="avatar-frame-pulse" style="animation-delay:${order * -0.7}s" d="M${x} ${y - size}Q${x} ${y} ${x + size} ${y}Q${x} ${y} ${x} ${y + size}Q${x} ${y} ${x - size} ${y}Q${x} ${y} ${x} ${y - size}z" fill="#fffbe6"/>`;

function cat(id: string, radius: number, colours: Colours) {
  const ear = `<path d="M-5.2 4.5C-6-1.5-5.6-6-4-9.2-.5-7.2 3.6-3.4 5.4 1.6 2 1.4-2 2.2-5.2 4.5z" fill="url(#${id}0)" stroke="#1c1014" stroke-width=".4" stroke-linejoin="round"/><path d="M-3.7 1.7C-4.2-1.8-3.9-4.6-3.1-6.5-.9-4.9 1.5-2.7 2.8.1.5.1-1.7.6-3.7 1.7z" fill="url(#${id}1)"/><path d="M-4.6 3.4L-3.3.6M-2.6 2.3L-2-.3M-.6 1.6L-.7-.6" stroke="#fff" stroke-opacity=".75" stroke-width=".35" stroke-linecap="round"/>`;
  const bow = `<g transform="translate(26.5 1.8) rotate(24)"><path d="M0 0C-2-2.6-4.7-2.7-4.6-.2-4.6 2.4-2 2.4 0 .2 2 2.4 4.6 2.4 4.6-.2 4.7-2.7 2-2.6 0 0z" fill="url(#${id}2)" stroke="#5a0f1c" stroke-width=".3"/><path d="M-3.7-1C-2.6-1-1.3-.4-.6 0M3.7-1C2.6-1 1.3-.4.6 0" stroke="#fff" stroke-opacity=".5" stroke-width=".3" fill="none"/><circle r="1.050" fill="url(#${id}2)" stroke="#5a0f1c" stroke-width=".3"/></g>`;
  return `<defs>${gradient(`${id}0`, ["#6a5563", "#2b2027"])}${gradient(`${id}1`, ["#ffc9d8", "#ff86a8"])}${gradient(`${id}2`, [colours[0], colours[1]])}</defs>${ring(radius, `url(#${id}0)`, 1.4)}<g class="decoration-ear"><g transform="translate(5.8 1.5) rotate(-8)">${ear}</g></g><g class="decoration-ear"><g transform="translate(26.2 1.5) scale(-1 1) rotate(-8)">${ear}</g></g>${bow}`;
}

function halo(id: string, radius: number) {
  return `<defs>${gradient(`${id}0`, ["#fffbe0", "#ffd34d", "#e89a1c"])}<radialGradient id="${id}g"><stop stop-color="#ffe89a" stop-opacity=".75"/><stop offset="1" stop-color="#ffe89a" stop-opacity="0"/></radialGradient></defs>${ring(radius, `url(#${id}0)`, 0.9)}<ellipse cx="16" cy="-3.6" rx="15" ry="6.5" fill="url(#${id}g)" class="avatar-frame-pulse"/><g class="decoration-float"><ellipse cx="16" cy="-3.6" rx="9.6" ry="2.7" fill="none" stroke="#a8640d" stroke-width="2.1"/><ellipse cx="16" cy="-3.7" rx="9.6" ry="2.7" fill="none" stroke="url(#${id}0)" stroke-width="1.6"/><path d="M8-4.7C10-6 13-6.3 16-6.3" fill="none" stroke="#fff" stroke-width=".5" stroke-linecap="round"/></g>${spark(3, 2, 1.7)}${spark(30, 4.5, 1.3, 1)}${spark(29.5, 28, 1.7, 2)}${spark(2, 26, 1.2, 3)}`;
}

function flame(id: string, radius: number) {
  const tongue = (u: number, size: number, shade: number, lean: number) =>
    `<g transform="translate(${at(outline(radius, u, -0.6))}) rotate(${n(Math.max(-62, Math.min(62, ((outward(radius, u) + 540) % 360) - 180)) * 0.55 + lean)}) scale(${size})"><path d="M-2.3 1.5C-3.4-1.2-1.2-2.6-1.5-5.2-.2-4.4.5-3.2.5-2 1.2-2.6 1.4-3.4 1.3-4.3 3-2.5 3.3.2 2.2 1.6z" fill="url(#${id}${shade})"/></g>`;
  const layer = (shade: number, size: number, shift: number) =>
    Array.from({ length: 17 }, (_, i) => {
      const u = 0.2 + ((i + shift) / 17) * 0.6;
      const middle = 1 - Math.abs(u - 0.5) * 1.1;
      return tongue(
        u,
        size * middle * (1 + ((i * 7) % 5) * 0.07),
        shade,
        i % 2 ? 9 : -9,
      );
    }).join("");
  return `<defs>${gradient(`${id}0`, ["#ff7a2e", "#c81e1e", "#6d0f16"])}${gradient(`${id}1`, ["#ffd34d", "#ff7a2e", "#e0362c"])}${gradient(`${id}2`, ["#fffbe0", "#ffe27a", "#ff9a2e"])}</defs>${ring(radius, `url(#${id}0)`, 1.2)}${layer(0, 1.45, 0)}<g class="avatar-frame-flicker">${layer(1, 1.05, 0.5)}</g>${layer(2, 0.62, 0.2)}<g fill="#ffd27a">${[
    [1, 9, 0.5],
    [31.5, 7, 0.45],
    [-1.5, 15, 0.4],
    [33.5, 14, 0.5],
  ]
    .map(
      ([x, y, r], i) =>
        `<circle class="avatar-frame-pulse" style="animation-delay:${i * -0.6}s" cx="${x}" cy="${y}" r="${r}"/>`,
    )
    .join("")}</g>`;
}

function frost(id: string, radius: number) {
  const crystal = (u: number, length: number, width: number, turn: number) =>
    `<g ${place(radius, u, -0.8, 1, turn)}><path d="M${-width} 0L${-width * 0.8} ${-length * 0.7} 0 ${-length} ${width * 0.8} ${-length * 0.65} ${width} 0z" fill="url(#${id}0)" stroke="#eafaff" stroke-width=".2" stroke-linejoin="round"/><path d="M${-width * 0.8} ${-length * 0.7}L0 ${-length * 0.5}${-width * 0.1} 0M0 ${-length * 0.5}V${-length}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".18"/></g>`;
  const cluster = (u: number, size: number) =>
    [
      [-0.035, 3.2, 0.8, -26],
      [0.035, 3.4, 0.85, 24],
      [-0.016, 4.6, 1, -11],
      [0.017, 4.4, 0.95, 12],
      [0, 6.2, 1.15, 0],
    ]
      .map(([shift, length, width, turn]) =>
        crystal(u + shift, length * size, width * size, turn),
      )
      .join("");
  const flake = `<g class="avatar-frame-pulse" transform="translate(27.5 3)" stroke="#fff" stroke-width=".42" stroke-linecap="round">${[0, 60, 120, 180, 240, 300].map((turn) => `<path transform="rotate(${turn})" d="M0 0V-3.2M0-1.9L-.9-2.7M0-1.9L.9-2.7"/>`).join("")}</g>`;
  return `<defs>${gradient(`${id}0`, ["#ffffff", "#a9e4ff", "#3f9fe0"])}</defs>${ring(radius, `url(#${id}0)`, 1.5)}${ring(radius, "#fff", 0.25, 0.85)}${cluster(0.36, 1)}${cluster(0.5, 0.7)}${cluster(0.64, 1.1)}${cluster(0.83, 0.72)}${cluster(0.21, 0.55)}${flake}`;
}

function neon(_id: string, radius: number, colours: Colours) {
  return `${ring(radius, colours[0], 4.6, 1, 'stroke-opacity=".16"')}${ring(radius, colours[0], 3, 1, 'stroke-opacity=".3"')}${ring(radius, colours[0], 1.5, 1, 'stroke-opacity=".9"')}${ring(radius, "#fff", 0.5, 1)}${ring(radius, colours[1], 2.6, 1, 'class="avatar-frame-orbit" stroke-linecap="round" pathLength="100" stroke-dasharray="10 40 10 40"')}${ring(radius, "#fff", 0.9, 1, 'class="avatar-frame-orbit" stroke-linecap="round" pathLength="100" stroke-dasharray="10 40 10 40"')}`;
}

type Colours = readonly [string, string];

const DECORATIONS: Record<
  string,
  (id: string, radius: number, colours: Colours) => string
> = { blossom, wings, crown, cat, halo, flame, frost, neon };

/**
 * Draw what goes around an avatar
 * @param id Prefix for names inside the picture, unique on the page
 * @param radius Size of the avatar's corners in percent
 */
export const decoration = (
  name: string,
  id: string,
  radius: number,
  colours: Colours,
) => DECORATIONS[name]?.(id, radius, colours) ?? "";
