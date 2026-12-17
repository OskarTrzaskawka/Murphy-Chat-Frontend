import {
  type Theme,
  around,
  at,
  ball,
  glow,
  hills,
  live,
  shade,
  star,
} from "./kit";

const crown = `<path d="M-5 3.500L-5.600-2.800-2.700-.4 0-5 2.700-.4 5.600-2.800 5 3.500z" fill="url(#gold)" stroke="#6b3d08" stroke-width=".3" stroke-linejoin="round"/><path d="M-5 2.200h10v1.800h-10z" fill="#ffe27a" stroke="#6b3d08" stroke-width=".25"/><g stroke="#6b3d08" stroke-width=".2"><circle cx="-5.600" cy="-3" r=".8" fill="#fff0b0"/><circle cy="-5.200" r=".9" fill="#fff0b0"/><circle cx="5.600" cy="-3" r=".8" fill="#fff0b0"/></g><path d="M0-1.500L1.100 0 0 1.500-1.100 0z" fill="#e0303e"/><circle cx="-2.800" cy="3.100" r=".55" fill="#3fa9ff"/><circle cy="3.100" r=".55" fill="#37d67a"/><circle cx="2.800" cy="3.100" r=".55" fill="#3fa9ff"/>`;

const gem = (a: string, b: string, c: string) =>
  `<path d="M-2.400-3H2.400L4.200-.6 0 4.500-4.200-.6z" fill="${b}"/><path d="M-2.400-3L-4.200-.6H-1.500zM2.400-3L1.500-.6H4.200z" fill="${a}"/><path d="M-1.500-.6H1.500L0 4.500z" fill="${a}" fill-opacity=".7"/><path d="M0-3L1.500-.6H-1.500z" fill="#fff" fill-opacity=".8"/><path d="M0 4.500L1.500-.6H4.200z" fill="${c}"/>`;

const coin =
  '<circle r="3.400" fill="url(#gold)" stroke="#8a4f0c" stroke-width=".4"/><circle r="2.400" fill="none" stroke="#8a4f0c" stroke-opacity=".5" stroke-width=".35"/><path d="M0-1.700L.5-.5 1.700-.4.8.4 1.100 1.600 0 1-1.100 1.600-.8.4-1.700-.4-.5-.5z" fill="#8a4f0c" fill-opacity=".65"/>';

const dragon = `<path d="M-1.500-4.500L-3.600-7.500 0-5.600zM1.500-4.500L3.600-7.500 0-5.600z" fill="#f0d9ae"/><path d="M-3-3C-5.500-4-6.500-2.500-6.500-1-5.200-1.600-4.200-1-3.300 0zM3-3C5.500-4 6.500-2.500 6.500-1 5.200-1.600 4.200-1 3.300 0z" fill="#b5172a"/><path d="M0-5.600C3-5.500 3.800-3.500 3.500-1.200 3.400.6 2.800 1.500 2.500 3 2.200 4.700-2.200 4.700-2.500 3-2.800 1.500-3.400.6-3.500-1.200-3.800-3.500-3-5.500 0-5.600z" fill="url(#scale)"/><path d="M0-5.500L.8-2.500 0 1-.8-2.500z" fill="#ffd34d"/><g fill="#ffe27a"><path d="M-2.700-2.200L-.9-1.100-2.500-.6zM2.700-2.200L.9-1.100 2.500-.6z"/></g><path d="M-1.900-1.800v1M1.900-1.800v1" stroke="#1b0a08" stroke-width=".4"/><g fill="#5c0f1c"><circle cx="-.9" cy="2.500" r=".4"/><circle cx=".9" cy="2.500" r=".4"/></g><path d="M-2 3.700L-1.500 5.300-1 4zM2 3.700L1.500 5.300 1 4z" fill="#fff"/>`;

const orb = `<circle r="5" fill="url(#halo)"/><circle r="2.800" fill="url(#orb)"/><path d="M-1.600-.8Q-1.200-1.900 0-2" stroke="#fff" stroke-width=".5" fill="none" stroke-linecap="round"/>`;

const scale = (fill: string) =>
  `<path d="M-3-2.500H3V.5C3 2.500 1.200 3.800 0 4.500-1.200 3.800-3 2.500-3 .5z" fill="${fill}"/><path d="M-2.200-1.800H0V3.200C-1.300 2.400-2.200 1.600-2.200.4z" fill="#fff" fill-opacity=".2"/>`;

const kitten = `<path d="M-4.200-.5L-4.600-5.500-1.600-3.600Q0-4 1.600-3.600L4.600-5.500 4.200-.5C4.600 3 2.200 4.600 0 4.600S-4.600 3-4.200-.5z" fill="url(#fur)"/><path d="M-3.900-4.200L-3.700-2 -2.300-3.100zM3.900-4.200L3.700-2 2.300-3.100z" fill="#ffb3cb"/><g>${live("blink", '<ellipse cx="-1.700" cy=".2" rx=".85" ry="1.050" fill="#ffe27a"/><ellipse cx="1.700" cy=".2" rx=".85" ry="1.050" fill="#ffe27a"/><ellipse cx="-1.700" cy=".2" rx=".35" ry=".95" fill="#1a0d12"/><ellipse cx="1.700" cy=".2" rx=".35" ry=".95" fill="#1a0d12"/>', 4)}</g><path d="M-.5 1.700h1L0 2.300z" fill="#ff8aa8"/><path d="M0 2.300Q-.3 3.200-1.200 3M0 2.300Q.3 3.200 1.200 3M-2.500 1.900L-5 1.500M-2.500 2.400L-4.900 2.700M2.500 1.900L5 1.500M2.500 2.400L4.900 2.700" stroke="#fff" stroke-opacity=".8" stroke-width=".25" fill="none" stroke-linecap="round"/>`;

const paw = (fill: string) =>
  `<path d="M0 .2C2.200.2 3.200 2 3 3.300 2.700 4.600 1.200 4.300 0 4.300S-2.700 4.600-3 3.300C-3.200 2-2.200.2 0 .2z" fill="${fill}"/><g fill="${fill}"><ellipse cx="-3" cy="-.6" rx="1.050" ry="1.500" transform="rotate(-25 -3 -.6)"/><ellipse cx="-1.100" cy="-2.300" rx="1.050" ry="1.600"/><ellipse cx="1.100" cy="-2.300" rx="1.050" ry="1.600"/><ellipse cx="3" cy="-.6" rx="1.050" ry="1.500" transform="rotate(25 3 -.6)"/></g>`;

const yarn =
  '<circle r="3.800" fill="url(#yarn)"/><path d="M-3.500-1Q0-3.500 3-2.200M-3.800.6Q0-2.200 3.800-.4M-3.200 2.200Q0-.4 3.500 1.500M-1.500 3.500Q-2.500 0-.5-3.700M1 3.600Q0 0 2-3.200" stroke="#fff" stroke-opacity=".45" stroke-width=".4" fill="none"/><path d="M3.500 1.500Q6 3 5 4.500T7 6" stroke="#ff7ea3" stroke-width=".6" fill="none" stroke-linecap="round"/>';

const lolly = `<path d="M0 2V8" stroke="#fff" stroke-width=".9" stroke-linecap="round"/><circle cy="-1" r="4.300" fill="#ff7eb0"/>${at(0, -1, 1, around(6, '<path d="M0 0C1-1.500 1-3 0-4.300 1.600-4.300 2.600-3.800 3-3.100 2.400-1.500 1.300-.5 0 0z" fill="#fff" fill-opacity=".9"/>'))}<circle cy="-1" r="4.300" fill="none" stroke="#d8386f" stroke-width=".3"/><path d="M-2.800-2.500Q-2-4.200-.4-4.400" stroke="#fff" stroke-width=".6" fill="none" stroke-linecap="round"/>`;

const cupcake = `<path d="M-3.400 1h6.800L2.400 5.500h-4.800z" fill="#c98fe0"/><path d="M-1.700 1l.5 4.500M0 1v4.500M1.700 1l-.5 4.500" stroke="#8a4fb0" stroke-width=".4"/><path d="M-4 1.300C-5-.8-3-1.600-2.600-1.600-3-3.400-1-3.600-.8-3.500-.6-5 .9-5 1-3.600 2.800-3.700 2.800-1.900 2.500-1.600 4-1.400 4.800.2 4 1.300z" fill="#ffd9ea"/><circle cy="-4.800" r="1.100" fill="#e0303e"/><g stroke-width=".5" stroke-linecap="round"><path d="M-2-.4l.6.5" stroke="#3fa9ff"/><path d="M.4-1.600l.7.2" stroke="#ffc933"/><path d="M2-.2l.4-.6" stroke="#37d67a"/><path d="M-.6.4l.6-.4" stroke="#ff5e8a"/></g>`;

const sweet = (a: string) =>
  `<path d="M-2.300 0L-5-2V2zM2.300 0L5-2V2z" fill="${a}" fill-opacity=".75"/><ellipse rx="2.700" ry="2.100" fill="${a}"/><path d="M-1.300-1.800Q-.3 0-1.300 1.800M.6-2Q1.600 0 .6 2" stroke="#fff" stroke-opacity=".8" stroke-width=".7" fill="none"/>`;

const controller = `<path d="M-3-2.600C-5.500-2.800-6.600 2-5.500 3.600-4.500 4.800-3.200 2.600-2.300 1.800H2.300C3.200 2.600 4.500 4.800 5.500 3.600 6.600 2 5.500-2.800 3-2.600z" fill="#1a0f33" stroke="#ff4fd8" stroke-width=".45"/><path d="M-3.200-1.500v2.400M-4.400-.3h2.400" stroke="#36e0ff" stroke-width=".75" stroke-linecap="round"/><circle cx="3.200" cy="-1.200" r=".55" fill="#ffe23d"/><circle cx="4.200" cy="-.3" r=".55" fill="#36ff9a"/><circle cx="2.200" cy="-.3" r=".55" fill="#ff5e7a"/><circle cx="3.200" cy=".6" r=".55" fill="#36a9ff"/>`;

const cassette = `<rect x="-5" y="-3.300" width="10" height="6.600" rx=".8" fill="#1a0f33" stroke="#36e0ff" stroke-width=".45"/><rect x="-3.700" y="-2.200" width="7.400" height="3.200" rx=".4" fill="url(#sun80)"/><g fill="#1a0f33" stroke="#fff" stroke-width=".35"><circle cx="-1.800" cy="-.6" r=".95"/><circle cx="1.800" cy="-.6" r=".95"/></g><path d="M-2.600 3.300l.5-1.400h4.200l.5 1.400z" fill="#36e0ff" fill-opacity=".5"/>`;

const neonShape = (d: string, colour: string) =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-opacity=".3" stroke-width="1.800" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${colour}" stroke-width=".6" stroke-linejoin="round"/>`;

const cans = `<path d="M-4.500 1C-4.800-6.500 4.800-6.500 4.500 1" fill="none" stroke="url(#metal)" stroke-width="1.400"/><path d="M-5.500-.3h2.300v5h-1.200C-5.800 4.700-6.200 3.600-6.200 2.200S-5.800-.3-5.500-.3zM5.500-.3h-2.300v5h1.200c1.400 0 1.800-1.100 1.800-2.500S5.800-.3 5.500-.3z" fill="#2b3048"/><path d="M-3.200-.3v5M3.200-.3v5" stroke="#36e0c8" stroke-width=".8" stroke-linecap="round"/><path d="M-3.400-3.500Q-2-4.800 0-4.800" stroke="#fff" stroke-opacity=".7" stroke-width=".35" fill="none"/>`;

const vinyl =
  '<circle r="4.500" fill="#14121c"/><g fill="none" stroke="#fff" stroke-opacity=".16" stroke-width=".25"><circle r="3.800"/><circle r="3.100"/><circle r="2.500"/></g><circle r="1.700" fill="#ff5e7a"/><circle r=".4" fill="#14121c"/><path d="M-3.700-1.600A4 4 0 0 1-1.600-3.700L-.8-1.800A2 2 0 0 0-1.800-.8z" fill="#fff" fill-opacity=".28"/>';

const note = (fill: string) =>
  `<ellipse cx="-2" cy="3" rx="1.500" ry="1.100" transform="rotate(-20 -2 3)" fill="${fill}"/><ellipse cx="3" cy="2" rx="1.500" ry="1.100" transform="rotate(-20 3 2)" fill="${fill}"/><path d="M-1.100 2.800V-3.200L4.300-4.400V1.700H3.400V-1.900L-.3-1.100V2.800z" fill="${fill}"/>`;

const one = (fill: string) =>
  `<ellipse cx="-.8" cy="3" rx="1.700" ry="1.250" transform="rotate(-20 -.8 3)" fill="${fill}"/><path d="M.2 2.800V-4.500C1.400-2 4.200-2 3.200 1.300 2.800-.8 1.500-1 1-1V2.800z" fill="${fill}"/>`;

const wings = `${[1, -1]
  .map(
    (side) =>
      `<g transform="scale(${side} 1)">${live("flap2", '<path d="M.5 1C1.500-3 4.500-6 8-5.500 7.600-4.500 7-3.900 6.400-3.700 6.900-3 6.500-2.200 5.700-1.900 5.900-1.200 5.300-.5 4.600-.3 4.500.6 3.500 1.200 2.800 1 2.200 1.800 1.200 2 .5 1z" fill="url(#plume)" stroke="#a9b9dc" stroke-width=".2"/><path d="M1.500.2C2.600-2.200 4.500-3.800 6.400-3.700M2.400.3C3.400-1.200 4.500-1.900 5.700-1.900" stroke="#a9b9dc" stroke-width=".25" fill="none"/>', 2.4)}</g>`,
  )
  .join(
    "",
  )}<ellipse cy="-5" rx="2.400" ry=".7" fill="none" stroke="#ffd34d" stroke-width=".6"/>`;

const feather =
  '<path d="M-3 4C-4-1 0-5 4-5 4 0 1 3-2 3.200z" fill="url(#plume)" stroke="#a9b9dc" stroke-width=".2"/><path d="M-3.800 5Q-1 0 3.200-4.200" stroke="#a9b9dc" stroke-width=".3" fill="none"/>';

const harp = `<path d="M-2.800 5L-3.400-3.500C-3.500-6-.5-5.500.6-4.300S3.500-3.700 3.800-5C4.600-2.500 1 3 -1.200 5.200z" fill="none" stroke="url(#gold)" stroke-width="1.100" stroke-linejoin="round"/><path d="M-2.400 3.800V-3.800M-1.200 4.300V-4.200M0 3V-3.800M1.200 1.500V-3.200M2.300-.5V-3.300" stroke="#fff3c4" stroke-width=".2"/>`;

const puff = (a: string, b: string) =>
  `<g fill="${b}"><circle cx="-3.200" cy="1" r="2.200"/><circle cx="3.200" cy="1" r="2.200"/><circle cy="1.200" r="2.600"/></g><g fill="${a}"><circle cx="-3" cy=".3" r="1.900"/><circle cx="-.8" cy="-1" r="2.400"/><circle cx="1.800" cy="-.3" r="2.100"/><circle cx="3.500" cy=".6" r="1.500"/></g>`;

const GOLD = shade("gold", "#fff3b0", "#f7c53d", "#b8740f");

export const royal: Theme = {
  defs: GOLD,
  hero: crown,
  side: gem("#ff8a9a", "#e0203e", "#8a0d22"),
  bits: [
    star(3.5, "#fff3c4"),
    coin,
    gem("#8fd0ff", "#2f7df0", "#123a9a"),
    star(2.2, "#ffe27a"),
    gem("#9af0c0", "#1fa86a", "#0c5a3a"),
  ],
  move: "twinkle",
  sky: ["#2a0a1c", "#6a1230", "#a8283e"],
  scene: `<g fill="#fff" fill-opacity=".05">${Array.from({ length: 12 }, (_, i) => `<path d="M${88 + i * 12} ${i % 2 ? 10 : 32}l6-9 6 9-6 9z"/>`).join("")}</g><path d="M92-2Q112 22 104 46H208V-2z" fill="#3a0818" fill-opacity=".5"/><path d="M200-2C176 10 190 30 178 46H208V-2z" fill="#c8323e"/><path d="M206-2C188 10 200 30 192 46" stroke="#ffd34d" stroke-width="1.500" fill="none"/>${at(150, 23, 3, live("bob", crown, 4))}${[
    [122, 14],
    [130, 34],
    [174, 10],
    [182, 34],
  ]
    .map(([x, y], i) =>
      at(x, y, 1, live("glow", star(4, "#ffe9a0"), 2 + (i % 2), i)),
    )
    .join("")}${at(114, 37, 1.1, coin)}${at(122, 39, 1, coin, 30)}`,
  band: ["#6b3d08", "#f2b52c", "#fff6cf"],
  style: "metal",
};

export const dragons: Theme = {
  defs: `${shade("scale", "#ff7a5c", "#d8261c", "#7d1016")}${ball("orb", "#ffffff", "#8fe4ff", "#2f7df0")}${glow("halo", "#8fe4ff", 0.6)}${GOLD}`,
  hero: dragon,
  side: live("glow", orb, 2.5),
  bits: [
    scale("#e0402a"),
    '<circle r="2" fill="#ffb03d" fill-opacity=".35"/><circle r=".8" fill="#fff0b0"/>',
    scale("#ffb03d"),
    star(2.6, "#ffe27a"),
  ],
  move: "rise",
  sky: ["#12050c", "#4a0f1c", "#a8321c"],
  scene: `<path d="M84 46L118 12l12 12L150 4l22 22 12-9 24 29z" fill="#2c0a14"/><path d="M150 4l-8 9 6-1 3 5 4-4 5 1z" fill="#ff8a4a" fill-opacity=".7"/><path d="M96 36C110 18 124 44 138 28S164 14 176 26" stroke="url(#scale)" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M98 33C110 17 124 41 138 25S164 11 175 23" stroke="#ffd34d" stroke-width="1.200" stroke-dasharray="1 3" fill="none" stroke-linecap="round"/>${at(182, 20, 2.1, live("bob", dragon, 3.5))}${at(156, 13, 1.3, live("glow", orb, 2.2))}`,
  band: ["#5c0d14", "#d8321c", "#ffd34d"],
  style: "metal",
};

export const cats: Theme = {
  defs: `${shade("fur", "#8a7280", "#3a2b34")}${ball("yarn", "#ffc0d4", "#ff7ea3", "#c83a6a")}`,
  hero: kitten,
  side: yarn,
  bits: [
    paw("#ffd0de"),
    '<path d="M-4.500 0C-2.500-2.800 1.500-2.500 2.800 0L5-2V2L2.800 0C1.500 2.500-2.500 2.800-4.500 0z" fill="#8fd6ff"/><circle cx="-2.700" cy="-.5" r=".45" fill="#1a2a44"/>',
    paw("#ff9ab8"),
    paw("#fff"),
  ],
  move: "float",
  sky: ["#2b1a2c", "#6a3a5c", "#e08aa0"],
  scene: `<g fill="#fff" fill-opacity=".1">${[0, 1, 2, 3, 4, 5].map((i) => at(98 + i * 19, i % 2 ? 11 : 33, 1.3, paw("#fff"), i * 25)).join("")}</g><path d="M104 46V30q8-6 16 0v4h72v-9q8-6 14 0v21z" fill="#5c2f4c"/>${at(156, 24, 2.9, kitten)}${at(186, 34, 1.5, yarn)}${at(124, 30, 1.3, live("bob", paw("#ffd0de"), 2.5), -15)}`,
  band: ["#6a2a48", "#ff8ab0", "#ffe6ee"],
  style: "rope",
};

export const candy: Theme = {
  defs: shade("mint", "#c9fff0", "#5fe0c0"),
  hero: lolly,
  side: cupcake,
  bits: [
    sweet("#ff5e8a"),
    sweet("#3fc9ff"),
    sweet("#ffc933"),
    '<circle r="3" fill="none" stroke="#ff9ac1" stroke-width="2"/><path d="M-2.600-1l.8.6M1.600-2.400l-.4.800M2.500 1.200l-.9-.2M-1.200 2.700l.3-.9" stroke="#fff" stroke-width=".6" stroke-linecap="round"/>',
    sweet("#8a6bff"),
  ],
  move: "spin",
  sky: ["#7a2a6a", "#ff7eb8", "#ffd9ea"],
  scene: `${hills("#fff", 38, 6, 30)}${hills("#ffb3d6", 41, 4, 26, 1)}${at(124, 23, 2.2, lolly, -8)}${at(146, 27, 1.7, cupcake)}${at(168, 21, 2.5, lolly, 7)}${at(190, 28, 1.8, cupcake)}${[
    [136, 8],
    [156, 9],
    [186, 10],
  ]
    .map(([x, y], i) =>
      at(
        x,
        y,
        1,
        live("bob", sweet(["#3fc9ff", "#ffc933", "#8a6bff"][i]), 3, i),
        i * 40,
      ),
    )
    .join("")}`,
  band: ["#d8386f", "#ff5e8a", "#ffffff"],
  style: "candy",
};

export const neon: Theme = {
  defs: `${shade("sun80", "#ffe23d", "#ff7a5c", "#ff3fb4")}${glow("halo", "#ff4fd8", 0.5)}`,
  hero: live("glow", controller, 2.2),
  side: cassette,
  bits: [
    neonShape("M0-3.600L3.600 2.800H-3.600z", "#36e0ff"),
    neonShape("M-3-3H3V3H-3z", "#ff4fd8"),
    neonShape("M-2.800-2.800L2.800 2.800M2.800-2.800L-2.800 2.800", "#ffe23d"),
    neonShape("M3 0A3 3 0 1 1-3 0 3 3 0 1 1 3 0", "#36ff9a"),
  ],
  move: "twinkle",
  sky: ["#0c0524", "#2a0a52", "#7a1a8a"],
  scene: `<circle cx="156" cy="22" r="16" fill="url(#sun80)"/><g fill="#2a0a52"><path d="M138 22h36v1.500h-36zM138 27h36v2h-36zM138 32h36v2.500h-36z"/></g><path d="M84 36V24h8v-8h10v12h8V12h9v16h7v8zM176 36V20h9v-9h8v13h8v-6h8v18z" fill="#14082e"/><g fill="#ffe27a">${Array.from({ length: 14 }, (_, i) => `<path d="M${[95, 98, 95, 112, 115, 112, 188, 190, 188, 180, 197, 203, 88, 115][i]} ${[19, 23, 27, 15, 19, 24, 14, 19, 24, 24, 28, 22, 28, 30][i]}h1.500v1.500h-1.500z"/>`).join("")}</g><path d="M84 36H208V46H84z" fill="#1a0836"/><path d="M84 36.300H208M84 40H208M156 36L128 46M156 36L146 46M156 36L166 46M156 36L184 46M156 36L206 46M156 36L106 46" stroke="#36e0ff" stroke-width=".6"/>${at(126, 11, 1.3, live("glow", controller, 2))}`,
  band: ["#2a0a52", "#ff4fd8", "#c9fbff"],
  style: "wire",
};

export const music: Theme = {
  defs: shade("metal", "#e0e6f7", "#7c86a8"),
  hero: cans,
  side: live("turn", vinyl, 5),
  bits: [note("#36e0c8"), one("#ff7ea3"), note("#ffc933"), one("#a98bff")],
  move: "rise",
  sky: ["#10142a", "#1f3a5c", "#1f8a8a"],
  scene: `${Array.from({ length: 27 }, (_, i) => `<g transform="translate(${92 + i * 4.2} 44)"><rect class="bar" style="animation-duration:${0.7 + ((i * 7) % 5) * 0.14}s;animation-delay:-${(i * 0.17).toFixed(2)}s" width="2.600" height="${10 + ((i * 13) % 22)}" y="-${10 + ((i * 13) % 22)}" rx="1" fill="${["#36e0c8", "#4fb6ff", "#a98bff"][i % 3]}" fill-opacity=".55"/></g>`).join("")}${at(178, 22, 3, live("turn", vinyl, 5))}${at(140, 20, 2.5, live("bob", cans, 2.5))}${at(114, 14, 1.4, live("bob", note("#ffc933"), 3, 1))}${at(158, 9, 1.1, live("bob", one("#ff7ea3"), 3, 2))}`,
  band: ["#14202f", "#36c8c8", "#e0fffb"],
  style: "wire",
};

export const heaven: Theme = {
  defs: `${shade("plume", "#ffffff", "#d3def5")}${GOLD}`,
  hero: wings,
  side: harp,
  bits: [
    feather,
    star(3, "#ffe9a0"),
    feather,
    star(2, "#fff"),
    puff("#fff", "#d8e4fa"),
  ],
  move: "spin",
  sky: ["#4a6ab8", "#8fb4f0", "#ffe9c9"],
  scene: `<circle cx="160" cy="18" r="26" fill="#fff6d8" fill-opacity=".45"/><path d="M160 18L128-2h14zM160 18L206-2h-16zM160 18L206 30v-12zM160 18L120 34l-6-8z" fill="#fff" fill-opacity=".28"/>${[
    [108, 40, 3.4],
    [132, 43, 3.2],
    [160, 42, 3.8],
    [190, 41, 3.8],
    [186, 12, 1.5],
    [124, 10, 1.3],
  ]
    .map(([x, y, size], i) =>
      at(x, y, size, live("drift", puff("#fff", "#d0def8"), 6 + i, i)),
    )
    .join("")}${at(160, 20, 2.3, live("bob", wings, 3))}`,
  band: ["#8fa6d8", "#ffffff", "#ffe27a"],
  style: "cloud",
};
