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

const daisy = `${around(11, '<path d="M0-.6C-1-1.600-1-4 0-4.500 1-4 1-1.600 0-.6z" fill="#fff" stroke="#c3cfe6" stroke-width=".12"/>')}<circle r="1.400" fill="url(#sun)"/>`;

const poppy =
  '<path d="M-4-.3C-4.800-3.800-2-5.200 0-4 2-5.200 4.800-3.800 4-.3 3.200 2.600-3.200 2.600-4-.3z" fill="url(#red)"/><path d="M-3.700-.5C-3-2.800-1-2.800 0-1.100 1-2.800 3-2.800 3.700-.5 3 3-3 3-3.700-.5z" fill="#ff5a48"/><ellipse cy="-.2" rx="1.100" ry=".9" fill="#2c1418"/>';

const butterfly = (a: string, b: string) => {
  const wing = `<path d="M0 0C-.6-3.500-4.400-5-5-2.800-5.400-.9-2.300.4 0 .3z" fill="${a}" stroke="#3a1c10" stroke-width=".25"/><path d="M0 .3C-2.100.3-4 1.200-3.400 2.700-2.600 4.100-.4 2.200 0 .5z" fill="${b}" stroke="#3a1c10" stroke-width=".2"/><circle cx="-4" cy="-2.600" r=".45" fill="#fff"/>`;
  return `${live("flap", wing, 0.7)}<g transform="scale(-1 1)">${live("flap", wing, 0.7)}</g><ellipse cy=".3" rx=".35" ry="1.800" fill="#2a1710"/>`;
};

const bee = `<g fill="#dff2ff" fill-opacity=".85">${live("flap", '<path d="M0-1C-2.500-5-4.500-3-2.500-1.200z"/><path d="M.5-1C0-5 3-5 1.800-1z"/>', 0.25)}</g><ellipse rx="3" ry="2" cy=".3" fill="#ffcf3d"/><path d="M-.9-1.600Q-1.400.3-.9 2.200M.7-1.600Q.2.3.7 2.200" stroke="#2a1710" stroke-width=".9" fill="none"/><circle cx="-2.200" cy="0" r=".4" fill="#2a1710"/>`;

const monstera = (fill: string) =>
  `<path d="M0 5C-5 3.500-5.500-1-3.500-3.500-2.400-5-.8-5.200 0-4.400.8-5.200 2.400-5 3.500-3.500 5.500-1 5 3.500 0 5z" fill="${fill}"/><path d="M-5-.6L-2.200-.4-5 .7zM-4.600 2.200L-1.900 1.200-3.900 3.300zM-4-3L-1.700-1.700-4.600-2zM5-.6L2.200-.4 5 .7zM4.600 2.200L1.900 1.200 3.900 3.300zM4-3L1.700-1.700 4.600-2z" fill="#0c2a1c"/><path d="M0 5V-4.200M0 2L-3 1M0 2L3 1M0-.5L-3-1.500M0-.5L3-1.500" stroke="#c8f5b0" stroke-opacity=".6" stroke-width=".25" fill="none"/>`;

const parrot = `<path d="M1 1.500C3 4 3.500 6 3 8 1.500 7 0 5 0 2z" fill="#2f6df0"/><path d="M-2.500-3.500C-1.500-6.500 2.500-6.300 3-3 3.600.5 2.600 3 0 4.500-2.400 3-3.200-.5-2.500-3.500z" fill="url(#red)"/><path d="M.3-2C3.500-1 4 2.500 1.500 5 .2 3.500-.5.5.3-2z" fill="#ffcf3d"/><path d="M.8-.6C3.300.5 3.200 3.200 1.500 5 .8 3.500.4 1.500.8-.6z" fill="#2fa86a"/><path d="M-2.700-4C-4.600-4.200-5-2.500-4-1.300-3.600-2.200-3.100-2.600-2.300-2.700z" fill="#2c2430"/><circle cx="-1" cy="-3.600" r="1.100" fill="#fff"/><circle cx="-1.100" cy="-3.600" r=".5" fill="#1b0f12"/>`;

const hibiscus = `${around(5, '<path d="M0 0C-2.600-1.200-2.600-4.200-.5-5 .6-5.300 2.800-3.500 0 0z" fill="url(#hib)"/><path d="M0-.5L0-3.500" stroke="#b5124a" stroke-width=".25"/>')}<path d="M0 0L2.200-3" stroke="#ffe08a" stroke-width=".7" stroke-linecap="round"/><circle cx="2.300" cy="-3.200" r=".55" fill="#ffcf3d"/>`;

const fish = (a: string, b: string) =>
  `${live("wag", `<path d="M2.800 0L5.400-2.200Q4.700 0 5.400 2.200z" fill="${b}"/>`, 0.8)}<path d="M-.8-2.200Q1-4 2.200-1.600zM-.5 2.200Q.8 3.500 1.600 1.800z" fill="${b}"/><path d="M-4.200 0C-2.500-3.400 1.500-3.300 3.200 0 1.500 3.300-2.500 3.400-4.200 0z" fill="${a}"/><path d="M-1.600-2.300Q-.6 0-1.600 2.300M.6-2.400Q1.500 0 .6 2.400" stroke="#fff" stroke-opacity=".85" stroke-width=".9" fill="none"/><circle cx="-2.700" cy="-.5" r=".75" fill="#fff"/><circle cx="-2.800" cy="-.5" r=".4" fill="#0b0f22"/>`;

const turtle = `<g fill="#8fd08a"><ellipse cx="-4.400" cy="-.3" rx="1.500" ry="1.200"/><path d="M-2-2.400Q-3.500-5-1.300-4.800 0-4 0-2.600zM-2 2.300Q-3.500 4.600-1.300 4.500 0 3.800 0 2.500zM2.800-1.600L4.300-2.600 3.700-.8zM2.800 1.600L4.300 2.600 3.700.8z"/></g><ellipse rx="3.500" ry="2.800" fill="url(#shell)"/><path d="M-1.200-1.300h2.400l1.100 1.300-1.100 1.300h-2.400L-2.300 0zM-1.200-1.300l-.8-1.100M1.200-1.300L2-2.400M2.300 0h1.200M1.200 1.300L2 2.400M-1.200 1.300l-.8 1.100M-2.300 0h-1.200" stroke="#e3f7b0" stroke-width=".35" fill="none"/><circle cx="-5" cy="-.6" r=".3" fill="#16301c"/>`;

const coral = (fill: string) =>
  `<path d="M0 5V1M0 2.500C-2.500 2-3 0-2.700-2.500M0 1C2.500.5 3 -1 2.800-3.500M0 1V-4.500M-2.700-.5L-4-2M2.800-1.500L4.200-2.500M0-2L-1.300-3.600" stroke="${fill}" stroke-width="1.300" fill="none" stroke-linecap="round"/>`;

const bubble =
  '<circle r="3" fill="#bfeeff" fill-opacity=".22" stroke="#fff" stroke-opacity=".8" stroke-width=".35"/><path d="M-1.900-.8Q-1.500-2-.4-2.100" stroke="#fff" stroke-width=".6" fill="none" stroke-linecap="round"/>';

const cloud = (a: string, b: string) =>
  `<path d="M-5 2.500C-7.500 2.500-7-1.300-4.600-1.200-4.500-4.500-.2-5.300.8-2.800 2.800-4.400 5.600-2.500 4.700-.4 7.200-.3 6.700 2.500 4.600 2.500z" fill="${a}"/><path d="M-5 2.500C-7 2.500-6.800.2-5.500-.6-4.500 1.600 2 2 5.800.4 6.400 1.400 5.800 2.500 4.600 2.500z" fill="${b}"/>`;

const bolt =
  '<path d="M1.400-5.500L-2.600.6H-.3L-1.500 5.500 2.800-1H.4L2.400-5.500z" fill="url(#zap)" stroke="#fff8d0" stroke-width=".25" stroke-linejoin="round"/>';

const drop =
  '<path d="M0-3.500C1.800-.8 2 .3 2 1a2 2 0 0 1-4 0C-2 .3-1.800-.8 0-3.500z" fill="#8fd0ff"/><path d="M-1 .8Q-1 2 0 2.200" stroke="#fff" stroke-width=".5" fill="none" stroke-linecap="round"/>';

const flame = (a: string, b: string, c: string) =>
  `<path d="M-3.500 4C-5.500 0-2.200-1.800-2.600-5.500-.8-4.600-.2-3.400-.2-2 .9-3 1.200-4.300 1-6 4-3.500 5.200 1 3.300 4 1.500 6-2 6-3.500 4z" fill="${a}"/><path d="M-2.300 4C-3.600 1.400-1.400.2-1.600-2 -.4-1.200 0-.3 0 .7.8 0 1-.8.9-1.800 2.800 0 3.300 2.400 2.200 4.200 1 5.500-1.300 5.500-2.300 4z" fill="${b}"/><path d="M-1.200 4.200C-1.800 2.800-.6 2.200-.6 1 .3 1.700.5 2.300.5 2.800 1 2.400 1.100 2 1.100 1.600 1.900 2.700 1.900 3.800 1.200 4.500.5 5.200-.7 5.100-1.200 4.200z" fill="${c}"/>`;

const phoenix = `<path d="M0 1C2 4 1.500 6 3.500 8.500 1 8 .5 6.500 0 5-.5 6.500-1 8-3.500 8.500-1.500 6-2 4 0 1z" fill="#ffb03d"/>${live("flap2", '<path d="M0 0C-2-4-5-5.500-8-5 -6.800-4.200-6.500-3.400-6.800-2.700-5.800-2.800-5.300-2.300-5.200-1.500-4.200-1.600-3.600-1-3.300 0-2.200-.2-1 .4 0 2z" fill="url(#fire)"/>', 1.4)}<g transform="scale(-1 1)">${live("flap2", '<path d="M0 0C-2-4-5-5.500-8-5 -6.800-4.200-6.500-3.400-6.800-2.700-5.800-2.800-5.300-2.300-5.200-1.500-4.200-1.600-3.600-1-3.300 0-2.200-.2-1 .4 0 2z" fill="url(#fire)"/>', 1.4)}</g><path d="M0-4.200C1.700-4 1.700-2 1.500 0 1.400 1.600.8 2.800 0 3.600-.8 2.800-1.400 1.600-1.500 0-1.700-2-1.700-4 0-4.200z" fill="#ff7a2e"/><path d="M-.5-4L-1-6 0-4.700 1-6 .5-4z" fill="#ffe27a"/><path d="M-.5-2.600h1L0-1.500z" fill="#5c1a0a"/><g fill="#2a0e08"><circle cx="-.6" cy="-3.100" r=".25"/><circle cx=".6" cy="-3.100" r=".25"/></g>`;

const saturn = `<path d="M-6.500 1.300A6.800 1.800-12 0 1 6.300-1.500L4.600-1.100A4.800 1.100-12 0 0-4.700 1z" fill="#d9a878"/><circle r="3.600" fill="url(#pa)"/><path d="M-3.400-.9Q0 .2 3.500-1.100M-3.500.9Q0 2 3.300.8" stroke="#fff0c9" stroke-opacity=".6" stroke-width=".6" fill="none"/><path d="M-6.500 1.300A6.800 1.800-12 0 0 6.300-1.500L4.600-1.100A4.800 1.100-12 0 1-4.700 1z" fill="#ffe3bd"/>`;

const rocket = `<g transform="rotate(35)">${live("glow", '<path d="M-1.200 4.200Q0 9 1.200 4.200z" fill="#ffb03d"/><path d="M-.6 4.200Q0 7 .6 4.200z" fill="#fff3b0"/>', 0.3)}<path d="M-1.900 1.500L-3.700 4.300-1.600 3.700zM1.900 1.500L3.700 4.300 1.600 3.700z" fill="#ff5a52"/><path d="M0-6.500C2.500-4 2.600 0 1.700 4.200H-1.700C-2.600 0-2.500-4 0-6.500z" fill="#f4f4ff"/><path d="M0-6.500C1.300-5.200 2-3.900 2.200-2.800H-2.200C-2-3.900-1.300-5.200 0-6.500z" fill="#ff5a52"/><circle cy="-.8" r="1.200" fill="#5fb7ff" stroke="#2b3350" stroke-width=".4"/></g>`;

const planet =
  '<circle r="3" fill="url(#pb)"/><path d="M-2.700-1C-1.400-2.500.2-2.200.2-1.200-.6-.6-.8 0-1.800 0-2.500 0-3-.5-2.700-1zM.3.4C1.700 0 2.600.4 2.500 1.500 1.700 2.600.6 2.300.4 1.500z" fill="#5fd08a"/>';

export const meadow: Theme = {
  defs: `${ball("sun", "#fff0a0", "#ffc930", "#e69412")}${shade("red", "#ff7a5c", "#c81e2a")}`,
  hero: daisy,
  side: poppy,
  bits: [
    butterfly("#ff9a3d", "#ffcf6b"),
    bee,
    daisy,
    butterfly("#5fb7ff", "#a9e0ff"),
  ],
  move: "float",
  sky: ["#1f6a8a", "#5fb7d0", "#c8efd0"],
  scene: `<circle cx="186" cy="10" r="8" fill="#fff0a0"/>${hills("#4d9a4a", 33, 9, 56)}${hills("#7cc152", 39, 5, 34, 1)}${[
    [116, 36, 1, 0],
    [132, 34, 1.2, 1],
    [146, 37, 0.9, 0],
    [160, 33, 1.2, 1],
    [177, 36, 1.1, 0],
  ]
    .map(([x, y, size, kind], i) =>
      at(x, y, size, live("bob", kind ? poppy : daisy, 3 + (i % 3), i)),
    )
    .join(
      "",
    )}${at(150, 14, 1.1, live("drift", butterfly("#ff9a3d", "#ffcf6b"), 5))}`,
  band: ["#1d4a2c", "#4f9a4a", "#c4e87a"],
  style: "vine",
};

export const jungle: Theme = {
  defs: `${shade("red", "#ff7a5c", "#c81e2a")}${shade("hib", "#ffc0d6", "#ff4f86", "#c81e5c")}`,
  hero: parrot,
  side: hibiscus,
  bits: [
    monstera("#2fa86a"),
    live(
      "glow",
      '<circle r="3" fill="#d8ff7a" fill-opacity=".25"/><circle r="1.100" fill="#f4ffb0"/>',
      2,
    ),
    monstera("#5fcf7a"),
    live(
      "glow",
      '<circle r="3" fill="#d8ff7a" fill-opacity=".25"/><circle r="1.100" fill="#f4ffb0"/>',
      3,
    ),
  ],
  move: "float",
  sky: ["#06251c", "#0f4a36", "#2a8a5a"],
  scene: `<g fill="#1c6a48">${hills("#14553c", 30, 12, 44)}</g>${at(112, 34, 2.2, monstera("#1f8a56"), -25)}${at(188, 8, 2.4, monstera("#1f8a56"), 150)}${at(130, 6, 1.7, monstera("#2fa86a"), 190)}${at(196, 33, 2, monstera("#2fa86a"), 30)}${at(156, 20, 1.9, live("bob", parrot, 4))}${at(136, 34, 1.6, hibiscus)}${at(174, 36, 1.3, hibiscus, 40)}`,
  band: ["#0c2a1c", "#1f7a4a", "#8fe08a"],
  style: "vine",
};

export const ocean: Theme = {
  defs: `${shade("shell", "#a9d86a", "#3f8a4a")}${shade("fa", "#ffb04a", "#e0500f")}${shade("fb", "#5fb0ff", "#1c3fd0")}`,
  hero: turtle,
  side: `${coral("#ff6b9a")}${at(2.8, 1.5, 0.7, coral("#ffb04a"), 20)}`,
  bits: [
    bubble,
    fish("url(#fa)", "#ff8a3d"),
    bubble,
    fish("url(#fb)", "#ffd62e"),
    bubble,
  ],
  move: "rise",
  sky: ["#052a52", "#0f5fa0", "#2fb0d8"],
  scene: `<path d="M110-2L92 46h26L128-2zM150-2l-8 48h30L166-2z" fill="#fff" fill-opacity=".08"/>${hills("#d9ae6a", 41, 3, 30)}${at(120, 35, 1.9, coral("#ff6b9a"))}${at(186, 35, 2.1, coral("#a98bf0"))}${at(134, 38, 1.2, coral("#ffb04a"))}<g stroke="#3cc48a" stroke-width="2.400" fill="none" stroke-linecap="round"><path d="M196 46Q190 34 197 24T194 8"/><path d="M110 46Q116 36 110 28T114 14"/></g>${at(152, 18, 2.1, live("drift", fish("url(#fa)", "#ff8a3d"), 5))}${at(176, 12, 1.3, live("drift", fish("url(#fb)", "#ffd62e"), 4, 2))}${at(170, 29, 1, live("drift", fish("url(#fb)", "#ffd62e"), 6, 1))}${[
    [140, 8],
    [146, 30],
    [186, 22],
  ]
    .map(([x, y], i) => at(x, y, 0.7, live("bob", bubble, 3, i)))
    .join("")}`,
  band: ["#0b3f7a", "#2fa0e0", "#c9f7ff"],
  style: "rope",
};

export const storm: Theme = {
  defs: shade("zap", "#fff6b0", "#ffd23d", "#ff9a1c"),
  hero: `${at(0, 2.5, 0.9, live("flash", bolt, 2.6))}${at(0, -2, 0.95, cloud("#9aa6c6", "#5c688c"))}`,
  side: cloud("#7f8bab", "#4b5676"),
  bits: [
    drop,
    '<path d="M0-5V5" stroke="#cfeaff" stroke-opacity=".8" stroke-width=".7" stroke-linecap="round"/>',
    live("flash", bolt, 3),
    '<path d="M0-5V5" stroke="#cfeaff" stroke-opacity=".8" stroke-width=".7" stroke-linecap="round"/>',
    drop,
  ],
  move: "streak",
  sky: ["#10142a", "#26305a", "#4a5a8a"],
  scene: `${at(120, 9, 3, cloud("#4b5676", "#333c5c"))}${at(186, 8, 3.2, cloud("#4b5676", "#333c5c"))}${at(152, 7, 3.6, cloud("#7f8bab", "#4b5676"))}${at(140, 27, 2.2, live("flash", bolt, 3))}${at(174, 28, 1.8, live("flash", bolt, 4.2, 1.5))}${Array.from({ length: 16 }, (_, i) => `<path d="M${104 + i * 6} ${18 + ((i * 7) % 17)}l-2 7" stroke="#bfe0ff" stroke-opacity=".55" stroke-width=".8" stroke-linecap="round"/>`).join("")}`,
  band: ["#1d2440", "#5a7ac0", "#dff2ff"],
  style: "wire",
};

export const fire: Theme = {
  defs: `${shade("fire", "#ffe27a", "#ff7a2e", "#d8261c")}${glow("ember", "#ff8a2e", 0.9)}`,
  hero: phoenix,
  side: live("lick", flame("#d8261c", "#ff7a1c", "#ffe27a"), 1.1),
  bits: [
    '<circle r="3" fill="url(#ember)"/><circle r=".9" fill="#fff0b0"/>',
    live("lick", flame("#e8401c", "#ff8a1c", "#ffe27a"), 0.9),
    '<circle r="2.400" fill="url(#ember)"/><circle r=".7" fill="#fff0b0"/>',
  ],
  move: "rise",
  sky: ["#1c0606", "#6a140e", "#d8481c"],
  scene: `${Array.from({ length: 14 }, (_, i) => at(96 + i * 8.5, 38 - (i % 3) * 2, 2.3 + (i % 4) * 0.35, live("lick", flame("#b5160f", "#f0561c", "#ffc24a"), 0.9 + (i % 3) * 0.25, i * 0.3))).join("")}${at(152, 17, 1.7, live("bob", phoenix, 3))}`,
  band: ["#5c0d0a", "#f0421c", "#ffd24a"],
  style: "flame",
};

export const space: Theme = {
  defs: `${ball("pa", "#ffe3a8", "#f0a04e", "#8a3f20")}${ball("pb", "#9fe4ff", "#2f8df0", "#123a9a")}${glow("neb", "#a05cff", 0.55)}${glow("neb2", "#ff5fa8", 0.45)}`,
  hero: saturn,
  side: rocket,
  bits: [
    star(3.5),
    planet,
    star(2.2, "#c9b8ff"),
    '<circle r="1" fill="#fff"/>',
    star(3, "#ffd9a8"),
  ],
  move: "twinkle",
  sky: ["#05051a", "#16123f", "#3a1f6b"],
  scene: `<circle cx="130" cy="30" r="34" fill="url(#neb)"/><circle cx="178" cy="10" r="36" fill="url(#neb2)"/>${Array.from({ length: 26 }, (_, i) => `<circle cx="${90 + ((i * 37) % 112)}" cy="${2 + ((i * 23) % 40)}" r="${0.4 + (i % 3) * 0.3}" fill="#fff" fill-opacity="${0.5 + (i % 4) * 0.15}"/>`).join("")}${[
    [112, 10],
    [140, 34],
    [192, 32],
  ]
    .map(([x, y], i) => at(x, y, 1, live("glow", star(4), 2 + i, i)))
    .join(
      "",
    )}${at(172, 20, 2.5, live("bob", saturn, 5))}${at(128, 18, 1.1, planet)}${at(146, 12, 1.1, live("drift", rocket, 5), 20)}`,
  band: ["#1a1040", "#6a4ae0", "#d8c9ff"],
  style: "wire",
};
