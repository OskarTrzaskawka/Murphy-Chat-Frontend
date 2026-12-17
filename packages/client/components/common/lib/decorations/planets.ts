import {
  type Decoration,
  circle,
  dice,
  glint,
  linear,
  many,
  move,
  n,
  outline,
  outside,
  oval,
  path,
  put,
  radial,
  stroke,
} from "./kit";

/** Planets on an orbit that runs behind the avatar, with stars and a comet */
export const draw: Decoration = (id, radius) => {
  const roll = dice(17);
  const ball = (r: number, fill: string, marks: string, name: string) =>
    `<clipPath id="${id}c${name}"><circle r="${r}"/></clipPath>${circle(0, 0, r, `url(#${id}${fill})`)}<g clip-path="url(#${id}c${name})">${marks}${circle(-r * 0.35, -r * 0.4, r * 1.65, "none", `stroke="#0a0418" stroke-opacity=".42" stroke-width="${n(r * 0.9)}"`)}</g>${stroke(`M${n(-r * 0.75)} ${n(-r * 0.2)}A${n(r * 0.8)} ${n(r * 0.8)} 0 0 1 ${n(-r * 0.1)} ${n(-r * 0.78)}`, "#fff", r * 0.1, 'stroke-opacity=".7"')}`;

  const saturn = `${path("M-5.600 0A5.600 1.500 0 0 1 5.600 0H4A4 .9 0 0 0-4 0z", `url(#${id}r)`)}${ball(2.9, "a", `${oval(0, -1.5, 4, 0.35, "#fff0c9", 'fill-opacity=".7"')}${oval(0, -0.3, 4, 0.5, "#b5662a", 'fill-opacity=".55"')}${oval(0, 1.2, 4, 0.4, "#fff0c9", 'fill-opacity=".45"')}`, "a")}${path("M-5.600 0A5.600 1.500 0 0 0 5.600 0H4A4 .9 0 0 1-4 0z", `url(#${id}r)`)}${stroke("M-4.900 0A4.900 1.200 0 0 0 4.900 0", "#7a4424", 0.14)}`;
  const earth = ball(
    2.1,
    "b",
    `${path("M-1.900-1C-1-2 .2-1.900.3-1.200-.2-.8-.5-.2-1.200 0-1.700.1-2-.4-1.900-1zM.2.2C1.200-.2 1.900.2 1.800 1 1.300 1.900.5 1.700.3 1.100zM1-1.600l.9.4-.4.6z", "#4fbf6a")}${stroke("M-2 .9Q-.8.5.2 1.500M0-.7Q1-.6 2-.9", "#fff", 0.3, 'stroke-opacity=".75"')}`,
    "b",
  );
  const lava = ball(
    1.7,
    "l",
    stroke(
      "M-1.600-.4L-.6-.1 0-.9 1-.5M-.6-.1L-.3.9.6.8 1 1.500M-.3.9L-1 1.300",
      "#ffd24a",
      0.2,
    ),
    "l",
  );
  const moon = ball(
    1.15,
    "m",
    circle(-0.3, -0.3, 0.28, "#8f93ad") +
      circle(0.4, 0.3, 0.2, "#8f93ad") +
      circle(-0.25, 0.5, 0.14, "#8f93ad"),
    "m",
  );
  const orbit = (rx: number, ry: number, turn: number, colour: string) =>
    `<g clip-path="url(#${id}o)"><g transform="rotate(${turn} 16 16)"><ellipse cx="16" cy="16" rx="${rx}" ry="${ry}" fill="none" stroke="${colour}" stroke-opacity=".28" stroke-width="1"/><ellipse class="deco-dash" style="--t:9s" pathLength="100" stroke-dasharray="46 4 30 20" cx="16" cy="16" rx="${rx}" ry="${ry}" fill="none" stroke="${colour}" stroke-width=".35" stroke-linecap="round"/></g></g><g transform="rotate(${turn} 16 16)">${stroke(`M${16 - rx} 16A${rx} ${ry} 0 0 0 ${16 + rx} 16`, colour, 0.9, 'stroke-opacity=".25"')}${stroke(`M${16 - rx} 16A${rx} ${ry} 0 0 0 ${16 + rx} 16`, colour, 0.35)}</g>`;

  const dust = many(64, (i) => {
    const [x, y] = outline(radius, i / 64 + roll(-0.02, 0.02), roll(0.4, 4.6));
    return i % 5
      ? circle(
          x,
          y,
          roll(0.08, 0.24),
          ["#fff", "#c9b8ff", "#ffd9a8"][i % 3],
          `fill-opacity="${n(roll(0.5, 1))}"`,
        )
      : move("twinkle", glint(x, y, roll(0.5, 1.15)), roll(2, 4), i);
  });
  const haze = many(16, (i) => {
    const [x, y] = outline(radius, i / 16, 1.2);
    return circle(x, y, roll(3.5, 5.5), `url(#${id}h${i % 3})`);
  });

  return `<defs>${outside(`${id}o`, radius, -0.1)}${radial(`${id}a`, ["#ffe3a8", "#f0a04e", "#a8502a"], 0.35, 0.3, 0.8)}${linear(`${id}r`, ["#8a5a3a", "#ffe9c0", "#c98f5e", "#fff3d6", "#8a5a3a"], 1, 0)}${radial(`${id}b`, ["#9fe4ff", "#2f8df0", "#123a9a"], 0.35, 0.3, 0.8)}${radial(`${id}l`, ["#b04a3a", "#6b1a1c", "#2c0a12"], 0.35, 0.3, 0.8)}${radial(`${id}m`, ["#f4f4ff", "#b8bccf", "#767a98"], 0.35, 0.3, 0.8)}${radial(
    `${id}h0`,
    [
      ["#7c5cff", 0.5],
      ["#7c5cff", 0],
    ],
  )}${radial(`${id}h1`, [
    ["#ff5fa8", 0.38],
    ["#ff5fa8", 0],
  ])}${radial(`${id}h2`, [
    ["#2fb8ff", 0.4],
    ["#2fb8ff", 0],
  ])}${linear(
    `${id}k`,
    [
      ["#8fe4ff", 0],
      ["#ffffff", 0.95],
    ],
    1,
    0,
  )}</defs>
<g clip-path="url(#${id}o)">${haze}</g>${orbit(21.5, 9.5, -24, "#ffd9a0")}${orbit(20.5, 14.5, 34, "#b8a4ff")}${dust}
${put(29.5, 25.6, -18, 1.02, move("float", saturn, 6))}${put(0.6, 24.4, 0, 1, move("float", earth, 5, 2))}${put(1.4, 5.8, 0, 1, move("float", lava, 7, 1))}${put(31.2, 4.8, 0, 1, move("float", moon, 4, 3))}
${put(19, -2.6, 14, 1, move("comet", `${path("M-9 0C-6-.5-3-.9 0-.95V.95C-3 .9-6 .5-9 0z", `url(#${id}k)`)}${circle(0, 0, 0.95, "#fff")}${circle(0, 0, 1.6, "#bfeeff", 'fill-opacity=".35"')}`, 6))}`;
};
